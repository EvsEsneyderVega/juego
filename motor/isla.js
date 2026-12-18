/* ==========================================================================
   CAMINAR POR LA ISLA
   ========================================================================== */

const lienzoIsla = $("#wc"),
  pincelIsla = lienzoIsla.getContext("2d"),
  lienzoSala = $("#rc"),
  pincelSala = lienzoSala.getContext("2d");

/* Ajusta un lienzo al tamaño de la pantalla. */
const ajustarLienzo = (c) => {
  const d = Math.min(devicePixelRatio || 1, 2),
    w = (c.clientWidth * d) | 0,
    h = (c.clientHeight * d) | 0;
  if (w && (c.width != w || c.height != h)) {
    c.width = w;
    c.height = h;
  }
};

/* Pantalla actual: title, make, world (isla), sea (mar), room (sala), cave (puente) o bow (arco). */
let pantalla = "title";

/* El jugador en la isla: lugar, dirección (d), vidas (hp) y tiempo de protección (inv). */
let jugador = { x: 15.5, y: 25, d: 2, hp: 3, hit: 0, inv: 0, walk: false };
let enemigos = [];
let cortados = {};
let premios = [];
let teclas = {};
let cruceta = -1;
let tarjetaAbierta = false;

/* Pone los enemigos en su lugar. Si el faro está encendido, no hay. */
const crearEnemigos = () => {
  enemigos = [];
  cortados = {};
  premios = [];
  if (!faroEncendido())
    mapa.forEach((r, y) =>
      [...r].forEach((ch, x) => {
        if (ch == "m" || ch == "k")
          enemigos.push({
            x: x + 0.5,
            y: y + 0.8,
            hx: x + 0.5,
            hy: y + 0.8,
            k: ch,
            d: x % 4,
            t: 0,
            hp: ch == "k" ? 1 : 2,
            inv: 0,
          });
      }),
    );
};

/* Letra que hay en una casilla del mapa. */
const casilla = (x, y) => {
  const c = mapa[y]?.[x] ?? "~";
  return (c == "b" && cortados[x + "," + y]) || c == "m" || c == "k" ? "." : c;
};

/* ¿No se puede caminar por esta casilla? */
const esSolido = (x, y) => "~TL#bNY123456F".includes(casilla(x, y));

/* ¿Chocaría alguien parado en este punto? */
const chocaEn = (x, y, r = 0.27) =>
  esSolido(Math.floor(x - r), Math.floor(y)) ||
  esSolido(Math.floor(x + r), Math.floor(y)) ||
  esSolido(Math.floor(x - r), Math.floor(y - 0.25)) ||
  esSolido(Math.floor(x + r), Math.floor(y - 0.25));

/* Corazón lleno o vacío. */
const iconoCorazon = (f) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C2 14 2 4 8 4q3 0 4 3 1-3 4-3c6 0 6 10-4 17Z" fill="${f ? "#ff6b57" : "#1a5866"}"/></svg>`;

/* Llama de las brasas. */
const iconoLlama = (f) =>
  `<svg viewBox="20 8 60 72" aria-hidden="true"><path d="M50 12q30 26 24 46-4 18-24 18T26 58q-2-16 10-26 4 8 8 8 0-16 6-28Z" fill="${f ? "#ffce3a" : "#1a5866"}"/></svg>`;

/* Faro pequeño. */
const iconoFaro =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 22L9.500 9h5L16 22ZM8.500 8V4L12 1.500 15.500 4v4Z" fill="#fff4e2"/><path d="M1 4l6 1.500L1 8ZM23 4l-6 1.500L23 8Z" fill="#ffce3a"/></svg>';

