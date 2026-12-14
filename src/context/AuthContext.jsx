import { createContext, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase";

const AuthContext = createContext();
const STORAGE_KEY = "katedra_estado_v1";

export const TODOS_LOS_SERVICIOS = [
  { id: "novedades", label: "Novedades" },
  { id: "material", label: "Material docente" },
  { id: "enlaces", label: "Enlaces" },
  { id: "clase", label: "Clase virtual" },
  { id: "foro", label: "Foro" },
  { id: "correo", label: "Correo" },
  { id: "integrantes", label: "Integrantes" },
  { id: "asistencia", label: "Asistencia" },
  { id: "tareas", label: "Tareas" },
  { id: "tests", label: "Tests" },
  { id: "votaciones", label: "Votaciones" },
  { id: "notas", label: "Notas" },
  { id: "acta", label: "Acta" },
  { id: "historial", label: "Historial" },
];

const SERVICIOS_POR_DEFECTO = TODOS_LOS_SERVICIOS.reduce((acc, s) => {
  acc[s.id] = true;
  return acc;
}, {});

export const PERMISOS_BASE_POR_ROL = {
  encargado: {
    novedades: true,
    material: true,
    enlaces: true,
    clase: true,
    foro: true,
    correo: true,
    integrantes: true,
    asistencia: true,
    tareas: true,
    tests: true,
    votaciones: true,
    notas: true,
    acta: true,
    historial: true,
  },
  participante: {
    novedades: true,
    material: true,
    enlaces: true,
    clase: true,
    foro: true,
    correo: true,
    integrantes: false,
    asistencia: true,
    tareas: true,
    tests: false,
    votaciones: false,
    notas: true,
    acta: false,
    historial: true,
  },
  ayudante: {
    novedades: true,
    material: true,
    enlaces: true,
    clase: false,
    foro: true,
    correo: true,
    integrantes: false,
    asistencia: true,
    tareas: false,
    tests: false,
    votaciones: false,
    notas: false,
    acta: false,
    historial: true,
  },
  estudiante: {
    novedades: true,
    material: true,
    enlaces: true,
    clase: true,
    foro: true,
    correo: true,
    integrantes: true,
    asistencia: true,
    tareas: true,
    tests: true,
    votaciones: true,
    notas: true,
    acta: true,
    historial: true,
  },
};

const INSTITUCIONES_INICIALES = [
  {
    id: "inst_1",
    nombre: "Instituto Preuniversitario Sur",
    sigla: "IPS",
    adminsDelegados: [
      { id: "adm_1", nombre: "Camila Rojas", email: "direccion@ipsur.cl" },
    ],
    plan: "Institucional",
    periodo: "Admisión 2026 - Semestre 2",
    politicaPrerrequisitos: "flexible",
    activa: true,
  },
  {
    id: "inst_2",
    nombre: "Colegio Técnico Los Andes",
    sigla: "CTA",
    adminsDelegados: [
      { id: "adm_2", nombre: "Rodrigo Morales", email: "coord@losandes.cl" },
    ],
    plan: "Básico",
    periodo: "Año Escolar 2026",
    politicaPrerrequisitos: "libre",
    activa: true,
  },
];

const PERSONAS_INICIALES = [
  {
    id: "per_1",
    institucionId: "inst_1",
    nombre: "Benjamín Saud",
    rut: "20.456.789-K",
    email: "bsaud@ipsur.cl",
    debeCrearPassword: true,
    fotoUrl: null,
  },
  {
    id: "per_2",
    institucionId: "inst_1",
    nombre: "Martina Fuentes",
    rut: "21.987.654-3",
    email: "mfuentes@ipsur.cl",
    debeCrearPassword: true,
    fotoUrl: null,
  },
  {
    id: "per_3",
    institucionId: "inst_1",
    nombre: "Tomás Contreras",
    rut: "21.334.912-5",
    email: "tcontreras@ipsur.cl",
    debeCrearPassword: true,
    fotoUrl: null,
  },
  {
    id: "per_4",
    institucionId: "inst_1",
    nombre: "Sofía Aranda",
    rut: "19.876.543-2",
    email: "saranda@ipsur.cl",
    debeCrearPassword: true,
    fotoUrl: null,
  },
  {
    id: "per_5",
    institucionId: "inst_2",
    nombre: "Carlos Muñoz",
    rut: "18.234.567-8",
    email: "cmunoz@losandes.cl",
    debeCrearPassword: true,
    fotoUrl: null,
  },
];

const CURSOS_INICIALES = [
  {
    id: "cur_1",
    institucionId: "inst_1",
    codigo: "BIO-101",
    nombre: "Biología Celular y Molecular",
    seccion: "Sección 1",
    horario: "Lun y Mié 17:30 - 19:00",
    sala: "Sala Virtual 1",
    prerrequisitosIds: [],
    serviciosActivos: { ...SERVICIOS_POR_DEFECTO },
    equipoCurso: [
      { personaId: "per_1", rolCurso: "encargado", permisos: { ...PERMISOS_BASE_POR_ROL.encargado } },
      { personaId: "per_4", rolCurso: "participante", permisos: { ...PERMISOS_BASE_POR_ROL.participante } },
      { personaId: "per_3", rolCurso: "ayudante", permisos: { ...PERMISOS_BASE_POR_ROL.ayudante } },
      { personaId: "per_2", rolCurso: "estudiante", permisos: { ...PERMISOS_BASE_POR_ROL.estudiante } },
    ],
  },
  {
    id: "cur_2",
    institucionId: "inst_1",
    codigo: "BIO-202",
    nombre: "Genética y Fisiología Avanzada",
    seccion: "Sección 1",
    horario: "Mar y Jue 18:00 - 19:30",
    sala: "Sala 204",
    prerrequisitosIds: ["cur_1"],
    serviciosActivos: { ...SERVICIOS_POR_DEFECTO },
    equipoCurso: [
      { personaId: "per_4", rolCurso: "encargado", permisos: { ...PERMISOS_BASE_POR_ROL.encargado } },
      { personaId: "per_1", rolCurso: "ayudante", permisos: { ...PERMISOS_BASE_POR_ROL.ayudante } },
      { personaId: "per_2", rolCurso: "estudiante", permisos: { ...PERMISOS_BASE_POR_ROL.estudiante } },
    ],
  },
  {
    id: "cur_3",
    institucionId: "inst_1",
    codigo: "MAT-101",
    nombre: "Fundamentos de Cálculo y Álgebra",
    seccion: "Sección 1",
    horario: "Vie 15:00 - 16:30",
    sala: "Sala 105",
    prerrequisitosIds: [],
    serviciosActivos: { ...SERVICIOS_POR_DEFECTO },
    equipoCurso: [
      { personaId: "per_3", rolCurso: "encargado", permisos: { ...PERMISOS_BASE_POR_ROL.encargado } },
      { personaId: "per_1", rolCurso: "estudiante", permisos: { ...PERMISOS_BASE_POR_ROL.estudiante } },
    ],
  },
  {
    id: "cur_4",
    institucionId: "inst_2",
    codigo: "FIS-3M",
    nombre: "Física Mecánica 3° Medio",
    seccion: "Sección 1",
    horario: "Vie 10:00 - 11:30",
    sala: "Lab. Ciencias",
    prerrequisitosIds: [],
    serviciosActivos: { ...SERVICIOS_POR_DEFECTO },
    equipoCurso: [
      { personaId: "per_5", rolCurso: "encargado", permisos: { ...PERMISOS_BASE_POR_ROL.encargado } },
    ],
  },
];

const NOVEDADES_INICIALES = [
  {
    id: "nov_1",
    cursoId: "cur_1",
    titulo: "Bienvenidos a Biología Celular y Molecular",
    mensaje:
      "Aquí iremos publicando los avisos importantes del curso, fechas clave y recordatorios de ayudantía.",
    autor: "Benjamín Saud",
    rolAutor: "encargado",
    fecha: "Ayer · 18:00",
  },
];

const FORO_INICIALES = [
  {
    id: "for_1",
    cursoId: "cur_1",
    titulo: "¿Cómo se organiza el estudio semanal para BIO-101?",
    pregunta:
      "¿Conviene revisar primero la guía antes de la clase o repasar después de la ayudantía?",
    autor: "Martina Fuentes",
    rolAutor: "estudiante",
    fecha: "Ayer · 19:20",
    respuestas: [
      {
        id: "rep_1",
        autor: "Tomás Contreras",
        rolAutor: "ayudante",
        texto:
          "Leer un vistazo rápido antes ayuda a ubicar los conceptos y luego hacer los ejercicios de ayudantía fija lo clave.",
        fecha: "Ayer · 20:05",
      },
    ],
  },
];

const CORREOS_INICIALES = [
  {
    id: "cor_1",
    cursoId: "cur_1",
    remitenteId: "per_1",
    remitenteNombre: "Benjamín Saud",
    destinatariosIds: ["per_2", "per_3", "per_4"],
    asunto: "Consulta sobre horario de ayudantía de esta semana",
    cuerpo:
      "Hola equipo, si necesitan coordinar dudas de la Guía 01 o revisar algún ejercicio, escríbanme por acá.",
    fecha: "Ayer · 18:50",
  },
];

const MATERIALES_INICIALES = [
  {
    id: "mat_1",
    cursoId: "cur_1",
    titulo: "Guía 01 — Membrana Plasmática y Transporte",
    categoria: "Guías de ejercicios",
    descripcion: "Conceptos clave, difusión simple/facilitada y ejercicios resueltos.",
    autor: "Benjamín Saud",
    anio: "2026",
    archivoNombre: "guia-01-membrana.pdf",
    archivoTamano: "1.4 MB",
    archivoUrl: null,
    publicado: true,
    subidoPor: "Benjamín Saud",
    fecha: "Ayer · 18:20",
  },
];

const ENLACES_INICIALES = [
  {
    id: "enl_1",
    cursoId: "cur_1",
    titulo: "Atlas Celular Interactivo",
    categoria: "Recursos visuales",
    url: "https://cellbiology.katedra.cl",
    descripcion: "Modelos visuales de organelos y procesos celulares.",
    autor: "Sofía Aranda",
    anio: "2026",
    publicado: true,
    subidoPor: "Sofía Aranda",
    fecha: "Ayer · 18:40",
  },
];

const CLASES_VIRTUALES_INICIALES = [
  {
    id: "clv_1",
    cursoId: "cur_1",
    titulo: "Cátedra Regular BIO-101",
    plataforma: "Zoom",
    enlace: "https://zoom.us/j/101010101",
    horario: "Lun y Mié · 17:30 hrs",
    notas: "Ingresar con nombre completo. Grabación disponible tras la sesión.",
    activa: true,
    autor: "Benjamín Saud",
  },
];

const ASISTENCIAS_INICIALES = [
  {
    id: "asi_1",
    cursoId: "cur_1",
    sesion: "Sesión 01 — Introducción a la célula",
    fechaSesion: "2026-12-09",
    publicado: true,
    registros: {
      per_2: "presente",
    },
    autor: "Benjamín Saud",
  },
];

const TAREAS_INICIALES = [
  {
    id: "tar_1",
    cursoId: "cur_1",
    titulo: "Tarea 01 — Esquema de transporte celular",
    instrucciones:
      "Sube tu esquema en PDF o imagen explicando difusión simple, facilitada y transporte activo.",
    fechaEntrega: "2026-12-20",
    horaLimite: "23:59",
    archivoNombre: null,
    archivoTamano: null,
    archivoUrl: null,
    publicado: true,
    autor: "Benjamín Saud",
    entregas: {
      per_2: {
        notaTexto: "Adjunto mi esquema con ejemplos de canales iónicos.",
        archivoNombre: "esquema-transporte-martina.pdf",
        archivoTamano: "820 KB",
        archivoUrl: null,
        fechaEntrega: "Ayer · 21:10",
        comentarioDocente: "",
      },
    },
  },
];

const TESTS_INICIALES = [
  {
    id: "tst_1",
    cursoId: "cur_1",
    titulo: "Control 01 — Membrana Celular y Transporte",
    descripcion:
      "Tienes una semana de plazo para realizarlo; una vez que lo inicies dispondrás de 20 minutos.",
    fechaLimite: "2026-12-20",
    horaLimite: "23:59",
    duracionMinutos: 20,
    publicado: true,
    autor: "Benjamín Saud",
    preguntas: [
      {
        id: "prg_1",
        tipo: "alternativas",
        enunciado: "¿Qué tipo de transporte molecular no requiere gasto directo de ATP?",
        textoApoyo: "Considera el gradiente electroquímico de la molécula.",
        imagenUrl: null,
        imagenNombre: null,
        puntos: 2,
        respuestaCorrecta: "Difusión facilitada",
        respuestasCorrectas: [],
        alternativas: ["Difusión facilitada", "Bomba Na+/K+", "Endocitosis mediada"],
      },
      {
        id: "prg_2",
        tipo: "verdadero_falso",
        enunciado: "El colesterol en la bicapa lipídica ayuda a modular la fluidez de la membrana.",
        textoApoyo: "",
        imagenUrl: null,
        imagenNombre: null,
        puntos: 2,
        respuestaCorrecta: "Verdadero",
        respuestasCorrectas: [],
        alternativas: ["Verdadero", "Falso"],
      },
      {
        id: "prg_3",
        tipo: "desarrollo",
        enunciado: "Explica brevemente cómo se comporta una célula animal en un medio hipertónico.",
        textoApoyo: "Menciona el movimiento neto del agua y el aspecto celular.",
        imagenUrl: null,
        imagenNombre: null,
        puntos: 4,
        respuestaCorrecta: "",
        respuestasCorrectas: [],
        alternativas: [],
      },
    ],
    intentosIniciados: {},
    respuestasEstudiantes: {},
  },
];

const VOTACIONES_INICIALES = [
  {
    id: "vot_1",
    cursoId: "cur_1",
    titulo: "¿En qué horario prefieren la ayudantía previa al certamen?",
    descripcion:
      "Votación rápida para coordinar el bloque de resolución de ejercicios antes de la evaluación.",
    tipoSeleccion: "unica",
    opciones: [
      { id: "op_1", texto: "Miércoles 19:15 hrs" },
      { id: "op_2", texto: "Jueves 18:30 hrs" },
      { id: "op_3", texto: "Viernes 17:00 hrs" },
    ],
    votosPorPersona: {
      per_2: ["op_2"],
    },
    publicado: true,
    cerrada: false,
    autor: "Benjamín Saud",
    fecha: "Ayer · 20:15",
  },
];

export function slugEvaluacion(texto = "") {
  return texto
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

const NOTAS_INICIALES = [
  {
    id: "not_1",
    cursoId: "cur_1",
    evaluacion: "Control 01",
    slug: "control_01",
    tipoEvaluacion: "normal",
    categoria: "Controles",
    fecha: "2026-12-08",
    escala: "1.0 - 7.0",
    observaciones: "",
    formula: "",
    enBlancoComoUno: false,
    esNotaFinal: false,
    protegidaActa: false,
    publicado: true,
    calificaciones: {
      per_2: 6.2,
    },
    autor: "Benjamín Saud",
  },
  {
    id: "not_final_cur_1",
    cursoId: "cur_1",
    evaluacion: "Nota Final",
    slug: "nota_final",
    tipoEvaluacion: "calculada",
    categoria: "Notas para el Acta",
    fecha: "2026-12-13",
    escala: "1.0 - 7.0",
    observaciones: "",
    formula: "REDONDEAR(control_01, 1)",
    enBlancoComoUno: false,
    esNotaFinal: true,
    protegidaActa: true,
    publicado: false,
    calificaciones: {
      per_2: 6.2,
    },
    autor: "Benjamín Saud",
  },
];

const ACTAS_INICIALES = [
  {
    id: "act_1",
    cursoId: "cur_1",
    estado: "borrador",
    cerradaPor: null,
    fechaCierre: null,
    registros: [],
    enviadosIndividuales: [],
  },
];

const HISTORIAL_INICIAL = [
  {
    id: "hist_1",
    cursoId: "cur_1",
    servicio: "integrantes",
    accion: "Integrante agregado",
    detalle: "Tomás Contreras fue asignado como ayudante en el curso.",
    actor: "Benjamín Saud",
    fecha: "Ayer · 18:10",
  },
  {
    id: "hist_2",
    cursoId: "cur_1",
    servicio: "administrar",
    accion: "Servicios inicializados",
    detalle: "Se habilitaron los servicios académicos del curso BIO-101.",
    actor: "Benjamín Saud",
    fecha: "Ayer · 17:55",
  },
];

function cargarEstadoGuardado() {
  try {
    if (typeof window === "undefined" || !window.localStorage) return null;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.personas)) {
      parsed.personas = parsed.personas.map(({ password, ...resto }) => resto);
    }
    return parsed;
  } catch {
    return null;
  }
}

