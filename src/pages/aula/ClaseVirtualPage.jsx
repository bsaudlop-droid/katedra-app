import { useState } from "react";
import { Video, Plus, ExternalLink, Clock, Power } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function ClaseVirtualPage() {
  const {
    modoGlobal,
    rolEnCurso,
    permisosEnCurso,
    personaActiva,
    cursoActivo,
    clasesCurso,
    crearClaseVirtual,
    toggleEstadoClaseVirtual,
    registrarIngresoClaseVirtual,
  } = useAuth();

  const [titulo, setTitulo] = useState("");
  const [plataforma, setPlataforma] = useState("Zoom");
  const [enlace, setEnlace] = useState("");
  const [horario, setHorario] = useState(cursoActivo?.horario || "");
  const [notas, setNotas] = useState("");

  if (!cursoActivo) return null;

  const puedeGestionar =
    modoGlobal === "admin" ||
    modoGlobal === "superadmin" ||
    (rolEnCurso && rolEnCurso !== "estudiante" && Boolean(permisosEnCurso?.clase));

  function handleSubmit(e) {
    e.preventDefault();
    if (!titulo.trim() || !enlace.trim()) return;
    crearClaseVirtual({ titulo, plataforma, enlace, horario, notas });
    setTitulo("");
    setEnlace("");
    setNotas("");
  }

  return (
    <div className="space-y-5">
      {puedeGestionar && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Video size={17} className="text-sky-600" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Configurar sala de clase virtual — {cursoActivo.codigo}
              </h2>
              <p className="text-xs text-slate-500">
                Al iniciar o habilitar una sala, se crea automáticamente la sesión en Asistencia con
                el mismo nombre y horario.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Nombre de la sesión (ej: Cátedra Miércoles) *"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="md:col-span-2 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
            />
            <select
              value={plataforma}
              onChange={(e) => setPlataforma(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-sky-500"
            >
              <option value="Zoom">Zoom</option>
              <option value="Google Meet">Google Meet</option>
              <option value="Microsoft Teams">Microsoft Teams</option>
              <option value="Otra plataforma">Otra plataforma</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Enlace de acceso (https://...) *"
              value={enlace}
              onChange={(e) => setEnlace(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
            />
            <input
              type="text"
              placeholder="Horario (ej: Lun y Mié 17:30 hrs)"
              value={horario}
              onChange={(e) => setHorario(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
            />
          </div>

          <textarea
            rows={2}
            placeholder="Indicaciones de ingreso o contraseña de sala (opcional)..."
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
          />

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium px-4 py-2 rounded-lg cursor-pointer"
            >
              <Plus size={15} />
              Iniciar y guardar sala virtual
            </button>
          </div>
        </form>
      )}

      {clasesCurso.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500">
          No hay salas virtuales configuradas en este curso.
        </div>
      ) : (
        <div className="space-y-4">
          {clasesCurso.map((sala) => {
            const hrefSeguro = /^https?:\/\//i.test(sala.enlace)
              ? sala.enlace
              : `https://${sala.enlace}`;

            return (
              <article
                key={sala.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-50 text-sky-700">
                      {sala.plataforma}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        sala.activa
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {sala.activa ? "Sala disponible" : "Sala cerrada"}
                    </span>
                  </div>

                  <h3 className="text-base font-semibold text-slate-900">{sala.titulo}</h3>

                  <p className="text-xs text-slate-500 inline-flex items-center gap-1.5">
                    <Clock size={12} />
                    {sala.horario}
                  </p>

                  {sala.notas && <p className="text-sm text-slate-600">{sala.notas}</p>}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {puedeGestionar && (
                    <button
                      type="button"
                      onClick={() => toggleEstadoClaseVirtual(sala.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      <Power size={13} />
                      {sala.activa ? "Cerrar sala" : "Iniciar sala"}
                    </button>
                  )}

                  {sala.activa ? (
                    <a
                      href={hrefSeguro}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => registrarIngresoClaseVirtual(sala.id, personaActiva?.id)}
                      className="inline-flex items-center gap-1.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold px-4 py-2 rounded-lg"
                    >
                      Ingresar a clase
                      <ExternalLink size={13} />
                    </a>
                  ) : (
                    <span className="text-xs text-slate-400 px-3 py-2">Sala no disponible</span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}