/* Corazones, brasas y el mensaje que dice qué hacer ahora. */
function actualizarAvisos() {
  const sea = pantalla == "sea";
  $("#hearts").hidden = sea;
  $("#hearts").innerHTML = Array.from({ length: corazonesMaximos() }, (_, i) =>
    iconoCorazon(i < jugador.hp),
  ).join("");
  $("#hearts").setAttribute("aria-label", jugador.hp + " corazones");
  $("#embers").innerHTML =
    (sea ? iconoFaro : iconoLlama(1)) +
    `<b>${sea ? farosEncendidos() : brasas()} de ${sea ? TOTAL : 6}</b>`;
  $("#embers").setAttribute(
    "aria-label",
    sea ? farosEncendidos() + " de " + TOTAL + " faros encendidos" : brasas() + " de 6 brasas",
  );
  $("#snd").setAttribute("aria-pressed", !partida.sinSonido);
  $("#snd").innerHTML =
    `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l6-5v16l-6-5H3Z" fill="#f1fbf4"/><path d="${partida.sinSonido ? "M16 9l6 6M22 9l-6 6" : "M16 8q3 4 0 8M19 5q5 7 0 14"}" fill="none" stroke="#f1fbf4" stroke-width="2.4" stroke-linecap="round"/></svg>`;
  let m;
  if (sea) {
    const n = MUNDO.findIndex((_, q) => !faroEncendido(q));
    m = n < 0 ? "Todos los faros están encendidos" : "Sigue la flecha, o navega a donde quieras";
  } else {
    const n = [0, 1, 2, 3, 4, 5].find((c) => !cuevaLista(c));
    m = faroEncendido()
      ? farosEncendidos() == TOTAL
        ? "Todos los faros están encendidos"
        : "Faro encendido: vuelve al barco"
      : n == null
        ? "Ve al faro: ya puedes encenderlo"
        : n == 0
          ? `Entra a la cueva 1: ${cueva(0).nombre}`
          : partida.puentes[idCueva(n)]
            ? `Sigue en la cueva ${n + 1}: ${cueva(n).nombre}`
            : !partida.llaves[idCueva(n)]
              ? `Busca la llave de la cueva ${n + 1} entre los arbustos`
              : `Lleva la llave a la cueva ${n + 1}: ${cueva(n).nombre}`;
  }
  $("#quest span").textContent = m;
}

/* Cambia de pantalla. */
function mostrarPantalla(m) {
  pantalla = m;
  for (const i of ["title", "make", "world", "room", "cave", "bow"])
    $("#" + i).hidden = i != (m == "sea" ? "world" : m);
  for (const k of [lienzoPersonaje, lienzoCueva, lienzoArco]) ajustarLienzo(k);
  teclas = {};
  cruceta = -1;
  if (m == "world" || m == "sea") {
    ajustarLienzo(lienzoIsla);
    actualizarAvisos();
  }
}

/* «Y» si está junto al barco, «N» si está junto a Tomás. */
const quienEstaCerca = () => {
  const q = MAPAS[islaActual];
  return Math.hypot(jugador.x - q.boat[0], jugador.y - q.boat[1] + 0.6) < 1.5
    ? "Y"
    : Math.hypot(jugador.x - q.npc[0], jugador.y - q.npc[1]) < 1.5
      ? "N"
      : "";
};

/* Llega a una isla y deja al jugador en el muelle. */
function desembarcar(i, fresh) {
  cambiarIsla(i);
  tema = MUNDO[i];
  crearEnemigos();
  const q = MAPAS[i];
  jugador = {
    x: q.dock[0],
    y: q.dock[1] + (fresh ? 0 : 0.3),
    d: fresh ? 2 : 0,
    hp: corazonesMaximos(),
    hit: 0,
    inv: 1,
    walk: false,
  };
  partida.barco = null;
  guardar();
  mostrarPantalla("world");
  if (!partida.vistos["i" + i]) {
    partida.vistos["i" + i] = 1;
    guardar();
    if (i || !fresh)
      abrirTarjeta(
        MUNDO[i].nombre,
        `<p>Nivel ${i + 1}: ${MUNDO[i].descripcion}. Hay seis cuevas y un faro apagado.</p>`,
        [["Explorar", null, 1]],
      );
  }
}

