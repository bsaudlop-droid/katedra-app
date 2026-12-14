import { useState } from "react";
import {
  ScrollText,
  Lock,
  Unlock,
  CheckCircle2,
  FolderKanban,
  KeyRound,
  ShieldAlert,
  Send,
  RotateCcw,
  Info,
  Clock,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

function normalizarNotaEscala7(valor) {
  if (valor === "" || valor === null || valor === undefined) return null;
  const num = Number(valor);
  if (Number.isNaN(num)) return null;
  return Number(Math.min(7.0, Math.max(1.0, num)).toFixed(1));
}

function calcularSituacionPorNota(nota) {
  if (nota === null || nota === undefined || Number.isNaN(Number(nota))) {
    return "Pendiente";
  }
  return Number(nota) >= 4.0 ? "Aprobado" : "Reprobado";
}

export default function ActaCursoPage() {
  const {
    modoGlobal,
    rolEnCurso,
    personaActiva,
    personasDeInstitucion,
    cursoActivo,
    notasCurso,
    actaCurso,
    cerrarActaCurso,
    reabrirActaCurso,
    toggleEnvioIndividualActa,
  } = useAuth();

  const [avisoParcialesAlumno, setAvisoParcialesAlumno] = useState(null);
  const [modalAccion, setModalAccion] = useState(null);
  const [confirmadoCheck, setConfirmadoCheck] = useState(false);
  const [passwordIngresada, setPasswordIngresada] = useState("");
  const [errorValidacion, setErrorValidacion] = useState("");
  const [mensajeEstado, setMensajeEstado] = useState("");

  if (!cursoActivo) return null;

  const esEstudianteCurso = modoGlobal === "persona" && rolEnCurso === "estudiante";
  const esEncargadoCurso = modoGlobal === "persona" && rolEnCurso === "encargado";
  const notaFinalObj = notasCurso.find((n) => n.esNotaFinal);

  const estudiantesDelCurso = cursoActivo.equipoCurso
    .filter((m) => m.rolCurso === "estudiante")
    .map((m) => ({
      ...m,
      persona: personasDeInstitucion.find((p) => p.id === m.personaId),
    }))
    .filter((item) => Boolean(item.persona));

  const actaGlobalCerrada = actaCurso?.estado === "cerrada";
  const listaEnviadosIndividuales = Array.isArray(actaCurso?.enviadosIndividuales)
    ? actaCurso.enviadosIndividuales
    : [];

  const filasActuales = estudiantesDelCurso.map((est) => {
    const registroPrevio = actaCurso?.registros?.find((r) => r.personaId === est.personaId);
    const rawNotaFinal = notaFinalObj?.calificaciones?.[est.personaId];
    const notaDesdeFinal = normalizarNotaEscala7(rawNotaFinal);

    const notaFinal =
      notaDesdeFinal !== null
        ? notaDesdeFinal
        : registroPrevio?.notaFinal !== undefined && registroPrevio?.notaFinal !== null
        ? normalizarNotaEscala7(registroPrevio.notaFinal)
        : null;

    const enviadoIndividual = !actaGlobalCerrada && listaEnviadosIndividuales.includes(est.personaId);
    const actaEnviadaAlumno = actaGlobalCerrada || enviadoIndividual;
    const situacion = calcularSituacionPorNota(notaFinal);

    return {
      personaId: est.personaId,
      nombre: est.persona.nombre,
      rut: est.persona.rut,
      notaFinal,
      situacion,
      enviadoIndividual,
      actaEnviadaAlumno,
    };
  });

  if (esEstudianteCurso) {
    const miFila = filasActuales.find((f) => f.personaId === personaActiva?.id);

    return (
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ScrollText size={20} className="text-sky-700" />
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Mi Acta · {cursoActivo.codigo} ({cursoActivo.seccion})
              </h2>
              <p className="text-xs text-slate-500">
                Revisa aquí tu situación final registrada en el acta del curso.
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
              miFila?.actaEnviadaAlumno
                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                : "bg-amber-50 text-amber-800 border border-amber-200"
            }`}
          >
            {miFila?.actaEnviadaAlumno ? <CheckCircle2 size={12} /> : <Clock size={12} />}
            {miFila?.actaEnviadaAlumno ? "Enviada" : "Pendiente de envío"}
          </span>
        </div>

        {!miFila ? (
          <p className="text-xs text-slate-500">
            No tienes registro en el acta de este curso todavía.
          </p>
        ) : !miFila.actaEnviadaAlumno ? (
          <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-4 flex items-center gap-3 text-sm text-amber-950">
            <Clock size={18} className="text-amber-700 shrink-0" />
            <div>
              <p className="font-semibold">Tu acta aún no ha sido enviada.</p>
              <p className="text-xs text-amber-800 mt-0.5">
                Cuando el profesor encargado envíe el acta del curso o tu acta individual, podrás ver
                aquí tu nota final y situación.
              </p>
            </div>
          </div>
        ) : (
          <div className="border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 text-sm bg-slate-50/40">
            <div>
              <p className="font-semibold text-slate-900">{miFila.nombre}</p>
              <p className="text-xs text-slate-500">{miFila.rut || "Sin RUT"}</p>
            </div>

            <div className="text-right space-y-0.5">
              <p className="text-xs text-slate-500">Nota final</p>
              <p className="text-base font-bold text-slate-900">
                {miFila.notaFinal !== null && miFila.notaFinal !== undefined
                  ? Number(miFila.notaFinal).toFixed(1)
                  : "Pendiente"}
              </p>
              <span
                className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                  miFila.situacion === "Aprobado"
                    ? "bg-emerald-50 text-emerald-700"
                    : miFila.situacion === "Reprobado"
                    ? "bg-rose-50 text-rose-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {miFila.situacion}
              </span>
            </div>
          </div>
        )}
      </div>
    );
  }

  function abrirModal(tipo, personaId = null) {
    if (!esEncargadoCurso) return;
    setAvisoParcialesAlumno(null);
    setModalAccion({ tipo, personaId });
    setConfirmadoCheck(false);
    setPasswordIngresada("");
    setErrorValidacion("");
    setMensajeEstado("");
  }

  function cerrarModal() {
    setModalAccion(null);
    setConfirmadoCheck(false);
    setPasswordIngresada("");
    setErrorValidacion("");
  }

  function ejecutarAccionConfirmada() {
    if (!esEncargadoCurso || !modalAccion) return;

    if (!confirmadoCheck) {
      setErrorValidacion("Debes marcar la casilla de confirmación antes de continuar.");
      return;
    }

    if (!passwordIngresada.trim()) {
      setErrorValidacion("Ingresa la contraseña de tu cuenta de Katedra.");
      return;
    }

    if (modalAccion.tipo === "cerrar_todo") {
      const registrosParaGuardar = filasActuales.map((f) => ({
        personaId: f.personaId,
        nombre: f.nombre,
        rut: f.rut,
        notaFinal: f.notaFinal,
        situacion: f.situacion,
      }));
      if (typeof cerrarActaCurso === "function") {
        cerrarActaCurso(registrosParaGuardar);
      }
      setAvisoParcialesAlumno(null);
      setMensajeEstado("Acta enviada y cerrada para todo el curso con la Nota final.");
    } else if (modalAccion.tipo === "reabrir_todo") {
      if (typeof reabrirActaCurso === "function") {
        reabrirActaCurso();
      }
      setMensajeEstado("Se retiró el envío general del acta. El acta vuelve a borrador.");
    } else if (modalAccion.tipo === "enviar_alumno" && modalAccion.personaId) {
      const alumno = filasActuales.find((f) => f.personaId === modalAccion.personaId);
      if (typeof toggleEnvioIndividualActa === "function") {
        toggleEnvioIndividualActa(modalAccion.personaId, true);
      }
      if (avisoParcialesAlumno === modalAccion.personaId) {
        setAvisoParcialesAlumno(null);
      }
      setMensajeEstado(`Acta individual enviada para ${alumno?.nombre || "el estudiante"}.`);
    } else if (modalAccion.tipo === "reabrir_alumno" && modalAccion.personaId) {
      const alumno = filasActuales.find((f) => f.personaId === modalAccion.personaId);
      if (typeof toggleEnvioIndividualActa === "function") {
        toggleEnvioIndividualActa(modalAccion.personaId, false);
      }
      setMensajeEstado(
        `Se retiró el envío del acta de ${alumno?.nombre || "el estudiante"}. Vuelve a borrador.`
      );
    }

    cerrarModal();
  }

  function handleConfirmarModal(e) {
    e.preventDefault();
    ejecutarAccionConfirmada();
  }

  const alumnoModal = modalAccion?.personaId
    ? filasActuales.find((f) => f.personaId === modalAccion.personaId)
    : null;

  function getDescripcionModal() {
    if (!modalAccion) return "";
    if (modalAccion.tipo === "cerrar_todo") {
      return "Confirmo que revisé la Nota final de todos los estudiantes y deseo enviar el acta completa del curso.";
    }
    if (modalAccion.tipo === "reabrir_todo") {
      return "Confirmo que deseo retirar el envío general del acta.";
    }
    if (modalAccion.tipo === "enviar_alumno") {
      return `Confirmo que revisé la Nota final (${
        alumnoModal?.notaFinal !== null && alumnoModal?.notaFinal !== undefined
          ? Number(alumnoModal.notaFinal).toFixed(1)
          : "Pendiente"
      }) de ${alumnoModal?.nombre || "este estudiante"} y deseo enviar su acta individual.`;
    }
    return `Confirmo que deseo retirar el envío del acta de ${
      alumnoModal?.nombre || "este estudiante"
    }.`;
  }

  function getTituloModal() {
    if (!modalAccion) return "";
    if (modalAccion.tipo === "cerrar_todo") return "Confirmar envío de acta de todo el curso";
    if (modalAccion.tipo === "reabrir_todo") return "Confirmar retiro de envío general del acta";
    if (modalAccion.tipo === "enviar_alumno") {
      return `Confirmar envío de acta — ${alumnoModal?.nombre || "Estudiante"}`;
    }
    return `Confirmar retiro de envío — ${alumnoModal?.nombre || "Estudiante"}`;
  }

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ScrollText size={20} className="text-sky-700" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">
                  Acta del curso — {cursoActivo.codigo} ({cursoActivo.seccion})
                </h2>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    actaGlobalCerrada
                      ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                      : "bg-amber-50 text-amber-800 border border-amber-200"
                  }`}
                >
                  {actaGlobalCerrada ? (
                    <CheckCircle2 size={12} />
                  ) : (
                    <FolderKanban size={12} />
                  )}
                  {actaGlobalCerrada ? "Acta enviada / cerrada" : "Borrador (Nota final)"}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Muestra únicamente la <strong>Nota final</strong>. Para modificarla, se deben editar
                las <strong>notas parciales</strong> del estudiante. Solo el profesor encargado del
                curso.
              </p>
            </div>
          </div>

          {esEncargadoCurso && (
            <div className="flex items-center gap-2">
              {!actaGlobalCerrada ? (
                <button
                  type="button"
                  onClick={() => abrirModal("cerrar_todo")}
                  className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer"
                >
                  <Lock size={13} />
                  Enviar acta de todo el curso
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => abrirModal("reabrir_todo")}
                  className="inline-flex items-center gap-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer"
                >
                  <Unlock size={13} />
                  Quitar envío general / reabrir
                </button>
              )}
            </div>
          )}
        </div>

        {!esEncargadoCurso && (
          <div className="bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs text-slate-600 flex items-center gap-2">
            <ShieldAlert size={15} className="text-slate-500 shrink-0" />
            <span>
              Solo el <strong>profesor encargado</strong> del curso puede enviar o reabrir el acta.
            </span>
          </div>
        )}

        {actaGlobalCerrada && (
          <div className="bg-emerald-50/80 border border-emerald-200 rounded-lg px-3.5 py-2.5 text-xs text-emerald-900">
            Acta general enviada por <strong>{actaCurso?.cerradaPor || personaActiva?.nombre}</strong>
            {actaCurso?.fechaCierre ? ` (${actaCurso.fechaCierre})` : ""}.
          </div>
        )}

        {mensajeEstado && (
          <div className="bg-sky-50 border border-sky-200 rounded-lg px-3.5 py-2.5 text-xs text-sky-900">
            {mensajeEstado}
          </div>
        )}

        {avisoParcialesAlumno && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg px-3.5 py-2.5 text-xs text-amber-950 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Info size={15} className="text-amber-700 shrink-0" />
              <span>
                La <strong>Nota final</strong> no se edita directamente en el acta: debes{" "}
                <strong>editar sus notas parciales</strong> para que se actualice.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setAvisoParcialesAlumno(null)}
              className="text-[11px] font-semibold text-amber-900 underline cursor-pointer shrink-0"
            >
              Entendido
            </button>
          </div>
        )}

        {modalAccion && esEncargadoCurso && (
          <form
            onSubmit={handleConfirmarModal}
            className="relative z-10 bg-slate-50 border border-slate-300 rounded-xl p-4 space-y-3"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <KeyRound size={15} className="text-sky-700" />
              <span>{getTituloModal()}</span>
            </div>

            <label className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={confirmadoCheck}
                onChange={(e) => {
                  setConfirmadoCheck(e.target.checked);
                  setErrorValidacion("");
                }}
                className="mt-0.5"
              />
              <span>{getDescripcionModal()}</span>
            </label>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Contraseña de tu cuenta Katedra ({personaActiva?.email || personaActiva?.nombre})
              </label>
              <input
                type="password"
                value={passwordIngresada}
                onChange={(e) => {
                  setPasswordIngresada(e.target.value);
                  setErrorValidacion("");
                }}
                placeholder="Ingresa tu contraseña"
                className="w-full max-w-sm border border-slate-300 rounded-lg px-3 py-1.5 text-sm bg-white"
              />
            </div>

            {errorValidacion && (
              <p className="text-xs font-medium text-rose-700">{errorValidacion}</p>
            )}

            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                onClick={ejecutarAccionConfirmada}
                className="bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer"
              >
                Confirmar y continuar
              </button>
              <button
                type="button"
                onClick={cerrarModal}
                className="bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-semibold px-3.5 py-2 rounded-lg cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                <th className="py-2.5 px-3.5">Estudiante</th>
                <th className="py-2.5 px-3.5">RUT</th>
                <th className="py-2.5 px-3.5">Nota final</th>
                <th className="py-2.5 px-3.5">Situación</th>
                <th className="py-2.5 px-3.5">Estado acta</th>
                {esEncargadoCurso && (
                  <th className="py-2.5 px-3.5 text-right">Acciones individuales</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filasActuales.map((fila) => {
                const muestraAvisoFila = avisoParcialesAlumno === fila.personaId;

                return (
                  <tr key={fila.personaId} className="bg-white">
                    <td className="py-2.5 px-3.5 font-semibold text-slate-900">{fila.nombre}</td>
                    <td className="py-2.5 px-3.5 text-slate-500">{fila.rut || "—"}</td>
                    <td className="py-2.5 px-3.5 font-bold text-slate-900">
                      <div>
                        <span>
                          {fila.notaFinal !== null && fila.notaFinal !== undefined
                            ? Number(fila.notaFinal).toFixed(1)
                            : "Pendiente"}
                        </span>
                        {muestraAvisoFila && (
                          <p className="text-[11px] font-medium text-amber-800 mt-0.5">
                            Debes editar sus notas parciales.
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="py-2.5 px-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          fila.situacion === "Aprobado"
                            ? "bg-emerald-50 text-emerald-700"
                            : fila.situacion === "Reprobado"
                            ? "bg-rose-50 text-rose-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {fila.situacion}
                      </span>
                    </td>
                    <td className="py-2.5 px-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          fila.actaEnviadaAlumno
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-amber-50 text-amber-800 border border-amber-200"
                        }`}
                      >
                        {fila.actaEnviadaAlumno ? "Enviada" : "Borrador"}
                      </span>
                    </td>
                    {esEncargadoCurso && (
                      <td className="py-2.5 px-3.5 text-right">
                        {!fila.actaEnviadaAlumno ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setAvisoParcialesAlumno((prev) =>
                                  prev === fila.personaId ? null : fila.personaId
                                )
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold cursor-pointer"
                            >
                              <Info size={11} />
                              Editar parciales
                            </button>
                            <button
                              type="button"
                              onClick={() => abrirModal("enviar_alumno", fila.personaId)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-sky-600 hover:bg-sky-700 text-white font-semibold cursor-pointer"
                            >
                              <Send size={11} />
                              Enviar acta
                            </button>
                          </div>
                        ) : fila.enviadoIndividual && !actaGlobalCerrada ? (
                          <button
                            type="button"
                            onClick={() => abrirModal("reabrir_alumno", fila.personaId)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 font-semibold cursor-pointer"
                          >
                            <RotateCcw size={11} />
                            Quitar envío
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400">Cerrada en acta general</span>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}