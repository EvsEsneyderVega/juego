/* ==========================================================================
   TARJETAS, DIPLOMA Y MENÚ
   ========================================================================== */

let focoAnterior = null;
/* Muestra una tarjeta. botones: [[texto, qué hace, 1 si es el principal], ...]. Si escribes «Runa» en un texto, sale el nombre del jugador. */
function abrirTarjeta(h, html, bs) {
  tarjetaAbierta = true;
  teclas = {};
  cruceta = -1;
  focoAnterior = document.activeElement;
  const k = $("#card"),
    nm = (x) => x.replace(/Runa/g, () => textoSeguro(partida.nombre));
  k.innerHTML = `<h2>${nm(h)}</h2>${nm(html)}<div class="row"></div>`;
  for (const [l, f, g] of bs) {
    const b = document.createElement("button");
    b.textContent = l;
    if (g) b.className = "go";
    b.onclick = () => {
      cerrarTarjeta();
      f?.();
    };
    k.lastChild.append(b);
  }
  $("#veil").hidden = false;
  k.scrollTop = 0;
  k.querySelector(".row:last-child button").focus({ preventScroll: true });
}

/* Cierra la tarjeta. */
const cerrarTarjeta = () => {
  tarjetaAbierta = false;
  $("#veil").hidden = true;
  focoAnterior?.focus?.({ preventScroll: true });
};
/* ---------- diploma de GAIA ---------- */

/* Dibuja a GAIA, el búho. */
function dibujarGaia(c, t, blink) {
  const b = sinAnimacion ? 0 : Math.sin(t * 0.002) * 1.5;
  ovalo(c, 50, 97, 34, 5, "#0003");
  trazo(c, "#e8a33a", 5, "M40 90v7M34 97h12M60 90v7M54 97h12");
  c.save();
  c.translate(0, b * 0.4);
  forma(c, "#6b4a8f", "M50 22Q88 26 84 68 78 94 50 94T16 68Q12 26 50 22Z");
  forma(c, "#f3e4cf", "M50 46Q72 50 70 72 66 90 50 90T30 72Q28 50 50 46Z");
  trazo(
    c,
    "#c9a27a",
    2.6,
    "M40 62q4 5 8 0M52 62q4 5 8 0M34 70q4 5 8 0M46 70q4 5 8 0M58 70q4 5 8 0M40 78q4 5 8 0M52 78q4 5 8 0",
  );
  forma(c, "#54397a", "M18 46Q4 70 22 88 32 74 26 48ZM82 46Q96 70 78 88 68 74 74 48Z");
  forma(c, "#6b4a8f", "M20 30L14 4 40 18ZM80 30L86 4 60 18Z");
  ovalo(c, 36, 36, 17, 17, "#f3e4cf");
  ovalo(c, 64, 36, 17, 17, "#f3e4cf");
  if (blink) trazo(c, "#2a1c3a", 3, "M27 37q9 6 18 0M55 37q9 6 18 0");
  else {
    ovalo(c, 36, 36, 11, 11, "#ffce3a");
    ovalo(c, 64, 36, 11, 11, "#ffce3a");
    ovalo(c, 36, 36, 6.5, 6.5, "#2a1c3a");
    ovalo(c, 64, 36, 6.5, 6.5, "#2a1c3a");
    ovalo(c, 38.5, 33.5, 2, 2, "#fff");
    ovalo(c, 66.5, 33.5, 2, 2, "#fff");
  }
  forma(c, "#e8a33a", "M50 40l7 8-7 10-7-10Z");
  forma(c, "#1d2f4f", "M50-12L94 4 50 20 6 4Z");
  forma(c, "#2c4672", "M26 12v10q24 12 48 0V12L50 20Z");
  trazo(c, "#ffce3a", 2.6, "M50 4L86 8V26");
  ovalo(c, 86, 29, 4, 6, "#ffce3a");
  c.restore();
}

/* Fecha de hoy, para guardar. */
const fechaDeHoy = () => {
  const d = new Date();
  return [d.getFullYear(), d.getMonth(), d.getDate()].join("-");
};

/* Fecha escrita: 16 de diciembre de 2026. */
const fechaLarga = (s) => {
  const [a, m, d] = s.split("-").map(Number);
  return `${d} de ${["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"][m]} de ${a}`;
};

