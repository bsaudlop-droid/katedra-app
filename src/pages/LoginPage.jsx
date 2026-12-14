import { useState } from "react";
import {
  ArrowRight,
  KeyRound,
  Mail,
  Sparkles,
  UserPlus,
  RotateCcw,
  User,
  CreditCard,
} from "lucide-react";
import KatedraLogo from "../components/ui/KatedraLogo";
import { useAuth } from "../context/AuthContext";

export default function LoginPage({ onIngresar, onRequiereCrearPassword }) {
  const {
    instituciones,
    institucionActiva,
    setInstitucionActiva,
    personasDeInstitucion,
    setPersonaActivaId,
    setModoGlobal,
    iniciarSesionConFirebase,
    registrarCuentaConFirebase,
    enviarCorreoRecuperacionFirebase,
  } = useAuth();

  const [modoVista, setModoVista] = useState("login"); // "login" | "registro" | "recuperar"
  const [email, setEmail] = useState(
    personasDeInstitucion[0]?.email || "bsaud@ipsur.cl"
  );
  const [password, setPassword] = useState("");
  const [confirmarPassword, setConfirmarPassword] = useState("");
  const [nombre, setNombre] = useState("");
  const [rut, setRut] = useState("");
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [cargando, setCargando] = useState(false);

  function limpiarMensajes() {
    setError("");
    setAviso("");
  }

  async function handleLogin(e) {
    e.preventDefault();
    limpiarMensajes();

    const correoLimpio = email.trim().toLowerCase();
    const claveLimpia = password.trim();

    if (!correoLimpio) {
      setError("Ingresa tu correo electrónico.");
      return;
    }

    if (!claveLimpia) {
      setError("Ingresa tu contraseña para continuar.");
      return;
    }

    setCargando(true);
    const res = await iniciarSesionConFirebase(correoLimpio, claveLimpia);
    setCargando(false);

    if (!res.ok) {
      setError(res.mensaje || "No se pudo iniciar sesión.");
      return;
    }

    const personaEncontrada = personasDeInstitucion.find(
      (p) => (p.email || "").toLowerCase() === correoLimpio
    );

    if (personaEncontrada) {
      setModoGlobal("persona");
      setPersonaActivaId(personaEncontrada.id);

      if (personaEncontrada.debeCrearPassword && typeof onRequiereCrearPassword === "function") {
        onRequiereCrearPassword(personaEncontrada.id);
        return;
      }
    }

    if (typeof onIngresar === "function") {
      onIngresar();
    }
  }

  async function handleRegistro(e) {
    e.preventDefault();
    limpiarMensajes();

    if (!nombre.trim()) {
      setError("Ingresa tu nombre completo.");
      return;
    }
    if (!email.trim()) {
      setError("Ingresa tu correo electrónico.");
      return;
    }
    if (password.trim().length < 6) {
      setError("Crea una contraseña de al menos 6 caracteres.");
      return;
    }
    if (password !== confirmarPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setCargando(true);
    const res = await registrarCuentaConFirebase({
      nombre,
      rut,
      email,
      password,
      institucionId: institucionActiva?.id,
    });
    setCargando(false);

    if (!res.ok) {
      setError(res.mensaje || "No se pudo completar el registro.");
      return;
    }

    setNombre("");
    setRut("");
    setPassword("");
    setConfirmarPassword("");
    if (typeof onIngresar === "function") {
      onIngresar();
    }
  }

  async function handleRecuperar(e) {
    e.preventDefault();
    limpiarMensajes();

    if (!email.trim()) {
      setError("Ingresa el correo de tu cuenta.");
      return;
    }

    setCargando(true);
    const res = await enviarCorreoRecuperacionFirebase(email);
    setCargando(false);

    if (!res.ok) {
      setError(res.mensaje || "No se pudo enviar la solicitud de recuperación.");
      return;
    }

    setPassword("");
    setConfirmarPassword("");
    setModoVista("login");
    setAviso(res.mensaje);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between px-4 py-8">
      <div className="max-w-md w-full mx-auto my-auto">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
          <div className="space-y-3">
            <KatedraLogo
              size={38}
              subtitle={
                institucionActiva
                  ? `${institucionActiva.sigla} · ${institucionActiva.nombre}`
                  : "Plataforma Académica"
              }
            />
            <div>
              <h1 className="text-xl font-bold text-slate-900">
                {modoVista === "login"
                  ? "Iniciar sesión"
                  : modoVista === "registro"
                  ? "Crear cuenta"
                  : "Recuperar contraseña"}
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                {modoVista === "login"
                  ? "Accede a tus cursos, evaluaciones, asistencia y actas."
                  : modoVista === "registro"
                  ? "Registra tu cuenta y define tu contraseña para entrar."
                  : "Te enviaremos un enlace seguro a tu correo para restablecer la contraseña."}
              </p>
            </div>
          </div>

          {aviso && (
            <p className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
              {aviso}
            </p>
          )}

          {error && (
            <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          {modoVista === "login" && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Institución
                </label>
                <select
                  value={institucionActiva?.id || ""}
                  onChange={(e) => {
                    const inst = instituciones.find((i) => i.id === e.target.value);
                    if (inst) setInstitucionActiva(inst);
                  }}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                >
                  {instituciones.map((inst) => (
                    <option key={inst.id} value={inst.id}>
                      {inst.nombre} ({inst.sigla})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Correo electrónico
                </label>
                <div className="relative">
                  <Mail
                    size={15}
                    className="text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      limpiarMensajes();
                    }}
                    placeholder="nombre@institucion.cl"
                    className="w-full border border-slate-300 rounded-lg pl-9 pr-3 py-2 text-sm bg-white"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-slate-700">
                    Contraseña
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      limpiarMensajes();
                      setPassword("");
                      setConfirmarPassword("");
                      setModoVista("recuperar");
                    }}
                    className="text-xs font-medium text-sky-700 hover:underline cursor-pointer"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>
                <div className="relative">
                  <KeyRound
                    size={15}
                    className="text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                  />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      limpiarMensajes();
                    }}
                    placeholder="••••••••"
                    className="w-full border border-slate-300 rounded-lg pl-9 pr-3 py-2 text-sm bg-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={cargando}
                className="w-full inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-semibold py-2.5 px-4 rounded-lg cursor-pointer transition-colors"
              >
                <span>{cargando ? "Verificando..." : "Entrar a Katedra"}</span>
                <ArrowRight size={16} />
              </button>
            </form>
          )}

          {modoVista === "registro" && (
            <form onSubmit={handleRegistro} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Institución
                </label>
                <select
                  value={institucionActiva?.id || ""}
                  onChange={(e) => {
                    const inst = instituciones.find((i) => i.id === e.target.value);
                    if (inst) setInstitucionActiva(inst);
                  }}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                >
                  {instituciones.map((inst) => (
                    <option key={inst.id} value={inst.id}>
                      {inst.nombre} ({inst.sigla})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nombre completo
                </label>
                <div className="relative">
                  <User
                    size={15}
                    className="text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                  />
                  <input
                    type="text"
                    required
                    value={nombre}
                    onChange={(e) => {
                      setNombre(e.target.value);
                      limpiarMensajes();
                    }}
                    placeholder="Ej: Valentina Soto"
                    className="w-full border border-slate-300 rounded-lg pl-9 pr-3 py-2 text-sm bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  RUT (opcional)
                </label>
                <div className="relative">
                  <CreditCard
                    size={15}
                    className="text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                  />
                  <input
                    type="text"
                    value={rut}
                    onChange={(e) => {
                      setRut(e.target.value);
                      limpiarMensajes();
                    }}
                    placeholder="21.456.789-0"
                    className="w-full border border-slate-300 rounded-lg pl-9 pr-3 py-2 text-sm bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Correo electrónico
                </label>
                <div className="relative">
                  <Mail
                    size={15}
                    className="text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      limpiarMensajes();
                    }}
                    placeholder="vsoto@institucion.cl"
                    className="w-full border border-slate-300 rounded-lg pl-9 pr-3 py-2 text-sm bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Crear contraseña
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      limpiarMensajes();
                    }}
                    placeholder="Mín. 6 caracteres"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Confirmar contraseña
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmarPassword}
                    onChange={(e) => {
                      setConfirmarPassword(e.target.value);
                      limpiarMensajes();
                    }}
                    placeholder="Repite la clave"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={cargando}
                className="w-full inline-flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white text-sm font-semibold py-2.5 px-4 rounded-lg cursor-pointer transition-colors"
              >
                <UserPlus size={16} />
                <span>{cargando ? "Creando cuenta..." : "Registrarme y entrar"}</span>
              </button>
            </form>
          )}

          {modoVista === "recuperar" && (
            <form onSubmit={handleRecuperar} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Correo de tu cuenta
                </label>
                <div className="relative">
                  <Mail
                    size={15}
                    className="text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      limpiarMensajes();
                    }}
                    placeholder="nombre@institucion.cl"
                    className="w-full border border-slate-300 rounded-lg pl-9 pr-3 py-2 text-sm bg-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={cargando}
                className="w-full inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-semibold py-2.5 px-4 rounded-lg cursor-pointer transition-colors"
              >
                <RotateCcw size={15} />
                <span>{cargando ? "Enviando enlace..." : "Enviar enlace de recuperación"}</span>
              </button>
            </form>
          )}

          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            {modoVista === "login" ? (
              <button
                type="button"
                onClick={() => {
                  limpiarMensajes();
                  setPassword("");
                  setConfirmarPassword("");
                  setModoVista("registro");
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-semibold py-2 px-3 rounded-lg cursor-pointer"
              >
                <UserPlus size={14} />
                <span>Registrarse</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  limpiarMensajes();
                  setPassword("");
                  setConfirmarPassword("");
                  setModoVista("login");
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-semibold py-2 px-3 rounded-lg cursor-pointer"
              >
                <span>Volver a iniciar sesión</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                limpiarMensajes();
                if (typeof onIngresar === "function") onIngresar();
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 py-1 cursor-pointer"
            >
              <Sparkles size={14} className="text-sky-600" />
              <span>Continuar directo al panel de pruebas</span>
            </button>
          </div>
        </div>
      </div>

      <footer className="text-center text-[11px] text-slate-400">
        Katedra · Entorno académico
      </footer>
    </div>
  );
}