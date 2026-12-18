/* ==========================================================================
   TODOS LOS DIBUJOS

   No hay imágenes: cada dibujo son formas en un cuadro de 100 x 100.
   En casi todas las funciones, c es el pincel del lienzo y t es el tiempo (para animar).
   ========================================================================== */

/* Dibuja un óvalo: centro, radio horizontal, radio vertical y color. */
const ovalo = (c, x, y, rx, ry, f) => {
  c.fillStyle = f;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, 7);
  c.fill();
};
const formasGuardadas = {};

/* Rellena una figura. El texto es un trazo SVG, igual que en cualquier editor de dibujo. */
const forma = (c, f, d) => {
  c.fillStyle = f;
  c.fill((formasGuardadas[d] ??= new Path2D(d)));
};

/* Dibuja una línea con ese color y grosor. */
const trazo = (c, f, w, d) => {
  c.strokeStyle = f;
  c.lineWidth = w;
  c.lineCap = "round";
  c.stroke((formasGuardadas[d] ??= new Path2D(d)));
};

/* Dibuja dentro de un cuadro de 100 x 100, puesto en cualquier lugar y tamaño. Por eso todos los dibujos usan números de 0 a 100. */
const enCasilla = (c, x, y, s, fn) => {
  c.save();
  c.translate(x, y);
  c.scale(s / 100, s / 100);
  fn(c);
  c.restore();
};

/* Colores del animal elegido. */
const coloresPersonaje = (k = partida.animal || 0, n = partida.color || 0) =>
  (ANIMALES[k] || ANIMALES[0]).colores[n] || ANIMALES[0].colores[0];