function formatearHoraActual() {
  return new Date().toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" });
}

function formatearTamanoArchivo(bytes) {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function normalizarPreguntasTest(preguntas = []) {
  return (Array.isArray(preguntas) ? preguntas : []).map((p, idx) => {
    const tipo = p.tipo || "alternativas";
    const altsLimpias =
      tipo === "verdadero_falso"
        ? ["Verdadero", "Falso"]
        : tipo === "alternativas" || tipo === "seleccion_multiple"
        ? (p.alternativas || []).map((a) => a.trim()).filter(Boolean)
        : [];

    let correctaUnica = "";
    let correctasMultiples = [];

    if (tipo === "seleccion_multiple") {
      const prevMulti = Array.isArray(p.respuestasCorrectas) ? p.respuestasCorrectas : [];
      correctasMultiples = prevMulti.filter((item) => altsLimpias.includes(item));
      if (correctasMultiples.length === 0 && altsLimpias.length > 0) {
        correctasMultiples = [altsLimpias[0]];
      }
    } else if (tipo === "alternativas" || tipo === "verdadero_falso") {
      correctaUnica = altsLimpias.includes(p.respuestaCorrecta)
        ? p.respuestaCorrecta
        : altsLimpias[0] || "";
    }

    return {
      id: p.id || `prg_${Date.now()}_${idx}`,
      tipo,
      enunciado: (p.enunciado || "").trim(),
      textoApoyo: (p.textoApoyo || "").trim(),
      imagenUrl: p.imagenUrl || null,
      imagenNombre: p.imagenNombre || null,
      puntos: Math.max(0.5, Number(p.puntos) || 1),
      respuestaCorrecta: correctaUnica,
      respuestasCorrectas: correctasMultiples,
      alternativas: altsLimpias,
    };
  });
}

function calcularPuntajePregunta(prg, respuestaValor, puntajeDesarrolloAsignado) {
  const pts = Number(prg.puntos) || 1;
  if (prg.tipo === "desarrollo") {
    if (
      puntajeDesarrolloAsignado === undefined ||
      puntajeDesarrolloAsignado === null ||
      puntajeDesarrolloAsignado === ""
    ) {
      return 0;
    }
    return Math.min(pts, Math.max(0, Number(puntajeDesarrolloAsignado) || 0));
  }
  if (prg.tipo === "seleccion_multiple") {
    const seleccionadas = Array.isArray(respuestaValor) ? respuestaValor : [];
    const correctas = Array.isArray(prg.respuestasCorrectas) ? prg.respuestasCorrectas : [];
    if (correctas.length === 0) return 0;
    const mismaCantidad = seleccionadas.length === correctas.length;
    const todasCoinciden =
      mismaCantidad &&
      correctas.every((c) => seleccionadas.includes(c)) &&
      seleccionadas.every((s) => correctas.includes(s));
    return todasCoinciden ? pts : 0;
  }
  if (
    (prg.tipo === "alternativas" || prg.tipo === "verdadero_falso") &&
    prg.respuestaCorrecta &&
    respuestaValor === prg.respuestaCorrecta
  ) {
    return pts;
  }
  return 0;
}

function convertirProporcionAEscala(proporcion, escala) {
  const p = Math.min(1, Math.max(0, Number(proporcion) || 0));

  switch (escala) {
    case "1.000 - 7.000":
      return Number((1 + p * 6).toFixed(3));
    case "1.00 - 7.00":
      return Number((1 + p * 6).toFixed(2));
    case "0% - 100%":
      return Math.round(p * 100);
    case "1 - 10 ( equivalencia 4.0 = 6 )":
      return Number((1 + p * 9).toFixed(1));
    case "150 - 850 puntos":
      return Math.round(150 + p * 700);
    case "100 - 1000 puntos":
      return Math.round(100 + p * 900);
    case "I - MB ( Insuficiente, Suficiente, Bueno, MuyBueno )":
      if (p >= 0.85) return "MB";
      if (p >= 0.65) return "B";
      if (p >= 0.5) return "S";
      return "I";
    case "R - D ( Reprobado, Suficiente, A-, Aprobado, A+, Distinción )":
      if (p >= 0.9) return "D";
      if (p >= 0.8) return "A+";
      if (p >= 0.65) return "A";
      if (p >= 0.58) return "A-";
      if (p >= 0.5) return "S";
      return "R";
    case "R - A (Reprobado - Aprobado)":
      return p >= 0.5 ? "A" : "R";
    case "1.0 - 7.0":
    default:
      return Number((1 + p * 6).toFixed(1));
  }
}

const FUNCIONES_SOPORTADAS = new Set([
  "PROMEDIO",
  "MEJOR",
  "PEOR",
  "MEJORX",
  "PEORX",
  "SI",
  "Y",
  "O",
  "REDONDEAR",
  "EXISTE",
  "VALOR",
]);

function tokenizarFormula(expr = "") {
  const tokens = [];
  let i = 0;

  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }

    if (/[0-9.]/.test(ch)) {
      let numStr = "";
      while (i < expr.length && /[0-9.]/.test(expr[i])) {
        numStr += expr[i];
        i += 1;
      }
      const val = Number(numStr);
      if (Number.isNaN(val)) {
        throw new Error(`Número inválido "${numStr}".`);
      }
      tokens.push({ type: "number", value: val });
      continue;
    }

    const dos = expr.slice(i, i + 2);
    if (dos === ">=" || dos === "<=" || dos === "==" || dos === "!=") {
      tokens.push({ type: "op", value: dos });
      i += 2;
      continue;
    }

    if (ch === "=" || ch === ">" || ch === "<") {
      tokens.push({ type: "op", value: ch === "=" ? "==" : ch });
      i += 1;
      continue;
    }

    if (ch === "+" || ch === "-" || ch === "*" || ch === "/") {
      tokens.push({ type: "op", value: ch });
      i += 1;
      continue;
    }

    if (ch === "(" || ch === ")" || ch === ",") {
      tokens.push({ type: "punct", value: ch });
      i += 1;
      continue;
    }

    if (/[A-Za-z_]/.test(ch)) {
      let ident = "";
      while (i < expr.length && /[A-Za-z0-9_]/.test(expr[i])) {
        ident += expr[i];
        i += 1;
      }
      if (ident === "VERDADERO") {
        tokens.push({ type: "bool", value: true });
      } else if (ident === "FALSO") {
        tokens.push({ type: "bool", value: false });
      } else if (ident === ident.toUpperCase() && /[A-Z]/.test(ident)) {
        if (!FUNCIONES_SOPORTADAS.has(ident)) {
          throw new Error(`Función desconocida "${ident}".`);
        }
        tokens.push({ type: "func", value: ident });
      } else {
        tokens.push({ type: "ident", value: ident.toLowerCase() });
      }
      continue;
    }

    throw new Error(`Símbolo no reconocido "${ch}".`);
  }

  return tokens;
}

function esNumero(v) {
  return typeof v === "number" && Number.isFinite(v);
}

function aBooleano(v) {
  if (typeof v === "boolean") return v;
  if (esNumero(v)) return v !== 0;
  return Boolean(v);
}

function ejecutarFuncion(nombre, args) {
  const nums = args.filter(esNumero);

  switch (nombre) {
    case "PROMEDIO": {
      if (nums.length === 0) return null;
      return nums.reduce((a, b) => a + b, 0) / nums.length;
    }
    case "MEJOR": {
      if (nums.length === 0) return null;
      return Math.max(...nums);
    }
    case "PEOR": {
      if (nums.length === 0) return null;
      return Math.min(...nums);
    }
    case "MEJORX": {
      const cantidad = Math.max(1, Math.floor(Number(args[0]) || 1));
      const ordenados = args
        .slice(1)
        .filter(esNumero)
        .sort((a, b) => b - a)
        .slice(0, cantidad);
      if (ordenados.length === 0) return null;
      return ordenados.reduce((a, b) => a + b, 0);
    }
    case "PEORX": {
      const cantidad = Math.max(1, Math.floor(Number(args[0]) || 1));
      const ordenados = args
        .slice(1)
        .filter(esNumero)
        .sort((a, b) => a - b)
        .slice(0, cantidad);
      if (ordenados.length === 0) return null;
      return ordenados.reduce((a, b) => a + b, 0);
    }
    case "SI": {
      const condicion = aBooleano(args[0]);
      return condicion ? args[1] ?? null : args[2] ?? null;
    }
    case "Y": {
      return args.every((item) => aBooleano(item));
    }
    case "O": {
      return args.some((item) => aBooleano(item));
    }
    case "REDONDEAR": {
      if (!esNumero(Number(args[0]))) return null;
      const dec = Math.max(0, Math.min(4, Math.floor(Number(args[1] ?? 1) || 0)));
      const factor = Math.pow(10, dec);
      return Math.round((Number(args[0]) + Number.EPSILON) * factor) / factor;
    }
    case "EXISTE": {
      return esNumero(args[0]);
    }
    case "VALOR": {
      return esNumero(args[0]) ? args[0] : 0;
    }
    default:
      throw new Error(`Función no soportada "${nombre}".`);
  }
}

