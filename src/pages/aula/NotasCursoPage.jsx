import { useMemo, useRef, useState } from "react";
import {
  Calculator,
  Plus,
  CheckCircle2,
  EyeOff,
  Sigma,
  Table2,
  ListChecks,
  Edit3,
  Trash2,
  ChevronDown,
  ChevronRight,
  Lock,
  AlertCircle,
} from "lucide-react";
import { useAuth, slugEvaluacion, validarYEvaluarFormula } from "../../context/AuthContext";

const ESCALAS_UCURSOS = [
  "1.0 - 7.0",
  "1.00 - 7.00",
  "1.000 - 7.000",
  "0% - 100%",
  "I - MB ( Insuficiente, Suficiente, Bueno, MuyBueno )",
  "R - D ( Reprobado, Suficiente, A-, Aprobado, A+, Distinción )",
  "1 - 10 ( equivalencia 4.0 = 6 )",
  "150 - 850 puntos",
  "R - A (Reprobado - Aprobado)",
  "100 - 1000 puntos",
];

const OPCIONES_I_MB = ["I", "S", "B", "MB"];
const OPCIONES_R_D = ["R", "S", "A-", "A", "A+", "D"];
const OPCIONES_R_A = ["R", "A"];

function esEscalaBase7(escala) {
  return (
    escala === "1.0 - 7.0" ||
    escala === "1.00 - 7.00" ||
    escala === "1.000 - 7.000"
  );
}

function obtenerDecimalesEscala(escala) {
  if (escala === "1.000 - 7.000") return 3;
  if (escala === "1.00 - 7.00") return 2;
  if (escala === "1.0 - 7.0") return 1;
  return 0;
}

function esEscalaNumericaLibre(escala) {
  return (
    esEscalaBase7(escala) ||
    escala === "0% - 100%" ||
    escala === "1 - 10 ( equivalencia 4.0 = 6 )" ||
    escala === "150 - 850 puntos" ||
    escala === "100 - 1000 puntos"
  );
}

function formatearDecimalAlTeclear(rawInput, escala) {
  if (rawInput === "") return "";
  const limpio = String(rawInput).replace(",", ".");
  if (!esEscalaBase7(escala)) return limpio;

  const dec = obtenerDecimalesEscala(escala);
  if (!limpio.includes(".")) {
    const soloDigitos = limpio.replace(/\D/g, "");
    if (soloDigitos.length >= 2) {
      return `${soloDigitos.slice(0, 1)}.${soloDigitos.slice(1, 1 + dec)}`;
    }
  }
  return limpio;
}

function parsearValorFinal(valor, escala = "1.0 - 7.0") {
  if (valor === "" || valor === null || valor === undefined) return null;
  if (typeof valor === "number" && !Number.isNaN(valor)) return valor;

  const texto = String(valor).trim();
  if (!texto) return null;
  if (!esEscalaNumericaLibre(escala)) return texto;

  const num = Number(texto.replace(",", "."));
  if (Number.isNaN(num)) return null;
  return num;
}

function formatearValorMostrar(valor, escala = "1.0 - 7.0") {
  if (valor === null || valor === undefined || valor === "") return "—";
  if (typeof valor === "number" && !Number.isNaN(valor)) {
    const dec = obtenerDecimalesEscala(escala);
    if (dec > 0) return valor.toFixed(dec);
    if (escala === "0% - 100%") return `${Math.round(valor)}%`;
    return String(Math.round(valor));
  }
  return String(valor);
}

const FUNCIONES_DISPONIBLES = [
  { token: "PROMEDIO()", ayuda: "Promedio de las notas indicadas" },
  { token: "MEJOR()", ayuda: "Nota más alta" },
  { token: "PEOR()", ayuda: "Nota más baja" },
  { token: "MEJORX(2, )", ayuda: "Suma las X mejores notas" },
  { token: "PEORX(2, )", ayuda: "Suma las X peores notas" },
  { token: "SI(, , )", ayuda: "SI(condición, si_verdadero, si_falso)" },
  { token: "Y(, )", ayuda: "Verdadero si se cumplen todas las condiciones" },
  { token: "O(, )", ayuda: "Verdadero si se cumple al menos una" },
  { token: "REDONDEAR(, 1)", ayuda: "Redondea nota a X decimales" },
  { token: "EXISTE()", ayuda: "Verdadero si la evaluación tiene nota" },
  { token: "VALOR()", ayuda: "Nota si existe, o 0 si no" },
];

