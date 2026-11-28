// Mix pasea por el piso de su habitación. Solo es presentación: la posición no se guarda en el servidor.
//
// Mix se dibuja encima de todos los stickers, así que nunca debe quedar "detrás" de un mueble:
// solo camina por zonas donde, si se cruza con un mueble, Mix queda delante (sus pies más abajo que la base del mueble).
import { useEffect, useRef, useState } from 'react';
import { caja, centro, dentro } from './geometria.js';

export const ANCHO_MIX = 170;
const VELOCIDAD = 120; // px del escenario por segundo

// Los tapetes son planos: se puede caminar encima.
const esPlano = (s) => /tapete/.test(s.id);

export function obstaculos(objetos, mapa) {
  return objetos
    .filter((o) => mapa[o.stickerId]?.superficie === 'suelo' && !esPlano(mapa[o.stickerId]))
    .map((o) => ({ o, b: caja(o, mapa[o.stickerId]) }));
}

/** Caja que ocupa Mix con los pies en (x, y). */
export const cajaMix = (x, y, a = ANCHO_MIX) => ({ x: x - a / 2, y: y - a * 0.8, width: a, height: a });
const chocan = (p, q) => p.x < q.x + q.width && q.x < p.x + p.width && p.y < q.y + q.height && q.y < p.y + p.height;

/** ¿Mix puede pararse aquí? Dentro del piso (con margen), fuera de la base de los muebles y nunca detrás de uno. */
export function puntoLibre(x, y, escenario, obs, a = ANCHO_MIX) {
  const margen = [[0, 0], [-a * 0.3, 0], [a * 0.3, 0], [0, -a * 0.12], [0, a * 0.12]];
  if (!margen.every(([dx, dy]) => dentro(x + dx, y + dy, escenario.suelo))) return false;
  const yo = cajaMix(x, y, a);
  return obs.every(({ o, b }) => {
    const enLaBase = Math.abs(x - o.x) < b.width * 0.42 && Math.abs(y - o.y) < b.width * 0.22;
    const detras = y < o.y + 8 && chocan(yo, b);
    return !enLaBase && !detras;
  });
}

/** El camino en línea recta también debe estar libre (se revisa cada 20 px; el arranque puede estar ocupado). */
export function caminoLibre(desde, hasta, escenario, obs, a = ANCHO_MIX) {
  const d = Math.hypot(hasta.x - desde.x, hasta.y - desde.y);
  const pasos = Math.max(1, Math.ceil(d / 20));
  for (let i = 1; i <= pasos; i++) {
    const t = i / pasos;
    if (d * t < 40) continue;
    if (!puntoLibre(desde.x + (hasta.x - desde.x) * t, desde.y + (hasta.y - desde.y) * t, escenario, obs, a)) return false;
  }
  return true;
}

/** Punto al azar dentro del rombo del piso ([izquierda, arriba, derecha, abajo]). */
export function puntoAlAzar(suelo, rnd = Math.random) {
  const [L, T, R] = suelo;
  const u = 0.12 + rnd() * 0.76, v = 0.12 + rnd() * 0.76;
  return { x: Math.round(T[0] + u * (R[0] - T[0]) + v * (L[0] - T[0])), y: Math.round(T[1] + u * (R[1] - T[1]) + v * (L[1] - T[1])) };
}

/** Algo interesante para visitar: una planta (la huele) o algo de la pared (lo mira). */
export function interesantes(objetos, mapa) {
  return objetos.flatMap((o) => {
    const s = mapa[o.stickerId];
    if (!s) return [];
    if (s.categoria === 'plantas' && s.superficie === 'suelo') return [{ x: o.x + (o.x < 480 ? 70 : -70), y: o.y + 34, mira: o.x }];
    if (s.superficie === 'paredIzquierda') return [{ x: o.x + 40, y: o.y + 290, mira: o.x }];
    if (s.superficie === 'paredDerecha') return [{ x: o.x - 40, y: o.y + 290, mira: o.x }];
    return [];
  });
}

/** Todos los lugares libres del piso (cuadrícula de 20 px). */
export function puntosLibres(escenario, obs, paso = 20) {
  const xs = escenario.suelo.map((q) => q[0]), ys = escenario.suelo.map((q) => q[1]);
  const libres = [];
  for (let x = Math.min(...xs); x <= Math.max(...xs); x += paso)
    for (let y = Math.min(...ys); y <= Math.max(...ys); y += paso)
      if (puntoLibre(x, y, escenario, obs)) libres.push({ x, y });
  return libres;
}

/** El lugar libre más cercano (por ejemplo, al despertar en la cama o si le pusieron un mueble encima). */
export function lugarCercano(pos, escenario, objetos, mapa) {
  const obs = obstaculos(objetos, mapa);
  if (puntoLibre(pos.x, pos.y, escenario, obs)) return { x: pos.x, y: pos.y };
  let mejor = null, d = Infinity;
  for (const q of puntosLibres(escenario, obs)) {
    const dq = Math.hypot(q.x - pos.x, q.y - pos.y);
    if (dq < d) { d = dq; mejor = q; }
  }
  return mejor;
}

