import { useState } from "react";
import { UserPlus, Trash2, Settings2, Users } from "lucide-react";
import { useAuth, TODOS_LOS_SERVICIOS } from "../../context/AuthContext";

const ORDEN_CARGOS = [
  { rol: "encargado", titulo: "Encargados" },
  { rol: "participante", titulo: "Participantes" },
  { rol: "ayudante", titulo: "Ayudantes" },
  { rol: "estudiante", titulo: "Estudiantes" },
];

export default function IntegrantesCursoPage() {
  const {
    modoGlobal,
    rolEnCurso,
    personasDeInstitucion,
    cursoActivo,
    agregarIntegrantePorNombreORut,
    quitarIntegranteCurso,
    togglePermisoIntegrante,
  } = useAuth();

  const [consulta, setConsulta] = useState("");
  const [rolNuevo, setRolNuevo] = useState("estudiante");
  const [feedback, setFeedback] = useState(null);
  const [editandoPermisosId, setEditandoPermisosId] = useState(null);

  if (!cursoActivo) return null;

  const puedeAdministrar =
    modoGlobal === "admin" ||
    modoGlobal === "superadmin" ||
    rolEnCurso === "encargado" ||
    rolEnCurso === "participante";

  const integrantesDetallados = cursoActivo.equipoCurso
    .map((m) => ({
      ...m,
      persona: personasDeInstitucion.find((p) => p.id === m.personaId),
    }))
    .filter((item) => Boolean(item.persona));

  function handleAgregar(e) {
    e.preventDefault();
    const res = agregarIntegrantePorNombreORut(cursoActivo.id, consulta, rolNuevo);
    setFeedback(res);
    if (res.ok) setConsulta("");
  }

  return (
    <div className="space-y-5">
      {puedeAdministrar && (
        <form
          onSubmit={handleAgregar}
          className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
        >
          <div className="flex items-center gap-2">
            <UserPlus size={17} className="text-sky-600" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Agregar integrante al curso — {cursoActivo.codigo}
              </h2>
              <p className="text-xs text-slate-500">
                Escribe el nombre o RUT de una persona de la institución y asígnale un cargo en
                este curso.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <input
              type="text"
              placeholder="Ej: Martina Fuentes o 21.987.654-3"
              value={consulta}
              onChange={(e) => setConsulta(e.target.value)}
              className="flex-1 min-w-[220px] border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
            />
            <select
              value={rolNuevo}
              onChange={(e) => setRolNuevo(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-sky-500"
            >
              <option value="encargado">Encargado</option>
              <option value="participante">Participante</option>
              <option value="ayudante">Ayudante</option>
              <option value="estudiante">Estudiante</option>
            </select>
            <button
              type="submit"
              className="bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium px-4 py-2 rounded-lg cursor-pointer"
            >
              Agregar al curso
            </button>
          </div>

          {feedback && (
            <p
              className={`text-xs font-medium ${
                feedback.ok ? "text-emerald-700" : "text-rose-600"
              }`}
            >
              {feedback.mensaje}
            </p>
          )}
        </form>
      )}

      {integrantesDetallados.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500">
          Aún no hay integrantes asignados a este curso.
        </div>
      ) : (
        <div className="space-y-4">
          {ORDEN_CARGOS.map(({ rol, titulo }) => {
            const listaCargo = integrantesDetallados.filter((m) => m.rolCurso === rol);
            if (listaCargo.length === 0) return null;

            return (
              <section
                key={rol}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden"
              >
                <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users size={14} className="text-sky-600" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      {titulo}
                    </h3>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded-full">
                    {listaCargo.length}
                  </span>
                </div>

                <ul className="divide-y divide-slate-100">
                  {listaCargo.map((item) => {
                    const abiertaPermisos = editandoPermisosId === item.personaId;

                    return (
                      <li key={item.personaId} className="px-4 py-3 hover:bg-slate-50/60">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900">
                              {item.persona.nombre}
                            </p>
                            <p className="text-xs text-slate-500">
                              {item.persona.rut} · {item.persona.email}
                            </p>
                          </div>

                          {puedeAdministrar && item.rolCurso !== "encargado" && (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setEditandoPermisosId(abiertaPermisos ? null : item.personaId)
                                }
                                className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 cursor-pointer"
                              >
                                <Settings2 size={13} />
                                Permisos
                              </button>
                              <button
                                type="button"
                                onClick={() => quitarIntegranteCurso(cursoActivo.id, item.personaId)}
                                className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-rose-700 cursor-pointer"
                              >
                                <Trash2 size={13} />
                                Quitar
                              </button>
                            </div>
                          )}
                        </div>

                        {abiertaPermisos && item.rolCurso !== "encargado" && (
                          <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                            {TODOS_LOS_SERVICIOS.filter((s) => s.id !== "integrantes").map(
                              (srv) => {
                                const activo = Boolean(item.permisos?.[srv.id]);
                                return (
                                  <button
                                    key={srv.id}
                                    type="button"
                                    onClick={() =>
                                      togglePermisoIntegrante(
                                        cursoActivo.id,
                                        item.personaId,
                                        srv.id
                                      )
                                    }
                                    className={`text-left px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                                      activo
                                        ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                                        : "bg-slate-50 border-slate-200 text-slate-500"
                                    }`}
                                  >
                                    {srv.label}: {activo ? "Sí" : "No"}
                                  </button>
                                );
                              }
                            )}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}