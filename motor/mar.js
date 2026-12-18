/* ==========================================================================
   NAVEGAR POR EL MAR
   ========================================================================== */

/* Lugar de cada isla en el mar. */
const LUGARES = MUNDO.map((v) => v.enElMar);

/* Tamaño del mar: crece solo si pones islas más lejos. */
const TAMANO_MAR = [
  Math.max(...LUGARES.map((p) => p[0])) + 12,
  Math.max(...LUGARES.map((p) => p[1])) + 11,
];
const TAMANO_ISLA = 12.5;
const miniaturas = [];
let velocidadX = 0,
  velocidadY = 0,
  rumbo = 2;

/* Dibuja una isla completa en pequeño para verla desde el mar. */
function pintarMiniatura(i) {
  const k = 26,
    v = document.createElement("canvas");
  v.width = v.height = LADO * k;
  const c = v.getContext("2d"),
    o = [islaActual, mapa, tema];
  islaActual = i;
  mapa = MAPAS[i].g;
  tema = MUNDO[i];
  c.save();
  c.beginPath();
  for (let y = 0; y < LADO; y++)
    for (let x = 0; x < LADO; x++)
      if (!"~PY".includes(mapa[y][x])) {
        enCasilla(c, x * k, y * k, k, (c) => dibujarSuelo(c, casilla(x, y), x, y, 0));
      }
  c.restore();
  for (let y = 0; y < LADO; y++)
    for (let x = 0; x < LADO; x++) {
      const ch = mapa[y][x];
      if (ch == "P")
        enCasilla(c, x * k, y * k, k, (c) => {
          c.fillStyle = "#b98a5a";
          c.fillRect(10, -2, 80, 104);
        });
      if ("T#bf123456".includes(ch))
        enCasilla(c, x * k, y * k, k, (c) => dibujarObjeto(c, ch, x, y, 0));
    }
  [islaActual, mapa, tema] = o;
  return v;
}

/* Número de la isla junto al barco (-1 si no hay). */
const islaCercana = () => {
  let b = -1,
    m = 7.9;
  LUGARES.forEach(([x, y], i) => {
    const d = Math.hypot(partida.barco[0] - x, (partida.barco[1] - y) * 1.02);
    if (d < m) {
      m = d;
      b = i;
    }
  });
  return b;
};

