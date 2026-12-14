import { useEffect, useState } from "react";
import { FileCheck2, Printer } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import KatedraLogo from "../../components/ui/KatedraLogo";

export default function CertificadosAdminPage() {
  const { institucionActiva, miembrosDeInstitucion, cursosDeInstitucion } = useAuth();

  const miembrosLista = Array.isArray(miembrosDeInstitucion) ? miembrosDeInstitucion : [];
  const cursosLista = Array.isArray(cursosDeInstitucion) ? cursosDeInstitucion : [];

  function esEstudianteSituacional(persona) {
    if (!persona?.id) return false;
    if (persona.tipo === "estudiante") return true;
    return cursosLista.some((c) => {
      const enEquipo = Array.isArray(c?.equipoCurso)
        ? c.equipoCurso.some((m) => m?.personaId === persona.id && m?.rolCurso === "estudiante")
        : false;
      const enAlumnos = Array.isArray(c?.alumnosIds) ? c.alumnosIds.includes(persona.id) : false;
      return enEquipo || enAlumnos;
    });
  }

  const estudiantes = miembrosLista.filter((m) => esEstudianteSituacional(m));

  const [alumnoId, setAlumnoId] = useState(estudiantes[0]?.id || "");
  const [motivo, setMotivo] = useState("Trámites académicos y acreditación de matrícula");

  useEffect(() => {
    if (!alumnoId && estudiantes[0]?.id) {
      setAlumnoId(estudiantes[0].id);
    } else if (alumnoId && !estudiantes.some((e) => e.id === alumnoId)) {
      setAlumnoId(estudiantes[0]?.id || "");
    }
  }, [estudiantes, alumnoId]);

  const alumnoSeleccionado =
    estudiantes.find((e) => e.id === alumnoId) || estudiantes[0] || null;

  const cursosDelAlumno = alumnoSeleccionado
    ? cursosLista.filter((c) => {
        const enAlumnos = Array.isArray(c?.alumnosIds)
          ? c.alumnosIds.includes(alumnoSeleccionado.id)
          : false;
        const enEquipo = Array.isArray(c?.equipoCurso)
          ? c.equipoCurso.some(
              (m) => m?.personaId === alumnoSeleccionado.id && m?.rolCurso === "estudiante"
            )
          : false;
        return enAlumnos || enEquipo;
      })
    : [];

  const folio = `KAT-${institucionActiva?.sigla || "INST"}-2026-${
    alumnoSeleccionado ? String(alumnoSeleccionado.id).slice(-4).toUpperCase() : "0000"
  }`;

  const fechaHoy = new Date().toLocaleDateString("es-CL", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="print-container space-y-6">
      {/* Barra superior de control (no sale al imprimir) */}
      <div className="no-print bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Seleccionar estudiante
          </label>
          <select
            value={alumnoSeleccionado?.id || ""}
            onChange={(e) => setAlumnoId(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-sky-500"
          >
            {estudiantes.length === 0 ? (
              <option value="">Sin alumnos matriculados</option>
            ) : (
              estudiantes.map((est) => (
                <option key={est.id} value={est.id}>
                  {est.nombre} ({est.rut || est.email})
                </option>
              ))
            )}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Motivo del certificado
          </label>
          <input
            type="text"
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
          />
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          disabled={!alumnoSeleccionado}
          className="inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-sm font-medium px-4 py-2 rounded-lg cursor-pointer"
        >
          <Printer size={16} />
          Imprimir / Guardar PDF
        </button>
      </div>

      {/* Hoja del Certificado (misma estructura visual en pantalla y en PDF) */}
      {!alumnoSeleccionado ? (
        <div className="no-print bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500">
          No hay estudiantes matriculados en esta institución para emitir certificados.
        </div>
      ) : (
        <div className="print-only-sheet max-w-3xl mx-auto bg-white border border-slate-200 rounded-xl p-8 md:p-10 shadow-xs space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6">
            <KatedraLogo subtitle={institucionActiva?.nombre} />
            <div className="text-right text-xs text-slate-500 space-y-0.5">
              <p className="font-mono font-semibold text-slate-800">Folio: {folio}</p>
              <p>Emitido el {fechaHoy}</p>
            </div>
          </div>

          <div className="text-center space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-700 bg-sky-50 px-3 py-1 rounded-full">
              <FileCheck2 size={14} />
              Secretaría Académica
            </div>
            <h2 className="text-xl font-bold text-slate-900 pt-2">
              Certificado de Alumno Regular
            </h2>
          </div>

          <p className="text-sm text-slate-700 leading-relaxed">
            La Dirección Académica de <strong>{institucionActiva?.nombre}</strong> certifica que{" "}
            <strong>{alumnoSeleccionado.nombre}</strong>
            {alumnoSeleccionado.rut && (
              <>
                {" "}
                (RUT <strong>{alumnoSeleccionado.rut}</strong>)
              </>
            )}{" "}
            se encuentra matriculado/a como estudiante regular durante el periodo{" "}
            <strong>{institucionActiva?.periodo || "vigente"}</strong>, a través de la plataforma
            institucional <strong>Katedra</strong>.
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Asignaturas inscritas en el periodo ({cursosDelAlumno.length})
            </p>
            {cursosDelAlumno.length === 0 ? (
              <p className="text-xs text-slate-500">
                Sin asignaturas inscritas actualmente en el sistema.
              </p>
            ) : (
              <ul className="space-y-1 text-sm text-slate-800">
                {cursosDelAlumno.map((c) => (
                  <li
                    key={c.id}
                    className="flex items-center justify-between text-xs py-1 border-b border-slate-200/60 last:border-0"
                  >
                    <span>
                      <strong>{c.codigo}</strong> — {c.nombre} ({c.seccion})
                    </span>
                    <span className="text-slate-500">Docente: {c.docenteNombre || "Por asignar"}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="pt-4 flex flex-wrap items-end justify-between gap-4 text-xs text-slate-500">
            <p>Motivo declarado: {motivo}</p>
            <div className="text-center">
              <div className="w-44 border-t border-slate-400 pt-1 text-slate-700 font-medium">
                {institucionActiva?.adminNombre || "Administración Delegada"}
              </div>
              <p className="text-[11px] text-slate-400">Coordinación / Secretaría</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}