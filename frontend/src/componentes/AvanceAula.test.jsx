import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { GraficasAvance, GruposRefuerzo, NecesitanAtencion, TablaSemaforo } from './AvanceAula.jsx';
import { NuevaActividad } from './ActividadesProfe.jsx';

const celda = (estado, extra = {}) => ({ estado, frase: '', problemas: 0, a_la_primera: 0, con_ayuda: 0, sin_resolver: 0,
  error_frecuente: null, error_id: null, le_ha_funcionado: [], ...extra });

// La misma forma que regresa GET /aulas/{id}/avance.
const DATOS = {
  aula: { id: 1, nombre: '5.º B', nivel: 'Primaria • 5°' },
  modulos: [{ id: 'multiplicacion', nombre: 'Multiplicación' }, { id: 'fracciones', nombre: 'Fracciones' }],
  alumnos: [
    { id: 1, apodo: 'Luna', usuario: 'luna', resumen: { tareas: 2, entregadas: 0, a_la_primera: 1, con_ayuda: 1, sin_corregir: 2, errores: [{ id: 'sumo', texto: 'sumó en lugar de multiplicar', veces: 4 }] },
      modulos: { multiplicacion: celda('comprende', { problemas: 3, a_la_primera: 1, con_ayuda: 1, sin_resolver: 1, error_frecuente: 'sumó en lugar de multiplicar' }), fracciones: celda('dificultad', { problemas: 2, sin_resolver: 2 }) },
      avisos: [{ tipo: 'repite_error', texto: 'Repite: sumó en lugar de multiplicar (4 veces)' }] },
    { id: 2, apodo: 'Teo', usuario: 'teo', resumen: { tareas: 2, entregadas: 1, a_la_primera: 3, con_ayuda: 0, sin_corregir: 0, errores: [] },
      modulos: { multiplicacion: celda('domina', { problemas: 3, a_la_primera: 3 }), fracciones: celda('nuevo') }, avisos: [] },
  ],
  grupo: {
    por_modulo: [{ modulo: 'multiplicacion', nombre: 'Multiplicación', nuevo: 0, dificultad: 0, comprende: 1, domina: 1 },
      { modulo: 'fracciones', nombre: 'Fracciones', nuevo: 1, dificultad: 1, comprende: 0, domina: 0 }],
    con_problemas: [{ modulo: 'multiplicacion', nombre: 'Multiplicación', alumnos: [] }, { modulo: 'fracciones', nombre: 'Fracciones', alumnos: [{ id: 1, apodo: 'Luna' }] }],
    errores_comunes: [{ id: 'sumo', texto: 'sumó en lugar de multiplicar', veces: 4, alumnos: 1 }],
  },
  atencion: [{ id: 1, apodo: 'Luna', avisos: [{ tipo: 'repite_error', texto: 'Repite: sumó en lugar de multiplicar (4 veces)' }] }],
  grupos_refuerzo: [{ id: 'modulo:fracciones', tipo: 'modulo', modulo: 'fracciones', modulo_nombre: 'Fracciones', error_id: null, error: null,
    alumnos: [{ id: 1, apodo: 'Luna' }], titulo_sugerido: 'Refuerzo: fracciones', problemas: [] }],
  umbrales: { repite_error_min: 3, ayuda_proporcion: 0.6, ayuda_min_resueltos: 3, dias_sin_actividad: 7 },
};
const nada = () => {};

describe('panel Avance del aula', () => {
  it('la tabla pinta cada celda con el color de su estado y la leyenda arriba', () => {
    const html = renderToStaticMarkup(<TablaSemaforo datos={DATOS} onAlumno={nada} />);
    expect(html.indexOf('Necesita refuerzo')).toBeLessThan(html.indexOf('<table'));  // leyenda antes de la tabla
    expect(html).toContain('sem-celda sem-amarillo');  // Luna · multiplicación
    expect(html).toContain('sem-celda sem-rojo');      // Luna · fracciones
    expect(html).toContain('sem-celda sem-verde');     // Teo · multiplicación
    expect(html).toContain('sem-celda sem-blanco');    // Teo · fracciones (nuevo)
    expect(html).toContain('3 problemas intentados · 1 a la primera · 1 con ayuda de Mix · 1 sin resolver');
    expect(html.indexOf('Luna')).toBeLessThan(html.indexOf('Teo'));  // en el orden que manda el backend (alfabético)
  });

  it('las gráficas del grupo muestran los números y quiénes tienen problemas', () => {
    const html = renderToStaticMarkup(<GraficasAvance datos={DATOS} onAlumno={nada} />);
    expect(html).toContain('Todo el grupo');
    expect(html).toContain('comp-seg sem-rojo');
    expect(html).toMatch(/Tienen problemas en/);
    expect(html).toContain('sumó en lugar de multiplicar');
  });

  it('los avisos dicen el motivo y los grupos ofrecen el refuerzo', () => {
    expect(renderToStaticMarkup(<NecesitanAtencion datos={DATOS} onAlumno={nada} />)).toContain('Repite: sumó en lugar de multiplicar (4 veces)');
    const html = renderToStaticMarkup(<GruposRefuerzo datos={DATOS} aula={DATOS.aula} onAsignado={nada} />);
    expect(html).toContain('Asignar refuerzo');
    expect(html).toContain('Fracciones');
  });

  it('"Asignar refuerzo" abre el formulario prellenado y solo para esos alumnos', () => {
    const html = renderToStaticMarkup(<NuevaActividad aulaId={1} nivel="Primaria • 5°" onCreada={nada} onCancelar={nada}
      inicial={{ titulo: 'Refuerzo: multiplicación', modulos: ['multiplicacion'], problemas: [{ a: '6', op: '×', b: '7' }],
        alumnos: [{ id: 1, apodo: 'Luna' }, { id: 3, apodo: 'Sol' }] }} />);
    expect(html).toContain('Nuevo refuerzo');
    expect(html).toContain('Solo para estos 2 alumnos');
    expect(html).toContain('value="Refuerzo: multiplicación"');
    expect(html).toContain('6 × 7');
    expect(html).toMatch(/aria-pressed="true"[^>]*>.*Multiplicación/);
  });
});
