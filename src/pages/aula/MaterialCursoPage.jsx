import { useState } from "react";
import {
  FileText,
  Upload,
  ExternalLink,
  Clock,
  User,
  CheckCircle2,
  EyeOff,
  FolderOpen,
  Pencil,
  Trash2,
  X,
  Check,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const CATEGORIAS_SUGERIDAS_MATERIAL = [
  "Guías de ejercicios",
  "Apuntes de cátedra",
  "Ayudantías",
  "Presentaciones",
  "Pautas",
];

export default function MaterialCursoPage() {
  const {
    modoGlobal,
    rolEnCurso,
    permisosEnCurso,
    personaActiva,
    cursoActivo,
    materialesCurso,
    subirMaterial,
    alternarPublicacionMaterial,
    editarMaterial,
    eliminarMaterial,
  } = useAuth();

  const [archivo, setArchivo] = useState(null);
  const [arrastrando, setArrastrando] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [categoria, setCategoria] = useState("Guías de ejercicios");
  const [descripcion, setDescripcion] = useState("");
  const [autor, setAutor] = useState(personaActiva?.nombre || "");
  const [anio, setAnio] = useState("2026");
  const [publicado, setPublicado] = useState(true);
  const [filtroCategoria, setFiltroCategoria] = useState("todas");

  // Estado de edición por ítem
  const [editandoId, setEditandoId] = useState(null);
  const [editForm, setEditForm] = useState({
    titulo: "",
    categoria: "",
    descripcion: "",
    autor: "",
    anio: "",
    publicado: true,
    archivo: null,
  });

  if (!cursoActivo) return null;

  const esDocenteOAyudante =
    modoGlobal === "admin" ||
    modoGlobal === "superadmin" ||
    (rolEnCurso && rolEnCurso !== "estudiante" && Boolean(permisosEnCurso?.material));

  const materialesVisiblesPorRol = esDocenteOAyudante
    ? materialesCurso
    : materialesCurso.filter((m) => m.publicado);

  const categoriasFiltro = [
    "todas",
    ...new Set([
      ...CATEGORIAS_SUGERIDAS_MATERIAL,
      ...materialesVisiblesPorRol.map((m) => m.categoria),
    ]),
  ];

  const materialesFiltrados = materialesVisiblesPorRol.filter(
    (m) => filtroCategoria === "todas" || m.categoria === filtroCategoria
  );

  const gruposPorCategoria = materialesFiltrados.reduce((acc, mat) => {
    const cat = mat.categoria || "General";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(mat);
    return acc;
  }, {});

  const nombresGrupos = Object.keys(gruposPorCategoria);

  function handleArchivoSeleccionado(file) {
    if (!file) return;
    setArchivo(file);
    if (!titulo.trim()) {
      const sinExtension = file.name.replace(/\.[^/.]+$/, "");
      setTitulo(sinExtension);
    }
  }

  function handleDrop(e) {
    e.preventDefault();
    setArrastrando(false);
    const file = e.dataTransfer.files?.[0];
    handleArchivoSeleccionado(file);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!titulo.trim() || !archivo) return;
    subirMaterial({
      titulo,
      categoria: categoria.trim() || "General",
      descripcion,
      autor: autor || personaActiva?.nombre || "Integrante",
      anio,
      archivo,
      publicado,
    });
    setArchivo(null);
    setTitulo("");
    setDescripcion("");
  }

  function iniciarEdicion(mat) {
    setEditandoId(mat.id);
    setEditForm({
      titulo: mat.titulo || "",
      categoria: mat.categoria || "General",
      descripcion: mat.descripcion || "",
      autor: mat.autor || personaActiva?.nombre || "",
      anio: mat.anio || "2026",
      publicado: Boolean(mat.publicado),
      archivo: null,
    });
  }

  function guardarEdicion(e, materialId) {
    e.preventDefault();
    if (!editForm.titulo.trim()) return;
    editarMaterial(materialId, editForm);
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
            <FileText size={17} className="text-sky-600" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Subir material docente — {cursoActivo.codigo}
              </h2>
              <p className="text-xs text-slate-500">
                Sube un archivo al curso y agrúpalo por categoría. Puedes dejarlo sin publicar o
                publicarlo/despublicarlo cuando quieras.
              </p>
            </div>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setArrastrando(true);
            }}
            onDragLeave={() => setArrastrando(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 transition-colors ${
              arrastrando
                ? "border-sky-500 bg-sky-50/60"
                : "border-slate-300 bg-slate-50/70"
            }`}
          >
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-3.5 py-2 rounded-lg cursor-pointer">
                <Upload size={14} />
                Seleccionar archivo
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => handleArchivoSeleccionado(e.target.files?.[0])}
                />
              </label>
              <span className="text-xs text-slate-500">
                o arrastra un archivo aquí (PDF, apuntes, guías, presentaciones)
              </span>
            </div>

            {archivo && (
              <span className="text-xs font-semibold text-sky-800 bg-sky-100 px-2.5 py-1 rounded-md">
                {archivo.name}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Título *</label>
              <input
                type="text"
                required
                placeholder="Ej: Guía 02 — Ciclo Celular"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Categoría (escribe o elige)
              </label>
              <input
                type="text"
                list="categorias-material-list"
                placeholder="Ej: Unidad 2, Laboratorios..."
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-sky-500"
              />
              <datalist id="categorias-material-list">
                {CATEGORIAS_SUGERIDAS_MATERIAL.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Descripción</label>
            <textarea
              rows={2}
              placeholder="Resumen del contenido o instrucciones para el estudio..."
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
                    name="matPublicado"
                    checked={publicado === true}
                    onChange={() => setPublicado(true)}
                  />
                  <span>Sí</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="matPublicado"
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
              disabled={!archivo}
              className={`inline-flex items-center gap-1.5 text-white text-sm font-medium px-4 py-2 rounded-lg ${
                archivo
                  ? "bg-sky-600 hover:bg-sky-700 cursor-pointer"
                  : "bg-slate-300 cursor-not-allowed"
              }`}
            >
              <Upload size={15} />
              {publicado ? "Subir y publicar" : "Guardar sin publicar"}
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-500">
          {materialesFiltrados.length} archivo(s) en {nombresGrupos.length} categoría(s)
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

      {nombresGrupos.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500">
          No hay material docente disponible para mostrar aquí.
        </div>
      ) : (
        <div className="space-y-4">
          {nombresGrupos.map((catNombre) => {
            const itemsCat = gruposPorCategoria[catNombre];
            return (
              <section
                key={catNombre}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden"
              >
                <div className="px-4 py-3 bg-slate-50/90 border-b border-slate-200 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FolderOpen size={15} className="text-sky-600" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      {catNombre}
                    </h3>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded-full">
                    {itemsCat.length} {itemsCat.length === 1 ? "archivo" : "archivos"}
                  </span>
                </div>

                <ul className="divide-y divide-slate-100">
                  {itemsCat.map((mat) => {
                    const estaEditando = editandoId === mat.id;

                    return (
                      <li
                        key={mat.id}
                        className="px-4 py-3.5 hover:bg-slate-50/60 transition-colors"
                      >
                        {estaEditando ? (
                          <form
                            onSubmit={(e) => guardarEdicion(e, mat.id)}
                            className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3"
                          >
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              <input
                                type="text"
                                required
                                placeholder="Título *"
                                value={editForm.titulo}
                                onChange={(e) =>
                                  setEditForm((prev) => ({ ...prev, titulo: e.target.value }))
                                }
                                className="md:col-span-2 bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-sky-500"
                              />
                              <input
                                type="text"
                                list="categorias-material-list"
                                placeholder="Categoría"
                                value={editForm.categoria}
                                onChange={(e) =>
                                  setEditForm((prev) => ({ ...prev, categoria: e.target.value }))
                                }
                                className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-sky-500"
                              />
                            </div>

                            <textarea
                              rows={2}
                              placeholder="Descripción..."
                              value={editForm.descripcion}
                              onChange={(e) =>
                                setEditForm((prev) => ({ ...prev, descripcion: e.target.value }))
                              }
                              className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-sky-500"
                            />

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-center">
                              <input
                                type="text"
                                placeholder="Autor"
                                value={editForm.autor}
                                onChange={(e) =>
                                  setEditForm((prev) => ({ ...prev, autor: e.target.value }))
                                }
                                className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-sky-500"
                              />
                              <input
                                type="text"
                                placeholder="Año"
                                value={editForm.anio}
                                onChange={(e) =>
                                  setEditForm((prev) => ({ ...prev, anio: e.target.value }))
                                }
                                className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-sky-500"
                              />
                              <label className="inline-flex items-center gap-1.5 bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-700 cursor-pointer truncate">
                                <Upload size={13} className="shrink-0" />
                                <span className="truncate">
                                  {editForm.archivo
                                    ? editForm.archivo.name
                                    : "Reemplazar archivo (opcional)"}
                                </span>
                                <input
                                  type="file"
                                  className="hidden"
                                  onChange={(e) =>
                                    setEditForm((prev) => ({
                                      ...prev,
                                      archivo: e.target.files?.[0] || null,
                                    }))
                                  }
                                />
                              </label>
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
                            </div>

                            <div className="flex justify-end gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => setEditandoId(null)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                              >
                                <X size={13} />
                                Cancelar
                              </button>
                              <button
                                type="submit"
                                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-xs font-semibold text-white cursor-pointer"
                              >
                                <Check size={13} />
                                Guardar cambios
                              </button>
                            </div>
                          </form>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-semibold text-slate-900">
                                  {mat.titulo}
                                </span>
                                {mat.anio && (
                                  <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px] font-medium">
                                    {mat.anio}
                                  </span>
                                )}
                                {esDocenteOAyudante && (
                                  <span
                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                      mat.publicado
                                        ? "bg-emerald-50 text-emerald-700"
                                        : "bg-amber-50 text-amber-800 border border-amber-200"
                                    }`}
                                  >
                                    {mat.publicado ? (
                                      <CheckCircle2 size={11} />
                                    ) : (
                                      <EyeOff size={11} />
                                    )}
                                    {mat.publicado ? "Publicado" : "No publicado"}
                                  </span>
                                )}
                              </div>

                              {mat.descripcion && (
                                <p className="text-xs text-slate-600 line-clamp-2">
                                  {mat.descripcion}
                                </p>
                              )}

                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
                                <span className="font-mono text-slate-500">
                                  {mat.archivoNombre}
                                  {mat.archivoTamano ? ` (${mat.archivoTamano})` : ""}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <User size={11} />
                                  {mat.autor}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <Clock size={11} />
                                  {mat.fecha}
                                </span>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              {esDocenteOAyudante && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => alternarPublicacionMaterial(mat.id)}
                                    className={`text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer ${
                                      mat.publicado
                                        ? "bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200"
                                        : "bg-emerald-600 hover:bg-emerald-700 text-white"
                                    }`}
                                  >
                                    {mat.publicado ? "Despublicar" : "Publicar"}
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => iniciarEdicion(mat)}
                                    className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 cursor-pointer"
                                  >
                                    <Pencil size={12} />
                                    Editar
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => eliminarMaterial(mat.id)}
                                    className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-rose-700 cursor-pointer"
                                  >
                                    <Trash2 size={12} />
                                    Eliminar
                                  </button>
                                </>
                              )}

                              {mat.archivoUrl ? (
                                <a
                                  href={mat.archivoUrl}
                                  download={mat.archivoNombre}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 px-3 py-1.5 rounded-lg"
                                >
                                  Abrir / Descargar
                                  <ExternalLink size={13} />
                                </a>
                              ) : (
                                <span className="text-[11px] text-slate-400 px-2">
                                  Archivo demo
                                </span>
                              )}
                            </div>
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