/* Sube al barco y sale al mar. */
function zarpar() {
  const p = LUGARES[islaActual];
  partida.barco = [p[0], p[1] + 9.2];
  velocidadX = velocidadY = 0;
  rumbo = 2;
  guardar();
  mostrarPantalla("sea");
  sonar(262, 330, 392);
  if (!partida.vistos.sea) {
    partida.vistos.sea = 1;
    guardar();
    abrirTarjeta(
      "¡A navegar!",
      "<p>Usa la cruceta para mover el barco. Hay " +
        enLetras(TOTAL) +
        " islas, y puedes visitarlas en el orden que quieras. La flecha señala la más fácil que te falta.</p>",
      [["Zarpar", null, 1]],
    );
  }
}

/* Hacia dónde queda un punto visto desde otro: «arriba y a la derecha». */
const haciaDonde = (dx, dy) =>
  [
    Math.abs(dy) > 1 && (dy < 0 ? "arriba" : "abajo"),
    Math.abs(dx) > 1 && (dx < 0 ? "a la izquierda" : "a la derecha"),
  ]
    .filter(Boolean)
    .join(" y ");

/* Ayuda de Tomás para la próxima llave, si la cueva anterior ya está lista. */
const pistaDeLlave = () => {
  const n = [0, 1, 2, 3, 4, 5].find((c) => !cuevaLista(c)),
    k = MAPAS[islaActual].keys[n];
  if (!k || partida.llaves[idCueva(n)]) return "";
  const [x, y] = MUNDO[islaActual].lugarCuevas[n];
  return `<p>Busca la llave de la cueva ${n + 1} en un arbusto que está ${haciaDonde(k[0] - x, k[1] - y)} de esa cueva.</p>`;
};

/* Rumor de Tomás sobre la capa de la isla. */
const pistaDeCapa = () =>
  MAPAS[islaActual].capa && MUNDO[islaActual].capa && !partida.capas[islaActual]
    ? "<p>Y dicen que en esta isla hay una capa con un poder, escondida lejos del muelle.</p>"
    : "";

/* Tarjeta al encontrar la capa de una isla. Queda puesta enseguida. */
function encontrarCapa() {
  const q = MUNDO[islaActual].capa;
  partida.capas[islaActual] = 1;
  ponerCapa(islaActual);
  sonar(523, 659, 784, 1047);
  abrirTarjeta(
    q.nombre,
    `<div class="art"><canvas id="cp" width="260" height="260" style="height:104px;width:104px"></canvas></div><p>${q.texto} Puedes cambiar de capa en el mapa.</p>`,
    [["¡Genial!", null, 1]],
  );
  enCasilla($("#cp").getContext("2d"), 35, 45, 190, (c) => dibujarPersonaje(c, 2, false, 0, 0));
}

/* Cambia la capa puesta. Con null, se la quita. */
function ponerCapa(i) {
  const antes = corazonesMaximos();
  partida.capaPuesta = i;
  const m = corazonesMaximos();
  jugador.hp = Math.min(m, jugador.hp + Math.max(0, m - antes));
  jugador.recarga = 0;
  guardar();
  actualizarAvisos();
}

/* Lo que dice Tomás según el avance. */
function hablarConTomas() {
  const n = brasas(),
    a = farosEncendidos(),
    pistas = pistaDeLlave() + pistaDeCapa();
  partida.vistos.npc = 1;
  guardar();
  actualizarAvisos();
  abrirTarjeta(
    "Tomás, el farero",
    a == TOTAL
      ? "<p>¡Lo lograste, Runa! Todos los faros, todas las luces. Nadie había navegado tanto. GAIA tiene algo para ti: mira «Mi diploma» en el mapa.</p>"
      : faroEncendido()
        ? "<p>¡Qué luz tan bonita! El barco está en el muelle. Todavía hay faros apagados en el mar.</p>" + pistaDeCapa()
        : n == 6
          ? "<p>Ya tienes las seis brasas. Sube al faro: tu arco hará el resto.</p>" + pistaDeCapa()
          : islaActual == 0 && !n
            ? "<p>Los faros del mar se apagaron y la bruma lo cubrió todo. Para encender cada uno hay que reunir las seis brasas de su isla.</p><p>Empieza por la cueva 1, la del sapo Croa. Las demás están cerradas: sus llaves se esconden entre los arbustos, y adentro alguien cuida el puente.</p>" + pistas
            : `<p>En esta isla llevas ${n} de 6 brasas. Las cuevas tienen un número: ve en orden y será más fácil. Si te cansas, el barco te espera en el muelle.</p>${pistas}`,
    [["Vamos", null, 1]],
  );
}

