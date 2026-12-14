import { useState } from "react";
import { Plus, Trash2, Clock, MapPin, Users, ArrowRight } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function CursosAdminPage({ onNavigate }) {
  const {
    cursosDeInstitucion,
    crearCurso,
    eliminarCurso,
    setCursoSeleccionadoId,
  } = useAuth();

  const cursosLista = Array.isArray(cursosDeInstitucion) ? cursosDeInstitucion : [];

  const [mostrarForm, setMostrarForm] = useState(false);
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [horario, setHorario] = useState("");
  const [sala, setSala] = useState("");

  const codigoNormalizado = codigo.trim().toUpperCase();
  const proximaSeccion = codigoNormalizado
    ? cursosLista.filter((c) => c.codigo === codigoNormalizado).length + 1
    : 1;

  function handleCrear(e) {
    e.preventDefault();
    if (!codigo.trim() || !nombre.trim()) return;
    crearCurso({ codigo, nombre, horario, sala });
    setCodigo("");
    setNombre("");
    setHorario("");
    setSala("");
    setMostrarForm(false);
  }

  function entrarAlCurso(cursoId) {
    setCursoSeleccionadoId(cursoId);
    if (typeof onNavigate === "function") {
      onNavigate("aula");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-4">
        <div>
          <p className="text-sm font-semibold text-slate-800">
            Oferta Académica ({cursosLista.length} cursos)
          </p>
          <p className="text-xs text-slate-500">
            La sección se asigna sola (1, 2, 3...) según cuántas veces se use el código. Entra a un curso para asignar personas y roles.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setMostrarForm((v) => !v)}
          className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium px-4 py-2 rounded-lg cursor-pointer"
        >
          <Plus size={16} />
          Nuevo curso
        </button>
      </div>

      {mostrarForm && (
        <form
          onSubmit={handleCrear}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900">Crear nuevo curso</h2>
            <span className="text-xs font-medium bg-sky-50 text-sky-700 border border-sky-200 px-2.5 py-1 rounded-md">
              Se asignará: Sección {proximaSeccion}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Código *
              </label>
              <input
                type="text"
                required
                placeholder="Ej: BIOL"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm uppercase focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nombre del curso *
              </label>
              <input
                type="text"
                required
                placeholder="Ej: Biología PAES"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Horario</label>
              <input
                type="text"
                placeholder="Ej: Lun y Mié 17:30 - 19:00"
                value={horario}
                onChange={(e) => setHorario(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Sala</label>
              <input
                type="text"
                placeholder="Ej: Sala Virtual 1"
                value={sala}
                onChange={(e) => setSala(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setMostrarForm(false)}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium bg-sky-600 hover:bg-sky-700 text-white rounded-lg cursor-pointer"
            >
              Guardar curso
            </button>
          </div>
        </form>
      )}

      {cursosLista.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
          No hay cursos creados en esta institución.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cursosLista.map((curso) => {
            const totalEquipo = Array.isArray(curso.equipoCurso) ? curso.equipoCurso.length : 0;

            return (
              <div
                key={curso.id}
                onClick={() => entrarAlCurso(curso.id)}
                className="bg-white border border-slate-200 hover:border-sky-400 rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors cursor-pointer"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold bg-slate-900 text-white px-2.5 py-0.5 rounded-md">
                        {curso.codigo}
                      </span>
                      <span className="text-xs font-medium text-slate-500">{curso.seccion}</span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        eliminarCurso(curso.id);
                      }}
                      title="Eliminar curso"
                      className="text-slate-400 hover:text-rose-600 p-1 rounded-md cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <h3 className="text-base font-semibold text-slate-900">{curso.nombre}</h3>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 border-t border-slate-100 pt-3">
                  <div className="flex items-center gap-2">
                    <Clock size={14} className="text-slate-400 shrink-0" />
                    <span>{curso.horario || "Horario por definir"}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <MapPin size={14} className="text-slate-400 shrink-0" />
                      <span>{curso.sala || "Sin sala"}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <Users size={13} />
                      {totalEquipo} integrantes
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-end text-xs font-medium text-sky-700 pt-1">
                  <span className="inline-flex items-center gap-1">
                    Entrar al curso
                    <ArrowRight size={14} />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}