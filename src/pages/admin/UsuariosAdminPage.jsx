import { useState } from "react";
import { UserPlus, Users } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function UsuariosAdminPage() {
  const { personasDeInstitucion, registrarPersona } = useAuth();

  const personasLista = Array.isArray(personasDeInstitucion) ? personasDeInstitucion : [];

  const [mostrarForm, setMostrarForm] = useState(false);
  const [nombre, setNombre] = useState("");
  const [rut, setRut] = useState("");
  const [email, setEmail] = useState("");

  function handleCrear(e) {
    e.preventDefault();
    if (!nombre.trim() || !email.trim()) return;
    registrarPersona({ nombre, rut, email });
    setNombre("");
    setRut("");
    setEmail("");
    setMostrarForm(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-4">
        <div>
          <p className="text-sm font-semibold text-slate-800">
            Comunidad ({personasLista.length} personas registradas)
          </p>
          <p className="text-xs text-slate-500">
            Nómina institucional de personas. La asignación a cursos y roles se hace dentro de cada curso.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setMostrarForm((v) => !v)}
          className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium px-4 py-2 rounded-lg cursor-pointer"
        >
          <UserPlus size={16} />
          Nueva persona
        </button>
      </div>

      {mostrarForm && (
        <form
          onSubmit={handleCrear}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 shadow-xs"
        >
          <h2 className="text-base font-semibold text-slate-900">
            Registrar persona en la institución
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nombre completo *
              </label>
              <input
                type="text"
                required
                placeholder="Ej: Lucas Herrera"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">RUT / ID</label>
              <input
                type="text"
                placeholder="Ej: 22.345.678-9"
                value={rut}
                onChange={(e) => setRut(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Correo institucional *
              </label>
              <input
                type="email"
                required
                placeholder="lherrera@institucion.cl"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
              Guardar persona
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Users size={18} className="text-sky-600" />
          <h2 className="text-base font-semibold text-slate-900">Personas registradas</h2>
        </div>

        {personasLista.length === 0 ? (
          <p className="text-xs text-slate-500">No hay personas registradas en esta institución.</p>
        ) : (
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
            {personasLista.map((per) => (
              <div
                key={per.id}
                className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm bg-white"
              >
                <div>
                  <p className="font-medium text-slate-900">{per.nombre}</p>
                  <p className="text-xs text-slate-500">
                    {per.rut || "Sin RUT"} · {per.email}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}