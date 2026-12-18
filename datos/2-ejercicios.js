/* ==========================================================================
   LOS EJERCICIOS DE CADA CUEVA

   Cada isla tiene 6 cuevas y cada cueva tiene una o más salas. Una sala se escribe así:

     {
       nombre: "Huellas en la arena",
       texto: "Lo que se le pide al jugador.",
       pista: "La ayuda del botón Pista.",
       solucion: [avanzar, avanzar, derecha, avanzar, golpear, avanzar],
     }

   ¡No hay que dibujar el mapa! El juego sigue la solución y excava el camino solo:
   pone un enemigo donde la solución golpea y la brasa al final.

   Para escribir soluciones:
     avanzar  izquierda  derecha  mediaVuelta  golpear  usarTruco
     repetir(3, avanzar, derecha)            repite 3 veces lo de adentro
     repetir("p", avanzar)                   repite las veces que diga «pasos»
     pasosIgualA(1)   cambiarPasos(1)        la variable «pasos»
     hastaLaBrasa(...)                       repite hasta llegar a la meta
     si("enemigo", golpear)                  condición: enemigo, libre, der o izq
     siOSiNo("libre", [avanzar], [derecha])  si se cumple..., si no...

   Datos opcionales de una sala:
     truco: [...]      pasos del bloque «Truco»
     maximo: 8         cuántos bloques caben (0 = sin límite)
     bloques: "AIDG"   bloques disponibles (las letras están en 1-bloques.js)
     objetos: { 2: "k", 4: "O" }   en el paso 2 hay una llave; en el 4, una puerta
     caminos: ["AAeADA"]   obligatorio si la solución tiene condiciones. Cada texto es
           un mapa: A avanza, I y D giran, U media vuelta; antes de una A,
           e = enemigo, g = luciérnaga, k = llave, O = puerta
     mapas: [["#####", "#>.*#", "#####"]]   para dibujar el mapa a mano:
           # pared, . piso, > < ^ v inicio, * brasa, h hoja del sapo
     libre: true       lienzo sin meta

   Después de cambiar algo, abre revisar.html: te dice si todas las salas se pueden resolver.
   ========================================================================== */