export function validarYEvaluarFormula(formulaRaw, contextoSlug = {}, enBlancoComoUno = false) {
  const expr = (formulaRaw || "").trim();
  if (!expr) {
    return { ok: false, valor: null, error: "Ingresa una fórmula." };
  }

  let tokens;
  try {
    tokens = tokenizarFormula(expr);
  } catch (err) {
    return { ok: false, valor: null, error: err.message };
  }

  if (tokens.length === 0) {
    return { ok: false, valor: null, error: "Ingresa una fórmula." };
  }

  let pos = 0;

  function peek() {
    return tokens[pos] || null;
  }

  function consume() {
    const t = tokens[pos] || null;
    pos += 1;
    return t;
  }

  function parseComparacion() {
    let izq = parseSumaResta();
    while (peek()?.type === "op" && ["==", "!=", ">=", "<=", ">", "<"].includes(peek().value)) {
      const op = consume().value;
      const der = parseSumaResta();
      if (izq === null || der === null) {
        izq = op === "!=" ? izq !== der : false;
      } else if (op === "==") {
        izq = izq === der;
      } else if (op === "!=") {
        izq = izq !== der;
      } else if (op === ">=") {
        izq = Number(izq) >= Number(der);
      } else if (op === "<=") {
        izq = Number(izq) <= Number(der);
      } else if (op === ">") {
        izq = Number(izq) > Number(der);
      } else if (op === "<") {
        izq = Number(izq) < Number(der);
      }
    }
    return izq;
  }

  function parseSumaResta() {
    let val = parseMultiplicacionDivision();
    while (peek()?.type === "op" && (peek().value === "+" || peek().value === "-")) {
      const op = consume().value;
      const der = parseMultiplicacionDivision();
      if (!esNumero(val) || !esNumero(der)) {
        val = null;
      } else {
        val = op === "+" ? val + der : val - der;
      }
    }
    return val;
  }

  function parseMultiplicacionDivision() {
    let val = parseUnario();
    while (peek()?.type === "op" && (peek().value === "*" || peek().value === "/")) {
      const op = consume().value;
      const der = parseUnario();
      if (!esNumero(val) || !esNumero(der)) {
        val = null;
      } else if (op === "/") {
        val = der === 0 ? null : val / der;
      } else {
        val = val * der;
      }
    }
    return val;
  }

  function parseUnario() {
    if (peek()?.type === "op" && (peek().value === "-" || peek().value === "+")) {
      const op = consume().value;
      const inner = parseUnario();
      if (!esNumero(inner)) return null;
      return op === "-" ? -inner : inner;
    }
    return parsePrimario();
  }

  function parsePrimario() {
    const t = peek();
    if (!t) {
      throw new Error("Falta un valor o cierre de paréntesis en la fórmula.");
    }

    if (t.type === "number" || t.type === "bool") {
      consume();
      return t.value;
    }

    if (t.type === "func") {
      const nombreFunc = consume().value;
      const abre = consume();
      if (!abre || abre.type !== "punct" || abre.value !== "(") {
        throw new Error(`Falta "(" después de ${nombreFunc}.`);
      }

      const args = [];
      if (peek()?.type === "punct" && peek().value === ")") {
        consume();
        return ejecutarFuncion(nombreFunc, args);
      }

      while (true) {
        args.push(parseComparacion());
        const sep = consume();
        if (!sep) {
          throw new Error(`Falta cerrar ")" en ${nombreFunc}(...).`);
        }
        if (sep.type === "punct" && sep.value === ",") {
          continue;
        }
        if (sep.type === "punct" && sep.value === ")") {
          break;
        }
        throw new Error(`Se esperaba "," o ")" en ${nombreFunc}(...).`);
      }

      return ejecutarFuncion(nombreFunc, args);
    }

    if (t.type === "ident") {
      const slug = consume().value;
      const raw = contextoSlug[slug];
      if (esNumero(raw)) return raw;
      return enBlancoComoUno ? 1 : null;
    }

    if (t.type === "punct" && t.value === "(") {
      consume();
      const inside = parseComparacion();
      const cierra = consume();
      if (!cierra || cierra.type !== "punct" || cierra.value !== ")") {
        throw new Error('Falta cerrar un paréntesis ")".');
      }
      return inside;
    }

    throw new Error(`Elemento inesperado "${t.value}" en la fórmula.`);
  }

  try {
    const resultado = parseComparacion();
    if (pos < tokens.length) {
      return {
        ok: false,
        valor: null,
        error: `Sobran elementos en la fórmula cerca de "${tokens[pos].value}".`,
      };
    }

    if (resultado === null || resultado === undefined) {
      return { ok: true, valor: null, error: null };
    }

    if (esNumero(resultado)) {
      return { ok: true, valor: Number(resultado.toFixed(3)), error: null };
    }

    return { ok: true, valor: resultado, error: null };
  } catch (err) {
    return { ok: false, valor: null, error: err.message };
  }
}

function recalcularEvaluacionesCalculadasCurso(listaNotas, cursoId, estudiantesIds) {
  const delCurso = listaNotas.filter((n) => n.cursoId === cursoId);
  const calculadas = delCurso.filter((n) => n.tipoEvaluacion === "calculada");
  if (calculadas.length === 0) return listaNotas;

  const slugById = {};
  const notasById = {};
  delCurso.forEach((n) => {
    const s = n.slug || slugEvaluacion(n.evaluacion);
    slugById[n.id] = s;
    notasById[n.id] = { ...(n.calificaciones || {}) };
  });

  for (let ronda = 0; ronda < 5; ronda += 1) {
    calculadas.forEach((evCalc) => {
      const calcPorEst = {};
      estudiantesIds.forEach((estId) => {
        const contexto = {};
        delCurso.forEach((otra) => {
          if (otra.id === evCalc.id) return;
          const s = slugById[otra.id];
          if (s) contexto[s] = notasById[otra.id]?.[estId];
        });
        const evalRes = validarYEvaluarFormula(
          evCalc.formula,
          contexto,
          Boolean(evCalc.enBlancoComoUno)
        );
        calcPorEst[estId] = evalRes.ok && esNumero(evalRes.valor) ? evalRes.valor : null;
      });
      notasById[evCalc.id] = calcPorEst;
    });
  }

  return listaNotas.map((n) => {
    if (n.cursoId !== cursoId || n.tipoEvaluacion !== "calculada") return n;
    return {
      ...n,
      slug: n.slug || slugEvaluacion(n.evaluacion),
      calificaciones: notasById[n.id] || {},
    };
  });
}

function traducirErrorFirebase(code) {
  switch (code) {
    case "auth/invalid-email":
      return "El formato del correo no es válido.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Correo o contraseña incorrectos.";
    case "auth/email-already-in-use":
      return "Ya existe una cuenta registrada con ese correo.";
    case "auth/weak-password":
      return "La contraseña debe tener al menos 6 caracteres.";
    case "auth/too-many-requests":
      return "Demasiados intentos seguidos. Espera un momento e inténtalo de nuevo.";
    case "auth/network-request-failed":
      return "Error de conexión de red al contactar Firebase.";
    default:
      return `Error de Firebase Auth (${code || "sin código"}).`;
  }
}

