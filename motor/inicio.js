/* ==========================================================================
   ELEGIR PERSONAJE, CONTROLES Y ARRANQUE
   ========================================================================== */

/* Pone el animal elegido en la portada. */
const pintarPortada = () =>
  $("#retratoPortada").setAttribute("href", retrato(partida.animal || 0, partida.color || 0, 1));

/* Botones de animales y colores. */
const pintarOpciones = () => {
  const k = partida.animal || 0,
    b = (q, i, p, on) =>
      `<button type="button" data-i="${i}" aria-pressed="${on}"><img src="${p}" alt="">${q.nombre}</button>`;
  $("#kinds").innerHTML = ANIMALES.map((q, i) =>
    b(q, i, retrato(i, i == k ? partida.color : 0), i == k),
  ).join("");
  $("#tones").innerHTML = ANIMALES[k].colores
    .map((q, i) => b(q, i, retrato(k, i), i == partida.color))
    .join("");
};

/* Qué pasa al tocar un animal o un color. */
const alElegir = (id, f) =>
  ($(id).onclick = (e) => {
    const b = e.target.closest("[data-i]");
    if (!b) return;
    f(+b.dataset.i);
    guardar();
    pintarPortada();
    pintarOpciones();
    $(id).children[b.dataset.i].focus();
    sonar(392 + b.dataset.i * 70);
  });
alElegir("#kinds", (i) => {
  if (i !== partida.animal) partida.color = 0;
  partida.animal = i;
});
alElegir("#tones", (i) => {
  partida.animal ??= 0;
  partida.color = i;
});

/* Guarda el nombre del personaje. */
const guardarNombre = () => {
  partida.nombre = $("#pname").value.trim().slice(0, 12) || "Runa";
  partida.creado = 1;
  partida.animal ??= 0;
  guardar();
};
$("#mform").onsubmit = (e) => {
  e.preventDefault();
  guardarNombre();
  $("#pname").blur();
  continuar();
};

/* Vuelve a donde estaba el jugador. */
const continuar = () => {
  if (partida.barco) {
    cambiarIsla(partida.isla || 0);
    tema = MUNDO[islaActual];
    mostrarPantalla("sea");
  } else desembarcar(partida.isla || 0, !partida.vistos.i0);
};

/* El animal que gira al elegir personaje. */
function dibujarEleccion(t) {
  const c = lienzoPersonaje.getContext("2d"),
    w = lienzoPersonaje.width,
    h = lienzoPersonaje.height,
    s = Math.min(w, h) * 0.8;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = "#6cb45a";
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#66ad55";
  for (let i = 0; i < 12; i++) if (i % 2) c.fillRect((i * s) / 2, 0, s / 2, h);
  enCasilla(c, w / 2 - s / 2, h * 0.55 - s / 2, s, (c) =>
    dibujarPersonaje(c, sinAnimacion ? 2 : [2, 1, 2, 3][Math.floor(t / 1400) % 4], false, 0, t),
  );
}
/* ---------- controles ---------- */
$("#start").onclick = () => {
  sonar(392, 523, 659);
  if (!partida.creado || partida.animal == null) return mostrarPantalla("make");
  continuar();
};
$("#openBook0").onclick = $("#openBook").onclick = abrirMenuIslas;
$("#snd").onclick = () => {
  partida.sinSonido = !partida.sinSonido;
  guardar();
  actualizarAvisos();
  sonar(523);
};
$("#back").onclick = () => volverALaIsla();
$("#act").onpointerdown = (e) => {
  e.preventDefault();
  botonAccion();
};
$("#act").onclick = (e) => {
  if (e.detail == 0) botonAccion();
};
const elementoCruceta = $("#pad");