/* La idea que enseña cada cueva (siempre en este orden) y la explicación que sale la primera vez. */
const NIVELES = [
  {
    nombre: "Órdenes y dibujo",
    leccion:
      "Este es Croa. Arrastra los bloques para decirle qué hacer, toca «Ejecutar» y mira cómo pinta su camino. Aquí no hay vidas ni forma de perder: si algo sale distinto, también se aprende.",
  },
  {
    nombre: "Secuencias",
    leccion:
      "Un programa es una lista de órdenes. Runa las cumple una por una, de arriba abajo, sin saltarse ninguna. «Izquierda» y «Derecha» solo cambian hacia dónde mira: después tiene que avanzar.",
  },
  {
    nombre: "Bucles",
    leccion:
      "Si una orden se repite, no la copies: métela dentro de «Repetir» y di cuántas veces. Un programa corto es más fácil de leer y de corregir.",
  },
  {
    nombre: "Condiciones",
    leccion:
      "Con «Si», Runa mira antes de actuar: la orden de adentro solo se cumple cuando la respuesta es sí. Aquí cada programa se prueba en dos salas distintas, así que no sirve memorizar el camino.",
  },
  {
    nombre: "Funciones",
    leccion:
      "Un truco es un grupo de órdenes con nombre. Lo escribes una sola vez, debajo del programa, y lo usas cuando quieras con el bloque «Truco». En programación se llama función.",
  },
  {
    nombre: "Variables",
    leccion:
      "Una variable es una cajita con nombre que guarda un número. «pasos» puede empezar en 1 y cambiar en cada vuelta. En el bloque Repetir, elige «pasos» en lugar de un número.",
  },
];
const EJERCICIOS = {};
/* =====================  BOSQUE  ===================== */
EJERCICIOS.bosque = [
  /* Cueva 1: órdenes y dibujo */
  [
    {
      nombre: "Trae la mora",
      texto: "Que Croa vaya por la mora y la lleve de vuelta a su hoja.",
      pista: "Avanzar dos veces, media vuelta y avanzar dos veces.",
      bloques: "AIDU",
      mapas: [["#######", "#.....#", "#h.g..#", "#.....#", "#######"]],
      solucion: [avanzar, avanzar, mediaVuelta, avanzar, avanzar],
    },
    {
      nombre: "A la vuelta",
      texto: "Ahora la mora está a un lado. Croa tendrá que girar.",
      pista: "Ve dos a la derecha, gira a la izquierda y avanza. Luego regresa por el mismo camino.",
      bloques: "AIDU",
      mapas: [["#######", "#.....#", "#..g..#", "#h....#", "#######"]],
      solucion: [avanzar, avanzar, izquierda, avanzar, mediaVuelta, avanzar, derecha, avanzar, avanzar],
    },
    {
      nombre: "Un salto largo",
      texto: "Son muchos saltos iguales. Prueba el bloque «Repetir» y mete «Avanzar» adentro.",
      pista: "Repetir 6 veces avanzar, media vuelta y otra vez repetir 6 veces avanzar.",
      bloques: "AIDUR",
      mapas: [["#########", "#.......#", "#h.....g#", "#.......#", "#########"]],
      solucion: [repetir(6, avanzar), mediaVuelta, repetir(6, avanzar)],
    },
    {
      nombre: "Alrededor del agua",
      texto: "Hay tres moras alrededor del agua. Da toda la vuelta y regresa a la hoja.",
      pista: "Cada lado es igual: tres saltos y girar a la derecha. Hay cuatro lados.",
      bloques: "AIDUR",
      mapas: [["######", "#h..g#", "#.##.#", "#.##.#", "#g..g#", "######"]],
      solucion: [repetir(4, repetir(3, avanzar), derecha)],
    },
    {
      nombre: "Lienzo libre",
      texto: "Sin meta: dibuja lo que quieras. El bloque «Color» cambia la pintura.",
      pista:
        "Para un cuadrado: repetir 4 veces «avanzar, avanzar, avanzar, derecha». Cambia los números y mira qué pasa.",
      bloques: "AIDURC",
      libre: true,
      mapas: [
        [
          "###########",
          "#.........#",
          "#.........#",
          "#.........#",
          "#.........#",
          "#.........#",
          "#...^.....#",
          "#.........#",
          "###########",
        ],
      ],
      solucion: [repetir(4, pintarDe(1), repetir(3, avanzar), derecha, pintarDe(2), avanzar)],
    },
  ],
  /* Cueva 2: secuencias */
  [
    {
      nombre: "Primeros pasos",
      texto: "Toca los bloques para escribir el programa y lleva a Runa hasta la brasa.",
      pista: "Cuenta casillas: dos hacia adelante, gira a la derecha y dos más.",
      bloques: "AID",
      maximo: 8,
      mapas: [["#######", "#>..###", "###.###", "###*###", "#######"]],
      solucion: [avanzar, avanzar, derecha, avanzar, avanzar],
    },
    {
      nombre: "Algo en la niebla",
      texto: "Una bruma bloquea el paso. Golpéala cuando la tengas justo enfrente.",
      pista: "Al doblar la segunda esquina, usa Golpear antes de avanzar.",
      bloques: "AIDG",
      maximo: 12,
      mapas: [["######", "#*.e.#", "####.#", "##>..#", "######"]],
      solucion: [
        avanzar,
        avanzar,
        izquierda,
        avanzar,
        avanzar,
        izquierda,
        golpear,
        avanzar,
        avanzar,
        avanzar,
      ],
    },
    {
      nombre: "La llave",
      texto: "La puerta está cerrada. Recoge primero la llave: el orden importa.",
      pista: "Para dar media vuelta, gira dos veces hacia el mismo lado.",
      bloques: "AIDG",
      maximo: 12,
      mapas: [["######", "#k####", "#>.O*#", "######"]],
      solucion: [izquierda, avanzar, derecha, derecha, avanzar, izquierda, avanzar, avanzar, avanzar],
    },
  ],
  /* Cueva 3: bucles */
  [
    {
      nombre: "El pasillo largo",
      texto: "Solo caben 2 bloques. Pon un Repetir y mete Avanzar adentro.",
      pista: "De Runa a la brasa hay 6 casillas.",
      bloques: "AIDR",
      maximo: 2,
      mapas: [["#########", "#>.....*#", "#########"]],
      solucion: [repetir(6, avanzar)],
    },
    {
      nombre: "La escalera",
      texto: "Cada escalón es igual al anterior. ¿Qué órdenes forman un escalón?",
      pista: "Un escalón: avanzar, derecha, avanzar, izquierda. Hay tres, y al final falta un paso.",
      bloques: "AIDR",
      maximo: 6,
      mapas: [["#######", "#>.####", "##..###", "###..##", "####.*#", "#######"]],
      solucion: [repetir(3, avanzar, derecha, avanzar, izquierda), avanzar],
    },
    {
      nombre: "Vuelta completa",
      texto: "Recoge las tres luciérnagas y vuelve a la brasa con solo 4 bloques.",
      pista:
        "Un Repetir puede ir dentro de otro: el de adentro recorre un lado y el de afuera hace los cuatro lados.",
      bloques: "AIDR",
      maximo: 4,
      mapas: [["#######", "#>...g#", "#*###.#", "#.###.#", "#.###.#", "#g...g#", "#######"]],
      solucion: [repetir(4, repetir(4, avanzar), derecha)],
    },
  ],
  /* Cueva 4: condiciones */
  [
    {
      nombre: "Bruma o luciérnaga",
      texto: "Golpea solo a las brumas. Si golpeas una luciérnaga, la espantas.",
      pista: "Dentro de «Hasta la brasa»: si hay enemigo adelante, golpear. Después, fuera del Si, avanzar.",
      bloques: "AIDGHS",
      maximo: 4,
      mapas: [
        ["#########", "#>.e.g.*#", "#########"],
        ["#########", "#>g..e.*#", "#########"],
      ],
      solucion: [hastaLaBrasa(si("enemigo", golpear), avanzar)],
    },
    {
      nombre: "Caracol de piedra",
      texto: "Hay dos caracoles de distinto tamaño y un solo programa para ambos.",
      pista: "Si hay camino adelante, avanzar. Si no, girar a la derecha.",
      bloques: "AIDHE",
      maximo: 4,
      mapas: [
        ["#######", "#>....#", "#####.#", "#..*#.#", "#.###.#", "#.....#", "#######"],
        ["#######", "##>..##", "####.##", "##*#.##", "##...##", "#######", "#######"],
      ],
      solucion: [hastaLaBrasa(siOSiNo("libre", [avanzar], [derecha]))],
    },
    {
      nombre: "Camino torcido",
      texto: "Ahora hay curvas hacia los dos lados. Mira a cada lado antes de avanzar.",
      pista: "Usa dos «Si» seguidos: uno para la derecha y otro para la izquierda. Luego avanza.",
      bloques: "AIDHSE",
      maximo: 7,
      mapas: [
        ["########", "#>.#*..#", "##.###.#", "##.....#", "########"],
        ["########", "###..*##", "###.####", "#>..####", "########"],
      ],
      solucion: [hastaLaBrasa(si("der", derecha), si("izq", izquierda), avanzar)],
    },
  ],
  /* Cueva 5: funciones */
  [
    {
      nombre: "Los tres nichos",
      texto:
        "Enséñale a Runa un truco: entrar en un nicho, tomar la luciérnaga y salir mirando igual que antes.",
      pista: "Truco: izquierda, avanzar, derecha, derecha, avanzar, izquierda.",
      bloques: "AIDRT",
      maximo: 15,
      mapas: [["#########", "##gg##g##", "#>.....*#", "#########"]],
      solucion: [repetir(2, avanzar, usarTruco), repetir(3, avanzar), usarTruco, avanzar],
      truco: [izquierda, avanzar, derecha, derecha, avanzar, izquierda],
    },
    {
      nombre: "Tramos de tres",
      texto: "Todos los tramos miden tres casillas, pero los giros cambian. Que el truco recorra un tramo.",
      pista:
        "Truco: repetir 3 veces «si hay enemigo, golpear» y luego avanzar. Los giros van en el programa.",
      bloques: "AIDGRST",
      maximo: 11,
      mapas: [["#########", "#>ge.##*#", "####.##g#", "####e##.#", "####..e.#", "#########"]],
      solucion: [usarTruco, derecha, usarTruco, izquierda, usarTruco, izquierda, usarTruco],
      truco: [repetir(3, si("enemigo", golpear), avanzar)],
    },
    {
      nombre: "La encrucijada",
      texto: "Tres brazos con luciérnagas y uno con la brasa. Cada ida y vuelta es el mismo truco.",
      pista: "Truco: dos pasos, media vuelta, dos pasos. Después gira a la derecha y repite tres veces.",
      bloques: "AIDRT",
      maximo: 11,
      mapas: [["#######", "###g###", "###.###", "#g.^.*#", "###.###", "###g###", "#######"]],
      solucion: [repetir(3, usarTruco, derecha), avanzar, avanzar],
      truco: [repetir(2, avanzar), derecha, derecha, repetir(2, avanzar)],
    },
  ],
  /* Cueva 6: variables */
  [
    {
      nombre: "Espiral que crece",
      texto: "Los lados miden 1, 2, 3 y 4. La variable «pasos» puede recordarlo.",
      pista: "pasos = 1. Luego repite 4 veces: repetir «pasos» veces avanzar, derecha, y sumar 1 a pasos.",
      bloques: "AIDRVW",
      maximo: 6,
      mapas: [["######", "#*####", "#.####", "#.#>.#", "#.##.#", "#....#", "######"]],
      solucion: [pasosIgualA(1), repetir(4, repetir("p", avanzar), derecha, cambiarPasos(1))],
    },
    {
      nombre: "Espiral que mengua",
      texto: "Ahora los lados miden 4, 3, 2 y 1, y hay brumas en el camino.",
      pista:
        "Empieza con pasos = 4 y cámbialo en −1 en cada vuelta. Antes de avanzar, revisa si hay enemigo.",
      bloques: "AIDGRSVW",
      maximo: 8,
      mapas: [["#######", "#>.eg.#", "#####.#", "###*#e#", "###...#", "#######"]],
      solucion: [
        pasosIgualA(4),
        repetir(4, repetir("p", si("enemigo", golpear), avanzar), derecha, cambiarPasos(-1)),
      ],
    },
    {
      nombre: "La última brasa",
      texto: "Nichos de profundidad 1, 2 y 3. Junta todo lo aprendido y enciende el faro.",
      pista:
        "El truco entra «pasos» casillas, vuelve y suma 1 a pasos. El programa avanza dos, hace el truco y lo repite tres veces.",
      bloques: "AIDRTVW",
      maximo: 16,
      mapas: [["##########", "#######g##", "#####g#.##", "###g#.#.##", "#>......*#", "##########"]],
      solucion: [pasosIgualA(1), repetir(3, avanzar, avanzar, usarTruco), avanzar],
      truco: [
        izquierda,
        repetir("p", avanzar),
        derecha,
        derecha,
        repetir("p", avanzar),
        izquierda,
        cambiarPasos(1),
      ],
    },
  ],
];

