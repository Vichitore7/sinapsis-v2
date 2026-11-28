// Ilustraciones del Mundo 5, "Las Grutas de los Números" (de Pachuca a las Grutas de Tolantongo, Hidalgo):
// paradas del Tuzobús (los niveles), tuzas (los 3 premios de cada nivel), la decoración de la barranca, el título
// del mundo, la postal de premio y los dibujos de los ejercicios de 5.º. Colores fijos: son dibujos tipo sticker.
import { TINTA } from './CDMX.jsx';
import { VisualNevado } from './Nevado.jsx';

const L = { stroke: TINTA, strokeWidth: 2, strokeLinejoin: 'round', strokeLinecap: 'round' };
const GRIS = '#b9b5c9';
const TURQUESA = '#1fb5a8';
const AGUA = '#7fe0e6';
const ESPUMA = '#f4fbf8';
const ROCA = '#c98d5a';
const ROCA_OSCURA = '#8f5b37';
const CERRO = '#6fa35a';
const CERRO_OSCURO = '#4f7f43';
const TUZOBUS = '#2fa84f';
const PIEL_TUZA = '#a9774d';

// ---------- Tuza (el "pez" de este mundo) ----------

/** Tuza: roedor de Hidalgo, café, de cachetes inflados, orejitas redondas, dientes amarillos y uñas para escarbar. */
export function Tuza({ tamano = 34, encendido = true }) {
  const trazo = encendido ? TINTA : 'currentColor';
  const t = { stroke: trazo, strokeWidth: 2, strokeLinejoin: 'round', strokeLinecap: 'round', strokeDasharray: encendido ? undefined : '3 3' };
  const f = (c) => (encendido ? c : 'none');
  return (
    <svg width={tamano} height={tamano * 0.72} viewBox="0 0 60 43" aria-hidden="true" className={encendido ? 'tuza sticker' : 'tuza tuza-apagada'}>
      <path d="M6 32 Q1 30 3 26" fill="none" {...t} />
      <ellipse cx="22" cy="28" rx="17" ry="12" fill={f(PIEL_TUZA)} {...t} />
      <ellipse cx="22" cy="33" rx="10" ry="5" fill={f('#d9b48c')} stroke="none" />
      <path d="M12 39 Q10 42 16 42 M28 39 Q28 42 33 42" fill="none" {...t} />
      <circle cx="34" cy="12" r="3.5" fill={f(PIEL_TUZA)} {...t} />
      <circle cx="51" cy="12" r="3.5" fill={f(PIEL_TUZA)} {...t} />
      <ellipse cx="43" cy="22" rx="12" ry="11" fill={f('#b98557')} {...t} />
      <ellipse cx="36" cy="27" rx="5" ry="4.5" fill={f('#c99a6c')} {...t} strokeWidth="1.4" />
      <ellipse cx="50" cy="27" rx="5" ry="4.5" fill={f('#c99a6c')} {...t} strokeWidth="1.4" />
      <circle cx="39" cy="19" r="1.8" fill={encendido ? TINTA : 'none'} stroke={encendido ? 'none' : trazo} />
      <circle cx="47" cy="19" r="1.8" fill={encendido ? TINTA : 'none'} stroke={encendido ? 'none' : trazo} />
      <ellipse cx="43" cy="24" rx="2.2" ry="1.6" fill={encendido ? '#e48a8a' : 'none'} stroke={encendido ? 'none' : trazo} />
      {encendido && <path d="M41 28 h4 v4 h-4 Z M43 28 V32" fill="#ffd166" stroke={TINTA} strokeWidth="1" />}
      {encendido && <path d="M34 36 l-2 3 M37 37 l-1 3 M40 37 l0 3" stroke="#f3ead8" strokeWidth="1.4" strokeLinecap="round" />}
    </svg>
  );
}

/** Las 3 tuzas de un nivel: una por ejercicio resuelto. */
export function TuzasNivel({ llenos, tamano = 30 }) {
  return (
    <span className="peces-nivel cacomixtles-nivel" role="img" aria-label={`${llenos} de 3 tuzas`}>
      {[0, 1, 2].map((i) => <Tuza key={i} tamano={tamano} encendido={i < llenos} />)}
    </span>
  );
}

// ---------- Paradas del Tuzobús (los niveles del mapa) ----------

export const PARADAS = {
  terminal: { nombre: 'Terminal de Pachuca', color: '#c0392b' },
  barranca: { nombre: 'La barranca', color: ROCA_OSCURA },
  pozas: { nombre: 'Las pozas', color: '#159a8f' },
  rio: { nombre: 'Río de agua tibia', color: '#2a86b9' },
  cascada: { nombre: 'La cascada', color: '#3a6fb6' },
  puesto: { nombre: 'Puesto de pastes', color: '#d35400' },
  tienda: { nombre: 'Tienda de recuerdos', color: '#c2185b' },
  puente: { nombre: 'Puente colgante', color: '#7b5cd6' },
  palapas: { nombre: 'Las palapas', color: '#b58b2a' },
  tirolesa: { nombre: 'La tirolesa', color: '#e67e22' },
  tunel: { nombre: 'El túnel de vapor', color: '#5b6b8a' },
  gruta: { nombre: 'La gruta', color: '#2f6b4f' },
};
// Parada de cada nivel (1 a 12): el Tuzobús sale de Pachuca, baja la barranca y llega hasta la gruta.
const PARADA_DE_NIVEL = ['terminal', 'barranca', 'pozas', 'rio', 'cascada', 'puesto',
  'tienda', 'puente', 'palapas', 'tirolesa', 'tunel', 'gruta'];
