/* ==========================================================================
   TIRO CON ARCO
   ========================================================================== */

let islaArco = 0;

/* Viento y blancos de la isla actual. */
let retoArco;
let blancosListos;
let mira = { x: 0, y: 0 };
let tension = 0;
let flecha = null;
let aviso = null;
let teclasArco = {};
let dedoArco = null;

/* Empieza el tiro con arco de la isla actual. */
function empezarArco() {
  const s = islaActual;
  islaArco = s;
  cuevaActual = 6;
  retoArco = MUNDO[s].arco;
  blancosListos = retoArco.blancos.map(() => 0);
  flecha = null;
  tension = 0;
  aviso = null;
  dedoArco = null;
  teclasArco = {};
  mostrarPantalla("bow");
  mira = { x: 0.5, y: 0.6 };
  textoArco(
    s == 0
      ? "Enciende los tres blancos y el faro brillará. Arrastra para apuntar y suelta para disparar."
      : retoArco.viento
        ? "Hay viento: la flecha se desvía. Mira la bandera y compensa."
        : "Algunos blancos se mueven: apunta un poco adelante.",
  );
  contarFuegos();
  lienzoArco.focus({ preventScroll: true });
}

/* Mensaje del tiro con arco. */
const textoArco = (m) => ($("#btxt span").textContent = m);

/* Cuántos blancos van encendidos. */
const contarFuegos = () =>
  ($("#bcount").textContent =
    `Fuegos: ${blancosListos.filter(Boolean).length} de ${blancosListos.length}`);

/* Dónde está un blanco en este momento. */
const lugarBlanco = (i, t) => {
  const [x, y, q, a, v] = retoArco.blancos[i],
    w = lienzoArco.width,
    h = lienzoArco.height,
    u = Math.min(w, h * 0.8);
  return { x: w / 2 + (x + (a ? Math.sin(t * 0.001 * v + i) * a : 0)) * u, y: y * h, r: q * u, u };
};

/* Dispara la flecha. */
function soltarFlecha(t) {
  if (flecha || pantalla != "bow" || tarjetaAbierta) return;
  const u = Math.min(lienzoArco.width, lienzoArco.height * 0.8),
    p = Math.min(1, tension / 0.45);
  flecha = {
    t,
    x: mira.x * lienzoArco.width + retoArco.viento * u,
    y: mira.y * lienzoArco.height + (1 - p) * u * 0.45,
  };
  tension = 0;
  sonar(220, 440);
}

