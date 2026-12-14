import { useEffect, useState } from "react";
import { Camera, KeyRound, Save, Trash2, RotateCcw, UserCheck, Lock } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function PerfilPage({ onVolverInicio }) {
  const {
    personaActiva,
    institucionActiva,
    actualizarPerfilPersona,
    cambiarPasswordPersona,
    resetearDatosPrueba,
  } = useAuth();

  const [email, setEmail] = useState(personaActiva?.email || "");
  const [fotoUrl, setFotoUrl] = useState(personaActiva?.fotoUrl || null);
  const [mensajePerfil, setMensajePerfil] = useState("");

  const [passwordActual, setPasswordActual] = useState("");
  const [passwordNueva, setPasswordNueva] = useState("");
  const [passwordConfirmar, setPasswordConfirmar] = useState("");
  const [errorClave, setErrorClave] = useState("");
  const [mensajeClave, setMensajeClave] = useState("");

  useEffect(() => {
    setEmail(personaActiva?.email || "");
    setFotoUrl(personaActiva?.fotoUrl || null);
    setMensajePerfil("");
    setPasswordActual("");
    setPasswordNueva("");
    setPasswordConfirmar("");
    setErrorClave("");
    setMensajeClave("");
  }, [personaActiva?.id]);

  if (!personaActiva) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-600">
        Selecciona o inicia sesión con una persona para administrar tu perfil.
      </div>
    );
  }

  function handleArchivoFoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setFotoUrl(reader.result);
        setMensajePerfil("");
      }
    };
    reader.readAsDataURL(file);
  }

  function handleGuardarPerfil(e) {
    e.preventDefault();
    actualizarPerfilPersona(personaActiva.id, {
      email,
      fotoUrl,
    });
    setMensajePerfil("Perfil actualizado correctamente.");
  }

  function handleCambiarClave(e) {
    e.preventDefault();
    setErrorClave("");
    setMensajeClave("");

    if (passwordNueva.trim().length < 6) {
      setErrorClave("La nueva contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (passwordNueva !== passwordConfirmar) {
      setErrorClave("La nueva contraseña y su confirmación no coinciden.");
      return;
    }

    const res = cambiarPasswordPersona(personaActiva.id, passwordActual, passwordNueva);
    if (!res.ok) {
      setErrorClave(res.mensaje);
      return;
    }

    setPasswordActual("");
    setPasswordNueva("");
    setPasswordConfirmar("");
    setMensajeClave(res.mensaje || "Contraseña actualizada.");
  }

  const iniciales = (personaActiva.nombre || "U")
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {fotoUrl ? (
            <img
              src={fotoUrl}
              alt={personaActiva.nombre}
              className="w-16 h-16 rounded-full object-cover border border-slate-200"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-slate-900 text-white flex items-center justify-center text-lg font-bold">
              {iniciales}
            </div>
          )}

          <div>
            <h1 className="text-xl font-bold text-slate-900">{personaActiva.nombre}</h1>
            <p className="text-xs text-slate-500">
              {personaActiva.rut || "Sin RUT"} · {institucionActiva?.nombre}
            </p>
            <div className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-sky-800 bg-sky-50 border border-sky-200 px-2.5 py-0.5 rounded-full">
              <UserCheck size={12} />
              <span>
                {personaActiva.password ? "Contraseña configurada" : "Sin contraseña configurada"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              resetearDatosPrueba();
              if (typeof onVolverInicio === "function") onVolverInicio();
            }}
            className="inline-flex items-center gap-1.5 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium px-3 py-2 rounded-lg cursor-pointer"
          >
            <RotateCcw size={13} />
            <span>Restablecer datos demo</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleGuardarPerfil}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <h2 className="text-base font-bold text-slate-900">Datos de cuenta y foto</h2>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold px-3.5 py-2 rounded-lg cursor-pointer">
              <Camera size={14} />
              <span>Subir o cambiar foto</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleArchivoFoto}
                className="hidden"
              />
            </label>

            {fotoUrl && (
              <button
                type="button"
                onClick={() => {
                  setFotoUrl(null);
                  setMensajePerfil("");
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 hover:underline cursor-pointer"
              >
                <Trash2 size={13} />
                <span>Quitar foto</span>
              </button>
            )}
          </div>

          <div>
            <label className="flex items-center justify-between text-xs font-medium text-slate-700 mb-1">
              <span>Nombre completo</span>
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                <Lock size={11} /> Fijo
              </span>
            </label>
            <input
              type="text"
              readOnly
              disabled
              value={personaActiva.nombre || ""}
              className="w-full border border-slate-200 bg-slate-100 text-slate-600 rounded-lg px-3 py-2 text-sm cursor-not-allowed"
            />
          </div>

          <div>
            <label className="flex items-center justify-between text-xs font-medium text-slate-700 mb-1">
              <span>RUT</span>
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                <Lock size={11} /> Fijo
              </span>
            </label>
            <input
              type="text"
              readOnly
              disabled
              value={personaActiva.rut || "Sin RUT"}
              className="w-full border border-slate-200 bg-slate-100 text-slate-600 rounded-lg px-3 py-2 text-sm cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Correo electrónico
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setMensajePerfil("");
              }}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>

          {mensajePerfil && (
            <p className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
              {mensajePerfil}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer"
            >
              <Save size={14} />
              <span>Guardar perfil</span>
            </button>
          </div>
        </form>

        <form
          onSubmit={handleCambiarClave}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <KeyRound size={17} className="text-sky-700" />
            <h2 className="text-base font-bold text-slate-900">
              {personaActiva.password ? "Cambiar contraseña" : "Crear contraseña"}
            </h2>
          </div>

          {personaActiva.password && (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Contraseña actual
              </label>
              <input
                type="password"
                value={passwordActual}
                onChange={(e) => {
                  setPasswordActual(e.target.value);
                  setErrorClave("");
                  setMensajeClave("");
                }}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Nueva contraseña
            </label>
            <input
              type="password"
              required
              value={passwordNueva}
              onChange={(e) => {
                setPasswordNueva(e.target.value);
                setErrorClave("");
                setMensajeClave("");
              }}
              placeholder="Mínimo 6 caracteres"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Confirmar nueva contraseña
            </label>
            <input
              type="password"
              required
              value={passwordConfirmar}
              onChange={(e) => {
                setPasswordConfirmar(e.target.value);
                setErrorClave("");
                setMensajeClave("");
              }}
              placeholder="Repite la nueva contraseña"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>

          {errorClave && (
            <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
              {errorClave}
            </p>
          )}

          {mensajeClave && (
            <p className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
              {mensajeClave}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer"
            >
              <KeyRound size={14} />
              <span>
                {personaActiva.password ? "Actualizar contraseña" : "Crear contraseña"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}