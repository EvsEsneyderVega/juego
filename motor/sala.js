/* ==========================================================================
   LA SALA: BLOQUES, ARRASTRE Y TABLERO
   ========================================================================== */

/* Programa del jugador: main es el programa y fn es el truco. */
let programa;
let cursor;
let seleccionado = null;
let historial = [];
let vista = "b";

/* Estado de la sala mientras corre el programa. */
let estado;
let pruebaActual = 0;
let ejecucion = null;
let corriendo = false;
let rapido = false;
let proximoPaso = 0;
let animacion = null;
let bloqueActivo = null;
let bloqueConError = null;
let globo = null;
let intentosFallidos = 0;
let momentoGolpe = 0;

/* Mensaje bajo el tablero. Con «error» sale en rojo. */
const decir = (m, b) => {
  $("#tell p").textContent = m.replace(/Runa/g, partida.nombre);
  $("#tell").classList.toggle("bad", !!b);
};

/* Guarda el programa de esta sala. */
const guardarPrograma = () => {
  partida.programas[idSala(cuevaActual, numeroSala)] = programa;
  guardar();
};

/* Abre una sala. */
function entrarSala(s, i) {
  cuevaActual = s;
  numeroSala = i;
  sala = cueva(s).salas[i];
  const p = partida.programas[idSala(s, i)];
  programa = p ? { main: copiarBloques(p.main), fn: copiarBloques(p.fn) } : { main: [], fn: [] };
  cursor = { l: programa.main, i: programa.main.length };
  seleccionado = null;
  historial = [];
  vista = "b";
  intentosFallidos = 0;
  rapido = false;
  $("#speed").textContent = "Rápido";
  $("#rname").textContent = sala.nombre;
  mostrarPantalla("room");
  ajustarLienzo(lienzoSala);
  detener();
  decir(sala.texto);
  pintarPrograma();
  sonar(392, 523);
  $("#pal").innerHTML = [...sala.bloques]
    .map(
      (t) =>
        `<button data-t="${t}" style="--c:var(${BLOQUES[t][1]})">${BLOQUES[t][2]}<span>${BLOQUES[t][0]}</span></button>`,
    )
    .join("");
  if (!partida.vistos["s" + s]) {
    partida.vistos["s" + s] = 1;
    guardar();
    mostrarLeccion(s);
  }
}

/* Tarjeta que explica la idea de la cueva. */
const mostrarLeccion = (s) =>
  abrirTarjeta(
    s === 0 ? "El charco de Croa" : "Nuevo poder: " + cueva(s).nivel.toLowerCase(),
    `<p>${cueva(s).leccion}</p>${s === 0 ? "" : "<p>Arrastra los bloques al programa, o tócalos para agregarlos.</p>"}`,
    [["Entendido", null, 1]],
  );

/* Detiene el programa y devuelve todo a su lugar. */
function detener() {
  ejecucion = null;
  corriendo = false;
  animacion = null;
  bloqueActivo = bloqueConError = globo = null;
  pruebaActual = 0;
  estado = cargarSala(sala.mapas[0]);
  actualizarBoton();
  actualizarEtiquetas();
}

/* Cambia entre «Ejecutar» y «Parar». */
const actualizarBoton = () => {
  $("#run").textContent = corriendo ? "Parar" : "Ejecutar";
};

/* Etiquetas sobre el tablero: moras, llave, pasos. */
const actualizarEtiquetas = () => {
  const o = [];
  if (sala.mapas.length > 1) o.push(`Prueba ${pruebaActual + 1} de ${sala.mapas.length}`);
  if (estado.left) o.push((cuevaActual === 0 ? "Moras: " : "Luciérnagas: ") + estado.left);
  if (estado.key) o.push("Llave");
  if (sala.bloques.includes("V")) o.push("pasos = " + estado.v);
  $("#tags").innerHTML = o.map((x) => `<span>${x}</span>`).join("");
};