/* Se repite en cada cuadro: cielo, blancos, flecha y arco. */
function dibujarArco(dt, t) {
  const c = lienzoArco.getContext("2d"),
    w = lienzoArco.width,
    h = lienzoArco.height,
    u = Math.min(w, h * 0.8),
    hz = h * 0.62;
  c.setTransform(1, 0, 0, 1, 0, 0);
  const g = c.createLinearGradient(0, 0, 0, hz);
  const q0 = MUNDO[islaArco].colores;
  g.addColorStop(0, q0.cielo[0]);
  g.addColorStop(0.65, q0.cielo[1]);
  g.addColorStop(1, q0.cielo[2]);
  c.fillStyle = g;
  c.fillRect(0, 0, w, hz + 1);
  ovalo(c, w * 0.5 - u * 0.2, hz - u * 0.06, u * 0.12, u * 0.12, "#ffe4a6");
  c.fillStyle = q0.aguaLejos;
  c.fillRect(0, hz, w, h - hz);
  c.strokeStyle = "#8fd0cf";
  c.lineWidth = u * 0.006;
  for (let i = 0; i < 9; i++) {
    const y = hz + u * (0.02 + i * 0.045),
      x =
        w / 2 +
        Math.sin(i * 2.3) * u * 0.4 +
        (sinAnimacion ? 0 : Math.sin(t * 0.001 + i) * u * 0.02);
    c.beginPath();
    c.moveTo(x - u * 0.07, y);
    c.lineTo(x + u * 0.07, y);
    c.stroke();
  }
  c.fillStyle = q0.colina;
  c.beginPath();
  c.ellipse(w / 2 - u * 0.42, hz + u * 0.04, u * 0.36, u * 0.13, 0, 0, 7);
  c.ellipse(w / 2 + u * 0.44, hz + u * 0.04, u * 0.36, u * 0.15, 0, 0, 7);
  c.fill();
  if (w > u)
    (c.fillRect(0, hz - u * 0.03, w / 2 - u * 0.5, u * 0.12),
      c.fillRect(w / 2 + u * 0.5, hz - u * 0.03, w, u * 0.12));
  enCasilla(c, w / 2 - u * 0.08, hz - u * 0.15, u * 0.17, (c) =>
    dibujarFaro(c, blancosListos.every(Boolean) || faroEncendido(), t, q0.faro),
  );
  retoArco.blancos
    .map((q, i) => i)
    .sort((a, b) => retoArco.blancos[a][1] - retoArco.blancos[b][1])
    .forEach((i) => {
      const p = lugarBlanco(i, t),
        q = p.r,
        mvx = retoArco.blancos[i][3] || p.y > hz - u * 0.1;
      if (mvx) {
        const b = sinAnimacion ? 0 : Math.sin(t * 0.002 + i) * q * 0.05;
        p.y += b;
        c.fillStyle = "#7b4a35";
        c.fillRect(p.x - q * 0.08, p.y, q * 0.16, q * 1.7);
        enCasilla(c, p.x - q * 1.3, p.y + q * 1.35, q * 2.6, (c) => {
          forma(c, "#8a4a3a", "M0 0H100L84 30H16Z");
          forma(c, "#5b2d3a", "M8 14H92L84 30H16Z");
        });
      } else {
        const by = hz + u * 0.02;
        c.fillStyle = "#7f979b";
        c.fillRect(p.x - q * 0.75, p.y, q * 1.5, Math.max(q, by - p.y));
        c.fillStyle = "#4f6b73";
        c.fillRect(p.x + q * 0.25, p.y, q * 0.5, Math.max(q, by - p.y));
        c.fillStyle = "#a9bfc0";
        c.fillRect(p.x - q * 1.05, p.y - q * 1.15, q * 2.1, q * 0.3);
      }
      if (blancosListos[i])
        enCasilla(c, p.x - q * 1.1, p.y - q * 3.1, q * 2.2, (c) => dibujarBrasa(c, t));
      else
        enCasilla(c, p.x - q * 0.5, p.y - q * 1.75, q, (c) =>
          forma(c, "#6d4a4a", "M10 40h80l-14 34H24Z"),
        );
      for (const [k, f] of [
        [1, "#fff4e2"],
        [0.76, "#ff7a59"],
        [0.5, "#fff4e2"],
        [0.25, "#ffce3a"],
      ])
        ovalo(c, p.x, p.y, q * k, q * k, blancosListos[i] && f == "#fff4e2" ? "#ffe9b0" : f);
    });
  if (retoArco.viento) {
    const x = w / 2 - u * 0.43 * Math.sign(retoArco.viento),
      y = h * 0.2,
      d = Math.sign(retoArco.viento),
      f = sinAnimacion ? 0 : Math.sin(t * 0.008) * u * 0.012;
    c.strokeStyle = "#fff4e2";
    c.lineWidth = u * 0.012;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x, y + u * 0.22);
    c.stroke();
    c.fillStyle = "#ff7a59";
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + d * u * 0.08, y - u * 0.02 + f, x + d * u * 0.17, y + u * 0.03 + f);
    c.lineTo(x, y + u * 0.08);
    c.fill();
  }
  if (!tarjetaAbierta) {
    const v = dt * 0.45;
    if (teclasArco.ArrowLeft) mira.x -= v;
    if (teclasArco.ArrowRight) mira.x += v;
    if (teclasArco.ArrowUp) mira.y -= v;
    if (teclasArco.ArrowDown) mira.y += v;
    mira.x = Math.max(0.02, Math.min(0.98, mira.x));
    mira.y = Math.max(0.08, Math.min(0.8, mira.y));
    if ((dedoArco || teclasArco[" "]) && !flecha) tension += dt;
  }
  const ax = mira.x * w,
    ay = mira.y * h,
    p = Math.min(1, tension / 0.45);
  if (flecha) {
    const k = Math.min(1, (t - flecha.t) / 520),
      e = 1 - (1 - k) * (1 - k),
      x = w / 2 + (flecha.x - w / 2) * e,
      y = h * 0.82 + (flecha.y - h * 0.82) * e - Math.sin(k * Math.PI) * u * 0.07,
      z = u * (0.3 * (1 - e) + 0.045),
      an = Math.atan2(flecha.y - h * 0.82, flecha.x - w / 2);
    c.save();
    c.translate(x, y);
    c.rotate(an);
    c.strokeStyle = "#7b4a35";
    c.lineWidth = Math.max(2, z * 0.07);
    c.beginPath();
    c.moveTo(-z, 0);
    c.lineTo(0, 0);
    c.stroke();
    ovalo(c, 0, 0, z * 0.2, z * 0.14, "#ff7a59");
    ovalo(c, 0, 0, z * 0.11, z * 0.08, "#ffe27a");
    c.restore();
    if (k >= 1) {
      let best = -1,
        bd2 = 9;
      retoArco.blancos.forEach((_, i) => {
        const q = lugarBlanco(i, t),
          d = Math.hypot(q.x - flecha.x, q.y - flecha.y) / q.r;
        if (d < 1.12 && d < bd2) {
          best = i;
          bd2 = d;
        }
      });
      aviso = { x: flecha.x, y: flecha.y, t };
      if (best < 0) {
        aviso.m = flecha.y > hz ? "¡Al agua!" : "¡Casi!";
        sonar(165);
        textoArco(
          retoArco.viento
            ? "El viento empuja hacia donde apunta la bandera. Apunta hacia el otro lado."
            : "Prueba otra vez: tienes todas las flechas que quieras.",
        );
      } else if (blancosListos[best]) aviso.m = "Ya está encendido";
      else {
        blancosListos[best] = 1;
        aviso.m = bd2 < 0.28 ? "¡En el centro!" : "¡Encendido!";
        sonar(523, 659, 880);
        contarFuegos();
        textoArco(
          blancosListos.every(Boolean) ? "¡Todos encendidos!" : "¡Bien! Sigue con el siguiente.",
        );
        if (blancosListos.every(Boolean)) {
          const z = islaArco;
          setTimeout(() => {
            if (pantalla == "bow" && islaArco == z) faroLogrado();
          }, 1500);
        }
      }
      flecha = null;
    }
  } else {
    c.lineWidth = Math.max(2, u * 0.007);
    c.strokeStyle = "#062a3299";
    c.beginPath();
    c.arc(ax, ay, u * 0.045, 0, 7);
    c.stroke();
    c.strokeStyle = "#fff";
    c.lineWidth = Math.max(3, u * 0.012);
    c.beginPath();
    c.arc(ax, ay, u * 0.045, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2);
    c.stroke();
    ovalo(c, ax, ay, u * 0.008, u * 0.008, "#fff");
  }
  const gx = w / 2 + (ax - w / 2) * 0.18,
    gy = h * 0.83,
    an = Math.atan2(ay - gy, ax - gx) + Math.PI / 2,
    H = coloresPersonaje(),
    pw = partida.animal == 3 ? H.manchas : H.pelo,
    ps = partida.animal == 3 ? "#1d1b24" : H.sombra;
  c.save();
  c.translate(gx, gy);
  c.rotate(an);
  const S = u * 0.0042,
    pl = p * 34;
  c.scale(S, S);
  trazo(c, "#5b2d3a", 11, "M-88 30Q-62-14 0-12 62-14 88 30");
  trazo(c, "#b98a5a", 5, "M-86 28Q-60-15 0-14 60-15 86 28");
  c.strokeStyle = "#fff4e2";
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(-88, 30);
  c.lineTo(0, 34 + pl);
  c.lineTo(88, 30);
  c.stroke();
  if (!flecha) {
    c.save();
    c.translate(0, pl);
    trazo(c, "#7b4a35", 5, "M0 34V-48");
    forma(c, "#ff7a59", "M0-66q15 13 9 24-9 10-18 0-6-11 9-24Z");
    forma(c, "#ffe27a", "M0-55q7 7 4 13-4 4-8 0-3-6 4-13Z");
    forma(c, "#fff4e2", "M-2 34l-9 12V28l9-12ZM2 34l9 12V28L2 16Z");
    ovalo(c, 10, 44, 17, 14, ps);
    ovalo(c, 7, 41, 15, 12, pw);
    c.restore();
  }
  ovalo(c, 0, -2, 20, 15, ps);
  ovalo(c, 0, -5, 18, 13, pw);
  if (partida.animal != 3)
    for (const x of [-11, 0, 11]) ovalo(c, x, -13, 5, 5, H.claro == H.pelo ? H.manchas : H.claro);
  else trazo(c, ps, 3, "M0-17V-6");
  c.restore();
  if (aviso && t - aviso.t < 1100) {
    const k = (t - aviso.t) / 1100;
    c.globalAlpha = 1 - k * k;
    c.font = `700 ${u * 0.06}px "Atkinson Hyperlegible",sans-serif`;
    c.textAlign = "center";
    c.lineWidth = u * 0.014;
    c.strokeStyle = "#062a32";
    const x = Math.max(u * 0.2, Math.min(w - u * 0.2, aviso.x)),
      y = aviso.y - u * (0.09 + k * 0.05);
    c.strokeText(aviso.m, x, y);
    c.fillStyle = "#fff";
    c.fillText(aviso.m, x, y);
    c.textAlign = "start";
    c.globalAlpha = 1;
  }
}

