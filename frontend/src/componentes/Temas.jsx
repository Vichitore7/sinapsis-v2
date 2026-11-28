// Mundos temáticos (12 niveles de 3 ejercicios + examen general). Cada tema dice cómo se ve su mundo:
// el nodo de cada nivel en el mapa, los 3 premios por nivel, los dibujos de los ejercicios, la decoración y las palabras.
// Mapa.jsx, Reto.jsx y ExamenMundo.jsx usan esto, así un mundo nuevo solo agrega su tema aquí.
import { COLORES_NIVEL, ChinampaIsla, Lirio, PecesNivel, TrajineraNivel, VisualCanal } from './Canal.jsx';
import { CacomixtlesNivel, Monumento, PapelPicado, TRANSPORTES, TransporteNivel, VisualCDMX } from './CDMX.jsx';
import { BanderinesFES, CampusDeco, LUGARES, LugarNivel, TituloFES, TlacuachesNivel, VisualFES, lugarDe } from './FES.jsx';
import { CoposNieve, NevadoDeco, PARADAS, ParadaNivel, TeporingosNivel, TituloNevado, VisualNevado, paradaDe } from './Nevado.jsx';
import { PARADAS as PARADAS_TUZOBUS, ParadaTuzobus, TituloTolantongo, TolantongoDeco, TuzasNivel, VaporTermal, VisualTolantongo, paradaDe as paradaTuzobusDe } from './Tolantongo.jsx';

// Decoración del canal: chinampas y lirios esparcidos por las orillas (top en % del alto del mapa).
const DECO_CANAL = [
  { tipo: 'isla', lado: 'izq', top: '1%', variante: 0 }, { tipo: 'lirio', lado: 'der', top: '6%' },
  { tipo: 'isla', lado: 'der', top: '12%', variante: 1 }, { tipo: 'lirio', lado: 'izq', top: '19%' },
  { tipo: 'isla', lado: 'izq', top: '24%', variante: 2 }, { tipo: 'isla', lado: 'der', top: '35%', variante: 0 },
  { tipo: 'lirio', lado: 'izq', top: '42%' }, { tipo: 'isla', lado: 'izq', top: '48%', variante: 1 },
  { tipo: 'lirio', lado: 'der', top: '55%' }, { tipo: 'isla', lado: 'der', top: '60%', variante: 2 },
  { tipo: 'isla', lado: 'izq', top: '72%', variante: 0 }, { tipo: 'lirio', lado: 'der', top: '78%' },
  { tipo: 'isla', lado: 'der', top: '84%', variante: 1 }, { tipo: 'isla', lado: 'izq', top: '93%', variante: 2 },
];