/* Dibuja al animal. direccion: 0 arriba, 1 derecha, 2 abajo, 3 izquierda. */
function dibujarPersonaje(
  c,
  d,
  walk,
  hit,
  t,
  kd = partida.animal || 0,
  tn = partida.color || 0,
  capa = capaActual()?.colores,
) {
  const q = coloresPersonaje(kd, tn),
    b = walk ? Math.abs(Math.sin(t * 0.014)) * 5 : Math.sin(t * 0.003) * 1.2,
    st = walk ? Math.sin(t * 0.014) * 5 : 0,
    o = d == 1 ? 9 : d == 3 ? -9 : 0,
    ink = "#23202b",
    foot = kd == 3 ? q.manchas : q.sombra;
  const flip = (f) => {
    f();
    c.save();
    c.translate(100, 0);
    c.scale(-1, 1);
    f();
    c.restore();
  };
  ovalo(c, 50, 93, 32, 7, "#05252b66");
  ovalo(c, 38 + o * 0.4, 89 - Math.max(0, st), 11, 6, foot);
  ovalo(c, 62 + o * 0.4, 89 - Math.max(0, -st), 11, 6, foot);
  c.save();
  c.translate(0, -b);
  const staff = () => {
    c.save();
    c.translate(d == 3 ? 8 : 92, 64);
    if (hit)
      c.rotate((d == 3 ? -1 : 1) * (d == 0 ? -0.2 : d == 2 ? 2.4 : 1.2) * Math.sin(hit * Math.PI));
    trazo(c, "#7b4a35", 5, "M0 24V-32");
    ovalo(c, 0, -36, 20, 20, "#ffe27a44");
    ovalo(c, 0, -36, 9, 9, "#fff0b0");
    c.restore();
  };
  const tail = () => {
    if (kd == 0) trazo(c, q.manchas, 9, "M30 80Q10 78 10 58");
    else if (kd == 1) {
      trazo(c, q.sombra, 8, "M30 82Q4 88 8 64 10 50 18 54");
      trazo(c, q.claro, 8, "M16 53l2 1");
    } else if (kd == 2) ovalo(c, 23, 78, 8, 8, q.sombra);
    else {
      trazo(c, q.sombra, 5, "M30 72Q14 68 12 80");
      forma(c, q.manchas, "M8 78h9q4 12-4 18-9-6-5-18Z");
    }
  };
  /* f se dibuja mirando a la derecha; hacia la izquierda sale en espejo */
  const deLado = (f) => {
    c.save();
    if (d == 3) {
      c.translate(100, 0);
      c.scale(-1, 1);
    }
    f();
    c.restore();
  };
  if (d == 0 || d == 3) staff();
  if (capa && d == 2) {
    c.save();
    c.translate(st * 0.4, 0);
    forma(c, capa[1], "M28 50Q10 66 7 90 28 98 50 96T93 90Q90 66 72 50Z");
    c.restore();
  }
  if (capa && d) forma(c, capa[1], "M9 42Q8-1 50-1T91 42Q90 60 72 64H28Q10 60 9 42Z");
  if (d) {
    c.save();
    if (d == 3) {
      c.translate(100, 0);
      c.scale(-1, 1);
    }
    tail();
    c.restore();
  }
  forma(c, q.pelo, "M50 42Q80 44 78 70 76 90 50 90T22 70Q20 44 50 42Z");
  forma(c, q.sombra, "M60 46Q80 50 78 70 76 88 56 90 72 70 60 46Z");
  if (d) ovalo(c, 50 + o * 0.6, 74, d == 2 ? 15 : 12, 14, q.claro);
  if (kd == 3) flip(() => trazo(c, q.manchas, 4.5, "M24 62q6 4 11 3M22 73q7 3 12 1M26 83q5 0 9-2"));
  if (kd == 1) flip(() => trazo(c, q.manchas, 3.5, "M24 66l9 2M23 75l9 0"));
  /* orejas de atrás */
  if (kd == 1)
    flip(() => {
      forma(c, q.pelo, "M17 34L15-4 44 12Z");
      if (d) forma(c, "#f2a0a0", "M21 20L20 5 33 12Z");
    });
  if (kd == 2)
    flip(() => {
      ovalo(c, 24, 13, 13, 13, q.pelo);
      ovalo(c, 24, 14, 7, 7, d ? q.manchas : q.pelo);
    });
  if (kd == 3)
    flip(() => {
      c.save();
      c.translate(27, 8);
      c.rotate(-0.35);
      ovalo(c, 0, -4, 8, 17, q.pelo);
      if (d) ovalo(c, 0, -3, 4, 11, q.manchas);
      else ovalo(c, 0, -15, 6, 6, q.manchas);
      c.restore();
    });
  forma(c, q.pelo, "M17 34Q17 8 50 8t33 26q0 26-33 26T17 34Z");
  if (kd == 3) {
    flip(() =>
      trazo(
        c,
        q.manchas,
        4.5,
        d
          ? "M18 32q5 3 8 2M19 42q5 2 8 0M35 13q2 5 5 8"
          : "M18 32q10 5 18 2M20 44q10 4 18 0M34 14q3 6 9 8",
      ),
    );
    forma(
      c,
      q.manchas,
      d ? "M39 11Q42-5 50-4t11 15l-5 11-6-5-6 5Z" : "M39 10Q42-5 50-4t11 14l-4 40q-7 6-14 0Z",
    );
  }
  if (kd == 1)
    trazo(
      c,
      q.manchas,
      4,
      d ? "M50 11v9M41 12l2 7M59 12l-2 7" : "M50 12v14M39 14l3 12M61 14l-3 12",
    );
  /* capucha sobre la cabeza */
  if (capa && d) {
    forma(c, capa[0], "M11 48Q5 0 50 0T89 48Q86 58 78 58 86 18 50 17T22 58Q14 58 11 48Z");
    trazo(c, capa[2], 2.5, "M22 58Q14 17 50 17T78 58");
  }
  if (capa && d % 2)
    deLado(() => forma(c, capa[0], "M11 48Q5 0 50 0 60 0 66 4 34 14 33 36 33 50 40 60L20 60Q12 56 11 48Z"));
  if (d) {
    const ex = d == 2 ? [38, 62] : d == 1 ? [52, 74] : [26, 48];
    c.save();
    c.translate(o * 1.25, 0);
    if (kd == 0 && d != 3) ovalo(c, 62 - (d == 1 ? 3 : 0), 30, 12, 13, q.manchas);
    if (kd == 3) {
      ovalo(c, 50, 47, 19, 13, q.manchas);
      ovalo(c, 44, 45, 2.6, 3.4, q.pelo);
      ovalo(c, 56, 45, 2.6, 3.4, q.pelo);
      trazo(c, q.pelo, 2.2, "M43 53q7 4 14 0");
    } else {
      ovalo(
        c,
        50,
        46,
        kd == 1 ? 15 : 18,
        kd == 1 ? 10 : 13,
        kd == 2 && tn == 1 ? "#dfe7ea" : q.claro,
      );
      if (kd == 1) {
        forma(c, "#ee8c8c", "M45 40h10l-5 6Z");
        trazo(c, ink, 2.2, "M50 46q-3 5-7 3M50 46q3 5 7 3");
        trazo(
          c,
          kd == 1 && tn == 1 ? "#cfcbd9" : "#7d4a24",
          1.6,
          "M30 42l-13-3M30 47l-13 2M70 42l13-3M70 47l13 2",
        );
      } else {
        ovalo(c, 50, 40, 7, 5, ink);
        ovalo(c, 48, 38.5, 2, 1.2, "#ffffff99");
        trazo(c, ink, 2.4, "M50 45v4M42 49q8 6 16 0");
      }
    }
    c.restore();
    for (const x of ex) {
      ovalo(c, x, 30, 6, 7, "#fff");
      ovalo(c, x + o * 0.12, 31, 4.2, 5.4, ink);
      ovalo(c, x + o * 0.12 + 1.4, 29, 1.5, 1.6, "#fff");
    }
  }
  if (kd == 0)
    flip(() => forma(c, q.manchas, "M30 13Q8 8 5 30 4 52 15 52 25 48 25 30 26 20 30 13Z"));
  if (capa && d == 0) {
    c.save();
    c.translate(st * 0.4, 0);
    forma(c, capa[0], "M28 52Q12 66 9 92 30 100 50 98T91 92Q88 66 72 52Z");
    trazo(c, capa[1], 3, "M36 66Q32 80 31 92M64 66Q68 80 69 92M50 68V94");
    trazo(c, capa[2], 3, "M9 92Q30 100 50 98T91 92");
    c.restore();
    forma(c, capa[0], "M11 42Q8-1 50-1T89 42Q88 64 50 66 12 64 11 42Z");
    trazo(c, capa[1], 3, "M50 4Q55 30 50 58");
  }
  if (capa && d % 2)
    deLado(() => {
      forma(c, capa[0], "M50 58Q24 54 16 66 8 78 6 92 24 98 42 92 48 76 50 58Z");
      trazo(c, capa[2], 3, "M6 92Q24 98 42 92");
    });
  if (capa && d) {
    forma(c, capa[0], "M25 56q25 10 50 0l3 11q-28 11-56 0Z");
    ovalo(c, 50 + o * 0.6, 66, 5.5, 5.5, capa[2]);
  }
  if (!capa) forma(c, "#f0563f", "M27 56q23 10 46 0l1 8q-24 10-48 0Z");
  if (d && !capa) forma(c, "#c93f2c", d == 3 ? "M62 64l12-2 2 16-10 2Z" : "M28 62l12 2-4 16-10-2Z");
  if (!d && !capa) {
    c.save();
    c.translate(22, -6);
    tail();
    c.restore();
  }
  if (d == 1 || d == 2) staff();
  c.restore();
}
const retratos = {};

