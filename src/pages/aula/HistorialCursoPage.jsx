import { useState } from "react";
import { History, Search, Clock, User } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function HistorialCursoPage() {
  const { cursoActivo, historialCurso } = useAuth();
  const [filtroServicio, setFiltroServicio] = useState("todos");
  const [busqueda, setBusqueda] = useState("");

  if (!cursoActivo) return null;

  const serviciosUnicos = ["todos", ...new Set(historialCurso.map((h) => h.servicio))];

  const eventosFiltrados = historialCurso.filter((ev) => {
    const coincideServicio = filtroServicio === "todos" || ev.servicio === filtroServicio;
    const q = busqueda.trim().toLowerCase();
    const coincideTexto =
      !q ||
      ev.accion.toLowerCase().includes(q) ||
      ev.detalle.toLowerCase().includes(q) ||
      ev.actor.toLowerCase().includes(q);
    return coincideServicio && coincideTexto;
  });

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <History size={18} className="text-sky-600" />
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Historial de actividad — {cursoActivo.codigo}
            </h2>
            <p className="text-xs text-slate-500">
              Registro cronológico de cambios en integrantes, servicios y publicaciones del curso.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search
              size={14}
              className="text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
            />
            <input
              type="text"
              placeholder="Buscar cambio o persona..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="border border-slate-300 rounded-lg pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-sky-500"
            />
          </div>

          <select
            value={filtroServicio}
            onChange={(e) => setFiltroServicio(e.target.value)}
            className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs bg-white capitalize focus:outline-none focus:border-sky-500"
          >
            {serviciosUnicos.map((srv) => (
              <option key={srv} value={srv} className="capitalize">
                {srv === "todos" ? "Todos los servicios" : srv}
              </option>
            ))}
          </select>
        </div>
      </div>

      {eventosFiltrados.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500">
          No hay registros en el historial para este filtro.
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
          {eventosFiltrados.map((ev) => (
            <div key={ev.id} className="p-4 flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-sky-50 text-sky-700 text-[11px] font-semibold uppercase">
                    {ev.servicio}
                  </span>
                  <span className="text-sm font-semibold text-slate-900">{ev.accion}</span>
                </div>
                <p className="text-xs text-slate-600">{ev.detalle}</p>
                <div className="flex items-center gap-3 text-[11px] text-slate-400 pt-0.5">
                  <span className="inline-flex items-center gap-1">
                    <User size={12} />
                    {ev.actor}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock size={12} />
                    {ev.fecha}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}