export const paradaDe = (nivel) => PARADA_DE_NIVEL[(nivel - 1) % PARADA_DE_NIVEL.length];

/** El Tuzobús visto de lado (viewBox 140×104, en la parte de abajo). */
function Tuzobus({ c = TUZOBUS }) {
  return (
    <g>
      <rect x="8" y="58" width="124" height="32" rx="8" fill={c} {...L} />
      <rect x="8" y="78" width="124" height="5" fill="#fff" opacity=".9" />
      {[22, 40, 58, 76, 94].map((x) => <rect key={x} x={x} y="63" width="14" height="11" rx="2" fill="#dff4ff" {...L} strokeWidth="1.4" />)}
      <rect x="114" y="62" width="14" height="22" rx="2" fill="#dff4ff" {...L} strokeWidth="1.4" />
      <path d="M12 63 H18 V76 H12 Z" fill="#dff4ff" {...L} strokeWidth="1.4" />
      <text x="62" y="89" textAnchor="middle" fontFamily="'Nunito', sans-serif" fontWeight="900" fontSize="7.5" fill="#fff" stroke="none">TUZOBÚS</text>
      {[30, 108].map((x) => <g key={x}><circle cx={x} cy="92" r="7" fill={TINTA} /><circle cx={x} cy="92" r="2.5" fill="#c9c6d8" /></g>)}
    </g>
  );
}

