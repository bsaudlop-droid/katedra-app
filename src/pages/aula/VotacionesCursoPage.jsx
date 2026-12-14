import { useMemo, useState } from "react";
import {
  Vote,
  Plus,
  CheckCircle2,
  EyeOff,
  Lock,
  Unlock,
  Trash2,
  Users,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function VotacionesCursoPage() {
  const {
    modoGlobal,
    rolEnCurso,
    permisosEnCurso,
    personaActiva,
    cursoActivo,
    votacionesCurso = [],
    crearVotacion,
    emitirVoto,
    alternarPublicacionVotacion,
    alternarCierreVotacion,
    eliminarVotacion,
  } = useAuth();

  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [tipoSeleccion, setTipoSeleccion] = useState("unica");
  const [opcionesDraft, setOpcionesDraft] = useState(["", ""]);
  const [publicado, setPublicado] = useState(true);
  const [errorForm, setErrorForm] = useState("");

  const [seleccionesDraft, setSeleccionesDraft] = useState({});

  if (!cursoActivo) return null;

  const puedeGestionar =
    modoGlobal === "admin" ||
    modoGlobal === "superadmin" ||
    (rolEnCurso && rolEnCurso !== "estudiante" && Boolean(permisosEnCurso?.votaciones));

  const votacionesVisibles = puedeGestionar
    ? votacionesCurso
    : votacionesCurso.filter((v) => v.publicado);

  const totalEstudiantesCurso = useMemo(
    () => cursoActivo.equipoCurso.filter((m) => m.rolCurso === "estudiante").length,
    [cursoActivo]
  );

  function actualizarOpcionDraft(idx, valor) {
    setErrorForm("");
    setOpcionesDraft((prev) => prev.map((op, i) => (i === idx ? valor : op)));
  }

  function agregarCampoOpcion() {
    setOpcionesDraft((prev) => [...prev, ""]);
  }

  function quitarCampoOpcion(idx) {
    if (opcionesDraft.length <= 2) return;
    setOpcionesDraft((prev) => prev.filter((_, i) => i !== idx));
  }

  function handleCrear(e) {
    e.preventDefault();
    const validas = opcionesDraft.map((o) => o.trim()).filter(Boolean);
    if (!titulo.trim()) {
      setErrorForm("Ingresa una pregunta o título para la votación.");
      return;
    }
    if (validas.length < 2) {
      setErrorForm("Agrega al menos 2 opciones para votar.");
      return;
    }

    crearVotacion({
      titulo,
      descripcion,
      tipoSeleccion,
      opciones: validas,
      publicado,
    });

    setTitulo("");
    setDescripcion("");
    setTipoSeleccion("unica");
    setOpcionesDraft(["", ""]);
    setPublicado(true);
    setErrorForm("");
    setMostrarFormulario(false);
  }

  function getSeleccionActual(vot) {
    if (seleccionesDraft[vot.id] !== undefined) {
      return seleccionesDraft[vot.id];
    }
    if (personaActiva && vot.votosPorPersona?.[personaActiva.id]) {
      return vot.votosPorPersona[personaActiva.id];
    }
    return [];
  }

  function toggleOpcionVoto(vot, opcionId) {
    const actual = getSeleccionActual(vot);
    if (vot.tipoSeleccion === "unica") {
      setSeleccionesDraft((prev) => ({ ...prev, [vot.id]: [opcionId] }));
      return;
    }
    const existe = actual.includes(opcionId);
    const siguiente = existe
      ? actual.filter((id) => id !== opcionId)
      : [...actual, opcionId];
    setSeleccionesDraft((prev) => ({ ...prev, [vot.id]: siguiente }));
  }

  function handleConfirmarVoto(vot) {
    const elegidas = getSeleccionActual(vot);
    if (!elegidas || elegidas.length === 0) return;
    emitirVoto(vot.id, elegidas);
  }

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-700">
            <Vote size={18} />
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-900">Votaciones del Curso</h1>
            <p className="text-xs text-slate-500">
              {votacionesVisibles.length}{" "}
              {votacionesVisibles.length === 1 ? "votación disponible" : "votaciones disponibles"}
            </p>
          </div>
        </div>

        {puedeGestionar && (
          <button
            type="button"
            onClick={() => {
              setErrorForm("");
              setMostrarFormulario((prev) => !prev);
            }}
            className="inline-flex items-center gap-1.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer"
          >
            <Plus size={14} />
            {mostrarFormulario ? "Cerrar" : "Nueva Votación"}
          </button>
        )}
      </div>

      {puedeGestionar && mostrarFormulario && (
        <form
          onSubmit={handleCrear}
          className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
        >
          <h2 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100">
            Crear Votación
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Pregunta o título *
              </label>
              <input
                type="text"
                required
                value={titulo}
                onChange={(e) => {
                  setErrorForm("");
                  setTitulo(e.target.value);
                }}
                placeholder="Ej: ¿Qué día hacemos el repaso general?"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Tipo de selección
              </label>
              <select
                value={tipoSeleccion}
                onChange={(e) => setTipoSeleccion(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
              >
                <option value="unica">Una sola opción</option>
                <option value="multiple">Selección múltiple</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Descripción o contexto
            </label>
            <textarea
              rows={2}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Detalles opcionales para quienes votan..."
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">Opciones *</span>
              <button
                type="button"
                onClick={agregarCampoOpcion}
                className="text-xs font-semibold text-sky-700 hover:text-sky-800 cursor-pointer"
              >
                + Agregar opción
              </button>
            </div>

            <div className="space-y-2">
              {opcionesDraft.map((op, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={op}
                    onChange={(e) => actualizarOpcionDraft(idx, e.target.value)}
                    placeholder={`Opción ${idx + 1}`}
                    className="flex-1 border border-slate-300 rounded-lg px-3 py-1.5 text-sm"
                  />
                  {opcionesDraft.length > 2 && (
                    <button
                      type="button"
                      onClick={() => quitarCampoOpcion(idx)}
                      className="text-xs text-rose-600 hover:text-rose-700 px-2 py-1 cursor-pointer"
                    >
                      Quitar
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {errorForm && (
            <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
              {errorForm}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div className="flex items-center gap-4 text-sm">
              <span className="text-xs font-medium text-slate-700">Publicada:</span>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="pubVotNueva"
                  checked={publicado === true}
                  onChange={() => setPublicado(true)}
                />
                <span>Sí</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="pubVotNueva"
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
              Guardar votación
            </button>
          </div>
        </form>
      )}

      {votacionesVisibles.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center text-sm text-slate-500">
          No hay votaciones activas o publicadas en este curso.
        </div>
      ) : (
        <div className="space-y-4">
          {votacionesVisibles.map((vot) => {
            const votosMap = vot.votosPorPersona || {};
            const totalVotantes = Object.keys(votosMap).length;
            const votoUsuarioActual = personaActiva ? votosMap[personaActiva.id] || [] : [];
            const yaVoto = votoUsuarioActual.length > 0;
            const seleccionActual = getSeleccionActual(vot);
            const puedeVotar = Boolean(personaActiva) && vot.publicado && !vot.cerrada;

            const conteoPorOpcion = {};
            vot.opciones.forEach((op) => {
              conteoPorOpcion[op.id] = 0;
            });
            Object.values(votosMap).forEach((listaIds) => {
              (listaIds || []).forEach((idOp) => {
                if (conteoPorOpcion[idOp] !== undefined) {
                  conteoPorOpcion[idOp] += 1;
                }
              });
            });

            return (
              <div
                key={vot.id}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-bold text-slate-900">{vot.titulo}</h2>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                          vot.cerrada
                            ? "bg-slate-100 text-slate-700 border-slate-200"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }`}
                      >
                        {vot.cerrada ? "Cerrada" : "Abierta"}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-50 text-slate-600 border border-slate-200">
                        {vot.tipoSeleccion === "multiple"
                          ? "Selección múltiple"
                          : "Opción única"}
                      </span>
                    </div>

                    {vot.descripcion && (
                      <p className="text-xs text-slate-600 mt-1">{vot.descripcion}</p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 mt-1.5">
                      <span>Por {vot.autor}</span>
                      <span>·</span>
                      <span>{vot.fecha}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1 text-slate-600 font-medium">
                        <Users size={12} />
                        {totalVotantes} {totalVotantes === 1 ? "voto" : "votos"}
                        {totalEstudiantesCurso > 0 ? ` / ${totalEstudiantesCurso} est.` : ""}
                      </span>
                    </div>
                  </div>

                  {puedeGestionar && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => alternarCierreVotacion(vot.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                      >
                        {vot.cerrada ? (
                          <>
                            <Unlock size={12} />
                            Reabrir
                          </>
                        ) : (
                          <>
                            <Lock size={12} />
                            Cerrar
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => alternarPublicacionVotacion(vot.id)}
                        className={`inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer ${
                          vot.publicado
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-amber-50 text-amber-800 border border-amber-200"
                        }`}
                      >
                        {vot.publicado ? (
                          <>
                            <CheckCircle2 size={13} />
                            Publicada
                          </>
                        ) : (
                          <>
                            <EyeOff size={13} />
                            No publicada
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => eliminarVotacion(vot.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  {vot.opciones.map((op) => {
                    const cantVotos = conteoPorOpcion[op.id] || 0;
                    const porcentaje =
                      totalVotantes > 0 ? Math.round((cantVotos / totalVotantes) * 100) : 0;
                    const estaMarcada = seleccionActual.includes(op.id);
                    const votoGuardado = votoUsuarioActual.includes(op.id);

                    return (
                      <div
                        key={op.id}
                        className={`border rounded-lg p-3 space-y-1.5 ${
                          votoGuardado
                            ? "border-sky-300 bg-sky-50/40"
                            : "border-slate-200 bg-slate-50/50"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <label className="inline-flex items-center gap-2 font-medium text-slate-800 cursor-pointer">
                            <input
                              type={vot.tipoSeleccion === "multiple" ? "checkbox" : "radio"}
                              name={`voto_${vot.id}`}
                              disabled={!puedeVotar}
                              checked={estaMarcada}
                              onChange={() => toggleOpcionVoto(vot, op.id)}
                            />
                            <span>{op.texto}</span>
                          </label>

                          <span className="text-slate-600 font-semibold shrink-0">
                            {cantVotos} ({porcentaje}%)
                          </span>
                        </div>

                        <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-sky-600 transition-all"
                            style={{ width: `${porcentaje}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {puedeVotar && (
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <span className="text-xs text-slate-500">
                      {yaVoto
                        ? "Ya emitiste tu voto; puedes cambiarlo mientras la votación esté abierta."
                        : "Selecciona una opción y confirma tu voto."}
                    </span>

                    <button
                      type="button"
                      disabled={seleccionActual.length === 0}
                      onClick={() => handleConfirmarVoto(vot)}
                      className="bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer disabled:cursor-not-allowed"
                    >
                      {yaVoto ? "Actualizar voto" : "Votar"}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}