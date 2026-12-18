/* ==========================================================================
   LOS BLOQUES Y SUS NOMBRES

   Lista de bloques, condiciones y colores de pintura.
   Para agregar un bloque nuevo: ponlo en BLOQUES, dale nombre para las soluciones
   y escribe qué hace en la función «ejecutar» de motor/programas.js.
   ========================================================================== */

/* Atajo para buscar un elemento de la página: $('#run') es el que tiene id="run". */
const $ = (s) => document.querySelector(s);

/* Cuánto cambia la columna al avanzar en cada dirección: 0 arriba, 1 derecha, 2 abajo, 3 izquierda. */
const DX = [0, 1, 0, -1];
const DY = [-1, 0, 1, 0];

/* true si la persona pidió menos movimiento en los ajustes de su teléfono. */
const sinAnimacion = matchMedia("(prefers-reduced-motion:reduce)").matches;

/* Los bloques, con el nombre que se usa para escribir soluciones en 2-ejercicios.js. */
const avanzar = { tipo: "A" };
const izquierda = { tipo: "I" };
const derecha = { tipo: "D" };
const mediaVuelta = { tipo: "U" };
const golpear = { tipo: "G" };
const usarTruco = { tipo: "T" };

/* Bloques que llevan otros adentro o un número. */
const repetir = (numero, ...dentro) => ({ tipo: "R", numero, dentro });
const hastaLaBrasa = (...dentro) => ({ tipo: "H", dentro });
const si = (condicion, ...dentro) => ({ tipo: "S", condicion, dentro });
const siOSiNo = (condicion, dentro, siNo) => ({ tipo: "E", condicion, dentro, siNo });
const pasosIgualA = (numero) => ({ tipo: "V", numero });
const cambiarPasos = (numero) => ({ tipo: "W", numero });
const pintarDe = (numero) => ({ tipo: "C", numero });

/* Preguntas que puede hacer el bloque «Si». Cada una: [texto en el bloque, texto en Python]. La respuesta se calcula en «mirar» (programas.js). */
const CONDICIONES = {
  enemigo: ["hay enemigo adelante", "enemigo_adelante()"],
  libre: ["hay camino adelante", "camino_adelante()"],
  der: ["hay camino a la derecha", "camino_derecha()"],
  izq: ["hay camino a la izquierda", "camino_izquierda()"],
};

/* Dibuja el icono de un bloque a partir de un trazo SVG. */
const icono = (d) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="#062a32" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

/* Los bloques que ve el jugador: letra: [nombre, color, dibujo]. La acción de cada letra está en «ejecutar» (programas.js). */
const BLOQUES = {
  A: ["Avanzar", "--sun", icono("M12 20V4M5 11l7-7 7 7")],
  I: ["Izquierda", "--sun", icono("M19 20v-6a5 5 0 0 0-5-5H4M9 4L4 9l5 5")],
  D: ["Derecha", "--sun", icono("M5 20v-6a5 5 0 0 1 5-5h10M15 4l5 5-5 5")],
  G: ["Golpear", "--sun", icono("M5 19L17 7M14 4l6 6M4 14l6 6")],
  U: ["Media vuelta", "--sun", icono("M6 20V9a5 5 0 0 1 10 0v9M11 14l5 5 5-5")],
  C: ["Color", "--sky", icono("M12 3q7 8 7 12a7 7 0 0 1-14 0q0-4 7-12Z")],
  R: ["Repetir", "--coral", icono("M20 12a8 8 0 1 1-3-6M20 3v5h-5")],
  H: ["Hasta la brasa", "--coral", icono("M6 21V4l12 4-12 4")],
  S: ["Si", "--pink", icono("M12 3l9 9-9 9-9-9Z")],
  E: ["Si / si no", "--pink", icono("M12 21v-7L5 7M12 14l7-7M5 12V7h5M14 7h5v5")],
  T: ["Truco", "--sky", icono("M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z")],
  V: ["pasos =", "--lime", icono("M5 9h14M5 15h14")],
  W: ["Cambiar pasos", "--lime", icono("M12 4v10M7 9h10M7 20h10")],
};

/* Colores del bloque «Color» del sapo: [nombre, color, sombra]. */
const PINTURAS = [
  ["Sol", "#ffce3a", "#e79b22"],
  ["Coral", "#ff8a6b", "#d9573a"],
  ["Cielo", "#6cc7f2", "#3590c4"],
  ["Musgo", "#b4dd6c", "#75a838"],
  ["Uva", "#b79af2", "#7f5fcb"],
  ["Nube", "#f5f1e6", "#beb7a2"],
];
