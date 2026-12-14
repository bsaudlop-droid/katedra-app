import { useState } from "react";
import { ShieldCheck, Pencil, Check, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function DelegadosPage() {
  const { instituciones, actualizarAdminDelegado } = useAuth();
  const [editandoId, setEditandoId] = useState(null);
  const [nombreTemp, setNombreTemp] = useState("");
  const [emailTemp, setEmailTemp] = useState("");

  function iniciarEdicion(inst) {
    setEditandoId(inst.id);
    setNombreTemp(inst.adminNombre);
    setEmailTemp(inst.adminEmail);
  }

  function guardarEdicion(id) {
    actualizarAdminDelegado(id, { adminNombre: nombreTemp, adminEmail: emailTemp });
    setEditandoId(null);
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="p-4 border-b border-slate-200 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Administradores Delegados por Institución
          </h2>
          <p className="text-xs text-slate-500">
            Asigna o reemplaza al encargado principal que gestiona cursos y usuarios en cada institución.
          </p>
        </div>
        <ShieldCheck size={20} className="text-sky-600" />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
            <tr>
              <th className="px-4 py-3">Institución</th>
              <th className="px-4 py-3">Admin Delegado</th>
              <th className="px-4 py-3">Correo de Acceso</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {instituciones.map((inst) => {
              const editando = editandoId === inst.id;
              return (
                <tr key={inst.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    <span className="inline-block w-9 text-center font-bold text-xs py-0.5 mr-2 rounded bg-slate-900 text-sky-400">
                      {inst.sigla}
                    </span>
                    {inst.nombre}
                  </td>

                  <td className="px-4 py-3">
                    {editando ? (
                      <input
                        type="text"
                        value={nombreTemp}
                        onChange={(e) => setNombreTemp(e.target.value)}
                        className="border border-slate-300 rounded px-2.5 py-1 text-sm w-full"
                      />
                    ) : (
                      <span className="text-slate-800 font-medium">{inst.adminNombre}</span>
                    )}
                  </td>

                  <td className="px-4 py-3">
                    {editando ? (
                      <input
                        type="email"
                        value={emailTemp}
                        onChange={(e) => setEmailTemp(e.target.value)}
                        className="border border-slate-300 rounded px-2.5 py-1 text-sm w-full"
                      />
                    ) : (
                      <span className="text-slate-500 font-mono text-xs">{inst.adminEmail}</span>
                    )}
                  </td>

                  <td className="px-4 py-3 text-right">
                    {editando ? (
                      <div className="inline-flex gap-1">
                        <button
                          onClick={() => guardarEdicion(inst.id)}
                          className="p-1.5 rounded bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                          title="Guardar"
                        >
                          <Check size={14} />
                        </button>
                        <button
                          onClick={() => setEditandoId(null)}
                          className="p-1.5 rounded bg-slate-200 text-slate-700 hover:bg-slate-300 cursor-pointer"
                          title="Cancelar"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => iniciarEdicion(inst)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        <Pencil size={13} />
                        Reasignar
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}