/* Revisa que el programa no esté vacío ni sea muy largo. */
function prepararEjecucion() {
  detener();
  const n = contarBloques(programa.main) + contarBloques(programa.fn);
  vista = "b";
  if (!programa.main.length) {
    decir("El programa está vacío. Toca los bloques de abajo para agregar órdenes.", 1);
    return false;
  }
  if (sala.maximo && n > sala.maximo) {
    decir(`Usaste ${n} bloques y en esta sala caben ${sala.maximo}. Busca qué se repite.`, 1);
    return false;
  }
  decir(sala.texto);
  ejecucion = ejecutar(estado, programa);
  pintarPrograma();
  return true;
}

/* Cumple un paso del programa y muestra el resultado. */
function darUnPaso(t) {
  const px = estado.x,
    py0 = estado.y;
  try {
    const r = ejecucion.next();
    if (r.done || estado.won) {
      if (!r.done) efectosDelPaso(r.value, px, py0, t);
      if (pruebaActual + 1 < sala.mapas.length) {
        proximoPaso = t + 900;
        ejecucion = {
          next() {
            pruebaActual++;
            estado = cargarSala(sala.mapas[pruebaActual]);
            ejecucion = ejecutar(estado, programa);
            bloqueActivo = null;
            return { value: [null, "say", "Otra sala"] };
          },
        };
        decir("¡Funcionó! Ahora el mismo programa en una sala distinta.");
        return;
      }
      ejecucion = null;
      corriendo = false;
      actualizarBoton();
      resaltarBloques();
      setTimeout(salaResuelta, estado.free ? 100 : 650);
      return;
    }
    efectosDelPaso(r.value, px, py0, t);
  } catch (e) {
    if (!Array.isArray(e)) throw e;
    ejecucion = null;
    corriendo = false;
    actualizarBoton();
    bloqueConError = e[0]?.id;
    bloqueActivo = null;
    intentosFallidos++;
    resaltarBloques();
    if (estado.soft) {
      sonar(330, 294);
      decir(e[1]);
    } else {
      sonar(160, 110);
      decir(e[1] + (intentosFallidos >= 3 ? " La pista puede ayudarte." : ""), 1);
    }
  }
}

/* Movimiento, sonido y globo de texto de cada paso. */
function efectosDelPaso([b, k, m], x, y, t) {
  bloqueActivo = b?.id ?? null;
  globo = k == "say" ? m : null;
  const d = (k == "say" ? 0.75 : 1) * (rapido ? 170 : 430);
  proximoPaso = t + d;
  animacion = k == "say" || k == "turn" || k == "hit" ? null : { x, y, t, d: d * 0.85 };
  if (k == "hit") {
    momentoGolpe = t;
    sonar(320, 480);
  }
  if (k == "move") sonar(262);
  if (k == "get") sonar(660, 880);
  if (k == "door") sonar(200, 300);
  resaltarBloques();
  actualizarEtiquetas();
}

/* Ilumina el bloque que se cumple, o el que tiene el error. */
const resaltarBloques = () => {
  document.querySelectorAll("#prog .bk").forEach((e) => {
    e.classList.toggle("run", +e.dataset.id === bloqueActivo);
    e.classList.toggle("err", +e.dataset.id === bloqueConError);
  });
  document
    .querySelector("#prog .run,#prog .err")
    ?.querySelector(".hd")
    .scrollIntoView({ block: "nearest" });
};