/* Botón amarillo: golpear, hablar, zarpar o bajar del barco. */
function botonAccion() {
  if (tarjetaAbierta) return;
  if (pantalla == "sea") {
    const i = islaCercana();
    if (i >= 0) {
      sonar(392, 330);
      desembarcar(i);
    }
    return;
  }
  if (pantalla != "world") return;
  if (quienEstaCerca() && !enemigos.some((f) => Math.hypot(f.x - jugador.x, f.y - jugador.y) < 1.3))
    return quienEstaCerca() == "Y" ? zarpar() : hablarConTomas();
  if (jugador.hit > 0) return;
  jugador.hit = 1;
  sonar(320, 480);
  const hx = jugador.x + DX[jugador.d] * 0.8,
    hy = jugador.y - 0.2 + DY[jugador.d] * 0.8;
  const fuerte = tienePoder("fuerza");
  for (const f of enemigos)
    if (Math.hypot(f.x - hx, f.y - 0.2 - hy) < (fuerte ? 1.3 : 0.85)) {
      f.hp -= fuerte ? 2 : 1;
      f.inv = 0.3;
      const a = jugador.d;
      if (!chocaEn(f.x + DX[a] * 0.8, f.y + DY[a] * 0.8)) {
        f.x += DX[a] * 0.8;
        f.y += DY[a] * 0.8;
      }
      if (f.hp <= 0) sonar(200, 140);
    }
  enemigos = enemigos.filter((f) => f.hp > 0);
  const tx = Math.floor(hx),
    ty = Math.floor(hy);
  if (casilla(tx, ty) == "b") {
    cortados[tx + "," + ty] = 1;
    sonar(500);
    const m = MAPAS[islaActual],
      aqui = (k) => k && k[0] == tx && k[1] == ty,
      ks = m.keys.findIndex(aqui),
      p = { x: tx + 0.5, y: ty + 0.7 };
    if (ks > 0 && !partida.llaves[idCueva(ks)]) premios.push({ ...p, key: ks });
    else if (aqui(m.capa) && MUNDO[islaActual].capa && !partida.capas[islaActual])
      premios.push({ ...p, capa: 1 });
    else if (Math.random() < (jugador.hp < corazonesMaximos() ? 0.5 : 0.15)) premios.push(p);
  }
}

/* Dirección que pide la cruceta o el teclado (-1 si ninguna). */
const direccionPedida = () => {
  let d = cruceta;
  for (const [k, v] of [
    ["ArrowUp", 0],
    ["ArrowRight", 1],
    ["ArrowDown", 2],
    ["ArrowLeft", 3],
    ["w", 0],
    ["d", 1],
    ["s", 2],
    ["a", 3],
  ])
    if (teclas[k]) d = v;
  return d;
};