/* Imagen del animal para botones y portada. */
const retrato = (k, n, d = 2) =>
  (retratos[[k, n, d]] ??= (() => {
    const v = document.createElement("canvas");
    v.width = v.height = 390;
    const c = v.getContext("2d");
    enCasilla(c, 60, 60, 270, (c) => dibujarPersonaje(c, d, false, 0, 0, k, n, null));
    return v.toDataURL();
  })());

/* Dibuja a Croa. */
function dibujarSapo(c, d, walk, t) {
  const b = walk ? Math.abs(Math.sin(t * 0.011)) * 14 : Math.sin(t * 0.003),
    o = d == 1 ? 9 : d == 3 ? -9 : 0;
  ovalo(c, 50, 90, 34, 7, "#1d4b3a66");
  c.save();
  c.translate(0, -b);
  forma(c, "#4f8a35", "M18 86Q4 70 22 62l14 24ZM82 86Q96 70 78 62L64 86Z");
  forma(c, "#7cba48", "M14 64Q14 34 50 34t36 30q0 24-36 24T14 64Z");
  ovalo(c, 32 + o * 0.5, 32, 13, 13, "#7cba48");
  ovalo(c, 68 + o * 0.5, 32, 13, 13, "#7cba48");
  if (d == 0) {
    ovalo(c, 38, 56, 5, 4, "#5c9a3a");
    ovalo(c, 60, 50, 6, 5, "#5c9a3a");
    ovalo(c, 54, 70, 5, 4, "#5c9a3a");
  } else {
    ovalo(c, 50 + o, 72, 24, 13, "#e9f2b4");
    for (const x of [32 + o * 0.5, 68 + o * 0.5]) {
      ovalo(c, x, 31, 8.5, 9, "#fff");
      ovalo(c, x + o * 0.3, 32, 4.5, 5.5, "#23202b");
    }
    c.save();
    c.translate(o, 0);
    trazo(c, "#2f5a22", 3.5, "M30 56q20 13 40 0");
    ovalo(c, 27, 60, 5, 3.5, "#ff9c8a");
    ovalo(c, 73, 60, 5, 3.5, "#ff9c8a");
    c.restore();
  }
  forma(c, "#4f8a35", "M26 90q4-10 14-6l2 6ZM74 90q-4-10-14-6l-2 6Z");
  c.restore();
}

/* Dibuja una mora. */
function dibujarMora(c) {
  ovalo(c, 50, 86, 20, 5, "#1d4b3a55");
  for (const [x, y] of [
    [38, 58],
    [62, 58],
    [50, 72],
    [50, 48],
  ])
    ovalo(c, x, y, 15, 14, "#b8336a");
  for (const [x, y] of [
    [34, 53],
    [58, 53],
    [46, 67],
    [46, 43],
  ])
    ovalo(c, x, y, 4, 3, "#f48fc0");
  forma(c, "#3a8f4a", "M50 38Q30 34 32 20q16 0 18 12 4-14 20-12 0 16-20 18Z");
}

/* Dibuja la hoja de Croa. */
function dibujarHoja(c) {
  ovalo(c, 50, 62, 46, 30, "#2f7d55");
  ovalo(c, 50, 58, 44, 28, "#57b36a");
  forma(c, "#2f7d55", "M50 58L98 50 94 72Z");
  for (let a = 0; a < 5; a++)
    ovalo(c, 24 + Math.cos(a * 1.257) * 8, 44 + Math.sin(a * 1.257) * 6, 6, 5, "#f48fc0");
  ovalo(c, 24, 44, 4, 4, "#ffce3a");
}

/* Dibuja a quien cuida el puente. Los colores vienen de la isla. */
function dibujarGuardian(c, t, mood, q = MUNDO[0].colores.guardian) {
  const b = Math.sin(t * 0.003) * 1.5;
  ovalo(c, 50, 96, 42, 6, "#03181d99");
  forma(c, q[1], "M26 78h18v18H24ZM56 78h18l2 18H56Z");
  c.save();
  c.translate(0, b);
  forma(c, "#7b4a35", "M92 92L84 40q8-12 18 0l0 52Z");
  forma(c, q[0], "M50 34Q90 38 86 74 70 90 50 90T14 74Q10 38 50 34Z");
  forma(c, q[4], "M16 64q34 14 68 0l2 14q-34 18-72 0Z");
  ovalo(c, 86, 60, 11, 13, q[0]);
  ovalo(c, 12, 66, 11, 13, q[0]);
  forma(c, q[0], "M20 26Q20 2 50 2t30 24q0 24-30 24T20 26Z");
  forma(c, q[1], "M20 18L4 10l14 22ZM80 18l16-8-14 22Z");
  forma(c, "#f1e6c8", "M30 6L24-10l16 12ZM70 6l6-16-16 12Z");
  ovalo(c, 39, 23, 6, mood == "no" ? 3 : 6.5, "#fff");
  ovalo(c, 61, 23, 6, mood == "no" ? 3 : 6.5, "#fff");
  ovalo(c, 38, 24, 3, 3.5, "#23202b");
  ovalo(c, 60, 24, 3, 3.5, "#23202b");
  trazo(c, q[2], 4, mood == "si" ? "M30 12q10-5 18 0M52 12q10-5 18 0" : "M30 14l18 3M70 14l-18 3");
  ovalo(c, 50, 30, 7, 5, q[1]);
  forma(c, q[3], "M24 36q26 12 52 0 0 26-12 22-4 12-14 4-10 8-14-4-12 4-12-22Z");
  trazo(c, "#23202b", 3, mood == "si" ? "M40 40q10 9 20 0" : "M41 42q9-4 18 0");
  forma(c, "#fff", "M38 42l3-9 4 8ZM62 42l-3-9-4 8Z");
  c.restore();
}