/** El lugar de cada parada (arriba del Tuzobús). `c` es el color principal. */
function Lugar({ tipo, c }) {
  switch (tipo) {
    case 'terminal': // el Reloj Monumental de Pachuca
      return (
        <g {...L}>
          <rect x="58" y="6" width="24" height="52" fill="#f1e2c8" />
          <path d="M54 6 L70 -6 L86 6 Z" fill={c} />
          <circle cx="70" cy="18" r="8" fill="#fff" />
          <path d="M70 18 V13 M70 18 L74 20" strokeWidth="1.5" />
          <path d="M62 34 H78 M62 44 H78" strokeWidth="1.5" />
          <path d="M14 58 V40 H46 V58 M94 58 V40 H126 V58" fill="#e8d7b9" />
          <path d="M10 40 L30 30 L50 40 Z M90 40 L110 30 L130 40 Z" fill={c} />
        </g>
      );
    case 'barranca':
      return (
        <g {...L}>
          <path d="M4 58 L4 12 L30 2 L48 24 L60 58 Z" fill={ROCA} />
          <path d="M136 58 L136 8 L110 0 L92 26 L80 58 Z" fill={ROCA} />
          <path d="M14 22 L30 14 M118 18 L102 12 M10 40 L36 34 M128 38 L104 34" stroke={c} strokeWidth="1.5" />
          <path d="M60 58 Q70 48 80 58 Z" fill={AGUA} />
          <path d="M8 10 Q20 2 30 4 L24 12 Z M132 8 Q120 0 110 2 L116 10 Z" fill={CERRO} strokeWidth="1.5" />
        </g>
      );
    case 'pozas':
      return (
        <g {...L}>
          <path d="M6 58 L6 40 Q30 30 54 40 L54 58 Z M44 40 L44 22 Q70 12 96 22 L96 40 Z M86 22 L86 6 Q110 -4 134 6 L134 22 Z" fill={ESPUMA} />
          <path d="M10 42 Q30 34 50 42 L50 50 Q30 56 10 50 Z M48 24 Q70 16 92 24 L92 32 Q70 38 48 32 Z M90 8 Q110 0 130 8 L130 16 Q110 22 90 16 Z" fill={c} strokeWidth="1.5" />
          <path d="M18 46 Q26 43 34 46 M58 28 Q66 25 74 28 M100 12 Q108 9 116 12" fill="none" stroke="#fff" strokeWidth="1.5" />
        </g>
      );
    case 'rio':
      return (
        <g {...L}>
          <path d="M2 30 Q30 18 70 26 Q110 34 138 22 L138 58 L2 58 Z" fill={CERRO} />
          <path d="M2 44 Q36 32 70 40 Q104 48 138 36 L138 54 Q104 62 70 54 Q36 46 2 58 Z" fill={c} />
          <path d="M20 46 Q30 42 40 46 M84 48 Q94 44 104 48" fill="none" stroke="#fff" strokeWidth="1.6" />
          <path d="M44 32 Q42 26 46 22 M54 30 Q52 24 56 20" fill="none" stroke="#e6f2f5" strokeWidth="1.6" />
        </g>
      );
    case 'cascada':
      return (
        <g {...L}>
          <path d="M20 58 L26 2 H114 L120 58 Z" fill={ROCA} />
          <path d="M56 2 H84 L90 58 H50 Z" fill={AGUA} />
          {[60, 68, 76, 84].map((x) => <path key={x} d={`M${x} 6 Q${x - 2} 30 ${x + 1} 56`} fill="none" stroke="#fff" strokeWidth="1.8" />)}
          <path d="M40 58 Q70 46 100 58" fill={c} />
          <path d="M28 14 Q36 8 44 14 M100 18 Q108 12 116 18" fill="none" stroke={CERRO_OSCURO} strokeWidth="3" />
        </g>
      );
    case 'puesto':
      return (
        <g {...L}>
          <path d="M14 18 H126 L118 32 H22 Z" fill={c} />
          {[26, 50, 74, 98].map((x) => <path key={x} d={`M${x} 18 L${x + 8} 32 H${x - 4} Z`} fill="#fff" strokeWidth="1" />)}
          <path d="M24 32 V58 M116 32 V58" strokeWidth="3" />
          <rect x="20" y="42" width="100" height="16" rx="3" fill="#f3e3c3" />
          <text x="70" y="54" textAnchor="middle" fontFamily="'Nunito', sans-serif" fontWeight="900" fontSize="10" fill={TINTA} stroke="none">PASTES</text>
          <path d="M50 40 Q58 30 66 40 Z M74 40 Q82 30 90 40 Z" fill="#f5c542" strokeWidth="1.5" />
        </g>
      );
    case 'tienda':
      return (
        <g {...L}>
          <rect x="22" y="22" width="96" height="36" fill="#fff3e0" />
          <path d="M16 24 L70 4 L124 24 Z" fill={c} />
          <rect x="34" y="28" width="72" height="12" rx="2" fill="#fff" />
          <text x="70" y="37.5" textAnchor="middle" fontFamily="'Nunito', sans-serif" fontWeight="900" fontSize="8.5" fill={TINTA} stroke="none">RECUERDOS</text>
          <rect x="62" y="42" width="16" height="16" fill="#8b5a2b" />
          <path d="M32 50 Q40 42 48 50 Z M28 50 H52" fill="#f5c542" strokeWidth="1.5" />
          <rect x="88" y="44" width="18" height="12" fill="#1fb5a8" strokeWidth="1.5" />
        </g>
      );
    case 'puente':
      return (
        <g {...L}>
          <path d="M2 58 L2 30 L24 30 L24 58 Z M116 58 L116 30 L138 30 L138 58 Z" fill={ROCA} />
          <path d="M20 30 V6 M120 30 V6" strokeWidth="3" stroke={c} />
          <path d="M20 8 Q70 40 120 8" fill="none" strokeWidth="2" />
          <path d="M20 32 Q70 48 120 32" fill="none" strokeWidth="3" stroke="#8b5a2b" />
          {[32, 44, 56, 70, 84, 96, 108].map((x, i) => <path key={x} d={`M${x} ${14 + Math.sin(i / 2) * 2 + (i > 2 && i < 5 ? 8 : 4)} V${35 + (i > 1 && i < 5 ? 6 : 2)}`} strokeWidth="1" />)}
          <path d="M40 58 Q70 50 100 58" fill={AGUA} />
        </g>
      );
    case 'palapas':
      return (
        <g {...L}>
          {[[38, 1], [100, 0.85]].map(([x, s]) => (
            <g key={x} transform={`translate(${x} 0) scale(${s})`}>
              <path d="M-4 30 V58 M4 30 V58" strokeWidth="3" stroke="#8b5a2b" />
              <path d="M-30 32 L0 4 L30 32 Z" fill={c} />
              {[-20, -10, 0, 10, 20].map((dx) => <path key={dx} d={`M${dx} 32 L${dx * 0.3} 10`} strokeWidth="1" />)}
            </g>
          ))}
          <path d="M4 58 Q70 50 136 58" fill={AGUA} />
        </g>
      );
    case 'tirolesa':
      return (
        <g {...L}>
          <path d="M2 58 L2 6 L22 6 L30 58 Z M138 58 L138 30 L120 30 L112 58 Z" fill={ROCA} />
          <path d="M18 8 L124 34" strokeWidth="2" />
          <path d="M70 21 V30" strokeWidth="1.5" />
          <circle cx="70" cy="34" r="5" fill="#f6c9a0" />
          <path d="M66 39 H74 L76 50 H64 Z" fill={c} />
          <path d="M66 50 L62 56 M74 50 L78 56" strokeWidth="2" />
          <path d="M44 58 Q70 50 100 58" fill={AGUA} />
        </g>
      );
    case 'tunel':
      return (
        <g {...L}>
          <path d="M4 58 L10 14 Q70 -8 130 14 L136 58 Z" fill={ROCA} />
          <path d="M44 58 V34 Q70 14 96 34 V58 Z" fill="#2b2738" />
          {[52, 64, 76, 88].map((x) => <path key={x} d={`M${x} 32 Q${x - 4} 24 ${x} 16 Q${x + 4} 10 ${x} 4`} fill="none" stroke="#e8f3f5" strokeWidth="2" opacity=".9" />)}
          <path d="M52 50 Q70 44 88 50" fill="none" stroke={AGUA} strokeWidth="3" />
          <path d="M18 24 Q24 20 30 24 M110 24 Q116 20 122 24" fill="none" stroke={c} strokeWidth="2" />
        </g>
      );
    case 'gruta':
      return (
        <g {...L}>
          <path d="M2 58 L6 10 Q70 -14 134 10 L138 58 Z" fill={ROCA} />
          <path d="M30 58 Q30 18 70 14 Q110 18 110 58 Z" fill="#2b2738" />
          {[44, 58, 72, 86, 98].map((x, i) => <path key={x} d={`M${x - 4} ${18 + (i % 2) * 2} L${x} ${28 + (i % 3) * 4} L${x + 4} ${18 + (i % 2) * 2}`} fill="#d9c7a8" strokeWidth="1.2" />)}
          <path d="M36 52 Q70 42 104 52 L104 58 H36 Z" fill={AGUA} />
          <path d="M8 16 Q18 8 30 12 L26 18 Z" fill={c} strokeWidth="1.5" />
        </g>
      );
    default:
      return null;
  }
}

