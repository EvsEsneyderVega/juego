/* ==========================================================================
   CÓMO SE CUMPLEN LOS PROGRAMAS
   ========================================================================== */

let cuevaActual = 0,
  numeroSala = 0,
  sala,
  siguienteId = 1;
/* Copia un programa y le da un número propio a cada bloque. */
const copiarBloques = (a) =>
  a.map((b) => ({
    ...b,
    id: siguienteId++,
    ...(b.dentro ? { dentro: copiarBloques(b.dentro) } : {}),
    ...(b.siNo ? { siNo: copiarBloques(b.siNo) } : {}),
  }));

/* Prepara una sala para jugar: g es el mapa; x, y y d son el lugar y la dirección. */
const cargarSala = (m) => {
  const g = m.map((r) => [...r]),
    s = {
      g,
      x: 0,
      y: 0,
      d: 1,
      key: false,
      left: 0,
      v: 0,
      won: false,
      soft: cuevaActual === 0,
      free: !!sala?.libre,
      trail: [],
      col: 0,
      got: 0,
    };
  g.forEach((r, y) =>
    r.forEach((c, x) => {
      const i = "^>v<".indexOf(c);
      if (i >= 0) {
        s.x = x;
        s.y = y;
        s.d = i;
        r[x] = ".";
      }
      if (c == "h") {
        s.x = x;
        s.y = y;
        r[x] = "*";
      }
      if (c == "g") s.left++;
    }),
  );
  return s;
};

/* Letra que hay en la casilla de al lado, en una dirección. */
const casillaAl = (s, d) => s.g[s.y + DY[d]]?.[s.x + DX[d]] ?? "#";

/* Cómo se responde cada condición del bloque «Si». */
const mirar = {
  enemigo: (s) => casillaAl(s, s.d) == "e",
  libre: (s) => casillaAl(s, s.d) != "#",
  der: (s) => casillaAl(s, (s.d + 1) % 4) != "#",
  izq: (s) => casillaAl(s, (s.d + 3) % 4) != "#",
};

/* El corazón del juego: lee los bloques uno por uno y los cumple. Cada «yield» es un paso que se ve; cada «throw» es un error explicado al jugador. */
function* ejecutar(s, p) {
  let n = 0;
  const tick = (b) => {
    if (++n > 900)
      throw [
        b,
        "Este programa nunca termina: es un bucle infinito. Revisa que algo cambie en cada vuelta.",
      ];
  };
  function* go(a) {
    for (const b of a) {
      if (s.won) return;
      tick(b);
      if (b.tipo == "A") {
        const c = casillaAl(s, s.d);
        if (c == "#" && s.soft) {
          yield [b, "say", "¡Boing!"];
          continue;
        }
        if (c == "#")
          throw [b, "Runa chocó con la pared. Cuenta las casillas o revisa el último giro."];
        if (c == "e") throw [b, "Un enemigo le cerró el paso. Hay que golpear antes de avanzar."];
        if (c == "O" && !s.key) throw [b, "La puerta está cerrada. Falta recoger la llave."];
        if (s.soft) s.trail.push([s.x, s.y, s.x + DX[s.d], s.y + DY[s.d], s.col]);
        s.x += DX[s.d];
        s.y += DY[s.d];
        s.g[s.y][s.x] = c == "*" ? "*" : ".";
        if (c == "k") s.key = true;
        if (c == "g") {
          s.left--;
          s.got++;
        }
        if (c == "*" && !s.left && !s.free) s.won = true;
        yield [b, c == "k" || c == "g" ? "get" : c == "O" ? "door" : "move"];
      } else if (b.tipo == "I" || b.tipo == "D") {
        s.d = (s.d + (b.tipo == "I" ? 3 : 1)) % 4;
        yield [b, "turn"];
      } else if (b.tipo == "U") {
        s.d = (s.d + 2) % 4;
        yield [b, "turn"];
      } else if (b.tipo == "C") {
        s.col = +b.numero;
        yield [b, "say", "Color " + PINTURAS[s.col][0].toLowerCase()];
      } else if (b.tipo == "G") {
        const c = casillaAl(s, s.d);
        if (c == "g")
          throw [
            b,
            "Golpeó a una luciérnaga y la espantó. Golpea solo si hay un enemigo adelante.",
          ];
        if (c == "e") s.g[s.y + DY[s.d]][s.x + DX[s.d]] = ".";
        yield [b, "hit"];
      } else if (b.tipo == "R") {
        const k = b.numero == "p" ? s.v : +b.numero;
        yield [b, "say", k + (k == 1 ? " vez" : " veces")];
        for (let i = 0; i < k && !s.won; i++) {
          tick(b);
          yield* go(b.dentro);
        }
      } else if (b.tipo == "H") {
        while (!s.won) {
          tick(b);
          yield* go(b.dentro);
        }
      } else if (b.tipo == "S" || b.tipo == "E") {
        const r = mirar[b.condicion](s);
        yield [b, "say", r ? "Sí" : "No"];
        if (r) yield* go(b.dentro);
        else if (b.siNo) yield* go(b.siNo);
      } else if (b.tipo == "T") {
        if (!p.fn.length)
          throw [b, "El truco está vacío. Escribe sus órdenes debajo del programa."];
        yield [b, "say", "¡Truco!"];
        yield* go(p.fn);
      } else if (b.tipo == "V") {
        s.v = +b.numero;
        yield [b, "say", "pasos = " + s.v];
      } else if (b.tipo == "W") {
        s.v = Math.max(0, s.v + +b.numero);
        yield [b, "say", "pasos = " + s.v];
      }
    }
  }
  yield* go(p.main);
  if (s.free) return;
  if (!s.won && s.soft)
    throw [
      null,
      s.left
        ? "Croa llegó hasta aquí. Todavía faltan moras por recoger: cambia un bloque y prueba otra vez."
        : "¡Ya tiene las moras! Ahora falta volver a su hoja.",
    ];
  if (!s.won)
    throw [
      null,
      s.g[s.y][s.x] == "*"
        ? `Llegó a la brasa, pero faltan luciérnagas: ${s.left}.`
        : "El programa terminó y Runa no llegó a la brasa. Le faltan órdenes.",
    ];
}