export function siguienteDestino(pos, escenario, objetos, mapa, rnd = Math.random) {
  const obs = obstaculos(objetos, mapa);
  // Si está en un lugar ocupado, primero sale al lugar libre más cercano.
  if (!puntoLibre(pos.x, pos.y, escenario, obs)) return lugarCercano(pos, escenario, objetos, mapa);
  if (rnd() < 0.3) {
    const opciones = interesantes(objetos, mapa).filter((p) => puntoLibre(p.x, p.y, escenario, obs) && caminoLibre(pos, p, escenario, obs));
    if (opciones.length) return { ...opciones[Math.floor(rnd() * opciones.length)], interes: true };
  }
  for (let i = 0; i < 24; i++) {
    const p = puntoAlAzar(escenario.suelo, rnd);
    if (Math.hypot(p.x - pos.x, p.y - pos.y) > 80 && puntoLibre(p.x, p.y, escenario, obs) && caminoLibre(pos, p, escenario, obs)) return p;
  }
  // Cuarto lleno: escoge entre los pocos lugares libres a los que sí puede llegar.
  const opciones = puntosLibres(escenario, obs).filter((q) => Math.hypot(q.x - pos.x, q.y - pos.y) > 40 && caminoLibre(pos, q, escenario, obs));
  return opciones.length ? opciones[Math.floor(rnd() * opciones.length)] : null;
}

export function useReducirMovimiento() {
  const [reducir, setReducir] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!media) return;
    const cambio = () => setReducir(media.matches);
    media.addEventListener?.('change', cambio);
    return () => media.removeEventListener?.('change', cambio);
  }, []);
  return reducir;
}

/**
 * Posición de Mix en el escenario.
 * - `destino` (la cama al dormir) manda: camina hasta ahí; si ya estaba dormido al abrir, aparece directo.
 * - Si `activo`, cada 3 a 8 s escoge otro lugar libre y camina hasta él.
 * Regresa { x, y, ancho, duracion, caminando, dir, interes }.
 */
export function usePaseo({ escenario, objetos, mapa, activo, destino }) {
  const [inicio] = useState(() => destino || { ...(lugarCercano(centro(escenario.suelo), escenario, objetos, mapa) || centro(escenario.suelo)), ancho: ANCHO_MIX });
  const [p, setP] = useState({ x: inicio.x, y: inicio.y, ancho: inicio.ancho, duracion: 0, caminando: false, dir: 1, interes: false });
  const actual = useRef(p);
  actual.current = p;
  const datos = useRef({ objetos, mapa });
  datos.current = { objetos, mapa };
  const llegada = useRef(null);

  function caminarA(q, ancho, interes = false) {
    const de = actual.current;
    const d = Math.hypot(q.x - de.x, q.y - de.y);
    const duracion = d < 2 ? 0 : Math.round(Math.max(500, (d / VELOCIDAD) * 1000));
    const dir = Math.abs((q.mira ?? q.x) - de.x) < 4 ? de.dir : (q.mira ?? q.x) < de.x ? -1 : 1;
    clearTimeout(llegada.current);
    setP({ x: q.x, y: q.y, ancho, duracion, caminando: duracion > 0, dir, interes: false });
    llegada.current = setTimeout(() => setP((v) => ({ ...v, caminando: false, interes })), duracion);
    return duracion;
  }

  // Ir a la cama (o salir de ella al despertar).
  const primera = useRef(true);
  const clave = destino ? `${destino.x},${destino.y},${destino.ancho}` : '';
  useEffect(() => {
    if (primera.current) { primera.current = false; return; }
    if (destino) caminarA(destino, destino.ancho);
    else setP((v) => ({ ...v, ancho: ANCHO_MIX, duracion: 400, caminando: false, interes: false }));
  }, [clave]);

  // Paseo libre.
  useEffect(() => {
    if (!activo || destino) return undefined;
    let espera;
    const programar = (ms) => { espera = setTimeout(paso, ms); };
    function paso() {
      if (typeof document !== 'undefined' && document.hidden) return programar(2000);
      const { objetos: o, mapa: m } = datos.current;
      const q = siguienteDestino(actual.current, escenario, o, m);
      const dur = q ? caminarA(q, ANCHO_MIX, !!q.interes) : 0;
      programar(dur + (q?.interes ? 2600 : 0) + 3000 + Math.random() * 5000);
    }
    programar(1500 + Math.random() * 2500);
    return () => { clearTimeout(espera); clearTimeout(llegada.current); setP((v) => (v.caminando ? { ...v, caminando: false } : v)); };
  }, [activo, !!destino, escenario]);

  useEffect(() => () => clearTimeout(llegada.current), []);
  return p;
}