/** Parada del Tuzobús de un nivel en el mapa, con letrero arriba (ahí va el número del nivel). */
export function ParadaTuzobus({ tipo = 'terminal', estado = 'bloq', tamano = 124, children }) {
  const info = PARADAS[tipo] || PARADAS.terminal;
  const bloq = estado === 'bloq';
  return (
    <span className={`trajinera-nivel transporte-nivel lugar-nivel parada-nivel tuzobus-nivel trajinera-${estado}`} style={{ width: tamano, height: tamano * 0.74 }}>
      <svg width={tamano} height={tamano * 0.74} viewBox="0 -8 140 112" aria-hidden="true" className={bloq ? 'transporte-gris sticker' : 'sticker'}>
        <ellipse cx="70" cy="99" rx="62" ry="5" fill="#000" opacity=".12" />
        <Lugar tipo={tipo} c={bloq ? GRIS : info.color} />
        <Tuzobus c={bloq ? GRIS : TUZOBUS} />
      </svg>
      <span className="trajinera-placa transporte-placa" style={{ background: bloq ? '#a29db6' : info.color }}>{children}</span>
    </span>
  );
}

// ---------- Decoración de la barranca ----------

function Banista({ x, y, gorro = '#ff5fa2', piel = '#f6c9a0' }) {
  return (
    <g transform={`translate(${x} ${y})`} {...L} strokeWidth="1.6">
      <circle cx="0" cy="0" r="7" fill={piel} />
      <path d="M-7 -2 Q0 -12 7 -2 Z" fill={gorro} />
      <path d="M-12 8 Q0 2 12 8" fill="none" stroke="#fff" strokeWidth="2.5" />
    </g>
  );
}

function Organo({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} {...L} strokeWidth={2 / s}>
      <path d="M-6 50 V4 Q0 -2 6 4 V50 Z" fill={CERRO_OSCURO} />
      <path d="M-18 50 V18 Q-12 12 -6 18 V50 Z M6 50 V22 Q12 16 18 22 V50 Z" fill={CERRO} />
      <path d="M0 8 V46 M-12 22 V46 M12 26 V46" stroke="#a8d08d" strokeWidth={1.2 / s} />
    </g>
  );
}