/* =====================  ARENA  ===================== */
EJERCICIOS.arena = [
  /* Cueva 1: órdenes y dibujo */
  [
    {
      nombre: "Por la orilla",
      texto: "Las moras están al otro lado de una curva. Ve por ellas y regresa por el mismo camino.",
      pista: "Tres pasos, derecha, dos pasos. Media vuelta, y al regresar gira hacia el otro lado.",
      solucion: [
        avanzar,
        avanzar,
        avanzar,
        derecha,
        avanzar,
        avanzar,
        mediaVuelta,
        avanzar,
        avanzar,
        izquierda,
        avanzar,
        avanzar,
        avanzar,
      ],
    },
    {
      nombre: "La toalla",
      texto: "Croa quiere rodear una toalla: dos lados largos y dos cortos.",
      pista: "Un lado largo, derecha, un lado corto, derecha. Todo eso dos veces.",
      solucion: [repetir(2, repetir(4, avanzar), derecha, repetir(2, avanzar), derecha)],
    },
  ],
  /* Cueva 2: secuencias */
  [
    {
      nombre: "Huellas en la arena",
      texto: "Sigue las huellas hasta la brasa. Alguien bloquea una de las curvas.",
      pista: "Golpea cuando lo tengas justo enfrente, antes de avanzar.",
      solucion: [avanzar, avanzar, derecha, avanzar, golpear, avanzar, izquierda, avanzar, avanzar],
    },
    {
      nombre: "El desvío",
      texto: "La llave está en un desvío. Tómala y vuelve al camino.",
      pista: "Baja un paso, media vuelta, sube y gira a la derecha.",
      solucion: [avanzar, derecha, avanzar, mediaVuelta, avanzar, derecha, avanzar, avanzar, avanzar],
      objetos: { 2: "k", 4: "O" },
    },
  ],
  /* Cueva 3: bucles */
  [
    {
      nombre: "Olas iguales",
      texto: "Cada ola es igual: larga y luego sube.",
      pista: "Una ola: avanzar dos, izquierda, avanzar, derecha. Son tres, y falta un paso.",
      solucion: [repetir(3, avanzar, avanzar, izquierda, avanzar, derecha), avanzar],
    },
    {
      nombre: "Marea de enemigos",
      texto: "Hay filas completas de enemigos. Un Repetir puede golpear y avanzar.",
      pista: "Adentro: repetir 3 veces golpear y avanzar; derecha; dos pasos; izquierda.",
      solucion: [repetir(2, repetir(3, golpear, avanzar), derecha, repetir(2, avanzar), izquierda), avanzar],
    },
  ],
  /* Cueva 4: condiciones */
  [
    {
      nombre: "Paso del cangrejo",
      texto: "El camino solo dobla a la derecha, y hay enemigos en lugares distintos.",
      pista: "Primero: si hay enemigo, golpear. Después: si hay camino adelante, avanzar; si no, derecha.",
      solucion: [hastaLaBrasa(si("enemigo", golpear), siOSiNo("libre", [avanzar], [derecha]))],
      caminos: ["AeAAgADAeAA", "eAAADAgAAAeA"],
    },
    {
      nombre: "Siempre a la izquierda",
      texto: "Aquí las curvas van todas a la izquierda.",
      pista: "Si hay camino a la izquierda, gira. Después avanza.",
      solucion: [hastaLaBrasa(si("izq", izquierda), avanzar)],
      caminos: ["AAAIAAAIAA", "AIAAAAIAAA"],
    },
  ],
  /* Cueva 5: funciones */
  [
    {
      nombre: "Caracoles profundos",
      texto: "Cada caracol guarda una luciérnaga detrás de un enemigo. El truco es entrar y salir.",
      pista: "Truco: izquierda, golpear, dos pasos, media vuelta, dos pasos, izquierda.",
      solucion: [avanzar, usarTruco, avanzar, avanzar, usarTruco, avanzar],
      truco: [izquierda, golpear, avanzar, avanzar, mediaVuelta, avanzar, avanzar, izquierda],
    },
    {
      nombre: "Escalones con descanso",
      texto: "Los escalones son iguales, pero hay descansos entre ellos.",
      pista: "El truco es un escalón: avanzar, derecha, golpear, avanzar, izquierda.",
      solucion: [usarTruco, usarTruco, avanzar, avanzar, usarTruco, avanzar],
      truco: [avanzar, derecha, golpear, avanzar, izquierda],
    },
  ],
  /* Cueva 6: variables */
  [
    {
      nombre: "Conchas en fila",
      texto: "Los escalones crecen: 1, 2 y 3.",
      pista: "Empieza con pasos = 1 y súmale 1 al final de cada escalón.",
      solucion: [
        pasosIgualA(1),
        repetir(3, repetir("p", avanzar), derecha, repetir("p", avanzar), izquierda, cambiarPasos(1)),
        avanzar,
      ],
    },
    {
      nombre: "Caracola",
      texto: "Los lados miden 5, 4, 3 y 2.",
      pista: "Empieza con pasos = 5 y cámbialo en −1 en cada lado.",
      solucion: [pasosIgualA(5), repetir(4, repetir("p", avanzar), derecha, cambiarPasos(-1))],
    },
  ],
];

