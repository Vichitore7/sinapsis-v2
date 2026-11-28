import { describe, expect, it } from 'vitest';
import { ESTADOS, claseSemaforo, detalleCelda, estadoVisual, listaNombres } from './avance.js';

describe('semáforo del panel Avance', () => {
  it('cada estado del backend tiene su color', () => {
    expect(estadoVisual('nuevo').color).toBe('blanco');
    expect(estadoVisual('dificultad').color).toBe('rojo');
    expect(estadoVisual('comprende').color).toBe('amarillo');
    expect(estadoVisual('domina').color).toBe('verde');
    expect(claseSemaforo('dificultad')).toBe('sem-rojo');
  });

  it('las etiquetas son las de la leyenda', () => {
    expect(ESTADOS.map((e) => e.nombre)).toEqual(['Nuevo', 'Necesita refuerzo', 'Aprendiendo', 'Dominado']);
  });

  it('lo desconocido se ve como nuevo (blanco), nunca como un color de resultado', () => {
    expect(estadoVisual(undefined).id).toBe('nuevo');
    expect(claseSemaforo('raro')).toBe('sem-blanco');
  });

  it('cada estado tiene una marca distinta para no depender solo del color', () => {
    expect(new Set(ESTADOS.map((e) => e.marca)).size).toBe(ESTADOS.length);
  });

  it('el detalle de una celda dice los conteos y el error frecuente', () => {
    expect(detalleCelda({ estado: 'nuevo', problemas: 0 })).toMatch(/Todavía no/);
    expect(detalleCelda({ estado: 'dificultad', problemas: 3, a_la_primera: 0, con_ayuda: 1, sin_resolver: 2, error_frecuente: 'sumó en lugar de multiplicar' }))
      .toBe('3 problemas intentados · 0 a la primera · 1 con ayuda de Mix · 2 sin resolver. Error frecuente: sumó en lugar de multiplicar.');
  });

  it('junta nombres en una frase', () => {
    expect(listaNombres(['Ana'])).toBe('Ana');
    expect(listaNombres(['Ana', 'Beto', 'Zoe'])).toBe('Ana, Beto y Zoe');
  });
});