/* Qué pasa al resolver una sala. */
function salaResuelta() {
  if (pantalla != "room") return;
  const k = idSala(cuevaActual, numeroSala),
    n = contarBloques(programa.main) + contarBloques(programa.fn),
    best = contarBloques(sala.solucion) + contarBloques(sala.truco || []),
    had = cuevaLista(cuevaActual);
  partida.resueltas[k] = Math.min(n, partida.resueltas[k] ?? 99);
  guardarPrograma();
  sonar(523, 659, 784, 1047);
  if (sala.libre) return decir("¡Qué dibujo! Cambia un número o un color y vuelve a ejecutar.");
  const rs = cueva(cuevaActual).salas,
    nx = rs[numeroSala + 1],
    ember = cuevaLista(cuevaActual) && !had,
    all = brasas();
  const a =
    cuevaActual === 0
      ? nx?.libre
        ? "Ahora el charco es tuyo: dibuja lo que quieras, o sigue tu viaje."
        : "Escribiste las órdenes y Croa las cumplió una por una."
      : `Usaste ${n} ${n == 1 ? "bloque" : "bloques"}. ${n <= best ? "Es un programa muy compacto." : `Se puede lograr con ${best}. ¿Ves qué parte se repite?`}`;
  abrirTarjeta(
    ember ? "¡Conseguiste una brasa!" : cuevaActual === 0 ? "¡Croa lo logró!" : "¡Sala resuelta!",
    `${ember ? `<div class="art">${iconoLlama(1)}</div>` : ""}<p>${a}</p>${ember ? `<p>Van ${all} de 6 brasas en esta isla. ${all == 6 ? "¡Ya puedes encender el faro!" : cuevaActual < 5 && !partida.puentes[idCueva(cuevaActual + 1)] ? (partida.llaves[idCueva(cuevaActual + 1)] ? `Ya tienes la llave de la cueva ${cuevaActual + 2}.` : `Ahora busca la llave de la cueva ${cuevaActual + 2} entre los arbustos.`) : ""}</p>` : ""}`,
    [
      ...(nx && !nx.libre
        ? [["Siguiente sala", () => entrarSala(cuevaActual, numeroSala + 1), 1]]
        : [["Volver a la isla", volverALaIsla, 1]]),
      ...(nx?.libre ? [["Lienzo libre", () => entrarSala(cuevaActual, numeroSala + 1)]] : []),
      [
        cuevaActual === 0 ? "Ver el dibujo" : "Mejorar este programa",
        () => {
          detener();
          resaltarBloques();
        },
      ],
    ],
  );
}

/* Sale a la isla, frente a la última cueva. */
function volverALaIsla() {
  if (sala) detener();
  tema = MUNDO[islaActual];
  if (!enemigos.length) crearEnemigos();
  const [x, y] =
    cuevaActual < 6 ? MUNDO[islaActual].lugarCuevas[cuevaActual] : MUNDO[islaActual].lugarFaro;
  jugador.x = x + 0.5;
  jugador.y = y + 1.8;
  jugador.d = 2;
  jugador.inv = 1;
  mostrarPantalla("world");
}

/* Todo cambio pasa por aquí, para poder deshacerlo. */
function editarPrograma(fn) {
  historial.push(JSON.stringify(programa));
  if (historial.length > 60) historial.shift();
  fn();
  guardarPrograma();
  detener();
  pintarPrograma();
}

/* Crea un bloque nuevo con sus valores iniciales. */
const crearBloque = (t) => {
  const b = { tipo: t, id: siguienteId++ };
  if (t == "C") b.numero = 1;
  if (t == "R") ((b.numero = 2), (b.dentro = []));
  if (t == "H") b.dentro = [];
  if (t == "S" || t == "E") {
    b.condicion = t == "E" ? "libre" : "enemigo";
    b.dentro = [];
    if (t == "E") b.siNo = [];
  }
  if (t == "V" || t == "W") b.numero = 1;
  return b;
};

/* Agrega un bloque donde está el cursor. */
function agregarBloque(t) {
  if (vista != "b") vista = "b";
  editarPrograma(() => {
    const b = crearBloque(t);
    cursor.l.splice(cursor.i, 0, b);
    cursor = b.dentro ? { l: b.dentro, i: 0 } : { l: cursor.l, i: cursor.i + 1 };
    seleccionado = b.dentro ? null : b;
  });
  sonar(440);
}

