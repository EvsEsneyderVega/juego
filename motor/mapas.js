/* ==========================================================================
   CÓMO SE ARMAN LAS SALAS Y LOS MAPAS

   Letras del mapa de una isla:
     ~ agua   . suelo   s orilla   = camino   P muelle   Y barco   L laguna
     T árbol  # roca    b arbusto  f flores   N Tomás    F faro    1 a 6 cuevas
     m y k    lugares donde aparecen los enemigos
   ========================================================================== */

/* Sigue una solución y anota el camino en letras. Así se sabe por dónde excavar la sala. */
const recorrerSolucion = (q) => {
  let o = "",
    n = 0;
  const run = (a, s) => {
    for (const b of a) {
      if (++n > 900) throw "largo";
      if ("AIDU".includes(b.tipo)) o += b.tipo;
      else if (b.tipo == "G") o += "e";
      else if (b.tipo == "R")
        for (let i = 0, k = b.numero == "p" ? s.v : b.numero; i < k; i++) run(b.dentro, s);
      else if (b.tipo == "T") run(q.truco, s);
      else if (b.tipo == "V") s.v = b.numero;
      else if (b.tipo == "W") s.v += b.numero;
      else if ("SEH".includes(b.tipo))
        throw Error(
          "A la sala «" +
            (q.nombre || "") +
            "» le falta el dato «caminos», porque su solución tiene condiciones.",
        );
    }
  };
  run(q.solucion, { v: 0 });
  return o;
};

/* Dice qué letras de bloque aparecen en un programa. */
const bloquesUsados = (a, o = new Set()) => {
  for (const b of a || []) {
    o.add(b.tipo);
    bloquesUsados(b.dentro, o);
    bloquesUsados(b.siNo, o);
  }
  return o;
};

/* Cuenta los bloques de un programa, incluidos los de adentro. */
const contarBloques = (a) =>
  a.reduce(
    (n, b) =>
      n + 1 + (b.dentro ? contarBloques(b.dentro) : 0) + (b.siNo ? contarBloques(b.siNo) : 0),
    0,
  );

/* Convierte un camino en letras en un mapa: excava las casillas y pone enemigos, luciérnagas, llave, puerta y meta. */
function excavarMapa(str, toadly, x = {}) {
  let X = 0,
    Y = 0,
    d = 1,
    n = 0,
    mark = "",
    moved = false;
  const m = new Map([["0,0", "."]]),
    corner = [];
  for (const ch of str) {
    const k = X + "," + Y;
    if ("IDU".includes(ch)) {
      if (moved && k != "0,0" && !corner.includes(k)) corner.push(k);
      if (ch == "U" && moved && !toadly && m.get(k) == ".") m.set(k, "g");
      d = (d + { I: 3, D: 1, U: 2 }[ch]) % 4;
      moved = false;
    } else if (ch == "A") {
      X += DX[d];
      Y += DY[d];
      n++;
      moved = true;
      const q = X + "," + Y;
      if (!m.has(q) || m.get(q) == ".") m.set(q, x[n] || mark || ".");
      mark = "";
    } else mark = ch;
  }
  if (toadly) {
    m.set("0,0", "h");
    const L = corner.length,
      j = Math.min(4, L);
    for (let i = 1; i <= j; i++) m.set(corner[Math.round((i * L) / j) - 1], "g");
  } else {
    m.set("0,0", ">");
    m.set(X + "," + Y, "*");
  }
  const ps = [...m.keys()].map((k) => k.split(",").map(Number)),
    x0 = Math.min(...ps.map((p) => p[0])) - 1,
    x1 = Math.max(...ps.map((p) => p[0])) + 1,
    y0 = Math.min(...ps.map((p) => p[1])) - 1,
    y1 = Math.max(...ps.map((p) => p[1])) + 1;
  const g = [];
  for (let y = y0; y <= y1; y++) {
    let r = "";
    for (let x = x0; x <= x1; x++)
      r +=
        m.get(x + "," + y) ||
        (toadly && x > x0 && x < x1 && y > y0 && y < y1 && (x * 7 + y * 13) % 5 ? "." : "#");
    g.push(r);
  }
  return g;
}