/* =====================  DESIERTO  ===================== */
EJERCICIOS.desierto = [
  /* Cueva 1: órdenes y dibujo */
  [
    {
      nombre: "Rosa de los vientos",
      texto: "Hay una mora en cada punta de la cruz. Croa siempre vuelve al centro.",
      pista: "Ir dos, media vuelta, volver dos y girar a la derecha. Son cuatro brazos iguales.",
      solucion: [repetir(4, repetir(2, avanzar), mediaVuelta, repetir(2, avanzar), derecha)],
    },
    {
      nombre: "Baja la duna",
      texto: "Baja la duna por escalones y regresa por el lado plano.",
      pista: "Tres escalones, media vuelta, tres pasos, derecha, tres pasos.",
      solucion: [
        repetir(3, avanzar, derecha, avanzar, izquierda),
        mediaVuelta,
        repetir(3, avanzar),
        derecha,
        repetir(3, avanzar),
      ],
    },
  ],
  /* Cueva 2: secuencias */
  [
    {
      nombre: "El mapa roto",
      texto: "La llave está arriba, y un enemigo cuida la puerta.",
      pista: "Sube por la llave, media vuelta, baja y gira a la izquierda.",
      solucion: [
        avanzar,
        avanzar,
        izquierda,
        avanzar,
        mediaVuelta,
        avanzar,
        izquierda,
        golpear,
        avanzar,
        avanzar,
        avanzar,
      ],
      objetos: { 3: "k", 6: "O" },
    },
    {
      nombre: "Herradura",
      texto: "El camino tiene forma de herradura, con dos enemigos.",
      pista: "Dos pasos por lado. Golpea antes de cada enemigo.",
      solucion: [avanzar, avanzar, derecha, golpear, avanzar, avanzar, derecha, avanzar, golpear, avanzar],
    },
  ],
  /* Cueva 3: bucles */
  [
    {
      nombre: "Ronda de guardia",
      texto: "Cada lado de la ronda es igual: paso, enemigo, paso, curva.",
      pista: "Repite 3 veces: avanzar, golpear, avanzar, derecha. Falta un paso.",
      solucion: [repetir(3, avanzar, golpear, avanzar, derecha), avanzar],
    },
    {
      nombre: "Las tres torres",
      texto: "Tres torres iguales, cada una con una luciérnaga arriba.",
      pista: "Dos pasos, subir dos, media vuelta, bajar dos, izquierda.",
      solucion: [
        repetir(
          3,
          repetir(2, avanzar),
          izquierda,
          repetir(2, avanzar),
          mediaVuelta,
          repetir(2, avanzar),
          izquierda,
        ),
        avanzar,
      ],
    },
  ],
  /* Cueva 4: condiciones */
  [
    {
      nombre: "Espejismo",
      texto: "Dobla a la derecha cada vez que se pueda, y cuidado con los enemigos.",
      pista: "Primero mira a la derecha y gira. Luego mira si hay enemigo. Al final avanza.",
      solucion: [hastaLaBrasa(si("der", derecha), si("enemigo", golpear), avanzar)],
      caminos: ["AeAADAAeADA", "AADeAAADAAA"],
    },
    {
      nombre: "Tormenta de arena",
      texto: "Ahora las curvas van a los dos lados.",
      pista: "Tres «Si» seguidos: derecha, izquierda y enemigo. Luego avanza.",
      solucion: [hastaLaBrasa(si("der", derecha), si("izq", izquierda), si("enemigo", golpear), avanzar)],
      caminos: ["AADAAIAeAIAA", "AIAeADAAADAA"],
    },
  ],
  /* Cueva 5: funciones */
  [
    {
      nombre: "Renglones",
      texto: "Cada renglón mide tres y termina girando a la derecha. Una vez necesitarás media vuelta.",
      pista: "Truco: tres pasos y derecha. Úsalo dos veces, media vuelta, y una vez más.",
      solucion: [usarTruco, usarTruco, mediaVuelta, usarTruco, avanzar, avanzar],
      truco: [repetir(3, avanzar), derecha],
    },
    {
      nombre: "El escriba atento",
      texto: "Tres tramos de cuatro casillas. El truco debe mirar antes de avanzar.",
      pista: "Truco: repetir 4 veces «si hay enemigo, golpear» y avanzar.",
      solucion: [usarTruco, derecha, usarTruco, derecha, usarTruco],
      truco: [repetir(4, si("enemigo", golpear), avanzar)],
      caminos: ["eAAgAeADAeAAgADgAeAeAA"],
    },
  ],
  /* Cueva 6: variables */
  [
    {
      nombre: "Torres que crecen",
      texto: "Las torres miden 1, 2 y 3. La variable recuerda la altura.",
      pista: "Sube «pasos», media vuelta, baja «pasos», izquierda y suma 1.",
      solucion: [
        pasosIgualA(1),
        repetir(
          3,
          avanzar,
          avanzar,
          izquierda,
          repetir("p", avanzar),
          mediaVuelta,
          repetir("p", avanzar),
          izquierda,
          cambiarPasos(1),
        ),
        avanzar,
      ],
    },
    {
      nombre: "Reloj de arena",
      texto: "La espiral crece de 1 a 5, con enemigos en el camino.",
      pista: "Dentro de repetir «pasos» veces, revisa si hay enemigo antes de avanzar.",
      solucion: [
        pasosIgualA(1),
        repetir(5, repetir("p", si("enemigo", golpear), avanzar), derecha, cambiarPasos(1)),
      ],
      caminos: ["ADAeADAAeADeAAAADAeAAgAA"],
    },
  ],
];

