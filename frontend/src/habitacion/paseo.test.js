import { describe, it, expect } from 'vitest';
import catalogo from '../../public/habitacion/catalogo.json';
import { obstaculos, puntoLibre, caminoLibre, siguienteDestino, cajaMix } from './paseo.js';
import { caraDe } from './Escenario.jsx';
import { caja } from './geometria.js';

const e = catalogo.escenario;
const mapa = Object.fromEntries(catalogo.stickers.map((s) => [s.id, s]));
const objetos = [{ stickerId: 'cama', x: 295, y: 454 }, { stickerId: 'tapete', x: 496, y: 570 }, { stickerId: 'librero', x: 635, y: 420 }, { stickerId: 'alga', x: 735, y: 492 }];
const semilla = (n = 1) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };

describe('Mix pasea sin quedar detrás de los muebles', () => {
  const obs = obstaculos(objetos, mapa);
  it('los tapetes no estorban y los muebles sí', () => {
    expect(obs.map((o) => o.o.stickerId)).toEqual(['cama', 'librero', 'alga']);
  });
  it('rechaza fuera del piso, en la base de un mueble o detrás de él', () => {
    expect(puntoLibre(480, 100, e, obs)).toBe(false);
    expect(puntoLibre(295, 454, e, obs)).toBe(false);
    expect(puntoLibre(635, 400, e, obs)).toBe(false);
    expect(puntoLibre(496, 600, e, obs)).toBe(true);
  });
  it('cada destino al azar es libre y alcanzable en línea recta', () => {
    const rnd = semilla(7);
    let pos = { x: 496, y: 600 };
    for (let i = 0; i < 40; i++) {
      const q = siguienteDestino(pos, e, objetos, mapa, rnd);
      if (!q) continue;
      expect(puntoLibre(q.x, q.y, e, obs)).toBe(true);
      expect(caminoLibre(pos, q, e, obs)).toBe(true);
      // si se cruza con un mueble, Mix queda delante (sus pies más abajo que la base)
      for (const { o, b } of obs) {
        const m = cajaMix(q.x, q.y);
        const cruzan = m.x < b.x + b.width && b.x < m.x + m.width && m.y < b.y + b.height && b.y < m.y + m.height;
        if (cruzan) expect(q.y).toBeGreaterThanOrEqual(o.y + 8);
      }
      pos = q;
    }
  });
  it('caja de un mueble y de Mix usan las mismas unidades del escenario', () => {
    expect(caja(objetos[0], mapa.cama).width).toBe(mapa.cama.anchoVisual);
    expect(cajaMix(480, 500).height).toBe(170);
  });
});

describe('Cara de Mix según lo que pasa', () => {
  it('dormir, bostezar, comer, bañarse, jugar y curiosear', () => {
    expect(caraDe({ fase: 'bostezo', dormido: true })).toBe('bostezo');
    expect(caraDe({ dormido: true, efecto: 'alimentar' })).toBe('dormido');
    expect(caraDe({ efecto: 'alimentar' })).toBe('comiendo');
    expect(caraDe({ efecto: 'limpiar' })).toBe('contento');
    expect(caraDe({ efecto: 'jugar' })).toBe('celebrando');
    expect(caraDe({ interes: true, animo: 'feliz' })).toBe('curioso');
    expect(caraDe({ animo: 'hambriento' })).toBe('curioso');
    expect(caraDe({ animo: 'feliz' })).toBe('feliz');
  });
});