/* Dibuja el enemigo de bruma. */
function dibujarBruma(c, t, q = ["#8d3f86", "#b862a8"]) {
  const y = Math.sin(t * 0.004) * 4;
  ovalo(c, 50, 90, 28, 7, "#05252b66");
  c.save();
  c.translate(0, y);
  forma(c, q[0], "M18 78Q10 24 50 18q40 6 32 60-8 10-16 0-8 10-16 0-8 10-16 0-8 10-16 0Z");
  forma(c, q[1], "M26 60q-4-34 24-38-14 12-14 38Z");
  ovalo(c, 39, 48, 8, 10, "#fff");
  ovalo(c, 63, 48, 8, 10, "#fff");
  ovalo(c, 41, 50, 4, 5, "#2a1620");
  ovalo(c, 61, 50, 4, 5, "#2a1620");
  trazo(c, "#2a1620", 4, "M42 68q8-7 16 0");
  trazo(c, "#5c2459", 5, "M30 34l12 5M70 34l-12 5");
  c.restore();
}

/* Dibuja el cangrejo. */
function dibujarCangrejo(c, t, q = ["#f2583c", "#ff9478", "#b93a2c"]) {
  const s = Math.sin(t * 0.012) * 4;
  ovalo(c, 50, 86, 32, 7, "#05252b55");
  trazo(c, q[2], 6, "M24 72l-12 12M30 78l-6 12M76 72l12 12M70 78l6 12");
  ovalo(c, 16, 44 + s, 13, 11, q[1]);
  ovalo(c, 84, 44 - s, 13, 11, q[1]);
  forma(c, "#0b4a57", `M16 ${(44 + s) | 0}l-8-14h14ZM84 ${(44 - s) | 0}l-8-14h14Z`);
  ovalo(c, 50, 64, 30, 21, q[0]);
  ovalo(c, 44, 57, 18, 8, q[1]);
  trazo(c, q[2], 4, "M42 46V36M58 46V36");
  ovalo(c, 42, 34, 6, 6, "#fff");
  ovalo(c, 58, 34, 6, 6, "#fff");
  ovalo(c, 42, 34, 3, 3, "#2a1620");
  ovalo(c, 58, 34, 3, 3, "#2a1620");
}

/* Dibuja la brasa. */
function dibujarBrasa(c, t) {
  const k = 1 + Math.sin(t * 0.006) * 0.06;
  ovalo(c, 50, 56, 44 * k, 40 * k, "#ffe27a33");
  ovalo(c, 50, 86, 28, 8, "#05252b88");
  forma(c, "#6d4a4a", "M22 72h56l-10 18H32Z");
  forma(c, "#ff7a59", "M50 12q30 26 24 46-4 18-24 18T26 58q-2-16 10-26 4 8 8 8 0-16 6-28Z");
  forma(c, "#ffce3a", "M52 34q18 16 13 28-4 12-15 12T36 62q0-10 7-14 4 4 5 4 0-10 4-18Z");
  forma(c, "#fff6cf", "M51 54q8 7 6 13-2 6-7 6t-7-6q0-6 8-13Z");
}

/* Dibuja una luciérnaga. */
function dibujarLuciernaga(c, t) {
  const y = Math.sin(t * 0.005) * 6;
  ovalo(c, 50, 88, 12, 4, "#05252b55");
  ovalo(c, 50, 52 + y, 26, 26, "#e9ff8a44");
  c.save();
  c.translate(0, y);
  ovalo(c, 38, 40, 13, 8, "#ffffffcc");
  ovalo(c, 62, 40, 13, 8, "#ffffffcc");
  ovalo(c, 50, 56, 12, 15, "#e9ff8a");
  forma(c, "#39431a", "M38 50q12-18 24 0Z");
  c.restore();
}

/* Dibuja una capa doblada, lista para recoger. */
const dibujarCapaDoblada = (c, q) => {
  ovalo(c, 50, 92, 40, 8, "#0003");
  forma(c, q[1], "M22 40Q8 70 8 90 50 102 92 90 92 70 78 40Z");
  forma(c, q[0], "M24 46Q20 6 50 6T76 46Q84 66 80 88 50 96 20 88 16 66 24 46Z");
  forma(c, q[1], "M34 46Q32 20 50 20T66 46Q50 56 34 46Z");
  trazo(c, q[2], 4, "M34 46Q32 20 50 20T66 46");
  ovalo(c, 50, 56, 7, 7, q[2]);
};

/* Dibuja una llave. */
const dibujarLlave = (c) => {
  ovalo(c, 50, 86, 18, 5, "#05252b66");
  ovalo(c, 50, 32, 17, 17, "#ffce3a");
  ovalo(c, 50, 32, 7, 7, "#4d5f63");
  forma(c, "#ffce3a", "M45 46h10v34H45ZM55 62h13v8H55ZM55 73h10v7H55Z");
};

