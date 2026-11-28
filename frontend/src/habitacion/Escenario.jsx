import { useEffect, useId, useRef, useState } from 'react';
import { rutaIlustracion } from './tema.js';
import Ajolote from '../componentes/Ajolote.jsx';
import { caja, valido, posicionMascota } from './geometria.js';
import { usePaseo, useReducirMovimiento } from './paseo.js';

export const recurso = (ruta, noche = false) => `${import.meta.env.BASE_URL}habitacion/${rutaIlustracion(ruta, noche)}`;

// Cuánto dura cada animación (ms). Mientras dura, Mix no pasea.
export const DURACION_EFECTO = { alimentar: 2300, limpiar: 2500, jugar: 1000, tocar: 700, despertar: 1500 };
const FRASES_TOCAR = ['¡Hola!', '¡Jiji, cosquillas!', '¿Jugamos?', '¡Me gusta mi cuarto!', '¡Aquí estoy!'];

/** Cara de Mix según lo que está pasando (de más a menos importante). */
export function caraDe({ fase, dormido, efecto, interes, reaccion, animo }) {
  if (fase === 'bostezo') return 'bostezo';
  if (fase === 'acostandose') return 'feliz';
  if (dormido || (reaccion || animo) === 'dormido') return 'dormido';
  if (efecto === 'alimentar') return 'comiendo';
  if (efecto === 'limpiar' || efecto === 'despertar' || efecto === 'tocar') return 'contento';
  if (efecto === 'jugar') return 'celebrando';
  if (interes) return 'curioso';
  return ['hambriento', 'cansado'].includes(reaccion || animo) ? 'curioso' : 'feliz';
}

const Destello = ({ fill = '#ffffff', stroke = 'var(--st-naranja)' }) => <path d="M0 -13 L4 -4 L13 0 L4 4 L0 13 L-4 4 L-13 0 L-4 -4 Z" fill={fill} stroke={stroke} strokeWidth="2"/>;

function Destellos({ x, y, retraso = 0 }) {
  return <g transform={`translate(${x} ${y})`}>
    {Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return <g key={i} className="hab-destello" style={{ '--dx': `${Math.cos(a) * 100}px`, '--dy': `${Math.sin(a) * 85}px`, animationDelay: `${retraso + i % 3 * 60}ms` }}><Destello/></g>; })}
  </g>;
}

/** Lo que se ve alrededor de Mix en cada cuidado. (x, y) son sus pies; a su ancho. */
function Efecto({ tipo, x, y, a, idVidrio, paredes, ancho = 960, alto = 760 }) {
  const boca = { x, y: y - a * 0.2 }, centroMix = { x, y: y - a * 0.45 };
  if (tipo === 'alimentar') return <g pointerEvents="none">
    <g transform={`translate(${boca.x} ${boca.y})`}>
      <g className="hab-ef-comida"><image href={recurso('iconos/alimentar.svg')} x="-26" y="-26" width="52" height="52"/></g>
      {Array.from({ length: 6 }, (_, i) => <circle key={i} className="hab-ef-chispa" r="4" fill="#E0A526" stroke="var(--st-tinta)" strokeWidth="1.5"
        style={{ '--dx': `${(i - 2.5) * 22}px`, '--dy': `${-20 - (i % 3) * 14}px`, animationDelay: `${1150 + i * 40}ms` }}/>)}
    </g>
    <g transform={`translate(${x + a * 0.32} ${y - a * 0.75})`}>
      <path className="hab-ef-sube" d="M0 10 C-16 0 -10 -12 0 -4 C10 -12 16 0 0 10Z" fill="#FF6FA5" stroke="var(--st-tinta)" strokeWidth="2" style={{ animationDelay: '1350ms' }}/>
    </g>
  </g>;
  if (tipo === 'limpiar') return <g pointerEvents="none">
    <g clipPath={`url(#${idVidrio})`}><defs><clipPath id={idVidrio}><polygon points={paredes}/></clipPath></defs>
      <rect className="hab-ef-vidrio" x="-200" y="0" width="120" height={alto} fill="#ffffff" opacity=".45" transform="skewX(-20)"/>
    </g>
    <g transform={`translate(${centroMix.x} ${centroMix.y})`}>
      {Array.from({ length: 10 }, (_, i) => <g key={i} className="hab-ef-burbuja" style={{ '--dx': `${(i % 5 - 2) * 26}px`, '--dy': `${-110 - (i % 3) * 30}px`, animationDelay: `${150 + i * 110}ms` }}>
        <circle r={7 + (i % 3) * 3} fill="rgba(191,236,255,.35)" stroke="#ffffff" strokeWidth="2"/>
        <path d="M-3 -3 q2 -3 5 -3" stroke="#ffffff" strokeWidth="1.5" fill="none"/>
      </g>)}
      <g className="hab-ef-esponja"><image href={recurso('iconos/limpiar.svg')} x="-28" y="-28" width="56" height="56"/></g>
    </g>
    <Destellos x={centroMix.x} y={centroMix.y - 10} retraso={1500}/>
  </g>;
  if (tipo === 'jugar') {
    const colores = ['#FF6FA5', '#FBBF24', '#4AA8FF', '#36C26B', '#A78BFA', '#FF9F6B'];
    return <g pointerEvents="none">
      <g transform={`translate(${x + a * 0.55} ${y - 18})`}>
        <g className="hab-ef-pelota"><circle r="18" fill="#FF6FA5" stroke="var(--st-tinta)" strokeWidth="2.5"/><path d="M-18 0 Q0 -10 18 0 M0 -18 Q8 0 0 18" fill="none" stroke="#fff" strokeWidth="3"/></g>
      </g>
      <g transform={`translate(${centroMix.x} ${centroMix.y - 30})`}>
        {Array.from({ length: 14 }, (_, i) => { const ang = -Math.PI / 2 + (i - 6.5) * 0.22; return <rect key={i} className="hab-ef-confeti" x="-4" y="-7" width="8" height="14" rx="2" fill={colores[i % colores.length]}
          style={{ '--dx': `${Math.cos(ang) * (120 + (i % 4) * 25)}px`, '--dy': `${Math.sin(ang) * (110 + (i % 3) * 30)}px`, '--giro': `${(i % 2 ? 1 : -1) * (200 + i * 20)}deg`, animationDelay: `${(i % 4) * 40}ms` }}/>; })}
      </g>
    </g>;
  }
  if (tipo === 'despertar') return <rect className="hab-ef-sol" x="0" y="0" width={ancho} height={alto} fill="url(#hab-sol)" pointerEvents="none"/>;
  return null;
}

