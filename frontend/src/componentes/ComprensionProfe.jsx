// Comprensión por tema (profesor), con lo que cada alumno resolvió en las ACTIVIDADES del aula (escaneadas y
// revisadas por Mix). La categoría la decide el código (app/actividades.py), nunca el modelo:
//   dificultad → comprende → domina   (orden de menos a más; rampa azul de un solo tono, validada para daltonismo)
// Solo apodos, sin rankings: los alumnos van en orden alfabético.
import { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../api.js';
import I from './IconosUI.jsx';

export const CATEGORIAS = [
  { id: 'dificultad', nombre: 'Se le dificulta', corto: 'Dificultad' },
  { id: 'comprende', nombre: 'Lo comprende', corto: 'Comprende' },
  { id: 'domina', nombre: 'Lo domina', corto: 'Domina' },
];

/** Para la caja "Tutor sugiere" del panel: una frase corta con lo más importante de ese alumno. */
export function sugerenciaCorta(alumno, temas) {
  if (!alumno) return null;
  const nombre = Object.fromEntries(temas.map((t) => [t.concepto, t.nombre]));
  const de = (cat) => Object.entries(alumno.temas).filter(([, v]) => v.categoria === cat).map(([c]) => nombre[c] || c);
  const dif = de('dificultad');
  const comp = Object.entries(alumno.temas).filter(([, v]) => v.frase === 'No lo termina de comprender').map(([c]) => nombre[c] || c);
  const dom = de('domina');
  if (dif.length) return `Reforzar ${dif.join(', ')}: todavía se le dificulta.`;
  if (comp.length) return `Practicar ${comp.join(', ')}: lo está comprendiendo, pero le falta corregir algunos.`;
  if (dom.length) return `Domina ${dom.join(', ')}: dale un reto mayor o pídele que lo explique al grupo.`;
  if (Object.keys(alumno.temas).length) return 'Va comprendiendo lo que ha resuelto en las actividades.';
  return null;
}

/** Barras apiladas horizontales, una por fila, con el número dentro de cada segmento y una leyenda.
 *  La usan la gráfica de comprensión (rampa azul) y el panel Avance (semáforo).
 *  - categorias: [{ id, nombre, clase }]   (clase = color del segmento y de la muestra de la leyenda)
 *  - filas: [{ clave, nombre, conteo: {id: n}, quienes?: {id: [apodos]} }]
 *  - activa / onSegmento: opcional, para filtrar por categoría al hacer clic.
 *  - unidad: qué cuenta cada barra si no hay `quienes` ("alumno", "problema").
 *  - vacio: texto para una fila sin nada. */
export function BarrasApiladas({ categorias, filas, activa = null, onSegmento, unidad = 'alumno', vacio = 'Sin datos todavía' }) {
  const [tip, setTip] = useState(null);
  const caja = useRef(null);
  const total = (f) => categorias.reduce((n, c) => n + (f.conteo[c.id] || 0), 0);
  const maximo = Math.max(1, ...filas.map(total));
  const mostrar = (e, texto) => {
    const r = caja.current?.getBoundingClientRect();
    const m = e.currentTarget.getBoundingClientRect();
    if (r) setTip({ texto, x: m.left - r.left + m.width / 2, y: m.top - r.top });
  };
  const detalle = (f, c) => {
    const n = f.conteo[c.id];
    const quienes = f.quienes?.[c.id];
    return `${f.nombre} · ${c.nombre}: ${quienes?.length ? quienes.join(', ') : `${n} ${unidad}${n === 1 ? '' : 's'}`}`;
  };

  return (
    <div className="comp-grafica" ref={caja} onMouseLeave={() => setTip(null)}>
      {filas.map((f) => (
        <div key={f.clave} className="comp-fila">
          <span className="comp-tema">{f.nombre}</span>
          {total(f) === 0 ? <span className="cuerpo-sm texto-suave">{vacio}</span> : (
            <div className="comp-barra" style={{ width: `${(100 * total(f)) / maximo}%` }}>
              {categorias.map((c) => (f.conteo[c.id] || 0) > 0 && (
                <button key={c.id} type="button"
                  className={`comp-seg ${c.clase}${activa && activa !== c.id ? ' atenuado' : ''}`}
                  style={{ flexGrow: f.conteo[c.id] }}
                  aria-label={`${f.nombre}: ${c.nombre}, ${f.conteo[c.id]} ${unidad}(s)`}
                  onMouseEnter={(e) => mostrar(e, detalle(f, c))}
                  onFocus={(e) => mostrar(e, detalle(f, c))}
                  onBlur={() => setTip(null)}
                  onClick={(e) => (onSegmento ? onSegmento(c.id) : mostrar(e, detalle(f, c)))}>
                  {f.conteo[c.id]}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
      {tip && <div className="comp-tip" role="status" style={{ left: tip.x, top: tip.y }}>{tip.texto}</div>}
      <div className="comp-leyenda" aria-hidden="true">
        {categorias.map((c) => <span key={c.id}><span className={`comp-muestra ${c.clase}`} /> {c.nombre}</span>)}
      </div>
    </div>
  );
}

/** Gráfica: por tema, cuántos alumnos están en cada categoría. Filtros por categoría y por alumno (apodo). */
export function GraficaComprension({ datos, onAlumno }) {
  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState(null);

  const alumnos = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return (datos?.alumnos || []).filter((a) => !q || a.apodo.toLowerCase().includes(q) || a.usuario.toLowerCase().includes(q));
  }, [datos, busqueda]);

  const filas = useMemo(() => (datos?.temas || []).map((t) => {
    const por = Object.fromEntries(CATEGORIAS.map((c) => [c.id, []]));
    for (const a of alumnos) {
      const v = a.temas[t.concepto];
      if (v) por[v.categoria].push(a);
    }
    return { ...t, por, total: CATEGORIAS.reduce((n, c) => n + por[c.id].length, 0) };
  }).filter((f) => f.total > 0), [datos, alumnos]);

  const totales = Object.fromEntries(CATEGORIAS.map((c) => [c.id, filas.reduce((n, f) => n + f.por[c.id].length, 0)]));
  const enCategoria = categoria
    ? filas.flatMap((f) => f.por[categoria].map((a) => ({ a, tema: f.nombre, frase: a.temas[f.concepto].frase }))) : [];

  return (
    <section className="tarjeta tarjeta-grande pila-md comprension">
      <div>
        <h2 className="t-lg" style={{ margin: 0 }}><I n="diana" tamano={24} className="texto-naranja" /> Comprensión del grupo por tema</h2>
        <p className="cuerpo-md texto-suave" style={{ margin: '2px 0 0' }}>
          Con lo que resolvieron en las actividades (en su cuaderno, revisado por Mix). Cada barra cuenta alumnos.
        </p>
      </div>

      {/* Filtros: una sola fila, arriba de la gráfica */}
      <div className="comp-filtros">
        <label className="comp-buscar">
          <I n="lupa" tamano={16} />
          <input className="entrada entrada-chica" type="search" placeholder="Buscar alumno por apodo" value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)} aria-label="Buscar alumno por apodo o usuario" />
        </label>
        <div className="chips" role="group" aria-label="Filtrar por categoría" style={{ margin: 0 }}>
          <button className={`chip-tab${!categoria ? ' activo' : ''}`} onClick={() => setCategoria(null)}>Todas</button>
          {CATEGORIAS.map((c) => (
            <button key={c.id} className={`chip-tab${categoria === c.id ? ' activo' : ''}`} aria-pressed={categoria === c.id}
              onClick={() => setCategoria(categoria === c.id ? null : c.id)}>
              <span className={`comp-muestra comp-${c.id}`} aria-hidden="true" /> {c.corto} · {totales[c.id]}
            </button>
          ))}
        </div>
      </div>

      {filas.length === 0 ? (
        <p className="cuerpo-md texto-suave">
          {datos?.alumnos?.length ? (busqueda ? 'Nadie coincide con esa búsqueda.' : <>Todavía no hay problemas resueltos en las actividades. <a className="enlace" href="#/actividades">Deja una actividad</a> para ver cómo van.</>)
            : 'Comparte el código para que tus alumnos se unan.'}
        </p>
      ) : (
        <BarrasApiladas
          categorias={CATEGORIAS.map((c) => ({ ...c, clase: `comp-${c.id}` }))}
          filas={filas.map((f) => ({ clave: f.concepto, nombre: f.nombre, conteo: Object.fromEntries(CATEGORIAS.map((c) => [c.id, f.por[c.id].length])),
            quienes: Object.fromEntries(CATEGORIAS.map((c) => [c.id, f.por[c.id].map((a) => a.apodo)])) }))}
          activa={categoria} onSegmento={setCategoria} />
      )}

      {categoria && (
        <div className="tarjeta-suave">
          <span className="sobre gris">{CATEGORIAS.find((c) => c.id === categoria).nombre} ({enCategoria.length})</span>
          {enCategoria.length === 0 ? <p className="cuerpo-sm texto-suave">Nadie en esta categoría.</p> : (
            <ul className="comp-lista">
              {enCategoria.map(({ a, tema, frase }, i) => (
                <li key={i}>
                  <button className="enlace" onClick={() => onAlumno(a)}>{a.apodo}</button>
                  <span className="texto-suave"> · {tema} · {frase}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {filas.length > 0 && (
        <details>
          <summary className="cuerpo-sm">Ver como tabla</summary>
          <div className="tabla-scroll">
            <table className="tabla-respuestas">
              <thead><tr><th scope="col">Tema</th>{CATEGORIAS.map((c) => <th key={c.id} scope="col">{c.nombre}</th>)}</tr></thead>
              <tbody>
                {filas.map((f) => (
                  <tr key={f.concepto}><th scope="row">{f.nombre}</th>
                    {CATEGORIAS.map((c) => <td key={c.id}>{f.por[c.id].length} {f.por[c.id].length ? `(${f.por[c.id].map((a) => a.apodo).join(', ')})` : ''}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </section>
  );
}

const ICONO_CAT = { dificultad: 'info', comprende: 'pulso', domina: 'checkCirculo' };
const ICONO_RESP = { bien: '✓', con_ayuda: '✓', mal: '✗', pendiente: '–' };

/** Detalle de un alumno: "Tutor sugiere" por tema y sus respuestas en cada actividad, en palabras. */
export function TutorSugiere({ aulaId, alumnoId }) {
  const [d, setD] = useState(null);
  useEffect(() => { api.comprensionAlumno(aulaId, alumnoId).then(setD).catch(() => setD(false)); }, [aulaId, alumnoId]);
  if (d === null) return <p className="cuerpo-sm texto-suave">Cargando lo que observó Mix…</p>;
  if (!d) return null;
  return (
    <div className="pila-md">
      <section className="caja-diag caja-sugiere pila-sm" style={{ alignItems: 'stretch' }}>
        <span className="diag-titulo texto-naranja"><I n="foco" tamano={16} /> Tutor sugiere</span>
        {d.temas.length === 0 ? (
          <p className="cuerpo-sm" style={{ margin: 0 }}>Todavía no resuelve problemas de las actividades. Cuando los escanee, aquí verás qué domina y qué le cuesta.</p>
        ) : (
          <div className="sugiere-grid">
            {d.temas.map((t) => (
              <article key={t.concepto} className={`sugiere-tema sug-${t.categoria}`}>
                <div className="fila-entre">
                  <b className="t-sm">{t.nombre}</b>
                  <span className="chip chip-blanco"><span className={`comp-muestra comp-${t.categoria}`} aria-hidden="true" /> <I n={ICONO_CAT[t.categoria]} tamano={12} /> {t.frase}</span>
                </div>
                <p className="cuerpo-sm texto-suave" style={{ margin: 0 }}>
                  {t.problemas} problema{t.problemas === 1 ? '' : 's'}: {t.a_la_primera} a la primera, {t.con_ayuda} con ayuda de Mix
                  {t.sin_resolver ? `, ${t.sin_resolver} sin corregir` : ''}.
                </p>
                {t.error_frecuente && <p className="cuerpo-sm" style={{ margin: 0 }}><b>Se le complica:</b> {t.error_frecuente}.</p>}
                {t.le_ha_funcionado.length > 0 && <p className="cuerpo-sm" style={{ margin: 0 }}><b>Le ha funcionado:</b> {t.le_ha_funcionado.join(', ')}.</p>}
              </article>
            ))}
          </div>
        )}
      </section>

      {d.actividades.length > 0 && (
        <section className="pila-sm">
          <h3 className="t-sm" style={{ margin: 0 }}>Sus respuestas en las actividades</h3>
          {d.actividades.map((a) => (
            <div key={a.id} className="tarjeta-suave">
              <div className="fila-entre">
                <b className="t-sm">{a.titulo}</b>
                {a.entregada ? <span className="chip chip-verde">Entregada</span> : <span className="chip chip-gris">Sin entregar</span>}
              </div>
              <ul className="lista-intentos-stitch">
                {a.respuestas.map((r) => (
                  <li key={r.numero} className={r.estado === 'bien' || r.estado === 'con_ayuda' ? 'ok' : r.estado === 'mal' ? 'casi' : ''}>
                    <b>{ICONO_RESP[r.estado]} Pregunta {r.numero}: {r.texto}</b>
                    <span>{r.nota}</span>
                    <span className="texto-suave">{r.tema}{r.enunciado ? ` · ${r.enunciado}` : ''}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