/* Se repite en cada cuadro: mueve al jugador y a los enemigos, y dibuja la isla. */
function actualizarIsla(dt, t) {
  if (!tarjetaAbierta) {
    const d = direccionPedida();
    jugador.walk = d >= 0;
    if (d >= 0) {
      jugador.d = d;
      const s = (tienePoder("correr") ? 4.9 : 3.7) * dt,
        nx = jugador.x + DX[d] * s,
        ny = jugador.y + DY[d] * s;
      if (!chocaEn(nx, ny)) {
        jugador.x = nx;
        jugador.y = ny;
        const ax = DX[d] ? "y" : "x",
          g = ax == "x" ? Math.floor(jugador.x) + 0.5 : Math.floor(jugador.y) + 0.72,
          e = g - jugador[ax];
        if (Math.abs(e) > 0.02 && Math.abs(e) < 0.3) {
          const n = { x: jugador.x, y: jugador.y };
          n[ax] += Math.sign(e) * Math.min(Math.abs(e), s * 0.35);
          if (!chocaEn(n.x, n.y)) {
            jugador.x = n.x;
            jugador.y = n.y;
          }
        }
      } else {
        const tx = Math.floor(jugador.x),
          ty = Math.floor(jugador.y - 0.25) - 1,
          c = casilla(tx, ty);
        if (d == 0 && "123456F".includes(c) && jugador.y - 0.25 - ty - 1 < 0.2) {
          jugador.y = ty + 1.8;
          jugador.d = 2;
          c == "F" ? tocarFaro() : tocarCueva(c - 1);
          return;
        }
        const ax = DX[d] ? "y" : "x",
          g = ax == "x" ? Math.floor(jugador.x) + 0.5 : Math.floor(jugador.y) + 0.72,
          e = g - jugador[ax];
        if (Math.abs(e) > 0.02) {
          const n = { x: jugador.x, y: jugador.y };
          n[ax] += Math.sign(e) * Math.min(Math.abs(e), s);
          if (!chocaEn(n.x, n.y)) {
            jugador.x = n.x;
            jugador.y = n.y;
          }
        }
      }
    }
    jugador.inv = Math.max(0, jugador.inv - dt);
    jugador.hit = Math.max(0, jugador.hit - dt * 4);
    jugador.recarga = Math.max(0, (jugador.recarga || 0) - dt);
    for (const f of enemigos) {
      f.t -= dt;
      f.inv = Math.max(0, f.inv - dt);
      const dist = Math.hypot(jugador.x - f.x, jugador.y - f.y);
      if (f.t <= 0) {
        f.t = 0.5 + Math.random();
        f.d = Math.random() < 0.3 ? -1 : (Math.random() * 4) | 0;
        if (dist < 3 && !tienePoder("sigilo") && Math.random() < 0.6)
          f.d =
            Math.abs(jugador.x - f.x) > Math.abs(jugador.y - f.y)
              ? jugador.x > f.x
                ? 1
                : 3
              : jugador.y > f.y
                ? 2
                : 0;
      }
      if (f.d >= 0 && !f.inv) {
        const s = (f.k == "k" ? 1.3 : 0.95) * (1 + islaActual * 0.05) * dt,
          nx = f.x + DX[f.d] * s,
          ny = f.y + DY[f.d] * s;
        if (!chocaEn(nx, ny, 0.3) && Math.hypot(nx - f.hx, ny - f.hy) < 2.6) {
          f.x = nx;
          f.y = ny;
        } else f.t = 0;
      }
      if (dist < 0.6 && !jugador.inv && !f.inv) {
        jugador.inv = 1.3;
        if (tienePoder("escudo") && !jugador.recarga) {
          jugador.recarga = 15;
          sonar(700, 520);
        } else {
          jugador.hp--;
          sonar(180, 120);
        }
        const a =
          Math.abs(jugador.x - f.x) > Math.abs(jugador.y - f.y)
            ? jugador.x > f.x
              ? 1
              : 3
            : jugador.y > f.y
              ? 2
              : 0;
        for (let i = 0; i < 6; i++)
          if (!chocaEn(jugador.x + DX[a] * 0.15, jugador.y + DY[a] * 0.15)) {
            jugador.x += DX[a] * 0.15;
            jugador.y += DY[a] * 0.15;
          }
        actualizarAvisos();
        if (jugador.hp <= 0) {
          const q = MAPAS[islaActual].dock;
          jugador = { x: q[0], y: q[1], d: 2, hp: corazonesMaximos(), hit: 0, inv: 1, walk: false };
          crearEnemigos();
          actualizarAvisos();
          abrirTarjeta(
            "Runa despierta en el muelle",
            "<p>La bruma es fuerte, pero ya pasó. Tus llaves, brasas y programas siguen guardados.</p>",
            [["Seguir", null, 1]],
          );
          break;
        }
      }
    }
    premios = premios.filter((p) => {
      if (Math.hypot(jugador.x - p.x, jugador.y - p.y) < 0.6) {
        if (p.key != null) {
          partida.llaves[idCueva(p.key)] = 1;
          guardar();
          sonar(523, 659, 880);
          actualizarAvisos();
        } else if (p.capa) encontrarCapa();
        else {
          jugador.hp = Math.min(corazonesMaximos(), jugador.hp + 1);
          sonar(660, 880);
          actualizarAvisos();
        }
        return false;
      }
      return true;
    });
    const n = quienEstaCerca();
    $("#act").hidden = false;
    $("#act").textContent = n == "Y" ? "Zarpar" : n ? "Hablar" : "Golpear";
  }
  const c = pincelIsla,
    w = lienzoIsla.width,
    h = lienzoIsla.height,
    d = w / lienzoIsla.clientWidth || 1,
    s = Math.round(
      Math.max(44, Math.min(76, Math.min(lienzoIsla.clientWidth, lienzoIsla.clientHeight) / 8)) * d,
    ),
    cl = (v, m, M) => (M < m ? (M + m) / 2 : Math.max(m, Math.min(M, v)));
  const cx = Math.round(cl(jugador.x * s - w / 2, 0, LADO * s - w)),
    cy = Math.round(cl(jugador.y * s - h * 0.48, -s, (LADO + 2) * s - h));
  c.setTransform(1, 0, 0, 1, 0, 0);
  const x0 = Math.floor(cx / s),
    x1 = Math.ceil((cx + w) / s),
    y0 = Math.floor(cy / s),
    y1 = Math.ceil((cy + h) / s);
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++)
      enCasilla(c, x * s - cx, y * s - cy, s, (c) => dibujarSuelo(c, casilla(x, y), x, y, t));
  const list = [];
  for (let y = y0 - 1; y < y1 + 4; y++)
    for (let x = x0 - 2; x < x1 + 2; x++) {
      const ch = casilla(x, y);
      if ("T#bfNY123456F".includes(ch))
        list.push([
          ch == "f" ? y : y + 0.95,
          () => enCasilla(c, x * s - cx, y * s - cy, s, (c) => dibujarObjeto(c, ch, x, y, t)),
        ]);
    }
  for (const f of enemigos)
    if (!f.inv || t % 120 < 70)
      list.push([
        f.y,
        () =>
          enCasilla(c, (f.x - 0.42) * s - cx, (f.y - 0.78) * s - cy, s * 0.84, (c) =>
            dibujarEnemigo(c, f.k, t),
          ),
      ]);
  for (const p of premios)
    list.push([
      p.y,
      () =>
        enCasilla(c, (p.x - 0.3) * s - cx, (p.y - 0.6) * s - cy, s * 0.6, (c) =>
          p.key != null
            ? dibujarLlave(c)
            : p.capa
              ? dibujarCapaDoblada(c, tema.capa.colores)
              : forma(c, "#ff6b57", "M50 88C8 58 8 16 34 16q12 0 16 13 4-13 16-13c26 0 26 42-16 72Z"),
        ),
    ]);
  if (!jugador.inv || t % 160 < 100)
    list.push([
      jugador.y,
      () =>
        enCasilla(c, (jugador.x - 0.5) * s - cx, (jugador.y - 0.92) * s - cy, s, (c) => {
          dibujarPersonaje(c, jugador.d, jugador.walk, jugador.hit, t);
          if (tienePoder("escudo") && !jugador.recarga) {
            ovalo(c, 50, 50, 56, 56, "#ffce3a22");
            c.strokeStyle = "#ffce3acc";
            c.lineWidth = 3;
            c.stroke();
          }
        }),
    ]);
  list.sort((a, b) => a[0] - b[0]);
  for (const l of list) l[1]();
  const dark = faroEncendido() ? 0 : 0.46 - brasas() * 0.05;
  if (dark > 0) {
    const g = c.createRadialGradient(
      jugador.x * s - cx,
      (jugador.y - 0.5) * s - cy,
      s * 1.6,
      jugador.x * s - cx,
      (jugador.y - 0.5) * s - cy,
      s * 7,
    );
    g.addColorStop(0, `rgba(${tema.colores.noche},0)`);
    g.addColorStop(1, `rgba(${tema.colores.noche},${dark})`);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }
}
