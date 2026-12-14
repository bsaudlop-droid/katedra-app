import { useState } from "react";
import { Megaphone, Plus, Clock, User } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function NovedadesCursoPage() {
  const {
    modoGlobal,
    rolEnCurso,
    permisosEnCurso,
    cursoActivo,
    novedadesCurso,
    publicarNovedad,
  } = useAuth();

  const [titulo, setTitulo] = useState("");
  const [mensaje, setMensaje] = useState("");

  if (!cursoActivo) return null;

  const puedePublicar =
    modoGlobal === "admin" ||
    modoGlobal === "superadmin" ||
    (rolEnCurso && rolEnCurso !== "estudiante" && Boolean(permisosEnCurso?.novedades));

  function handleSubmit(e) {
    e.preventDefault();
    if (!titulo.trim() || !mensaje.trim()) return;
    publicarNovedad({ titulo, mensaje });
    setTitulo("");
    setMensaje("");
  }

  return (
    <div className="space-y-5">
      {puedePublicar && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
        >
          <div className="flex items-center gap-2">
            <Megaphone size={17} className="text-sky-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              Publicar novedad en {cursoActivo.codigo}
            </h2>
          </div>

          <input
            type="text"
            required
            placeholder="Título del anuncio (ej: Pauta disponible o cambio de horario)"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
          />

          <textarea
            rows={3}
            required
            placeholder="Escribe el mensaje para el curso..."
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
          />

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium px-4 py-2 rounded-lg cursor-pointer"
            >
              <Plus size={15} />
              Publicar aviso
            </button>
          </div>
        </form>
      )}

      {novedadesCurso.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500">
          Aún no hay novedades publicadas en este curso.
        </div>
      ) : (
        <div className="space-y-3">
          {novedadesCurso.map((nov) => (
            <article
              key={nov.id}
              className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="text-base font-semibold text-slate-900">{nov.titulo}</h3>
                <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                  <Clock size={12} />
                  {nov.fecha}
                </span>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {nov.mensaje}
              </p>

              <div className="pt-2 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <User size={12} />
                  {nov.autor}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 capitalize font-medium">
                  {nov.rolAutor}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}