/* Una opción de una lista desplegable. */
const opcion = (v, l, s) => `<option value="${v}"${v == s ? " selected" : ""}>${l}</option>`;

/* Crea en la página un bloque y lo que lleva adentro. */
function crearElementoBloque(b, list, i) {
  const e = document.createElement("div");
  e.className = "bk" + (b === seleccionado ? " sel" : "");
  e.dataset.id = b.id;
  e._b = b;
  e._l = list;
  e.style.setProperty("--c", `var(${BLOQUES[b.tipo][1]})`);
  const hd = document.createElement("div");
  hd.className = "hd";
  hd.tabIndex = 0;
  hd.setAttribute("role", "button");
  let s = "";
  const ns = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  if (b.tipo == "R")
    s = `Repetir <select aria-label="Veces">${ns.map((n) => opcion(n, n, b.numero)).join("")}${sala.bloques.includes("V") ? opcion("p", "pasos", b.numero) : ""}</select> veces`;
  else if (b.tipo == "H") s = "Repetir hasta la brasa";
  else if (b.condicion)
    s = `Si <select aria-label="Condición">${Object.entries(CONDICIONES)
      .map(([k, v]) => opcion(k, v[0], b.condicion))
      .join("")}</select>`;
  else if (b.tipo == "V")
    s = `pasos = <select aria-label="Valor">${[0, ...ns].map((n) => opcion(n, n, b.numero)).join("")}</select>`;
  else if (b.tipo == "W")
    s = `Cambiar pasos en <select aria-label="Cambio">${[-3, -2, -1, 1, 2, 3].map((n) => opcion(n, n > 0 ? "+" + n : "−" + -n, b.numero)).join("")}</select>`;
  else if (b.tipo == "C")
    s = `Color <select aria-label="Color">${PINTURAS.map((q, n) => opcion(n, q[0], b.numero)).join("")}</select>`;
  else s = BLOQUES[b.tipo][0];
  hd.innerHTML = BLOQUES[b.tipo][2] + `<span>${s}</span>`;
  e.append(hd);
  const pick = () => {
    seleccionado = b;
    cursor = { l: list, i: i + 1 };
    pintarPrograma();
  };
  hd.onclick = (v) => {
    if (v.target.tagName != "SELECT" && v.target.tagName != "OPTION") pick();
  };
  hd.onkeydown = (v) => {
    if (v.target == hd && (v.key == "Enter" || v.key == " ")) {
      v.preventDefault();
      pick();
    }
  };
  const q = hd.querySelector("select");
  if (q)
    q.onchange = () =>
      editarPrograma(() => {
        const v = q.value;
        if (b.condicion) b.condicion = v;
        else b.numero = v == "p" ? v : +v;
      });
  const inner = (a) => {
    const d = document.createElement("div");
    d.className = "in lst";
    d._l = a;
    llenarLista(d, a, "Arrastra aquí adentro");
    e.append(d);
  };
  const foot = (txt, f) => {
    const x = document.createElement("button");
    x.className = "ft";
    x.textContent = txt;
    x.onclick = f;
    e.append(x);
  };
  if (b.dentro) {
    inner(b.dentro);
    if (b.siNo) {
      foot("Si no", () => {
        cursor = { l: b.siNo, i: b.siNo.length };
        seleccionado = null;
        pintarPrograma();
      });
      inner(b.siNo);
    }
    foot("Fin: seguir debajo", () => {
      cursor = { l: list, i: i + 1 };
      seleccionado = null;
      pintarPrograma();
    });
  }
  return e;
}