const BARRANCA = {
  // Las paredes del cañón con su río turquesa.
  canon: (
    <g {...L}>
      <path d="M0 116 L0 30 L30 14 L50 40 L56 116 Z" fill={ROCA} />
      <path d="M120 116 L120 24 L92 10 L70 42 L64 116 Z" fill={ROCA} />
      <path d="M6 30 L30 22 M8 58 L44 52 M114 32 L94 24 M116 62 L76 56" stroke={ROCA_OSCURA} strokeWidth="1.5" />
      <path d="M2 28 Q18 12 30 14 L24 24 Z M118 22 Q104 8 92 10 L98 20 Z" fill={CERRO} strokeWidth="1.5" />
      <path d="M50 116 Q60 96 70 116 Z" fill={TURQUESA} />
    </g>
  ),
  // Pozas escalonadas como las de la foto: bordes blancos y agua turquesa.
  pozas: (
    <g {...L}>
      <path d="M4 116 V92 Q34 80 64 92 V116 Z M44 94 V68 Q76 56 108 68 V94 Z M10 70 V48 Q38 36 66 48 V70 Z" fill={ESPUMA} />
      <path d="M8 96 Q34 86 60 96 V106 Q34 114 8 106 Z M48 72 Q76 62 104 72 V82 Q76 90 48 82 Z M14 52 Q38 42 62 52 V60 Q38 68 14 60 Z" fill={TURQUESA} strokeWidth="1.5" />
      <path d="M20 100 Q30 96 40 100 M60 76 Q70 72 80 76 M24 56 Q32 52 40 56" fill="none" stroke="#fff" strokeWidth="1.6" />
    </g>
  ),
  organo: (
    <g>
      <Organo x={40} y={62} s={1.05} />
      <Organo x={84} y={52} s={1.25} />
      <path d="M6 114 Q60 104 114 114" fill="#d9b48c" {...L} strokeWidth="1.5" />
    </g>
  ),
  maguey: (
    <g {...L}>
      {[-60, -35, -12, 12, 35, 60].map((a) => <path key={a} d="M60 104 Q56 70 60 36 Q64 70 60 104 Z" fill={a % 2 ? '#7fae8a' : '#5f9470'} transform={`rotate(${a} 60 104)`} />)}
      <path d="M30 108 Q60 98 90 108" fill="#d9b48c" strokeWidth="1.5" />
    </g>
  ),
  puente: (
    <g {...L}>
      <path d="M0 116 V66 H22 V116 Z M98 116 V66 H120 V116 Z" fill={ROCA} />
      <path d="M18 66 V30 M102 66 V30" strokeWidth="3.5" stroke="#7b5cd6" />
      <path d="M18 32 Q60 70 102 32" fill="none" strokeWidth="2" />
      <path d="M18 68 Q60 86 102 68" fill="none" strokeWidth="4" stroke="#8b5a2b" />
      {[30, 42, 54, 66, 78, 90].map((x) => <path key={x} d={`M${x} ${44 + (Math.abs(60 - x) < 20 ? 10 : 4)} V${74 + (Math.abs(60 - x) < 20 ? 4 : 0)}`} strokeWidth="1" />)}
      <path d="M30 116 Q60 104 90 116" fill={TURQUESA} />
    </g>
  ),
  // El Reloj Monumental de Pachuca.
  reloj: (
    <g {...L}>
      <rect x="44" y="34" width="32" height="76" fill="#f1e2c8" />
      <path d="M40 34 L60 14 L80 34 Z" fill="#c0392b" />
      <circle cx="60" cy="50" r="11" fill="#fff" />
      <path d="M60 50 V43 M60 50 L66 53" strokeWidth="1.6" />
      <path d="M48 74 H72 M48 90 H72" strokeWidth="1.5" />
      <rect x="54" y="96" width="12" height="14" fill="#8b5a2b" />
      <path d="M30 110 H90" strokeWidth="3" />
    </g>
  ),
  tuza: (
    <g transform="translate(14 32) scale(1.55)">
      <Tuza tamano={60} />
    </g>
  ),
  banistas: (
    <g {...L}>
      <path d="M6 110 V80 Q60 64 114 80 V110 Z" fill={ESPUMA} />
      <path d="M12 84 Q60 70 108 84 V102 Q60 112 12 102 Z" fill={TURQUESA} strokeWidth="1.5" />
      <Banista x={36} y={88} />
      <Banista x={62} y={84} gorro="#ffd166" piel="#a8714f" />
      <Banista x={86} y={90} gorro="#3a86ff" piel="#d9a27a" />
    </g>
  ),
  paste: (
    <g {...L}>
      <path d="M14 98 Q14 52 60 50 Q106 52 106 98 Z" fill="#f5c542" />
      <path d="M18 96 Q60 106 102 96" fill="none" strokeWidth="2" />
      {[30, 44, 58, 72, 86].map((x) => <path key={x} d={`M${x} 96 Q${x + 3} 92 ${x + 6} 97`} fill="none" strokeWidth="1.5" />)}
      <path d="M48 46 Q46 36 50 30 M60 44 Q58 34 62 28 M72 46 Q70 36 74 30" fill="none" stroke="#c9c6d8" strokeWidth="2" />
    </g>
  ),
  letrero: (
    <g {...L}>
      <path d="M44 116 V60 M76 116 V60" stroke="#8b5a2b" strokeWidth="6" />
      <rect x="8" y="28" width="104" height="40" rx="6" fill="#e9fbf8" />
      <text x="60" y="46" textAnchor="middle" fontFamily="'Nunito', sans-serif" fontWeight="900" fontSize="10" fill={TINTA} stroke="none">TOLANTONGO</text>
      <text x="60" y="60" textAnchor="middle" fontFamily="'Nunito', sans-serif" fontWeight="800" fontSize="9" fill="#13877d" stroke="none">↓ GRUTAS Y POZAS</text>
    </g>
  ),
};

/** Un lugar o una cosa de Hidalgo como decoración del mapa. */
export function TolantongoDeco({ tipo }) {
  return <svg viewBox="0 0 120 120" aria-hidden="true" className="monumento sticker">{BARRANCA[tipo]}</svg>;
}

/** Vapor del agua termal de lado a lado (en lugar de banderines). */
export function VaporTermal() {
  return (
    <svg viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true" className="papel-picado vapor-termal">
      {Array.from({ length: 13 }, (_, i) => {
        const x = 16 + i * 30.5;
        return (
          <path key={i} d={`M${x} 34 Q${x - 6} 26 ${x} 18 Q${x + 6} 10 ${x} 4`} fill="none"
            stroke={i % 2 ? '#bfeee9' : '#ffffff'} strokeWidth="3" strokeLinecap="round" />
        );
      })}
    </svg>
  );
}

