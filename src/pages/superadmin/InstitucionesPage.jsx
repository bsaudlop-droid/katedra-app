import { useState } from "react";
import { Plus, UserCheck, CheckCircle2, PauseCircle, ArrowUpRight, Power } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function InstitucionesPage() {
  const {
    instituciones,
    agregarInstitucion,
    toggleEstadoInstitucion,
    setInstitucionActiva,
    setRole,
  } = useAuth();

  const [mostrarForm, setMostrarForm] = useState(false);
  const [nombre, setNombre] = useState("");
  const [sigla, setSigla] = useState("");
  const [adminNombre, setAdminNombre] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [plan, setPlan] = useState("Institucional");

  function handleCrear(e) {
    e.preventDefault();
    if (!nombre.trim() || !sigla.trim()) return;

    agregarInstitucion({ nombre, sigla, adminNombre, adminEmail, plan });
    setNombre("");
    setSigla("");
    setAdminNombre("");
    setAdminEmail("");
    setPlan("Institucional");
    setMostrarForm(false);
  }

  function entrarComoAdmin(inst) {
    setInstitucionActiva(inst);
    setRole("admin");
  }

  return (
    <div className="space-y-6">
      {/* Barra superior */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-4">
        <div>
          <p className="text-sm font-semibold text-slate-800">
            Instituciones registradas ({instituciones.length})
          </p>
          <p className="text-xs text-slate-500">
            Cada institución opera con su propio espacio aislado y administración delegada.
          </p>
        </div>

        <button
          onClick={() => setMostrarForm((v) => !v)}
          className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors cursor-pointer"
        >
          <Plus size={16} />
          Nueva institución
        </button>
      </div>

      {/* Formulario desplegable */}
      {mostrarForm && (
        <form
          onSubmit={handleCrear}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 shadow-xs"
        >
          <h2 className="text-base font-semibold text-slate-900">
            Registrar nueva institución y Admin Delegado
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nombre de la institución *
              </label>
              <input
                type="text"
                required
                placeholder="Ej: Instituto del Sur"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Sigla *
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="Ej: IDS"
                  value={sigla}
                  onChange={(e) => setSigla(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm uppercase focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Plan
                </label>
                <select
                  value={plan}
                  onChange={(e) => setPlan(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
                >
                  <option value="Básico">Básico</option>
                  <option value="Institucional">Institucional</option>
                  <option value="Enterprise">Enterprise</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nombre del Admin Delegado
              </label>
              <input
                type="text"
                placeholder="Ej: Valentina Soto"
                value={adminNombre}
                onChange={(e) => setAdminNombre(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Correo del Admin Delegado
              </label>
              <input
                type="email"
                placeholder="direccion@institucion.cl"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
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
              Guardar institución
            </button>
          </div>
        </form>
      )}

      {/* Listado de instituciones */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {instituciones.map((inst) => (
          <div
            key={inst.id}
            className={`bg-white border rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors ${
              inst.activa ? "border-slate-200" : "border-slate-200 opacity-70 bg-slate-50"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-slate-900 text-sky-400 font-bold text-sm flex items-center justify-center shrink-0">
                  {inst.sigla}
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 leading-snug">{inst.nombre}</h3>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">
                    {inst.id} · Plan {inst.plan}
                  </p>
                </div>
              </div>

              {inst.activa ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">
                  <CheckCircle2 size={13} />
                  Activa
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-amber-50 text-amber-700">
                  <PauseCircle size={13} />
                  Suspendida
                </span>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <UserCheck size={15} className="text-slate-400 shrink-0" />
                <span>
                  Admin: <strong>{inst.adminNombre}</strong> ({inst.adminEmail})
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => toggleEstadoInstitucion(inst.id)}
                  title={inst.activa ? "Suspender institución" : "Reactivar institución"}
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <Power size={14} />
                </button>
                <button
                  onClick={() => entrarComoAdmin(inst)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium cursor-pointer"
                >
                  Gestionar
                  <ArrowUpRight size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}