/* Qué pasa al encender el faro. */
function faroLogrado() {
  const first = !faroEncendido();
  partida.faros[islaActual] = 1;
  const end = farosEncendidos() == TOTAL;
  if (end && !partida.fechaFinal) partida.fechaFinal = fechaDeHoy();
  guardar();
  sonar(523, 659, 784, 1047);
  const back = () => {
    sala = null;
    crearEnemigos();
    volverALaIsla();
  };
  abrirTarjeta(
    end && first ? "¡Todos los faros brillan!" : "¡El faro está encendido!",
    `<div class="art">${iconoFaro}</div><p>${end && first ? "Ya no queda bruma en el mar. Alguien muy sabio vio todas esas luces y viene volando hacia ti." : `La bruma se va de la ${MUNDO[islaActual].nombre} y los enemigos se fueron con ella. Van ${farosEncendidos()} de ${TOTAL} faros.`}</p>`,
    end && first
      ? [
          [
            "Conocer a GAIA",
            () => {
              back();
              pedirNombre();
            },
            1,
          ],
        ]
      : [
          ["Volver a la isla", back, 1],
          ["Disparar otra vez", () => empezarArco()],
        ],
  );
}
lienzoArco.onpointerdown = (e) => {
  e.preventDefault();
  lienzoArco.focus({ preventScroll: true });
  if (dedoArco) return;
  lienzoArco.setPointerCapture(e.pointerId);
  dedoArco = {
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    ax: mira.x,
    ay: mira.y,
    m: e.pointerType == "mouse",
  };
  if (dedoArco.m) apuntar(e);
};

/* Mueve la mira con el dedo o el ratón. */
const apuntar = (e) => {
  const r = lienzoArco.getBoundingClientRect();
  if (e.pointerType == "mouse") {
    mira.x = (e.clientX - r.left) / r.width;
    mira.y = (e.clientY - r.top) / r.height;
  } else if (dedoArco && dedoArco.id == e.pointerId) {
    mira.x = dedoArco.ax + ((e.clientX - dedoArco.x) * 1.3) / r.width;
    mira.y = dedoArco.ay + ((e.clientY - dedoArco.y) * 1.3) / r.height;
  }
};
lienzoArco.onpointermove = apuntar;
lienzoArco.onpointerup = (e) => {
  if (dedoArco?.id != e.pointerId) return;
  dedoArco = null;
  soltarFlecha(performance.now());
};
lienzoArco.onpointercancel = () => {
  dedoArco = null;
  tension = 0;
};
$("#bx").onclick = $("#cx").onclick = () => {
  sala = null;
  volverALaIsla();
};