/* Crea la imagen del diploma. Aquí se cambian sus textos, colores y tamaños. */
function dibujarDiploma(name, date, sample) {
  const v = document.createElement("canvas");
  v.width = 1600;
  v.height = 1130;
  const c = v.getContext("2d"),
    F = "Macondo,Georgia,serif",
    S = '"Atkinson Hyperlegible",system-ui,sans-serif';
  const g = c.createLinearGradient(0, 0, 0, 1130);
  g.addColorStop(0, "#12386b");
  g.addColorStop(0.62, "#b65c8f");
  g.addColorStop(1, "#ffc57c");
  c.fillStyle = g;
  c.fillRect(0, 0, 1600, 1130);
  for (let i = 0; i < 70; i++)
    ovalo(
      c,
      azarDeCasilla(i, 1) * 1600,
      azarDeCasilla(i, 2) * 420,
      1 + azarDeCasilla(i, 3) * 3,
      1 + azarDeCasilla(i, 3) * 3,
      "#fff6cf",
    );
  c.fillStyle = "#0f5b6b";
  c.fillRect(0, 960, 1600, 170);
  for (let i = 0; i < 26; i++)
    enCasilla(c, azarDeCasilla(i, 5) * 1500, 965 + azarDeCasilla(i, 6) * 120, 90, (c) =>
      trazo(c, "#3fa3ad", 4, "M10 40q10-9 20 0t20 0 20 0"),
    );
  MUNDO.forEach((v, i) => {
    const q = v.colores,
      x = 130 + i * (1340 / (TOTAL - 1));
    ovalo(c, x, 1000, 104, 30, q.orilla[0]);
    ovalo(c, x, 992, 94, 25, q.suelo[0]);
    enCasilla(c, x - 19, 960, 38, (c) => dibujarFaro(c, true, 0, q.faro));
  });
  c.fillStyle = "#fffaf0";
  c.beginPath();
  c.roundRect(90, 70, 1420, 760, 36);
  c.fill();
  c.strokeStyle = "#12386b";
  c.lineWidth = 8;
  c.beginPath();
  c.roundRect(112, 92, 1376, 716, 24);
  c.stroke();
  c.strokeStyle = "#ffb52e";
  c.lineWidth = 4;
  c.beginPath();
  c.roundRect(128, 108, 1344, 684, 18);
  c.stroke();
  enCasilla(c, 150, 262, 330, (c) => dibujarGaia(c, 0));
  enCasilla(c, 1290, 622, 160, (c) => dibujarPersonaje(c, 2, false, 0, 0));
  c.fillStyle = "#12386b";
  c.textAlign = "center";
  c.textBaseline = "alphabetic";
  const X = 905,
    fitT = (m, y, z, f, w, wt = "") => {
      let k = z;
      do {
        c.font = `${wt} ${k}px ${f}`;
        k -= 2;
      } while (c.measureText(m).width > w && k > 22);
      c.fillText(m, X, y);
    };
  fitT("Diploma del conocimiento", 218, 92, F, 900);
  c.fillStyle = "#3a3350";
  fitT("GAIA, el búho del conocimiento, celebra a", 300, 38, S, 800);
  c.fillStyle = "#b5305f";
  fitT(name, 418, 112, F, 790);
  c.strokeStyle = "#ffb52e";
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(540, 446);
  c.lineTo(1260, 446);
  c.stroke();
  c.fillStyle = "#3a3350";
  fitT("por completar Runa y los seis faros,", 512, 36, S, 790);
  fitT("encender la luz de todas las islas y aprender a programar", 560, 36, S, 790);
  c.fillStyle = "#12386b";
  fitT("Secuencias, bucles, condiciones, funciones y variables", 630, 32, S, 730, "700");
  c.fillStyle = "#3a3350";
  fitT(fechaLarga(date), 708, 36, S, 640);
  c.textAlign = "center";
  c.fillStyle = "#6b4a8f";
  c.font = `64px ${F}`;
  c.fillText("GAIA", 330, 700);
  c.strokeStyle = "#6b4a8f";
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(210, 716);
  c.lineTo(450, 716);
  c.stroke();
  c.font = `26px ${S}`;
  c.fillText("El búho del conocimiento", 330, 750);
  if (sample) {
    c.save();
    c.translate(800, 470);
    c.rotate(-0.35);
    c.globalAlpha = 0.16;
    c.fillStyle = "#b5305f";
    c.font = `700 230px ${S}`;
    c.fillText("MUESTRA", 0, 0);
    c.restore();
  }
  return v;
}
let descargas = null;
/* Permiso para descargar cuando el juego se abre dentro de claude.ai. En un archivo normal no hace falta. */
const pedirDescargas = window.claude?.use
  ? window.claude
      .use("downloads")
      .then((d) => (descargas = d))
      .catch(() => {})
  : null;

