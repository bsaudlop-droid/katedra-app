import { useState } from "react";
import {
  BookOpen,
  Building2,
  Users,
  ArrowLeft,
  Shield,
  Plus,
  Trash2,
  UserPlus,
  Settings,
  Video,
  LogOut,
  UserCircle,
} from "lucide-react";
import { AuthProvider, useAuth, TODOS_LOS_SERVICIOS } from "./context/AuthContext";
import KatedraLogo from "./components/ui/KatedraLogo";
import LoginPage from "./pages/LoginPage";
import PerfilPage from "./pages/PerfilPage";
import InstitucionesAdminPage from "./pages/admin/InstitucionesAdminPage";
import NovedadesCursoPage from "./pages/aula/NovedadesCursoPage";
import MaterialCursoPage from "./pages/aula/MaterialCursoPage";
import EnlacesCursoPage from "./pages/aula/EnlacesCursoPage";
import ForoCursoPage from "./pages/aula/ForoCursoPage";
import CorreoCursoPage from "./pages/aula/CorreoCursoPage";
import AsistenciaCursoPage from "./pages/aula/AsistenciaCursoPage";
import TareasCursoPage from "./pages/aula/TareasCursoPage";
import TestsCursoPage from "./pages/aula/TestsCursoPage";
import VotacionesCursoPage from "./pages/aula/VotacionesCursoPage";
import NotasCursoPage from "./pages/aula/NotasCursoPage";
import ActaCursoPage from "./pages/aula/ActaCursoPage";
import HistorialCursoPage from "./pages/aula/HistorialCursoPage";

const ROLES_CURSO = ["estudiante", "ayudante", "participante", "encargado"];