const OPERADORES_DISPONIBLES = [
  "+",
  "-",
  "*",
  "/",
  "(",
  ")",
  ",",
  ">=",
  "<=",
  "==",
  "!=",
  ">",
  "<",
];

function InputCalificacionEscala({ escala, value, onChange, placeholder = "—" }) {
  const [borrador, setBorrador] = useState(null);

  if (escala === "I - MB ( Insuficiente, Suficiente, Bueno, MuyBueno )") {
    return (
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value || null)}
        className="border border-slate-300 rounded px-2 py-1 text-xs font-semibold bg-white"
      >
        <option value="">{placeholder}</option>
        {OPCIONES_I_MB.map((op) => (
          <option key={op} value={op}>
            {op}
          </option>
        ))}
      </select>
    );
  }

  if (escala === "R - D ( Reprobado, Suficiente, A-, Aprobado, A+, Distinción )") {
    return (
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value || null)}
        className="border border-slate-300 rounded px-2 py-1 text-xs font-semibold bg-white"
      >
        <option value="">{placeholder}</option>
        {OPCIONES_R_D.map((op) => (
          <option key={op} value={op}>
            {op}
          </option>
        ))}
      </select>
    );
  }

  if (escala === "R - A (Reprobado - Aprobado)") {
    return (
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value || null)}
        className="border border-slate-300 rounded px-2 py-1 text-xs font-semibold bg-white"
      >
        <option value="">{placeholder}</option>
        {OPCIONES_R_A.map((op) => (
          <option key={op} value={op}>
            {op}
          </option>
        ))}
      </select>
    );
  }

  const dec = obtenerDecimalesEscala(escala);
  const textoGuardado =
    typeof value === "number" && !Number.isNaN(value)
      ? dec > 0
        ? String(value)
        : String(Math.round(value))
      : value ?? "";

  const valorVisible = borrador !== null ? borrador : textoGuardado;

  return (
    <input
      type="text"
      inputMode={dec > 0 ? "decimal" : "numeric"}
      value={valorVisible}
      onChange={(e) => {
        const sig = formatearDecimalAlTeclear(e.target.value, escala);
        setBorrador(sig);
        if (sig === "") {
          onChange(null);
          return;
        }
        const parsed = parsearValorFinal(sig, escala);
        if (parsed !== null) {
          onChange(parsed);
        }
      }}
      onBlur={() => {
        if (borrador === null) return;
        const parsed = parsearValorFinal(borrador, escala);
        setBorrador(null);
        onChange(parsed);
      }}
      placeholder={placeholder}
      className="w-24 border border-slate-300 rounded px-2 py-1 text-xs font-semibold bg-white text-right"
    />
  );
}