/* =====================  DULCES  ===================== */
EJERCICIOS.dulces = [
  /* Cueva 1: órdenes y dibujo */
  [
    {
      nombre: "Ocho de jarabe",
      texto: "Dos cuadrados que se tocan en la hoja, como un ocho.",
      pista: "Dibuja un cuadrado, da media vuelta y dibuja otro.",
      solucion: [repetir(2, repetir(4, repetir(2, avanzar), derecha), mediaVuelta)],
    },
    {
      nombre: "Galleta en cruz",
      texto: "Rodea una galleta con forma de cruz. Las cuatro partes son iguales.",
      pista: "Una parte: dos pasos, izquierda, dos pasos, derecha, dos pasos, derecha.",
      solucion: [
        repetir(
          4,
          repetir(2, avanzar),
          izquierda,
          repetir(2, avanzar),
          derecha,
          repetir(2, avanzar),
          derecha,
        ),
      ],
    },
  ],
  /* Cueva 2: secuencias */
  [
    {
      nombre: "La receta larga",
      texto: "Enemigo, llave, puerta y otro enemigo. Sigue la receta en orden.",
      pista: "Baja dos por la llave, vuelve a subir y gira a la derecha.",
      solucion: [
        avanzar,
        golpear,
        avanzar,
        derecha,
        avanzar,
        avanzar,
        mediaVuelta,
        avanzar,
        avanzar,
        derecha,
        avanzar,
        golpear,
        avanzar,
        avanzar,
      ],
      objetos: { 4: "k", 7: "O" },
    },
    {
      nombre: "Glaseado",
      texto: "El camino baja, cruza y vuelve a subir.",
      pista: "Después de cruzar, gira a la izquierda para subir.",
      solucion: [
        avanzar,
        derecha,
        golpear,
        avanzar,
        izquierda,
        avanzar,
        avanzar,
        izquierda,
        avanzar,
        golpear,
        avanzar,
        derecha,
        avanzar,
      ],
    },
  ],
  /* Cueva 3: bucles */
  [
    {
      nombre: "Almenas de chocolate",
      texto: "El borde sube y baja siempre igual.",
      pista: "Dos adelante, dos arriba, dos adelante, dos abajo. Se repite dos veces.",
      solucion: [
        repetir(
          2,
          repetir(2, avanzar),
          izquierda,
          repetir(2, avanzar),
          derecha,
          repetir(2, avanzar),
          derecha,
          repetir(2, avanzar),
          izquierda,
        ),
        avanzar,
      ],
    },
    {
      nombre: "Vuelta al molde",
      texto: "Un enemigo sí y uno no, alrededor del molde.",
      pista: "Adentro: repetir 2 veces avanzar, golpear, avanzar.",
      solucion: [repetir(3, repetir(2, avanzar, golpear, avanzar), derecha), avanzar],
    },
  ],
  /* Cueva 4: condiciones */
  [
    {
      nombre: "Caramelo torcido",
      texto: "Cuando no hay camino adelante, hay que decidir hacia dónde girar.",
      pista:
        "Un «Si / si no» dentro de otro: si hay camino adelante, avanzar; si no, mira si hay camino a la derecha.",
      solucion: [hastaLaBrasa(siOSiNo("libre", [avanzar], [siOSiNo("der", [derecha], [izquierda])]))],
      caminos: ["AAADAAAIAAIAAA", "AAIAADAAADAAAA"],
    },
    {
      nombre: "Caramelo picante",
      texto: "El mismo caramelo torcido, pero con enemigos.",
      pista: "Antes de decidir el camino, revisa si hay enemigo.",
      solucion: [
        hastaLaBrasa(
          si("enemigo", golpear),
          siOSiNo("libre", [avanzar], [siOSiNo("der", [derecha], [izquierda])]),
        ),
      ],
      caminos: ["AeAADeAAAIAeA", "eAIAAeADAAADgA"],
    },
  ],
  /* Cueva 5: funciones */
  [
    {
      nombre: "Bandejas dobles",
      texto: "En cada parada hay una luciérnaga arriba y otra abajo.",
      pista: "Truco: ir dos, media vuelta y volver dos. Si lo usas dos veces, recorre los dos lados.",
      solucion: [repetir(2, avanzar, avanzar, izquierda, usarTruco, usarTruco, derecha), avanzar],
      truco: [repetir(2, avanzar), mediaVuelta, repetir(2, avanzar)],
    },
    {
      nombre: "Capas de torta",
      texto: "Cada capa tiene dos enemigos y termina girando.",
      pista: "Truco: golpear, avanzar, golpear, avanzar, derecha. Tras dos trucos, media vuelta.",
      solucion: [repetir(2, usarTruco, usarTruco, mediaVuelta), avanzar],
      truco: [golpear, avanzar, golpear, avanzar, derecha],
    },
  ],
  /* Cueva 6: variables */
  [
    {
      nombre: "Escalera que se derrite",
      texto: "Los escalones miden 3, 2 y 1.",
      pista: "Empieza en 3 y resta 1 al final de cada escalón.",
      solucion: [
        pasosIgualA(3),
        repetir(3, repetir("p", avanzar), derecha, repetir("p", avanzar), izquierda, cambiarPasos(-1)),
        avanzar,
      ],
    },
    {
      nombre: "Velas de cumpleaños",
      texto: "Las velas miden 3, 2 y 1. Combina truco y variable.",
      pista: "El truco sube «pasos», baja «pasos» y resta 1.",
      solucion: [pasosIgualA(3), repetir(3, avanzar, avanzar, usarTruco), avanzar],
      truco: [
        izquierda,
        repetir("p", avanzar),
        mediaVuelta,
        repetir("p", avanzar),
        izquierda,
        cambiarPasos(-1),
      ],
    },
  ],
];

