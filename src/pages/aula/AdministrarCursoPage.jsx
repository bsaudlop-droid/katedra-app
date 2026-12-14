import { useState } from "react";
import {
  SlidersHorizontal,
  UserPlus,
  Trash2,
  Shield,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { TODOS_LOS_SERVICIOS, useAuth } from "../../context/AuthContext";

const PERMISOS_CONFIGURABLES = [
  { key: "novedades", label: "Novedades" },
  { key: "material", label: "Material" },
  { key: "enlaces", label: "Enlaces" },
  { key: "clase", label: "Clase virtual" },
  { key: "foro", label: "Foro" },
  { key: "asistencia", label: "Asistencia" },
  { key: "tareas", label: "Tareas" },
  { key: "tests", label: "Tests" },
  { key: "votaciones", label: "Votaciones" },
  { key: "notas", label: "Notas" },
  { key: "acta", label: "Acta" },
];

export default function AdministrarCursoPage() {
  const {
    modoGlobal,
    rolEnCurso,
    cursoActivo,
    personasDeInstitucion,
    toggleServicioCurso,
    asignarRolEnCurso,
    agregarIntegrantePorNombreORut,
    quitarIntegranteCurso,
    togglePermisoIntegrante,
  } = useAuth();

  const [consulta, setConsulta] = useState("");
  const [personaSelectId, setPersonaSelectId] = useState(personasDeInstitucion[0]?.id || "");
  const [rolNuevo, setRolNuevo] = useState("ayudante");
  const [feedback, setFeedback] = useState(null);

  if (!cursoActivo) return null;

  const esEncargadoOAdmin =
    modoGlobal === "admin" || modoGlobal === "superadmin" || rolEnCurso === "encargado";

  const equipoDetallado = cursoActivo.equipoCurso.map((m) => {
    const persona = personasDeInstitucion.find((p) => p.id === m.personaId);
    return {
      ...m,
      nombre: persona?.nombre || "Usuario",
      rut: persona?.rut || "",
      email: persona?.email || "",
    };
  });

  function handleAgregarPorTexto(e) {
    e.preventDefault();
    const res = agregarIntegrantePorNombreORut(cursoActivo.id, consulta, rolNuevo);
    setFeedback(res);
    if (res.ok) setConsulta("");
  }

  function handleAgregarDesdeSelect() {
    if (!personaSelectId) return;
    const personaObj = personasDeInstitucion.find((p) => p.id === personaSelectId);
    asignarRolEnCurso(cursoActivo.id, personaSelectId, rolNuevo);
    setFeedback({
      ok: true,
      mensaje: `${personaObj?.nombre || "Integrante"} asignado/a como ${rolNuevo} en el curso.`,
    });
  }

  return (
    <div className="space-y-6">
      {/* 1. Activar / desactivar servicios del curso */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={18} className="text-sky-600" />
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Servicios habilitados en {cursoActivo.codigo}
            </h2>
            <p className="text-xs text-slate-500">
              Activa o desactiva los módulos disponibles en este curso.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
          {TODOS_LOS_SERVICIOS.map((srv) => {
            const activo = Boolean(cursoActivo.serviciosActivos?.[srv.id]);
            return (
              <button
                key={srv.id}
                type="button"
                disabled={!esEncargadoOAdmin}
                onClick={() => toggleServicioCurso(cursoActivo.id, srv.id)}
                className={`flex items-center justify-between px-3 py-2.5 rounded-lg border text-xs font-medium transition-colors ${
                  activo
                    ? "bg-sky-50/70 border-sky-300 text-slate-900"
                    : "bg-slate-50 border-slate-200 text-slate-400"
                } ${esEncargadoOAdmin ? "cursor-pointer" : "cursor-not-allowed opacity-75"}`}
              >
                <span>{srv.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                    activo ? "bg-sky-600 text-white" : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {activo ? "ON" : "OFF"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Agregar integrantes por nombre, RUT o selección directa */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <UserPlus size={18} className="text-sky-600" />
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Agregar integrantes al curso (encargado, participante, ayudante o estudiante)
            </h2>
            <p className="text-xs text-slate-500">
              Busca por nombre o RUT o elige directamente de la nómina de la institución.
            </p>
          </div>
        </div>

        {esEncargadoOAdmin ? (
          <div className="space-y-3">
            <form onSubmit={handleAgregarPorTexto} className="flex flex-wrap gap-2.5">
              <input
                type="text"
                placeholder="Buscar por nombre o RUT (ej: Sofía Aranda o 19.876.543-2)"
                value={consulta}
                onChange={(e) => setConsulta(e.target.value)}
                className="flex-1 min-w-[240px] border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
              />

              <select
                value={rolNuevo}
                onChange={(e) => setRolNuevo(e.target.value)}
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-sky-500"
              >
                <option value="ayudante">Ayudante</option>
                <option value="participante">Profesor participante</option>
                <option value="encargado">Profesor encargado</option>
                <option value="estudiante">Estudiante</option>
              </select>

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium px-4 py-2 rounded-lg cursor-pointer"
              >
                <UserPlus size={15} />
                Buscar y agregar
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
              <span className="text-slate-500">O selección rápida:</span>
              <select
                value={personaSelectId}
                onChange={(e) => setPersonaSelectId(e.target.value)}
                className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs bg-white"
              >
                {personasDeInstitucion.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre} ({p.rut || "sin RUT"})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAgregarDesdeSelect}
                className="bg-sky-600 hover:bg-sky-700 text-white font-medium px-3 py-1.5 rounded-lg cursor-pointer"
              >
                Asignar como {rolNuevo}
              </button>
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-500 bg-slate-50 p-3 rounded-lg">
            Solo el profesor encargado del curso o la administración puede agregar integrantes o
            modificar permisos.
          </p>
        )}

        {feedback && (
          <div
            className={`flex items-center gap-2 text-xs px-3 py-2 rounded-lg ${
              feedback.ok
                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                : "bg-amber-50 text-amber-800 border border-amber-200"
            }`}
          >
            {feedback.ok ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
            <span>{feedback.mensaje}</span>
          </div>
        )}
      </div>

      {/* 3. Permisos internos del equipo en el curso */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Shield size={18} className="text-sky-600" />
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Permisos internos del equipo en este curso
            </h2>
            <p className="text-xs text-slate-500">
              Define qué acciones puede realizar cada profesor participante o ayudante en esta
              asignatura.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {equipoDetallado.map((miembro) => {
            const esEncargado = miembro.rolCurso === "encargado";
            return (
              <div
                key={miembro.personaId}
                className="border border-slate-200 rounded-xl p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {miembro.nombre}{" "}
                      <span className="text-xs font-normal text-slate-500">
                        {miembro.rut ? `· ${miembro.rut}` : ""}
                      </span>
                    </p>
                    <span className="inline-block mt-0.5 text-[11px] font-semibold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {miembro.rolCurso}
                    </span>
                  </div>

                  {!esEncargado && esEncargadoOAdmin && (
                    <button
                      onClick={() => quitarIntegranteCurso(cursoActivo.id, miembro.personaId)}
                      className="inline-flex items-center gap-1 text-xs text-rose-600 hover:bg-rose-50 px-2.5 py-1.5 rounded-lg cursor-pointer"
                    >
                      <Trash2 size={13} />
                      Quitar del curso
                    </button>
                  )}
                </div>

                {miembro.rolCurso !== "estudiante" && (
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
                    {PERMISOS_CONFIGURABLES.map((perm) => {
                      const habilitado = Boolean(miembro.permisos?.[perm.key]);
                      return (
                        <button
                          key={perm.key}
                          type="button"
                          disabled={esEncargado || !esEncargadoOAdmin}
                          onClick={() =>
                            togglePermisoIntegrante(cursoActivo.id, miembro.personaId, perm.key)
                          }
                          className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                            habilitado
                              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                              : "bg-slate-50 border-slate-200 text-slate-400"
                          } ${
                            !esEncargado && esEncargadoOAdmin
                              ? "cursor-pointer"
                              : "cursor-default"
                          }`}
                        >
                          {perm.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}