/** Título llamativo del mundo: letrero turquesa con borde de poza, gotas y una tuza asomándose. */
export function TituloTolantongo() {
  return (
    <div className="fes-titulo tolantongo-titulo" role="img" aria-label="¡Bienvenido a las Grutas de Tolantongo!">
      <svg viewBox="0 0 360 140" aria-hidden="true" className="sticker">
        <defs>
          <linearGradient id="tol-titulo-fondo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2cc5b6" /><stop offset="1" stopColor="#13877d" />
          </linearGradient>
        </defs>
        <rect x="18" y="22" width="324" height="78" rx="18" fill="url(#tol-titulo-fondo)" stroke={TINTA} strokeWidth="3" />
        <path d="M18 40 Q18 18 40 20 Q66 14 92 20 Q118 14 144 20 Q170 14 196 20 Q222 14 248 20 Q274 14 300 20 Q342 14 342 40 Q320 32 300 36 Q274 30 248 36 Q222 30 196 36 Q170 30 144 36 Q118 30 92 36 Q66 30 40 36 Q28 34 18 40 Z"
          fill={ESPUMA} stroke={TINTA} strokeWidth="2.5" strokeLinejoin="round" />
        {[46, 96, 150, 206, 262, 314].map((x, i) => <path key={x} d={`M${x} 99 Q${x - 4} ${108 + (i % 2) * 4} ${x} ${112 + (i % 2) * 4} Q${x + 4} ${108 + (i % 2) * 4} ${x} 99 Z`} fill={AGUA} stroke={TINTA} strokeWidth="1.6" strokeLinejoin="round" />)}
        <text x="180" y="57" textAnchor="middle" fontFamily="'Nunito', sans-serif" fontWeight="900" fontSize="13" letterSpacing="2.5" fill="#fff">¡BIENVENIDO A LAS GRUTAS DE</text>
        <text x="180" y="90" textAnchor="middle" fontFamily="'Nunito', sans-serif" fontWeight="900" fontSize="29" letterSpacing=".5" fill={ESPUMA} stroke={TINTA} strokeWidth="1.5" paintOrder="stroke">TOLANTONGO!</text>
        <rect x="78" y="112" width="204" height="24" rx="12" fill={ESPUMA} stroke={TINTA} strokeWidth="2.5" />
        <text x="180" y="128.5" textAnchor="middle" fontFamily="'Nunito', sans-serif" fontWeight="900" fontSize="11.5" letterSpacing=".5" fill="#13877d">MUNDO 5 · 5.º DE PRIMARIA</text>
        <g transform="translate(294 -4) scale(.9)"><Tuza tamano={56} /></g>
      </svg>
    </div>
  );
}

/** Sticker de la postal de las pozas de Tolantongo con una tuza: premio al terminar el Mundo 5. */
export function PostalTolantongo({ tamano = 72 }) {
  return (
    <svg width={tamano} height={tamano} viewBox="0 0 100 100" aria-hidden="true" className="postal-tolantongo sticker">
      <defs><clipPath id="postal-foto"><rect x="12" y="20" width="76" height="52" rx="3" /></clipPath></defs>
      <rect x="6" y="14" width="88" height="72" rx="5" fill="#fffaf0" {...L} strokeWidth="2.5" transform="rotate(-4 50 50)" />
      <g transform="rotate(-4 50 50)">
        <g clipPath="url(#postal-foto)">
          <rect x="12" y="20" width="76" height="52" fill="#bfe6ff" />
          <path d="M12 46 L28 26 L42 40 L60 22 L88 44 V72 H12 Z" fill={ROCA} />
          <path d="M12 72 V60 Q30 54 48 60 V72 Z M44 62 V52 Q62 46 80 52 V62 Z" fill={ESPUMA} stroke={TINTA} strokeWidth="1" />
          <path d="M15 62 Q30 57 45 62 V68 Q30 72 15 68 Z M47 54 Q62 49 77 54 V59 Q62 63 47 59 Z" fill={TURQUESA} />
          <g transform="translate(58 54) scale(.4)"><Tuza tamano={60} /></g>
        </g>
        <rect x="12" y="20" width="76" height="52" rx="3" fill="none" stroke={TINTA} strokeWidth="1.5" />
        <text x="44" y="81" textAnchor="middle" fontFamily="'Nunito', sans-serif" fontWeight="900" fontSize="8.5" fill="#13877d">TOLANTONGO</text>
        <rect x="74" y="74" width="12" height="9" rx="1" fill="#ff8a3d" stroke={TINTA} strokeWidth="1" />
      </g>
    </svg>
  );
}

// ---------- Dibujos de los ejercicios de 5.º ----------

const COLUMNAS = ['CM', 'DM', 'UM', 'C', 'D', 'U'];

/** Tabla de valor posicional de 6 cifras (centenas de millar a unidades), con una cifra marcada si se pide. */
function Cifras({ numero, resaltar = null }) {
  const cifras = String(numero).padStart(6, ' ').split('');
  return (
    <div className="tol-cifras" role="img" aria-label={`El número ${Number(numero).toLocaleString('en-US')} en la tabla de valor posicional`}>
      {COLUMNAS.map((c, i) => <span key={c} className={`cab${i < 3 ? ' miles' : ''}`}>{c}</span>)}
      {cifras.map((d, i) => <span key={i} className={`cifra${i < 3 ? ' miles' : ''}${i === resaltar ? ' marcada' : ''}`}>{d}</span>)}
    </div>
  );
}