/* Prueba un programa en todos los mapas de la sala. Devuelve «ok» o el error. */
const probarSolucion = (s, r, p) => {
  cuevaActual = s;
  sala = r;
  for (const m of r.mapas) {
    const s = cargarSala(m);
    try {
      for (const _ of ejecutar(s, p));
    } catch (e) {
      if (!Array.isArray(e)) throw e;
      return e[1];
    }
  }
  return "ok";
};

/* Escribe el programa en Python. */
const aPython = (p) => {
  const o = [],
    usesV = (a) =>
      a.some(
        (b) =>
          b.tipo == "W" ||
          b.tipo == "V" ||
          (b.dentro && usesV(b.dentro)) ||
          (b.siNo && usesV(b.siNo)),
      );
  const w = (a, k) => {
    const q = "    ".repeat(k);
    if (!a.length) o.push(q + "pass");
    for (const b of a) {
      const c = b.condicion && CONDICIONES[b.condicion][1];
      if (b.tipo == "R") {
        o.push(q + `for _ in range(${b.numero == "p" ? "pasos" : b.numero}):`);
        w(b.dentro, k + 1);
      } else if (b.tipo == "H") {
        o.push(q + "while not en_brasa():");
        w(b.dentro, k + 1);
      } else if (b.tipo == "S" || b.tipo == "E") {
        o.push(q + `if ${c}:`);
        w(b.dentro, k + 1);
        if (b.siNo) {
          o.push(q + "else:");
          w(b.siNo, k + 1);
        }
      } else
        o.push(
          q +
            {
              U: "media_vuelta()",
              C: "color()",
              A: "avanzar()",
              I: "girar_izquierda()",
              D: "girar_derecha()",
              G: "golpear()",
              T: "truco()",
              V: `pasos = ${b.numero}`,
              W: `pasos = pasos ${b.numero < 0 ? "-" : "+"} ${Math.abs(b.numero)}`,
            }[b.tipo],
        );
    }
  };
  if (p.fn.length) {
    o.push("def truco():");
    if (usesV(p.fn)) o.push("    global pasos");
    w(p.fn, 1);
    o.push("");
  }
  if (p.main.length) w(p.main, 0);
  else o.push("# Aquí aparecerá tu programa");
  return o.join("\n");
};