/* GAIA pregunta el nombre para el diploma. */
function pedirNombre(sample) {
  abrirTarjeta(
    "GAIA, el búho del conocimiento",
    `<div class="art" style="background:#12386b"><canvas id="ow" width="220" height="220" style="height:104px;width:104px"></canvas></div><p>${sample ? "Así verán el diploma quienes terminen el juego." : "«Crucé todo el mar para conocerte. Encendiste todos los faros, y cada luz la ganaste pensando. Quiero darte un diploma.»"}</p><label for="kid" style="display:grid;gap:4px">¿Qué nombre escribo?<input id="kid" type="text" maxlength="40" autocomplete="off" style="width:100%;height:auto;min-height:48px;font-size:18px;padding:6px 12px;border-radius:10px;border:2px solid #0b4a57;background:#fff;color:#062a32;user-select:text;-webkit-user-select:text"></label>`,
    [
      [
        "Ver mi diploma",
        () => {
          partida.nombreDiploma = kidv.trim().slice(0, 40) || partida.nombre;
          guardar();
          setTimeout(() => entregarDiploma(sample), 0);
        },
        1,
      ],
      ["Más tarde"],
    ],
  );
  let kidv = partida.nombreDiploma || "";
  const k = $("#kid");
  k.value = kidv;
  k.oninput = () => (kidv = k.value);
  k.onkeydown = (e) => {
    if (e.key != "Enter" || e.isComposing) return;
    e.preventDefault();
    e.stopPropagation();
    $("#card .row .go").click();
  };
  k.focus({ preventScroll: true });
  const c = $("#ow").getContext("2d");
  enCasilla(c, 20, 32, 180, (c) => dibujarGaia(c, 0));
  if (!sample) sonar(523, 659, 784, 1047);
}