/** Plano con cuadrícula (primer cuadrante) o croquis con la rosa de los vientos, y lugares en sus puntos. */
function Plano({ tamano = 5, puntos = [], croquis = false }) {
  const lado = 200 / tamano;
  const x0 = 32;
  const y0 = 222;
  const px = (x) => x0 + x * lado;
  const py = (y) => y0 - y * lado;
  const colores = ['#e4572e', '#1fb5a8', '#7b5cd6', '#f5a700'];
  // El nombre va a la derecha del punto, salvo que el punto diga lado: 'izq' o que esté pegado al borde derecho.
  const aLaIzquierda = (p) => p.lado === 'izq' || (p.lado !== 'der' && p.x >= tamano - 1);
  return (
    <svg className="canal-figura tol-plano" viewBox="0 0 250 250" role="img"
      aria-label={croquis ? 'Croquis del parque con cuadras' : `Plano con cuadrícula: ${puntos.map((p) => p.etiqueta).join(', ')}`}>
      <rect x="2" y="2" width="246" height="246" rx="16" fill="#fffaf0" stroke={TINTA} strokeWidth="2" />
      <rect x={x0} y={y0 - 200} width="200" height="200" fill={croquis ? '#eef7e8' : '#fff'} stroke={TINTA} strokeWidth="2" />
      {Array.from({ length: tamano + 1 }, (_, i) => (
        <g key={i}>
          <path d={`M${px(i)} ${y0} V${y0 - 200}`} stroke={croquis ? '#c9b99a' : '#cfd8e3'} strokeWidth={croquis ? 6 : 1.5} />
          <path d={`M${x0} ${py(i)} H${x0 + 200}`} stroke={croquis ? '#c9b99a' : '#cfd8e3'} strokeWidth={croquis ? 6 : 1.5} />
          {!croquis && <text x={px(i)} y={y0 + 18} textAnchor="middle" fontFamily="'Nunito', sans-serif" fontWeight="900" fontSize="13" fill={TINTA}>{i}</text>}
          {!croquis && i > 0 && <text x={x0 - 12} y={py(i) + 5} textAnchor="middle" fontFamily="'Nunito', sans-serif" fontWeight="900" fontSize="13" fill={TINTA}>{i}</text>}
        </g>
      ))}
      {!croquis && <path d={`M${x0} ${y0} H${x0 + 208} M${x0} ${y0} V${y0 - 208}`} stroke={TINTA} strokeWidth="3" />}
      {croquis && (
        <g transform="translate(208 36)" fontFamily="'Nunito', sans-serif" fontWeight="900" fontSize="11" fill={TINTA}>
          <circle r="16" fill="#fff" stroke={TINTA} strokeWidth="2" />
          <path d="M0 -12 L4 0 L0 -3 L-4 0 Z" fill="#e4572e" stroke={TINTA} strokeWidth="1" />
          <text y="-19" textAnchor="middle">N</text><text x="21" y="4" textAnchor="middle">E</text>
        </g>
      )}
      {puntos.map((p, i) => (
        <g key={p.etiqueta}>
          <circle cx={px(p.x)} cy={py(p.y)} r="7" fill={colores[i % colores.length]} stroke={TINTA} strokeWidth="2" />
          <text x={px(p.x) + (aLaIzquierda(p) ? -10 : 10)} y={py(p.y) - 10} textAnchor={aLaIzquierda(p) ? 'end' : 'start'}
            fontFamily="'Nunito', sans-serif" fontWeight="900" fontSize="13" fill={TINTA} stroke="#fff" strokeWidth="3" paintOrder="stroke">{p.etiqueta}</text>
        </g>
      ))}
    </svg>
  );
}

/** Poza redonda: círculo con su borde, diámetro o radio marcado en rojo. */
function Circulo({ marca, texto }) {
  const rojo = '#e4572e';
  return (
    <svg className="canal-figura sticker" viewBox="0 0 220 170" role="img"
      aria-label={marca === 'borde' ? 'Poza redonda con la orilla marcada' : marca === 'diametro' ? 'Poza redonda con una línea de orilla a orilla por el centro' : 'Poza redonda con una línea del centro a la orilla'}>
      <circle cx="110" cy="85" r="66" fill={AGUA} stroke={marca === 'borde' ? rojo : TINTA} strokeWidth={marca === 'borde' ? 7 : 3} />
      <path d="M78 70 Q92 64 106 70 M116 104 Q130 98 144 104" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
      {marca === 'diametro' && <path d="M44 85 H176" stroke={rojo} strokeWidth="5" strokeLinecap="round" />}
      {marca === 'radio' && <path d="M110 85 H176" stroke={rojo} strokeWidth="5" strokeLinecap="round" />}
      <circle cx="110" cy="85" r="4.5" fill={TINTA} />
      {texto && (
        <text x={marca === 'radio' ? 143 : 110} y="76" textAnchor="middle" fontFamily="'Nunito', sans-serif" fontWeight="900" fontSize="16"
          fill={TINTA} stroke="#fff" strokeWidth="4" paintOrder="stroke">{texto}</text>
      )}
    </svg>
  );
}

