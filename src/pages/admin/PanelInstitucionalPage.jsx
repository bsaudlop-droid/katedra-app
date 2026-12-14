import { useEffect, useState } from "react";
import { BookOpen, Users, GraduationCap, Calendar, Check, ArrowRight } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function PanelInstitucionalPage({ onNavigate }) {
  const {
    institucionActiva,
    cursosDeInstitucion,
    miembrosDeInstitucion,
    actualizarPeriodoInstitucion,
  } = useAuth();

  const [periodoInput, setPeriodoInput] = useState(institucionActiva?.periodo || "");
  const [guardadoOk, setGuardadoOk] = useState(false);

  useEffect(() => {
    setPeriodoInput(institucionActiva?.periodo || "");
  }, [institucionActiva?.id, institucionActiva?.periodo]);

  const cursosLista = Array.isArray(cursosDeInstitucion) ? cursosDeInstitucion : [];
  const miembrosLista = Array.isArray(miembrosDeInstitucion) ? miembrosDeInstitucion : [];

  const docentes = miembrosLista.filter((m) => m?.tipo === "docente");
  const estudiantes = miembrosLista.filter((m) => m?.tipo === "estudiante");

  function handleGuardarPeriodo(e) {
    e.preventDefault();
    if (!periodoInput.trim()) return;
    actualizarPeriodoInstitucion?.(periodoInput.trim());
    setGuardadoOk(true);
    setTimeout(() => setGuardadoOk(false), 2000);
  }

  return (
    <div className="space-y-6">
      {/* Tarjetas de métricas reales */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Cursos Activos</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{cursosLista.length}</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
            <BookOpen size={20} />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Cuerpo Docente</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{docentes.length}</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Users size={20} />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Estudiantes Matriculados</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{estudiantes.length}</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <GraduationCap size={20} />
          </div>
        </div>
      </div>

      {/* Configuración del Periodo Académico */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex items-center gap-2 mb-1">
          <Calendar size={18} className="text-sky-600" />
          <h2 className="text-base font-semibold text-slate-900">Periodo Académico Vigente</h2>
        </div>
        <p className="text-xs text-slate-500 mb-4">
          Este nombre aparecerá en los certificados oficiales y encabezados de cursos de{" "}
          <strong>{institucionActiva?.nombre}</strong>.
        </p>

        <form onSubmit={handleGuardarPeriodo} className="flex flex-wrap gap-3 max-w-lg">
          <input
            type="text"
            value={periodoInput}
            onChange={(e) => setPeriodoInput(e.target.value)}
            placeholder="Ej: Semestre 2 - 2026"
            className="flex-1 min-w-[220px] border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium cursor-pointer"
          >
            {guardadoOk ? (
              <>
                <Check size={16} className="text-emerald-400" />
                Actualizado
              </>
            ) : (
              "Guardar periodo"
            )}
          </button>
        </form>
      </div>

      {/* Accesos directos funcionales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onNavigate?.("cursos")}
          className="text-left bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-5 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-slate-900">Gestionar Cursos</span>
            <ArrowRight size={16} className="text-slate-400 group-hover:translate-x-0.5 transition-transform" />
          </div>
          <p className="text-xs text-slate-500">
            Crea asignaturas, define horarios y asigna secciones.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate?.("usuarios")}
          className="text-left bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-5 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-slate-900">Matricular Usuarios</span>
            <ArrowRight size={16} className="text-slate-400 group-hover:translate-x-0.5 transition-transform" />
          </div>
          <p className="text-xs text-slate-500">
            Registra docentes y alumnos e inscríbelos en sus ramos.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate?.("certificados")}
          className="text-left bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-5 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-slate-900">Emitir Certificados</span>
            <ArrowRight size={16} className="text-slate-400 group-hover:translate-x-0.5 transition-transform" />
          </div>
          <p className="text-xs text-slate-500">
            Genera certificados de alumno regular con folio institucional.
          </p>
        </button>
      </div>
    </div>
  );
}