export function AuthProvider({ children }) {
  const guardado = cargarEstadoGuardado();

  const [modoGlobal, setModoGlobal] = useState(guardado?.modoGlobal || "superadmin");
  const [instituciones, setInstituciones] = useState(
    guardado?.instituciones || INSTITUCIONES_INICIALES
  );
  const [institucionActivaId, setInstitucionActivaId] = useState(
    guardado?.institucionActivaId || "inst_1"
  );

  const [personas, setPersonas] = useState(guardado?.personas || PERSONAS_INICIALES);
  const [personaActivaId, setPersonaActivaId] = useState(
    guardado?.personaActivaId || "per_1"
  );
  const [usuarioFirebase, setUsuarioFirebase] = useState(null);

  const [cursos, setCursos] = useState(guardado?.cursos || CURSOS_INICIALES);
  const [cursoSeleccionadoId, setCursoSeleccionadoId] = useState(
    guardado?.cursoSeleccionadoId || null
  );

  const [novedades, setNovedades] = useState(guardado?.novedades || NOVEDADES_INICIALES);
  const [hilosForo, setHilosForo] = useState(guardado?.hilosForo || FORO_INICIALES);
  const [correos, setCorreos] = useState(guardado?.correos || CORREOS_INICIALES);
  const [materiales, setMateriales] = useState(guardado?.materiales || MATERIALES_INICIALES);
  const [enlaces, setEnlaces] = useState(guardado?.enlaces || ENLACES_INICIALES);
  const [clasesVirtuales, setClasesVirtuales] = useState(
    guardado?.clasesVirtuales || CLASES_VIRTUALES_INICIALES
  );
  const [asistencias, setAsistencias] = useState(guardado?.asistencias || ASISTENCIAS_INICIALES);
  const [tareas, setTareas] = useState(guardado?.tareas || TAREAS_INICIALES);
  const [tests, setTests] = useState(guardado?.tests || TESTS_INICIALES);
  const [votaciones, setVotaciones] = useState(guardado?.votaciones || VOTACIONES_INICIALES);
  const [notas, setNotas] = useState(guardado?.notas || NOTAS_INICIALES);
  const [actas, setActas] = useState(guardado?.actas || ACTAS_INICIALES);
  const [historial, setHistorial] = useState(guardado?.historial || HISTORIAL_INICIAL);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      setUsuarioFirebase(fbUser);
      if (!fbUser?.email) return;
      const correoMinuscula = fbUser.email.toLowerCase();
      setPersonas((prev) => {
        const coincide = prev.find((p) => (p.email || "").toLowerCase() === correoMinuscula);
        if (coincide) {
          setPersonaActivaId(coincide.id);
          if (coincide.institucionId) {
            setInstitucionActivaId(coincide.institucionId);
          }
          return prev;
        }
        const nuevaVinculada = {
          id: `per_${fbUser.uid}`,
          institucionId: institucionActivaId || "inst_1",
          nombre: fbUser.displayName || fbUser.email.split("@")[0],
          rut: "",
          email: fbUser.email,
          debeCrearPassword: false,
          fotoUrl: fbUser.photoURL || null,
        };
        setPersonaActivaId(nuevaVinculada.id);
        return [nuevaVinculada, ...prev];
      });
    });

    return () => unsub();
  }, [institucionActivaId]);

  useEffect(() => {
    try {
      if (typeof window === "undefined" || !window.localStorage) return;
      const personasSinClave = personas.map(({ password, ...resto }) => resto);
      const snapshot = {
        modoGlobal,
        instituciones,
        institucionActivaId,
        personas: personasSinClave,
        personaActivaId,
        cursos,
        cursoSeleccionadoId,
        novedades,
        hilosForo,
        correos,
        materiales,
        enlaces,
        clasesVirtuales,
        asistencias,
        tareas,
        tests,
        votaciones,
        notas,
        actas,
        historial,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Si el almacenamiento excede cuota, no bloquea la app
    }
  }, [
    modoGlobal,
    instituciones,
    institucionActivaId,
    personas,
    personaActivaId,
    cursos,
    cursoSeleccionadoId,
    novedades,
    hilosForo,
    correos,
    materiales,
    enlaces,
    clasesVirtuales,
    asistencias,
    tareas,
    tests,
    votaciones,
    notas,
    actas,
    historial,
  ]);

  const institucionActiva =
    instituciones.find((i) => i.id === institucionActivaId) || instituciones[0];

  const personasDeInstitucion = personas.filter((p) => p.institucionId === institucionActiva?.id);
  const cursosDeInstitucion = cursos.filter((c) => c.institucionId === institucionActiva?.id);

  const personaActiva =
    personasDeInstitucion.find((p) => p.id === personaActivaId) ||
    personasDeInstitucion[0] ||
    null;

  const cursoActivo = cursosDeInstitucion.find((c) => c.id === cursoSeleccionadoId) || null;

  const membresiaActiva =
    cursoActivo?.equipoCurso?.find((m) => m.personaId === personaActiva?.id) || null;

  const esAdminDeInstitucionActiva =
    Boolean(cursoActivo) &&
    cursoActivo.institucionId === institucionActiva?.id &&
    (modoGlobal === "admin" || modoGlobal === "superadmin");

  const rolEnCurso = esAdminDeInstitucionActiva
    ? "encargado"
    : membresiaActiva?.rolCurso || null;

  const permisosEnCurso = esAdminDeInstitucionActiva
    ? { ...PERMISOS_BASE_POR_ROL.encargado }
    : membresiaActiva?.permisos || {};

  async function iniciarSesionConFirebase(email, password) {
    const correoLimpio = (email || "").trim();
    const claveLimpia = password || "";
    if (!correoLimpio || !claveLimpia) {
      return { ok: false, mensaje: "Ingresa tu correo y contraseña." };
    }
    try {
      const cred = await signInWithEmailAndPassword(auth, correoLimpio, claveLimpia);
      const correoMinuscula = (cred.user.email || correoLimpio).toLowerCase();
      const encontrada = personas.find((p) => (p.email || "").toLowerCase() === correoMinuscula);
      if (encontrada) {
        if (encontrada.institucionId) setInstitucionActivaId(encontrada.institucionId);
        setPersonaActivaId(encontrada.id);
      }
      setModoGlobal("persona");
      return { ok: true, usuario: cred.user };
    } catch (err) {
      return { ok: false, mensaje: traducirErrorFirebase(err?.code) };
    }
  }

  async function registrarCuentaConFirebase({ nombre, rut, email, password, institucionId }) {
    const correoLimpio = (email || "").trim();
    const claveLimpia = password || "";
    const nombreLimpio = (nombre || "").trim();
    const rutLimpio = (rut || "").trim();
    const targetInstId = institucionId || institucionActiva?.id || "inst_1";

    if (!nombreLimpio || !correoLimpio || claveLimpia.length < 6) {
      return {
        ok: false,
        mensaje: "Completa tu nombre, correo y una contraseña de al menos 6 caracteres.",
      };
    }

    try {
      const cred = await createUserWithEmailAndPassword(auth, correoLimpio, claveLimpia);
      await updateProfile(cred.user, { displayName: nombreLimpio });
      await setDoc(
  doc(db, "usuarios", cred.user.uid),
  {
    uid: cred.user.uid,
    nombre: nombreLimpio,
    rut: rutLimpio,
    email: correoLimpio.toLowerCase(),
    institucionId: targetInstId,
    actualizadoEn: new Date().toISOString(),
  },
  { merge: true }
);

      const nueva = {
        id: `per_${cred.user.uid}`,
        institucionId: targetInstId,
        nombre: nombreLimpio,
        rut: rutLimpio,
        email: correoLimpio,
        debeCrearPassword: false,
        fotoUrl: null,
      };

      setPersonas((prev) => [nueva, ...prev]);
      setInstitucionActivaId(targetInstId);
      setPersonaActivaId(nueva.id);
      setModoGlobal("persona");
      return { ok: true, persona: nueva, usuario: cred.user };
    } catch (err) {
      return { ok: false, mensaje: traducirErrorFirebase(err?.code) };
    }
  }

  async function enviarCorreoRecuperacionFirebase(email) {
    const correoLimpio = (email || "").trim();
    if (!correoLimpio) {
      return { ok: false, mensaje: "Ingresa el correo asociado a tu cuenta." };
    }
    try {
      await sendPasswordResetEmail(auth, correoLimpio);
      return {
        ok: true,
        mensaje:
          "Si el correo está registrado, enviamos un enlace seguro para restablecer la contraseña. Revisa tu bandeja de entrada o spam.",
      };
    } catch (err) {
      if (err?.code === "auth/invalid-email") {
        return { ok: false, mensaje: traducirErrorFirebase(err.code) };
      }
      return {
        ok: true,
        mensaje:
          "Si el correo está registrado, enviamos un enlace seguro para restablecer la contraseña. Revisa tu bandeja de entrada o spam.",
      };
    }
  }

  async function cerrarSesionFirebase() {
    try {
      await signOut(auth);
    } catch {
      // ignorar si no había sesión activa en Firebase
    }
  }

  function resetearDatosPrueba() {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // ignorar
    }
    setModoGlobal("superadmin");
    setInstituciones(INSTITUCIONES_INICIALES);
    setInstitucionActivaId("inst_1");
    setPersonas(PERSONAS_INICIALES);
    setPersonaActivaId("per_1");
    setCursos(CURSOS_INICIALES);
    setCursoSeleccionadoId(null);
    setNovedades(NOVEDADES_INICIALES);
    setHilosForo(FORO_INICIALES);
    setCorreos(CORREOS_INICIALES);
    setMateriales(MATERIALES_INICIALES);
    setEnlaces(ENLACES_INICIALES);
    setClasesVirtuales(CLASES_VIRTUALES_INICIALES);
    setAsistencias(ASISTENCIAS_INICIALES);
    setTareas(TAREAS_INICIALES);
    setTests(TESTS_INICIALES);
    setVotaciones(VOTACIONES_INICIALES);
    setNotas(NOTAS_INICIALES);
    setActas(ACTAS_INICIALES);
    setHistorial(HISTORIAL_INICIAL);
  }

  function registrarEventoCurso(cursoId, { servicio, accion, detalle, actor }) {
    if (!cursoId) return;
    const autorNombre =
      actor ||
      (modoGlobal === "persona"
        ? personaActiva?.nombre
        : modoGlobal === "admin"
        ? institucionActiva?.adminsDelegados?.[0]?.nombre || "Admin Delegado"
        : "Super Admin");

    const nuevoEvento = {
      id: `hist_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      cursoId,
      servicio: servicio || "general",
      accion: accion || "Actualización",
      detalle: detalle || "",
      actor: autorNombre || "Sistema",
      fecha: `Hoy · ${formatearHoraActual()}`,
    };
    setHistorial((prev) => [nuevoEvento, ...prev]);
  }

  function agregarInstitucion({ nombre, sigla, adminNombre, adminEmail, plan }) {
    const adminsIniciales =
      adminNombre?.trim() || adminEmail?.trim()
        ? [
            {
              id: `adm_${Date.now()}`,
              nombre: adminNombre?.trim() || "Admin Delegado",
              email: adminEmail?.trim() || "sin-correo@katedra.cl",
            },
          ]
        : [];

    const nueva = {
      id: `inst_${Date.now()}`,
      nombre: nombre.trim(),
      sigla: sigla.trim().toUpperCase(),
      adminsDelegados: adminsIniciales,
      plan: plan || "Institucional",
      periodo: "Periodo 2026",
      politicaPrerrequisitos: "flexible",
      activa: true,
    };
    setInstituciones((prev) => [nueva, ...prev]);
    return nueva;
  }

  function toggleEstadoInstitucion(id) {
    setInstituciones((prev) =>
      prev.map((inst) => (inst.id === id ? { ...inst, activa: !inst.activa } : inst))
    );
  }

  function agregarAdminDelegado(instId, { nombre, email }) {
    if (!nombre?.trim() && !email?.trim()) return;
    setInstituciones((prev) =>
      prev.map((inst) => {
        if (inst.id !== instId) return inst;
        const listaActual = Array.isArray(inst.adminsDelegados) ? inst.adminsDelegados : [];
        return {
          ...inst,
          adminsDelegados: [
            ...listaActual,
            {
              id: `adm_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
              nombre: nombre?.trim() || "Admin Delegado",
              email: email?.trim() || "sin-correo@katedra.cl",
            },
          ],
        };
      })
    );
  }

  function quitarAdminDelegado(instId, adminId) {
    setInstituciones((prev) =>
      prev.map((inst) => {
        if (inst.id !== instId) return inst;
        const listaActual = Array.isArray(inst.adminsDelegados) ? inst.adminsDelegados : [];
        return {
          ...inst,
          adminsDelegados: listaActual.filter((a) => a.id !== adminId),
        };
      })
    );
  }

  function actualizarConfigInstitucion({ periodo, politicaPrerrequisitos }) {
    setInstituciones((prev) =>
      prev.map((inst) =>
        inst.id === institucionActiva?.id
          ? {
              ...inst,
              ...(periodo !== undefined ? { periodo } : {}),
              ...(politicaPrerrequisitos !== undefined ? { politicaPrerrequisitos } : {}),
            }
          : inst
      )
    );
  }

  function crearCurso({ codigo, nombre, horario, sala, prerrequisitosIds = [] }) {
    const codigoLimpio = (codigo || "").trim().toUpperCase();
    const mismaInstMismoCodigo = cursos.filter(
      (c) => c.institucionId === institucionActiva.id && c.codigo === codigoLimpio
    );
    const numeroSeccion = mismaInstMismoCodigo.length + 1;

    const nuevoCurso = {
      id: `cur_${Date.now()}`,
      institucionId: institucionActiva.id,
      codigo: codigoLimpio,
      nombre: (nombre || "").trim(),
      seccion: `Sección ${numeroSeccion}`,
      horario: (horario || "").trim() || "Horario por definir",
      sala: (sala || "").trim() || "Sin sala",
      prerrequisitosIds,
      serviciosActivos: { ...SERVICIOS_POR_DEFECTO },
      equipoCurso: [],
    };
    setCursos((prev) => [nuevoCurso, ...prev]);
    registrarEventoCurso(nuevoCurso.id, {
      servicio: "general",
      accion: "Curso creado",
      detalle: `Se creó la asignatura ${nuevoCurso.codigo} (${nuevoCurso.seccion}).`,
    });
    return nuevoCurso;
  }

  function eliminarCurso(cursoId) {
    setCursos((prev) => prev.filter((c) => c.id !== cursoId));
    if (cursoSeleccionadoId === cursoId) {
      setCursoSeleccionadoId(null);
    }
  }

  function registrarPersona({ nombre, rut, email, debeCrearPassword = true }) {
    const nueva = {
      id: `per_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      institucionId: institucionActiva.id,
      nombre: nombre.trim(),
      rut: (rut || "").trim(),
      email: email.trim(),
      debeCrearPassword: Boolean(debeCrearPassword),
      fotoUrl: null,
    };
    setPersonas((prev) => [nueva, ...prev]);
    return nueva;
  }

  function actualizarPerfilPersona(personaId, { email, fotoUrl }) {
    if (!personaId) return;
    setPersonas((prev) =>
      prev.map((p) => {
        if (p.id !== personaId) return p;
        return {
          ...p,
          ...(email !== undefined ? { email: email.trim() || p.email } : {}),
          ...(fotoUrl !== undefined ? { fotoUrl } : {}),
        };
      })
    );
  }

  function asignarRolEnCurso(cursoId, personaId, rolCurso) {
    const personaObj = personas.find((p) => p.id === personaId);
    setCursos((prev) =>
      prev.map((c) => {
        if (c.id !== cursoId) return c;
        const equipoBase = Array.isArray(c.equipoCurso) ? c.equipoCurso : [];
        const sinPersona = equipoBase.filter((m) => m.personaId !== personaId);
        if (!rolCurso) return { ...c, equipoCurso: sinPersona };
        return {
          ...c,
          equipoCurso: [
            ...sinPersona,
            {
              personaId,
              rolCurso,
              permisos: { ...(PERMISOS_BASE_POR_ROL[rolCurso] || PERMISOS_BASE_POR_ROL.estudiante) },
            },
          ],
        };
      })
    );
    if (personaObj) {
      registrarEventoCurso(cursoId, {
        servicio: "integrantes",
        accion: rolCurso ? "Rol asignado en curso" : "Integrante removido",
        detalle: rolCurso
          ? `${personaObj.nombre} quedó con rol "${rolCurso}" en el curso.`
          : `${personaObj.nombre} fue retirado del curso.`,
      });
    }
  }

  function toggleServicioCurso(cursoId, servicioId) {
    const cursoObj = cursos.find((c) => c.id === cursoId);
    const srvObj = TODOS_LOS_SERVICIOS.find((s) => s.id === servicioId);
    const estadoActual = Boolean(cursoObj?.serviciosActivos?.[servicioId]);

    setCursos((prev) =>
      prev.map((c) => {
        if (c.id !== cursoId) return c;
        return {
          ...c,
          serviciosActivos: {
            ...c.serviciosActivos,
            [servicioId]: !c.serviciosActivos[servicioId],
          },
        };
      })
    );

    registrarEventoCurso(cursoId, {
      servicio: "administrar",
      accion: estadoActual ? "Servicio desactivado" : "Servicio activado",
      detalle: `El servicio "${srvObj?.label || servicioId}" quedó ${
        estadoActual ? "DESACTIVADO" : "ACTIVADO"
      }.`,
    });
  }

  function agregarIntegrantePorNombreORut(cursoId, consulta, rolCurso) {
    const q = consulta.trim().toLowerCase();
    if (!q) return { ok: false, mensaje: "Ingresa un nombre o RUT." };

    const encontrada = personasDeInstitucion.find(
      (p) =>
        p.nombre.toLowerCase().includes(q) ||
        p.rut.toLowerCase().includes(q) ||
        q.includes(p.nombre.toLowerCase()) ||
        (p.rut && q.includes(p.rut.toLowerCase()))
    );

    if (!encontrada) {
      return {
        ok: false,
        mensaje: "No se encontró ninguna persona registrada en la institución con ese nombre o RUT.",
      };
    }

    asignarRolEnCurso(cursoId, encontrada.id, rolCurso);
    return {
      ok: true,
      mensaje: `${encontrada.nombre} asignado/a como ${rolCurso} en el curso.`,
    };
  }

  function quitarIntegranteCurso(cursoId, personaId) {
    const personaObj = personas.find((p) => p.id === personaId);
    setCursos((prev) =>
      prev.map((c) => {
        if (c.id !== cursoId) return c;
        return {
          ...c,
          equipoCurso: (c.equipoCurso || []).filter((m) => m.personaId !== personaId),
        };
      })
    );
    if (personaObj) {
      registrarEventoCurso(cursoId, {
        servicio: "integrantes",
        accion: "Integrante quitado",
        detalle: `Se quitó a ${personaObj.nombre} del curso.`,
      });
    }
  }

  function togglePermisoIntegrante(cursoId, personaId, permisoKey) {
    setCursos((prev) =>
      prev.map((c) => {
        if (c.id !== cursoId) return c;
        return {
          ...c,
          equipoCurso: (c.equipoCurso || []).map((m) => {
            if (m.personaId !== personaId) return m;
            if (m.rolCurso !== "participante" && m.rolCurso !== "ayudante") return m;
            return {
              ...m,
              permisos: {
                ...m.permisos,
                [permisoKey]: !m.permisos[permisoKey],
              },
            };
          }),
        };
      })
    );
  }

  function publicarNovedad({ titulo, mensaje }) {
    if (!cursoActivo || !titulo.trim() || !mensaje.trim()) return;
    const autor = personaActiva?.nombre || institucionActiva?.adminsDelegados?.[0]?.nombre || "Integrante";
    const rolAutor = rolEnCurso || "encargado";
    const nueva = {
      id: `nov_${Date.now()}`,
      cursoId: cursoActivo.id,
      titulo: titulo.trim(),
      mensaje: mensaje.trim(),
      autor,
      rolAutor,
      fecha: `Hoy · ${formatearHoraActual()}`,
    };
    setNovedades((prev) => [nueva, ...prev]);
    registrarEventoCurso(cursoActivo.id, {
      servicio: "novedades",
      accion: "Novedad publicada",
      detalle: `Se publicó el aviso "${nueva.titulo}".`,
      actor: autor,
    });
  }

  function crearHiloForo({ titulo, pregunta }) {
    if (!cursoActivo || !titulo.trim() || !pregunta.trim()) return;
    const autor = personaActiva?.nombre || institucionActiva?.adminsDelegados?.[0]?.nombre || "Integrante";
    const rolAutor = rolEnCurso || "estudiante";
    const nuevo = {
      id: `for_${Date.now()}`,
      cursoId: cursoActivo.id,
      titulo: titulo.trim(),
      pregunta: pregunta.trim(),
      autor,
      rolAutor,
      fecha: `Hoy · ${formatearHoraActual()}`,
      respuestas: [],
    };
    setHilosForo((prev) => [nuevo, ...prev]);
    registrarEventoCurso(cursoActivo.id, {
      servicio: "foro",
      accion: "Nuevo hilo en foro",
      detalle: `${autor} abrió el tema "${nuevo.titulo}".`,
      actor: autor,
    });
  }

  function responderHiloForo(hiloId, texto) {
    if (!cursoActivo || !texto.trim()) return;
    const hiloObj = hilosForo.find((h) => h.id === hiloId);
    const autor = personaActiva?.nombre || institucionActiva?.adminsDelegados?.[0]?.nombre || "Integrante";
    const rolAutor = rolEnCurso || "estudiante";
    const nuevaRespuesta = {
      id: `rep_${Date.now()}`,
      autor,
      rolAutor,
      texto: texto.trim(),
      fecha: `Hoy · ${formatearHoraActual()}`,
    };
    setHilosForo((prev) =>
      prev.map((h) =>
        h.id === hiloId ? { ...h, respuestas: [...h.respuestas, nuevaRespuesta] } : h
      )
    );
    registrarEventoCurso(cursoActivo.id, {
      servicio: "foro",
      accion: "Respuesta en foro",
      detalle: `${autor} respondió en "${hiloObj?.titulo || "hilo del foro"}".`,
      actor: autor,
    });
  }

  function enviarCorreoCurso({ destinatariosIds, asunto, cuerpo }) {
    const remitente = personaActiva || {
      id: "admin_delegado",
      nombre: institucionActiva?.adminsDelegados?.[0]?.nombre || "Admin Delegado",
    };
    if (!cursoActivo || !asunto?.trim() || !cuerpo?.trim()) return;
    const destinosLimpios = Array.isArray(destinatariosIds) ? destinatariosIds : [];
    const nuevo = {
      id: `cor_${Date.now()}`,
      cursoId: cursoActivo.id,
      remitenteId: remitente.id,
      remitenteNombre: remitente.nombre,
      destinatariosIds: destinosLimpios,
      asunto: asunto.trim(),
      cuerpo: cuerpo.trim(),
      fecha: `Hoy · ${formatearHoraActual()}`,
    };
    setCorreos((prev) => [nuevo, ...prev]);
  }

  function subirMaterial({ titulo, categoria, descripcion, autor, anio, archivo, publicado }) {
    if (!cursoActivo || !titulo.trim() || !archivo) return;
    const subidoPor = personaActiva?.nombre || institucionActiva?.adminsDelegados?.[0]?.nombre || "Integrante";
    const estaPublicado = Boolean(publicado);
    const archivoUrl = URL.createObjectURL(archivo);
    const catLimpia = categoria?.trim() || "General";

    const nuevo = {
      id: `mat_${Date.now()}`,
      cursoId: cursoActivo.id,
      titulo: titulo.trim(),
      categoria: catLimpia,
      descripcion: descripcion?.trim() || "",
      autor: autor?.trim() || subidoPor,
      anio: anio?.trim() || "2026",
      archivoNombre: archivo.name,
      archivoTamano: formatearTamanoArchivo(archivo.size),
      archivoUrl,
      publicado: estaPublicado,
      subidoPor,
      fecha: `Hoy · ${formatearHoraActual()}`,
    };

    setMateriales((prev) => [nuevo, ...prev]);

    if (estaPublicado) {
      registrarEventoCurso(cursoActivo.id, {
        servicio: "material",
        accion: "Material publicado",
        detalle: `Se publicó el material "${nuevo.titulo}" (${nuevo.archivoNombre}).`,
        actor: subidoPor,
      });
    }
  }

  function alternarPublicacionMaterial(materialId) {
    const mat = materiales.find((m) => m.id === materialId);
    if (!mat) return;
    const siguienteEstado = !mat.publicado;
    const actor = personaActiva?.nombre || institucionActiva?.adminsDelegados?.[0]?.nombre || "Integrante";

    setMateriales((prev) =>
      prev.map((m) => (m.id === materialId ? { ...m, publicado: siguienteEstado } : m))
    );

    if (siguienteEstado) {
      registrarEventoCurso(mat.cursoId, {
        servicio: "material",
        accion: "Material publicado",
        detalle: `Se publicó el material "${mat.titulo}" para los integrantes del curso.`,
        actor,
      });
    }
  }

  function editarMaterial(
    materialId,
    { titulo, categoria, descripcion, autor, anio, publicado, archivo }
  ) {
    const mat = materiales.find((m) => m.id === materialId);
    if (!mat || !titulo?.trim()) return;

    const siguientePublicado = Boolean(publicado);
    const sePublicaAhora = !mat.publicado && siguientePublicado;
    const actor = personaActiva?.nombre || institucionActiva?.adminsDelegados?.[0]?.nombre || "Integrante";

    const datosArchivo = archivo
      ? {
          archivoNombre: archivo.name,
          archivoTamano: formatearTamanoArchivo(archivo.size),
          archivoUrl: URL.createObjectURL(archivo),
        }
      : {};

    setMateriales((prev) =>
      prev.map((m) =>
        m.id === materialId
          ? {
              ...m,
              ...datosArchivo,
              titulo: titulo.trim(),
              categoria: categoria?.trim() || "General",
              descripcion: descripcion?.trim() || "",
              autor: autor?.trim() || m.autor,
              anio: anio?.trim() || m.anio || "2026",
              publicado: siguientePublicado,
            }
          : m
      )
    );

    if (sePublicaAhora) {
      registrarEventoCurso(mat.cursoId, {
        servicio: "material",
        accion: "Material publicado",
        detalle: `Se publicó el material "${titulo.trim()}" para los integrantes del curso.`,
        actor,
      });
    }
  }

  function eliminarMaterial(materialId) {
    setMateriales((prev) => prev.filter((m) => m.id !== materialId));
  }

  function agregarEnlace({ titulo, categoria, url, descripcion, autor, anio, publicado }) {
    if (!cursoActivo || !titulo.trim() || !url.trim()) return;
    const subidoPor = personaActiva?.nombre || institucionActiva?.adminsDelegados?.[0]?.nombre || "Integrante";
    const estaPublicado = Boolean(publicado);
    const catLimpia = categoria?.trim() || "General";

    const nuevo = {
      id: `enl_${Date.now()}`,
      cursoId: cursoActivo.id,
      titulo: titulo.trim(),
      categoria: catLimpia,
      url: url.trim(),
      descripcion: descripcion?.trim() || "",
      autor: autor?.trim() || subidoPor,
      anio: anio?.trim() || "2026",
      publicado: estaPublicado,
      subidoPor,
      fecha: `Hoy · ${formatearHoraActual()}`,
    };

    setEnlaces((prev) => [nuevo, ...prev]);

    if (estaPublicado) {
      registrarEventoCurso(cursoActivo.id, {
        servicio: "enlaces",
        accion: "Enlace publicado",
        detalle: `Se publicó el enlace "${nuevo.titulo}".`,
        actor: subidoPor,
      });
    }
  }

  function alternarPublicacionEnlace(enlaceId) {
    const enl = enlaces.find((e) => e.id === enlaceId);
    if (!enl) return;
    const siguienteEstado = !enl.publicado;
    const actor = personaActiva?.nombre || institucionActiva?.adminsDelegados?.[0]?.nombre || "Integrante";

    setEnlaces((prev) =>
      prev.map((e) => (e.id === enlaceId ? { ...e, publicado: siguienteEstado } : e))
    );

    if (siguienteEstado) {
      registrarEventoCurso(enl.cursoId, {
        servicio: "enlaces",
        accion: "Enlace publicado",
        detalle: `Se publicó el enlace "${enl.titulo}" para los integrantes del curso.`,
        actor,
      });
    }
  }

  function editarEnlace(enlaceId, { titulo, categoria, url, descripcion, autor, anio, publicado }) {
    const enl = enlaces.find((e) => e.id === enlaceId);
    if (!enl || !titulo?.trim() || !url?.trim()) return;

    const siguientePublicado = Boolean(publicado);
    const sePublicaAhora = !enl.publicado && siguientePublicado;
    const actor = personaActiva?.nombre || institucionActiva?.adminsDelegados?.[0]?.nombre || "Integrante";

    setEnlaces((prev) =>
      prev.map((e) =>
        e.id === enlaceId
          ? {
              ...e,
              titulo: titulo.trim(),
              categoria: categoria?.trim() || "General",
              url: url.trim(),
              descripcion: descripcion?.trim() || "",
              autor: autor?.trim() || e.autor,
              anio: anio?.trim() || e.anio || "2026",
              publicado: siguientePublicado,
            }
          : e
      )
    );

    if (sePublicaAhora) {
      registrarEventoCurso(enl.cursoId, {
        servicio: "enlaces",
        accion: "Enlace publicado",
        detalle: `Se publicó el enlace "${titulo.trim()}" para los integrantes del curso.`,
        actor,
      });
    }
  }

  function eliminarEnlace(enlaceId) {
    setEnlaces((prev) => prev.filter((e) => e.id !== enlaceId));
  }

  function crearSesionAsistenciaDesdeClaseVirtual(claseObj, autorNombre) {
    if (!claseObj) return;
    const fechaHoy = new Date().toISOString().slice(0, 10);
    const horarioTexto = claseObj.horario ? ` (${claseObj.horario.trim()})` : "";
    const nombreSesion = `${claseObj.titulo.trim()}${horarioTexto}`;

    setAsistencias((prev) => {
      const yaExiste = prev.some(
        (a) => a.cursoId === claseObj.cursoId && a.claseVirtualId === claseObj.id
      );
      if (yaExiste) return prev;

      const nuevaSesion = {
        id: `asi_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        cursoId: claseObj.cursoId,
        claseVirtualId: claseObj.id,
        sesion: nombreSesion,
        horarioSesion: claseObj.horario || "",
        fechaSesion: fechaHoy,
        publicado: true,
        registros: {},
        autor: autorNombre || claseObj.autor || "Clase virtual",
      };
      return [nuevaSesion, ...prev];
    });
  }

  function registrarIngresoClaseVirtual(claseId, personaId) {
    const claseObj = clasesVirtuales.find((c) => c.id === claseId);
    const usuarioId = personaId || personaActiva?.id;
    if (!claseObj || !usuarioId) return;

    const fechaHoy = new Date().toISOString().slice(0, 10);
    const horarioTexto = claseObj.horario ? ` (${claseObj.horario.trim()})` : "";
    const nombreSesion = `${claseObj.titulo.trim()}${horarioTexto}`;

    setAsistencias((prev) => {
      const idx = prev.findIndex(
        (a) => a.cursoId === claseObj.cursoId && a.claseVirtualId === claseObj.id
      );
      if (idx !== -1) {
        return prev.map((a, i) =>
          i === idx
            ? {
                ...a,
                registros: {
                  ...(a.registros || {}),
                  [usuarioId]: "presente",
                },
              }
            : a
        );
      }

      const nuevaSesion = {
        id: `asi_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        cursoId: claseObj.cursoId,
        claseVirtualId: claseObj.id,
        sesion: nombreSesion,
        horarioSesion: claseObj.horario || "",
        fechaSesion: fechaHoy,
        publicado: true,
        registros: {
          [usuarioId]: "presente",
        },
        autor: claseObj.autor || "Clase virtual",
      };
      return [nuevaSesion, ...prev];
    });
  }

  function crearClaseVirtual({ titulo, plataforma, enlace, horario, notas: notasSala }) {
    if (!cursoActivo || !titulo.trim() || !enlace.trim()) return;
    const autor = personaActiva?.nombre || institucionActiva?.adminsDelegados?.[0]?.nombre || "Integrante";
    const nueva = {
      id: `clv_${Date.now()}`,
      cursoId: cursoActivo.id,
      titulo: titulo.trim(),
      plataforma: plataforma?.trim() || "Zoom",
      enlace: enlace.trim(),
      horario: horario?.trim() || cursoActivo.horario || "Por confirmar",
      notas: notasSala?.trim() || "",
      activa: true,
      autor,
    };
    setClasesVirtuales((prev) => [nueva, ...prev]);
    crearSesionAsistenciaDesdeClaseVirtual(nueva, autor);
    registrarEventoCurso(cursoActivo.id, {
      servicio: "clase",
      accion: "Clase virtual configurada",
      detalle: `Se habilitó la sala "${nueva.titulo}" (${nueva.plataforma}).`,
      actor: autor,
    });
  }

  function toggleEstadoClaseVirtual(claseId) {
    const obj = clasesVirtuales.find((c) => c.id === claseId);
    if (!obj) return;
    const siguiente = !obj.activa;
    setClasesVirtuales((prev) =>
      prev.map((c) => (c.id === claseId ? { ...c, activa: siguiente } : c))
    );
    if (siguiente) {
      crearSesionAsistenciaDesdeClaseVirtual(obj, personaActiva?.nombre || obj.autor);
    }
    registrarEventoCurso(obj.cursoId, {
      servicio: "clase",
      accion: siguiente ? "Sala virtual abierta" : "Sala virtual cerrada",
      detalle: `${obj.titulo} pasó a estado ${siguiente ? "DISPONIBLE" : "CERRADA"}.`,
    });
  }

  function crearSesionAsistencia({ sesion, fechaSesion, registros, publicado }) {
    if (!cursoActivo || !sesion.trim()) return;
    const autor = personaActiva?.nombre || institucionActiva?.adminsDelegados?.[0]?.nombre || "Integrante";
    const estaPublicado = Boolean(publicado);
    const nueva = {
      id: `asi_${Date.now()}`,
      cursoId: cursoActivo.id,
      sesion: sesion.trim(),
      fechaSesion: fechaSesion || "2026-12-13",
      publicado: estaPublicado,
      registros: registros || {},
      autor,
    };
    setAsistencias((prev) => [nueva, ...prev]);
    if (estaPublicado) {
      registrarEventoCurso(cursoActivo.id, {
        servicio: "asistencia",
        accion: "Asistencia publicada",
        detalle: `Se publicó la asistencia de "${nueva.sesion}".`,
        actor: autor,
      });
    }
  }

  function alternarPublicacionAsistencia(sesionId) {
    const obj = asistencias.find((a) => a.id === sesionId);
    if (!obj) return;
    const siguiente = !obj.publicado;
    const actor = personaActiva?.nombre || institucionActiva?.adminsDelegados?.[0]?.nombre || "Integrante";
    setAsistencias((prev) =>
      prev.map((a) => (a.id === sesionId ? { ...a, publicado: siguiente } : a))
    );
    if (siguiente) {
      registrarEventoCurso(obj.cursoId, {
        servicio: "asistencia",
        accion: "Asistencia publicada",
        detalle: `Se publicó la asistencia de "${obj.sesion}".`,
        actor,
      });
    }
  }

  function actualizarEstadoAsistenciaEstudiante(sesionId, personaId, nuevoEstado) {
    setAsistencias((prev) =>
      prev.map((a) =>
        a.id === sesionId
          ? {
              ...a,
              registros: {
                ...(a.registros || {}),
                [personaId]: nuevoEstado,
              },
            }
          : a
      )
    );
  }

  function crearTarea({
    titulo,
    instrucciones,
    fechaEntrega,
    horaLimite = "23:59",
    archivo,
    publicado,
  }) {
    if (!cursoActivo || !titulo.trim()) return;
    const autor = personaActiva?.nombre || institucionActiva?.adminsDelegados?.[0]?.nombre || "Integrante";
    const estaPublicado = Boolean(publicado);
    const nueva = {
      id: `tar_${Date.now()}`,
      cursoId: cursoActivo.id,
      titulo: titulo.trim(),
      instrucciones: instrucciones?.trim() || "",
      fechaEntrega: fechaEntrega || "",
      horaLimite: horaLimite || "23:59",
      archivoNombre: archivo ? archivo.name : null,
      archivoTamano: archivo ? formatearTamanoArchivo(archivo.size) : null,
      archivoUrl: archivo ? URL.createObjectURL(archivo) : null,
      publicado: estaPublicado,
      autor,
      entregas: {},
    };
    setTareas((prev) => [nueva, ...prev]);
    if (estaPublicado) {
      registrarEventoCurso(cursoActivo.id, {
        servicio: "tareas",
        accion: "Tarea publicada",
        detalle: `Se publicó la tarea "${nueva.titulo}".`,
        actor: autor,
      });
    }
  }

  function editarTarea(
    tareaId,
    { titulo, instrucciones, fechaEntrega, horaLimite, archivo, publicado }
  ) {
    const tar = tareas.find((t) => t.id === tareaId);
    if (!tar || !titulo?.trim()) return;

    const siguientePublicado = Boolean(publicado);
    const sePublicaAhora = !tar.publicado && siguientePublicado;
    const actor = personaActiva?.nombre || institucionActiva?.adminsDelegados?.[0]?.nombre || "Integrante";

    const datosArchivo = archivo
      ? {
          archivoNombre: archivo.name,
          archivoTamano: formatearTamanoArchivo(archivo.size),
          archivoUrl: URL.createObjectURL(archivo),
        }
      : {};

    setTareas((prev) =>
      prev.map((t) =>
        t.id === tareaId
          ? {
              ...t,
              ...datosArchivo,
              titulo: titulo.trim(),
              instrucciones: instrucciones?.trim() || "",
              fechaEntrega: fechaEntrega ?? t.fechaEntrega ?? "",
              horaLimite: horaLimite || t.horaLimite || "23:59",
              publicado: siguientePublicado,
            }
          : t
      )
    );

    if (sePublicaAhora) {
      registrarEventoCurso(tar.cursoId, {
        servicio: "tareas",
        accion: "Tarea publicada",
        detalle: `Se publicó la tarea "${titulo.trim()}".`,
        actor,
      });
    }
  }

  function alternarPublicacionTarea(tareaId) {
    const obj = tareas.find((t) => t.id === tareaId);
    if (!obj) return;
    const siguiente = !obj.publicado;
    const actor = personaActiva?.nombre || institucionActiva?.adminsDelegados?.[0]?.nombre || "Integrante";
    setTareas((prev) =>
      prev.map((t) => (t.id === tareaId ? { ...t, publicado: siguiente } : t))
    );
    if (siguiente) {
      registrarEventoCurso(obj.cursoId, {
        servicio: "tareas",
        accion: "Tarea publicada",
        detalle: `Se publicó la tarea "${obj.titulo}".`,
        actor,
      });
    }
  }

  function eliminarTarea(tareaId) {
    setTareas((prev) => prev.filter((t) => t.id !== tareaId));
  }

  function enviarEntregaTarea(tareaId, { notaTexto = "", archivo = null } = {}) {
    if (!cursoActivo || !personaActiva) return;
    if (!notaTexto.trim() && !archivo) return;

    setTareas((prev) =>
      prev.map((t) => {
        if (t.id !== tareaId) return t;
        const entregaPrevia = t.entregas?.[personaActiva.id];
        return {
          ...t,
          entregas: {
            ...t.entregas,
            [personaActiva.id]: {
              notaTexto: notaTexto.trim(),
              archivoNombre: archivo ? archivo.name : entregaPrevia?.archivoNombre || null,
              archivoTamano: archivo
                ? formatearTamanoArchivo(archivo.size)
                : entregaPrevia?.archivoTamano || null,
              archivoUrl: archivo
                ? URL.createObjectURL(archivo)
                : entregaPrevia?.archivoUrl || null,
              fechaEntrega: `Hoy · ${formatearHoraActual()}`,
              comentarioDocente: entregaPrevia?.comentarioDocente || "",
            },
          },
        };
      })
    );
  }

  function comentarEntregaTarea(tareaId, estudianteId, comentarioDocente) {
    setTareas((prev) =>
      prev.map((t) => {
        if (t.id !== tareaId || !t.entregas?.[estudianteId]) return t;
        return {
          ...t,
          entregas: {
            ...t.entregas,
            [estudianteId]: {
              ...t.entregas[estudianteId],
              comentarioDocente: comentarioDocente.trim(),
            },
          },
        };
      })
    );
  }

  function crearTest({
    titulo,
    descripcion,
    fechaLimite,
    horaLimite = "23:59",
    duracionMinutos = 30,
    preguntas = [],
    publicado = true,
  }) {
    if (!cursoActivo || !titulo.trim()) return;
    const autor = personaActiva?.nombre || institucionActiva?.adminsDelegados?.[0]?.nombre || "Integrante";
    const estaPublicado = Boolean(publicado);
    const preguntasLimpias = normalizarPreguntasTest(preguntas);

    const nuevo = {
      id: `tst_${Date.now()}`,
      cursoId: cursoActivo.id,
      titulo: titulo.trim(),
      descripcion: descripcion?.trim() || "",
      fechaLimite: fechaLimite || "",
      horaLimite: horaLimite || "23:59",
      duracionMinutos: Math.max(1, Number(duracionMinutos) || 30),
      publicado: estaPublicado,
      autor,
      preguntas: preguntasLimpias,
      intentosIniciados: {},
      respuestasEstudiantes: {},
    };

    setTests((prev) => [nuevo, ...prev]);

    if (estaPublicado) {
      registrarEventoCurso(cursoActivo.id, {
        servicio: "tests",
        accion: "Test publicado",
        detalle: `Se publicó el test "${nuevo.titulo}" (${nuevo.duracionMinutos} min).`,
        actor: autor,
      });
    }
  }

  function editarTest(
    testId,
    {
      titulo,
      descripcion,
      fechaLimite,
      horaLimite = "23:59",
      duracionMinutos = 30,
      preguntas = [],
      publicado = true,
    }
  ) {
    const tst = tests.find((t) => t.id === testId);
    if (!tst || !titulo?.trim()) return;

    const siguientePublicado = Boolean(publicado);
    const sePublicaAhora = !tst.publicado && siguientePublicado;
    const actor = personaActiva?.nombre || institucionActiva?.adminsDelegados?.[0]?.nombre || "Integrante";
    const preguntasLimpias = normalizarPreguntasTest(preguntas);

    setTests((prev) =>
      prev.map((t) =>
        t.id === testId
          ? {
              ...t,
              titulo: titulo.trim(),
              descripcion: descripcion?.trim() || "",
              fechaLimite: fechaLimite ?? t.fechaLimite ?? "",
              horaLimite: horaLimite || t.horaLimite || "23:59",
              duracionMinutos: Math.max(1, Number(duracionMinutos) || 30),
              preguntas: preguntasLimpias,
              publicado: siguientePublicado,
            }
          : t
      )
    );

    if (sePublicaAhora) {
      registrarEventoCurso(tst.cursoId, {
        servicio: "tests",
        accion: "Test publicado",
        detalle: `Se publicó el test "${titulo.trim()}".`,
        actor,
      });
    }
  }

  function alternarPublicacionTest(testId) {
    const obj = tests.find((t) => t.id === testId);
    if (!obj) return;
    const siguiente = !obj.publicado;
    const actor = personaActiva?.nombre || institucionActiva?.adminsDelegados?.[0]?.nombre || "Integrante";
    setTests((prev) =>
      prev.map((t) => (t.id === testId ? { ...t, publicado: siguiente } : t))
    );
    if (siguiente) {
      registrarEventoCurso(obj.cursoId, {
        servicio: "tests",
        accion: "Test publicado",
        detalle: `Se publicó la evaluación "${obj.titulo}".`,
        actor,
      });
    }
  }

  function eliminarTest(testId) {
    setTests((prev) => prev.filter((t) => t.id !== testId));
  }

  function iniciarIntentoTestPersistente(testId) {
    if (!cursoActivo || !personaActiva) return;
    setTests((prev) =>
      prev.map((t) => {
        if (t.id !== testId) return t;
        const yaIniciado = t.intentosIniciados?.[personaActiva.id];
        if (yaIniciado) return t;
        return {
          ...t,
          intentosIniciados: {
            ...(t.intentosIniciados || {}),
            [personaActiva.id]: {
              iniciado: true,
              fechaInicio: `Hoy · ${formatearHoraActual()}`,
            },
          },
        };
      })
    );
  }

  function responderTest(testId, payload) {
    if (!cursoActivo || !personaActiva) return;

    const esObjeto = payload && typeof payload === "object" && !Array.isArray(payload);
    const respuestasPorPregunta = esObjeto ? payload.respuestasPorPregunta || {} : {};
    const enviadoPorTiempo = esObjeto ? Boolean(payload.enviadoPorTiempo) : false;
    const respuestaTextoFallback = !esObjeto ? String(payload || "").trim() : "";

    setTests((prev) =>
      prev.map((t) => {
        if (t.id !== testId) return t;
        return {
          ...t,
          intentosIniciados: {
            ...(t.intentosIniciados || {}),
            [personaActiva.id]: {
              iniciado: true,
              enviado: true,
              fechaInicio:
                t.intentosIniciados?.[personaActiva.id]?.fechaInicio ||
                `Hoy · ${formatearHoraActual()}`,
            },
          },
          respuestasEstudiantes: {
            ...t.respuestasEstudiantes,
            [personaActiva.id]: {
              respuestasPorPregunta,
              puntajesDesarrollo: {},
              respuestaTexto: respuestaTextoFallback,
              enviadoPorTiempo,
              fecha: `Hoy · ${formatearHoraActual()}`,
            },
          },
        };
      })
    );
  }

  function calificarPreguntaDesarrolloTest(testId, estudianteId, preguntaId, puntajeAsignado) {
    const tst = tests.find((t) => t.id === testId);
    const prg = tst?.preguntas?.find((p) => p.id === preguntaId);
    if (!tst || !prg) return;

    const maxPts = Number(prg.puntos) || 1;
    const limpio = Math.min(maxPts, Math.max(0, Number(puntajeAsignado) || 0));

    setTests((prev) =>
      prev.map((t) => {
        if (t.id !== testId || !t.respuestasEstudiantes?.[estudianteId]) return t;
        const respActual = t.respuestasEstudiantes[estudianteId];
        return {
          ...t,
          respuestasEstudiantes: {
            ...t.respuestasEstudiantes,
            [estudianteId]: {
              ...respActual,
              puntajesDesarrollo: {
                ...(respActual.puntajesDesarrollo || {}),
                [preguntaId]: limpio,
              },
            },
          },
        };
      })
    );
  }

  function enviarTestANotas(testId, { publicado = false, escala = "1.0 - 7.0" } = {}) {
    if (!cursoActivo) return;
    const tst = tests.find((t) => t.id === testId);
    if (!tst) return;

    const autor = personaActiva?.nombre || institucionActiva?.adminsDelegados?.[0]?.nombre || "Integrante";
    const escalaElegida = escala || "1.0 - 7.0";
    const preguntasLista = tst.preguntas || [];
    const puntajeMaximo = preguntasLista.reduce((acc, p) => acc + (Number(p.puntos) || 1), 0);

    const estudiantesCurso = (cursoActivo.equipoCurso || []).filter(
      (m) => m.rolCurso === "estudiante"
    );
    const estIds = estudiantesCurso.map((e) => e.personaId);
    const calificacionesCalculadas = {};

    estudiantesCurso.forEach((est) => {
      const resp = tst.respuestasEstudiantes?.[est.personaId];
      if (!resp) {
        calificacionesCalculadas[est.personaId] = null;
        return;
      }

      const mapaResp = resp.respuestasPorPregunta || {};
      const mapaDes = resp.puntajesDesarrollo || {};
      let puntosTotales = 0;

      preguntasLista.forEach((prg) => {
        puntosTotales += calcularPuntajePregunta(prg, mapaResp[prg.id], mapaDes[prg.id]);
      });

      const proporcion =
        puntajeMaximo > 0 ? Math.min(1, Math.max(0, puntosTotales / puntajeMaximo)) : 0;
      calificacionesCalculadas[est.personaId] = convertirProporcionAEscala(
        proporcion,
        escalaElegida
      );
    });

    const nombreEvaluacion = `Test: ${tst.titulo}`;
    const pubBool = Boolean(publicado);

    setNotas((prev) => {
      const idxExistente = prev.findIndex(
        (n) => n.cursoId === cursoActivo.id && n.testOrigenId === tst.id
      );

      let siguienteLista;
      if (idxExistente !== -1) {
        siguienteLista = prev.map((n, i) =>
          i === idxExistente
            ? {
                ...n,
                evaluacion: nombreEvaluacion,
                slug: n.slug || slugEvaluacion(nombreEvaluacion),
                tipoEvaluacion: "normal",
                escala: escalaElegida,
                publicado: pubBool,
                calificaciones: calificacionesCalculadas,
                autor,
              }
            : n
        );
      } else {
        const nuevaEv = {
          id: `not_${Date.now()}`,
          cursoId: cursoActivo.id,
          testOrigenId: tst.id,
          evaluacion: nombreEvaluacion,
          slug: slugEvaluacion(nombreEvaluacion),
          tipoEvaluacion: "normal",
          categoria: "Tests",
          fecha: new Date().toISOString().slice(0, 10),
          escala: escalaElegida,
          observaciones: "",
          formula: "",
          enBlancoComoUno: false,
          esNotaFinal: false,
          protegidaActa: false,
          publicado: pubBool,
          calificaciones: calificacionesCalculadas,
          autor,
        };
        siguienteLista = [nuevaEv, ...prev];
      }

      return recalcularEvaluacionesCalculadasCurso(siguienteLista, cursoActivo.id, estIds);
    });
  }

  function crearVotacion({
    titulo,
    descripcion = "",
    tipoSeleccion = "unica",
    opciones = [],
    publicado = true,
  }) {
    if (!cursoActivo || !titulo.trim()) return;
    const opcionesLimpias = (Array.isArray(opciones) ? opciones : [])
      .map((op, idx) => ({
        id: op.id || `op_${Date.now()}_${idx}`,
        texto: (typeof op === "string" ? op : op.texto || "").trim(),
      }))
      .filter((op) => op.texto.length > 0);

    if (opcionesLimpias.length < 2) return;

    const autor = personaActiva?.nombre || institucionActiva?.adminsDelegados?.[0]?.nombre || "Integrante";
    const estaPublicado = Boolean(publicado);

    const nueva = {
      id: `vot_${Date.now()}`,
      cursoId: cursoActivo.id,
      titulo: titulo.trim(),
      descripcion: descripcion.trim(),
      tipoSeleccion: tipoSeleccion === "multiple" ? "multiple" : "unica",
      opciones: opcionesLimpias,
      votosPorPersona: {},
      publicado: estaPublicado,
      cerrada: false,
      autor,
      fecha: `Hoy · ${formatearHoraActual()}`,
    };

    setVotaciones((prev) => [nueva, ...prev]);

    if (estaPublicado) {
      registrarEventoCurso(cursoActivo.id, {
        servicio: "votaciones",
        accion: "Votación publicada",
        detalle: `Se abrió la votación "${nueva.titulo}".`,
        actor: autor,
      });
    }
  }

  function emitirVoto(votacionId, opcionesIds) {
    if (!personaActiva) return;
    const vot = votaciones.find((v) => v.id === votacionId);
    if (!vot || vot.cerrada || !vot.publicado) return;

    const idsValidas = new Set(vot.opciones.map((o) => o.id));
    const seleccion = (Array.isArray(opcionesIds) ? opcionesIds : [opcionesIds]).filter((id) =>
      idsValidas.has(id)
    );

    if (seleccion.length === 0) return;

    const finales =
      vot.tipoSeleccion === "unica" ? [seleccion[0]] : Array.from(new Set(seleccion));

    setVotaciones((prev) =>
      prev.map((v) => {
        if (v.id !== votacionId) return v;
        return {
          ...v,
          votosPorPersona: {
            ...(v.votosPorPersona || {}),
            [personaActiva.id]: finales,
          },
        };
      })
    );
  }

  function alternarPublicacionVotacion(votacionId) {
    const obj = votaciones.find((v) => v.id === votacionId);
    if (!obj) return;
    const siguiente = !obj.publicado;
    const actor = personaActiva?.nombre || institucionActiva?.adminsDelegados?.[0]?.nombre || "Integrante";

    setVotaciones((prev) =>
      prev.map((v) => (v.id === votacionId ? { ...v, publicado: siguiente } : v))
    );

    if (siguiente) {
      registrarEventoCurso(obj.cursoId, {
        servicio: "votaciones",
        accion: "Votación publicada",
        detalle: `Se publicó la votación "${obj.titulo}".`,
        actor,
      });
    }
  }

  function alternarCierreVotacion(votacionId) {
    const obj = votaciones.find((v) => v.id === votacionId);
    if (!obj) return;
    const siguienteCerrada = !obj.cerrada;
    const actor = personaActiva?.nombre || institucionActiva?.adminsDelegados?.[0]?.nombre || "Integrante";

    setVotaciones((prev) =>
      prev.map((v) => (v.id === votacionId ? { ...v, cerrada: siguienteCerrada } : v))
    );

    registrarEventoCurso(obj.cursoId, {
      servicio: "votaciones",
      accion: siguienteCerrada ? "Votación cerrada" : "Votación reabierta",
      detalle: `${siguienteCerrada ? "Se cerró" : "Se reabrió"} la votación "${obj.titulo}".`,
      actor,
    });
  }

  function eliminarVotacion(votacionId) {
    setVotaciones((prev) => prev.filter((v) => v.id !== votacionId));
  }

  function crearEvaluacionNotas({
    evaluacion,
    tipoEvaluacion = "normal",
    categoria,
    fecha = "",
    escala = "1.0 - 7.0",
    observaciones = "",
    formula = "",
    enBlancoComoUno = false,
    calificaciones = {},
    publicado = false,
  }) {
    if (!cursoActivo || !evaluacion.trim()) return;
    const autor = personaActiva?.nombre || institucionActiva?.adminsDelegados?.[0]?.nombre || "Integrante";
    const estaPublicado = Boolean(publicado);
    const tipoLimpio = tipoEvaluacion === "calculada" ? "calculada" : "normal";
    const catLimpia = categoria?.trim() || "Evaluaciones";
    const tituloLimpio = evaluacion.trim();

    const nueva = {
      id: `not_${Date.now()}`,
      cursoId: cursoActivo.id,
      evaluacion: tituloLimpio,
      slug: slugEvaluacion(tituloLimpio) || `eval_${Date.now()}`,
      tipoEvaluacion: tipoLimpio,
      categoria: catLimpia,
      fecha: fecha || new Date().toISOString().slice(0, 10),
      escala: escala || "1.0 - 7.0",
      observaciones: observaciones?.trim() || "",
      formula: tipoLimpio === "calculada" ? (formula || "").trim() : "",
      enBlancoComoUno: Boolean(enBlancoComoUno),
      esNotaFinal: false,
      protegidaActa: false,
      publicado: estaPublicado,
      calificaciones: tipoLimpio === "normal" ? calificaciones || {} : {},
      autor,
    };

    const estIds = (cursoActivo.equipoCurso || [])
      .filter((m) => m.rolCurso === "estudiante")
      .map((m) => m.personaId);

    setNotas((prev) =>
      recalcularEvaluacionesCalculadasCurso([nueva, ...prev], cursoActivo.id, estIds)
    );

    if (estaPublicado) {
      registrarEventoCurso(cursoActivo.id, {
        servicio: "notas",
        accion: "Evaluación publicada en Notas",
        detalle: `Se publicó "${nueva.evaluacion}" (${nueva.categoria}).`,
        actor: autor,
      });
    }
  }

  function editarEvaluacionNotas(
    notaId,
    {
      evaluacion,
      tipoEvaluacion,
      categoria,
      fecha,
      escala,
      observaciones,
      formula,
      enBlancoComoUno,
      publicado,
    }
  ) {
    const objetivo = notas.find((n) => n.id === notaId);
    if (!objetivo) return;

    const autor = personaActiva?.nombre || institucionActiva?.adminsDelegados?.[0]?.nombre || "Integrante";
    const tituloFinal = objetivo.esNotaFinal
      ? objetivo.evaluacion
      : (evaluacion || objetivo.evaluacion).trim();
    const tipoFinal = objetivo.esNotaFinal
      ? "calculada"
      : tipoEvaluacion === "calculada"
      ? "calculada"
      : "normal";

    const cursoObj = cursos.find((c) => c.id === objetivo.cursoId);
    const estIds = (cursoObj?.equipoCurso || [])
      .filter((m) => m.rolCurso === "estudiante")
      .map((m) => m.personaId);

    setNotas((prev) => {
      const actualizada = prev.map((n) =>
        n.id === notaId
          ? {
              ...n,
              evaluacion: tituloFinal,
              slug: n.esNotaFinal ? n.slug : slugEvaluacion(tituloFinal) || n.slug,
              tipoEvaluacion: tipoFinal,
              categoria: (categoria ?? n.categoria).trim() || "Evaluaciones",
              fecha: fecha ?? n.fecha,
              escala: escala ?? n.escala,
              observaciones:
                observaciones !== undefined ? observaciones.trim() : n.observaciones,
              formula:
                tipoFinal === "calculada"
                  ? formula !== undefined
                    ? formula.trim()
                    : n.formula
                  : "",
              enBlancoComoUno:
                enBlancoComoUno !== undefined ? Boolean(enBlancoComoUno) : n.enBlancoComoUno,
              publicado: publicado !== undefined ? Boolean(publicado) : n.publicado,
              autor,
            }
          : n
      );

      return recalcularEvaluacionesCalculadasCurso(actualizada, objetivo.cursoId, estIds);
    });
  }

  function eliminarEvaluacionNotas(notaId) {
    const objetivo = notas.find((n) => n.id === notaId);
    if (!objetivo || objetivo.esNotaFinal || objetivo.protegidaActa) return;

    const cursoObj = cursos.find((c) => c.id === objetivo.cursoId);
    const estIds = (cursoObj?.equipoCurso || [])
      .filter((m) => m.rolCurso === "estudiante")
      .map((m) => m.personaId);

    setNotas((prev) => {
      const filtradas = prev.filter((n) => n.id !== notaId);
      return recalcularEvaluacionesCalculadasCurso(filtradas, objetivo.cursoId, estIds);
    });
  }

  function actualizarCalificacionEvaluacion(notaId, estudianteId, valorNota) {
    let limpia = null;
    if (valorNota !== "" && valorNota !== null && valorNota !== undefined) {
      if (typeof valorNota === "number" && !Number.isNaN(valorNota)) {
        limpia = valorNota;
      } else {
        const str = String(valorNota).trim();
        const num = Number(str.replace(",", "."));
        limpia = Number.isNaN(num) ? str : num;
      }
    }

    setNotas((prev) => {
      const objetivo = prev.find((n) => n.id === notaId);
      if (!objetivo || objetivo.tipoEvaluacion === "calculada") return prev;

      const actualizadas = prev.map((n) =>
        n.id === notaId
          ? {
              ...n,
              calificaciones: {
                ...(n.calificaciones || {}),
                [estudianteId]: limpia,
              },
            }
          : n
      );

      const cursoObj = cursos.find((c) => c.id === objetivo.cursoId);
      const estIds = (cursoObj?.equipoCurso || [])
        .filter((m) => m.rolCurso === "estudiante")
        .map((m) => m.personaId);

      return recalcularEvaluacionesCalculadasCurso(actualizadas, objetivo.cursoId, estIds);
    });
  }

  function alternarPublicacionNotas(notaId) {
    const obj = notas.find((n) => n.id === notaId);
    if (!obj) return;
    const siguiente = !obj.publicado;
    const actor = personaActiva?.nombre || institucionActiva?.adminsDelegados?.[0]?.nombre || "Integrante";
    setNotas((prev) =>
      prev.map((n) => (n.id === notaId ? { ...n, publicado: siguiente } : n))
    );
    if (siguiente) {
      registrarEventoCurso(obj.cursoId, {
        servicio: "notas",
        accion: "Evaluación publicada",
        detalle: `Se publicó "${obj.evaluacion}" en Notas.`,
        actor,
      });
    }
  }

  function cerrarActaCurso(registrosCalculados) {
    const targetCursoId = cursoActivo?.id || "cur_1";
    const actor = personaActiva?.nombre || institucionActiva?.adminsDelegados?.[0]?.nombre || "Encargado";
    setActas((prev) => {
      const existe = prev.some((a) => a.cursoId === targetCursoId);
      if (existe) {
        return prev.map((a) =>
          a.cursoId === targetCursoId
            ? {
                ...a,
                estado: "cerrada",
                cerradaPor: actor,
                fechaCierre: `Hoy · ${formatearHoraActual()}`,
                registros: registrosCalculados,
                enviadosIndividuales: [],
              }
            : a
        );
      }
      return [
        ...prev,
        {
          id: `act_${Date.now()}`,
          cursoId: targetCursoId,
          estado: "cerrada",
          cerradaPor: actor,
          fechaCierre: `Hoy · ${formatearHoraActual()}`,
          registros: registrosCalculados,
          enviadosIndividuales: [],
        },
      ];
    });
    registrarEventoCurso(targetCursoId, {
      servicio: "acta",
      accion: "Acta del curso enviada",
      detalle: `Se envió el acta completa de ${cursoActivo?.codigo || targetCursoId} (${
        cursoActivo?.seccion || ""
      }).`,
      actor,
    });
  }

  function reabrirActaCurso() {
    const targetCursoId = cursoActivo?.id || "cur_1";
    setActas((prev) => {
      const existe = prev.some((a) => a.cursoId === targetCursoId);
      if (existe) {
        return prev.map((a) =>
          a.cursoId === targetCursoId
            ? {
                ...a,
                estado: "borrador",
                cerradaPor: null,
                fechaCierre: null,
                enviadosIndividuales: [],
              }
            : a
        );
      }
      return [
        ...prev,
        {
          id: `act_${Date.now()}`,
          cursoId: targetCursoId,
          estado: "borrador",
          cerradaPor: null,
          fechaCierre: null,
          registros: [],
          enviadosIndividuales: [],
        },
      ];
    });
  }

  function toggleEnvioIndividualActa(personaId, enviar = true) {
    const targetCursoId = cursoActivo?.id || "cur_1";
    if (!personaId) return;
    setActas((prev) => {
      const existe = prev.some((a) => a.cursoId === targetCursoId);
      if (!existe) {
        return [
          ...prev,
          {
            id: `act_${Date.now()}`,
            cursoId: targetCursoId,
            estado: "borrador",
            cerradaPor: null,
            fechaCierre: null,
            registros: [],
            enviadosIndividuales: enviar ? [personaId] : [],
          },
        ];
      }
      return prev.map((a) => {
        if (a.cursoId !== targetCursoId) return a;
        const actuales = Array.isArray(a.enviadosIndividuales) ? a.enviadosIndividuales : [];
        const siguientes = enviar
          ? Array.from(new Set([...actuales, personaId]))
          : actuales.filter((id) => id !== personaId);
        return {
          ...a,
          enviadosIndividuales: siguientes,
        };
      });
    });
  }

  const historialCurso = historial.filter((h) => h.cursoId === cursoActivo?.id);
  const actaCurso = actas.find((a) => a.cursoId === cursoActivo?.id) || {
    cursoId: cursoActivo?.id,
    estado: "borrador",
    cerradaPor: null,
    fechaCierre: null,
    registros: [],
    enviadosIndividuales: [],
  };

  return (
    <AuthContext.Provider
      value={{
        modoGlobal,
        setModoGlobal,
        instituciones,
        institucionActiva,
        setInstitucionActiva: (inst) => {
          setInstitucionActivaId(inst.id);
          setCursoSeleccionadoId(null);
          const primeraPersona = personas.find((p) => p.institucionId === inst.id);
          if (primeraPersona) setPersonaActivaId(primeraPersona.id);
        },
        personasDeInstitucion,
        personaActiva,
        setPersonaActivaId,
        usuarioFirebase,
        iniciarSesionConFirebase,
        registrarCuentaConFirebase,
        enviarCorreoRecuperacionFirebase,
        cerrarSesionFirebase,
        cursosDeInstitucion,
        cursos,
        cursoActivo,
        setCursoSeleccionadoId,
        esAdminDeInstitucionActiva,
        rolEnCurso,
        permisosEnCurso,
        novedadesCurso: novedades.filter((n) => n.cursoId === cursoActivo?.id),
        hilosCurso: hilosForo.filter((h) => h.cursoId === cursoActivo?.id),
        correosCurso: correos.filter((c) => c.cursoId === cursoActivo?.id),
        materialesCurso: materiales.filter((m) => m.cursoId === cursoActivo?.id),
        enlacesCurso: enlaces.filter((e) => e.cursoId === cursoActivo?.id),
        clasesCurso: clasesVirtuales.filter((c) => c.cursoId === cursoActivo?.id),
        asistenciasCurso: asistencias.filter((a) => a.cursoId === cursoActivo?.id),
        tareasCurso: tareas.filter((t) => t.cursoId === cursoActivo?.id),
        testsCurso: tests.filter((t) => t.cursoId === cursoActivo?.id),
        votacionesCurso: votaciones.filter((v) => v.cursoId === cursoActivo?.id),
        notasCurso: notas.filter((n) => n.cursoId === cursoActivo?.id),
        actaCurso,
        historialCurso,
        resetearDatosPrueba,
        registrarEventoCurso,
        publicarNovedad,
        crearHiloForo,
        responderHiloForo,
        enviarCorreoCurso,
        subirMaterial,
        alternarPublicacionMaterial,
        editarMaterial,
        eliminarMaterial,
        agregarEnlace,
        alternarPublicacionEnlace,
        editarEnlace,
        eliminarEnlace,
        crearClaseVirtual,
        toggleEstadoClaseVirtual,
        registrarIngresoClaseVirtual,
        crearSesionAsistencia,
        alternarPublicacionAsistencia,
        actualizarEstadoAsistenciaEstudiante,
        crearTarea,
        editarTarea,
        alternarPublicacionTarea,
        eliminarTarea,
        enviarEntregaTarea,
        comentarEntregaTarea,
        crearTest,
        editarTest,
        alternarPublicacionTest,
        eliminarTest,
        iniciarIntentoTestPersistente,
        responderTest,
        calificarPreguntaDesarrolloTest,
        enviarTestANotas,
        crearVotacion,
        emitirVoto,
        alternarPublicacionVotacion,
        alternarCierreVotacion,
        eliminarVotacion,
        crearEvaluacionNotas,
        editarEvaluacionNotas,
        eliminarEvaluacionNotas,
        actualizarCalificacionEvaluacion,
        alternarPublicacionNotas,
        cerrarActaCurso,
        reabrirActaCurso,
        toggleEnvioIndividualActa,
        agregarInstitucion,
        toggleEstadoInstitucion,
        agregarAdminDelegado,
        quitarAdminDelegado,
        actualizarConfigInstitucion,
        crearCurso,
        eliminarCurso,
        registrarPersona,
        actualizarPerfilPersona,
        asignarRolEnCurso,
        toggleServicioCurso,
        agregarIntegrantePorNombreORut,
        quitarIntegranteCurso,
        togglePermisoIntegrante,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);