/* Número fijo entre 0 y 1 para cada casilla: da variedad sin que el dibujo parpadee. */
const azarDeCasilla = (x, y) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5;
  return n - Math.floor(n);
};

/* Isla que se está dibujando. */
let tema = MUNDO[0];

/* Dibuja el piso de una casilla: agua, muelle, laguna, arena, camino o suelo. */
function dibujarSuelo(c, ch, x, y, t) {
  const w = (a, b) => mapa[b]?.[a] ?? "~",
    wet = (k) => "~PY".includes(k);
  if (wet(ch)) {
    const q = tema.colores.mar;
    c.fillStyle = q[0];
    c.fillRect(0, 0, 101, 101);
    const o = sinAnimacion ? 0 : Math.sin(t * 0.0012 + x * 1.7 + y) * 9;
    c.save();
    c.translate(o, 0);
    trazo(c, q[1], 4, azarDeCasilla(x, y) > 0.5 ? "M22 34q10-9 20 0t20 0" : "M40 72q9-8 18 0t18 0");
    c.restore();
    if (!wet(w(x, y - 1))) {
      c.fillStyle = q[2];
      c.fillRect(0, 0, 101, 22);
      c.fillStyle = q[3];
      c.fillRect(0, 22 + (sinAnimacion ? 0 : Math.sin(t * 0.002 + x) * 3), 101, 5);
    }
    if (ch == "P") {
      c.fillStyle = "#0003";
      c.fillRect(12, 8, 84, 96);
      c.fillStyle = "#b98a5a";
      c.fillRect(10, -2, 80, 104);
      c.fillStyle = "#8f6238";
      for (let i = 0; i < 4; i++) c.fillRect(10, i * 26 - 2, 80, 4);
      c.fillStyle = "#6f4638";
      c.fillRect(6, 60, 10, 40);
      c.fillRect(84, 60, 10, 40);
    }
    return;
  }
  if (ch == "L") {
    c.fillStyle = tema.colores.laguna[0];
    c.fillRect(0, 0, 101, 101);
    const o = sinAnimacion ? 0 : Math.sin(t * 0.001 + x + y * 2) * 8;
    c.save();
    c.translate(o, 0);
    trazo(
      c,
      tema.colores.laguna[1],
      5,
      azarDeCasilla(x, y) > 0.5 ? "M20 40q12-9 24 0t24 0" : "M34 70q10-8 20 0t20 0",
    );
    c.restore();
    if (w(x, y - 1) != "L") {
      c.fillStyle = "#0003";
      c.fillRect(0, 0, 101, 16);
    }
    return;
  }
  const sand =
    ch == "s" ||
    (ch != "." &&
      ch != "=" &&
      [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].some(([a, b]) => wet(w(x + a, y + b))) &&
      ch != "f");
  c.fillStyle = sand
    ? tema.colores.orilla[0]
    : (x + y) % 2
      ? tema.colores.suelo[0]
      : tema.colores.suelo[1];
  c.fillRect(0, 0, 101, 101);
  if (sand) {
    ovalo(c, 30 + azarDeCasilla(x, y) * 40, 40, 4, 3, tema.colores.orilla[1]);
    ovalo(c, 70, 76, 3, 2, tema.colores.orilla[1]);
  }
  if (("=123456F".includes(ch) && ch != "F") || ch == "=") {
    const p = (a, b) => "=123456FP".includes(w(a, b));
    c.fillStyle = tema.colores.camino[0];
    c.fillRect(
      p(x - 1, y) ? 0 : 14,
      p(x, y - 1) ? 0 : 14,
      (p(x + 1, y) ? 101 : 86) - (p(x - 1, y) ? 0 : 14),
      (p(x, y + 1) ? 101 : 86) - (p(x, y - 1) ? 0 : 14),
    );
    ovalo(c, 34, 40, 6, 4, tema.colores.camino[1]);
    ovalo(c, 66, 68, 5, 3, tema.colores.camino[1]);
  } else if (!sand && azarDeCasilla(x, y) > 0.45) {
    if (tema.adorno == "pasto")
      trazo(
        c,
        tema.colores.suelo[2],
        4,
        "M28 70q2-10-3-14M34 70q0-12 5-16M70 34q0-9-4-12M75 34q1-8 5-11",
      );
    else if (tema.adorno == "chispas") {
      ovalo(c, 28, 66, 5, 3, "#fff");
      ovalo(c, 70, 32, 5, 3, "#ffd23f");
      ovalo(c, 60, 76, 4, 3, "#7fdcc0");
    } else if (tema.adorno == "grietas")
      trazo(
        c,
        azarDeCasilla(y, x) > 0.7 ? "#ff7a3a" : tema.colores.suelo[2],
        4,
        "M16 40l18 10 8 20M64 20l10 16 16 4",
      );
    else if (tema.adorno == "nubes")
      trazo(c, tema.colores.suelo[2], 4, "M18 70q0-14 14-12 8-10 18 2M62 34q0-10 10-9 7-7 14 3");
    else trazo(c, tema.colores.suelo[2], 4, "M14 62q18-10 36 0t36 0M30 28q12-7 24 0");
  }
}