/* Pone una lista de bloques en la página. */
function llenarLista(d, a, empty) {
  const mark = () => {
    const c = document.createElement("div");
    c.className = "cur";
    d.append(c);
  };
  a.forEach((b, i) => {
    if (cursor.l === a && cursor.i == i) mark();
    d.append(crearElementoBloque(b, a, i));
  });
  if (a.length && cursor.l === a && cursor.i >= a.length) mark();
  if (!a.length) {
    const s = document.createElement("button");
    s.className = "slot" + (cursor.l === a ? " on" : "");
    s.textContent = empty;
    s.onclick = () => {
      cursor = { l: a, i: 0 };
      seleccionado = null;
      pintarPrograma();
    };
    d.append(s);
  }
}

/* Vuelve a mostrar el programa completo. */
function pintarPrograma() {
  const p = $("#prog"),
    top = p.scrollTop,
    n = contarBloques(programa.main) + contarBloques(programa.fn);
  p.innerHTML = `<div id="tabs"><button id="tb" aria-pressed="${vista == "b"}">Bloques</button><button id="tp" aria-pressed="${vista == "p"}">Python</button><span id="count" class="${n > sala.maximo ? "over" : ""}">${sala.maximo ? n + " de " + sala.maximo : n} bloques</span></div>`;
  if (cuevaActual === 0) $("#tb").hidden = $("#tp").hidden = true;
  $("#tb").onclick = () => {
    vista = "b";
    pintarPrograma();
  };
  $("#tp").onclick = () => {
    vista = "p";
    pintarPrograma();
  };
  if (vista == "p") {
    const c = document.createElement("pre");
    c.textContent = aPython(programa);
    p.append(c);
  } else {
    const root = (a, m) => {
      const q = document.createElement("div");
      q.className = "lst";
      q._l = a;
      llenarLista(q, a, m);
      p.append(q);
    };
    root(programa.main, "Arrastra aquí los bloques");
    if (sala.bloques.includes("T")) {
      const h = document.createElement("h3");
      h.textContent = "Qué hace el truco";
      p.append(h);
      root(programa.fn, "Arrastra aquí los pasos del truco");
    }
  }
  p.scrollTop = top;
  p.querySelector(".cur")?.scrollIntoView({ block: "nearest" });
  $("#undo").disabled = !historial.length;
  const i = seleccionado ? cursor.l.indexOf(seleccionado) : -1;
  $("#del").disabled = i < 0;
  $("#up").disabled = i < 1;
  $("#down").disabled = i < 0 || i >= cursor.l.length - 1;
  resaltarBloques();
}
/* arrastrar y soltar */
let arrastre = null,
  ignorarClic = false;
const lineaDestino = document.createElement("div");
lineaDestino.id = "line";
lineaDestino.hidden = true;
document.body.append(lineaDestino);

/* Dónde caería el bloque si se suelta en este punto. */
function buscarDestino(x, y) {
  const p = $("#prog"),
    q = p.getBoundingClientRect();
  if (x < q.left || x > q.right || y < q.top || y > q.bottom) return null;
  const ls = [...p.querySelectorAll(".lst")].filter((l) => !arrastre.el.contains(l)),
    roots = ls.filter((l) => !l.classList.contains("in"));
  const l =
    ls
      .filter((l) => {
        const r = l.getBoundingClientRect();
        return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
      })
      .pop() || (roots[1] && y >= roots[1].getBoundingClientRect().top - 20 ? roots[1] : roots[0]);
  if (!l) return null;
  const ks = [...l.children]
      .filter((k) => k._b && k !== arrastre.el)
      .map((k) => k.getBoundingClientRect()),
    i = ks.filter((k) => (k.top + k.bottom) / 2 < y).length,
    r = l.getBoundingClientRect();
  return {
    l: l._l,
    i,
    x: r.left + (l.classList.contains("in") ? 6 : 0),
    y: ks[i] ? ks[i].top - 6 : ks.length ? ks.at(-1).bottom : r.top + 4,
    q,
  };
}

