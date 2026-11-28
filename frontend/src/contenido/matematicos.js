// Matemáticos y matemáticas de la historia: cada vez que el alumno termina un nivel (sus 3 ejercicios) de un mundo
// temático, conoce a uno y gana su sticker de Mix con el atuendo de esa persona.
// El nivel N de cualquier mundo trae siempre al mismo personaje (nivel 1 = Pitágoras…), y cada mundo cuenta un dato
// distinto: el Mundo 1 el dato 1, el Mundo 2 el dato 2… (5 datos por persona, uno por mundo temático).
// El sticker se gana la primera vez que se termina ese nivel en cualquier mundo. Texto propio, para niñas y niños.
import { temaDe } from '../componentes/Temas.jsx';

export const MATEMATICOS = [
  {
    id: 'mate-pitagoras', nombre: 'Pitágoras', cuando: 'Grecia, hace unos 2,500 años',
    datos: [
      'Pitágoras tenía una escuela donde se estudiaban los números y la música juntos.',
      'Su escuela pensaba que todo en el universo se podía explicar con números.',
      'Descubrieron que las notas que suenan bonito juntas tienen proporciones sencillas, como 2 a 1.',
      'Le llamaban números triangulares a 1, 3, 6, 10…, porque con esas piedritas se arma un triángulo.',
      'El teorema de Pitágoras habla de los lados de los triángulos rectángulos. ¡Los babilonios ya lo usaban antes que él!',
    ],
  },
  {
    id: 'mate-arquimedes', nombre: 'Arquímedes', cuando: 'Siracusa (Sicilia), hace unos 2,200 años',
    datos: [
      'Cuenta la leyenda que Arquímedes gritó «¡Eureka!» («¡Lo encontré!») cuando vio que el agua de su tina subía al meterse.',
      'Explicó cómo funciona la palanca. Se le atribuye la frase: «Denme un punto de apoyo y moveré el mundo».',
      'Inventó un tornillo gigante para subir agua de un río. ¡Todavía se usa en algunos lugares!',
      'Usando polígonos de 96 lados, calculó que el número pi vale un poquito más de 3.14.',
      'Descubrió que una esfera ocupa 2/3 del cilindro que la envuelve, y pidió que lo dibujaran en su tumba.',
    ],
  },
  {
    id: 'mate-hipatia', nombre: 'Hipatia', cuando: 'Alejandría (Egipto), hace unos 1,600 años',
    datos: [
      'Hipatia es una de las primeras matemáticas cuyo nombre conocemos.',
      'Era maestra: mucha gente iba a escuchar sus clases de matemáticas y de astronomía.',
      'Su papá, Teón, también era matemático, y ella le ayudaba a revisar y explicar libros.',
      'Escribió explicaciones de libros difíciles, como uno sobre las formas que salen al cortar un cono.',
      'Se cuenta que enseñaba a usar el astrolabio, un aparato para ubicar las estrellas.',
    ],
  },
  {
    id: 'mate-aljuarismi', nombre: 'Al-Juarismi', cuando: 'Bagdad, hace unos 1,200 años',
    datos: [
      'Al-Juarismi trabajaba en la Casa de la Sabiduría de Bagdad, un lugar lleno de libros y sabios.',
      'La palabra «algoritmo» viene de su nombre. ¡Los pasos de una suma son un algoritmo!',
      'La palabra «álgebra» viene del título de uno de sus libros: «al-jabr».',
      'Su libro sobre los números de la India ayudó a que se usaran las cifras del 0 al 9 que usamos hoy.',
      'En su libro de álgebra resolvía problemas de todos los días, como repartir terrenos y herencias.',
    ],
  },
  {
    id: 'mate-fibonacci', nombre: 'Fibonacci', cuando: 'Pisa (Italia), hace unos 800 años',
    datos: [
      'Fibonacci se llamaba Leonardo de Pisa, y de niño viajó al norte de África con su papá.',
      'Allá aprendió las cifras del 0 al 9 y después las enseñó en Europa, donde se usaban los números romanos.',
      'En el año 1202 escribió el «Libro del ábaco», para enseñar a hacer cuentas con esas cifras.',
      'Es famoso por la sucesión 1, 1, 2, 3, 5, 8, 13…: cada número es la suma de los dos anteriores.',
      'Esa sucesión aparece en la naturaleza: en las espirales de los girasoles y de las piñas.',
    ],
  },
  {
    id: 'mate-gauss', nombre: 'Carl Friedrich Gauss', cuando: 'Alemania, hace unos 230 años',
    datos: [
      'De niño, Gauss sumó del 1 al 100 en un ratito: juntó el 1 con el 100, el 2 con el 99… ¡y todas las parejas sumaban lo mismo!',
      'Le dicen «el príncipe de las matemáticas».',
      'A los 19 años descubrió cómo dibujar un polígono de 17 lados solo con regla y compás.',
      'Con sus cálculos ayudó a encontrar otra vez a Ceres, un planeta enano que se había perdido de vista.',
      'Su cara apareció en los billetes de 10 marcos de Alemania.',
    ],
  },
  {
    id: 'mate-lovelace', nombre: 'Ada Lovelace', cuando: 'Inglaterra, hace unos 200 años',
    datos: [
      'Ada Lovelace escribió el primer programa de computadora… ¡antes de que existieran las computadoras!',
      'Su programa era para una máquina de su amigo Charles Babbage, que nunca se terminó de construir.',
      'Imaginó que esas máquinas podrían hacer más que cuentas, como componer música.',
      'Su papá era el poeta Lord Byron, y su mamá le enseñó matemáticas desde chiquita.',
      'Hay un lenguaje de programación que se llama «Ada» en su honor.',
    ],
  },
  {
    id: 'mate-noether', nombre: 'Emmy Noether', cuando: 'Alemania, hace unos 100 años',
    datos: [
      'Cuando Emmy Noether era joven, a las mujeres casi no las dejaban estudiar en la universidad, y ella lo logró.',
      'Al principio daba clases sin cobrar, y sus cursos se anunciaban con el nombre de otro profesor.',
      'Su teorema une la simetría (cuando algo se ve igual al girarlo o moverlo) con las leyes de la física.',
      'Ayudó a crear el álgebra moderna, que estudia cómo se comportan las operaciones.',
      'Albert Einstein la elogió como una genia de las matemáticas.',
    ],
  },
  {
    id: 'mate-ramanujan', nombre: 'Srinivasa Ramanujan', cuando: 'India, hace unos 110 años',
    datos: [
      'Ramanujan aprendió casi todo por su cuenta, con un libro lleno de fórmulas.',
      'Mandó cartas con sus fórmulas a un matemático de Inglaterra, G. H. Hardy, que lo invitó a trabajar con él.',
      'El 1729 es famoso por él: es el número más chico que se puede escribir como suma de dos cubos de dos formas distintas.',
      'Llenó cuadernos con unos 3,900 resultados. ¡Hoy todavía se siguen estudiando!',
      'En la India, su cumpleaños, el 22 de diciembre, es el Día Nacional de las Matemáticas.',
    ],
  },
  {
    id: 'mate-johnson', nombre: 'Katherine Johnson', cuando: 'Estados Unidos, hace unos 60 años',
    datos: [
      'Katherine Johnson trabajaba en la NASA calculando a mano las rutas de los cohetes.',
      'Calculó la ruta del primer viaje de un astronauta de su país al espacio, en 1961.',
      'El astronauta John Glenn pidió que ella revisara las cuentas de la computadora antes de despegar.',
      'Hizo cálculos para el viaje del Apolo 11, el de la primera vez que alguien pisó la Luna.',
      'Vivió 101 años, y la película «Talentos ocultos» cuenta su historia.',
    ],
  },
  {
    id: 'mate-salicrup', nombre: 'Graciela Salicrup', cuando: 'México, hace unos 50 años',
    datos: [
      'Graciela Salicrup fue una de las primeras mujeres en México en dedicarse a investigar matemáticas.',
      'Primero estudió arquitectura en la UNAM y después se cambió a las matemáticas.',
      'Investigaba topología: la parte de las matemáticas que estudia las figuras que se estiran sin romperse.',
      'Para la topología, una taza con asa y una dona son la misma figura: las dos tienen un solo hoyo.',
      'Trabajó en el Instituto de Matemáticas de la UNAM y animó a más mujeres a estudiar matemáticas.',
    ],
  },
  {
    id: 'mate-mirzakhani', nombre: 'Maryam Mirzakhani', cuando: 'Irán, hace unos 10 años',
    datos: [
      'De niña, Maryam Mirzakhani quería ser escritora. Después descubrió que las matemáticas también son creativas.',
      'Ganó dos medallas de oro en la Olimpiada Internacional de Matemáticas.',
      'En 2014 fue la primera mujer en ganar la Medalla Fields, uno de los premios más importantes de las matemáticas.',
      'Estudiaba superficies curvas, como la de una dona o un pretzel, y los caminos que se pueden trazar sobre ellas.',
      'Le gustaba pensar dibujando en hojas de papel muy grandes extendidas en el piso.',
    ],
  },
];