/* Los árboles. Para crear uno nuevo, agrega otro «else if (tema.arbol == ...)». */
function dibujarArbol(c, x, y) {
  const v = azarDeCasilla(x, y) > 0.5;
  if (tema.arbol != "nube")
    ovalo(c, 52, 90, tema.arbol == "paleta" || tema.arbol == "cactus" ? 26 : 42, 11, "#0000002e");
  if (tema.arbol == "redondo") {
    forma(c, "#6f4638", "M42 60h17v32H40Z");
    ovalo(c, 50, 36, 46, 44, v ? "#2d7a4c" : "#26704f");
    ovalo(c, 40, 24, 30, 26, v ? "#469a57" : "#3b8d5a");
    ovalo(c, 32, 14, 12, 8, "#74bd68");
  } else if (tema.arbol == "palmera") {
    trazo(c, "#a8743f", 12, v ? "M50 92Q40 60 56 24" : "M52 92Q62 60 46 24");
    const o = v ? 0 : -10;
    c.save();
    c.translate(o, 0);
    forma(c, "#1f8a5c", "M56 26Q22 2-4 30 26 18 56 30ZM56 26Q92 0 118 30 88 18 56 30Z");
    forma(
      c,
      "#35ab72",
      "M56 24Q26 26 8 58 38 36 58 30ZM56 24Q88 26 104 58 76 36 54 30ZM54 26Q40-8 62-26 74 2 60 28Z",
    );
    ovalo(c, 50, 32, 7, 7, "#6f4638");
    ovalo(c, 62, 33, 7, 7, "#5a3628");
    c.restore();
  } else if (tema.arbol == "cactus") {
    trazo(c, "#3f8a55", 26, "M50 86V14");
    trazo(c, "#3f8a55", 15, v ? "M50 62H20V36M50 50H82V22" : "M50 56H80V30M50 70H22V50");
    trazo(c, "#62b074", 4, "M46 82V14M56 82V14");
    ovalo(c, 50, 0, 9, 7, "#ff5f7a");
    ovalo(c, 50, -2, 4, 3, "#ffd23f");
  } else if (tema.arbol == "paleta") {
    trazo(c, "#fff", 9, "M50 92V40");
    const q = v ? ["#e0559b", "#ffd0e6"] : ["#2fa5c9", "#d3f3ff"];
    ovalo(c, 50, 20, 40, 40, q[0]);
    trazo(c, q[1], 7, "M50 20q8-8 12 2t-12 14-22-14 22-26 32 22-30 34");
    ovalo(c, 34, 2, 8, 5, "#ffffffaa");
  } else if (tema.arbol == "quemado") {
    trazo(c, "#1f171d", 13, "M50 92V36");
    trazo(
      c,
      "#1f171d",
      8,
      v ? "M50 62L22 34M50 50L80 18M50 36L42 2" : "M50 60L80 36M50 46L22 16M50 36L58 0",
    );
    ovalo(c, v ? 22 : 80, v ? 34 : 36, 6, 6, "#ff7a3a");
    ovalo(c, v ? 80 : 22, 18, 5, 5, "#ffc23d");
    ovalo(c, 50, 88, 20, 6, "#ff7a3a55");
  } else {
    ovalo(c, 50, 82, 44, 14, "#a9b9e4");
    ovalo(c, 26, 56, 28, 26, "#d7e1fa");
    ovalo(c, 74, 58, 28, 24, "#cdd8f5");
    ovalo(c, 50, 40, 36, 36, "#ffffff");
    ovalo(c, 40, 28, 16, 11, "#f4f8ff");
  }
}

/* Medallón con el número de la cueva, o la brasa si ya está lista. */
const dibujarNumero = (c, n, done_, t) => {
  ovalo(c, 50, -10, 19, 19, "#062a32");
  if (done_) enCasilla(c, 32, -30, 36, (c) => dibujarBrasa(c, t));
  else {
    c.fillStyle = "#ffe9b0";
    c.font = '700 30px "Atkinson Hyperlegible",sans-serif';
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(n, 50, -8);
    c.textAlign = "start";
  }
};

