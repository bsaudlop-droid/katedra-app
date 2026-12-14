import { useState } from "react";
import {
  Link2,
  Plus,
  ExternalLink,
  Clock,
  User,
  CheckCircle2,
  EyeOff,
  Pencil,
  Trash2,
  X,
  Check,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const CATEGORIAS_SUGERIDAS_ENLACE = [
  "Recursos visuales",
  "Simuladores",
  "Lecturas complementarias",
  "Videos",
  "Herramientas",
];

function sugerirTituloDesdeUrl(rawUrl) {
  const limpio = (rawUrl || "").trim();
  if (!limpio) return "";

  const conProtocolo = /^https?:\/\//i.test(limpio) ? limpio : `https://${limpio}`;

  try {
    const parsed = new URL(conProtocolo);
    const hostSinWww = parsed.hostname.replace(/^www\./i, "");
    const partesHost = hostSinWww.split(".").filter(Boolean);
    const nombreSitio = partesHost.length > 1 ? partesHost[0] : hostSinWww;

    const segmentos = parsed.pathname.split("/").filter(Boolean);
    const ultimoSegmento = segmentos[segmentos.length - 1] || "";
    const sinExtension = ultimoSegmento.replace(/\.[a-z0-9]{2,5}$/i, "");
    const limpioSlug = decodeURIComponent(sinExtension)
      .replace(/[-_+]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    const capitalizar = (str) =>
      str
        .split(" ")
        .filter(Boolean)
        .map((pal) => pal.charAt(0).toUpperCase() + pal.slice(1))
        .join(" ");

    const sitioBonito = capitalizar(nombreSitio);
    if (limpioSlug && !/^(index|home|watch|view|item|id|\d+)$/i.test(limpioSlug)) {
      return `${capitalizar(limpioSlug)} — ${sitioBonito}`;
    }
    return sitioBonito || "Recurso web";
  } catch {
    const sinProtocolo = limpio.replace(/^https?:\/\/(www\.)?/i, "");
    const base = sinProtocolo.split(/[/?#]/)[0];
    return base || "";
  }
}

export default function EnlacesCursoPage() {
  const {
    modoGlobal,
    rolEnCurso,
    permisosEnCurso,
    personaActiva,
    cursoActivo,
    enlacesCurso,
    agregarEnlace,
    alternarPublicacionEnlace,
    editarEnlace,
    eliminarEnlace,
  } = useAuth();

  const [titulo, setTitulo] = useState("");
  const [tituloEditadoManualmente, setTituloEditadoManualmente] = useState(false);
  const [categoria, setCategoria] = useState("Recursos visuales");
  const [url, setUrl] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [autor, setAutor] = useState(personaActiva?.nombre || "");
  const [anio, setAnio] = useState("2026");
  const [publicado, setPublicado] = useState(true);
  const [filtroCategoria, setFiltroCategoria] = useState("todas");

  const [editandoId, setEditandoId] = useState(null);
  const [editForm, setEditForm] = useState({
    titulo: "",
    categoria: "",
    url: "",
    descripcion: "",
    autor: "",
    anio: "",
    publicado: true,
  });

  if (!cursoActivo) return null;

  const esDocenteOAyudante =
    modoGlobal === "admin" ||
    modoGlobal === "superadmin" ||
    (rolEnCurso && rolEnCurso !== "estudiante" && Boolean(permisosEnCurso?.enlaces));

  const enlacesVisiblesPorRol = esDocenteOAyudante
    ? enlacesCurso
    : enlacesCurso.filter((e) => e.publicado);

  const categoriasFiltro = [
    "todas",
    ...new Set([
      ...CATEGORIAS_SUGERIDAS_ENLACE,
      ...enlacesVisiblesPorRol.map((e) => e.categoria),
    ]),
  ];

  const enlacesFiltrados = enlacesVisiblesPorRol.filter(
    (e) => filtroCategoria === "todas" || e.categoria === filtroCategoria
  );

  function handleUrlChange(nuevaUrl) {
    setUrl(nuevaUrl);
    if (!tituloEditadoManualmente || !titulo.trim()) {
      const sugerido = sugerirTituloDesdeUrl(nuevaUrl);
      if (sugerido) {
        setTitulo(sugerido);
      }
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!url.trim()) return;
    const tituloFinal = titulo.trim() || sugerirTituloDesdeUrl(url) || "Enlace sin título";
    agregarEnlace({
      titulo: tituloFinal,
      categoria: categoria.trim() || "General",
      url,
      descripcion,
      autor: autor || personaActiva?.nombre || "Integrante",
      anio,
      publicado,
    });
    setTitulo("");
    setTituloEditadoManualmente(false);
    setUrl("");
    setDescripcion("");
  }

  function iniciarEdicion(enl) {
    setEditandoId(enl.id);
    setEditForm({
      titulo: enl.titulo || "",
      categoria: enl.categoria || "General",
      url: enl.url || "",
      descripcion: enl.descripcion || "",
      autor: enl.autor || personaActiva?.nombre || "",
      anio: enl.anio || "2026",
      publicado: Boolean(enl.publicado),
    });
  }

  function guardarEdicion(e, enlaceId) {
    e.preventDefault();
    if (!editForm.url.trim()) return;
    const tituloFinal =
      editForm.titulo.trim() || sugerirTituloDesdeUrl(editForm.url) || "Enlace sin título";
    editarEnlace(enlaceId, { ...editForm, titulo: tituloFinal });
    setEditandoId(null);
  }

  return (
    <div className="space-y-5">
      {esDocenteOAyudante && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Link2 size={17} className="text-sky-600" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Agregar enlace recomendado — {cursoActivo.codigo}
              </h2>
              <p className="text-xs text-slate-500">
                Pega el enlace y el título se completa automáticamente según la URL (puedes
                ajustarlo a tu gusto).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">URL *</label>
              <input
                type="text"
                required
                placeholder="https://www.khanacademy.org/science/biology/..."
                value={url}
                onChange={(e) => handleUrlChange(e.target.value)}
                onPaste={(e) => {
                  const pasted = e.clipboardData?.getData("text");
                  if (pasted) {
                    setTimeout(() => handleUrlChange(pasted), 0);
                  }
                }}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Categoría (escribe o elige)
              </label>
              <input
                type="text"
                list="categorias-enlace-list"
                placeholder="Ej: Simuladores, Videos..."
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-sky-500"
              />
              <datalist id="categorias-enlace-list">
                {CATEGORIAS_SUGERIDAS_ENLACE.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label className="block text-xs font-medium text-slate-700">Título *</label>
              {url.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    const sug = sugerirTituloDesdeUrl(url);
                    if (sug) {
                      setTitulo(sug);
                      setTituloEditadoManualmente(false);
                    }
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-700 hover:text-sky-800 cursor-pointer"
                >
                  <Sparkles size={12} />
                  Completar según URL
                </button>
              )}
            </div>
            <input
              type="text"
              required
              placeholder="Se autocompleta al ingresar la URL..."
              value={titulo}
              onChange={(e) => {
                setTitulo(e.target.value);
                setTituloEditadoManualmente(Boolean(e.target.value.trim()));
              }}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Descripción</label>
            <textarea
              rows={2}
              placeholder="Para qué sirve este recurso o qué revisar en él..."
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Autor</label>
              <input
                type="text"
                placeholder={personaActiva?.nombre || "Nombre del autor"}
                value={autor}
                onChange={(e) => setAutor(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Año</label>
              <input
                type="text"
                placeholder="2026"
                value={anio}
                onChange={(e) => setAnio(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-700 mb-1.5">Publicado</span>
              <div className="flex items-center gap-4 text-sm">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="enlPublicado"
                    checked={publicado === true}
                    onChange={() => setPublicado(true)}
                  />
                  <span>Sí</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="enlPublicado"
                    checked={publicado === false}
                    onChange={() => setPublicado(false)}
                  />
                  <span>No</span>
                </label>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium px-4 py-2 rounded-lg cursor-pointer"
            >
              <Plus size={15} />
              {publicado ? "Guardar y publicar" : "Guardar sin publicar"}
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-500">
          {enlacesFiltrados.length} enlace(s)
        </span>
        <select
          value={filtroCategoria}
          onChange={(e) => setFiltroCategoria(e.target.value)}
          className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs bg-white focus:outline-none focus:border-sky-500"
        >
          {categoriasFiltro.map((cat) => (
            <option key={cat} value={cat}>
              {cat === "todas" ? "Todas las categorías" : cat}
            </option>
          ))}
        </select>
      </div>

      {enlacesFiltrados.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500">
          No hay enlaces disponibles para mostrar aquí.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {enlacesFiltrados.map((enl) => {
            const estaEditando = editandoId === enl.id;
            const hrefSeguro = /^https?:\/\//i.test(enl.url) ? enl.url : `https://${enl.url}`;

            return (
              <article
                key={enl.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3"
              >
                {estaEditando ? (
                  <form onSubmit={(e) => guardarEdicion(e, enl.id)} className="space-y-3">
                    <input
                      type="text"
                      required
                      placeholder="URL *"
                      value={editForm.url}
                      onChange={(e) => {
                        const nextUrl = e.target.value;
                        setEditForm((prev) => ({
                          ...prev,
                          url: nextUrl,
                          titulo: prev.titulo.trim()
                            ? prev.titulo
                            : sugerirTituloDesdeUrl(nextUrl),
                        }));
                      }}
                      className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-sky-500"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        required
                        placeholder="Título *"
                        value={editForm.titulo}
                        onChange={(e) =>
                          setEditForm((prev) => ({ ...prev, titulo: e.target.value }))
                        }
                        className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-sky-500"
                      />
                      <input
                        type="text"
                        list="categorias-enlace-list"
                        placeholder="Categoría"
                        value={editForm.categoria}
                        onChange={(e) =>
                          setEditForm((prev) => ({ ...prev, categoria: e.target.value }))
                        }
                        className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-sky-500"
                      />
                    </div>

                    <textarea
                      rows={2}
                      placeholder="Descripción..."
                      value={editForm.descripcion}
                      onChange={(e) =>
                        setEditForm((prev) => ({ ...prev, descripcion: e.target.value }))
                      }
                      className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-sky-500"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex items-center gap-3 text-xs">
                        <label className="inline-flex items-center gap-1 cursor-pointer">
                          <input
                            type="radio"
                            checked={editForm.publicado === true}
                            onChange={() =>
                              setEditForm((prev) => ({ ...prev, publicado: true }))
                            }
                          />
                          <span>Publicado</span>
                        </label>
                        <label className="inline-flex items-center gap-1 cursor-pointer">
                          <input
                            type="radio"
                            checked={editForm.publicado === false}
                            onChange={() =>
                              setEditForm((prev) => ({ ...prev, publicado: false }))
                            }
                          />
                          <span>Oculto</span>
                        </label>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditandoId(null)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <X size={13} />
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-xs font-semibold text-white cursor-pointer"
                        >
                          <Check size={13} />
                          Guardar
                        </button>
                      </div>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-sky-50 text-sky-700">
                            {enl.categoria}
                          </span>
                          {enl.anio && (
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px] font-medium">
                              {enl.anio}
                            </span>
                          )}
                        </div>

                        {esDocenteOAyudante && (
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                              enl.publicado
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-800 border border-amber-200"
                            }`}
                          >
                            {enl.publicado ? <CheckCircle2 size={11} /> : <EyeOff size={11} />}
                            {enl.publicado ? "Publicado" : "No publicado"}
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-semibold text-slate-900">{enl.titulo}</h3>

                      {enl.descripcion && (
                        <p className="text-sm text-slate-600">{enl.descripcion}</p>
                      )}

                      <p className="text-xs font-mono text-sky-700 truncate">{enl.url}</p>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400 pt-0.5">
                        <span className="inline-flex items-center gap-1">
                          <User size={12} />
                          {enl.autor}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock size={12} />
                          {enl.fecha}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {esDocenteOAyudante && (
                          <>
                            <button
                              type="button"
                              onClick={() => alternarPublicacionEnlace(enl.id)}
                              className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg cursor-pointer ${
                                enl.publicado
                                  ? "bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200"
                                  : "bg-emerald-600 hover:bg-emerald-700 text-white"
                              }`}
                            >
                              {enl.publicado ? "Despublicar" : "Publicar"}
                            </button>

                            <button
                              type="button"
                              onClick={() => iniciarEdicion(enl)}
                              className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 cursor-pointer"
                            >
                              <Pencil size={12} />
                              Editar
                            </button>

                            <button
                              type="button"
                              onClick={() => eliminarEnlace(enl.id)}
                              className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-rose-700 cursor-pointer"
                            >
                              <Trash2 size={12} />
                              Eliminar
                            </button>
                          </>
                        )}
                      </div>

                      <a
                        href={hrefSeguro}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline"
                      >
                        Abrir enlace
                        <ExternalLink size={13} />
                      </a>
                    </div>
                  </>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}