export default function Escenario({ catalogo, objetos, seleccionado, seleccionar, cambiar, editar, bloqueado, animo, reaccion, avisar, traje, accesorios = [], mundosSuperados = 0, objetivo, dormido = false, accion = null, noche = false, fondo = null, paseo = true, interactivo = true }) {
  const svg = useRef(null);
  const arrastre = useRef(null);
  const idVidrio = `vidrio-${useId().replace(/:/g, '')}`;
  const reducir = useReducirMovimiento();
  const mapa = Object.fromEntries(catalogo.stickers.map(s => [s.id, s]));
  const e = catalogo.escenario;
  // Cualquier cama del catálogo (la del acuario o la de otra habitación) sirve para dormir.
  const cama = objetos.find(o=>mapa[o.stickerId]?.cama);
  const enCama = dormido && cama ? posicionMascota(e, cama, mapa[cama.stickerId], true) : null;

  // Animación del momento: un cuidado (viene de la pantalla), un toque a Mix o despertar.
  const [efecto, setEfecto] = useState(null);
  const lanzar = (tipo) => setEfecto(v => ({ tipo, n: (v?.n || 0) + 1 }));
  useEffect(() => { if (accion?.tipo) lanzar(accion.tipo); }, [accion?.n]);
  useEffect(() => {
    if (!efecto) return undefined;
    const t = setTimeout(() => setEfecto(null), DURACION_EFECTO[efecto.tipo] || 1500);
    return () => clearTimeout(t);
  }, [efecto?.n]);

  // Dormir: camina a la cama, bosteza y se duerme. Despertar: se estira y entra el sol.
  const [fase, setFase] = useState(null);
  const antes = useRef(dormido);
  useEffect(() => {
    if (antes.current === dormido) return;
    antes.current = dormido;
    if (dormido) { setEfecto(null); setFase('acostandose'); }
    else { setFase(null); lanzar('despertar'); }
  }, [dormido]);

  const p = usePaseo({ escenario: e, objetos, mapa, destino: enCama, activo: paseo && !reducir && !editar && !dormido && !efecto && !fase });
  useEffect(() => {
    if (fase === 'acostandose' && !p.caminando) setFase('bostezo');
    if (fase !== 'bostezo') return undefined;
    const t = setTimeout(() => setFase(null), reducir ? 0 : 1000);
    return () => clearTimeout(t);
  }, [fase, p.caminando]);

  const punto = ev => {
    const matriz = svg.current?.getScreenCTM();
    if (!matriz) return null;
    const pt = svg.current.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
    return pt.matrixTransform(matriz.inverse());
  };
  function empezar(ev, o) {
    if (!editar || bloqueado || (ev.pointerType === 'mouse' && ev.button !== 0) || arrastre.current) return;
    const pt = punto(ev); if (!pt) return;
    ev.preventDefault(); ev.stopPropagation(); seleccionar(o.stickerId);
    arrastre.current = { id: ev.pointerId, original: o, dx: pt.x - o.x, dy: pt.y - o.y, actual: o };
    svg.current.setPointerCapture(ev.pointerId);
  }
  function mover(ev) {
    const a = arrastre.current;
    if (!a || a.id !== ev.pointerId) return;
    const pt = punto(ev); if (!pt) return;
    const siguiente = { ...a.original, x: Math.round(pt.x - a.dx), y: Math.round(pt.y - a.dy) };
    if (!valido(siguiente, mapa[siguiente.stickerId], e)) return;
    a.actual = siguiente; cambiar(siguiente);
  }
  function terminar(ev, cancelar = false) {
    const a = arrastre.current; if (!a || a.id !== ev.pointerId) return;
    arrastre.current = null;
    if (cancelar) cambiar(a.original);
    else if (a.actual.x !== a.original.x || a.actual.y !== a.original.y) avisar('¡Me gusta cómo queda!');
    if (svg.current.hasPointerCapture(ev.pointerId)) svg.current.releasePointerCapture(ev.pointerId);
  }
  function dibujar(o) {
    const s = mapa[o.stickerId]; if (!s) return null;
    const b = caja(o, s);
    return <g key={o.stickerId} onPointerDown={ev => empezar(ev, o)} className={editar && !bloqueado ? 'hab-arrastrable' : ''}>
      <image href={recurso(s.imagen, noche)} {...b} draggable="false" />
      {editar && seleccionado === o.stickerId && <g pointerEvents="none"><rect {...b} rx="12" fill="none" stroke="var(--st-tinta)" strokeWidth="3" strokeDasharray="9 6"/><circle cx={o.x} cy={o.y} r="7" fill="var(--st-naranja)" stroke="white" strokeWidth="2"/></g>}
    </g>;
  }

  const tocable = interactivo && !editar && !dormido && !bloqueado && !fase;
  function tocar() {
    if (!tocable || efecto) return;
    lanzar('tocar');
    avisar?.(FRASES_TOCAR[Math.floor(Math.random() * FRASES_TOCAR.length)]);
  }
  const estado = caraDe({ fase, dormido, efecto: efecto?.tipo, interes: p.interes, reaccion, animo });
  const clase = ['hab-mix',
    p.caminando && 'hab-mix-camina',
    efecto?.tipo === 'limpiar' && 'hab-mix-sacude',
    efecto?.tipo === 'jugar' && 'hab-mix-salta',
    efecto?.tipo === 'tocar' && 'hab-mix-brinca',
    efecto?.tipo === 'despertar' && 'hab-mix-estira'].filter(Boolean).join(' ');
  const a = p.ancho;
  const paredes = [...e.paredIzquierda, ...e.paredDerecha].map(q => q.join(',')).join(' ');

  return <svg ref={svg} className={`hab-escenario ${editar ? 'hab-editar' : ''} ${noche ? 'hab-acuario-noche' : 'hab-acuario-dia'}`} viewBox={`0 0 ${e.ancho} ${e.alto}`} role="img" aria-label="Habitación isométrica del ajolote; usa también los controles de posición del editor" onPointerMove={mover} onPointerUp={ev=>terminar(ev)} onPointerCancel={ev=>terminar(ev,true)} onLostPointerCapture={ev=>terminar(ev,true)}>
    <defs><radialGradient id="hab-sol" cx="0.5" cy="0.3" r="0.7"><stop offset="0" stopColor="#FFE9A8" stopOpacity=".85"/><stop offset="1" stopColor="#FFD27A" stopOpacity="0"/></radialGradient></defs>
    <image href={recurso(fondo || e.imagen, noche)} width={e.ancho} height={e.alto} pointerEvents="none"/>
    {editar && seleccionado && mapa[seleccionado] && <polygon points={e[mapa[seleccionado].superficie].map(q=>q.join(',')).join(' ')} fill={noche ? "#80DEC2" : "#FDAB78"} fillOpacity=".18" stroke="var(--st-tinta)" strokeDasharray="10 7" strokeWidth="2" pointerEvents="none"/>}
    {objetos.filter(o=>mapa[o.stickerId]?.superficie !== 'suelo').map(dibujar)}
    {objetos.filter(o=>mapa[o.stickerId]?.superficie === 'suelo').map(dibujar)}
    <g ref={objetivo} pointerEvents={tocable ? 'auto' : 'none'} aria-label="Ajolote, destino de los cuidados" onClick={tocar} className={tocable ? 'hab-mix-tocable' : ''}>
      {/* Posición y tamaño con CSS para que camine con una transición (la posición no se guarda). */}
      <g className="hab-mix-pos" style={{ transform: `translate(${p.x - a / 2}px, ${p.y - a * 0.8}px) scale(${a / 200})`, transition: `transform ${p.duracion}ms ${p.caminando ? 'linear' : 'ease'}` }}>
        <g key={efecto?.tipo ? `${efecto.tipo}-${efecto.n}` : 'quieto'} className={clase}>
          <g transform={p.dir < 0 ? 'translate(200 0) scale(-1 1)' : undefined}>
            <Ajolote vivo estado={estado} tamano={200} traje={traje} accesorios={accesorios} mundosSuperados={mundosSuperados} />
          </g>
        </g>
      </g>
    </g>
    {efecto && !dormido && <g key={efecto.n}><Efecto tipo={efecto.tipo} x={p.x} y={p.y} a={a} idVidrio={idVidrio} paredes={paredes} ancho={e.ancho} alto={e.alto}/></g>}
  </svg>;
}
