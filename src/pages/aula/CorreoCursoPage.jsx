import { useState, useRef } from "react";
import { Mail, Send, Inbox, SendHorizonal, Reply, Trash2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function CorreoCursoPage() {
  const {
    personaActiva,
    personasDeInstitucion,
    cursoActivo,
    correosCurso,
    enviarCorreoCurso,
  } = useAuth();

  const [bandeja, setBandeja] = useState("recibidos");
  const [destinatariosIds, setDestinatariosIds] = useState([]);
  const [asunto, setAsunto] = useState("");
  const [cuerpo, setCuerpo] = useState("");
  const [respondiendoA, setRespondiendoA] = useState(null);
  const [enviadoOk, setEnviadoOk] = useState(false);

  const formularioRef = useRef(null);

  if (!cursoActivo) return null;

  const integrantesDisponibles = cursoActivo.equipoCurso
    .filter((m) => m.personaId !== personaActiva?.id)
    .map((m) => ({
      ...m,
      persona: personasDeInstitucion.find((p) => p.id === m.personaId),
    }))
    .filter((item) => Boolean(item.persona));

  function toggleDestinatario(personaId) {
    setDestinatariosIds((prev) =>
      prev.includes(personaId) ? prev.filter((id) => id !== personaId) : [...prev, personaId]
    );
  }

  function seleccionarTodos() {
    if (destinatariosIds.length === integrantesDisponibles.length) {
      setDestinatariosIds([]);
    } else {
      setDestinatariosIds(integrantesDisponibles.map((i) => i.personaId));
    }
  }

  function prepararRespuesta(msg) {
    const asuntoBase = msg.asunto || "";
    const asuntoConRe = /^re:/i.test(asuntoBase.trim())
      ? asuntoBase.trim()
      : `Re: ${asuntoBase.trim()}`;

    const existeRemitenteEnCurso = integrantesDisponibles.some(
      (i) => i.personaId === msg.remitenteId
    );

    setDestinatariosIds(existeRemitenteEnCurso ? [msg.remitenteId] : []);
    setAsunto(asuntoConRe);
    setCuerpo("");
    setRespondiendoA(msg.remitenteNombre || "Integrante");

    formularioRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function cancelarRespuesta() {
    setRespondiendoA(null);
    setAsunto("");
    setCuerpo("");
    setDestinatariosIds([]);
  }

  function handleEnviar(e) {
    e.preventDefault();
    if (!asunto.trim() || !cuerpo.trim()) return;
    enviarCorreoCurso({ destinatariosIds, asunto, cuerpo });
    setAsunto("");
    setCuerpo("");
    setDestinatariosIds([]);
    setRespondiendoA(null);
    setEnviadoOk(true);
    setTimeout(() => setEnviadoOk(false), 2500);
  }

  const mensajesRecibidos = personaActiva
    ? correosCurso.filter(
        (c) =>
          c.remitenteId !== personaActiva.id &&
          (c.destinatariosIds.length === 0 || c.destinatariosIds.includes(personaActiva.id))
      )
    : correosCurso;

  const mensajesEnviados = personaActiva
    ? correosCurso.filter((c) => c.remitenteId === personaActiva.id)
    : [];

  const listaVisible = bandeja === "enviados" ? mensajesEnviados : mensajesRecibidos;

  function nombresDestinatarios(ids) {
    if (!ids || ids.length === 0) return "Todo el curso";
    return ids
      .map((id) => personasDeInstitucion.find((p) => p.id === id)?.nombre)
      .filter(Boolean)
      .join(", ");
  }

  return (
    <div className="space-y-5">
      <form
        ref={formularioRef}
        onSubmit={handleEnviar}
        className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Mail size={17} className="text-sky-600" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                {respondiendoA
                  ? `Responder a ${respondiendoA} — ${cursoActivo.codigo}`
                  : `Correo interno del curso — ${cursoActivo.codigo}`}
              </h2>
              <p className="text-xs text-slate-500">
                Comunícate directamente con los integrantes de este curso sin salir de Katedra.
              </p>
            </div>
          </div>

          {respondiendoA && (
            <button
              type="button"
              onClick={cancelarRespuesta}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 px-2.5 py-1 rounded-lg border border-slate-200 cursor-pointer"
            >
              <Trash2 size={12} />
              Limpiar respuesta
            </button>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-700">
              Destinatarios ({destinatariosIds.length} seleccionado(s))
            </span>
            {integrantesDisponibles.length > 0 && (
              <button
                type="button"
                onClick={seleccionarTodos}
                className="text-xs font-medium text-sky-700 hover:underline cursor-pointer"
              >
                {destinatariosIds.length === integrantesDisponibles.length
                  ? "Limpiar selección"
                  : "Seleccionar todos"}
              </button>
            )}
          </div>

          {integrantesDisponibles.length === 0 ? (
            <p className="text-xs text-slate-400">
              No hay otros integrantes en este curso por ahora.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {integrantesDisponibles.map((item) => {
                const marcada = destinatariosIds.includes(item.personaId);
                return (
                  <button
                    key={item.personaId}
                    type="button"
                    onClick={() => toggleDestinatario(item.personaId)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                      marcada
                        ? "bg-sky-600 border-sky-600 text-white"
                        : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {item.persona.nombre} · {item.rolCurso}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <input
          type="text"
          required
          placeholder="Asunto del mensaje *"
          value={asunto}
          onChange={(e) => setAsunto(e.target.value)}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
        />

        <textarea
          rows={3}
          required
          placeholder="Escribe tu mensaje para el curso..."
          value={cuerpo}
          onChange={(e) => setCuerpo(e.target.value)}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
        />

        <div className="flex items-center justify-between gap-3">
          {enviadoOk ? (
            <span className="text-xs font-semibold text-emerald-700">
              Mensaje enviado dentro del curso.
            </span>
          ) : (
            <span className="text-xs text-slate-400">
              Enviando como {personaActiva?.nombre || "Integrante"}
            </span>
          )}

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium px-4 py-2 rounded-lg cursor-pointer"
          >
            <Send size={14} />
            {respondiendoA ? "Enviar respuesta" : "Enviar correo"}
          </button>
        </div>
      </form>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setBandeja("recibidos")}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
            bandeja === "recibidos"
              ? "bg-slate-900 border-slate-900 text-white"
              : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Inbox size={14} />
          Recibidos ({mensajesRecibidos.length})
        </button>

        <button
          type="button"
          onClick={() => setBandeja("enviados")}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
            bandeja === "enviados"
              ? "bg-slate-900 border-slate-900 text-white"
              : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
          }`}
        >
          <SendHorizonal size={14} />
          Enviados ({mensajesEnviados.length})
        </button>
      </div>

      {listaVisible.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500">
          No hay mensajes en {bandeja === "enviados" ? "Enviados" : "Recibidos"} para este curso.
        </div>
      ) : (
        <ul className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
          {listaVisible.map((msg) => (
            <li key={msg.id} className="p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">{msg.asunto}</h3>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">{msg.fecha}</span>
                  {bandeja === "recibidos" && (
                    <button
                      type="button"
                      onClick={() => prepararRespuesta(msg)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 px-2.5 py-1 rounded-lg cursor-pointer"
                    >
                      <Reply size={12} />
                      Responder
                    </button>
                  )}
                </div>
              </div>
              <p className="text-xs text-slate-500">
                De: <strong className="font-medium text-slate-700">{msg.remitenteNombre}</strong>{" "}
                · Para:{" "}
                <span className="text-slate-700">
                  {nombresDestinatarios(msg.destinatariosIds)}
                </span>
              </p>
              <p className="text-sm text-slate-700 whitespace-pre-line">{msg.cuerpo}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}