/* Las entradas de las cuevas. Para crear una nueva, agrega otro «else if (tema.entrada == ...)». */
function dibujarEntrada(c, n, x, y, t) {
  const d = cuevaLista(n - 1);
  ovalo(c, 50, 94, 78, 14, "#0000002e");
  if (n == 1) {
    ovalo(c, 50, 60, 86, 46, tema.colores.orilla[0]);
    ovalo(c, 50, 60, 76, 38, tema.entrada == "galleta" ? "#8f5438" : "#2f8f9a");
    ovalo(c, 50, 56, 66, 28, tema.entrada == "galleta" ? "#a5694a" : "#4fb0b5");
    enCasilla(c, -6, -52, 112, (c) => dibujarSapo(c, 2, false, t));
    ovalo(c, 102, 8, 17, 17, "#062a32");
    if (d) enCasilla(c, 86, -10, 32, (c) => dibujarBrasa(c, t));
    else {
      c.fillStyle = "#ffe9b0";
      c.font = '700 28px "Atkinson Hyperlegible",sans-serif';
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("1", 102, 10);
      c.textAlign = "start";
    }
    return;
  }
  const a = tema.colores.roca;
  if (tema.entrada == "piedra") {
    forma(c, a[0], "M-24 94V-6L50-56 124-6V94Z");
    forma(c, a[1], "M-36 2L50-70 136 2 124 12 50-46-24 12Z");
    forma(c, a[2], "M78 94V-18L124 12V94Z");
    forma(c, "#6cb45a", "M-30 2l20-16 4 12 10-4 2 14-20 10Z");
  } else if (tema.entrada == "castillo") {
    forma(c, "#e8c27a", "M-28 94V-4h18v14H6V-4h18v-34h14v12h24v-12h14v34h18v14h16V-4h18V94Z");
    forma(c, "#cfa35a", "M80 94V-4h14v14h16V-4h18V94Z");
    trazo(c, "#b98a4c", 3, "M-20 40H10M-20 66H10M90 40h30M90 66h30");
    trazo(c, "#8c6142", 4, "M31-38v-30");
    forma(c, "#ff6b57", "M31-68l26 10-26 10Z");
  } else if (tema.entrada == "piramide") {
    forma(c, "#d9824a", "M-46 94L50-66 146 94Z");
    forma(c, "#b5602f", "M50-66L146 94H76Z");
    trazo(c, "#a5532a", 3, "M-18 48H24M2 14H34M70 48h40M62 14h26");
  } else if (tema.entrada == "galleta") {
    forma(c, "#b5713f", "M-18 94V6H118V94Z");
    forma(c, "#97582d", "M80 94V6h38V94Z");
    forma(
      c,
      "#ffd7e8",
      "M-36 12L50-66 136 12Q122 30 108 12 94 30 80 12 65 30 50 12 35 30 20 12 6 30-8 12-22 30-36 12Z",
    );
    for (const [p, q, k] of [
      [0, -6, "#e0559b"],
      [24, -30, "#ffd23f"],
      [80, -28, "#2fa5c9"],
      [104, -6, "#57bfa6"],
    ])
      ovalo(c, p, q, 6, 6, k);
    trazo(c, "#fff", 5, "M2 30v54M100 30v54");
  } else if (tema.entrada == "volcan") {
    forma(c, "#4a3a44", "M-50 94Q0 62 18-52H82Q100 62 150 94Z");
    forma(c, "#2e222a", "M82-52Q100 62 150 94H88Z");
    forma(c, "#ff6a2a", "M18-52H82Q80-26 72-34 66-4 58-30 50 2 42-32 28-12 18-52Z");
    forma(c, "#ffc23d", "M28-52H72Q62-42 50-44 36-42 28-52Z");
  } else {
    forma(c, "#c9bdf0", "M-12 94V4H112V94Z");
    forma(c, "#ffffff", "M-26 94V2h22v92ZM104 94V2h22v92Z");
    forma(c, "#e3dcfa", "M-36 8V-12L50-62 136-12V8Z");
    forma(c, "#f7d98a", "M-36 2H136v8H-36Z");
    ovalo(c, -20, 92, 22, 12, "#fff");
    ovalo(c, 122, 92, 22, 12, "#fff");
  }
  forma(c, "#140c14", "M22 96V34q28-34 56 0v62Z");
  if (!partida.puentes[idCueva(n - 1)] && !partida.llaves[idCueva(n - 1)] && !partida.modoDocente) {
    forma(c, "#7b4a35", "M24 96V36q26-30 52 0v60Z");
    trazo(c, "#5b3325", 3, "M42 26v70M58 26v70");
    ovalo(c, 50, 62, 8, 8, "#ffce3a");
    forma(c, "#4a2a22", "M48 61h4l2 8h-8Z");
  }
  dibujarNumero(c, n, d, t);
}

/* Dibuja un faro, encendido o apagado. */
function dibujarFaro(c, on, t, col = tema.colores.faro, sky) {
  ovalo(c, 50, 94, 84, 15, "#0000002e");
  forma(c, "#fff4e2", "M-12 96L8-210H92L112 96Z");
  forma(c, col, "M-5-14L0-84H100L105-14ZM5-150L8-195H92L95-150Z");
  forma(c, "#07364033", "M62 96L56-210H92L112 96Z");
  forma(c, "#0f4655", "M-6-206H106v-14H-6ZM18-218h64v-50H18ZM8-266q42-50 84 0Z");
  forma(c, on ? "#fff0b0" : "#2c5763", "M28-224h44v-38H28Z");
  forma(c, "#062a32", "M28 96V38q22-28 44 0v58Z");
  if (on) {
    const a = c.globalAlpha;
    c.globalAlpha = 0.35 + (sinAnimacion ? 0 : 0.12 * Math.sin(t * 0.002));
    forma(c, "#fff0b0", "M50-243L-900-420V-80ZM50-243L900-420V-80Z");
    c.globalAlpha = a;
  }
}

/* Dibuja el barco. Lleva un banderín por cada faro encendido. */
function dibujarBarco(c, d, t, crew) {
  const b = sinAnimacion ? 0 : Math.sin(t * 0.003) * 3,
    H = ["#c9482f", "#8f2c1e", "#f2d3a0"];
  ovalo(c, 50, 104, 64, 12, "#0000002e");
  c.save();
  c.translate(0, b);
  if (d == 1 || d == 3) {
    c.save();
    if (d == 3) {
      c.translate(100, 0);
      c.scale(-1, 1);
    }
    trazo(c, "#7b4a35", 6, "M36 80V-40");
    forma(c, "#fff4e2", "M40-36Q92-10 88 40H40Z");
    forma(c, "#f3d9b5", "M40 10q26 4 50 6 0 14-2 24H40Z");
    forma(c, "#ff7a59", "M32-30Q0 0-4 40H32Z");
    for (let i = 0; i < farosEncendidos(); i++)
      forma(
        c,
        ["#ffce3a", "#6cc7f2", "#ff8a6b", "#f48fc0", "#ff6a2a", "#b79af2"][i % 6],
        `M36 ${-44 - i * 9}l20 4-20 5Z`,
      );
    c.restore();
    if (crew) enCasilla(c, d == 1 ? 6 : 30, 8, 70, (c) => dibujarPersonaje(c, d, false, 0, t));
    c.save();
    if (d == 3) {
      c.translate(100, 0);
      c.scale(-1, 1);
    }
    forma(c, H[0], "M-16 66H124Q116 104 88 106H14Q-8 102-16 66Z");
    forma(c, H[1], "M-8 86H118Q108 105 88 106H14Q-2 102-8 86Z");
    forma(c, H[2], "M-20 62H128v9H-20Z");
    c.restore();
  } else {
    forma(c, H[0], "M50 34Q96 46 92 92 84 110 50 110T8 92Q4 46 50 34Z");
    forma(c, "#8f6238", "M50 46Q84 54 82 86 76 98 50 98T18 86Q16 54 50 46Z");
    if (d == 2) {
      trazo(c, "#7b4a35", 6, "M50 60V-44");
      forma(c, "#fff4e2", "M8-34Q50-46 92-34V22Q50 34 8 22Z");
      forma(c, "#ff7a59", "M36-38q14-3 28 0v66q-14 3-28 0Z");
    }
    if (crew) enCasilla(c, 14, 18, 72, (c) => dibujarPersonaje(c, d, false, 0, t));
    if (d == 0) {
      trazo(c, "#7b4a35", 6, "M50 60V-44");
      c.globalAlpha = 0.93;
      forma(c, "#fff4e2", "M8-34Q50-46 92-34V14Q50 26 8 14Z");
      forma(c, "#ff7a59", "M36-38q14-3 28 0v58q-14 3-28 0Z");
      c.globalAlpha = 1;
    }
    forma(c, H[2], "M8 88Q50 112 92 88v9Q50 122 8 97Z");
    forma(c, H[1], "M10 97Q50 122 90 97 82 114 50 115T10 97Z");
  }
  c.restore();
}