/** Los mundos temáticos (los de 12 niveles), en orden: su posición elige qué dato toca. */
const tematicos = (mundos) => mundos.filter((m) => temaDe(m) && m.retos?.length);

/** El personaje y el dato curioso de un nivel de un mundo temático. */
export function matematicoDe(mundo, nivel, mundos) {
  const m = MATEMATICOS[(nivel - 1) % MATEMATICOS.length];
  const i = Math.max(0, tematicos(mundos).findIndex((x) => x.id === mundo.id));
  return { ...m, dato: m.datos[i % m.datos.length] };
}

/** ¿Ese nivel ya está terminado (sus 3 ejercicios resueltos)? */
const nivelHecho = (estado, mundo, nivel) => {
  const del = mundo.retos.filter((r) => r.nivel === nivel);
  return del.length > 0 && del.every((r) => estado.completados[r.id]);
};

/** Para cada personaje: si ya se ganó su sticker y qué datos ya se conocen (en qué mundos terminó ese nivel). */
export function albumMatematicos(estado, mundos) {
  const lista = tematicos(mundos);
  return MATEMATICOS.map((m, k) => {
    const nivel = k + 1;
    const datos = lista.map((mundo, i) => (nivelHecho(estado, mundo, nivel) ? m.datos[i % m.datos.length] : null)).filter(Boolean);
    return { ...m, nivel, tiene: datos.length > 0, conocidos: datos };
  });
}

/** ¿Es la primera vez que se termina este nivel en algún mundo? (para decir «¡Sticker nuevo!»). */
export function esStickerNuevo(estado, mundo, nivel, mundos) {
  return !tematicos(mundos).some((otro) => otro.id !== mundo.id && nivelHecho(estado, otro, nivel));
}
