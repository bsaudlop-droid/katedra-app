import { useState } from "react";
import {
  ClipboardList,
  Plus,
  Upload,
  FileText,
  ExternalLink,
  CheckCircle2,
  EyeOff,
  Calendar,
  Trash2,
  Send,
  Pencil,
  X,
  Lock,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

function estaPlazoVencido(fechaEntrega, horaLimite = "23:59") {
  if (!fechaEntrega) return false;
  const horaLimpia = horaLimite && /^\d{2}:\d{2}$/.test(horaLimite) ? horaLimite : "23:59";
  const limiteDate = new Date(`${fechaEntrega}T${horaLimpia}:00`);
  if (Number.isNaN(limiteDate.getTime())) return false;
  return new Date() > limiteDate;
}

export default function TareasCursoPage() {
  const {
    modoGlobal,
    rolEnCurso,
    permisosEnCurso,
    personaActiva,
    personasDeInstitucion,
    cursoActivo,
    tareasCurso,
    crearTarea,
    editarTarea,
    alternarPublicacionTarea,
    eliminarTarea,
    enviarEntregaTarea,
    comentarEntregaTarea,
  } = useAuth();

  // Estado formulario creación (Docente)
  const [titulo, setTitulo] = useState("");
  const [instrucciones, setInstrucciones] = useState("");
  const [fechaEntrega, setFechaEntrega] = useState("2026-12-20");
  const [horaLimite, setHoraLimite] = useState("23:59");
  const [archivoPauta, setArchivoPauta] = useState(null);
  const [publicado, setPublicado] = useState(true);

  // Estado edición de tarea existente (Docente)
  const [editandoTareaId, setEditandoTareaId] = useState(null);
  const [editTitulo, setEditTitulo] = useState("");
  const [editInstrucciones, setEditInstrucciones] = useState("");
  const [editFechaEntrega, setEditFechaEntrega] = useState("");
  const [editHoraLimite, setEditHoraLimite] = useState("23:59");
  const [editPublicado, setEditPublicado] = useState(true);
  const [editArchivo, setEditArchivo] = useState(null);

  // Estado entregas por tarea (Estudiante)
  const [archivosEntrega, setArchivosEntrega] = useState({});
  const [textosEntrega, setTextosEntrega] = useState({});
  const [feedbackDocenteDraft, setFeedbackDocenteDraft] = useState({});

  if (!cursoActivo) return null;

  const puedeGestionar =
    modoGlobal === "admin" ||
    modoGlobal === "superadmin" ||
    (rolEnCurso && rolEnCurso !== "estudiante" && Boolean(permisosEnCurso?.tareas));

  const tareasVisibles = puedeGestionar
    ? tareasCurso
    : tareasCurso.filter((t) => t.publicado);

  const estudiantesDelCurso = cursoActivo.equipoCurso
    .filter((m) => m.rolCurso === "estudiante")
    .map((m) => ({
      ...m,
      persona: personasDeInstitucion.find((p) => p.id === m.personaId),
    }))
    .filter((item) => Boolean(item.persona));

  function handleCrearTarea(e) {
    e.preventDefault();
    if (!titulo.trim()) return;
    crearTarea({
      titulo,
      instrucciones,
      fechaEntrega,
      horaLimite,
      archivo: archivoPauta,
      publicado,
    });
    setTitulo("");
    setInstrucciones("");
    setArchivoPauta(null);
  }

  function iniciarEdicionTarea(tarea) {
    setEditandoTareaId(tarea.id);
    setEditTitulo(tarea.titulo);
    setEditInstrucciones(tarea.instrucciones || "");
    setEditFechaEntrega(tarea.fechaEntrega || "");
    setEditHoraLimite(tarea.horaLimite || "23:59");
    setEditPublicado(Boolean(tarea.publicado));
    setEditArchivo(null);
  }

  function cancelarEdicionTarea() {
    setEditandoTareaId(null);
    setEditTitulo("");
    setEditInstrucciones("");
    setEditFechaEntrega("");
    setEditHoraLimite("23:59");
    setEditPublicado(true);
    setEditArchivo(null);
  }

  function handleGuardarEdicionTarea(e, tareaId) {
    e.preventDefault();
    if (!editTitulo.trim()) return;
    editarTarea(tareaId, {
      titulo: editTitulo,
      instrucciones: editInstrucciones,
      fechaEntrega: editFechaEntrega,
      horaLimite: editHoraLimite,
      archivo: editArchivo,
      publicado: editPublicado,
    });
    cancelarEdicionTarea();
  }

  function handleEntregarEstudiante(e, tarea) {
    e.preventDefault();
    if (estaPlazoVencido(tarea.fechaEntrega, tarea.horaLimite)) return;

    const archivoSel = archivosEntrega[tarea.id] || null;
    const textoSel = textosEntrega[tarea.id] || "";
    if (!archivoSel && !textoSel.trim()) return;

    enviarEntregaTarea(tarea.id, {
      notaTexto: textoSel,
      archivo: archivoSel,
    });

    setArchivosEntrega((prev) => ({ ...prev, [tarea.id]: null }));
    setTextosEntrega((prev) => ({ ...prev, [tarea.id]: "" }));
  }

  return (
    <div className="space-y-5">
      {puedeGestionar && (
        <form
          onSubmit={handleCrearTarea}
          className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
        >
          <div className="flex items-center gap-2">
            <ClipboardList size={17} className="text-sky-600" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Nueva tarea o entrega — {cursoActivo.codigo}
              </h2>
              <p className="text-xs text-slate-500">
                Define el plazo de entrega (fecha y hora límite) y adjunta una guía opcional si lo
                necesitas.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Título *</label>
              <input
                type="text"
                required
                placeholder="Ej: Tarea 02 — Informe de Laboratorio"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Fecha límite
              </label>
              <input
                type="date"
                value={fechaEntrega}
                onChange={(e) => setFechaEntrega(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Hora límite
              </label>
              <input
                type="time"
                value={horaLimite}
                onChange={(e) => setHoraLimite(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Instrucciones</label>
            <textarea
              rows={2}
              placeholder="Detalla qué deben entregar, formato esperado o criterios de evaluación..."
              value={instrucciones}
              onChange={(e) => setInstrucciones(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium px-3 py-2 rounded-lg cursor-pointer">
                <Upload size={13} />
                {archivoPauta ? "Cambiar archivo adjunto" : "Adjuntar guía / pauta (opcional)"}
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => setArchivoPauta(e.target.files?.[0] || null)}
                />
              </label>

              {archivoPauta && (
                <span className="text-xs font-medium text-sky-800 bg-sky-50 border border-sky-200 px-2.5 py-1 rounded-md">
                  {archivoPauta.name}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-3 text-sm">
                <span className="text-xs font-medium text-slate-700">Publicado:</span>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="tarPublicado"
                    checked={publicado === true}
                    onChange={() => setPublicado(true)}
                  />
                  <span>Sí</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="tarPublicado"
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
                {publicado ? "Crear y publicar" : "Guardar sin publicar"}
              </button>
            </div>
          </div>
        </form>
      )}

      {tareasVisibles.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500">
          No hay tareas publicadas en este curso todavía.
        </div>
      ) : (
        <div className="space-y-4">
          {tareasVisibles.map((tarea) => {
            const miEntrega = personaActiva ? tarea.entregas?.[personaActiva.id] : null;
            const archivoSeleccionado = archivosEntrega[tarea.id] || null;
            const textoActual = textosEntrega[tarea.id] ?? "";
            const totalEntregas = Object.keys(tarea.entregas || {}).length;
            const plazoVencido = estaPlazoVencido(tarea.fechaEntrega, tarea.horaLimite);
            const estaEditando = editandoTareaId === tarea.id;

            return (
              <article
                key={tarea.id}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
              >
                {estaEditando && puedeGestionar ? (
                  <form
                    onSubmit={(e) => handleGuardarEdicionTarea(e, tarea.id)}
                    className="space-y-3 bg-slate-50 border border-slate-200 rounded-xl p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-800">
                        Editando tarea
                      </span>
                      <button
                        type="button"
                        onClick={cancelarEdicionTarea}
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                      >
                        <X size={13} />
                        Cancelar
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <input
                        type="text"
                        required
                        value={editTitulo}
                        onChange={(e) => setEditTitulo(e.target.value)}
                        className="md:col-span-2 bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
                      />
                      <input
                        type="date"
                        value={editFechaEntrega}
                        onChange={(e) => setEditFechaEntrega(e.target.value)}
                        className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
                      />
                      <input
                        type="time"
                        value={editHoraLimite}
                        onChange={(e) => setEditHoraLimite(e.target.value)}
                        className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
                      />
                    </div>

                    <textarea
                      rows={2}
                      value={editInstrucciones}
                      onChange={(e) => setEditInstrucciones(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <label className="inline-flex items-center gap-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs font-medium px-3 py-1.5 rounded-lg cursor-pointer">
                          <Upload size={12} />
                          {editArchivo ? "Cambiar archivo" : "Reemplazar adjunto"}
                          <input
                            type="file"
                            className="hidden"
                            onChange={(e) => setEditArchivo(e.target.files?.[0] || null)}
                          />
                        </label>
                        {editArchivo && (
                          <span className="text-xs font-medium text-sky-800">
                            {editArchivo.name}
                          </span>
                        )}

                        <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editPublicado}
                            onChange={(e) => setEditPublicado(e.target.checked)}
                          />
                          Publicado
                        </label>
                      </div>

                      <button
                        type="submit"
                        className="bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer"
                      >
                        Guardar cambios
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-semibold text-slate-900">
                            {tarea.titulo}
                          </h3>

                          {tarea.fechaEntrega && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700">
                              <Calendar size={11} />
                              Plazo: {tarea.fechaEntrega}
                              {tarea.horaLimite ? ` · ${tarea.horaLimite} hrs` : ""}
                            </span>
                          )}

                          {tarea.fechaEntrega && (
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                plazoVencido
                                  ? "bg-rose-50 text-rose-700 border border-rose-200"
                                  : "bg-emerald-50 text-emerald-700"
                              }`}
                            >
                              {plazoVencido ? "Plazo cerrado" : "Plazo abierto"}
                            </span>
                          )}

                          {puedeGestionar && (
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                tarea.publicado
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-amber-50 text-amber-800 border border-amber-200"
                              }`}
                            >
                              {tarea.publicado ? (
                                <CheckCircle2 size={11} />
                              ) : (
                                <EyeOff size={11} />
                              )}
                              {tarea.publicado ? "Publicado" : "No publicado"}
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-slate-400">Publicada por {tarea.autor}</p>
                      </div>

                      {puedeGestionar && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => iniciarEdicionTarea(tarea)}
                            className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
                          >
                            <Pencil size={12} />
                            Editar
                          </button>

                          <button
                            type="button"
                            onClick={() => alternarPublicacionTarea(tarea.id)}
                            className={`text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer ${
                              tarea.publicado
                                ? "bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200"
                                : "bg-emerald-600 hover:bg-emerald-700 text-white"
                            }`}
                          >
                            {tarea.publicado ? "Despublicar" : "Publicar"}
                          </button>

                          <button
                            type="button"
                            onClick={() => eliminarTarea(tarea.id)}
                            className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-rose-700 cursor-pointer"
                          >
                            <Trash2 size={12} />
                            Eliminar
                          </button>
                        </div>
                      )}
                    </div>

                    {tarea.instrucciones && (
                      <p className="text-sm text-slate-700 whitespace-pre-line">
                        {tarea.instrucciones}
                      </p>
                    )}

                    {tarea.archivoNombre && (
                      <div className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs">
                        <span className="inline-flex items-center gap-2 font-medium text-slate-700">
                          <FileText size={14} className="text-sky-600" />
                          Material adjunto: {tarea.archivoNombre}
                          {tarea.archivoTamano ? ` (${tarea.archivoTamano})` : ""}
                        </span>
                        {tarea.archivoUrl && (
                          <a
                            href={tarea.archivoUrl}
                            download={tarea.archivoNombre}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-sky-700 hover:underline"
                          >
                            Descargar
                            <ExternalLink size={12} />
                          </a>
                        )}
                      </div>
                    )}
                  </>
                )}

                {/* Vista Estudiante */}
                {rolEnCurso === "estudiante" && !puedeGestionar ? (
                  <div className="pt-3 border-t border-slate-100 space-y-3">
                    {miEntrega && (
                      <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3.5 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-emerald-800 inline-flex items-center gap-1.5">
                            <CheckCircle2 size={14} />
                            Entrega enviada ({miEntrega.fechaEntrega})
                          </span>
                          {miEntrega.archivoUrl && (
                            <a
                              href={miEntrega.archivoUrl}
                              download={miEntrega.archivoNombre}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:underline"
                            >
                              Ver mi archivo
                              <ExternalLink size={12} />
                            </a>
                          )}
                        </div>

                        {miEntrega.archivoNombre && (
                          <p className="text-xs font-mono text-emerald-900">
                            Archivo: {miEntrega.archivoNombre}
                            {miEntrega.archivoTamano ? ` (${miEntrega.archivoTamano})` : ""}
                          </p>
                        )}

                        {miEntrega.notaTexto && (
                          <p className="text-xs text-emerald-900">{miEntrega.notaTexto}</p>
                        )}

                        {miEntrega.comentarioDocente && (
                          <p className="text-xs text-slate-800 bg-white border border-emerald-200 rounded-lg px-3 py-2 mt-1">
                            <strong>Comentario docente:</strong> {miEntrega.comentarioDocente}
                          </p>
                        )}
                      </div>
                    )}

                    {plazoVencido ? (
                      <div className="bg-rose-50/80 border border-rose-200 rounded-xl p-3.5 flex items-center gap-2 text-xs font-medium text-rose-800">
                        <Lock size={14} className="shrink-0" />
                        <span>
                          El plazo de entrega de esta tarea cerró el{" "}
                          <strong>
                            {tarea.fechaEntrega}
                            {tarea.horaLimite ? ` a las ${tarea.horaLimite} hrs` : ""}
                          </strong>
                          . Ya no se aceptan nuevas entregas.
                        </span>
                      </div>
                    ) : (
                      <form
                        onSubmit={(e) => handleEntregarEstudiante(e, tarea)}
                        className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-3"
                      >
                        <p className="text-xs font-semibold text-slate-700">
                          {miEntrega ? "Actualizar o reenviar entrega" : "Subir tu entrega"}
                        </p>

                        <div className="flex flex-wrap items-center gap-2.5">
                          <label className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-3.5 py-2 rounded-lg cursor-pointer">
                            <Upload size={13} />
                            Seleccionar archivo
                            <input
                              type="file"
                              className="hidden"
                              onChange={(e) =>
                                setArchivosEntrega((prev) => ({
                                  ...prev,
                                  [tarea.id]: e.target.files?.[0] || null,
                                }))
                              }
                            />
                          </label>

                          {archivoSeleccionado ? (
                            <span className="text-xs font-semibold text-sky-800 bg-sky-100 px-2.5 py-1 rounded-md">
                              {archivoSeleccionado.name}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-500">
                              PDF, Word, imagen o archivo comprimido
                            </span>
                          )}
                        </div>

                        <input
                          type="text"
                          placeholder="Comentario opcional para el docente..."
                          value={textoActual}
                          onChange={(e) =>
                            setTextosEntrega((prev) => ({
                              ...prev,
                              [tarea.id]: e.target.value,
                            }))
                          }
                          className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-sky-500"
                        />

                        <div className="flex justify-end">
                          <button
                            type="submit"
                            disabled={!archivoSeleccionado && !textoActual.trim()}
                            className={`inline-flex items-center gap-1.5 text-white text-xs font-semibold px-4 py-2 rounded-lg ${
                              archivoSeleccionado || textoActual.trim()
                                ? "bg-sky-600 hover:bg-sky-700 cursor-pointer"
                                : "bg-slate-300 cursor-not-allowed"
                            }`}
                          >
                            <Send size={13} />
                            {miEntrega ? "Reenviar entrega" : "Entregar tarea"}
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                ) : (
                  /* Vista Docente / Ayudante */
                  <div className="pt-3 border-t border-slate-100 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-700">
                        Entregas recibidas ({totalEntregas} de {estudiantesDelCurso.length})
                      </span>
                    </div>

                    {estudiantesDelCurso.length === 0 ? (
                      <p className="text-xs text-slate-400">
                        No hay estudiantes inscritos en este curso.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {estudiantesDelCurso.map((est) => {
                          const ent = tarea.entregas?.[est.personaId];
                          const draftKey = `${tarea.id}_${est.personaId}`;
                          const draftFb =
                            feedbackDocenteDraft[draftKey] ?? ent?.comentarioDocente ?? "";

                          return (
                            <div
                              key={est.personaId}
                              className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                  <p className="text-xs font-semibold text-slate-900">
                                    {est.persona.nombre}
                                  </p>
                                  <p className="text-[11px] text-slate-500">
                                    {ent
                                      ? `Entregado: ${ent.fechaEntrega}`
                                      : "Pendiente de entrega"}
                                  </p>
                                </div>

                                {ent ? (
                                  <div className="flex flex-wrap items-center gap-2">
                                    {ent.archivoNombre && (
                                      <span className="text-[11px] font-mono bg-white border border-slate-200 px-2 py-1 rounded text-slate-700">
                                        {ent.archivoNombre}
                                        {ent.archivoTamano ? ` (${ent.archivoTamano})` : ""}
                                      </span>
                                    )}

                                    {ent.archivoUrl ? (
                                      <a
                                        href={ent.archivoUrl}
                                        download={ent.archivoNombre}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 px-2.5 py-1 rounded-lg"
                                      >
                                        Descargar entrega
                                        <ExternalLink size={12} />
                                      </a>
                                    ) : (
                                      ent.archivoNombre && (
                                        <span className="text-[11px] text-slate-400">
                                          Archivo demo
                                        </span>
                                      )
                                    )}
                                  </div>
                                ) : (
                                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                                    Sin entrega
                                  </span>
                                )}
                              </div>

                              {ent && (
                                <>
                                  {ent.notaTexto && (
                                    <p className="text-xs text-slate-700 bg-white border border-slate-200 rounded-lg px-3 py-2">
                                      {ent.notaTexto}
                                    </p>
                                  )}

                                  <div className="flex flex-wrap gap-2">
                                    <input
                                      type="text"
                                      placeholder="Dejar comentario o retroalimentación..."
                                      value={draftFb}
                                      onChange={(e) =>
                                        setFeedbackDocenteDraft((prev) => ({
                                          ...prev,
                                          [draftKey]: e.target.value,
                                        }))
                                      }
                                      className="flex-1 min-w-[200px] bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-sky-500"
                                    />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        comentarEntregaTarea(tarea.id, est.personaId, draftFb)
                                      }
                                      className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium cursor-pointer"
                                    >
                                      Guardar comentario
                                    </button>
                                  </div>
                                </>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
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