/* =====================  FUEGO  ===================== */
EJERCICIOS.fuego = [
  /* Cueva 1: órdenes y dibujo */
  [
    {
      nombre: "Molino",
      texto: "Cuatro cuadrados alrededor de la hoja, como las aspas de un molino.",
      pista: "Dibuja un cuadrado girando a la derecha y luego gira una vez a la izquierda.",
      solucion: [repetir(4, repetir(4, repetir(2, avanzar), derecha), izquierda)],
    },
    {
      nombre: "Diamante",
      texto: "Un diamante hecho de escalones.",
      pista: "Dos escalones y un giro a la derecha, cuatro veces.",
      solucion: [repetir(4, repetir(2, avanzar, derecha, avanzar, izquierda), derecha)],
    },
  ],
  /* Cueva 2: secuencias */
  [
    {
      nombre: "Llave al rojo vivo",
      texto: "Dos enemigos antes de la llave.",
      pista: "Sube dos, media vuelta, baja dos y gira a la izquierda.",
      solucion: [
        avanzar,
        golpear,
        avanzar,
        izquierda,
        golpear,
        avanzar,
        avanzar,
        mediaVuelta,
        avanzar,
        avanzar,
        izquierda,
        avanzar,
        avanzar,
      ],
      objetos: { 4: "k", 7: "O" },
    },
    {
      nombre: "Río de lava",
      texto: "El camino rodea la lava en zigzag.",
      pista: "Derecha, derecha, izquierda. Cada tramo mide dos.",
      solucion: [
        avanzar,
        avanzar,
        derecha,
        golpear,
        avanzar,
        avanzar,
        derecha,
        avanzar,
        golpear,
        avanzar,
        izquierda,
        avanzar,
        avanzar,
      ],
    },
  ],
  /* Cueva 3: bucles */
  [
    {
      nombre: "Yunque",
      texto: "Un enemigo en cada casilla del cuadrado.",
      pista: "Repite 3 lados de «3 veces golpear y avanzar». Al final faltan dos pasos.",
      solucion: [repetir(3, repetir(3, golpear, avanzar), derecha), repetir(2, avanzar)],
    },
    {
      nombre: "Cordillera",
      texto: "Dos montañas iguales: subes por escalones y bajas derecho.",
      pista: "Dos escalones hacia arriba, dos adelante, dos abajo.",
      solucion: [
        repetir(
          2,
          repetir(2, avanzar, izquierda, avanzar, derecha),
          repetir(2, avanzar),
          derecha,
          repetir(2, avanzar),
          izquierda,
        ),
        avanzar,
      ],
    },
  ],
  /* Cueva 4: condiciones */
  [
    {
      nombre: "La mano en la pared",
      texto: "Hay callejones sin salida. Imagina que tocas siempre la pared de la derecha.",
      pista:
        "Si hay camino a la derecha, gira y avanza. Si no, avanza si se puede; y si no se puede, gira a la izquierda.",
      solucion: [
        hastaLaBrasa(siOSiNo("der", [derecha, avanzar], [siOSiNo("libre", [avanzar], [izquierda])])),
      ],
      caminos: ["AAADAgADDAADAA", "ADAgADDAADAAIAAADA"],
    },
    {
      nombre: "Laberinto de chispas",
      texto: "El mismo laberinto, ahora con enemigos.",
      pista:
        "Primero: si hay camino a la derecha, girar. Después, si hay camino adelante: golpear si hace falta y avanzar.",
      solucion: [
        hastaLaBrasa(si("der", derecha), siOSiNo("libre", [si("enemigo", golpear), avanzar], [izquierda])),
      ],
      caminos: ["AeADAgADDAADeAA", "AADeAgADDAADAIAeA"],
    },
  ],
  /* Cueva 5: funciones */
  [
    {
      nombre: "Martillo listo",
      texto: "Tramos de 4, 3 y 2. El truco es un solo paso cuidadoso.",
      pista:
        "Truco: si hay enemigo, golpear; luego avanzar. El programa decide cuántos trucos van en cada tramo.",
      solucion: [repetir(4, usarTruco), derecha, repetir(3, usarTruco), derecha, repetir(2, usarTruco)],
      truco: [si("enemigo", golpear), avanzar],
      caminos: ["AeAAgADeAAeADgAeA"],
    },
    {
      nombre: "Estrella de la forja",
      texto: "Tres brazos con luciérnagas y uno con la brasa.",
      pista: "Truco: tres pasos, media vuelta, tres pasos, derecha.",
      solucion: [repetir(3, usarTruco), repetir(3, avanzar)],
      truco: [repetir(3, avanzar), mediaVuelta, repetir(3, avanzar), derecha],
    },
  ],
  /* Cueva 6: variables */
  [
    {
      nombre: "Mecha que crece",
      texto: "Escalones de 1, 2 y 3 hacia arriba, con enemigos.",
      pista: "Revisa si hay enemigo dentro del Repetir de «pasos».",
      solucion: [
        pasosIgualA(1),
        repetir(
          3,
          repetir("p", si("enemigo", golpear), avanzar),
          izquierda,
          repetir("p", avanzar),
          derecha,
          cambiarPasos(1),
        ),
        avanzar,
      ],
      caminos: ["AIADeAAIAADAeAAIAAADA"],
    },
    {
      nombre: "Mecha que se acaba",
      texto: "Una espiral de 6 a 1.",
      pista: "pasos = 6, seis lados, y −1 en cada lado.",
      solucion: [
        pasosIgualA(6),
        repetir(6, repetir("p", si("enemigo", golpear), avanzar), derecha, cambiarPasos(-1)),
      ],
      caminos: ["AAeAAAADAAAeAADeAAAgADAAeADgAADA"],
    },
  ],
];