// Decoración del Centro: lugares representativos y jacarandas en las orillas, y en los huecos del pasto
// cosas de la vida en la calle (puestos, taxi, farol, organillero…) y papel picado cruzando la avenida.
const DECO_CDMX = [
  // Lugares representativos y jacarandas (orillas)
  { tipo: 'monumento', lado: 'izq', top: '1%', cual: 'angel' }, { tipo: 'monumento', lado: 'der', top: '7%', cual: 'palacio' },
  { tipo: 'arbol', lado: 'izq', top: '16%', cual: 'jacaranda' }, { tipo: 'monumento', lado: 'der', top: '22%', cual: 'bellas' },
  { tipo: 'monumento', lado: 'izq', top: '30%', cual: 'castillo' }, { tipo: 'arbol', lado: 'der', top: '38%', cual: 'jacaranda' },
  { tipo: 'monumento', lado: 'izq', top: '45%', cual: 'kiosco' }, { tipo: 'monumento', lado: 'der', top: '52%', cual: 'revolucion' },
  { tipo: 'arbol', lado: 'izq', top: '60%', cual: 'jacaranda' }, { tipo: 'monumento', lado: 'der', top: '67%', cual: 'torre' },
  { tipo: 'monumento', lado: 'izq', top: '75%', cual: 'palacio' }, { tipo: 'arbol', lado: 'der', top: '83%', cual: 'jacaranda' },
  { tipo: 'monumento', lado: 'izq', top: '90%', cual: 'bellas' },
  // La vida en la calle (en los huecos, un poco más adentro)
  { tipo: 'cosa', lado: 'izq', top: '9%', x: '3%', cual: 'tacos' }, { tipo: 'cosa', lado: 'der', top: '14%', x: '4%', cual: 'farol' },
  { tipo: 'cosa', lado: 'izq', top: '24%', x: '5%', cual: 'metro' }, { tipo: 'cosa', lado: 'der', top: '30%', x: '3%', cual: 'alebrije' },
  { tipo: 'cosa', lado: 'izq', top: '38%', x: '3%', cual: 'globero' }, { tipo: 'cosa', lado: 'der', top: '45%', x: '4%', cual: 'banca' },
  { tipo: 'cosa', lado: 'izq', top: '53%', x: '4%', cual: 'taxi' }, { tipo: 'cosa', lado: 'der', top: '60%', x: '3%', cual: 'organillero' },
  { tipo: 'cosa', lado: 'izq', top: '68%', x: '3%', cual: 'elotes' }, { tipo: 'cosa', lado: 'der', top: '75%', x: '4%', cual: 'tacos' },
  { tipo: 'cosa', lado: 'izq', top: '83%', x: '5%', cual: 'xolo' }, { tipo: 'cosa', lado: 'der', top: '91%', x: '3%', cual: 'taxi' },
  { tipo: 'cosa', lado: 'izq', top: '97%', x: '6%', cual: 'farol' },
  // Segunda vuelta para que no se vea vacío
  { tipo: 'cosa', lado: 'izq', top: '13%', x: '1%', cual: 'farol' }, { tipo: 'cosa', lado: 'der', top: '18%', x: '2%', cual: 'xolo' },
  { tipo: 'cosa', lado: 'izq', top: '27.5%', x: '2%', cual: 'elotes' }, { tipo: 'cosa', lado: 'der', top: '34%', x: '2%', cual: 'metro' },
  { tipo: 'cosa', lado: 'izq', top: '42%', x: '1%', cual: 'banca' }, { tipo: 'cosa', lado: 'izq', top: '57%', x: '2%', cual: 'alebrije' },
  { tipo: 'cosa', lado: 'der', top: '64%', x: '2%', cual: 'globero' }, { tipo: 'cosa', lado: 'izq', top: '72%', x: '1%', cual: 'organillero' },
  { tipo: 'cosa', lado: 'der', top: '79%', x: '2%', cual: 'farol' }, { tipo: 'cosa', lado: 'izq', top: '87%', x: '2%', cual: 'metro' },
  { tipo: 'cosa', lado: 'der', top: '96.5%', x: '2%', cual: 'elotes' },
  // Papel picado de lado a lado
  { tipo: 'banderines', top: '3.5%' }, { tipo: 'banderines', top: '49%' }, { tipo: 'banderines', top: '95%' },
];

// Decoración de la FES Aragón: torres, auditorio, la mascota, el hombre de morado, edificios, laboratorios,
// canchas y cafetería en las orillas; alumnos, puestos de comida, bicis y árboles en los huecos del pasto.
const DECO_FES = [
  // Lugares grandes del campus (orillas)
  { tipo: 'monumento', lado: 'izq', top: '4%', cual: 'torres' }, { tipo: 'monumento', lado: 'der', top: '8%', cual: 'mascota' },
  { tipo: 'monumento', lado: 'izq', top: '15%', cual: 'auditorio' }, { tipo: 'monumento', lado: 'der', top: '21%', cual: 'laboratorio' },
  { tipo: 'monumento', lado: 'izq', top: '28%', cual: 'morado' }, { tipo: 'monumento', lado: 'der', top: '34%', cual: 'cafeteria' },
  { tipo: 'monumento', lado: 'izq', top: '41%', cual: 'cancha' }, { tipo: 'monumento', lado: 'der', top: '47%', cual: 'edificio' },
  { tipo: 'monumento', lado: 'izq', top: '54%', cual: 'laboratorio' }, { tipo: 'monumento', lado: 'der', top: '60%', cual: 'torres' },
  { tipo: 'monumento', lado: 'izq', top: '67%', cual: 'edificio' }, { tipo: 'monumento', lado: 'der', top: '73%', cual: 'auditorio' },
  { tipo: 'monumento', lado: 'izq', top: '80%', cual: 'cafeteria' }, { tipo: 'monumento', lado: 'der', top: '86%', cual: 'cancha' },
  { tipo: 'monumento', lado: 'izq', top: '92%', cual: 'mascota' },
  // La vida en el campus (en los huecos, un poco más adentro)
  { tipo: 'cosa', lado: 'der', top: '14%', x: '4%', cual: 'alumnos' }, { tipo: 'cosa', lado: 'izq', top: '10.5%', x: '4%', cual: 'puesto' },
  { tipo: 'cosa', lado: 'izq', top: '22%', x: '3%', cual: 'arbol' }, { tipo: 'cosa', lado: 'der', top: '28%', x: '3%', cual: 'bici' },
  { tipo: 'cosa', lado: 'izq', top: '35%', x: '4%', cual: 'alumnos' }, { tipo: 'cosa', lado: 'der', top: '41%', x: '4%', cual: 'puesto' },
  { tipo: 'cosa', lado: 'izq', top: '48%', x: '3%', cual: 'banca' }, { tipo: 'cosa', lado: 'der', top: '54%', x: '3%', cual: 'alumnos' },
  { tipo: 'cosa', lado: 'izq', top: '61%', x: '4%', cual: 'puesto' }, { tipo: 'cosa', lado: 'der', top: '67%', x: '4%', cual: 'arbol' },
  { tipo: 'cosa', lado: 'izq', top: '74%', x: '3%', cual: 'alumnos' }, { tipo: 'cosa', lado: 'der', top: '80%', x: '3%', cual: 'bici' },
  { tipo: 'cosa', lado: 'izq', top: '86.5%', x: '4%', cual: 'arbol' }, { tipo: 'cosa', lado: 'der', top: '92%', x: '4%', cual: 'alumnos' },
  { tipo: 'cosa', lado: 'izq', top: '97.5%', x: '5%', cual: 'banca' }, { tipo: 'cosa', lado: 'der', top: '97.5%', x: '3%', cual: 'puesto' },
  // Banderines azul y oro de lado a lado
  { tipo: 'banderines', top: '17.5%' }, { tipo: 'banderines', top: '57%' }, { tipo: 'banderines', top: '95%' },
];