function ConstructorFormula({
  formula,
  onChangeFormula,
  enBlancoComoUno,
  onChangeBlanco,
  notasCurso,
  idExcluido,
  estudiantesDelCurso,
}) {
  const textareaRef = useRef(null);

  const disponibles = useMemo(
    () => notasCurso.filter((n) => n.id !== idExcluido),
    [notasCurso, idExcluido]
  );

  const porCategoria = useMemo(() => {
    const mapa = new Map();
    disponibles.forEach((ev) => {
      const cat = (ev.categoria || "Evaluaciones").trim();
      if (!mapa.has(cat)) mapa.set(cat, []);
      mapa.get(cat).push(ev);
    });
    return Array.from(mapa.entries());
  }, [disponibles]);

  const contextoEjemplo = useMemo(() => {
    const ctx = {};
    const primerEstId = estudiantesDelCurso[0]?.personaId;
    disponibles.forEach((ev) => {
      const s = ev.slug || slugEvaluacion(ev.evaluacion);
      if (!s) return;
      const notaEst = primerEstId ? ev.calificaciones?.[primerEstId] : null;
      if (typeof notaEst === "number" && !Number.isNaN(notaEst)) {
        ctx[s] = notaEst;
      } else {
        const nums = Object.values(ev.calificaciones || {}).filter(
          (v) => typeof v === "number" && !Number.isNaN(v)
        );
        ctx[s] = nums.length > 0 ? nums[0] : null;
      }
    });
    return ctx;
  }, [disponibles, estudiantesDelCurso]);

  const preview = useMemo(
    () => validarYEvaluarFormula(formula, contextoEjemplo, enBlancoComoUno),
    [formula, contextoEjemplo, enBlancoComoUno]
  );

  function insertarEnCursor(textoAInsertar, posicionarAdentro = false) {
    const el = textareaRef.current;
    const actual = formula || "";

    if (!el) {
      onChangeFormula(actual ? `${actual} ${textoAInsertar}` : textoAInsertar);
      return;
    }

    const start = el.selectionStart ?? actual.length;
    const end = el.selectionEnd ?? actual.length;

    const antes = actual.slice(0, start);
    const despues = actual.slice(end);
    const necesitaEspacioAntes =
      antes.length > 0 &&
      !/[\s(,+*/\-<>!=]$/.test(antes) &&
      !/^[),+*/\-<>!=]/.test(textoAInsertar);
    const prefijo = necesitaEspacioAntes ? " " : "";
    const bloque = `${prefijo}${textoAInsertar}`;
    const siguienteTexto = `${antes}${bloque}${despues}`;

    onChangeFormula(siguienteTexto);

    requestAnimationFrame(() => {
      el.focus();
      let cursorObjetivo = start + bloque.length;
      if (posicionarAdentro) {
        const idxAbre = bloque.indexOf("(");
        if (idxAbre !== -1) {
          cursorObjetivo = start + idxAbre + 1;
        }
      }
      el.setSelectionRange(cursorObjetivo, cursorObjetivo);
    });
  }

  return (
    <div className="space-y-3 pt-2 border-t border-slate-100">
      <div>
        <div className="flex items-center justify-between gap-2 mb-1">
          <label className="block text-xs font-semibold text-slate-800">Fórmula</label>
          <span className="text-[11px] text-slate-500">
            Funciones en MAYÚSCULAS · Evaluaciones en minúscula
          </span>
        </div>

        <textarea
          ref={textareaRef}
          rows={3}
          value={formula}
          onChange={(e) => onChangeFormula(e.target.value)}
          placeholder="Ej: PROMEDIO(control_01) o SI(control_01>=4.0, control_01, PEOR(control_01, 3.8))"
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
        />

        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
          {!formula?.trim() ? (
            <span className="text-slate-500">
              Escribe o haz clic en una evaluación o función para armar la fórmula.
            </span>
          ) : !preview.ok ? (
            <span className="inline-flex items-center gap-1.5 text-rose-700 font-medium">
              <AlertCircle size={14} />
              {preview.error}
            </span>
          ) : (
            <span className="text-slate-700">
              Resultado de prueba:{" "}
              <strong className="text-slate-900">
                {typeof preview.valor === "number"
                  ? preview.valor.toFixed(1)
                  : preview.valor === null
                  ? "Sin nota (falta nota base)"
                  : String(preview.valor)}
              </strong>
            </span>
          )}
        </div>
      </div>

      <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
        <input
          type="checkbox"
          checked={enBlancoComoUno}
          onChange={(e) => onChangeBlanco(e.target.checked)}
        />
        <span>Convertir notas en blanco de las evaluaciones utilizadas en 1.0</span>
      </label>

      <div className="bg-slate-900/5 border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
        <div>
          <h3 className="font-bold text-slate-900 mb-1.5">Evaluaciones Disponibles</h3>
          {porCategoria.length === 0 ? (
            <p className="text-slate-500">No hay otras evaluaciones disponibles.</p>
          ) : (
            <div className="space-y-2">
              {porCategoria.map(([cat, lista]) => (
                <div key={cat} className="space-y-1">
                  <div className="font-semibold text-slate-700">{cat}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {lista.map((ev) => {
                      const slug = ev.slug || slugEvaluacion(ev.evaluacion);
                      const ejemploVal = contextoEjemplo[slug];
                      const ejemploTexto =
                        typeof ejemploVal === "number" ? ejemploVal.toFixed(1) : "—";
                      return (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => insertarEnCursor(slug, false)}
                          className="inline-flex items-center gap-1.5 bg-white hover:bg-sky-50 border border-slate-300 rounded-md px-2.5 py-1 text-slate-800 cursor-pointer"
                        >
                          <span>{ev.evaluacion}</span>
                          <span className="font-mono text-[11px] text-sky-700 font-semibold">
                            {slug}
                          </span>
                          <span className="text-slate-400">Ej: {ejemploTexto}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-200">
          <div>
            <div className="font-bold text-slate-800 mb-1.5">Operadores</div>
            <div className="flex flex-wrap gap-1.5">
              {OPERADORES_DISPONIBLES.map((op) => (
                <button
                  key={op}
                  type="button"
                  onClick={() => insertarEnCursor(op, false)}
                  className="px-2 py-0.5 bg-white border border-slate-300 rounded font-mono text-slate-800 hover:bg-slate-100 cursor-pointer"
                >
                  {op}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="font-bold text-slate-800 mb-1.5">Funciones</div>
            <div className="flex flex-wrap gap-1.5">
              {FUNCIONES_DISPONIBLES.map((fn) => (
                <button
                  key={fn.token}
                  type="button"
                  title={fn.ayuda}
                  onClick={() => insertarEnCursor(fn.token, true)}
                  className="px-2 py-0.5 bg-white border border-slate-300 rounded font-mono text-[11px] text-sky-800 hover:bg-sky-50 cursor-pointer"
                >
                  {fn.token}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function NotasCursoPage() {
  const {
    modoGlobal,
    rolEnCurso,
    permisosEnCurso,
    personaActiva,
    personasDeInstitucion,
    cursoActivo,
    notasCurso,
    crearEvaluacionNotas,
    editarEvaluacionNotas,
    eliminarEvaluacionNotas,
    actualizarCalificacionEvaluacion,
    alternarPublicacionNotas,
  } = useAuth();

  const [vistaActiva, setVistaActiva] = useState("evaluaciones");
  const [mostrarFormularioNueva, setMostrarFormularioNueva] = useState(false);

  const [tipoEvaluacion, setTipoEvaluacion] = useState("normal");
  const [titulo, setTitulo] = useState("");
  const [categoria, setCategoria] = useState("Controles");
  const [fecha, setFecha] = useState(new Date().toISOString().slice(0, 10));
  const [escala, setEscala] = useState("1.0 - 7.0");
  const [observaciones, setObservaciones] = useState("");
  const [formula, setFormula] = useState("");
  const [enBlancoComoUno, setEnBlancoComoUno] = useState(false);
  const [publicado, setPublicado] = useState(false);
  const [notasDraft, setNotasDraft] = useState({});
  const [errorFormNueva, setErrorFormNueva] = useState("");

  const [editandoId, setEditandoId] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [errorFormEdit, setErrorFormEdit] = useState("");

  const [expandidaId, setExpandidaId] = useState(null);

  if (!cursoActivo) return null;

  const puedeGestionar =
    modoGlobal === "admin" ||
    modoGlobal === "superadmin" ||
    (rolEnCurso && rolEnCurso !== "estudiante" && Boolean(permisosEnCurso?.notas));

  const vistaEfectiva = puedeGestionar ? vistaActiva : "evaluaciones";

  const estudiantesDelCurso = cursoActivo.equipoCurso
    .filter((m) => m.rolCurso === "estudiante")
    .map((m) => ({
      ...m,
      persona: personasDeInstitucion.find((p) => p.id === m.personaId),
    }))
    .filter((item) => Boolean(item.persona));

  const evaluacionesVisibles = puedeGestionar
    ? notasCurso
    : notasCurso.filter((n) => n.publicado);

  const gruposPorCategoria = useMemo(() => {
    const mapa = new Map();
    evaluacionesVisibles.forEach((ev) => {
      const cat = (ev.categoria || "Evaluaciones").trim();
      if (!mapa.has(cat)) mapa.set(cat, []);
      mapa.get(cat).push(ev);
    });
    return Array.from(mapa.entries());
  }, [evaluacionesVisibles]);

  function resetNueva() {
    setTipoEvaluacion("normal");
    setTitulo("");
    setCategoria("Controles");
    setFecha(new Date().toISOString().slice(0, 10));
    setEscala("1.0 - 7.0");
    setObservaciones("");
    setFormula("");
    setEnBlancoComoUno(false);
    setPublicado(false);
    setNotasDraft({});
    setErrorFormNueva("");
  }

  function handleCrearNueva(e) {
    e.preventDefault();
    if (!titulo.trim()) return;

    if (tipoEvaluacion === "calculada") {
      const check = validarYEvaluarFormula(formula, {}, enBlancoComoUno);
      if (!check.ok) {
        setErrorFormNueva(check.error || "Revisa la fórmula ingresada.");
        return;
      }
    }

    const iniciales = {};
    if (tipoEvaluacion === "normal") {
      estudiantesDelCurso.forEach((est) => {
        const raw = notasDraft[est.personaId];
        const parsed = parsearValorFinal(raw, escala);
        if (parsed !== null && parsed !== "") {
          iniciales[est.personaId] = parsed;
        }
      });
    }

    crearEvaluacionNotas({
      evaluacion: titulo,
      tipoEvaluacion,
      categoria,
      fecha,
      escala,
      observaciones,
      formula,
      enBlancoComoUno,
      calificaciones: iniciales,
      publicado,
    });

    resetNueva();
    setMostrarFormularioNueva(false);
  }

  function abrirEdicion(ev) {
    setErrorFormEdit("");
    setEditandoId(ev.id);
    setEditForm({
      evaluacion: ev.evaluacion || "",
      tipoEvaluacion: ev.esNotaFinal ? "calculada" : ev.tipoEvaluacion || "normal",
      categoria: ev.categoria || "Evaluaciones",
      fecha: ev.fecha || "",
      escala: ev.escala || "1.0 - 7.0",
      observaciones: ev.observaciones || "",
      formula: ev.formula || "",
      enBlancoComoUno: Boolean(ev.enBlancoComoUno),
      publicado: Boolean(ev.publicado),
      esNotaFinal: Boolean(ev.esNotaFinal),
      protegidaActa: Boolean(ev.protegidaActa),
    });
  }

  function handleGuardarEdicion(e) {
    e.preventDefault();
    if (!editandoId || !editForm) return;

    if (editForm.tipoEvaluacion === "calculada") {
      const check = validarYEvaluarFormula(
        editForm.formula,
        {},
        Boolean(editForm.enBlancoComoUno)
      );
      if (!check.ok) {
        setErrorFormEdit(check.error || "Revisa la fórmula ingresada.");
        return;
      }
    }

    editarEvaluacionNotas(editandoId, editForm);
    setEditandoId(null);
    setEditForm(null);
    setErrorFormEdit("");
  }

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setVistaActiva("evaluaciones")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              vistaEfectiva === "evaluaciones"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <ListChecks size={14} />
            Evaluaciones ({evaluacionesVisibles.length})
          </button>

          {puedeGestionar && (
            <button
              type="button"
              onClick={() => setVistaActiva("resumen")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                vistaEfectiva === "resumen"
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              <Table2 size={14} />
              Resumen
            </button>
          )}
        </div>

        {puedeGestionar && vistaEfectiva === "evaluaciones" && (
          <button
            type="button"
            onClick={() => {
              setEditandoId(null);
              setErrorFormNueva("");
              setMostrarFormularioNueva((prev) => !prev);
            }}
            className="inline-flex items-center gap-1.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer"
          >
            <Plus size={14} />
            {mostrarFormularioNueva ? "Cerrar" : "Agregar Evaluación"}
          </button>
        )}
      </div>

      {puedeGestionar && vistaEfectiva === "evaluaciones" && mostrarFormularioNueva && (
        <form
          onSubmit={handleCrearNueva}
          className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
        >
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Calculator size={18} className="text-sky-600" />
            <h2 className="text-sm font-bold text-slate-900">Información de la Evaluación</h2>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-slate-700">Tipo de Evaluación</span>
            <div className="flex flex-col sm:flex-row gap-3 text-xs">
              <label className="inline-flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 cursor-pointer">
                <input
                  type="radio"
                  name="nuevoTipoEval"
                  checked={tipoEvaluacion === "normal"}
                  onChange={() => {
                    setErrorFormNueva("");
                    setTipoEvaluacion("normal");
                  }}
                />
                <span>Normal</span>
              </label>

              <label className="inline-flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 cursor-pointer">
                <input
                  type="radio"
                  name="nuevoTipoEval"
                  checked={tipoEvaluacion === "calculada"}
                  onChange={() => {
                    setErrorFormNueva("");
                    setTipoEvaluacion("calculada");
                  }}
                />
                <span>Con notas calculadas en base a una fórmula sobre otras evaluaciones</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Título *</label>
              <input
                type="text"
                required
                placeholder="Ej: Certamen 1, Promedio Controles..."
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Categoría</label>
              <input
                type="text"
                list="cats-notas"
                placeholder="Ej: Certámenes, Controles, Notas para el Acta"
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
              <datalist id="cats-notas">
                <option value="Certámenes" />
                <option value="Controles" />
                <option value="Tareas" />
                <option value="Notas para el Acta" />
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Fecha</label>
              <input
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Escala de Notas *
              </label>
              <select
                value={escala}
                onChange={(e) => {
                  setEscala(e.target.value);
                  setNotasDraft({});
                }}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
              >
                {ESCALAS_UCURSOS.map((esc) => (
                  <option key={esc} value={esc}>
                    {esc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Observaciones
              </label>
              <input
                type="text"
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>

          {tipoEvaluacion === "calculada" ? (
            <ConstructorFormula
              formula={formula}
              onChangeFormula={(val) => {
                setErrorFormNueva("");
                setFormula(val);
              }}
              enBlancoComoUno={enBlancoComoUno}
              onChangeBlanco={setEnBlancoComoUno}
              notasCurso={notasCurso}
              idExcluido={null}
              estudiantesDelCurso={estudiantesDelCurso}
            />
          ) : (
            estudiantesDelCurso.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <span className="text-xs font-semibold text-slate-700">
                  Calificaciones ({escala}, opcional):
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {estudiantesDelCurso.map((est) => (
                    <div
                      key={est.personaId}
                      className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2"
                    >
                      <span className="text-xs font-medium text-slate-800 truncate">
                        {est.persona.nombre}
                      </span>
                      <InputCalificacionEscala
                        escala={escala}
                        value={notasDraft[est.personaId] ?? ""}
                        onChange={(val) =>
                          setNotasDraft((prev) => ({
                            ...prev,
                            [est.personaId]: val,
                          }))
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>
            )
          )}

          {errorFormNueva && (
            <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
              {errorFormNueva}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div className="flex items-center gap-4 text-sm">
              <span className="text-xs font-medium text-slate-700">Publicada:</span>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="nuevoPubEval"
                  checked={publicado === true}
                  onChange={() => setPublicado(true)}
                />
                <span>Sí</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="nuevoPubEval"
                  checked={publicado === false}
                  onChange={() => setPublicado(false)}
                />
                <span>No</span>
              </label>
            </div>

            <button
              type="submit"
              className="bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold px-4 py-2 rounded-lg cursor-pointer"
            >
              Guardar
            </button>
          </div>
        </form>
      )}

      {puedeGestionar && vistaEfectiva === "evaluaciones" && editandoId && editForm && (
        <form
          onSubmit={handleGuardarEdicion}
          className="bg-white border-2 border-sky-200 rounded-xl p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Sigma size={18} className="text-sky-700" />
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Editar evaluación — {editForm.evaluacion}
                </h2>
                {editForm.esNotaFinal && (
                  <p className="text-[11px] text-slate-500">
                    Nota Final queda fija como calculada; configura aquí la fórmula sobre las demás
                    evaluaciones.
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditandoId(null);
                setEditForm(null);
                setErrorFormEdit("");
              }}
              className="text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Cancelar
            </button>
          </div>

          {!editForm.esNotaFinal && (
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-slate-700">Tipo de Evaluación</span>
              <div className="flex flex-col sm:flex-row gap-3 text-xs">
                <label className="inline-flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 cursor-pointer">
                  <input
                    type="radio"
                    name="editTipoEval"
                    checked={editForm.tipoEvaluacion === "normal"}
                    onChange={() =>
                      setEditForm((prev) => ({ ...prev, tipoEvaluacion: "normal" }))
                    }
                  />
                  <span>Normal</span>
                </label>

                <label className="inline-flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 cursor-pointer">
                  <input
                    type="radio"
                    name="editTipoEval"
                    checked={editForm.tipoEvaluacion === "calculada"}
                    onChange={() =>
                      setEditForm((prev) => ({ ...prev, tipoEvaluacion: "calculada" }))
                    }
                  />
                  <span>Con notas calculadas en base a una fórmula sobre otras evaluaciones</span>
                </label>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Título</label>
              {editForm.esNotaFinal ? (
                <div className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 flex items-center justify-between">
                  <span>{editForm.evaluacion}</span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                    <Lock size={11} /> Protegida por Acta
                  </span>
                </div>
              ) : (
                <input
                  type="text"
                  required
                  value={editForm.evaluacion}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, evaluacion: e.target.value }))
                  }
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Categoría</label>
              <input
                type="text"
                value={editForm.categoria}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, categoria: e.target.value }))
                }
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Escala de Notas
              </label>
              <select
                value={editForm.escala || "1.0 - 7.0"}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, escala: e.target.value }))
                }
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
              >
                {ESCALAS_UCURSOS.map((esc) => (
                  <option key={esc} value={esc}>
                    {esc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Fecha</label>
              <input
                type="date"
                value={editForm.fecha}
                onChange={(e) => setEditForm((prev) => ({ ...prev, fecha: e.target.value }))}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>

          {editForm.tipoEvaluacion === "calculada" && (
            <ConstructorFormula
              formula={editForm.formula}
              onChangeFormula={(val) => {
                setErrorFormEdit("");
                setEditForm((prev) => ({ ...prev, formula: val }));
              }}
              enBlancoComoUno={editForm.enBlancoComoUno}
              onChangeBlanco={(val) =>
                setEditForm((prev) => ({ ...prev, enBlancoComoUno: val }))
              }
              notasCurso={notasCurso}
              idExcluido={editandoId}
              estudiantesDelCurso={estudiantesDelCurso}
            />
          )}

          {errorFormEdit && (
            <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
              {errorFormEdit}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div className="flex items-center gap-4 text-sm">
              <span className="text-xs font-medium text-slate-700">Publicada:</span>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="editPubEval"
                  checked={editForm.publicado === true}
                  onChange={() => setEditForm((prev) => ({ ...prev, publicado: true }))}
                />
                <span>Sí</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="editPubEval"
                  checked={editForm.publicado === false}
                  onChange={() => setEditForm((prev) => ({ ...prev, publicado: false }))}
                />
                <span>No</span>
              </label>
            </div>

            <button
              type="submit"
              className="bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold px-4 py-2 rounded-lg cursor-pointer"
            >
              Guardar cambios
            </button>
          </div>
        </form>
      )}

      {vistaEfectiva === "evaluaciones" && (
        <div className="space-y-3">
          {gruposPorCategoria.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center text-sm text-slate-500">
              No hay evaluaciones disponibles en este curso.
            </div>
          ) : (
            gruposPorCategoria.map(([nombreCategoria, listaEvaluaciones]) => (
              <div
                key={nombreCategoria}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden"
              >
                <div className="bg-slate-50 border-b border-slate-200 px-4 py-2 flex items-center justify-between">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    {nombreCategoria}
                  </h2>
                  <span className="text-[11px] font-medium text-slate-500">
                    {listaEvaluaciones.length}{" "}
                    {listaEvaluaciones.length === 1 ? "evaluación" : "evaluaciones"}
                  </span>
                </div>

                <ul className="divide-y divide-slate-100">
                  {listaEvaluaciones.map((ev, idx) => {
                    const esCalculada = ev.tipoEvaluacion === "calculada";
                    const estaExpandida = expandidaId === ev.id;
                    const slug = ev.slug || slugEvaluacion(ev.evaluacion) || `eval_${idx + 1}`;
                    const escalaEval = ev.escala || "1.0 - 7.0";
                    const notaPropia =
                      personaActiva?.id && ev.calificaciones
                        ? ev.calificaciones[personaActiva.id]
                        : null;

                    return (
                      <li key={ev.id} className="bg-white">
                        <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors">
                          <button
                            type="button"
                            onClick={() => setExpandidaId(estaExpandida ? null : ev.id)}
                            className="flex items-center gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
                          >
                            {estaExpandida ? (
                              <ChevronDown size={15} className="text-slate-500 shrink-0" />
                            ) : (
                              <ChevronRight size={15} className="text-slate-400 shrink-0" />
                            )}

                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-semibold text-slate-900 truncate">
                                  {ev.evaluacion}
                                </span>
                                <span className="font-mono text-[11px] text-sky-700 bg-sky-50 px-1.5 py-0.5 rounded">
                                  {slug}
                                </span>
                                {esCalculada && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full">
                                    <Sigma size={11} />
                                    Calculada
                                  </span>
                                )}
                                {ev.esNotaFinal && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                                    <Lock size={10} />
                                    Nota final
                                  </span>
                                )}
                              </div>

                              <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-2 mt-0.5">
                                {ev.fecha && <span>Fecha: {ev.fecha}</span>}
                                <span>· Escala: {escalaEval}</span>
                                {esCalculada && ev.formula && (
                                  <span className="font-mono text-slate-600 truncate max-w-md">
                                    · {ev.formula}
                                  </span>
                                )}
                              </div>
                            </div>
                          </button>

                          <div className="flex items-center gap-2 shrink-0">
                            {!puedeGestionar && (
                              <span className="text-sm font-bold text-slate-900 bg-slate-100 px-3 py-1 rounded-lg">
                                {formatearValorMostrar(notaPropia, escalaEval)}
                              </span>
                            )}

                            {puedeGestionar && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => alternarPublicacionNotas(ev.id)}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                                    ev.publicado
                                      ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                  }`}
                                >
                                  {ev.publicado ? (
                                    <>
                                      <CheckCircle2 size={12} />
                                      Publicada
                                    </>
                                  ) : (
                                    <>
                                      <EyeOff size={12} />
                                      Oculta
                                    </>
                                  )}
                                </button>

                                <button
                                  type="button"
                                  onClick={() => abrirEdicion(ev)}
                                  title="Editar evaluación"
                                  className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                                >
                                  <Edit3 size={14} />
                                </button>

                                {!ev.esNotaFinal && (
                                  <button
                                    type="button"
                                    onClick={() => eliminarEvaluacionNotas(ev.id)}
                                    title="Eliminar evaluación"
                                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        </div>

                        {estaExpandida && (
                          <div className="px-4 pb-3 pt-2 bg-slate-50/70 border-t border-slate-100 space-y-2 text-xs">
                            {ev.observaciones && (
                              <p className="text-slate-600">
                                <strong className="text-slate-800">Observaciones:</strong>{" "}
                                {ev.observaciones}
                              </p>
                            )}

                            {puedeGestionar && estudiantesDelCurso.length > 0 && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 pt-1">
                                {estudiantesDelCurso.map((est) => {
                                  const val = ev.calificaciones?.[est.personaId];
                                  return (
                                    <div
                                      key={est.personaId}
                                      className="flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-lg px-3 py-1.5"
                                    >
                                      <span className="font-medium text-slate-800 truncate">
                                        {est.persona.nombre}
                                      </span>
                                      {esCalculada ? (
                                        <span className="font-bold text-slate-900">
                                          {formatearValorMostrar(val, escalaEval)}
                                        </span>
                                      ) : (
                                        <InputCalificacionEscala
                                          escala={escalaEval}
                                          value={val ?? ""}
                                          onChange={(nuevoVal) =>
                                            actualizarCalificacionEvaluacion(
                                              ev.id,
                                              est.personaId,
                                              nuevoVal
                                            )
                                          }
                                        />
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
          )}
        </div>
      )}

      {puedeGestionar && vistaEfectiva === "resumen" && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                  <th className="py-2.5 px-3.5">Estudiante</th>
                  {evaluacionesVisibles.map((ev) => (
                    <th key={ev.id} className="py-2.5 px-3.5 whitespace-nowrap">
                      {ev.evaluacion}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {estudiantesDelCurso.map((est) => (
                  <tr key={est.personaId} className="bg-white">
                    <td className="py-2.5 px-3.5 font-semibold text-slate-900 whitespace-nowrap">
                      {est.persona.nombre}
                    </td>
                    {evaluacionesVisibles.map((ev) => {
                      const val = ev.calificaciones?.[est.personaId];
                      return (
                        <td key={ev.id} className="py-2.5 px-3.5 font-medium text-slate-800">
                          {formatearValorMostrar(val, ev.escala || "1.0 - 7.0")}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}