/* Mueve la línea blanca que marca el destino. */
function mostrarDestino() {
  const d = arrastre,
    w = buscarDestino(d.px, d.py);
  d.to = w;
  lineaDestino.hidden = !w;
  if (w) {
    lineaDestino.style.cssText = `left:${w.x}px;top:${Math.max(w.q.top, Math.min(w.q.bottom - 7, w.y))}px;width:150px`;
  }
  $("#prog").classList.toggle("out", !w && !!d.b);
}

/* Limpia lo que queda del arrastre. */
const terminarArrastre = () => {
  arrastre?.g?.remove();
  arrastre?.el.classList.remove("lift");
  lineaDestino.hidden = true;
  $("#prog").classList.remove("out");
  arrastre = null;
};
document.addEventListener("pointerdown", (e) => {
  if (pantalla != "room" || tarjetaAbierta || e.button || arrastre || e.target.closest("select"))
    return;
  const p = e.target.closest("#pal [data-t]"),
    h = e.target.closest("#prog .hd");
  if (!p && !h) return;
  arrastre = p
    ? { t: p.dataset.t, el: p }
    : { b: h.parentNode._b, l: h.parentNode._l, el: h.parentNode };
  arrastre.x = e.clientX;
  arrastre.y = e.clientY;
  arrastre.id = e.pointerId;
});
document.addEventListener("pointermove", (e) => {
  const d = arrastre;
  if (!d || d.id != e.pointerId) return;
  if (!d.g) {
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8) return;
    if (d.t && vista != "b") {
      vista = "b";
      pintarPrograma();
    }
    const t = d.t || d.b.tipo;
    d.g = document.createElement("div");
    d.g.className = "ghost";
    d.g.style.setProperty("--c", `var(${BLOQUES[t][1]})`);
    d.g.innerHTML = BLOQUES[t][2] + "<span>" + BLOQUES[t][0] + "</span>";
    document.body.append(d.g);
    d.el.classList.add("lift");
    getSelection()?.removeAllRanges();
  }
  d.px = e.clientX;
  d.py = e.clientY;
  d.g.style.left = d.px - 40 + "px";
  d.g.style.top = d.py - (e.pointerType == "touch" ? 58 : 24) + "px";
  mostrarDestino();
});
document.addEventListener("pointerup", (e) => {
  const d = arrastre;
  if (!d || d.id != e.pointerId) return;
  if (!d.g) {
    arrastre = null;
    return;
  }
  ignorarClic = true;
  setTimeout(() => (ignorarClic = false), 60);
  mostrarDestino();
  const w = d.to;
  terminarArrastre();
  if (!w && !d.b) return;
  setTimeout(() => {
    editarPrograma(() => {
      const b = d.b || crearBloque(d.t);
      if (d.b) d.l.splice(d.l.indexOf(b), 1);
      if (!w) {
        seleccionado = null;
        cursor = { l: programa.main, i: programa.main.length };
        return;
      }
      w.l.splice(w.i, 0, b);
      const nw = !d.b && b.dentro;
      cursor = nw ? { l: b.dentro, i: 0 } : { l: w.l, i: w.i + 1 };
      seleccionado = nw ? null : b;
    });
    sonar(w ? 440 : 220);
  }, 0);
});
document.addEventListener("pointercancel", terminarArrastre);
document.addEventListener(
  "touchmove",
  (e) => {
    if (arrastre && e.cancelable) e.preventDefault();
  },
  { passive: false },
);
document.addEventListener(
  "click",
  (e) => {
    if (ignorarClic && !e.target.closest("#tools,header,#tabs")) {
      e.stopPropagation();
      e.preventDefault();
    }
    ignorarClic = false;
  },
  true,
);

/* Sube o baja el bloque elegido. */
const moverBloque = (o) =>
  editarPrograma(() => {
    const i = cursor.l.indexOf(seleccionado);
    cursor.l.splice(i, 1);
    cursor.l.splice(i + o, 0, seleccionado);
    cursor.i = i + o + 1;
  });