/* Problemas encontrados al armar las salas. Se ven en revisar.html. */
const avisosDeSalas = [];

/* Completa lo que no escribiste en una sala: mapa, bloques disponibles y máximo de bloques. */
const prepararSala = (s, nivel) => {
  if (s.mapas) return { ...s, truco: s.truco || [] };
  const u = bloquesUsados(s.solucion);
  bloquesUsados(s.truco, u);
  const base = ["AIDUR", "AIDUG", "AIDUR", "AIDGHSE", "AIDURT", "AIDURVW"][nivel];
  return {
    ...s,
    truco: s.truco || [],
    maximo:
      s.maximo ||
      (nivel ? contarBloques(s.solucion) + contarBloques(s.truco || []) + (nivel == 1 ? 3 : 1) : 0),
    bloques: s.bloques || [..."AIDUGRHSETVWC"].filter((t) => base.includes(t) || u.has(t)).join(""),
    mapas: hacerMapas(s, nivel),
  };
};

/* Dibuja los mapas de una sala. Si algo falta, pone una sala sencilla para que el juego no se detenga. */
function hacerMapas(s, nivel) {
  try {
    return (s.caminos || [recorrerSolucion(s)]).map((c) => excavarMapa(c, nivel == 0, s.objetos));
  } catch (e) {
    avisosDeSalas.push(
      e.message.includes("A la sala")
        ? e.message
        : "Sala «" + s.nombre + "»: revisa su solución (" + e.message + ").",
    );
    return [["#####", "#>.*#", "#####"]];
  }
}

/* Las islas de 4-islas.js, con todas sus salas ya preparadas. El resto del juego lee de aquí. */
const MUNDO = ISLAS.map((v) => ({
  ...v,
  cuevas: v.cuevas.map((nombre, c) => ({
    nombre,
    nivel: NIVELES[c].nombre,
    leccion: NIVELES[c].leccion,
    salas: v.salas[c].map((s) => prepararSala(s, c)),
  })),
}));

/* Tamaño de cada isla en casillas. */
const LADO = 30;

/* Arbustos de más en cada isla. Con un número mayor, cuesta más encontrar las llaves y la capa. */
const ARBUSTOS_EXTRA = 28;

/* Cuántas islas hay. Se actualiza solo cuando agregas una. */
const TOTAL = MUNDO.length;
const NUMEROS = [
  "cero",
  "uno",
  "dos",
  "tres",
  "cuatro",
  "cinco",
  "seis",
  "siete",
  "ocho",
  "nueve",
  "diez",
];

/* Escribe un número pequeño con letras. */
const enLetras = (n) => NUMEROS[n] || n;

/* ---------- mapas ---------- */

