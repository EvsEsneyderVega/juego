/* ==========================================================================
   LAS PREGUNTAS DEL PUENTE

   Cada vez se escogen 3 al azar del nivel de la cueva. Una pregunta se escribe así:

     { pregunta: "¿...?", opciones: ["la correcta", "otra", "otra"], pista: "..." }

   LA CORRECTA SIEMPRE VA DE PRIMERA: el juego las mezcla al mostrarlas.
   Las que empiezan con () => { ... } usan números al azar y cambian cada vez.
   ========================================================================== */

/* Número al azar entre a y b, incluidos los dos. */
const alAzar = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

/* Arma tres opciones distintas a partir de la respuesta correcta y otras dos. */
const numeros = (correcta, ...otras) => {
  const r = [correcta];
  for (const v of [...otras, correcta + 1, correcta + 2, correcta + 3])
    if (r.length < 3 && v >= 0 && !r.includes(v)) r.push(v);
  return r.map(String);
};
const PREGUNTAS = {
  /* ---------- secuencias ---------- */
  secuencias: [
    {
      pregunta: "Para ponerte los zapatos, ¿qué va primero?",
      opciones: ["Las medias", "Amarrar los cordones", "Salir a caminar"],
      pista: "Piensa qué queda debajo de qué.",
    },
    {
      pregunta: "Miras al norte y giras a la derecha. ¿Hacia dónde miras ahora?",
      opciones: ["Al este", "Al oeste", "Al sur"],
      pista: "En un mapa, el norte está arriba. ¿Qué queda a la derecha?",
    },
    {
      pregunta: "Mi receta dice: batir, hornear, servir. ¿Qué pasa si sirvo antes de hornear?",
      opciones: ["Sirvo la mezcla cruda", "Queda igual de rica", "Se hornea en el plato"],
      pista: "El orden cambia el resultado.",
    },
    () => {
      const a = alAzar(5, 9),
        b = alAzar(1, 4);
      return {
        pregunta: `Subo ${a} escalones y después bajo ${b}. ¿En qué escalón quedo?`,
        opciones: numeros(a - b, a + b, a),
        pista: "Primero sube y después resta lo que bajas.",
      };
    },
    () => {
      const a = alAzar(4, 8),
        b = alAzar(1, 3);
      return {
        pregunta: `Camino ${a} pasos al este y luego ${b} al oeste. ¿A cuántos pasos quedo de donde empecé?`,
        opciones: numeros(a - b, a + b, b),
        pista: "El oeste es el camino de regreso.",
      };
    },
    {
      pregunta: "Para tomar jugo: exprimir, servir, beber. ¿Qué hago justo antes de beber?",
      opciones: ["Servir", "Exprimir", "Lavar el vaso"],
      pista: "Mira el paso que está al lado de beber.",
    },
    {
      pregunta: "Miro al sur y doy media vuelta. ¿Hacia dónde miro?",
      opciones: ["Al norte", "Al sur", "Al este"],
      pista: "Media vuelta es mirar hacia el lado contrario.",
    },
  ],
  /* ---------- bucles ---------- */
  bucles: [
    {
      pregunta: "Aplaudo 3 veces, y todo eso lo hago 2 veces. ¿Cuántos aplausos son?",
      opciones: ["6", "5", "3"],
      pista: "Son dos grupos de tres.",
    },
    {
      pregunta: "Rojo, azul, rojo, azul, rojo… ¿Qué color sigue?",
      opciones: ["Azul", "Rojo", "Verde"],
      pista: "Busca qué se repite.",
    },
    {
      pregunta: "Una escalera tiene 10 escalones iguales. ¿Cómo la explico con menos palabras?",
      opciones: ["«Sube un escalón, 10 veces»", "«Sube, sube, sube, sube…»", "«Sube el primero»"],
      pista: "Di una vez lo que se repite y cuántas veces.",
    },
    () => {
      const a = alAzar(2, 5),
        b = alAzar(3, 6);
      return {
        pregunta: `En cada vuelta recojo ${a} conchas. Doy ${b} vueltas. ¿Cuántas tengo?`,
        opciones: numeros(a * b, a + b, a * b - a),
        pista: "Son grupos iguales: uno por cada vuelta.",
      };
    },
    () => {
      const a = alAzar(2, 4),
        b = alAzar(3, 5);
      return {
        pregunta: `Hago ${a} nudos, ${b} veces. Al final se suelta 1. ¿Cuántos quedan?`,
        opciones: numeros(a * b - 1, a * b, a + b - 1),
        pista: "Primero cuenta todos y después quita uno.",
      };
    },
    () => {
      const k = alAzar(2, 5);
      return {
        pregunta: `${k}, ${2 * k}, ${3 * k}, ${4 * k}… ¿Qué número sigue?`,
        opciones: numeros(5 * k, 4 * k + 1, 6 * k),
        pista: "Mira cuánto crece cada vez.",
      };
    },
    {
      pregunta: "Sol, luna, luna, sol, luna, luna, sol… ¿Qué sigue?",
      opciones: ["Luna", "Sol", "Estrella"],
      pista: "El grupo que se repite es: sol, luna, luna.",
    },
  ],
  /* ---------- condiciones ---------- */
  condiciones: [
    {
      pregunta: "Solo llevo paraguas si llueve. Hoy no llueve. ¿Qué hago con él?",
      opciones: ["Lo dejo en casa", "Lo llevo abierto", "Lo llevo cerrado"],
      pista: "Mira la condición: «si llueve».",
    },
    {
      pregunta: "Si la fruta está madura, la como. Si no, la guardo. Esta no está madura. ¿Qué hago?",
      opciones: ["La guardo", "La como", "La como y la guardo"],
      pista: "Cuando la respuesta es no, mira lo que sigue después de «si no».",
    },
    {
      pregunta: "Cruzo solo si la luz está verde y no viene nadie. Está verde, pero viene una bici. ¿Cruzo?",
      opciones: ["No", "Sí", "Sí, pero rápido"],
      pista: "Se tienen que cumplir las dos cosas.",
    },
    () => {
      const n = alAzar(4, 16);
      return {
        pregunta: `Si el número es mayor que 10, digo «mucho». Si no, digo «poco». Sale el ${n}. ¿Qué digo?`,
        opciones: n > 10 ? ["Mucho", "Poco", "Nada"] : ["Poco", "Mucho", "Nada"],
        pista: "Compara el número con 10.",
      };
    },
    {
      pregunta: "Entro si tengo llave o si me invitan. No tengo llave, pero me invitaron. ¿Entro?",
      opciones: ["Sí", "No", "Solo si tengo las dos"],
      pista: "Con «o» basta una de las dos cosas.",
    },
    () => {
      const a = alAzar(5, 9) * 10;
      return {
        pregunta: `El premio es para quien tenga más de ${a} puntos. Tengo ${a}. ¿Gano?`,
        opciones: ["No", "Sí", "Gano la mitad"],
        pista: "«Más de» no incluye ese número.",
      };
    },
    {
      pregunta: "Salgo si tengo abrigo y tengo farol. Tengo farol, pero no abrigo. ¿Salgo?",
      opciones: ["No", "Sí", "Salgo con medio farol"],
      pista: "Con «y» se necesitan las dos cosas.",
    },
  ],
  /* ---------- funciones ---------- */
  funciones: [
    {
      pregunta:
        "Si digo «limonada», mi ayudante exprime, endulza y revuelve. Lo digo 2 veces. ¿Cuántas veces exprime?",
      opciones: ["2", "1", "6"],
      pista: "Cada vez que lo digo, hace todos los pasos una vez.",
    },
    {
      pregunta: "A mi baile le puse nombre: «el trompo». ¿Para qué me sirve el nombre?",
      opciones: ["Para pedirlo sin explicar cada paso", "Para bailar más rápido", "Para que nadie lo baile"],
      pista: "Piensa qué tendrías que decir si no tuviera nombre.",
    },
    {
      pregunta: "Cambio un paso de «el trompo». ¿Qué pasa la próxima vez que lo pida?",
      opciones: ["Sale con el paso nuevo", "Sale como antes", "No sale nada"],
      pista: "El nombre siempre usa los pasos que tiene guardados.",
    },
    () => {
      const a = alAzar(2, 5),
        b = alAzar(2, 5);
      return {
        pregunta: `Mi truco «saltito» avanza ${a} casillas. Lo uso ${b} veces. ¿Cuántas avanzo?`,
        opciones: numeros(a * b, a + b, a),
        pista: "Cada vez que lo usas, hace todos sus pasos.",
      };
    },
    () => {
      const b = alAzar(2, 5);
      return {
        pregunta: `«Desayuno» es pan, jugo y fruta. Pido ${b} desayunos. ¿Cuántas cosas llegan?`,
        opciones: numeros(3 * b, b, 3 + b),
        pista: "Cada desayuno trae tres cosas.",
      };
    },
    () => {
      const a = alAzar(2, 6);
      return {
        pregunta: `El truco «grande» usa dos veces el truco «chico». «Chico» da ${a} saltos. ¿Cuántos da «grande»?`,
        opciones: numeros(2 * a, a, a + 2),
        pista: "Reemplaza «chico» por sus saltos.",
      };
    },
  ],
  /* ---------- variables ---------- */
  variables: [
    {
      pregunta: "En mi bolsa hay 3 mangos. Como 1 y me regalan 2. ¿Cuántos hay?",
      opciones: ["4", "3", "6"],
      pista: "Primero quita uno y después suma dos.",
    },
    {
      pregunta: "Una caja llamada «puntos» guarda un 5. Saco el 5 y pongo un 8. ¿Qué guarda ahora?",
      opciones: ["8", "5", "13"],
      pista: "En la caja cabe un solo número.",
    },
    {
      pregunta: "El primer día guardo 1 piedra, el segundo 2, el tercero 3… ¿Cuántas guardo el quinto día?",
      opciones: ["5", "4", "6"],
      pista: "Cada día es una más que el anterior.",
    },
    () => {
      const a = alAzar(3, 8),
        b = alAzar(2, 5),
        c = alAzar(1, 3);
      return {
        pregunta: `«puntos» vale ${a}. Le sumo ${b} y después le quito ${c}. ¿Cuánto vale?`,
        opciones: numeros(a + b - c, a + b, a + b + c),
        pista: "Haz un cambio a la vez.",
      };
    },
    () => {
      const a = alAzar(1, 5),
        b = alAzar(2, 4);
      return {
        pregunta: `La caja «conchas» empieza con ${a}. Tres veces seguidas le agrego ${b} más. ¿Cuántas conchas guarda al final?`,
        opciones: numeros(a + 3 * b, a + b, 3 * b),
        pista: `Empieza en ${a} y suma ${b}, una vez por cada cambio.`,
      };
    },
    () => {
      const a = alAzar(2, 6),
        b = alAzar(7, 9);
      return {
        pregunta: `La caja azul guarda ${a}. Copio ese número en la caja roja. Luego cambio la azul por ${b}. ¿Qué guarda la roja?`,
        opciones: numeros(a, b, a + b),
        pista: "La copia no cambia cuando cambia la original.",
      };
    },
  ],
};