/* Elige qué enemigo dibujar según la isla. */
function dibujarEnemigo(c, k, t) {
  if (k == "k") {
    dibujarCangrejo(c, t, tema.colores.cangrejo);
    if (tema.conAguijon) trazo(c, tema.colores.cangrejo[0], 8, "M50 50Q84 40 76 12 72 0 60 8");
  } else if (tema.tipoEnemigo == "llama") {
    ovalo(c, 50, 90, 26, 7, "#00000040");
    const y = Math.sin(t * 0.006) * 4;
    c.save();
    c.translate(0, y);
    forma(
      c,
      tema.colores.enemigo[0],
      "M50 2q36 34 32 60-6 24-32 24T18 62q-2-18 14-34 4 10 10 10 0-20 8-36Z",
    );
    forma(
      c,
      tema.colores.enemigo[1],
      "M50 34q22 18 18 34-5 14-18 14T32 68q0-12 8-18 5 5 6 5 0-12 4-21Z",
    );
    dibujarOjos(c);
    c.restore();
  } else dibujarBruma(c, t, tema.colores.enemigo);
}

/* Ojos de los enemigos de fuego. */
const dibujarOjos = (c) => {
  ovalo(c, 39, 54, 7, 9, "#fff");
  ovalo(c, 61, 54, 7, 9, "#fff");
  ovalo(c, 40, 56, 3.5, 4.5, "#2a1620");
  ovalo(c, 60, 56, 3.5, 4.5, "#2a1620");
};

/* Dibuja lo que hay sobre una casilla según su letra. */
function dibujarObjeto(c, ch, x, y, t) {
  const a = tema.colores.roca,
    u = tema.colores.arbusto;
  if (ch == "T") dibujarArbol(c, x, y);
  else if (ch == "#") {
    forma(c, a[0], "M2 100V24q8-22 48-22t48 22v76Z");
    forma(c, a[1], "M2 34q4-30 48-32t48 32q-20 14-48 8T2 34Z");
    trazo(c, a[2], 4, "M30 60l8 20M66 54l-5 22");
  } else if (ch == "b") {
    ovalo(c, 50, 88, 36, 9, "#0000002e");
    ovalo(c, 50, 60, 38, 30, u[0]);
    ovalo(c, 40, 50, 22, 16, u[1]);
    ovalo(c, 62, 62, 5, 5, u[2]);
    ovalo(c, 34, 66, 5, 5, u[2]);
    ovalo(c, 54, 42, 5, 5, u[2]);
  } else if (ch == "f") {
    for (const [p, q, k] of [
      [28, 40, 0],
      [66, 30, 1],
      [58, 74, 0],
    ]) {
      const f = tema.colores.flores[k];
      trazo(c, tema.tipoEnemigo == "llama" ? "#2a1a20" : "#3a8f4a", 4, `M${p} ${q}v14`);
      ovalo(c, p - 5, q, 5, 5, f);
      ovalo(c, p + 5, q, 5, 5, f);
      ovalo(c, p, q - 5, 5, 5, f);
      ovalo(c, p, q + 5, 5, 5, f);
      ovalo(c, p, q, 4, 4, f == "#ffce3a" || f == "#ffd23f" ? "#fff" : "#ffce3a");
    }
  } else if (ch == "N") {
    ovalo(c, 50, 92, 28, 8, "#00000040");
    forma(c, "#2f6f9f", "M28 46h44l8 44H20Z");
    ovalo(c, 50, 34, 21, 21, "#d99a72");
    forma(c, "#f1fbf4", "M29 36q21 40 42 0 2 34-21 36-23-2-21-36Z");
    forma(c, "#073640", "M26 26q24-30 48 0v6H26Z");
    ovalo(c, 42, 34, 3, 4, "#2a1620");
    ovalo(c, 58, 34, 3, 4, "#2a1620");
  } else if (ch == "Y") dibujarBarco(c, 2, t);
  else if (ch == "F") dibujarFaro(c, faroEncendido(), t);
  else if ("123456".includes(ch)) dibujarEntrada(c, +ch, x, y, t);
}
