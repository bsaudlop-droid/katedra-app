import { useState } from "react";
import { Building2, Plus, UserPlus, Trash2, CheckCircle2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function InstitucionesAdminPage({ onSeleccionarInstitucion }) {
  const {
    instituciones,
    institucionActiva,
    setInstitucionActiva,
    agregarInstitucion,
    toggleEstadoInstitucion,
    agregarAdminDelegado,
    quitarAdminDelegado,
  } = useAuth();

  const listaInstituciones = Array.isArray(instituciones) ? instituciones : [];

  const [mostrarFormInst, setMostrarFormInst] = useState(false);
  const [nombre, setNombre] = useState("");
  const [sigla, setSigla] = useState("");
  const [plan, setPlan] = useState("Institucional");
  const [adminInicialNombre, setAdminInicialNombre] = useState("");
  const [adminInicialEmail, setAdminInicialEmail] = useState("");

  const [nuevosAdminsPorInst, setNuevosAdminsPorInst] = useState({});

  function handleCrearInstitucion(e) {
    e.preventDefault();
    if (!nombre.trim() || !sigla.trim()) return;
    agregarInstitucion({
      nombre,
      sigla,
      plan,
      adminNombre: adminInicialNombre,
      adminEmail: adminInicialEmail,
    });
    setNombre("");
    setSigla("");
    setPlan("Institucional");
    setAdminInicialNombre("");
    setAdminInicialEmail("");
    setMostrarFormInst(false);
  }

  function getFormAdmin(instId) {
    return nuevosAdminsPorInst[instId] || { nombre: "", email: "" };
  }

  function setFormAdmin(instId, patch) {
    setNuevosAdminsPorInst((prev) => ({
      ...prev,
      [instId]: {
        ...(prev[instId] || { nombre: "", email: "" }),
        ...patch,
      },
    }));
  }

  function handleAgregarAdminDelegado(e, instId) {
    e.preventDefault();
    const datos = getFormAdmin(instId);
    if (!datos.nombre.trim() && !datos.email.trim()) return;
    agregarAdminDelegado(instId, datos);
    setNuevosAdminsPorInst((prev) => ({
      ...prev,
      [instId]: { nombre: "", email: "" },
    }));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-4">
        <div>
          <p className="text-sm font-semibold text-slate-800">
            Instituciones en Plataforma ({listaInstituciones.length})
          </p>
          <p className="text-xs text-slate-500">
            Crea instituciones y asigna uno o más administradores delegados por cada institución.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setMostrarFormInst((v) => !v)}
          className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium px-4 py-2 rounded-lg cursor-pointer"
        >
          <Plus size={16} />
          Nueva institución
        </button>
      </div>

      {mostrarFormInst && (
        <form
          onSubmit={handleCrearInstitucion}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 shadow-xs"
        >
          <h2 className="text-base font-semibold text-slate-900">Registrar institución</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nombre de la institución *
              </label>
              <input
                type="text"
                required
                placeholder="Ej: Facultad de Ciencias"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Sigla *</label>
              <input
                type="text"
                required
                placeholder="Ej: FC"
                value={sigla}
                onChange={(e) => setSigla(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm uppercase focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Plan</label>
              <select
                value={plan}
                onChange={(e) => setPlan(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-sky-500"
              >
                <option value="Institucional">Institucional</option>
                <option value="Básico">Básico</option>
                <option value="Avanzado">Avanzado</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Primer Admin Delegado (opcional)
              </label>
              <input
                type="text"
                placeholder="Ej: Camila Rojas"
                value={adminInicialNombre}
                onChange={(e) => setAdminInicialNombre(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Correo Admin Delegado (opcional)
              </label>
              <input
                type="email"
                placeholder="admin@institucion.cl"
                value={adminInicialEmail}
                onChange={(e) => setAdminInicialEmail(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setMostrarFormInst(false)}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium bg-sky-600 hover:bg-sky-700 text-white rounded-lg cursor-pointer"
            >
              Crear institución
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {listaInstituciones.map((inst) => {
          const admins = Array.isArray(inst.adminsDelegados) ? inst.adminsDelegados : [];
          const formAdmin = getFormAdmin(inst.id);
          const esActiva = institucionActiva?.id === inst.id;

          return (
            <div
              key={inst.id}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <Building2 size={20} className="text-sky-600 shrink-0" />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">
                        {inst.nombre} ({inst.sigla})
                      </h3>
                      {esActiva && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-md">
                          <CheckCircle2 size={12} />
                          Activa
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      Plan: {inst.plan} · Periodo: {inst.periodo}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => toggleEstadoInstitucion(inst.id)}
                    className={`px-3 py-1.5 rounded-lg font-medium border cursor-pointer ${
                      inst.activa
                        ? "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
                        : "bg-amber-50 border-amber-200 text-amber-800"
                    }`}
                  >
                    {inst.activa ? "Habilitada" : "Deshabilitada"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setInstitucionActiva(inst);
                      if (typeof onSeleccionarInstitucion === "function") {
                        onSeleccionarInstitucion(inst);
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg font-medium bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
                  >
                    Usar institución
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Administradores Delegados ({admins.length})
                  </h4>
                </div>

                {admins.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Esta institución aún no tiene administradores delegados asignados.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                    {admins.map((adm) => (
                      <div
                        key={adm.id}
                        className="px-4 py-2.5 flex items-center justify-between gap-3 text-sm bg-slate-50/40"
                      >
                        <div>
                          <p className="font-medium text-slate-900">{adm.nombre}</p>
                          <p className="text-xs text-slate-500">{adm.email}</p>
                        </div>

                        <button
                          type="button"
                          onClick={() => quitarAdminDelegado(inst.id, adm.id)}
                          title="Quitar administrador delegado"
                          className="text-slate-400 hover:text-rose-600 p-1.5 rounded-md cursor-pointer"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={(e) => handleAgregarAdminDelegado(e, inst.id)}
                  className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-1"
                >
                  <input
                    type="text"
                    placeholder="Nombre nuevo admin delegado"
                    value={formAdmin.nombre}
                    onChange={(e) => setFormAdmin(inst.id, { nombre: e.target.value })}
                    className="border border-slate-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-sky-500"
                  />
                  <input
                    type="email"
                    placeholder="Correo del admin delegado"
                    value={formAdmin.email}
                    onChange={(e) => setFormAdmin(inst.id, { email: e.target.value })}
                    className="border border-slate-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-sky-500"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium px-3 py-2 rounded-lg cursor-pointer"
                  >
                    <UserPlus size={14} />
                    Agregar admin delegado
                  </button>
                </form>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}