/* Se repite en cada cuadro: mueve el barco y dibuja el mar. */
function actualizarMar(dt, t) {
  const p = partida.barco;
  if (!tarjetaAbierta) {
    const d = direccionPedida(),
      a = d >= 0 ? 1 : 0,
      v = tienePoder("navegar") ? 11.5 : 7.2;
    if (a) rumbo = d;
    velocidadX += ((a ? DX[d] : 0) * v - velocidadX) * Math.min(1, dt * 3);
    velocidadY += ((a ? DY[d] : 0) * v - velocidadY) * Math.min(1, dt * 3);
    const hit = (x, y) => LUGARES.some(([a, b]) => Math.hypot(x - a, y - b) < 6.1);
    let nx = Math.max(2, Math.min(TAMANO_MAR[0] - 2, p[0] + velocidadX * dt)),
      ny = Math.max(3, Math.min(TAMANO_MAR[1] - 2, p[1] + velocidadY * dt));
    if (!hit(nx, ny)) {
      p[0] = nx;
      p[1] = ny;
    } else {
      const q = LUGARES.find(([a, b]) => Math.hypot(nx - a, ny - b) < 6.1),
        an = Math.atan2(ny - q[1], nx - q[0]);
      p[0] = q[0] + Math.cos(an) * 6.12;
      p[1] = q[1] + Math.sin(an) * 6.12;
    }
    const q = islaCercana(),
      b = $("#act");
    if (b.hidden != q < 0 || (b.textContent != "Bajar" && q >= 0)) {
      b.textContent = q >= 0 ? "Bajar" : "";
      b.hidden = q < 0;
      if (q >= 0) $("#quest span").textContent = MUNDO[q].nombre + ": toca «Bajar» para explorarla";
      else actualizarAvisos();
    }
    if ((t | 0) % 3000 < 20) guardar();
  }
  const c = pincelIsla,
    w = lienzoIsla.width,
    h = lienzoIsla.height,
    s = Math.min(Math.max(w / 17, h / 30), (44 * w) / lienzoIsla.clientWidth),
    cl = (v, M) => (M < 0 ? M / 2 : Math.max(0, Math.min(M, v))),
    cx = cl(p[0] * s - w / 2, TAMANO_MAR[0] * s - w),
    cy = cl(p[1] * s - h * 0.48, TAMANO_MAR[1] * s - h);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = "#1c7c90";
  c.fillRect(0, 0, w, h);
  LUGARES.forEach(([x, y], i) => {
    const X = x * s - cx,
      Y = y * s - cy;
    if (X < -s * 10 || X > w + s * 10 || Y < -s * 10 || Y > h + s * 10) return;
    c.globalAlpha = 0.55;
    ovalo(c, X, Y + s * 0.2, s * 7.4, s * 7.2, MUNDO[i].colores.mar[0]);
    c.globalAlpha = 0.6;
    ovalo(c, X, Y + s * 0.1, s * 6.3, s * 6.1, MUNDO[i].colores.mar[1]);
    c.globalAlpha = 1;
  });
  for (let y = Math.floor(cy / s / 2) * 2; y < (cy + h) / s; y += 2)
    for (let x = Math.floor(cx / s / 2) * 2; x < (cx + w) / s; x += 2) {
      const r = azarDeCasilla(x, y);
      if (r < 0.5) continue;
      enCasilla(
        c,
        x * s - cx + r * s + (sinAnimacion ? 0 : Math.sin(t * 0.001 + x + y) * s * 0.15),
        y * s - cy + r * s * 0.7,
        s * 1.2,
        (c) => trazo(c, "#4fb0bb", 4, "M10 40q10-9 20 0t20 0 20 0"),
      );
    }
  [
    [23, 27],
    [43, 26],
    [22, 4],
    [63, 24],
    [43, 48],
    [3, 25],
  ].forEach(([x, y], i) =>
    enCasilla(c, x * s - cx, y * s - cy, s * 1.8, (c) => {
      if (i % 2) {
        const k = sinAnimacion ? 0 : Math.sin(t * 0.0012 + i) * 6;
        c.save();
        c.translate(0, k);
        forma(c, "#2c5f86", "M10 70Q10 34 52 34t46 36Z");
        forma(c, "#d6eef2", "M10 70q20-12 88 0Z");
        ovalo(c, 28, 56, 3.5, 4, "#fff");
        ovalo(c, 28, 57, 2, 2.5, "#23202b");
        trazo(c, "#bfe9ef", 5, "M46 30V12M46 14q-12-12-18-2M46 14q12-12 18-2");
        c.restore();
        trazo(c, "#a8dde2", 4, "M0 74q14-8 27 0t27 0 27 0 22 0");
      } else {
        forma(c, "#4f6b73", "M8 80L22 36 40 50 56 20 78 52 94 80Z");
        forma(c, "#86a3a5", "M22 36l10 24 8-10ZM56 20l8 30 14 2Z");
        trazo(c, "#d8f5ee", 5, "M0 80q14-8 26 0t26 0 26 0 24 0");
      }
    }),
  );
  const ob = LUGARES.map(([x, y], i) => [
    y + 4,
    () => {
      const X = x * s - cx,
        Y = y * s - cy,
        z = TAMANO_ISLA * s;
      if (X < -z || X > w + z || Y < -z || Y > h + z * 1.4) return;
      miniaturas[i] ??= pintarMiniatura(i);
      c.drawImage(miniaturas[i], X - z / 2, Y - z / 2, z, z);
      const F = MUNDO[i].lugarFaro;
      const k = z / LADO;
      enCasilla(c, X - z / 2 + F[0] * k - k * 0.8, Y - z / 2 + F[1] * k - k * 0.6, k * 2.4, (c) =>
        dibujarFaro(c, faroEncendido(i), t, MUNDO[i].colores.faro),
      );
      const f = Math.max((15 * w) / lienzoIsla.clientWidth, s * 0.62);
      c.font = `${f * 1.25}px Macondo,Georgia,serif`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      const nm = MUNDO[i].nombre,
        tw = Math.max(c.measureText(nm).width, f * 10.5) + f * 1.6,
        yy = Y + z * 0.5 + f * 0.4;
      c.fillStyle = "#073640e6";
      c.beginPath();
      c.roundRect(X - tw / 2, yy, tw, f * 2.7, f * 0.6);
      c.fill();
      c.fillStyle = "#f1fbf4";
      c.fillText(nm, X, yy + f * 0.95);
      c.font = `${f * 0.9}px "Atkinson Hyperlegible",sans-serif`;
      c.fillStyle = faroEncendido(i) ? "#ffce3a" : "#b5dcd9";
      c.fillText(
        faroEncendido(i) ? "Faro encendido" : `Nivel ${i + 1}, brasas ${brasas(i)} de 6`,
        X,
        yy + f * 2,
      );
      c.textAlign = "start";
    },
  ]);
  ob.push([
    p[1],
    () => {
      if (Math.hypot(velocidadX, velocidadY) > 1)
        for (let i = 1; i < 4; i++) {
          c.globalAlpha = 0.5 - i * 0.12;
          ovalo(
            c,
            (p[0] - velocidadX * 0.1 * i) * s - cx,
            (p[1] - velocidadY * 0.1 * i) * s - cy + s * 0.5,
            s * (0.5 + i * 0.12),
            s * (0.18 + i * 0.05),
            "#d8f5ee",
          );
        }
      c.globalAlpha = 1;
      enCasilla(c, (p[0] - 1.05) * s - cx, (p[1] - 1.3) * s - cy, s * 2.1, (c) =>
        dibujarBarco(c, rumbo, t, 1),
      );
    },
  ]);
  ob.sort((a, b) => a[0] - b[0]).forEach((o) => o[1]());
  const n = MUNDO.findIndex((_, q) => !faroEncendido(q));
  if (n >= 0 && islaCercana() != n) {
    const [x, y] = LUGARES[n],
      an = Math.atan2(y - p[1], x - p[0]),
      R = s * 2.5;
    c.save();
    c.translate(p[0] * s - cx + Math.cos(an) * R, p[1] * s - cy + Math.sin(an) * R);
    c.rotate(an);
    c.fillStyle = "#ffce3a";
    c.strokeStyle = "#073640";
    c.lineWidth = s * 0.09;
    c.beginPath();
    c.moveTo(s * 0.6, 0);
    c.lineTo(-s * 0.35, -s * 0.45);
    c.lineTo(-s * 0.12, 0);
    c.lineTo(-s * 0.35, s * 0.45);
    c.closePath();
    c.stroke();
    c.fill();
    c.restore();
  }
}