/* Azar que siempre da los mismos resultados: así cada isla tiene siempre el mismo mapa. */
const azarFijo = (a) => () => {
  a |= 0;
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/* Dibuja el mapa de una isla: tierra, orilla, muelle, caminos entre cuevas, árboles, arbustos, llaves y enemigos. Las letras se explican al inicio del archivo. */
function crearMapa(i) {
  const R_ = azarFijo(77 + i * 13),
    sp = MUNDO[i],
    g = [],
    at_ = (x, y) => g[y]?.[x] ?? "~",
    key = (x, y) => x + "," + y;
  for (let y = 0; y < LADO; y++) {
    g.push([]);
    for (let x = 0; x < LADO; x++)
      g[y].push(x > 0 && y > 0 && x < 29 && y < 28 && MUNDO[i].forma(x, y) ? "." : "~");
  }
  for (const [a, b, r] of sp.lagunas)
    if (r)
      for (let y = 0; y < LADO; y++)
        for (let x = 0; x < LADO; x++)
          if (g[y][x] == "." && Math.hypot(x - a, y - b) < r) g[y][x] = "L";
  const land = [];
  for (let y = 0; y < LADO; y++)
    for (let x = 0; x < LADO; x++)
      if (g[y][x] == ".") {
        if (
          [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ].some(([a, b]) => at_(x + a, y + b) == "~")
        )
          g[y][x] = "s";
        land.push([x, y]);
      }
  /* muelle abajo */
  const dx = 15;
  let dy = 28;
  while (g[dy][dx] == "~") dy--;
  const nodes = [...sp.lugarCuevas, sp.lugarFaro],
    hold = new Set();
  nodes.forEach(([x, y], k) => {
    g[y][x] = k < 6 ? String(k + 1) : "F";
    for (let b = -2; b <= 1; b++) for (let a = -1; a <= 1; a++) hold.add(key(x + a, y + b));
    if (k == 6) for (let b = -5; b < 0; b++) hold.add(key(x, y + b));
  });
  for (let y = dy - 1; y <= dy + 1; y++) for (let x = dx - 2; x <= dx + 2; x++) hold.add(key(x, y));
  const open = (x, y) => ".s=P".includes(at_(x, y));
  const cost = new Map(),
    cs = (x, y) => {
      const k = key(x, y);
      if (!cost.has(k)) cost.set(k, 1 + R_() * 1.6 + (g[y][x] == "s" ? 3 : 0));
      return g[y][x] == "=" ? 0.35 : cost.get(k);
    };
  const road = (a, b) => {
    const D = { [a]: 0 },
      prev = {},
      q = [[0, a]];
    while (q.length) {
      q.sort((m, n) => m[0] - n[0]);
      const [d, u] = q.shift();
      if (u[0] == b[0] && u[1] == b[1]) break;
      if (d > D[u]) continue;
      for (const [p, r] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const v = [u[0] + p, u[1] + r];
        if (!open(...v)) continue;
        const e = d + cs(...v);
        if (!(D[v] <= e)) {
          D[v] = e;
          prev[v] = u;
          q.push([e, v]);
        }
      }
    }
    let u = b;
    while (u) {
      if (g[u[1]][u[0]] != "P") g[u[1]][u[0]] = "=";
      u = prev[u];
    }
  };
  let from = [dx, dy];
  for (const [x, y] of nodes) {
    road(from, [x, y + 1]);
    from = [x, y + 1];
  }
  for (let k = 1; k <= 2; k++) g[dy + k][dx] = "P";
  g[dy + 3]?.[dx] && (g[dy + 3][dx] = "Y");
  if (!g[dy + 3]) g[dy + 2][dx] = "Y";
  const free = (x, y) => ".s".includes(at_(x, y)) && !hold.has(key(x, y));
  g[dy - 1][dx - 1] = g[dy - 1][dx - 1] == "=" ? "=" : "N";
  let np = [dx - 1, dy - 1];
  if (g[np[1]][np[0]] != "N") {
    np = [dx + 1, dy - 1];
    g[np[1]][np[0]] = "N";
  }
  const reach = () => {
    const s = new Set([key(dx, dy)]),
      q = [[dx, dy]];
    while (q.length) {
      const [x, y] = q.pop();
      for (const [a, b] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const k = key(x + a, y + b);
        if (!s.has(k) && ".s=Pfmk".includes(at_(x + a, y + b))) {
          s.add(k);
          q.push([x + a, y + b]);
        }
      }
    }
    return s;
  };
  const wav = (x, y) =>
    Math.sin(x * 0.9 + i * 2) + Math.sin(y * 0.8 + i) + Math.sin((x + y) * 0.6 + i * 3);
  for (const [x, y] of land) {
    if (!free(x, y)) continue;
    const nr = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].some(([a, b]) => at_(x + a, y + b) == "="),
      v = wav(x, y) + R_() * 1.5;
    if (g[y][x] == "s") {
      if (sp.arbolesEnOrilla && R_() < 0.16 && !nr) g[y][x] = "T";
      continue;
    }
    if (v > (nr ? 2.7 : 1.55)) g[y][x] = R_() < (sp.rocas || 0.16) ? "#" : "T";
    else if (R_() < 0.07) g[y][x] = "b";
    else if (R_() < 0.1) g[y][x] = "f";
  }
  /* llaves: un arbusto al que se pueda llegar, cerca de su cueva */
  const keys = [null];
  for (let c = 1; c < 6; c++) {
    const s = reach(),
      [cx, cy] = sp.lugarCuevas[c];
    const cand = land
      .filter(
        ([x, y]) =>
          free(x, y) &&
          g[y][x] != "s" &&
          g[y][x] != "L" &&
          !keys.some((k) => k && Math.hypot(k[0] - x, k[1] - y) < 3) &&
          [
            [0, 1],
            [0, -1],
            [1, 0],
            [-1, 0],
          ].some(([a, b]) => s.has(key(x + a, y + b))) &&
          Math.hypot(x - cx, y - cy) > 2.8,
      )
      .sort(
        (a, b) =>
          Math.abs(Math.hypot(a[0] - cx, a[1] - cy) - 5) -
          Math.abs(Math.hypot(b[0] - cx, b[1] - cy) - 5),
      );
    const k = cand.find(([x, y]) => {
      const o = g[y][x];
      g[y][x] = "b";
      const z = reach(),
        ok = nodes.every(([a, b]) => z.has(key(a, b + 1)));
      if (!ok) g[y][x] = o;
      return ok;
    });
    keys.push(k);
  }
  const s = reach();
  let n = 0;
  for (const [x, y] of land
    .map((p) => [R_(), p])
    .sort((a, b) => a[0] - b[0])
    .map((p) => p[1]))
    if (
      n < 6 + i &&
      "." == g[y][x] &&
      s.has(key(x, y)) &&
      Math.hypot(x - dx, y - dy) > 5 &&
      ![...Array(n)].length + 1 &&
      !land.some(([a, b]) => "mk".includes(g[b][a]) && Math.hypot(a - x, b - y) < 4)
    )
      g[y][x] = n++ % 3 == 2 ? "k" : "m";
  /* más arbustos, para esconder mejor las llaves y la capa. Nunca cierran un camino. */
  const mezclar = (l) =>
    l
      .map((p) => [R_(), p])
      .sort((a, b) => a[0] - b[0])
      .map((p) => p[1]);
  let puestos = 0,
    alcance = reach().size;
  for (const [x, y] of mezclar(land)) {
    if (puestos == ARBUSTOS_EXTRA) break;
    if (!".f".includes(g[y][x]) || hold.has(key(x, y)) || !reach().has(key(x, y))) continue;
    const o = g[y][x];
    g[y][x] = "b";
    const z = reach().size;
    if (z == alcance - 1) {
      alcance = z;
      puestos++;
    } else g[y][x] = o;
  }
  /* capa: un arbusto al que se pueda llegar, lejos del muelle y de las llaves */
  const z = reach(),
    capa =
      mezclar(land).find(
        ([x, y]) =>
          g[y][x] == "b" &&
          Math.hypot(x - dx, y - dy) > 9 &&
          !keys.some((k) => k && Math.hypot(k[0] - x, k[1] - y) < 2) &&
          [
            [0, 1],
            [0, -1],
            [1, 0],
            [-1, 0],
          ].some(([a, b]) => z.has(key(x + a, y + b))),
      ) || null;
  return {
    g: g.map((r) => r.join("")),
    keys,
    capa,
    dock: [dx + 0.5, dy + 0.8],
    boat: [dx + 0.5, dy + 3.2],
    npc: [np[0] + 0.5, np[1] + 0.7],
  };
}

/* El mapa ya creado de cada isla. */
const MAPAS = MUNDO.map((_, i) => crearMapa(i));
let islaActual = 0,
  mapa = MAPAS[0].g;

/* Cambia la isla en la que está el jugador. */
const cambiarIsla = (i) => {
  islaActual = i;
  mapa = MAPAS[i].g;
  partida.isla = i;
};