/* Se repite en cada cuadro: avanza el programa y dibuja el tablero. */
function dibujarSala(t) {
  if (corriendo && ejecucion && !tarjetaAbierta && t >= proximoPaso) darUnPaso(t);
  if (arrastre?.g) {
    const p = $("#prog"),
      q = p.getBoundingClientRect(),
      v =
        arrastre.py < q.top + 34 && arrastre.py > q.top - 10
          ? -6
          : arrastre.py > q.bottom - 34 && arrastre.py < q.bottom + 10
            ? 6
            : 0;
    if (v) {
      p.scrollTop += v;
      mostrarDestino();
    }
  }
  const Z = cuevaActual === 0,
    q = MUNDO[islaActual].colores;
  const c = pincelSala,
    w = lienzoSala.width,
    h = lienzoSala.height,
    g = estado.g,
    nx = g[0].length,
    ny = g.length,
    tp = $("#tags").childElementCount ? 34 * (w / (lienzoSala.clientWidth || 1)) : 0,
    s = Math.floor(Math.min(w / nx, (h - tp) / (ny - 0.6))),
    ox = ((w - s * nx) / 2) | 0,
    oy = (tp + (h - tp - s * ny) / 2) | 0;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = Z ? q.mar[0] : q.paredSala[1];
  c.fillRect(0, 0, w, h);
  const G = (x, y) => g[y]?.[x] ?? "#";
  for (let y = -Math.ceil(oy / s); y < ny + oy / s; y++)
    for (let x = -Math.ceil(ox / s); x < nx + ox / s; x++)
      enCasilla(c, ox + x * s, oy + y * s, s, (c) => {
        if (Z) {
          if (G(x, y) == "#") {
            c.fillStyle = q.mar[0];
            c.fillRect(0, 0, 101, 101);
            if (azarDeCasilla(x, y) > 0.72) {
              ovalo(c, 50, 54, 30, 20, "#57b36a");
              forma(c, q.mar[0], "M50 54L84 44 82 64Z");
            } else trazo(c, q.mar[1], 4, "M24 46q10-8 20 0t20 0");
            if (G(x, y - 1) != "#") {
              c.fillStyle = q.mar[2];
              c.fillRect(0, 0, 101, 14);
            }
          } else {
            c.fillStyle = (x + y) % 2 ? q.suelo[0] : q.suelo[1];
            c.fillRect(0, 0, 101, 101);
            if (azarDeCasilla(x, y) > 0.6)
              trazo(c, q.suelo[2], 4, "M28 70q2-10-3-14M34 70q0-12 5-16");
          }
          return;
        }
        if (G(x, y) == "#") {
          c.fillStyle = azarDeCasilla(x, y) > 0.5 ? q.paredSala[0] : q.paredSala[1];
          c.fillRect(0, 0, 101, 101);
          trazo(
            c,
            q.paredSala[2],
            4,
            azarDeCasilla(y, x) > 0.5
              ? "M0 50H100M34 0V50M70 50V100"
              : "M0 50H100M62 0V50M30 50V100",
          );
          if (G(x, y + 1) != "#") {
            c.fillStyle = q.paredSala[3];
            c.fillRect(0, 46, 101, 55);
            trazo(c, q.paredSala[4], 4, "M4 72H96M50 50V72M26 74V98M76 74V98");
            c.fillStyle = q.paredSala[5];
            c.fillRect(0, 40, 101, 8);
          }
        } else {
          c.fillStyle = (x + y) % 2 ? q.pisoSala[0] : q.pisoSala[1];
          c.fillRect(0, 0, 101, 101);
          if (azarDeCasilla(x, y) > 0.6) trazo(c, q.pisoSala[2], 3, "M20 70l14 8 10-6");
          if (G(x, y - 1) == "#") {
            c.fillStyle = "#062a3344";
            c.fillRect(0, 0, 101, 18);
          }
          c.strokeStyle = q.pisoSala[3];
          c.lineWidth = 2;
          c.strokeRect(1, 1, 98, 98);
        }
      });
  let x = estado.x,
    y = estado.y,
    mvg = false;
  if (animacion) {
    const k = Math.min(1, (t - animacion.t) / animacion.d);
    x = animacion.x + (x - animacion.x) * k;
    y = animacion.y + (y - animacion.y) * k;
    mvg = k < 1;
  }
  if (!mvg && !estado.won) {
    const fx0 = estado.x + DX[estado.d],
      fy = estado.y + DY[estado.d];
    if (G(fx0, fy) != "#") {
      c.fillStyle = MUNDO[islaActual].sueloClaro ? "#ffb30077" : "#fff6cf88";
      c.fillRect(ox + fx0 * s, oy + fy * s, s, s);
    }
  }
  if (Z && estado.trail.length) {
    c.lineCap = "round";
    c.lineWidth = s * 0.2;
    estado.trail.forEach((q, i) => {
      const e = mvg && i == estado.trail.length - 1;
      c.strokeStyle = PINTURAS[q[4]][1];
      c.beginPath();
      c.moveTo(ox + (q[0] + 0.5) * s, oy + (q[1] + 0.6) * s);
      c.lineTo(ox + ((e ? x : q[2]) + 0.5) * s, oy + ((e ? y : q[3]) + 0.6) * s);
      c.stroke();
    });
  }
  const ob = [];
  g.forEach((r, yy) =>
    r.forEach((ch, xx) => {
      const f = {
        "*": Z ? dibujarHoja : dibujarBrasa,
        e: (c, t) => {
          const o = tema;
          tema = MUNDO[islaActual];
          dibujarEnemigo(c, "m", t);
          tema = o;
        },
        g: Z ? dibujarMora : dibujarLuciernaga,
        k: dibujarLlave,
        O: (c) => {
          forma(c, "#6f4638", "M6 100V14q44-22 88 0v86Z");
          trazo(c, "#4a2a22", 4, "M34 12V96M66 12V96");
          ovalo(c, 50, 58, 13, 13, "#ffce3a");
          forma(c, "#4a2a22", "M47 54h6l3 14H44Z");
        },
      }[ch];
      if (f)
        ob.push([
          Z && ch == "*" ? -1 : yy,
          () =>
            enCasilla(c, ox + xx * s, oy + yy * s - (ch == "O" ? 0 : s * 0.06), s, (c) =>
              f(c, t + xx * 300),
            ),
        ]);
    }),
  );
  const hk = momentoGolpe && t - momentoGolpe < 260 ? 1 - (t - momentoGolpe) / 260 : 0;
  ob.push([
    y + 0.1,
    () =>
      enCasilla(c, ox + x * s, oy + y * s - s * 0.08, s, (c) => {
        if (Z) {
          dibujarSapo(c, estado.d, mvg, t);
          for (let i = 0; i < estado.got; i++)
            enCasilla(c, 50 - estado.got * 13 + i * 26, -22, 30, dibujarMora);
        } else dibujarPersonaje(c, estado.d, mvg, hk, t);
      }),
  ]);
  ob.sort((a, b) => a[0] - b[0]);
  ob.forEach((o) => o[1]());
  if (globo) {
    const f = Math.max(14 * (w / lienzoSala.clientWidth), s * 0.3);
    c.font = `700 ${f}px "Atkinson Hyperlegible",sans-serif`;
    const tw = c.measureText(globo).width + f,
      bx = Math.max(4, Math.min(w - tw - 4, ox + (x + 0.5) * s - tw / 2)),
      by = Math.max(4, oy + y * s - f * 1.7 - s * 0.1);
    c.fillStyle = "#fff";
    c.beginPath();
    c.roundRect(bx, by, tw, f * 1.6, f * 0.5);
    c.fill();
    c.fillStyle = "#062a32";
    c.textBaseline = "middle";
    c.fillText(globo, bx + f / 2, by + f * 0.85);
  }
}