// Decoración del Nevado de Toluca: picos nevados, lagunas, oyameles, cabañas y rocas en las orillas; teporingos,
// excursionistas, puestos de quesadillas, muñecos de nieve y letreros en los huecos; copos de nieve de lado a lado.
const DECO_NEVADO = [
  { tipo: 'monumento', lado: 'izq', top: '4%', cual: 'volcan' }, { tipo: 'monumento', lado: 'der', top: '8%', cual: 'oyameles' },
  { tipo: 'monumento', lado: 'izq', top: '15%', cual: 'cabana' }, { tipo: 'monumento', lado: 'der', top: '21%', cual: 'laguna' },
  { tipo: 'monumento', lado: 'izq', top: '28%', cual: 'oyameles' }, { tipo: 'monumento', lado: 'der', top: '34%', cual: 'roca' },
  { tipo: 'monumento', lado: 'izq', top: '41%', cual: 'laguna' }, { tipo: 'monumento', lado: 'der', top: '47%', cual: 'volcan' },
  { tipo: 'monumento', lado: 'izq', top: '54%', cual: 'roca' }, { tipo: 'monumento', lado: 'der', top: '60%', cual: 'cabana' },
  { tipo: 'monumento', lado: 'izq', top: '67%', cual: 'oyameles' }, { tipo: 'monumento', lado: 'der', top: '73%', cual: 'laguna' },
  { tipo: 'monumento', lado: 'izq', top: '80%', cual: 'volcan' }, { tipo: 'monumento', lado: 'der', top: '86%', cual: 'oyameles' },
  { tipo: 'monumento', lado: 'izq', top: '92%', cual: 'laguna' },
  { tipo: 'cosa', lado: 'der', top: '14%', x: '4%', cual: 'teporingo' }, { tipo: 'cosa', lado: 'izq', top: '10.5%', x: '4%', cual: 'letrero' },
  { tipo: 'cosa', lado: 'izq', top: '22%', x: '3%', cual: 'excursionistas' }, { tipo: 'cosa', lado: 'der', top: '28%', x: '3%', cual: 'munieco' },
  { tipo: 'cosa', lado: 'izq', top: '35%', x: '4%', cual: 'teporingo' }, { tipo: 'cosa', lado: 'der', top: '41%', x: '4%', cual: 'puesto' },
  { tipo: 'cosa', lado: 'izq', top: '48%', x: '3%', cual: 'munieco' }, { tipo: 'cosa', lado: 'der', top: '54%', x: '3%', cual: 'excursionistas' },
  { tipo: 'cosa', lado: 'izq', top: '61%', x: '4%', cual: 'puesto' }, { tipo: 'cosa', lado: 'der', top: '67%', x: '4%', cual: 'teporingo' },
  { tipo: 'cosa', lado: 'izq', top: '74%', x: '3%', cual: 'teporingo' }, { tipo: 'cosa', lado: 'der', top: '80%', x: '3%', cual: 'letrero' },
  { tipo: 'cosa', lado: 'izq', top: '86.5%', x: '4%', cual: 'excursionistas' }, { tipo: 'cosa', lado: 'der', top: '92%', x: '4%', cual: 'munieco' },
  { tipo: 'cosa', lado: 'izq', top: '97.5%', x: '5%', cual: 'teporingo' }, { tipo: 'cosa', lado: 'der', top: '97.5%', x: '3%', cual: 'puesto' },
  { tipo: 'banderines', top: '17.5%' }, { tipo: 'banderines', top: '57%' }, { tipo: 'banderines', top: '95%' },
];

