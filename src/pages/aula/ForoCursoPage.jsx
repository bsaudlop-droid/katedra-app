import { useState } from "react";
import { MessageSquare, Plus, Send, Clock, User } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function ForoCursoPage() {
  const {
    modoGlobal,
    rolEnCurso,
    permisosEnCurso,
    cursoActivo,
    hilosCurso,
    crearHiloForo,
    responderHiloForo,
  } = useAuth();

  const [titulo, setTitulo] = useState("");
  const [pregunta, setPregunta] = useState("");
  const [respuestasDraft, setRespuestasDraft] = useState({});

  if (!cursoActivo) return null;

  const puedeInteractuar =
    modoGlobal === "admin" ||
    modoGlobal === "superadmin" ||
    Boolean(rolEnCurso) ||
    Boolean(permisosEnCurso?.foro);

  function handleCrearHilo(e) {
    e.preventDefault();
    if (!titulo.trim() || !pregunta.trim()) return;
    crearHiloForo({ titulo, pregunta });
    setTitulo("");
    setPregunta("");
  }

  function handleResponder(hiloId) {
    const texto = respuestasDraft[hiloId] || "";
    if (!texto.trim()) return;
    responderHiloForo(hiloId, texto);
    setRespuestasDraft((prev) => ({ ...prev, [hiloId]: "" }));
  }

  return (
    <div className="space-y-5">
      {puedeInteractuar && (
        <form
          onSubmit={handleCrearHilo}
          className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
        >
          <div className="flex items-center gap-2">
            <MessageSquare size={17} className="text-sky-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              Abrir nuevo hilo en el foro de {cursoActivo.codigo}
            </h2>
          </div>

          <input
            type="text"
            required
            placeholder="Título o pregunta del hilo *"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
          />

          <textarea
            rows={3}
            required
            placeholder="Escribe tu consulta, duda o aporte para el curso..."
            value={pregunta}
            onChange={(e) => setPregunta(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
          />

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium px-4 py-2 rounded-lg cursor-pointer"
            >
              <Plus size={15} />
              Publicar en foro
            </button>
          </div>
        </form>
      )}

      {hilosCurso.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500">
          Aún no hay temas abiertos en el foro de este curso.
        </div>
      ) : (
        <div className="space-y-4">
          {hilosCurso.map((hilo) => (
            <article
              key={hilo.id}
              className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="text-base font-semibold text-slate-900">{hilo.titulo}</h3>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                    <Clock size={12} />
                    {hilo.fecha}
                  </span>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {hilo.pregunta}
                </p>

                <div className="pt-1 flex items-center gap-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <User size={12} />
                    {hilo.autor}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 capitalize font-medium">
                    {hilo.rolAutor}
                  </span>
                </div>
              </div>

              {hilo.respuestas.length > 0 && (
                <div className="space-y-2 pl-4 border-l-2 border-sky-200">
                  {hilo.respuestas.map((rep) => (
                    <div key={rep.id} className="bg-slate-50 rounded-lg p-3 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-slate-800">{rep.autor}</span>
                          <span className="px-1.5 py-0.5 rounded bg-sky-100 text-sky-800 capitalize font-medium text-[11px]">
                            {rep.rolAutor}
                          </span>
                        </div>
                        <span className="text-slate-400 text-[11px]">{rep.fecha}</span>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                        {rep.texto}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {puedeInteractuar && (
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="Responder en este hilo..."
                    value={respuestasDraft[hilo.id] || ""}
                    onChange={(e) =>
                      setRespuestasDraft((prev) => ({ ...prev, [hilo.id]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleResponder(hilo.id);
                      }
                    }}
                    className="flex-1 border border-slate-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-sky-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleResponder(hilo.id)}
                    className="inline-flex items-center gap-1 bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium px-3.5 py-2 rounded-lg cursor-pointer"
                  >
                    <Send size={13} />
                    Responder
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}