/* ==========================================================================
   GUARDAR EL AVANCE Y SONIDOS
   ========================================================================== */

/* Nombre con el que el navegador guarda la partida. Si lo cambias, todos empiezan de cero. */
const CLAVE = "runa-mundo-2";
/* Todo lo que se guarda del jugador. */
let partida = {
  nombre: "Runa",
  animal: null,
  color: 0,
  creado: 0,
  llaves: {},
  puentes: {},
  resueltas: {},
  faros: {},
  capas: {},
  capaPuesta: null,
  vistos: {},
  modoDocente: false,
  sinSonido: false,
  programas: {},
  isla: 0,
  barco: null,
  nombreDiploma: "",
  fechaFinal: "",
};
try {
  Object.assign(partida, JSON.parse(localStorage.getItem(CLAVE) || "{}"));
} catch (e) {}

/* Guarda la partida en el navegador. */
const guardar = () => {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(partida));
  } catch (e) {}
};

/* Datos de una cueva de la isla actual (0 a 5). */
const cueva = (c) => MUNDO[islaActual].cuevas[c];

/* Código con el que se guarda una sala, por ejemplo «2.3-1». */
const idSala = (c, i, q = islaActual) => q + "." + c + "-" + i;

/* Código con el que se guarda una cueva, por ejemplo «2.3». */
const idCueva = (c, q = islaActual) => q + "." + c;

/* Evita que un nombre escrito por el jugador dañe la página. */
const textoSeguro = (x) => x.replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt() + ";");

/* ¿Están resueltas todas las salas de la cueva? */
const cuevaLista = (c, q = islaActual) =>
  MUNDO[q].cuevas[c].salas.every((r, i) => r.libre || partida.resueltas[idSala(c, i, q)] != null);

/* Cuántas cuevas están listas en una isla (0 a 6). */
const brasas = (q = islaActual) => [0, 1, 2, 3, 4, 5].filter((c) => cuevaLista(c, q)).length;

/* ¿Ya se encendió el faro de la isla? */
const faroEncendido = (q = islaActual) => !!partida.faros[q];

/* Cuántos faros hay encendidos en todo el mar. */
const farosEncendidos = () => MUNDO.filter((_, q) => faroEncendido(q)).length;

/* ¿Se puede entrar a esta sala desde el menú? */
const salaAbierta = (c, i, q = islaActual) =>
  partida.modoDocente ||
  partida.resueltas[idSala(c, i, q)] != null ||
  ((c == 0 || partida.puentes[idCueva(c, q)]) &&
    (i == 0 || partida.resueltas[idSala(c, i - 1, q)] != null));

/* La capa que lleva puesta el jugador (null si ninguna). */
const capaActual = () => (partida.capas[partida.capaPuesta] && MUNDO[partida.capaPuesta]?.capa) || null;

/* ¿La capa puesta da este poder? */
const tienePoder = (p) => capaActual()?.poder == p;

/* Cuántos corazones caben. */
const corazonesMaximos = () => (tienePoder("corazon") ? 4 : 3);
let audio;
/* Toca notas seguidas. Cada número es una frecuencia: más alto, más agudo. */
const sonar = (...n) => {
  if (partida.sinSonido) return;
  try {
    audio ??= new AudioContext();
    audio.resume();
    n.forEach((f, i) => {
      const o = audio.createOscillator(),
        g = audio.createGain(),
        t = audio.currentTime + i * 0.09;
      o.type = "triangle";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      o.connect(g).connect(audio.destination);
      o.start(t);
      o.stop(t + 0.17);
    });
  } catch (e) {}
};