// Decoración de Tolantongo (Hidalgo): paredes del cañón, pozas, órganos, magueyes, el puente colgante y el Reloj de
// Pachuca en las orillas; tuzas, bañistas, pastes y letreros en los huecos; vapor del agua termal de lado a lado.
const DECO_TOLANTONGO = [
  { tipo: 'monumento', lado: 'izq', top: '4%', cual: 'reloj' }, { tipo: 'monumento', lado: 'der', top: '8%', cual: 'canon' },
  { tipo: 'monumento', lado: 'izq', top: '15%', cual: 'organo' }, { tipo: 'monumento', lado: 'der', top: '21%', cual: 'pozas' },
  { tipo: 'monumento', lado: 'izq', top: '28%', cual: 'canon' }, { tipo: 'monumento', lado: 'der', top: '34%', cual: 'maguey' },
  { tipo: 'monumento', lado: 'izq', top: '41%', cual: 'pozas' }, { tipo: 'monumento', lado: 'der', top: '47%', cual: 'puente' },
  { tipo: 'monumento', lado: 'izq', top: '54%', cual: 'maguey' }, { tipo: 'monumento', lado: 'der', top: '60%', cual: 'organo' },
  { tipo: 'monumento', lado: 'izq', top: '67%', cual: 'puente' }, { tipo: 'monumento', lado: 'der', top: '73%', cual: 'pozas' },
  { tipo: 'monumento', lado: 'izq', top: '80%', cual: 'canon' }, { tipo: 'monumento', lado: 'der', top: '86%', cual: 'organo' },
  { tipo: 'monumento', lado: 'izq', top: '92%', cual: 'pozas' },
  { tipo: 'cosa', lado: 'der', top: '14%', x: '4%', cual: 'tuza' }, { tipo: 'cosa', lado: 'izq', top: '10.5%', x: '4%', cual: 'letrero' },
  { tipo: 'cosa', lado: 'izq', top: '22%', x: '3%', cual: 'banistas' }, { tipo: 'cosa', lado: 'der', top: '28%', x: '3%', cual: 'paste' },
  { tipo: 'cosa', lado: 'izq', top: '35%', x: '4%', cual: 'tuza' }, { tipo: 'cosa', lado: 'der', top: '41%', x: '4%', cual: 'banistas' },
  { tipo: 'cosa', lado: 'izq', top: '48%', x: '3%', cual: 'paste' }, { tipo: 'cosa', lado: 'der', top: '54%', x: '3%', cual: 'tuza' },
  { tipo: 'cosa', lado: 'izq', top: '61%', x: '4%', cual: 'banistas' }, { tipo: 'cosa', lado: 'der', top: '67%', x: '4%', cual: 'letrero' },
  { tipo: 'cosa', lado: 'izq', top: '74%', x: '3%', cual: 'tuza' }, { tipo: 'cosa', lado: 'der', top: '80%', x: '3%', cual: 'paste' },
  { tipo: 'cosa', lado: 'izq', top: '86.5%', x: '4%', cual: 'banistas' }, { tipo: 'cosa', lado: 'der', top: '92%', x: '4%', cual: 'tuza' },
  { tipo: 'cosa', lado: 'izq', top: '97.5%', x: '5%', cual: 'tuza' }, { tipo: 'cosa', lado: 'der', top: '97.5%', x: '3%', cual: 'banistas' },
  { tipo: 'banderines', top: '17.5%' }, { tipo: 'banderines', top: '57%' }, { tipo: 'banderines', top: '95%' },
];

