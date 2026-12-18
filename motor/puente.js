/* ==========================================================================
   LLAVES, PUENTE Y PREGUNTAS
   ========================================================================== */

/* Tres preguntas al azar del nivel de la cueva. */
const escogerPreguntas = (nivel) => {
  const lista =
    PREGUNTAS[["", "secuencias", "bucles", "condiciones", "funciones", "variables"][nivel]];
  return [...lista]
    .sort(() => Math.random() - 0.5)
    .slice(0, 3)
    .map((p) => (typeof p == "function" ? p() : p));
};
/* ---------- cuevas, guardianes y faro ---------- */
/* ---------- cuevas, guardianes y faro ---------- */

/* Lienzos de la elección de personaje, el puente y el arco. */
const lienzoPersonaje = $("#mc");
const lienzoCueva = $("#cc");
const lienzoArco = $("#bc");

/* Al tocar una cueva: pide la llave, hace las preguntas o entra. */
function tocarCueva(c) {
  const q = idCueva(c);
  const antes = c && !cuevaLista(c - 1);
  if (c && !partida.puentes[q] && !partida.modoDocente && (antes || !partida.llaves[q]))
    return abrirTarjeta(
      "Está cerrada",
      partida.llaves[q]
        ? `<p>Ya tienes la llave de la cueva ${c + 1}. Primero termina la cueva ${c}.</p>`
        : `<p>La cueva ${c + 1} necesita una llave. Está escondida en un arbusto: golpéalos para buscar.${antes ? ` También tienes que terminar la cueva ${c}.` : " Tomás puede darte una pista."}</p>`,
      [["Entendido", null, 1]],
    );
  if (c && !partida.puentes[q]) return entrarPuente(c);
  const i = cueva(c).salas.findIndex((r, j) => !r.libre && partida.resueltas[idSala(c, j)] == null);
  entrarSala(c, i < 0 ? 0 : i);
}

/* Al tocar el faro: pide las brasas o empieza el tiro con arco. */
function tocarFaro() {
  if (brasas() < 6 && !partida.modoDocente)
    return abrirTarjeta(
      "El faro está apagado",
      `<p>Faltan ${6 - brasas()} brasas para encenderlo. Cada cueva de la isla guarda una.</p>`,
      [["Seguir buscando", null, 1]],
    );
  empezarArco();
}
let cuevaPuente = 0,
  preguntaActual = 0,
  animo = "",
  momentoCruce = 0,
  tablas = [0, 0, 0],
  preguntasHoy = [];

/* Empieza la escena del puente. */
function entrarPuente(s) {
  cuevaPuente = s;
  cuevaActual = s;
  preguntaActual = 0;
  momentoCruce = 0;
  animo = "";
  tablas = [0, 0, 0];
  preguntasHoy = escogerPreguntas(s);
  mostrarPantalla("cave");
  sonar(147, 131);
  hacerPregunta();
}

/* Muestra una pregunta y revisa la respuesta. */
function hacerPregunta() {
  const { pregunta: q, opciones: o, pista: h } = preguntasHoy[preguntaActual],
    a = $("#ask"),
    os = o.map((x, i) => [x, i]).sort(() => Math.random() - 0.5);
  a.innerHTML = `<p>${preguntaActual ? "" : "«Soy " + MUNDO[islaActual].guardian + " y cuido este puente. Tres respuestas, tres tablas.» "}${q}</p>${os.map(([x, i]) => `<button data-i="${i}">${x}</button>`).join("")}<p class="hintl"></p>`;
  a.querySelectorAll("button").forEach(
    (b) =>
      (b.onclick = () => {
        if (b.dataset.i == "0") {
          animo = "si";
          tablas[preguntaActual] = performance.now();
          sonar(392, 523, 659);
          a.querySelectorAll("button").forEach((k) => (k.disabled = k !== b));
          b.style.cssText = "background:var(--sun);color:var(--dk)";
          b.onclick = null;
          const z = cuevaPuente;
          setTimeout(() => {
            if (pantalla != "cave" || cuevaPuente != z) return;
            animo = "";
            if (++preguntaActual < 3) hacerPregunta();
            else {
              partida.puentes[idCueva(cuevaPuente)] = 1;
              guardar();
              animo = "si";
              a.innerHTML =
                '<p>«Pensaste bien. El puente está completo: puedes pasar.»</p><button class="go" id="goc" style="background:var(--sun)">Cruzar el puente</button>';
              $("#goc").onclick = () => {
                if (momentoCruce) return;
                momentoCruce = performance.now();
                sonar(262, 330, 392);
                setTimeout(
                  () => {
                    if (pantalla == "cave") entrarSala(z, 0);
                  },
                  sinAnimacion ? 300 : 2100,
                );
              };
            }
          }, 900);
        } else {
          animo = "no";
          b.disabled = true;
          sonar(196, 185);
          a.querySelector(".hintl").textContent = "«Mmm, no. " + h + "»";
        }
      }),
  );
}

/* Dibuja la cueva, el puente y al guardián. */
function dibujarPuente(t) {
  const q = MUNDO[islaActual].colores.cueva,
    c = lienzoCueva.getContext("2d"),
    w = lienzoCueva.width,
    h = lienzoCueva.height,
    k = Math.max(w / 400, Math.min(h / 260, w / 356)),
    ox = (w - 400 * k) / 2,
    oy = h - 262 * k;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = q[0];
  c.fillRect(0, 0, w, h);
  c.setTransform(k, 0, 0, k, ox, oy);
  forma(c, q[1], "M-100-400H500V120Q420 40 330 70 200 10 90 66 10 50-100 120Z");
  forma(
    c,
    q[2],
    "M-100-400H500V10L470 50 450 12 410 70 384 14 330 40 300 4 250 34 226 0 180 44 150 6 110 60 84 12 40 48 14 8-30 60-100 10Z",
  );
  ovalo(c, 350, 120, 58, 70, "#ffe27a22");
  forma(c, "#062a32", "M320 176V120q30-44 60 0v56Z");
  forma(c, "#ffce3a55", "M328 176V124q22-32 44 0v52Z");
  forma(c, "#03181d", "M110 176H290V300H110Z");
  ovalo(c, 200, 262, 80, 16, "#ff7a5933");
  forma(c, q[3], "M-100 176H118l-10 30 8 34-12 60H-100ZM282 176H500v124H296l-10-50 8-40Z");
  forma(c, q[4], "M-100 170H120v12H-100ZM280 170H500v12H280Z");
  trazo(c, "#7b4a35", 4, "M116 172V142M284 172V142");
  trazo(c, "#b98a5a", 3, "M116 146Q200 172 284 146");
  for (let i = 0; i < 3; i++) {
    const a = tablas[i] ? Math.min(1, (t - tablas[i]) / 450) : 0;
    if (!a) continue;
    c.globalAlpha = a;
    c.save();
    c.translate(0, (1 - a) * -40);
    c.fillStyle = "#b98a5a";
    c.fillRect(120 + i * 54, 172, 52, 9);
    c.fillStyle = "#7b4a35";
    c.fillRect(120 + i * 54, 181, 52, 4);
    c.restore();
    c.globalAlpha = 1;
  }
  const g = momentoCruce ? Math.min(1, (t - momentoCruce) / (sinAnimacion ? 1 : 2000)) : 0,
    og = g * 46;
  enCasilla(c, 272 + og, 76, 104, (c) =>
    dibujarGuardian(c, t, animo, MUNDO[islaActual].colores.guardian),
  );
  enCasilla(c, 26 + g * 300, 100, 76, (c) => dibujarPersonaje(c, 1, g > 0 && g < 1, 0, t));
}
