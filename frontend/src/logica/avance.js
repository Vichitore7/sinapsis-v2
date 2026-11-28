// Semáforo del panel "Avance" del profesor (app/actividades.py → avance_aula). El estado lo decide el backend;
// aquí solo se traduce a color, nombre y marca. La marca (letra/símbolo) va junto al color para que se entienda
// sin distinguir colores.
//   nuevo      → blanco    (todavía no intenta problemas de ese módulo)
//   dificultad → rojo      (necesita refuerzo)
//   comprende  → amarillo  (aprendiendo)
//   domina     → verde     (dominado)

export const ESTADOS = [
  { id: 'nuevo', color: 'blanco', nombre: 'Nuevo', descripcion: 'Todavía no lo practica', marca: '–' },
  { id: 'dificultad', color: 'rojo', nombre: 'Necesita refuerzo', descripcion: 'Se le dificulta', marca: '!' },
  { id: 'comprende', color: 'amarillo', nombre: 'Aprendiendo', descripcion: 'Lo está comprendiendo', marca: '~' },
  { id: 'domina', color: 'verde', nombre: 'Dominado', descripcion: 'Lo domina', marca: '✓' },
];

const POR_ID = Object.fromEntries(ESTADOS.map((e) => [e.id, e]));

/** El estado visual de un estado del backend. Lo desconocido se muestra como "nuevo" (blanco). */
export function estadoVisual(id) {
  return POR_ID[id] || POR_ID.nuevo;
}

/** Clase CSS del color (styles/avance.css). */
export function claseSemaforo(id) {
  return `sem-${estadoVisual(id).color}`;
}

/** Para las barras de un alumno: cómo resolvió sus problemas de cada módulo. */
export const RESULTADOS = [
  { id: 'a_la_primera', nombre: 'A la primera', clase: 'sem-verde' },
  { id: 'con_ayuda', nombre: 'Con ayuda de Mix', clase: 'sem-amarillo' },
  { id: 'sin_resolver', nombre: 'Sin resolver', clase: 'sem-rojo' },
];

/** Texto del detalle de una celda (tooltip y lector de pantalla). */
export function detalleCelda(celda) {
  if (!celda || celda.estado === 'nuevo' || !celda.problemas) return 'Todavía no intenta problemas de este módulo.';
  const partes = [`${celda.problemas} problema${celda.problemas === 1 ? '' : 's'} intentado${celda.problemas === 1 ? '' : 's'}`,
    `${celda.a_la_primera} a la primera`, `${celda.con_ayuda} con ayuda de Mix`, `${celda.sin_resolver} sin resolver`];
  return `${partes.join(' · ')}.${celda.error_frecuente ? ` Error frecuente: ${celda.error_frecuente}.` : ''}`;
}

/** "Ana, Beto y Zoe" (para frases como "Estos 3 alumnos…"). */
export function listaNombres(nombres) {
  if (nombres.length <= 1) return nombres.join('');
  return `${nombres.slice(0, -1).join(', ')} y ${nombres[nombres.length - 1]}`;
}
