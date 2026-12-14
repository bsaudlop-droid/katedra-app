import { useState } from "react";
import { CalendarCheck, Plus, CheckCircle2, EyeOff, Video } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const ESTADOS_ASISTENCIA = [
  { id: "presente", label: "Presente", badge: "bg-emerald-50 text-emerald-700" },
  { id: "ausente", label: "Ausente", badge: "bg-rose-50 text-rose-700" },
  { id: "justificado", label: "Justificado", badge: "bg-amber-50 text-amber-800" },
];

export default function AsistenciaCursoPage() {
  const {
    modoGlobal,
    rolEnCurso,
    permisosEnCurso,
    personaActiva,
    personasDeInstitucion,
    cursoActivo,
    asistenciasCurso,
    crearSesionAsistencia,
    alternarPublicacionAsistencia,
    actualizarEstadoAsistenciaEstudiante,
  } = useAuth();

  const [sesion, setSesion] = useState("");
  const [fechaSesion, setFechaSesion] = useState("2026-12-13");
  const [publicado, setPublicado] = useState(true);
  const [estadosDraft, setEstadosDraft] = useState({});

  if (!cursoActivo) return null;

  const puedeGestionar =
    modoGlobal === "admin" ||
    modoGlobal === "superadmin" ||
    (rolEnCurso && rolEnCurso !== "estudiante" && Boolean(permisosEnCurso?.asistencia));

  const estudiantesDelCurso = cursoActivo.equipoCurso
    .filter((m) => m.rolCurso === "estudiante")
    .map((m) => ({
      ...m,
      persona: personasDeInstitucion.find((p) => p.id === m.personaId),
    }))
    .filter((item) => Boolean(item.persona));

  const sesionesVisibles = puedeGestionar
    ? asistenciasCurso
    : asistenciasCurso.filter((a) => a.publicado);

  function setEstadoEstudiante(personaId, estado) {
    setEstadosDraft((prev) => ({ ...prev, [personaId]: estado }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!sesion.trim()) return;

    const registrosCompletos = {};
    estudiantesDelCurso.forEach((est) => {
      registrosCompletos[est.personaId] = estadosDraft[est.personaId] || "presente";
    });

    crearSesionAsistencia({
      sesion,
      fechaSesion,
      registros: registrosCompletos,
      publicado,
    });
    setSesion("");
    setEstadosDraft({});
  }

  return (
    <div className="space-y-5">
      {puedeGestionar && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
        >
          <div className="flex items-center gap-2">
            <CalendarCheck size={17} className="text-sky-600" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Registrar sesión de asistencia — {cursoActivo.codigo}
              </h2>
              <p className="text-xs text-slate-500">
                Pasa lista manualmente o revisa las sesiones creadas automáticamente desde Clase
                virtual.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Nombre de la sesión (ej: Clase 02 - Mitosis) *"
              value={sesion}
              onChange={(e) => setSesion(e.target.value)}
              className="md:col-span-2 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
            />
            <input
              type="date"
              value={fechaSesion}
              onChange={(e) => setFechaSesion(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
            />
          </div>

          {estudiantesDelCurso.length > 0 && (
            <div className="space-y-2 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
              <p className="text-xs font-semibold text-slate-700">
                Lista de estudiantes ({estudiantesDelCurso.length})
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {estudiantesDelCurso.map((est) => {
                  const actual = estadosDraft[est.personaId] || "presente";
                  return (
                    <div
                      key={est.personaId}
                      className="bg-white border border-slate-200 rounded-lg px-3 py-2 flex items-center justify-between gap-2"
                    >
                      <span className="text-xs font-medium text-slate-800 truncate">
                        {est.persona.nombre}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        {ESTADOS_ASISTENCIA.map((st) => (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => setEstadoEstudiante(est.personaId, st.id)}
                            className={`px-2 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                              actual === st.id
                                ? st.badge + " ring-1 ring-slate-300"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {st.label[0]}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-4 text-sm">
              <span className="text-xs font-medium text-slate-700">Publicado:</span>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="asiPublicado"
                  checked={publicado === true}
                  onChange={() => setPublicado(true)}
                />
                <span>Sí</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="asiPublicado"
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
              {publicado ? "Guardar y publicar" : "Guardar sin publicar"}
            </button>
          </div>
        </form>
      )}

      {sesionesVisibles.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500">
          No hay registros de asistencia publicados en este curso todavía.
        </div>
      ) : (
        <div className="space-y-4">
          {sesionesVisibles.map((item) => {
            const miEstado = personaActiva ? item.registros?.[personaActiva.id] : null;

            return (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-slate-900">{item.sesion}</h3>
                      {item.claseVirtualId && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-700 border border-sky-200">
                          <Video size={11} />
                          Desde clase virtual
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Fecha: {item.fechaSesion}
                      {item.horarioSesion ? ` · Horario: ${item.horarioSesion}` : ""} · Registrado
                      por {item.autor}
                    </p>
                  </div>

                  {puedeGestionar && (
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          item.publicado
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-800 border border-amber-200"
                        }`}
                      >
                        {item.publicado ? <CheckCircle2 size={11} /> : <EyeOff size={11} />}
                        {item.publicado ? "Publicado" : "No publicado"}
                      </span>

                      <button
                        type="button"
                        onClick={() => alternarPublicacionAsistencia(item.id)}
                        className={`text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer ${
                          item.publicado
                            ? "bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200"
                            : "bg-emerald-600 hover:bg-emerald-700 text-white"
                        }`}
                      >
                        {item.publicado ? "Despublicar" : "Publicar"}
                      </button>
                    </div>
                  )}
                </div>

                {rolEnCurso === "estudiante" && !puedeGestionar ? (
                  <div className="bg-slate-50 rounded-lg p-3 text-xs text-slate-700 flex items-center justify-between">
                    <span>Tu asistencia en esta sesión:</span>
                    <span className="font-bold capitalize text-slate-900">
                      {miEstado || "Sin registro"}
                    </span>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 pt-1">
                    {estudiantesDelCurso.map((est) => {
                      const stActual = item.registros?.[est.personaId] || "sin registro";
                      const badgeObj = ESTADOS_ASISTENCIA.find((x) => x.id === stActual);
                      return (
                        <div
                          key={est.personaId}
                          className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs flex items-center justify-between gap-2"
                        >
                          <span className="font-medium text-slate-800 truncate">
                            {est.persona.nombre}
                          </span>
                          {puedeGestionar ? (
                            <select
                              value={stActual === "sin registro" ? "" : stActual}
                              onChange={(e) =>
                                actualizarEstadoAsistenciaEstudiante(
                                  item.id,
                                  est.personaId,
                                  e.target.value
                                )
                              }
                              className={`px-2 py-0.5 rounded font-semibold capitalize border border-slate-200 cursor-pointer ${
                                badgeObj ? badgeObj.badge : "bg-white text-slate-600"
                              }`}
                            >
                              <option value="">Sin registro</option>
                              <option value="presente">Presente</option>
                              <option value="ausente">Ausente</option>
                              <option value="justificado">Justificado</option>
                            </select>
                          ) : (
                            <span
                              className={`px-2 py-0.5 rounded font-semibold capitalize ${
                                badgeObj ? badgeObj.badge : "bg-slate-200 text-slate-600"
                              }`}
                            >
                              {stActual}
                            </span>
                          )}
                        </div>
                      );
                    })}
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