/* =====================  NUBES  ===================== */
EJERCICIOS.nubes = [
  /* Cueva 1: órdenes y dibujo */
  [
    {
      nombre: "Copo de nieve",
      texto: "Cuatro brazos con forma de T. Vuelve siempre a la hoja.",
      pista: "Dos pasos, recorre la barra de lado a lado, vuelve al centro y gira.",
      solucion: [
        repetir(
          4,
          avanzar,
          avanzar,
          izquierda,
          avanzar,
          mediaVuelta,
          avanzar,
          avanzar,
          mediaVuelta,
          avanzar,
          izquierda,
          avanzar,
          avanzar,
          derecha,
        ),
      ],
    },
    {
      nombre: "Castillo en el aire",
      texto: "Una muralla con dos salientes en cada lado.",
      pista: "Una saliente: avanzar, izquierda, avanzar, derecha, avanzar, derecha, avanzar, izquierda.",
      solucion: [
        repetir(
          4,
          repetir(2, avanzar, izquierda, avanzar, derecha, avanzar, derecha, avanzar, izquierda),
          derecha,
        ),
      ],
    },
  ],
  /* Cueva 2: secuencias */
  [
    {
      nombre: "Corriente de aire",
      texto: "Enemigo, llave, puerta y otro enemigo.",
      pista: "Sube por la llave, baja y gira a la izquierda. Después de la puerta, baja.",
      solucion: [
        avanzar,
        izquierda,
        golpear,
        avanzar,
        avanzar,
        mediaVuelta,
        avanzar,
        avanzar,
        izquierda,
        avanzar,
        avanzar,
        derecha,
        golpear,
        avanzar,
        avanzar,
      ],
      objetos: { 3: "k", 6: "O" },
    },
    {
      nombre: "Montaña rusa",
      texto: "Baja, cruza, sube y sale.",
      pista: "Cada tramo mide dos. Hay un enemigo al cruzar y otro al subir.",
      solucion: [
        avanzar,
        derecha,
        avanzar,
        avanzar,
        izquierda,
        golpear,
        avanzar,
        avanzar,
        izquierda,
        avanzar,
        golpear,
        avanzar,
        derecha,
        avanzar,
        avanzar,
      ],
    },
  ],
  /* Cueva 3: bucles */
  [
    {
      nombre: "Trueno doble",
      texto: "Dos ganchos iguales, unidos por una media vuelta.",
      pista: "Un gancho son 3 tramos de 2 casillas. Al terminar, media vuelta.",
      solucion: [repetir(2, repetir(3, repetir(2, golpear, avanzar), derecha), mediaVuelta)],
    },
    {
      nombre: "Pararrayos",
      texto: "Sube por la luciérnaga y baja un paso más de lo que subiste.",
      pista: "Dos adelante, dos arriba, media vuelta, tres abajo, izquierda.",
      solucion: [
        repetir(
          3,
          repetir(2, avanzar),
          izquierda,
          repetir(2, avanzar),
          mediaVuelta,
          repetir(3, avanzar),
          izquierda,
        ),
        avanzar,
      ],
    },
  ],
  /* Cueva 4: condiciones */
  [
    {
      nombre: "La otra pared",
      texto: "Callejones sin salida otra vez, pero ahora conviene la pared de la izquierda.",
      pista: "Es como la mano en la pared, cambiando derecha por izquierda.",
      solucion: [
        hastaLaBrasa(si("izq", izquierda), siOSiNo("libre", [si("enemigo", golpear), avanzar], [derecha])),
      ],
      caminos: ["AAIAgADDAAIAeADeAAIA", "AIAAIAgADDAAAeADA"],
    },
    {
      nombre: "Tres nieblas",
      texto: "Un programa para tres caminos distintos. Puedes usar un truco.",
      pista:
        "Truco: golpear si hay enemigo y avanzar. Programa: si hay camino, truco; si no, decide el giro.",
      solucion: [hastaLaBrasa(siOSiNo("libre", [usarTruco], [siOSiNo("izq", [izquierda], [derecha])]))],
      truco: [si("enemigo", golpear), avanzar],
      caminos: ["AeAIAAeADAA", "eAADAeAAIAgA", "AAAIeAADAeADAA"],
    },
  ],
  /* Cueva 5: funciones */
  [
    {
      nombre: "Arco con puntas",
      texto: "Las puntas siguen en la curva. El mismo truco sirve para los dos lados.",
      pista: "Truco: dos pasos, entrar dos, salir dos. Programa: dos trucos y un giro, dos veces.",
      solucion: [repetir(2, usarTruco, usarTruco, derecha), avanzar],
      truco: [
        repetir(2, avanzar),
        izquierda,
        repetir(2, avanzar),
        mediaVuelta,
        repetir(2, avanzar),
        izquierda,
      ],
    },
    {
      nombre: "El truco que se llama solo",
      texto: "Cada tramo mide distinto. Un truco puede usarse a sí mismo para seguir hasta la pared.",
      pista: "Truco: si hay camino adelante, golpear si hace falta, avanzar y otra vez «Truco».",
      solucion: [usarTruco, derecha, usarTruco, derecha, usarTruco],
      truco: [si("libre", si("enemigo", golpear), avanzar, usarTruco)],
      caminos: ["AAeADAeADAA", "eAAAADgAeAADeAAA"],
    },
  ],
  /* Cueva 6: variables */
  [
    {
      nombre: "Remolino",
      texto: "Una espiral de 2 a 6. Junta truco, variable y condición.",
      pista: "Truco: repetir «pasos» veces el paso cuidadoso, y derecha. Programa: pasos = 2 y cinco lados.",
      solucion: [pasosIgualA(2), repetir(5, usarTruco, cambiarPasos(1))],
      truco: [repetir("p", si("enemigo", golpear), avanzar), derecha],
      caminos: ["AeADAAeADeAAAgADAAeAAADAgAAAeAA"],
    },
    {
      nombre: "La última luz",
      texto: "Puntas arriba y abajo que miden 1, 2 y 3. Es la sala más difícil del mundo.",
      pista: "Truco: izquierda; dos veces «ir pasos, media vuelta, volver pasos»; derecha.",
      solucion: [pasosIgualA(1), repetir(3, repetir(2, avanzar), usarTruco, cambiarPasos(1)), avanzar],
      truco: [izquierda, repetir(2, repetir("p", avanzar), mediaVuelta, repetir("p", avanzar)), derecha],
    },
  ],
];
