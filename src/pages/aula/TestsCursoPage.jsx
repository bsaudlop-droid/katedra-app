import { useEffect, useState } from "react";
import {
  FileQuestion,
  Plus,
  CheckCircle2,
  EyeOff,
  Clock,
  Calendar,
  ImagePlus,
  Trash2,
  Pencil,
  X,
  Play,
  Send,
  Lock,
  Timer,
  Award,
  ClipboardCheck,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const ESCALAS_TEST_A_NOTAS = [
  "1.0 - 7.0",
  "1.00 - 7.00",
  "1.000 - 7.000",
  "0% - 100%",
  "1 - 10 ( equivalencia 4.0 = 6 )",
  "150 - 850 puntos",
  "100 - 1000 puntos",
  "I - MB ( Insuficiente, Suficiente, Bueno, MuyBueno )",
  "R - D ( Reprobado, Suficiente, A-, Aprobado, A+, Distinción )",
  "R - A (Reprobado - Aprobado)",
];

function estaPlazoVencido(fechaLimite, horaLimite = "23:59") {
  if (!fechaLimite) return false;
  const horaLimpia = horaLimite && /^\d{2}:\d{2}$/.test(horaLimite) ? horaLimite : "23:59";
  const limiteDate = new Date(`${fechaLimite}T${horaLimpia}:00`);
  if (Number.isNaN(limiteDate.getTime())) return false;
  return new Date() > limiteDate;
}

function crearPreguntaVacia(tipo = "alternativas") {
  return {
    id: `prg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    tipo,
    enunciado: "",
    textoApoyo: "",
    imagenUrl: null,
    imagenNombre: null,
    puntos: 2,
    respuestaCorrecta: tipo === "verdadero_falso" ? "Verdadero" : "",
    respuestasCorrectas: [],
    alternativas: tipo === "verdadero_falso" ? ["Verdadero", "Falso"] : ["", "", ""],
  };
}

function formatearSegundos(totalSegundos) {
  const seguro = Math.max(0, Number(totalSegundos) || 0);
  const mins = Math.floor(seguro / 60);
  const segs = seguro % 60;
  return `${String(mins).padStart(2, "0")}:${String(segs).padStart(2, "0")}`;
}

function calcularPuntajeTotalEstudiante(testObj, resp) {
  const preguntas = testObj?.preguntas || [];
  const mapaResp = resp?.respuestasPorPregunta || {};
  const mapaDes = resp?.puntajesDesarrollo || {};

  let obtenido = 0;
  let maximo = 0;

  preguntas.forEach((prg) => {
    const pts = Number(prg.puntos) || 1;
    maximo += pts;
    const val = mapaResp[prg.id];

    if (prg.tipo === "desarrollo") {
      obtenido += Math.min(pts, Math.max(0, Number(mapaDes[prg.id]) || 0));
    } else if (prg.tipo === "seleccion_multiple") {
      const sel = Array.isArray(val) ? val : [];
      const corr = Array.isArray(prg.respuestasCorrectas) ? prg.respuestasCorrectas : [];
      if (
        corr.length > 0 &&
        sel.length === corr.length &&
        corr.every((c) => sel.includes(c)) &&
        sel.every((s) => corr.includes(s))
      ) {
        obtenido += pts;
      }
    } else if (
      (prg.tipo === "alternativas" || prg.tipo === "verdadero_falso") &&
      prg.respuestaCorrecta &&
      val === prg.respuestaCorrecta
    ) {
      obtenido += pts;
    }
  });

  return { obtenido: Number(obtenido.toFixed(1)), maximo: Number(maximo.toFixed(1)) };
}

export default function TestsCursoPage() {
  const {
    modoGlobal,
    rolEnCurso,
    permisosEnCurso,
    personaActiva,
    personasDeInstitucion,
    cursoActivo,
    testsCurso,
    crearTest,
    editarTest,
    alternarPublicacionTest,
    eliminarTest,
    iniciarIntentoTestPersistente,
    responderTest,
    calificarPreguntaDesarrolloTest,
    enviarTestANotas,
  } = useAuth();

  // Formulario creación / edición docente
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [fechaLimite, setFechaLimite] = useState("2026-12-20");
  const [horaLimite, setHoraLimite] = useState("23:59");
  const [duracionMinutos, setDuracionMinutos] = useState(30);
  const [publicado, setPublicado] = useState(true);
  const [preguntasDraft, setPreguntasDraft] = useState([crearPreguntaVacia("alternativas")]);
  const [editandoTestId, setEditandoTestId] = useState(null);

  // Escala y confirmación de envío a Notas
  const [escalaPorTest, setEscalaPorTest] = useState({});
  const [enviadoNotasTestId, setEnviadoNotasTestId] = useState(null);

  // Intento activo del estudiante
  const [testAbiertoId, setTestAbiertoId] = useState(null);
  const [respuestasActuales, setRespuestasActuales] = useState({});
  const [segundosRestantes, setSegundosRestantes] = useState(0);

  if (!cursoActivo) return null;

  const puedeGestionar =
    modoGlobal === "admin" ||
    modoGlobal === "superadmin" ||
    (rolEnCurso && rolEnCurso !== "estudiante" && Boolean(permisosEnCurso?.tests));

  const testsVisibles = puedeGestionar ? testsCurso : testsCurso.filter((t) => t.publicado);

  const estudiantesDelCurso = cursoActivo.equipoCurso
    .filter((m) => m.rolCurso === "estudiante")
    .map((m) => ({
      ...m,
      persona: personasDeInstitucion.find((p) => p.id === m.personaId),
    }))
    .filter((item) => Boolean(item.persona));

  const testEnCurso = testsCurso.find((t) => t.id === testAbiertoId) || null;

  function finalizarIntentoTest(porTiempo = false) {
    if (!testEnCurso) return;
    responderTest(testEnCurso.id, {
      respuestasPorPregunta: respuestasActuales,
      enviadoPorTiempo: porTiempo,
    });
    setTestAbiertoId(null);
    setRespuestasActuales({});
    setSegundosRestantes(0);
  }

  useEffect(() => {
    if (!testAbiertoId) return;
    const intervalo = setInterval(() => {
      setSegundosRestantes((prev) => {
        if (prev <= 1) {
          clearInterval(intervalo);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(intervalo);
  }, [testAbiertoId]);

  useEffect(() => {
    if (testAbiertoId && segundosRestantes === 0 && testEnCurso) {
      finalizarIntentoTest(true);
    }
  }, [segundosRestantes, testAbiertoId]);

  function iniciarIntentoTest(testObj) {
    if (!personaActiva) return;
    const yaRespondio = Boolean(testObj.respuestasEstudiantes?.[personaActiva.id]);
    const yaIniciado = Boolean(testObj.intentosIniciados?.[personaActiva.id]?.iniciado);
    if (yaRespondio || yaIniciado || estaPlazoVencido(testObj.fechaLimite, testObj.horaLimite)) {
      return;
    }
    iniciarIntentoTestPersistente(testObj.id);
    setTestAbiertoId(testObj.id);
    setRespuestasActuales({});
    setSegundosRestantes(Math.max(1, Number(testObj.duracionMinutos) || 30) * 60);
  }

  function agregarPregunta(tipo = "alternativas") {
    setPreguntasDraft((prev) => [...prev, crearPreguntaVacia(tipo)]);
  }

  function quitarPregunta(preguntaId) {
    setPreguntasDraft((prev) =>
      prev.length > 1 ? prev.filter((p) => p.id !== preguntaId) : prev
    );
  }

  function cambiarTipoPregunta(preguntaId, nuevoTipo) {
    setPreguntasDraft((prev) =>
      prev.map((p) => {
        if (p.id !== preguntaId) return p;
        const alts =
          nuevoTipo === "verdadero_falso"
            ? ["Verdadero", "Falso"]
            : nuevoTipo === "alternativas" || nuevoTipo === "seleccion_multiple"
            ? p.alternativas && p.alternativas.length >= 2
              ? p.alternativas
              : ["", "", ""]
            : [];
        const correcta =
          nuevoTipo === "desarrollo" || nuevoTipo === "seleccion_multiple"
            ? ""
            : alts.includes(p.respuestaCorrecta)
            ? p.respuestaCorrecta
            : alts[0] || "";
        const multiples =
          nuevoTipo === "seleccion_multiple"
            ? Array.isArray(p.respuestasCorrectas) && p.respuestasCorrectas.length > 0
              ? p.respuestasCorrectas.filter((item) => alts.includes(item))
              : alts.length > 0
              ? [alts[0]]
              : []
            : [];

        return {
          ...p,
          tipo: nuevoTipo,
          alternativas: alts,
          respuestaCorrecta: correcta,
          respuestasCorrectas: multiples,
        };
      })
    );
  }

  function actualizarCampoPregunta(preguntaId, campo, valor) {
    setPreguntasDraft((prev) =>
      prev.map((p) => (p.id === preguntaId ? { ...p, [campo]: valor } : p))
    );
  }

  function toggleAlternativaCorrectaMultiple(preguntaId, altTexto) {
    if (!altTexto.trim()) return;
    setPreguntasDraft((prev) =>
      prev.map((p) => {
        if (p.id !== preguntaId) return p;
        const actual = Array.isArray(p.respuestasCorrectas) ? p.respuestasCorrectas : [];
        const existe = actual.includes(altTexto);
        const siguiente = existe ? actual.filter((x) => x !== altTexto) : [...actual, altTexto];
        return { ...p, respuestasCorrectas: siguiente };
      })
    );
  }

  function toggleRespuestaMultipleEstudiante(preguntaId, altTexto) {
    setRespuestasActuales((prev) => {
      const actual = Array.isArray(prev[preguntaId]) ? prev[preguntaId] : [];
      const existe = actual.includes(altTexto);
      const siguiente = existe ? actual.filter((x) => x !== altTexto) : [...actual, altTexto];
      return { ...prev, [preguntaId]: siguiente };
    });
  }

  function subirImagenPregunta(preguntaId, archivo) {
    if (!archivo) return;
    const url = URL.createObjectURL(archivo);
    setPreguntasDraft((prev) =>
      prev.map((p) =>
        p.id === preguntaId ? { ...p, imagenUrl: url, imagenNombre: archivo.name } : p
      )
    );
  }

  function quitarImagenPregunta(preguntaId) {
    setPreguntasDraft((prev) =>
      prev.map((p) =>
        p.id === preguntaId ? { ...p, imagenUrl: null, imagenNombre: null } : p
      )
    );
  }

  function actualizarAlternativa(preguntaId, idxAlt, texto) {
    setPreguntasDraft((prev) =>
      prev.map((p) => {
        if (p.id !== preguntaId) return p;
        const anterior = p.alternativas?.[idxAlt];
        const nuevas = [...(p.alternativas || [])];
        nuevas[idxAlt] = texto;
        const correcta =
          p.respuestaCorrecta === anterior
            ? texto
            : nuevas.includes(p.respuestaCorrecta)
            ? p.respuestaCorrecta
            : texto;
        const multiples = (p.respuestasCorrectas || [])
          .map((item) => (item === anterior ? texto : item))
          .filter((item) => nuevas.includes(item));

        return {
          ...p,
          alternativas: nuevas,
          respuestaCorrecta: correcta,
          respuestasCorrectas: multiples,
        };
      })
    );
  }

  function agregarAlternativa(preguntaId) {
    setPreguntasDraft((prev) =>
      prev.map((p) =>
        p.id === preguntaId ? { ...p, alternativas: [...(p.alternativas || []), ""] } : p
      )
    );
  }

  function quitarAlternativa(preguntaId, idxAlt) {
    setPreguntasDraft((prev) =>
      prev.map((p) => {
        if (p.id !== preguntaId || (p.alternativas || []).length <= 2) return p;
        const quitada = p.alternativas[idxAlt];
        const restantes = p.alternativas.filter((_, i) => i !== idxAlt);
        const correcta =
          p.respuestaCorrecta === quitada ? restantes[0] || "" : p.respuestaCorrecta;
        const multiples = (p.respuestasCorrectas || []).filter((item) => restantes.includes(item));
        return {
          ...p,
          alternativas: restantes,
          respuestaCorrecta: correcta,
          respuestasCorrectas: multiples,
        };
      })
    );
  }

  function resetearFormularioTest() {
    setEditandoTestId(null);
    setTitulo("");
    setDescripcion("");
    setFechaLimite("2026-12-20");
    setHoraLimite("23:59");
    setDuracionMinutos(30);
    setPublicado(true);
    setPreguntasDraft([crearPreguntaVacia("alternativas")]);
  }

  function cargarTestEnEditor(testObj) {
    setEditandoTestId(testObj.id);
    setTitulo(testObj.titulo);
    setDescripcion(testObj.descripcion || "");
    setFechaLimite(testObj.fechaLimite || "");
    setHoraLimite(testObj.horaLimite || "23:59");
    setDuracionMinutos(testObj.duracionMinutos || 30);
    setPublicado(Boolean(testObj.publicado));
    setPreguntasDraft(
      testObj.preguntas && testObj.preguntas.length > 0
        ? testObj.preguntas.map((p) => ({
            ...p,
            puntos: p.puntos ?? 2,
            respuestaCorrecta: p.respuestaCorrecta || "",
            respuestasCorrectas: Array.isArray(p.respuestasCorrectas) ? [...p.respuestasCorrectas] : [],
            alternativas:
              p.tipo === "verdadero_falso"
                ? ["Verdadero", "Falso"]
                : [...(p.alternativas || [])],
          }))
        : [crearPreguntaVacia("alternativas")]
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleGuardarTest(e) {
    e.preventDefault();
    if (!titulo.trim()) return;
    const validas = preguntasDraft.filter((p) => p.enunciado.trim());
    if (validas.length === 0) return;

    if (editandoTestId) {
      editarTest(editandoTestId, {
        titulo,
        descripcion,
        fechaLimite,
        horaLimite,
        duracionMinutos,
        preguntas: validas,
        publicado,
      });
    } else {
      crearTest({
        titulo,
        descripcion,
        fechaLimite,
        horaLimite,
        duracionMinutos,
        preguntas: validas,
        publicado,
      });
    }
    resetearFormularioTest();
  }

  function handleEnviarANotas(testId) {
    const escalaElegida = escalaPorTest[testId] || "1.0 - 7.0";
    enviarTestANotas(testId, { publicado: false, escala: escalaElegida });
    setEnviadoNotasTestId(testId);
    setTimeout(() => {
      setEnviadoNotasTestId((prev) => (prev === testId ? null : prev));
    }, 3500);
  }

  return (
    <div className="space-y-5">
      {/* Constructor de Test para Docentes */}
      {puedeGestionar && (
        <form
          onSubmit={handleGuardarTest}
          className="bg-white border border-slate-200 rounded-xl p-5 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileQuestion size={18} className="text-sky-600" />
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  {editandoTestId
                    ? `Editar test — ${cursoActivo.codigo}`
                    : `Crear nuevo test — ${cursoActivo.codigo}`}
                </h2>
                <p className="text-xs text-slate-500">
                  Combina alternativas, selección múltiple (varias correctas), verdadero/falso y
                  desarrollo con puntajes, texto e imagen.
                </p>
              </div>
            </div>

            {editandoTestId && (
              <button
                type="button"
                onClick={resetearFormularioTest}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 px-2.5 py-1 rounded-lg border border-slate-200 cursor-pointer"
              >
                <X size={13} />
                Cancelar edición
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Título del test *
              </label>
              <input
                type="text"
                required
                placeholder="Ej: Prueba Parcial 01 — División Celular"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Plazo hasta (fecha)
              </label>
              <input
                type="date"
                value={fechaLimite}
                onChange={(e) => setFechaLimite(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Hora límite
              </label>
              <input
                type="time"
                value={horaLimite}
                onChange={(e) => setHoraLimite(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="md:col-span-3">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Indicaciones generales del test
              </label>
              <input
                type="text"
                placeholder="Ej: Responde con calma; el cronómetro inicia al abrir el test."
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Duración del test (minutos) *
              </label>
              <input
                type="number"
                min={1}
                max={360}
                required
                value={duracionMinutos}
                onChange={(e) => setDuracionMinutos(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          {/* Preguntas del test */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-800">
                Preguntas del test ({preguntasDraft.length}) · Puntaje total:{" "}
                {preguntasDraft.reduce((acc, p) => acc + (Number(p.puntos) || 0), 0)} pts
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => agregarPregunta("alternativas")}
                  className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer"
                >
                  + Alternativas (1 correcta)
                </button>
                <button
                  type="button"
                  onClick={() => agregarPregunta("seleccion_multiple")}
                  className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer"
                >
                  + Selección múltiple (varias correctas)
                </button>
                <button
                  type="button"
                  onClick={() => agregarPregunta("verdadero_falso")}
                  className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer"
                >
                  + Verdadero / Falso
                </button>
                <button
                  type="button"
                  onClick={() => agregarPregunta("desarrollo")}
                  className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer"
                >
                  + Desarrollo
                </button>
              </div>
            </div>

            {preguntasDraft.map((prg, idx) => (
              <div
                key={prg.id}
                className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-slate-700">Pregunta {idx + 1}</span>
                    <select
                      value={prg.tipo}
                      onChange={(e) => cambiarTipoPregunta(prg.id, e.target.value)}
                      className="bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-800 cursor-pointer"
                    >
                      <option value="alternativas">Alternativas (1 correcta)</option>
                      <option value="seleccion_multiple">Selección múltiple (varias correctas)</option>
                      <option value="verdadero_falso">Verdadero y falso</option>
                      <option value="desarrollo">Desarrollo</option>
                    </select>

                    <label className="inline-flex items-center gap-1.5 bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs text-slate-700">
                      <Award size={12} className="text-sky-600" />
                      <span>Pts:</span>
                      <input
                        type="number"
                        step="0.5"
                        min="0.5"
                        max="100"
                        value={prg.puntos ?? 2}
                        onChange={(e) => actualizarCampoPregunta(prg.id, "puntos", e.target.value)}
                        className="w-14 font-semibold text-slate-900 focus:outline-none"
                      />
                    </label>
                  </div>

                  {preguntasDraft.length > 1 && (
                    <button
                      type="button"
                      onClick={() => quitarPregunta(prg.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 hover:underline cursor-pointer"
                    >
                      <Trash2 size={12} />
                      Quitar pregunta
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  required
                  placeholder="Escribe el enunciado de la pregunta *"
                  value={prg.enunciado}
                  onChange={(e) => actualizarCampoPregunta(prg.id, "enunciado", e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
                />

                <textarea
                  rows={2}
                  placeholder="Texto complementario, contexto o cita para esta pregunta (opcional)..."
                  value={prg.textoApoyo}
                  onChange={(e) => actualizarCampoPregunta(prg.id, "textoApoyo", e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-sky-500"
                />

                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs font-medium px-3 py-1.5 rounded-lg cursor-pointer">
                    <ImagePlus size={13} className="text-sky-600" />
                    {prg.imagenUrl ? "Cambiar imagen" : "Agregar imagen (opcional)"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => subirImagenPregunta(prg.id, e.target.files?.[0])}
                    />
                  </label>

                  {prg.imagenNombre && (
                    <span className="text-xs font-medium text-slate-700">{prg.imagenNombre}</span>
                  )}

                  {prg.imagenUrl && (
                    <button
                      type="button"
                      onClick={() => quitarImagenPregunta(prg.id)}
                      className="text-xs text-rose-700 hover:underline cursor-pointer"
                    >
                      Quitar imagen
                    </button>
                  )}
                </div>

                {prg.imagenUrl && (
                  <img
                    src={prg.imagenUrl}
                    alt={`Vista previa pregunta ${idx + 1}`}
                    className="max-h-44 rounded-lg border border-slate-200 object-contain bg-white"
                  />
                )}

                {prg.tipo === "alternativas" && (
                  <div className="space-y-2 pt-1">
                    <span className="text-[11px] font-semibold text-slate-600">
                      Alternativas (marca el círculo de la respuesta correcta):
                    </span>
                    {(prg.alternativas || []).map((alt, iAlt) => {
                      const esCorrecta = alt.trim() !== "" && prg.respuestaCorrecta === alt;
                      return (
                        <div key={iAlt} className="flex items-center gap-2">
                          <input
                            type="radio"
                            name={`correcta_${prg.id}`}
                            title="Marcar como alternativa correcta"
                            checked={esCorrecta}
                            onChange={() =>
                              actualizarCampoPregunta(prg.id, "respuestaCorrecta", alt)
                            }
                            className="cursor-pointer accent-emerald-600"
                          />
                          <span className="text-xs font-semibold text-slate-500 w-5">
                            {String.fromCharCode(65 + iAlt)}.
                          </span>
                          <input
                            type="text"
                            required
                            placeholder={`Alternativa ${String.fromCharCode(65 + iAlt)}`}
                            value={alt}
                            onChange={(e) => actualizarAlternativa(prg.id, iAlt, e.target.value)}
                            className={`flex-1 bg-white border rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-sky-500 ${
                              esCorrecta
                                ? "border-emerald-400 ring-1 ring-emerald-200"
                                : "border-slate-300"
                            }`}
                          />
                          {(prg.alternativas || []).length > 2 && (
                            <button
                              type="button"
                              onClick={() => quitarAlternativa(prg.id, iAlt)}
                              className="text-xs text-slate-400 hover:text-rose-600 cursor-pointer"
                            >
                              <X size={14} />
                            </button>
                          )}
                        </div>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => agregarAlternativa(prg.id)}
                      className="text-xs font-semibold text-sky-700 hover:underline cursor-pointer"
                    >
                      + Añadir alternativa
                    </button>
                  </div>
                )}

                {prg.tipo === "seleccion_multiple" && (
                  <div className="space-y-2 pt-1">
                    <span className="text-[11px] font-semibold text-slate-600">
                      Selección múltiple (marca con casilla UNA o MÁS alternativas correctas):
                    </span>
                    {(prg.alternativas || []).map((alt, iAlt) => {
                      const esCorrecta =
                        alt.trim() !== "" && (prg.respuestasCorrectas || []).includes(alt);
                      return (
                        <div key={iAlt} className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            title="Marcar como correcta"
                            checked={esCorrecta}
                            onChange={() => toggleAlternativaCorrectaMultiple(prg.id, alt)}
                            className="cursor-pointer accent-emerald-600"
                          />
                          <span className="text-xs font-semibold text-slate-500 w-5">
                            {String.fromCharCode(65 + iAlt)}.
                          </span>
                          <input
                            type="text"
                            required
                            placeholder={`Opción ${String.fromCharCode(65 + iAlt)}`}
                            value={alt}
                            onChange={(e) => actualizarAlternativa(prg.id, iAlt, e.target.value)}
                            className={`flex-1 bg-white border rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-sky-500 ${
                              esCorrecta
                                ? "border-emerald-400 ring-1 ring-emerald-200"
                                : "border-slate-300"
                            }`}
                          />
                          {(prg.alternativas || []).length > 2 && (
                            <button
                              type="button"
                              onClick={() => quitarAlternativa(prg.id, iAlt)}
                              className="text-xs text-slate-400 hover:text-rose-600 cursor-pointer"
                            >
                              <X size={14} />
                            </button>
                          )}
                        </div>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => agregarAlternativa(prg.id)}
                      className="text-xs font-semibold text-sky-700 hover:underline cursor-pointer"
                    >
                      + Añadir opción
                    </button>
                  </div>
                )}

                {prg.tipo === "verdadero_falso" && (
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[11px] font-semibold text-slate-600">
                      Respuesta correcta:
                    </span>
                    <div className="flex items-center gap-4 text-xs">
                      {["Verdadero", "Falso"].map((op) => (
                        <label
                          key={op}
                          className="inline-flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-3 py-1.5 cursor-pointer"
                        >
                          <input
                            type="radio"
                            name={`vf_${prg.id}`}
                            checked={prg.respuestaCorrecta === op}
                            onChange={() =>
                              actualizarCampoPregunta(prg.id, "respuestaCorrecta", op)
                            }
                            className="accent-emerald-600"
                          />
                          <span className="font-medium text-slate-800">{op}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {prg.tipo === "desarrollo" && (
                  <p className="text-[11px] text-slate-500">
                    Pregunta de desarrollo ({prg.puntos ?? 2} pts máx.): el estudiante redacta su
                    respuesta y luego tú le asignas puntaje en la revisión antes de publicar en
                    Notas.
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div className="flex items-center gap-4 text-sm">
              <span className="text-xs font-medium text-slate-700">Publicado:</span>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="tstPublicado"
                  checked={publicado === true}
                  onChange={() => setPublicado(true)}
                />
                <span>Sí</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="tstPublicado"
                  checked={publicado === false}
                  onChange={() => setPublicado(false)}
                />
                <span>No</span>
              </label>
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium px-4 py-2 rounded-lg cursor-pointer"
            >
              <Plus size={15} />
              {editandoTestId
                ? "Guardar cambios del test"
                : publicado
                ? "Crear y publicar test"
                : "Guardar test sin publicar"}
            </button>
          </div>
        </form>
      )}

      {/* Intento Activo con Cronómetro para el Estudiante */}
      {testEnCurso && (
        <div className="bg-white border-2 border-sky-500 rounded-xl p-5 space-y-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wide text-sky-700">
                Intento único en curso — no se reinicia al cerrar o recargar
              </span>
              <h2 className="text-base font-bold text-slate-900">{testEnCurso.titulo}</h2>
            </div>

            <div className="flex items-center gap-3">
              <div
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-mono font-bold ${
                  segundosRestantes <= 120
                    ? "bg-rose-100 text-rose-800 border border-rose-300"
                    : "bg-sky-50 text-sky-800 border border-sky-200"
                }`}
              >
                <Timer size={15} />
                {formatearSegundos(segundosRestantes)}
              </div>

              <button
                type="button"
                onClick={() => finalizarIntentoTest(false)}
                className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer"
              >
                <Send size={13} />
                Enviar test
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {(testEnCurso.preguntas || []).map((prg, idx) => {
              const valorActual = respuestasActuales[prg.id];
              const seleccionMultipleActual = Array.isArray(valorActual) ? valorActual : [];

              return (
                <div
                  key={prg.id}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900">
                      {idx + 1}. {prg.enunciado}
                    </p>
                    <span className="text-[11px] font-semibold text-slate-500 shrink-0">
                      {prg.puntos ?? 1} pts
                    </span>
                  </div>

                  {prg.textoApoyo && (
                    <p className="text-xs text-slate-600 bg-white border border-slate-200 rounded-lg px-3 py-2 whitespace-pre-line">
                      {prg.textoApoyo}
                    </p>
                  )}

                  {prg.imagenUrl && (
                    <img
                      src={prg.imagenUrl}
                      alt={`Imagen pregunta ${idx + 1}`}
                      className="max-h-56 rounded-lg border border-slate-200 object-contain bg-white"
                    />
                  )}

                  {(prg.tipo === "alternativas" || prg.tipo === "verdadero_falso") && (
                    <div className="space-y-1.5 pt-1">
                      {(prg.alternativas || []).map((alt, iAlt) => (
                        <label
                          key={iAlt}
                          className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 cursor-pointer hover:border-sky-400"
                        >
                          <input
                            type="radio"
                            name={`resp_${prg.id}`}
                            checked={valorActual === alt}
                            onChange={() =>
                              setRespuestasActuales((prev) => ({
                                ...prev,
                                [prg.id]: alt,
                              }))
                            }
                          />
                          <span>{alt}</span>
                        </label>
                      ))}
                    </div>
                  )}

                  {prg.tipo === "seleccion_multiple" && (
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[11px] font-medium text-slate-500">
                        Puedes seleccionar una o más opciones:
                      </span>
                      {(prg.alternativas || []).map((alt, iAlt) => (
                        <label
                          key={iAlt}
                          className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 cursor-pointer hover:border-sky-400"
                        >
                          <input
                            type="checkbox"
                            checked={seleccionMultipleActual.includes(alt)}
                            onChange={() => toggleRespuestaMultipleEstudiante(prg.id, alt)}
                          />
                          <span>{alt}</span>
                        </label>
                      ))}
                    </div>
                  )}

                  {prg.tipo === "desarrollo" && (
                    <textarea
                      rows={3}
                      placeholder="Escribe tu respuesta de desarrollo..."
                      value={typeof valorActual === "string" ? valorActual : ""}
                      onChange={(e) =>
                        setRespuestasActuales((prev) => ({
                          ...prev,
                          [prg.id]: e.target.value,
                        }))
                      }
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-sky-500"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Listado de Tests */}
      {testsVisibles.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500">
          No hay tests publicados en este curso todavía.
        </div>
      ) : (
        <div className="space-y-4">
          {testsVisibles.map((tst) => {
            const miResp = personaActiva ? tst.respuestasEstudiantes?.[personaActiva.id] : null;
            const infoInicio = personaActiva ? tst.intentosIniciados?.[personaActiva.id] : null;
            const yaIniciadoSinEnviar = Boolean(infoInicio?.iniciado) && !miResp;
            const plazoVencido = estaPlazoVencido(tst.fechaLimite, tst.horaLimite);
            const totalRespuestas = Object.keys(tst.respuestasEstudiantes || {}).length;
            const puntajeTotalTest = (tst.preguntas || []).reduce(
              (acc, p) => acc + (Number(p.puntos) || 1),
              0
            );
            const escalaSeleccionada = escalaPorTest[tst.id] || "1.0 - 7.0";

            return (
              <article
                key={tst.id}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-slate-900">{tst.titulo}</h3>

                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-700 border border-sky-200">
                        <Clock size={11} />
                        Duración: {tst.duracionMinutos || 30} min
                      </span>

                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700">
                        {puntajeTotalTest} pts total
                      </span>

                      {tst.fechaLimite && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700">
                          <Calendar size={11} />
                          Plazo: {tst.fechaLimite}
                          {tst.horaLimite ? ` · ${tst.horaLimite} hrs` : ""}
                        </span>
                      )}

                      {tst.fechaLimite && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            plazoVencido
                              ? "bg-rose-50 text-rose-700 border border-rose-200"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {plazoVencido ? "Plazo cerrado" : "Plazo abierto"}
                        </span>
                      )}

                      {puedeGestionar && (
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            tst.publicado
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-800 border border-amber-200"
                          }`}
                        >
                          {tst.publicado ? <CheckCircle2 size={11} /> : <EyeOff size={11} />}
                          {tst.publicado ? "Publicado" : "No publicado"}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-400">
                      Creado por {tst.autor} · {(tst.preguntas || []).length} pregunta(s)
                    </p>
                  </div>

                  {puedeGestionar && (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => cargarTestEnEditor(tst)}
                        className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
                      >
                        <Pencil size={12} />
                        Editar
                      </button>

                      <button
                        type="button"
                        onClick={() => alternarPublicacionTest(tst.id)}
                        className={`text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer ${
                          tst.publicado
                            ? "bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200"
                            : "bg-emerald-600 hover:bg-emerald-700 text-white"
                        }`}
                      >
                        {tst.publicado ? "Despublicar" : "Publicar"}
                      </button>

                      <button
                        type="button"
                        onClick={() => eliminarTest(tst.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-rose-700 cursor-pointer"
                      >
                        <Trash2 size={12} />
                        Eliminar
                      </button>
                    </div>
                  )}
                </div>

                {/* Vista Estudiante */}
                {rolEnCurso === "estudiante" && !puedeGestionar ? (
                  <div className="pt-3 border-t border-slate-100">
                    {miResp ? (
                      <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3.5 space-y-0.5">
                        <span className="text-xs font-semibold text-emerald-800 inline-flex items-center gap-1.5">
                          <CheckCircle2 size={14} />
                          Intento finalizado y enviado ({miResp.fecha})
                          {miResp.enviadoPorTiempo ? " · Cerrado por tiempo" : ""}
                        </span>
                        <p className="text-xs text-emerald-900">
                          Por seguridad del curso, las preguntas del test ya no se muestran tras
                          enviar.
                        </p>
                      </div>
                    ) : yaIniciadoSinEnviar ? (
                      <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3.5 flex items-center gap-2 text-xs font-medium text-amber-900">
                        <Lock size={14} className="shrink-0" />
                        <span>
                          Ya iniciaste este test ({infoInicio?.fechaInicio}). Por seguridad, no se
                          permite volver a iniciar ni reiniciar el tiempo.
                        </span>
                      </div>
                    ) : plazoVencido ? (
                      <div className="bg-rose-50/80 border border-rose-200 rounded-xl p-3.5 flex items-center gap-2 text-xs font-medium text-rose-800">
                        <Lock size={14} className="shrink-0" />
                        <span>
                          El plazo de este test cerró el{" "}
                          <strong>
                            {tst.fechaLimite}
                            {tst.horaLimite ? ` a las ${tst.horaLimite} hrs` : ""}
                          </strong>
                          .
                        </span>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                        <div className="space-y-0.5">
                          {tst.descripcion && (
                            <p className="text-xs text-slate-700">{tst.descripcion}</p>
                          )}
                          <p className="text-xs text-slate-600">
                            Tendrás <strong>{tst.duracionMinutos || 30} minutos</strong> desde que
                            inicies y un único intento (no se reinicia el tiempo).
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => iniciarIntentoTest(tst)}
                          className="inline-flex items-center gap-1.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer shrink-0"
                        >
                          <Play size={13} />
                          Comenzar test
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  /* Vista Docente / Ayudante */
                  <div className="pt-3 border-t border-slate-100 space-y-3">
                    {tst.descripcion && <p className="text-sm text-slate-700">{tst.descripcion}</p>}

                    <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3">
                      <div className="text-xs text-slate-700">
                        <span className="font-semibold">
                          Respuestas recibidas ({totalRespuestas} de {estudiantesDelCurso.length})
                        </span>
                        <span className="text-slate-400"> · </span>
                        <span>
                          Se envía a Notas <strong>sin publicar</strong> (sin ponderación aquí)
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                          <span>Escala:</span>
                          <select
                            value={escalaSeleccionada}
                            onChange={(e) =>
                              setEscalaPorTest((prev) => ({
                                ...prev,
                                [tst.id]: e.target.value,
                              }))
                            }
                            className="bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-800 cursor-pointer focus:outline-none focus:border-sky-500"
                          >
                            {ESCALAS_TEST_A_NOTAS.map((esc) => (
                              <option key={esc} value={esc}>
                                {esc}
                              </option>
                            ))}
                          </select>
                        </label>

                        <button
                          type="button"
                          onClick={() => handleEnviarANotas(tst.id)}
                          className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer"
                        >
                          <ClipboardCheck size={13} />
                          Enviar a Notas (sin publicar)
                        </button>

                        {enviadoNotasTestId === tst.id && (
                          <span className="text-xs font-semibold text-emerald-700">
                            Cargado en Notas ({escalaSeleccionada} · sin publicar)
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      {estudiantesDelCurso.map((est) => {
                        const resp = tst.respuestasEstudiantes?.[est.personaId];
                        const resumenPts = resp
                          ? calcularPuntajeTotalEstudiante(tst, resp)
                          : null;

                        return (
                          <div
                            key={est.personaId}
                            className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <p className="text-xs font-semibold text-slate-900">
                                  {est.persona.nombre}
                                </p>
                                {resp && resumenPts && (
                                  <p className="text-[11px] font-medium text-sky-800">
                                    Puntaje acumulado: {resumenPts.obtenido} / {resumenPts.maximo}{" "}
                                    pts
                                  </p>
                                )}
                              </div>

                              {resp ? (
                                <span className="text-[11px] font-medium text-emerald-700">
                                  Enviado: {resp.fecha}
                                  {resp.enviadoPorTiempo ? " (por tiempo)" : ""}
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                                  Sin responder
                                </span>
                              )}
                            </div>

                            {resp && (
                              <div className="space-y-2">
                                {(tst.preguntas || []).map((prg, idx) => {
                                  const marcada = resp.respuestasPorPregunta?.[prg.id];
                                  const maxPts = Number(prg.puntos) || 1;

                                  if (prg.tipo === "desarrollo") {
                                    const ptsDes = resp.puntajesDesarrollo?.[prg.id] ?? 0;

                                    return (
                                      <div
                                        key={prg.id}
                                        className="bg-white border border-slate-200 rounded-lg p-3 text-xs space-y-2"
                                      >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                          <span className="font-semibold text-slate-800">
                                            P{idx + 1} (Desarrollo · máx. {maxPts} pts):{" "}
                                            {prg.enunciado}
                                          </span>

                                          <label className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-300 rounded-lg px-2 py-1 text-xs">
                                            <span className="text-slate-600">Puntaje:</span>
                                            <input
                                              type="number"
                                              step="0.5"
                                              min="0"
                                              max={maxPts}
                                              value={ptsDes}
                                              onChange={(e) =>
                                                calificarPreguntaDesarrolloTest(
                                                  tst.id,
                                                  est.personaId,
                                                  prg.id,
                                                  e.target.value
                                                )
                                              }
                                              className="w-14 font-bold text-slate-900 bg-white border border-slate-200 rounded px-1.5 py-0.5 focus:outline-none focus:border-sky-500"
                                            />
                                            <span className="text-slate-500">/ {maxPts}</span>
                                          </label>
                                        </div>

                                        <p className="text-slate-800 bg-slate-50 rounded-lg px-3 py-2 whitespace-pre-line">
                                          {typeof marcada === "string" && marcada.trim()
                                            ? marcada
                                            : "Sin respuesta redactada"}
                                        </p>
                                      </div>
                                    );
                                  }

                                  if (prg.tipo === "seleccion_multiple") {
                                    const sel = Array.isArray(marcada) ? marcada : [];
                                    const corr = Array.isArray(prg.respuestasCorrectas)
                                      ? prg.respuestasCorrectas
                                      : [];
                                    const acierta =
                                      corr.length > 0 &&
                                      sel.length === corr.length &&
                                      corr.every((c) => sel.includes(c)) &&
                                      sel.every((s) => corr.includes(s));

                                    return (
                                      <div
                                        key={prg.id}
                                        className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs flex flex-wrap items-center justify-between gap-2"
                                      >
                                        <div>
                                          <span className="font-medium text-slate-600">
                                            P{idx + 1} ({maxPts} pts):{" "}
                                          </span>
                                          <span className="text-slate-900 font-semibold">
                                            {sel.length > 0 ? sel.join(", ") : "Sin selección"}
                                          </span>
                                          {corr.length > 0 && (
                                            <span className="text-[11px] text-slate-400 ml-2">
                                              (Claves: {corr.join(", ")})
                                            </span>
                                          )}
                                        </div>

                                        <span
                                          className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                                            acierta
                                              ? "bg-emerald-50 text-emerald-700"
                                              : "bg-rose-50 text-rose-700"
                                          }`}
                                        >
                                          {acierta ? `+${maxPts} pts` : "0 pts"}
                                        </span>
                                      </div>
                                    );
                                  }

                                  const acierta =
                                    prg.respuestaCorrecta && marcada === prg.respuestaCorrecta;

                                  return (
                                    <div
                                      key={prg.id}
                                      className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs flex flex-wrap items-center justify-between gap-2"
                                    >
                                      <div>
                                        <span className="font-medium text-slate-600">
                                          P{idx + 1} ({maxPts} pts):{" "}
                                        </span>
                                        <span className="text-slate-900 font-semibold">
                                          {marcada || "Sin respuesta"}
                                        </span>
                                        {prg.respuestaCorrecta && (
                                          <span className="text-[11px] text-slate-400 ml-2">
                                            (Clave: {prg.respuestaCorrecta})
                                          </span>
                                        )}
                                      </div>

                                      <span
                                        className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                                          acierta
                                            ? "bg-emerald-50 text-emerald-700"
                                            : "bg-rose-50 text-rose-700"
                                        }`}
                                      >
                                        {acierta ? `+${maxPts} pts` : "0 pts"}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}