/* Muestra el diploma y lo deja descargar. */
async function entregarDiploma(sample) {
  try {
    await Promise.race([
      document.fonts.load("60px Macondo"),
      new Promise((r) => setTimeout(r, 1500)),
    ]);
  } catch (e) {}
  const v = dibujarDiploma(
      partida.nombreDiploma || partida.nombre,
      sample ? fechaDeHoy() : partida.fechaFinal || fechaDeHoy(),
      sample,
    ),
    blob = await new Promise((r) => v.toBlob(r, "image/png")),
    url = v.toDataURL("image/png"),
    file =
      "Diploma GAIA " +
      ((partida.nombreDiploma || partida.nombre).replace(/[^\p{L}\p{N} _-]/gu, "").trim() ||
        "Runa") +
      ".png";
  abrirTarjeta(
    "Tu diploma",
    `<img id="dip" alt="" style="width:100%;border-radius:10px;display:block;-webkit-touch-callout:default"><p id="dmsg">También puedes dejar el dedo sobre la imagen y elegir «Descargar imagen».</p>`,
    [["Cerrar"], ["Cambiar el nombre", () => pedirNombre(sample)]],
  );
  const i = $("#dip");
  i.src = url;
  i.alt = "Diploma de " + (partida.nombreDiploma || partida.nombre) + ", entregado por GAIA";
  const b = document.createElement("button");
  b.id = "dsave";
  b.className = "go";
  b.textContent = "Descargar diploma";
  const framed = window !== window.top;
  b.onclick = async () => {
    const say = (m) => {
      const q = $("#dmsg");
      if (q) q.textContent = m;
    };
    if (descargas) {
      try {
        await descargas.save({ filename: file, data: blob });
        say("¡Listo! Busca el diploma en tus descargas.");
      } catch (e) {
        say("No se descargó. Intenta otra vez, o deja el dedo sobre la imagen para guardarla.");
      }
    } else if (!framed) {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = file;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 9000);
      say("Busca el diploma en tus descargas.");
    } else
      say(
        "Aquí no se puede descargar con el botón. Deja el dedo sobre la imagen, o haz clic derecho, para guardarla.",
      );
  };
  $("#card .row").prepend(b);
}
/* ---------- mapa del juego ---------- */
let islaEnMenu = 0;
/* Menú «Mapa»: islas, salas, modo docente y diploma. */
function abrirMenuIslas(q) {
  islaEnMenu = typeof q == "number" ? q : islaActual;
  const I_ = MUNDO[islaEnMenu],
    room = (c, v) =>
      v.salas
        .map(
          (r, i) =>
            `<button data-r="${c}-${i}" class="${partida.resueltas[idSala(c, i, islaEnMenu)] != null ? "ok" : ""}"${salaAbierta(c, i, islaEnMenu) ? "" : " disabled"}>${r.nombre}</button>`,
        )
        .join("");
  abrirTarjeta(
    "Las islas",
    `<div class="row isles">${MUNDO.map((v, i) => `<button data-i="${i}" aria-pressed="${i == islaEnMenu}" style="--c:${MUNDO[i].colores.suelo[0]}"><i></i>${v.nombre.replace(/Isla (del|de la|de los|de las|de) /, "")}<small>${faroEncendido(i) ? "Encendido" : brasas(i) + " de 6"}</small></button>`).join("")}</div>
 ${I_.cuevas.map((v, c) => `<div class="sh"><h3>${c + 1}. ${v.nombre}</h3><p>${v.nivel}</p><div class="row">${c && partida.modoDocente ? `<button data-o="${c}" class="${partida.puentes[idCueva(c, islaEnMenu)] ? "ok" : ""}">Preguntas del puente</button>` : ""}${room(c, v)}</div></div>`).join("")}
 <div class="sh"><h3>Faro</h3><div class="row"><button data-b="1" class="${faroEncendido(islaEnMenu) ? "ok" : ""}"${brasas(islaEnMenu) == 6 || partida.modoDocente ? "" : " disabled"}>Tiro con arco</button></div></div>
 ${MUNDO.some((_, i) => partida.capas[i]) ? `<div class="sh"><h3>Capas</h3><p>${capaActual()?.texto || "Toca una capa para ponértela."}</p><div class="row">${MUNDO.map((v, i) => (partida.capas[i] && v.capa ? `<button data-k="${i}" aria-pressed="${partida.capaPuesta == i}" class="${partida.capaPuesta == i ? "ok" : ""}">${v.capa.nombre}</button>` : "")).join("")}</div></div>` : ""}
 <label><input type="checkbox" id="all"${partida.modoDocente ? " checked" : ""}> Modo docente: abrir todo</label>`,
    [
      ["Cerrar", null, 1],
      ...(farosEncendidos() == TOTAL
        ? [["Mi diploma", () => pedirNombre()]]
        : partida.modoDocente
          ? [["Diploma de muestra", () => pedirNombre(1)]]
          : []),
      ...(partida.modoDocente && partida.creado
        ? [["Viajar a esta isla", () => desembarcar(islaEnMenu)]]
        : []),
      ["Cambiar personaje", () => mostrarPantalla("make")],
    ],
  );
  const go = (f) => {
      if (islaActual != islaEnMenu || partida.barco) {
        cambiarIsla(islaEnMenu);
        tema = MUNDO[islaEnMenu];
        partida.barco = null;
        crearEnemigos();
      }
      f();
    },
    on = (a, f) =>
      document.querySelectorAll("#card [" + a + "]").forEach((b) => (b.onclick = () => f(b)));
  on("data-i", (b) => {
    cerrarTarjeta();
    abrirMenuIslas(+b.dataset.i);
    $('#card [data-i="' + islaEnMenu + '"]').focus();
  });
  on("data-r", (b) => {
    cerrarTarjeta();
    const [c, i] = b.dataset.r.split("-");
    go(() => entrarSala(+c, +i));
  });
  on("data-k", (b) => {
    const i = +b.dataset.k,
      y = $("#card").scrollTop;
    ponerCapa(partida.capaPuesta === i ? null : i);
    sonar(440, 587);
    cerrarTarjeta();
    abrirMenuIslas(islaEnMenu);
    $("#card").scrollTop = y;
    $('#card [data-k="' + i + '"]').focus({ preventScroll: true });
  });
  on("data-b", () => {
    cerrarTarjeta();
    go(() => empezarArco());
  });
  on("data-o", (b) => {
    cerrarTarjeta();
    go(() => entrarPuente(+b.dataset.o));
  });
  $("#all").onchange = (e) => {
    partida.modoDocente = e.target.checked;
    guardar();
    const y = $("#card").scrollTop;
    cerrarTarjeta();
    abrirMenuIslas(islaEnMenu);
    $("#card").scrollTop = y;
  };
}