const transporteDe = (nivel) => TRANSPORTES[(nivel - 1) % TRANSPORTES.length];

export const TEMAS = {
  xochimilco: {
    clase: 'tema-canal',
    claseMapa: 'canal-mapa',
    Visual: VisualCanal,
    Medallas: PecesNivel,
    Nodo: ({ nivel, estado, children }) => (
      <TrajineraNivel estado={estado} color={COLORES_NIVEL[(nivel - 1) % COLORES_NIVEL.length]}>{children}</TrajineraNivel>
    ),
    nombreNodo: () => 'Trajinera',
    deco: DECO_CANAL,
    Deco: ({ d }) => (d.tipo === 'lirio' ? <Lirio /> : <ChinampaIsla variante={d.variante} />),
    palabras: {
      premios: 'peces',
      encontrar: '¡Pescaste un pez!',
      llenar: (n) => `¡Llenaste la trajinera ${n}!`,
      enEste: 'en esta trajinera',
      siguiente: 'Con los 3 peces zarpa la siguiente trajinera.',
      irSiguiente: 'Ir a la siguiente trajinera',
      examenListo: 'Ya puedes presentar el examen general del canal.',
      diploma: 'Certificado de explorador',
      premioTitulo: 'Subculturas de la CDMX',
    },
    consejos: [
      'Para contar sin perderte, toca cada flor con tu dedo.',
      'Cuenta de 10 en 10 los ramos y luego las flores sueltas.',
      'Sumar es juntar; restar es quitar. ¡Usa tus dedos!',
      'Cada trajinera lleva 3 peces: resuelve sus 3 ejercicios para llenarla.',
    ],
  },
  cdmx: {
    clase: 'tema-cdmx',
    claseMapa: 'canal-mapa cdmx-mapa',
    Visual: VisualCDMX,
    Medallas: CacomixtlesNivel,
    Nodo: ({ nivel, estado, children }) => <TransporteNivel tipo={transporteDe(nivel).id} estado={estado}>{children}</TransporteNivel>,
    nombreNodo: (nivel) => transporteDe(nivel).nombre,
    deco: DECO_CDMX,
    Deco: ({ d }) => (d.tipo === 'banderines' ? <PapelPicado /> : <Monumento tipo={d.cual} />),
    palabras: {
      premios: 'cacomixtles',
      encontrar: '¡Encontraste un cacomixtle!',
      llenar: (n) => `¡Completaste la estación ${n}!`,
      enEste: 'en esta estación',
      siguiente: 'Con los 3 cacomixtles sale el siguiente transporte.',
      irSiguiente: 'Ir al siguiente transporte',
      examenListo: 'Ya puedes presentar el examen general del Centro.',
      diploma: 'Constancia de explorador',
      premioTitulo: '¡Nos vamos a la FES Aragón!',
    },
    consejos: [
      'Para leer un número grande, empieza por las centenas: las cajas de 100.',
      'En la recta numérica, sumar es avanzar y restar es regresar.',
      'Multiplicar es sumar grupos iguales: 3 × 4 es 4 + 4 + 4.',
      'Cada transporte lleva 3 cacomixtles: resuelve sus 3 ejercicios para encontrarlos.',
    ],
  },
  fes: {
    clase: 'tema-fes',
    claseMapa: 'canal-mapa fes-mapa',
    Titulo: TituloFES,
    Visual: VisualFES,
    Medallas: TlacuachesNivel,
    Nodo: ({ nivel, estado, children }) => <LugarNivel tipo={lugarDe(nivel)} estado={estado}>{children}</LugarNivel>,
    nombreNodo: (nivel) => LUGARES[lugarDe(nivel)].nombre,
    deco: DECO_FES,
    Deco: ({ d }) => (d.tipo === 'banderines' ? <BanderinesFES /> : <CampusDeco tipo={d.cual} />),
    palabras: {
      premios: 'tlacuaches',
      encontrar: '¡Encontraste un tlacuache!',
      llenar: (n) => `¡Recorriste el lugar ${n} del campus!`,
      enEste: 'en este lugar del campus',
      siguiente: 'Con los 3 tlacuaches se abre el siguiente lugar del campus.',
      irSiguiente: 'Ir al siguiente lugar',
      examenListo: 'Ya puedes presentar el examen general de la FES.',
      diploma: 'Constancia de universitario',
      premioTitulo: '¡Abrígate, nos vamos al Nevado de Toluca!',
    },
    consejos: [
      'Para comparar números de 4 cifras, empieza por los millares.',
      'Una fracción con MÁS pedazos tiene pedazos más chicos: 1/8 es menos que 1/4.',
      'Dividir es repartir en partes iguales. Compruébalo multiplicando.',
      'Cada lugar del campus esconde 3 tlacuaches: resuelve sus 3 ejercicios para encontrarlos.',
    ],
  },
  nevado: {
    clase: 'tema-nevado',
    claseMapa: 'canal-mapa nevado-mapa',
    Titulo: TituloNevado,
    Visual: VisualNevado,
    Medallas: TeporingosNivel,
    Nodo: ({ nivel, estado, children }) => <ParadaNivel tipo={paradaDe(nivel)} estado={estado}>{children}</ParadaNivel>,
    nombreNodo: (nivel) => PARADAS[paradaDe(nivel)].nombre,
    deco: DECO_NEVADO,
    Deco: ({ d }) => (d.tipo === 'banderines' ? <CoposNieve /> : <NevadoDeco tipo={d.cual} />),
    palabras: {
      premios: 'teporingos',
      encontrar: '¡Encontraste un teporingo!',
      llenar: (n) => `¡Llegaste a la parada ${n} de la subida!`,
      enEste: 'en esta parada del volcán',
      siguiente: 'Con los 3 teporingos sigues subiendo a la siguiente parada.',
      irSiguiente: 'Seguir subiendo',
      examenListo: 'Ya puedes presentar el examen general del Nevado.',
      diploma: 'Constancia de alpinista',
      premioTitulo: '¡Al agua! Nos vamos a las Grutas de Tolantongo',
    },
    consejos: [
      'Para leer 28,450, lee primero los miles: veintiocho mil…',
      'Con dinero, lo que va después del punto son centavos.',
      'Para sumar fracciones, primero haz que tengan el mismo denominador.',
      'Cada parada del volcán esconde 3 teporingos: resuelve sus 3 ejercicios para encontrarlos.',
    ],
  },
  tolantongo: {
    clase: 'tema-tolantongo',
    claseMapa: 'canal-mapa tolantongo-mapa',
    Titulo: TituloTolantongo,
    Visual: VisualTolantongo,
    Medallas: TuzasNivel,
    Nodo: ({ nivel, estado, children }) => <ParadaTuzobus tipo={paradaTuzobusDe(nivel)} estado={estado}>{children}</ParadaTuzobus>,
    nombreNodo: (nivel) => PARADAS_TUZOBUS[paradaTuzobusDe(nivel)].nombre,
    deco: DECO_TOLANTONGO,
    Deco: ({ d }) => (d.tipo === 'banderines' ? <VaporTermal /> : <TolantongoDeco tipo={d.cual} />),
    palabras: {
      premios: 'tuzas',
      encontrar: '¡Encontraste una tuza!',
      llenar: (n) => `¡Llegaste a la parada ${n} del Tuzobús!`,
      enEste: 'en esta parada del Tuzobús',
      siguiente: 'Con las 3 tuzas el Tuzobús sigue a la siguiente parada.',
      irSiguiente: 'Siguiente parada',
      examenListo: 'Ya puedes presentar el examen general de Tolantongo.',
      diploma: 'Constancia de explorador de grutas',
      premioTitulo: '¡Vámonos a la zona maya, en Yucatán!',
    },
    consejos: [
      'Para leer 345,890, lee primero los miles: trescientos cuarenta y cinco mil…',
      'Para comparar decimales, escríbelos con las mismas cifras: 0.5 es 0.500.',
      'El 25 % es la cuarta parte y el 10 % es la décima parte.',
      'Cada parada del Tuzobús esconde 3 tuzas: resuelve sus 3 ejercicios para encontrarlas.',
    ],
  },
};

/** El tema de un mundo, o null si es un mundo de los de antes (multiplicación con monedas). */
export const temaDe = (mundo) => (mundo && TEMAS[mundo.tema]) || null;

const FASES = { concreto: 'Concreto', 'pictórico': 'Pictórico', abstracto: 'Abstracto' };

/** Chip con la fase CPA del nivel (concreto → pictórico → abstracto), si el nivel la tiene. */
export function ChipFase({ fase }) {
  if (!fase) return null;
  return <span className={`chip chip-fase fase-${fase === 'pictórico' ? 'pictorico' : fase}`} title="Fase del método CPA">{FASES[fase] || fase}</span>;
}
