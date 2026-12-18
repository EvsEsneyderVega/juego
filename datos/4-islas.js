/* ==========================================================================
   LAS ISLAS

   Cada isla es una ficha { ... }. Para crear otra: copia una ficha completa, pégala al
   final (antes del último corchete) y cambia sus datos. Aparecerá sola en el mar.

   Dibujos disponibles:
     arbol:       redondo, palmera, cactus, paleta, quemado, nube
     entrada:     piedra, castillo, piramide, galleta, volcan, templo
     adorno:      pasto, ondas, chispas, grietas, nubes
     tipoEnemigo: bruma, llama
     poder:       correr, navegar, fuerza, corazon, escudo, sigilo (de la capa)

   Datos opcionales:
     arbolesEnOrilla: true   también crecen árboles en la playa
     rocas: 0.45             proporción de rocas entre los árboles (de 0 a 1)
     sueloClaro: true        oscurece los brillos para que se vean
     conAguijon: true        convierte el cangrejo en escorpión
   ========================================================================== */

const ISLAS = [
  /* ---------- 1. bosque ---------- */
  {
    nombre: "Isla del Bosque",
    descripcion: "donde empieza todo",
    guardian: "Grumo",
    cuevas: [
      "Cueva del charco",
      "Cueva del primer paso",
      "Templo del eco",
      "Bosque de las dudas",
      "Torre de los trucos",
      "Cueva de la espiral",
    ],
    salas: EJERCICIOS.bosque,

    // Lugar de la isla en el mar: [horizontal, vertical]
    enElMar: [12, 38],

    // Forma del terreno: devuelve true donde hay tierra. La cuadrícula es de 30 x 30 y el centro es (15, 15)
    forma: (x, y) => Math.hypot(x - 15, y - 15) < 12.3 + Math.sin(Math.atan2(y - 15, x - 15) * 4 + 1) * 0.9,
    // Casilla [columna, fila] de cada cueva, en orden, y del faro
    lugarCuevas: [
      [10, 22],
      [21, 21],
      [24, 14],
      [16, 16],
      [6, 14],
      [10, 7],
    ],
    lugarFaro: [19, 8],
    // Lagunas redondas: [columna, fila, radio]
    lagunas: [[13, 11, 1.6]],

    // Dibujos que usa (ver las opciones en la guía)
    arbol: "redondo",
    entrada: "piedra",
    adorno: "pasto",
    tipoEnemigo: "bruma",

    // Tiro con arco. Cada blanco: [lado, altura, tamaño, cuánto se mueve, velocidad]
    arco: {
      viento: 0,
      blancos: [
        [-0.33, 0.46, 0.105],
        [0.33, 0.45, 0.105],
        [0, 0.58, 0.1],
      ],
    },

    // Capa escondida en un arbusto: nombre, poder, explicación y colores (tela, sombra, borde)
    capa: {
      nombre: "Capa del viento",
      poder: "correr",
      texto: "Corres más rápido por todas las islas.",
      colores: ["#2f8f4e", "#1f6638", "#ffce3a"],
    },
    colores: {
      mar: ["#1d7f90", "#3fa3ad", "#0f5b6b", "#d8f5ee"], // agua, olas, borde oscuro, espuma
      suelo: ["#66ad55", "#6cb45a", "#4b9145"], // cuadro A, cuadro B, detalle
      orilla: ["#f1d694", "#d9b56c"], // arena, piedritas
      camino: ["#dcbc7d", "#c19d5f"], // camino, piedritas
      laguna: ["#2f8f9a", "#5bb3b8"], // fondo, brillo (agua, lava o chocolate)
      roca: ["#4f6b73", "#86a3a5", "#3a535b"], // frente, encima, grietas
      arbusto: ["#3a8f4a", "#5fb257", "#ff7a59"], // base, luz, frutos
      flores: ["#fff", "#f48fc0"], // dos colores
      paredSala: ["#1f5660", "#1b4f59", "#173f48", "#0c323b", "#1d5560", "#4f9aa0"], // ladrillo A, ladrillo B, líneas, frente, líneas del frente, borde
      pisoSala: ["#c9b48e", "#d4c09b", "#b39c74", "#a38c65"], // baldosa A, baldosa B, marcas, bordes
      cueva: ["#123f4a", "#1a5360", "#0d323b", "#4f6b73", "#86a3a5"], // fondo, cerro, techo, piedra, borde
      guardian: ["#5f8fc0", "#3f6590", "#2b4a6b", "#6cae4f", "#6d4a4a"], // piel, sombra, cejas, barba, ropa
      enemigo: ["#8d3f86", "#b862a8"], // cuerpo, brillo
      cangrejo: ["#f2583c", "#ff9478", "#b93a2c"], // cuerpo, brillo, patas
      cielo: ["#0f5369", "#f0848a", "#ffc57c"], // arriba, medio, horizonte (tiro con arco)
      colina: "#2f7d55", // tiro con arco
      aguaLejos: "#2f8f9a", // tiro con arco
      faro: "#ff7a59", // franjas del faro
      noche: "10,30,70", // rojo, verde y azul de la oscuridad
    },
  },

  /* ---------- 2. arena ---------- */
  {
    nombre: "Isla de Arena",
    descripcion: "palmeras y castillos",
    guardian: "Arrecife",
    cuevas: [
      "Charco de marea",
      "Cueva de las huellas",
      "Cueva de las olas",
      "Cueva del cangrejo",
      "Cueva del caracol",
      "Cueva de las conchas",
    ],
    salas: EJERCICIOS.arena,

    // Lugar de la isla en el mar: [horizontal, vertical]
    enElMar: [33, 41],

    // Forma del terreno: devuelve true donde hay tierra. La cuadrícula es de 30 x 30 y el centro es (15, 15)
    forma: (x, y) => Math.hypot(x - 15, y - 15) < 13.3 && Math.hypot(x - 15, (y - 7.5) * 0.82) > 6.6,
    // Casilla [columna, fila] de cada cueva, en orden, y del faro
    lugarCuevas: [
      [18, 23],
      [23, 21],
      [25, 13],
      [11, 21],
      [5, 18],
      [4, 12],
    ],
    lugarFaro: [8, 14],
    // Lagunas redondas: [columna, fila, radio]
    lagunas: [],

    // Dibujos que usa (ver las opciones en la guía)
    arbol: "palmera",
    entrada: "castillo",
    adorno: "ondas",
    tipoEnemigo: "bruma",
    arbolesEnOrilla: true,
    sueloClaro: true,

    // Tiro con arco. Cada blanco: [lado, altura, tamaño, cuánto se mueve, velocidad]
    arco: {
      viento: 0,
      blancos: [
        [-0.33, 0.4, 0.08],
        [0.34, 0.42, 0.08],
        [0, 0.57, 0.09, 0.16, 0.8],
      ],
    },

    // Capa escondida en un arbusto: nombre, poder, explicación y colores (tela, sombra, borde)
    capa: {
      nombre: "Capa de la marea",
      poder: "navegar",
      texto: "Tu barco navega mucho más rápido.",
      colores: ["#1f8fb0", "#12627d", "#fff4d6"],
    },
    colores: {
      mar: ["#25a5ad", "#62cfcd", "#14808c", "#f2fff8"], // agua, olas, borde oscuro, espuma
      suelo: ["#f0d58f", "#f4dc9b", "#d6b566"], // cuadro A, cuadro B, detalle
      orilla: ["#fbeec2", "#e0c88a"], // arena, piedritas
      camino: ["#d9a866", "#bd8a4c"], // camino, piedritas
      laguna: ["#4fc3c4", "#a6ebe2"], // fondo, brillo (agua, lava o chocolate)
      roca: ["#b98a63", "#dcb48a", "#8c6142"], // frente, encima, grietas
      arbusto: ["#2f9a78", "#58c294", "#ffd23f"], // base, luz, frutos
      flores: ["#ff8a6b", "#fff"], // dos colores
      paredSala: ["#2f7d86", "#2a737c", "#215f68", "#154a52", "#2f7d86", "#8fe0d8"], // ladrillo A, ladrillo B, líneas, frente, líneas del frente, borde
      pisoSala: ["#f0dca6", "#f5e4b5", "#d8bd7e", "#cdb070"], // baldosa A, baldosa B, marcas, bordes
      cueva: ["#14545e", "#1e6e78", "#0d3f48", "#b98a63", "#e8c27a"], // fondo, cerro, techo, piedra, borde
      guardian: ["#3fb8a8", "#2a8a80", "#1c5f5a", "#ff9c8a", "#8a6a3a"], // piel, sombra, cejas, barba, ropa
      enemigo: ["#3f7fc4", "#7fb2e8"], // cuerpo, brillo
      cangrejo: ["#f2583c", "#ff9478", "#b93a2c"], // cuerpo, brillo, patas
      cielo: ["#2a7fb0", "#7fd0d8", "#fff0b8"], // arriba, medio, horizonte (tiro con arco)
      colina: "#e6c67a", // tiro con arco
      aguaLejos: "#25a5ad", // tiro con arco
      faro: "#2a8a9c", // franjas del faro
      noche: "10,60,90", // rojo, verde y azul de la oscuridad
    },
  },

  /* ---------- 3. desierto ---------- */
  {
    nombre: "Isla del Desierto",
    descripcion: "cactus y pirámides",
    guardian: "Dátil",
    cuevas: [
      "El oasis",
      "Pirámide del mapa",
      "Pirámide de las dunas",
      "Pirámide del espejismo",
      "Pirámide del escriba",
      "Pirámide del reloj",
    ],
    salas: EJERCICIOS.desierto,

    // Lugar de la isla en el mar: [horizontal, vertical]
    enElMar: [54, 36],

    // Forma del terreno: devuelve true donde hay tierra. La cuadrícula es de 30 x 30 y el centro es (15, 15)
    forma: (x, y) => Math.abs((x - 15) / 13.3) ** 3.4 + Math.abs((y - 15) / 11.9) ** 3.4 < 1,
    // Casilla [columna, fila] de cada cueva, en orden, y del faro
    lugarCuevas: [
      [9, 23],
      [5, 17],
      [7, 10],
      [15, 7],
      [23, 10],
      [24, 20],
    ],
    lugarFaro: [16, 16],
    // Lagunas redondas: [columna, fila, radio]
    lagunas: [
      [11, 14, 2],
      [20, 24, 1.2],
    ],

    // Dibujos que usa (ver las opciones en la guía)
    arbol: "cactus",
    entrada: "piramide",
    adorno: "ondas",
    tipoEnemigo: "bruma",
    conAguijon: true,

    // Tiro con arco. Cada blanco: [lado, altura, tamaño, cuánto se mueve, velocidad]
    arco: {
      viento: 0,
      blancos: [
        [-0.14, 0.55, 0.085, 0.2, 0.8],
        [0.18, 0.63, 0.09, 0.18, 1.1],
        [-0.35, 0.38, 0.07],
      ],
    },

    // Capa escondida en un arbusto: nombre, poder, explicación y colores (tela, sombra, borde)
    capa: {
      nombre: "Capa del escorpión",
      poder: "fuerza",
      texto: "Golpeas más lejos y vences a los enemigos de un solo golpe.",
      colores: ["#b8432f", "#7d2a20", "#ffd23f"],
    },
    colores: {
      mar: ["#1f8794", "#4fabb3", "#13636f", "#fff0d8"], // agua, olas, borde oscuro, espuma
      suelo: ["#e0894a", "#e69353", "#c06c34"], // cuadro A, cuadro B, detalle
      orilla: ["#f3c07f", "#d99a58"], // arena, piedritas
      camino: ["#f6d19a", "#d8a868"], // camino, piedritas
      laguna: ["#2f9aa6", "#7fd3d0"], // fondo, brillo (agua, lava o chocolate)
      roca: ["#a34a2c", "#cf6b40", "#7c3420"], // frente, encima, grietas
      arbusto: ["#7d8f3a", "#a5b653", "#ff5f7a"], // base, luz, frutos
      flores: ["#ffd23f", "#fff"], // dos colores
      paredSala: ["#8a4429", "#7f3d24", "#6a301b", "#4e2112", "#8a4429", "#e79a62"], // ladrillo A, ladrillo B, líneas, frente, líneas del frente, borde
      pisoSala: ["#ecc48c", "#f1cd99", "#cf9f62", "#c2935a"], // baldosa A, baldosa B, marcas, bordes
      cueva: ["#5a2a1c", "#743a26", "#3f1b11", "#a34a2c", "#e79a62"], // fondo, cerro, techo, piedra, borde
      guardian: ["#8fb04f", "#668234", "#465a22", "#e8c27a", "#8a4429"], // piel, sombra, cejas, barba, ropa
      enemigo: ["#6b3f8f", "#9a6bc0"], // cuerpo, brillo
      cangrejo: ["#4a3550", "#6f5578", "#33233a"], // cuerpo, brillo, patas
      cielo: ["#6a2b4f", "#e8694a", "#ffc25a"], // arriba, medio, horizonte (tiro con arco)
      colina: "#b5562f", // tiro con arco
      aguaLejos: "#2f7f8f", // tiro con arco
      faro: "#c9482f", // franjas del faro
      noche: "60,15,50", // rojo, verde y azul de la oscuridad
    },
  },

  /* ---------- 4. dulces ---------- */
  {
    nombre: "Isla de los Dulces",
    descripcion: "chocolate y caramelo",
    guardian: "Merengue",
    cuevas: [
      "Charco de jarabe",
      "Casa de la receta",
      "Casa de la galleta",
      "Casa del caramelo",
      "Casa del pastelero",
      "Casa de la balanza",
    ],
    salas: EJERCICIOS.dulces,

    // Lugar de la isla en el mar: [horizontal, vertical]
    enElMar: [53, 12],

    // Forma del terreno: devuelve true donde hay tierra. La cuadrícula es de 30 x 30 y el centro es (15, 15)
    forma: (x, y) => Math.hypot(x - 15, y - 15) < 13.3,
    // Casilla [columna, fila] de cada cueva, en orden, y del faro
    lugarCuevas: [
      [9, 24],
      [4, 17],
      [7, 8],
      [15, 6],
      [23, 8],
      [26, 16],
    ],
    lugarFaro: [21, 23],
    // Lagunas redondas: [columna, fila, radio]
    lagunas: [[15, 14.5, 4.6]],

    // Dibujos que usa (ver las opciones en la guía)
    arbol: "paleta",
    entrada: "galleta",
    adorno: "chispas",
    tipoEnemigo: "bruma",
    sueloClaro: true,

    // Tiro con arco. Cada blanco: [lado, altura, tamaño, cuánto se mueve, velocidad]
    arco: {
      viento: 0.1,
      blancos: [
        [-0.33, 0.42, 0.085],
        [0.32, 0.4, 0.085],
        [0, 0.58, 0.09],
      ],
    },

    // Capa escondida en un arbusto: nombre, poder, explicación y colores (tela, sombra, borde)
    capa: {
      nombre: "Capa de caramelo",
      poder: "corazon",
      texto: "Tienes un corazón más.",
      colores: ["#e0559b", "#a8336f", "#ffffff"],
    },
    colores: {
      mar: ["#2c8fb0", "#6fc3d6", "#1c6f90", "#ffffff"], // agua, olas, borde oscuro, espuma
      suelo: ["#f7b5cf", "#fac1d7", "#e88fb3"], // cuadro A, cuadro B, detalle
      orilla: ["#fff3e4", "#f0cdb0"], // arena, piedritas
      camino: ["#c98a5a", "#a86b3f"], // camino, piedritas
      laguna: ["#6b3a26", "#8f5438"], // fondo, brillo (agua, lava o chocolate)
      roca: ["#7a4630", "#a5694a", "#5a301f"], // frente, encima, grietas
      arbusto: ["#57bfa6", "#8be0c8", "#ffffff"], // base, luz, frutos
      flores: ["#ffd23f", "#8f6be0"], // dos colores
      paredSala: ["#8a4f7d", "#804873", "#6a3a60", "#4d2746", "#8a4f7d", "#ffb9d8"], // ladrillo A, ladrillo B, líneas, frente, líneas del frente, borde
      pisoSala: ["#ffe3ec", "#fff0f4", "#f0b8cc", "#e6a9c0"], // baldosa A, baldosa B, marcas, bordes
      cueva: ["#5a2f54", "#74406c", "#3d1d39", "#7a4630", "#ffb9d8"], // fondo, cerro, techo, piedra, borde
      guardian: ["#f08fb8", "#c9638f", "#8f3d63", "#fff3e4", "#7a4630"], // piel, sombra, cejas, barba, ropa
      enemigo: ["#3fae8f", "#7fdcc0"], // cuerpo, brillo
      cangrejo: ["#f0b52f", "#ffd97a", "#b9801a"], // cuerpo, brillo, patas
      cielo: ["#7a4fa8", "#f58fc0", "#ffe0c8"], // arriba, medio, horizonte (tiro con arco)
      colina: "#f29cc0", // tiro con arco
      aguaLejos: "#3a9fc0", // tiro con arco
      faro: "#e0559b", // franjas del faro
      noche: "70,20,80", // rojo, verde y azul de la oscuridad
    },
  },

  /* ---------- 5. fuego ---------- */
  {
    nombre: "Isla de Fuego",
    descripcion: "lava y ceniza",
    guardian: "Tizón",
    cuevas: [
      "Charco tibio",
      "Cráter de la llave",
      "Cráter del martillo",
      "Cráter de las chispas",
      "Cráter de la forja",
      "Cráter de la mecha",
    ],
    salas: EJERCICIOS.fuego,

    // Lugar de la isla en el mar: [horizontal, vertical]
    enElMar: [33, 14],

    // Forma del terreno: devuelve true donde hay tierra. La cuadrícula es de 30 x 30 y el centro es (15, 15)
    forma: (x, y) =>
      Math.hypot(x - 15, y - 15) < 11 + 2.3 * Math.cos(5 * (Math.atan2(y - 15, x - 15) - Math.PI / 2)),
    // Casilla [columna, fila] de cada cueva, en orden, y del faro
    lugarCuevas: [
      [18, 22],
      [21, 16],
      [19, 10],
      [10, 10],
      [7, 17],
      [11, 22],
    ],
    lugarFaro: [14, 8],
    // Lagunas redondas: [columna, fila, radio]
    lagunas: [[14.5, 15.5, 2.6]],

    // Dibujos que usa (ver las opciones en la guía)
    arbol: "quemado",
    entrada: "volcan",
    adorno: "grietas",
    tipoEnemigo: "llama",
    rocas: 0.45,

    // Tiro con arco. Cada blanco: [lado, altura, tamaño, cuánto se mueve, velocidad]
    arco: {
      viento: -0.1,
      blancos: [
        [-0.33, 0.44, 0.078],
        [0.33, 0.43, 0.075],
        [-0.02, 0.58, 0.082, 0.2, 0.9],
      ],
    },

    // Capa escondida en un arbusto: nombre, poder, explicación y colores (tela, sombra, borde)
    capa: {
      nombre: "Capa de brasas",
      poder: "escudo",
      texto: "Un escudo detiene un golpe y vuelve a los quince segundos.",
      colores: ["#4a2a3a", "#2e1823", "#ff9b3d"],
    },
    colores: {
      mar: ["#1b5f74", "#3b8595", "#114655", "#c9dfe0"], // agua, olas, borde oscuro, espuma
      suelo: ["#57464c", "#5f4d53", "#41343a"], // cuadro A, cuadro B, detalle
      orilla: ["#3a2f36", "#2a2127"], // arena, piedritas
      camino: ["#a88b82", "#86685f"], // camino, piedritas
      laguna: ["#ff6a2a", "#ffc23d"], // fondo, brillo (agua, lava o chocolate)
      roca: ["#332a33", "#5f4f5b", "#ff7a3a"], // frente, encima, grietas
      arbusto: ["#8a3b2e", "#b9573f", "#ffd23f"], // base, luz, frutos
      flores: ["#ff9b3d", "#ffd23f"], // dos colores
      paredSala: ["#3a2b33", "#33262d", "#261b22", "#1a1217", "#4b3640", "#ff7a3a"], // ladrillo A, ladrillo B, líneas, frente, líneas del frente, borde
      pisoSala: ["#8d7a78", "#978482", "#6f5d5c", "#665554"], // baldosa A, baldosa B, marcas, bordes
      cueva: ["#2a1a20", "#43262a", "#170d11", "#332a33", "#ff7a3a"], // fondo, cerro, techo, piedra, borde
      guardian: ["#c9482f", "#8f2c1e", "#5a1710", "#ffb03a", "#2a1a20"], // piel, sombra, cejas, barba, ropa
      enemigo: ["#e0552a", "#ffb03a"], // cuerpo, brillo
      cangrejo: ["#ff9b3d", "#ffd07a", "#c9482f"], // cuerpo, brillo, patas
      cielo: ["#1a0f1c", "#8f2a2a", "#ff8a3a"], // arriba, medio, horizonte (tiro con arco)
      colina: "#332a33", // tiro con arco
      aguaLejos: "#1b5f74", // tiro con arco
      faro: "#c9302a", // franjas del faro
      noche: "30,5,15", // rojo, verde y azul de la oscuridad
    },
  },

  /* ---------- 6. nubes ---------- */
  {
    nombre: "Isla de las Nubes",
    descripcion: "lo más alto del mar",
    guardian: "Cúmulo",
    cuevas: [
      "Charco de lluvia",
      "Puerta del viento",
      "Puerta del trueno",
      "Puerta de la niebla",
      "Puerta del arcoíris",
      "Puerta del cielo",
    ],
    salas: EJERCICIOS.nubes,

    // Lugar de la isla en el mar: [horizontal, vertical]
    enElMar: [12, 12],

    // Forma del terreno: devuelve true donde hay tierra. La cuadrícula es de 30 x 30 y el centro es (15, 15)
    forma: (x, y) =>
      [
        [15, 22, 6.6],
        [8, 11, 7],
        [22, 11, 7],
        [15, 15, 6],
      ].some(([a, b, r]) => Math.hypot(x - a, y - b) < r),
    // Casilla [columna, fila] de cada cueva, en orden, y del faro
    lugarCuevas: [
      [11, 22],
      [19, 21],
      [25, 13],
      [21, 8],
      [9, 14],
      [5, 10],
    ],
    lugarFaro: [10, 8],
    // Lagunas redondas: [columna, fila, radio]
    lagunas: [],

    // Dibujos que usa (ver las opciones en la guía)
    arbol: "nube",
    entrada: "templo",
    adorno: "nubes",
    tipoEnemigo: "bruma",
    sueloClaro: true,

    // Tiro con arco. Cada blanco: [lado, altura, tamaño, cuánto se mueve, velocidad]
    arco: {
      viento: 0.12,
      blancos: [
        [-0.35, 0.4, 0.068],
        [0.1, 0.56, 0.076, 0.2, 1],
        [-0.12, 0.64, 0.084, 0.18, 0.8],
      ],
    },

    // Capa escondida en un arbusto: nombre, poder, explicación y colores (tela, sombra, borde)
    capa: {
      nombre: "Capa de niebla",
      poder: "sigilo",
      texto: "Los enemigos no te ven y dejan de perseguirte.",
      colores: ["#6f7fd0", "#4a57a0", "#e6f0ff"],
    },
    colores: {
      mar: ["#5c8fd6", "#8db4ea", "#4674b8", "#ffffff"], // agua, olas, borde oscuro, espuma
      suelo: ["#eef3ff", "#e3eafc", "#b9c8ec"], // cuadro A, cuadro B, detalle
      orilla: ["#ffffff", "#cfdaf4"], // arena, piedritas
      camino: ["#f7d98a", "#dcb556"], // camino, piedritas
      laguna: ["#6fa3e8", "#a9cbf7"], // fondo, brillo (agua, lava o chocolate)
      roca: ["#a08fd0", "#c9bdf0", "#7a68b3"], // frente, encima, grietas
      arbusto: ["#86b2ea", "#bcd6fb", "#ff8fc0"], // base, luz, frutos
      flores: ["#ffce3a", "#ff8fc0"], // dos colores
      paredSala: ["#6a7fc0", "#6277b8", "#5266a6", "#3c4e8a", "#6a7fc0", "#ffffff"], // ladrillo A, ladrillo B, líneas, frente, líneas del frente, borde
      pisoSala: ["#f2f5ff", "#ffffff", "#cdd7f2", "#bfcbeb"], // baldosa A, baldosa B, marcas, bordes
      cueva: ["#3f569c", "#5a74bd", "#2c3f7c", "#a08fd0", "#ffffff"], // fondo, cerro, techo, piedra, borde
      guardian: ["#b9a8ea", "#8b78c6", "#5f4e9a", "#ffffff", "#5c8fd6"], // piel, sombra, cejas, barba, ropa
      enemigo: ["#5f6a8f", "#8d98bd"], // cuerpo, brillo
      cangrejo: ["#f0b52f", "#ffd97a", "#b9801a"], // cuerpo, brillo, patas
      cielo: ["#3358a8", "#8fb8f2", "#ffe6f0"], // arriba, medio, horizonte (tiro con arco)
      colina: "#f4f7ff", // tiro con arco
      aguaLejos: "#7fa8e8", // tiro con arco
      faro: "#7a68d0", // franjas del faro
      noche: "40,40,110", // rojo, verde y azul de la oscuridad
    },
  },
];