function ClaseVirtualPanel({ puedeGestionar }) {
  const {
    cursoActivo,
    clasesCurso,
    personaActiva,
    crearClaseVirtual,
    toggleEstadoClaseVirtual,
    registrarIngresoClaseVirtual,
  } = useAuth();

  const [titulo, setTitulo] = useState("");
  const [plataforma, setPlataforma] = useState("Zoom");
  const [enlace, setEnlace] = useState("");
  const [horario, setHorario] = useState("");
  const [notasSala, setNotasSala] = useState("");

  if (!cursoActivo) return null;

  function handleCrear(e) {
    e.preventDefault();
    if (!titulo.trim() || !enlace.trim()) return;
    crearClaseVirtual({
      titulo,
      plataforma,
      enlace,
      horario: horario || cursoActivo.horario,
      notas: notasSala,
    });
    setTitulo("");
    setEnlace("");
    setHorario("");
    setNotasSala("");
  }

  return (
    <div className="space-y-5">
      {puedeGestionar && (
        <form
          onSubmit={handleCrear}
          className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
        >
          <div className="flex items-center gap-2">
            <Video size={17} className="text-sky-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              Configurar sala de clase virtual · {cursoActivo.codigo}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Título de la sesión"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Plataforma (Zoom, Meet, Teams...)"
              value={plataforma}
              onChange={(e) => setPlataforma(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Horario de sesión"
              value={horario}
              onChange={(e) => setHorario(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <input
            type="url"
            required
            placeholder="Enlace de la videollamada (https://...)"
            value={enlace}
            onChange={(e) => setEnlace(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />

          <input
            type="text"
            placeholder="Indicaciones o notas para los asistentes (opcional)"
            value={notasSala}
            onChange={(e) => setNotasSala(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium px-4 py-2 rounded-lg cursor-pointer"
            >
              <Plus size={15} />
              Crear sala virtual
            </button>
          </div>
        </form>
      )}

      {clasesCurso.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500">
          No hay salas de clase virtual configuradas en este curso.
        </div>
      ) : (
        <div className="space-y-3">
          {clasesCurso.map((sala) => (
            <div
              key={sala.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-semibold text-slate-900">{sala.titulo}</h3>
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-md ${
                      sala.activa
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {sala.activa ? "Disponible" : "Cerrada"}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {sala.plataforma} · {sala.horario}
                </p>
                {sala.notas && <p className="text-xs text-slate-600 pt-1">{sala.notas}</p>}
              </div>

              <div className="flex items-center gap-2">
                {sala.activa && (
                  <a
                    href={sala.enlace}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => registrarIngresoClaseVirtual(sala.id, personaActiva?.id)}
                    className="px-3.5 py-2 rounded-lg text-xs font-medium bg-sky-600 hover:bg-sky-700 text-white"
                  >
                    Ingresar a clase
                  </a>
                )}
                {puedeGestionar && (
                  <button
                    type="button"
                    onClick={() => toggleEstadoClaseVirtual(sala.id)}
                    className="px-3 py-2 rounded-lg text-xs font-medium border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    {sala.activa ? "Cerrar sala" : "Abrir sala"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function PlataformaContent() {
  const {
    modoGlobal,
    setModoGlobal,
    instituciones,
    institucionActiva,
    setInstitucionActiva,
    personasDeInstitucion,
    personaActiva,
    setPersonaActivaId,
    cursosDeInstitucion,
    cursoActivo,
    setCursoSeleccionadoId,
    esAdminDeInstitucionActiva,
    rolEnCurso,
    permisosEnCurso,
    crearCurso,
    eliminarCurso,
    registrarPersona,
    asignarRolEnCurso,
    quitarIntegranteCurso,
    togglePermisoIntegrante,
    toggleServicioCurso,
  } = useAuth();

  const [enLogin, setEnLogin] = useState(true);
  const [vistaActual, setVistaActual] = useState("inicio");
  const [servicioActivo, setServicioActivo] = useState("historial");

  // Formulario nuevo curso
  const [codigoCurso, setCodigoCurso] = useState("");
  const [nombreCurso, setNombreCurso] = useState("");
  const [horarioCurso, setHorarioCurso] = useState("");
  const [salaCurso, setSalaCurso] = useState("");

  // Formulario nueva persona
  const [nombrePersona, setNombrePersona] = useState("");
  const [rutPersona, setRutPersona] = useState("");
  const [emailPersona, setEmailPersona] = useState("");
  const [passwordPersona, setPasswordPersona] = useState("");

  // Asignación dentro del curso
  const [personaSeleccionadaId, setPersonaSeleccionadaId] = useState("");
  const [rolSeleccionado, setRolSeleccionado] = useState("estudiante");

  if (enLogin) {
    return (
      <LoginPage
        onIngresar={() => {
          setCursoSeleccionadoId(null);
          setVistaActual("inicio");
          setEnLogin(false);
        }}
        onRequiereCrearPassword={() => {
          setCursoSeleccionadoId(null);
          setVistaActual("perfil");
          setEnLogin(false);
        }}
      />
    );
  }

  function irAInicio() {
    setCursoSeleccionadoId(null);
    setVistaActual("inicio");
  }

  function abrirCurso(cursoId) {
    setCursoSeleccionadoId(cursoId);
    setServicioActivo("historial");
    setVistaActual("curso");
  }

  const esSuperAdmin = modoGlobal === "superadmin";
  const esAdminDelegado = modoGlobal === "admin";
  const tieneAccesoTotalInstitucion = esSuperAdmin || esAdminDelegado;

  const cursosLista = Array.isArray(cursosDeInstitucion) ? cursosDeInstitucion : [];
  const personasLista = Array.isArray(personasDeInstitucion) ? personasDeInstitucion : [];

  const codigoNormalizado = codigoCurso.trim().toUpperCase();
  const proximaSeccion = codigoNormalizado
    ? cursosLista.filter((c) => c.codigo === codigoNormalizado).length + 1
    : 1;

  const cursosVisiblesEnInicio = cursosLista.filter((curso) => {
    if (tieneAccesoTotalInstitucion) return true;
    return (curso.equipoCurso || []).some((m) => m.personaId === personaActiva?.id);
  });

  const puedeAdministrarCurso = esAdminDeInstitucionActiva || rolEnCurso === "encargado";

  function tienePermisoServicio(servicioId) {
    if (!cursoActivo) return false;
    if (servicioId === "administrar") return puedeAdministrarCurso;
    if (cursoActivo.serviciosActivos?.[servicioId] === false) return false;
    if (esAdminDeInstitucionActiva || rolEnCurso === "encargado") return true;
    if (!rolEnCurso) return false;
    return Boolean(permisosEnCurso?.[servicioId]);
  }

  function puedeGestionarEnServicio(servicioId) {
    if (esAdminDeInstitucionActiva || rolEnCurso === "encargado") return true;
    if (rolEnCurso === "participante" || rolEnCurso === "ayudante") {
      return Boolean(permisosEnCurso?.[servicioId]);
    }
    return false;
  }

  const serviciosDisponiblesCurso = TODOS_LOS_SERVICIOS.filter((srv) =>
    tienePermisoServicio(srv.id)
  );

  function handleCrearCurso(e) {
    e.preventDefault();
    if (!codigoCurso.trim() || !nombreCurso.trim()) return;
    crearCurso({
      codigo: codigoCurso,
      nombre: nombreCurso,
      horario: horarioCurso,
      sala: salaCurso,
    });
    setCodigoCurso("");
    setNombreCurso("");
    setHorarioCurso("");
    setSalaCurso("");
  }

  function handleRegistrarPersona(e) {
    e.preventDefault();
    if (!nombrePersona.trim() || !emailPersona.trim()) return;
    registrarPersona({
      nombre: nombrePersona,
      rut: rutPersona,
      email: emailPersona,
      password: passwordPersona,
      debeCrearPassword: !passwordPersona.trim(),
    });
    setNombrePersona("");
    setRutPersona("");
    setEmailPersona("");
    setPasswordPersona("");
  }

  function handleAsignarEnCurso(e) {
    e.preventDefault();
    if (!cursoActivo || !personaSeleccionadaId || !rolSeleccionado) return;
    asignarRolEnCurso(cursoActivo.id, personaSeleccionadaId, rolSeleccionado);
    setPersonaSeleccionadaId("");
  }

  const equipoCurso = Array.isArray(cursoActivo?.equipoCurso) ? cursoActivo.equipoCurso : [];

  function renderContenidoServicio() {
    if (!cursoActivo) return null;

    if (servicioActivo === "administrar" && puedeAdministrarCurso) {
      return (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Servicios habilitados en el curso
              </h2>
              <p className="text-xs text-slate-500">
                Activa o desactiva servicios de este curso.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
              {TODOS_LOS_SERVICIOS.map((srv) => {
                const activo = Boolean(cursoActivo.serviciosActivos?.[srv.id]);
                return (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => toggleServicioCurso(cursoActivo.id, srv.id)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium border text-left cursor-pointer ${
                      activo
                        ? "bg-sky-50 border-sky-200 text-sky-900"
                        : "bg-slate-50 border-slate-200 text-slate-400"
                    }`}
                  >
                    {srv.label}: {activo ? "ON" : "OFF"}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Permisos de participantes y ayudantes
              </h2>
              <p className="text-xs text-slate-500">
                El encargado define qué servicios puede operar cada participante o ayudante en este curso.
              </p>
            </div>

            {equipoCurso.filter(
              (m) => m.rolCurso === "participante" || m.rolCurso === "ayudante"
            ).length === 0 ? (
              <p className="text-xs text-slate-500">
                No hay participantes ni ayudantes asignados en este curso todavía.
              </p>
            ) : (
              <div className="space-y-4">
                {equipoCurso
                  .filter((m) => m.rolCurso === "participante" || m.rolCurso === "ayudante")
                  .map((miembro) => {
                    const persona = personasLista.find((p) => p.id === miembro.personaId);
                    return (
                      <div
                        key={miembro.personaId}
                        className="border border-slate-200 rounded-xl p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-semibold text-slate-900">
                            {persona?.nombre || miembro.personaId}
                          </p>
                          <span className="text-xs font-medium bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-md">
                            {miembro.rolCurso}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {TODOS_LOS_SERVICIOS.map((srv) => {
                            const habilitado = Boolean(miembro.permisos?.[srv.id]);
                            return (
                              <button
                                key={srv.id}
                                type="button"
                                onClick={() =>
                                  togglePermisoIntegrante(
                                    cursoActivo.id,
                                    miembro.personaId,
                                    srv.id
                                  )
                                }
                                className={`px-2.5 py-1 rounded-md text-xs border cursor-pointer ${
                                  habilitado
                                    ? "bg-emerald-50 border-emerald-200 text-emerald-800 font-medium"
                                    : "bg-white border-slate-200 text-slate-400"
                                }`}
                              >
                                {srv.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </div>
      );
    }

    if (servicioActivo === "integrantes") {
      return (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Integrantes del curso ({equipoCurso.length})
            </h2>
            <p className="text-xs text-slate-500">
              Admins delegados asignan encargados y estudiantes; encargados pueden agregar participantes y ayudantes.
            </p>
          </div>

          {(tieneAccesoTotalInstitucion || rolEnCurso === "encargado") && (
            <form onSubmit={handleAsignarEnCurso} className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <select
                value={personaSeleccionadaId}
                onChange={(e) => setPersonaSeleccionadaId(e.target.value)}
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
              >
                <option value="">Selecciona una persona...</option>
                {personasLista.map((per) => (
                  <option key={per.id} value={per.id}>
                    {per.nombre} ({per.rut || per.email})
                  </option>
                ))}
              </select>

              <select
                value={rolSeleccionado}
                onChange={(e) => setRolSeleccionado(e.target.value)}
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
              >
                {ROLES_CURSO.filter((r) => {
                  if (tieneAccesoTotalInstitucion) return true;
                  return r === "participante" || r === "ayudante";
                }).map((rol) => (
                  <option key={rol} value={rol}>
                    {rol}
                  </option>
                ))}
              </select>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium px-4 py-2 rounded-lg cursor-pointer"
              >
                <UserPlus size={16} />
                Asignar al curso
              </button>
            </form>
          )}

          {equipoCurso.length === 0 ? (
            <p className="text-xs text-slate-500">Aún no hay integrantes en este curso.</p>
          ) : (
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
              {equipoCurso.map((miembro) => {
                const persona = personasLista.find((p) => p.id === miembro.personaId);
                return (
                  <div
                    key={miembro.personaId}
                    className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm bg-white"
                  >
                    <div>
                      <p className="font-medium text-slate-900">
                        {persona?.nombre || miembro.personaId}
                      </p>
                      <p className="text-xs text-slate-500">
                        {persona?.rut || "Sin RUT"} · {persona?.email || ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {tieneAccesoTotalInstitucion || rolEnCurso === "encargado" ? (
                        <>
                          <select
                            value={miembro.rolCurso}
                            onChange={(e) =>
                              asignarRolEnCurso(
                                cursoActivo.id,
                                miembro.personaId,
                                e.target.value
                              )
                            }
                            className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-medium bg-white"
                          >
                            {ROLES_CURSO.map((rol) => (
                              <option key={rol} value={rol}>
                                {rol}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() =>
                              quitarIntegranteCurso(cursoActivo.id, miembro.personaId)
                            }
                            title="Quitar del curso"
                            className="text-slate-400 hover:text-rose-600 p-1.5 rounded-md cursor-pointer"
                          >
                            <Trash2 size={15} />
                          </button>
                        </>
                      ) : (
                        <span className="text-xs font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md">
                          {miembro.rolCurso}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    if (!tienePermisoServicio(servicioActivo)) {
      return (
        <div className="bg-white border border-slate-200 rounded-xl p-6 text-xs text-slate-500">
          Este servicio no está disponible para tu rol o permisos actuales en el curso.
        </div>
      );
    }

    switch (servicioActivo) {
      case "historial":
        return <HistorialCursoPage />;
      case "novedades":
        return <NovedadesCursoPage />;
      case "material":
        return <MaterialCursoPage />;
      case "enlaces":
        return <EnlacesCursoPage />;
      case "clase":
        return <ClaseVirtualPanel puedeGestionar={puedeGestionarEnServicio("clase")} />;
      case "foro":
        return <ForoCursoPage />;
      case "correo":
        return <CorreoCursoPage />;
      case "asistencia":
        return <AsistenciaCursoPage />;
      case "tareas":
        return <TareasCursoPage />;
      case "tests":
        return <TestsCursoPage />;
      case "votaciones":
        return <VotacionesCursoPage />;
      case "notas":
        return <NotasCursoPage />;
      case "acta":
        return <ActaCursoPage />;
      default:
        return <HistorialCursoPage />;
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={irAInicio}
              className="text-left hover:opacity-90 cursor-pointer"
            >
              <KatedraLogo size={32} subtitle={institucionActiva?.sigla || null} />
            </button>

            {institucionActiva && (
              <span className="text-xs font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md">
                {institucionActiva.sigla} · {institucionActiva.nombre}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              value={modoGlobal}
              onChange={(e) => {
                setModoGlobal(e.target.value);
                setCursoSeleccionadoId(null);
                setVistaActual("inicio");
              }}
              className="border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white font-medium"
            >
              <option value="superadmin">Modo: Super Admin</option>
              <option value="admin">Modo: Admin Delegado</option>
              <option value="persona">Modo: Persona (Rol por curso)</option>
            </select>

            <select
              value={institucionActiva?.id || ""}
              onChange={(e) => {
                const inst = instituciones.find((i) => i.id === e.target.value);
                if (inst) {
                  setInstitucionActiva(inst);
                  setVistaActual("inicio");
                }
              }}
              className="border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white"
            >
              {instituciones.map((inst) => (
                <option key={inst.id} value={inst.id}>
                  {inst.nombre}
                </option>
              ))}
            </select>

            {modoGlobal === "persona" && (
              <select
                value={personaActiva?.id || ""}
                onChange={(e) => {
                  setPersonaActivaId(e.target.value);
                  setCursoSeleccionadoId(null);
                  setVistaActual("inicio");
                }}
                className="border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white"
              >
                {personasLista.map((per) => (
                  <option key={per.id} value={per.id}>
                    {per.nombre}
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={() => setEnLogin(true)}
              className="inline-flex items-center gap-1.5 border border-slate-300 hover:bg-slate-100 text-slate-700 font-medium px-2.5 py-1.5 rounded-lg cursor-pointer"
              title="Ir a inicio de sesión"
            >
              <LogOut size={13} />
              <span>Login</span>
            </button>
          </div>
        </div>

        <nav className="max-w-6xl mx-auto px-4 pb-2.5 flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={irAInicio}
            className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer ${
              vistaActual === "inicio" && !cursoActivo
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Inicio
          </button>

          {tieneAccesoTotalInstitucion && (
            <>
              <button
                type="button"
                onClick={() => {
                  setCursoSeleccionadoId(null);
                  setVistaActual("cursos");
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium cursor-pointer ${
                  vistaActual === "cursos"
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <BookOpen size={14} />
                Cursos y Secciones
              </button>

              <button
                type="button"
                onClick={() => {
                  setCursoSeleccionadoId(null);
                  setVistaActual("personas");
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium cursor-pointer ${
                  vistaActual === "personas"
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Users size={14} />
                Personas
              </button>
            </>
          )}

          {esSuperAdmin && (
            <button
              type="button"
              onClick={() => {
                setCursoSeleccionadoId(null);
                setVistaActual("instituciones");
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium cursor-pointer ${
                vistaActual === "instituciones"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Building2 size={14} />
              Instituciones
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setCursoSeleccionadoId(null);
              setVistaActual("perfil");
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium cursor-pointer ${
              vistaActual === "perfil"
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {personaActiva?.fotoUrl ? (
              <img
                src={personaActiva.fotoUrl}
                alt={personaActiva.nombre}
                className="w-4 h-4 rounded-full object-cover"
              />
            ) : (
              <UserCircle size={14} />
            )}
            <span>Perfil</span>
          </button>
        </nav>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {cursoActivo ? (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <button
                  type="button"
                  onClick={irAInicio}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 hover:underline mb-1 cursor-pointer"
                >
                  <ArrowLeft size={14} />
                  Volver al inicio
                </button>
                <h1 className="text-lg font-bold text-slate-900">
                  {cursoActivo.codigo} · {cursoActivo.nombre} ({cursoActivo.seccion})
                </h1>
                <p className="text-xs text-slate-500">
                  {cursoActivo.horario} · {cursoActivo.sala}
                </p>
              </div>

              <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-sky-50 text-sky-800 border border-sky-200 px-3 py-1.5 rounded-lg">
                <Shield size={14} />
                Rol en curso: {rolEnCurso || "sin rol asignado"}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {serviciosDisponiblesCurso.map((srv) => (
                <button
                  key={srv.id}
                  type="button"
                  onClick={() => setServicioActivo(srv.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                    servicioActivo === srv.id
                      ? "bg-slate-900 text-white"
                      : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {srv.label}
                </button>
              ))}

              {puedeAdministrarCurso && (
                <button
                  type="button"
                  onClick={() => setServicioActivo("administrar")}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                    servicioActivo === "administrar"
                      ? "bg-slate-900 text-white"
                      : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <Settings size={14} />
                  Administrar curso
                </button>
              )}
            </div>

            {renderContenidoServicio()}
          </div>
        ) : vistaActual === "perfil" ? (
          <PerfilPage onVolverInicio={irAInicio} />
        ) : vistaActual === "cursos" && tieneAccesoTotalInstitucion ? (
          <div className="space-y-6">
            <form
              onSubmit={handleCrearCurso}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h1 className="text-base font-bold text-slate-900">
                  Crear curso en {institucionActiva?.nombre}
                </h1>
                <span className="text-xs font-medium bg-sky-50 text-sky-700 border border-sky-200 px-2.5 py-1 rounded-md">
                  Sección automática: Sección {proximaSeccion}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Código (Ej: BIO-101)"
                  value={codigoCurso}
                  onChange={(e) => setCodigoCurso(e.target.value)}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-sm uppercase"
                />
                <input
                  type="text"
                  required
                  placeholder="Nombre del curso"
                  value={nombreCurso}
                  onChange={(e) => setNombreCurso(e.target.value)}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Horario"
                  value={horarioCurso}
                  onChange={(e) => setHorarioCurso(e.target.value)}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Sala"
                  value={salaCurso}
                  onChange={(e) => setSalaCurso(e.target.value)}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium px-4 py-2 rounded-lg cursor-pointer"
                >
                  <Plus size={16} />
                  Crear curso
                </button>
              </div>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {cursosLista.map((curso) => (
                <div
                  key={curso.id}
                  onClick={() => abrirCurso(curso.id)}
                  className="bg-white border border-slate-200 hover:border-sky-400 rounded-xl p-5 space-y-3 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold bg-slate-900 text-white px-2.5 py-0.5 rounded-md">
                        {curso.codigo}
                      </span>
                      <span className="text-xs text-slate-500">{curso.seccion}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        eliminarCurso(curso.id);
                      }}
                      className="text-slate-400 hover:text-rose-600 p-1 rounded-md cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <h2 className="text-base font-semibold text-slate-900">{curso.nombre}</h2>
                  <p className="text-xs text-slate-500">
                    {curso.horario} · {curso.sala} · {(curso.equipoCurso || []).length} integrantes
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : vistaActual === "personas" && tieneAccesoTotalInstitucion ? (
          <div className="space-y-6">
            <form
              onSubmit={handleRegistrarPersona}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <div>
                <h1 className="text-base font-bold text-slate-900">
                  Registrar persona en {institucionActiva?.nombre}
                </h1>
                <p className="text-xs text-slate-500">
                  Las personas no tienen rol fijo institucional; su rol se asigna dentro de cada curso.
                  Si dejas la contraseña en blanco, se le pedirá crearla al entrar.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Nombre completo"
                  value={nombrePersona}
                  onChange={(e) => setNombrePersona(e.target.value)}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="RUT"
                  value={rutPersona}
                  onChange={(e) => setRutPersona(e.target.value)}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
                <input
                  type="email"
                  required
                  placeholder="Correo electrónico"
                  value={emailPersona}
                  onChange={(e) => setEmailPersona(e.target.value)}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
                <input
                  type="password"
                  placeholder="Contraseña inicial (opcional)"
                  value={passwordPersona}
                  onChange={(e) => setPasswordPersona(e.target.value)}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium px-4 py-2 rounded-lg cursor-pointer"
                >
                  <UserPlus size={16} />
                  Registrar persona
                </button>
              </div>
            </form>

            <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
              {personasLista.map((per) => (
                <div key={per.id} className="px-4 py-3 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium text-slate-900">{per.nombre}</p>
                    <p className="text-xs text-slate-500">
                      {per.rut || "Sin RUT"} · {per.email}
                    </p>
                  </div>
                  <span className="text-[11px] font-medium text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full">
                    {per.password ? "Clave lista" : "Crea clave al entrar"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : vistaActual === "instituciones" && esSuperAdmin ? (
          <InstitucionesAdminPage
            onSeleccionarInstitucion={() => {
              setVistaActual("inicio");
            }}
          />
        ) : (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h1 className="text-xl font-bold text-slate-900">Inicio</h1>
              <p className="text-xs text-slate-500 mt-1">
                {esSuperAdmin
                  ? "Vista general de inicio (Super Admin). Tienes acceso total en la plataforma e institución activa."
                  : esAdminDelegado
                  ? "Vista general de inicio (Admin Delegado). Tienes acceso total en la institución activa y sus cursos."
                  : `Hola ${personaActiva?.nombre || "usuario"}. Estos son tus cursos asignados en ${
                      institucionActiva?.nombre || "la institución"
                    } y tu rol en cada uno.`}
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-slate-800">
                Cursos disponibles ({cursosVisiblesEnInicio.length})
              </h2>

              {cursosVisiblesEnInicio.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-xs text-slate-500">
                  No hay cursos asignados para mostrar en esta vista.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {cursosVisiblesEnInicio.map((curso) => {
                    const membresia = (curso.equipoCurso || []).find(
                      (m) => m.personaId === personaActiva?.id
                    );
                    const rolMostrado = esAdminDeInstitucionActiva
                      ? "acceso total (admin)"
                      : membresia?.rolCurso || "sin rol";

                    return (
                      <div
                        key={curso.id}
                        onClick={() => abrirCurso(curso.id)}
                        className="bg-white border border-slate-200 hover:border-sky-400 rounded-xl p-5 space-y-3 cursor-pointer transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold bg-slate-900 text-white px-2.5 py-0.5 rounded-md">
                            {curso.codigo}
                          </span>
                          <span className="text-xs font-medium text-sky-700 bg-sky-50 px-2.5 py-0.5 rounded-md">
                            {rolMostrado}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-base font-semibold text-slate-900">{curso.nombre}</h3>
                          <p className="text-xs text-slate-500">{curso.seccion}</p>
                        </div>

                        <p className="text-xs text-slate-600 border-t border-slate-100 pt-2.5">
                          {curso.horario} · {curso.sala}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <PlataformaContent />
    </AuthProvider>
  );
}