/* Calcula la dirección según dónde está el dedo. */
const moverCruceta = (e) => {
  const r = elementoCruceta.getBoundingClientRect(),
    x = e.clientX - r.left - r.width / 2,
    y = e.clientY - r.top - r.height / 2;
  if (Math.hypot(x, y) > 10) cruceta = Math.abs(x) > Math.abs(y) ? (x > 0 ? 1 : 3) : y > 0 ? 2 : 0;
};
elementoCruceta.onpointerdown = (e) => {
  e.preventDefault();
  elementoCruceta.setPointerCapture(e.pointerId);
  moverCruceta(e);
};
elementoCruceta.onpointermove = (e) => {
  if (elementoCruceta.hasPointerCapture(e.pointerId)) moverCruceta(e);
};
elementoCruceta.onpointerup = elementoCruceta.onpointercancel = () => (cruceta = -1);
document.oncontextmenu = (e) => {
  if (e.target.closest("#world,#room,#bow")) e.preventDefault();
};
onkeydown = (e) => {
  if (tarjetaAbierta) {
    if (e.key == "Escape") cerrarTarjeta();
    return;
  }
  if (pantalla == "bow") {
    if (e.key == " " || e.key.startsWith("Arrow")) {
      if (e.target.tagName == "BUTTON") return;
      e.preventDefault();
      teclasArco[e.key] = 1;
    }
    return;
  }
  if (pantalla != "world" && pantalla != "sea") return;
  const k = e.key.length == 1 ? e.key.toLowerCase() : e.key;
  if (k == " ") {
    if (!e.repeat && e.target.tagName != "BUTTON") {
      e.preventDefault();
      botonAccion();
    }
  } else if (k.startsWith("Arrow") || "wasd".includes(k)) {
    e.preventDefault();
    teclas[k] = 1;
  }
};
onkeyup = (e) => {
  if (e.key == " " && teclasArco[" "] && pantalla == "bow") soltarFlecha(performance.now());
  delete teclasArco[e.key];
  delete teclas[e.key.length == 1 ? e.key.toLowerCase() : e.key];
};
onblur = () => {
  teclas = {};
  teclasArco = {};
  cruceta = -1;
};
$("#pal").onclick = (e) => {
  const b = e.target.closest("[data-t]");
  if (b) agregarBloque(b.dataset.t);
};
$("#run").onclick = () => {
  if (corriendo) {
    detener();
    resaltarBloques();
    decir(sala.texto);
    return;
  }
  if (ejecucion) {
    corriendo = true;
    proximoPaso = 0;
    actualizarBoton();
    return;
  }
  if (prepararEjecucion()) {
    corriendo = true;
    proximoPaso = performance.now() + 250;
    actualizarBoton();
  }
};
$("#step").onclick = () => {
  corriendo = false;
  actualizarBoton();
  if (!ejecucion && !prepararEjecucion()) return;
  darUnPaso(performance.now());
};
$("#speed").onclick = () => {
  rapido = !rapido;
  $("#speed").textContent = rapido ? "Normal" : "Rápido";
};
$("#undo").onclick = () => {
  programa = JSON.parse(historial.pop());
  cursor = { l: programa.main, i: programa.main.length };
  seleccionado = null;
  guardarPrograma();
  detener();
  pintarPrograma();
};
$("#del").onclick = () =>
  editarPrograma(() => {
    const i = cursor.l.indexOf(seleccionado);
    cursor.l.splice(i, 1);
    cursor.i = i;
    seleccionado = cursor.l[i - 1] || null;
  });
$("#up").onclick = () => moverBloque(-1);
$("#down").onclick = () => moverBloque(1);
$("#hint").onclick = () =>
  abrirTarjeta(
    "Pista",
    `<p>${sala.pista}</p>${intentosFallidos >= 3 || partida.modoDocente || cuevaActual === 0 ? "" : "<p>Después de tres intentos fallidos podrás ver una solución aquí.</p>"}`,
    [
      ["Volver a la sala", null, 1],
      ["Repasar la idea", () => mostrarLeccion(cuevaActual)],
      ...(intentosFallidos >= 3 || partida.modoDocente || cuevaActual === 0
        ? [
            [
              "Ver una solución",
              () =>
                editarPrograma(() => {
                  programa = {
                    main: copiarBloques(sala.solucion),
                    fn: copiarBloques(sala.truco || []),
                  };
                  cursor = { l: programa.main, i: programa.main.length };
                  seleccionado = null;
                }),
            ],
          ]
        : []),
    ],
  );

/* Reajusta los lienzos cuando cambia el tamaño de la pantalla. */
const observador = new ResizeObserver(() =>
  [lienzoIsla, lienzoSala, lienzoPersonaje, lienzoCueva, lienzoArco].forEach(ajustarLienzo),
);
[lienzoIsla, lienzoSala, lienzoPersonaje, lienzoCueva, lienzoArco].forEach((k) =>
  observador.observe(k),
);
let tiempoAnterior = 0;
/* Late unas 60 veces por segundo y actualiza la pantalla actual. */
const ciclo = (t) => {
  const dt = Math.min(0.05, (t - tiempoAnterior) / 1000);
  tiempoAnterior = t;
  if (pantalla == "world") actualizarIsla(dt, t);
  else if (pantalla == "sea") actualizarMar(dt, t);
  else if (pantalla == "room") dibujarSala(t);
  else if (pantalla == "cave") dibujarPuente(t);
  else if (pantalla == "bow") dibujarArco(dt, t);
  else if (pantalla == "make") dibujarEleccion(t);
  requestAnimationFrame(ciclo);
};

/* Arranca el juego. */
const iniciar = (d) => {
  if (d && d.resueltas) partida = { ...partida, ...d };
  cambiarIsla(partida.isla || 0);
  tema = MUNDO[islaActual];
  pintarPortada();
  pintarOpciones();
  $("#pname").value = partida.nombre == "Runa" ? "" : partida.nombre;
  if (partida.creado || Object.keys(partida.resueltas).length)
    $("#start").textContent = "Continuar";
  requestAnimationFrame(ciclo);
};
window.claude?.hot?.snapshot?.(() => partida);
window.claude?.hot?.ready ? window.claude.hot.ready(iniciar) : iniciar(window.claude?.hot?.data);