/** Rectángulo, triángulo o romboide con su base y su altura (punteada). */
function FiguraArea({ forma, base, altura, unidad }) {
  const esc = Math.min(150 / base, 100 / altura);
  const w = base * esc;
  const h = altura * esc;
  const x0 = 104 - w / 2 - (forma === 'romboide' ? 14 : 0);
  const y0 = 128;
  const corrimiento = forma === 'romboide' ? 28 : 0;
  const puntos = {
    rectangulo: [[x0, y0], [x0 + w, y0], [x0 + w, y0 - h], [x0, y0 - h]],
    triangulo: [[x0, y0], [x0 + w, y0], [x0 + w * 0.35, y0 - h]],
    romboide: [[x0, y0], [x0 + w, y0], [x0 + w + corrimiento, y0 - h], [x0 + corrimiento, y0 - h]],
  }[forma];
  const xAltura = forma === 'triangulo' ? x0 + w * 0.35 : forma === 'romboide' ? x0 + corrimiento : x0 + w;
  const derecha = Math.max(...puntos.map((p) => p[0]));
  const etq = { fontFamily: "'Nunito', sans-serif", fontWeight: 900, fontSize: 14, fill: TINTA };
  return (
    <svg className="canal-figura tol-figura" viewBox="0 0 300 160" role="img" aria-label={`${forma} de base ${base} ${unidad} y altura ${altura} ${unidad}`}>
      <rect x="2" y="2" width="296" height="156" rx="16" fill="#fffaf0" stroke={TINTA} strokeWidth="2" />
      <polygon points={puntos.map((p) => p.join(',')).join(' ')} fill="#ffe08a" stroke={TINTA} strokeWidth="3" strokeLinejoin="round" />
      {forma !== 'rectangulo' && <path d={`M${xAltura} ${y0} V${y0 - h}`} stroke={TINTA} strokeWidth="2.5" strokeDasharray="6 5" />}
      <path d={`M${xAltura} ${y0 - 10} h${forma === 'rectangulo' ? -10 : 10} v10`} fill="none" stroke={TINTA} strokeWidth="1.5" />
      <text x={x0 + w / 2} y={y0 + 20} textAnchor="middle" {...etq}>base {base} {unidad}</text>
      {/* La altura se escribe afuera, a la derecha de la figura, con una flechita punteada hasta su línea. */}
      <path d={`M${xAltura + 4} ${y0 - h / 2} H${derecha + 8}`} stroke={TINTA} strokeWidth="1.2" strokeDasharray="2 3" />
      <text x={derecha + 12} y={y0 - h / 2 + 5} {...etq}>altura {altura} {unidad}</text>
    </svg>
  );
}

/** Cuadrícula de 100 con `valor` cuadritos pintados (por ciento = de cada 100). */
function Porcentaje({ valor }) {
  return (
    <figure className="nev-cuadricula">
      <div className="nev-cien tol-cien" aria-hidden="true">{Array.from({ length: 100 }, (_, i) => <i key={i} className={i < valor ? 'si' : undefined} />)}</div>
      <figcaption className="etq">{valor} %</figcaption>
    </figure>
  );
}

/** Tarjeta de "Recuerda" con una equivalencia de unidades. */
function Equivalencia({ texto }) {
  return <p className="tol-recuerda"><small>Recuerda</small><b>{texto}</b></p>;
}

const PUNTOS_DADO = {
  1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[26, 26], [50, 50], [74, 74]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]],
  6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]],
};

/** Dados con sus caras (lanzamientos de un experimento). */
function Dados({ caras }) {
  return (
    <div className="tol-dados" role="img" aria-label={`Dados: ${caras.join(', ')}`}>
      {caras.map((c, i) => (
        <svg key={i} viewBox="0 0 100 100" width="44" height="44" aria-hidden="true">
          <rect x="6" y="6" width="88" height="88" rx="16" fill="#fff" stroke={TINTA} strokeWidth="5" />
          {PUNTOS_DADO[c].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="8.5" fill={c === 1 ? '#e4572e' : TINTA} />)}
        </svg>
      ))}
    </div>
  );
}

/** Dibuja el apoyo visual de un ejercicio de Tolantongo (o nada en los niveles abstractos sin dibujo). */
export function VisualTolantongo({ visual }) {
  if (!visual) return null;
  let dibujo = null;
  switch (visual.tipo) {
    case 'cifras': dibujo = <Cifras {...visual} />; break;
    case 'plano': dibujo = <Plano {...visual} />; break;
    case 'circulo': dibujo = <Circulo {...visual} />; break;
    case 'figura_area': dibujo = <FiguraArea {...visual} />; break;
    case 'porcentaje': dibujo = <Porcentaje {...visual} />; break;
    case 'equivalencia': dibujo = <Equivalencia {...visual} />; break;
    case 'dados': dibujo = <Dados {...visual} />; break;
    default: return <VisualNevado visual={visual} />; // letreros, postes, tiras, tablas, barras y repartos se comparten
  }
  return <div className="visual-canal visual-cdmx visual-fes visual-nevado visual-tolantongo">{dibujo}</div>;
}
