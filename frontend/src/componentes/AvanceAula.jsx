// Panel "Avance" dentro del aula (profesor): quién avanza bien y quién se queda atrás, SOLO con las tareas del aula.
// Todo llega de GET /aulas/{id}/avance (app/actividades.py → avance_aula) en una llamada; las categorías y los avisos
// los decide el backend. Reglas: privado (no se proyecta), alumnos siempre en orden alfabético, solo conteos y
// etiquetas (nunca el texto del chat).
//   1. Tabla semáforo alumnos × módulos     2. Gráficas del grupo o de un alumno
//   3. Necesitan atención (con el motivo)   4. Grupos por error con "Asignar refuerzo"
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api.js';
import I from './IconosUI.jsx';
import { BarrasApiladas } from './ComprensionProfe.jsx';
import { NuevaActividad } from './ActividadesProfe.jsx';
import { DetalleAlumno } from '../pantallas/DiagnosticoProfe.jsx';
import { ESTADOS, RESULTADOS, claseSemaforo, detalleCelda, estadoVisual, listaNombres } from '../logica/avance.js';
import '../styles/avance.css';

const CATEGORIAS_SEMAFORO = ESTADOS.map((e) => ({ id: e.id, nombre: e.nombre, clase: `sem-${e.color}` }));

export function Leyenda() {
  return (
    <ul className="sem-leyenda" aria-label="Qué significa cada color">
      {ESTADOS.map((e) => (
        <li key={e.id}><span className={`sem-muestra sem-${e.color}`} aria-hidden="true">{e.marca}</span> <b>{e.nombre}</b> <span className="texto-suave">· {e.descripcion}</span></li>
      ))}
    </ul>
  );
}

/** 1. Una fila por alumno (alfabético) y una columna por módulo; cada celda con el color de su estado en ESE módulo. */
export function TablaSemaforo({ datos, onAlumno }) {
  const [tip, setTip] = useState(null);
  const caja = useRef(null);
  const mostrar = (e, texto) => {
    const r = caja.current?.getBoundingClientRect();
    const m = e.currentTarget.getBoundingClientRect();
    if (r) setTip({ texto, x: m.left - r.left + m.width / 2, y: m.top - r.top });
  };

  return (
    <section className="tarjeta pila-md">
      <div>
        <h3 className="t-md" style={{ margin: 0 }}><I n="diana" tamano={20} className="texto-naranja" /> Avance por módulo</h3>
        <p className="cuerpo-sm texto-suave" style={{ margin: '2px 0 0' }}>A cada alumno se le puede facilitar un módulo y otro no. Pasa el mouse o toca una celda para ver el detalle.</p>
      </div>
      <Leyenda />
      {datos.alumnos.length === 0 ? <p className="cuerpo-sm texto-suave">Comparte el código para que tus alumnos se unan.</p> : (
        <div className="sem-caja" ref={caja} onMouseLeave={() => setTip(null)}>
          <div className="sem-scroll">
            <table className="sem-tabla">
              <thead>
                <tr><th scope="col" className="sem-fija">Alumno</th>{datos.modulos.map((m) => <th key={m.id} scope="col">{m.nombre}</th>)}</tr>
              </thead>
              <tbody>
                {datos.alumnos.map((a) => (
                  <tr key={a.id}>
                    <th scope="row" className="sem-fija">
                      <button type="button" className="enlace sem-nombre" onClick={() => onAlumno(a)} title={`Ver el detalle de ${a.apodo}`}>{a.apodo}</button>
                    </th>
                    {datos.modulos.map((m) => {
                      const c = a.modulos[m.id];
                      const e = estadoVisual(c?.estado);
                      const texto = `${a.apodo} · ${m.nombre}: ${e.nombre}. ${detalleCelda(c)}`;
                      return (
                        <td key={m.id}>
                          <button type="button" className={`sem-celda ${claseSemaforo(c?.estado)}`} aria-label={texto}
                            onMouseEnter={(ev) => mostrar(ev, texto)} onFocus={(ev) => mostrar(ev, texto)} onBlur={() => setTip(null)}
                            onClick={(ev) => (tip?.texto === texto ? setTip(null) : mostrar(ev, texto))}>
                            <span aria-hidden="true">{e.marca}</span> <span className="sem-celda-texto">{e.nombre}</span>
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {tip && <div className="comp-tip sem-tip" role="status" style={{ left: tip.x, top: tip.y }}>{tip.texto}</div>}
        </div>
      )}
    </section>
  );
}

function ErroresComunes({ errores, conAlumnos }) {
  if (!errores.length) return <p className="cuerpo-sm texto-suave" style={{ margin: 0 }}>Sin errores repetidos por ahora.</p>;
  return (
    <ul className="comp-lista">
      {errores.map((e) => (
        <li key={e.id} className="fila-entre">
          <span>{e.texto}{conAlumnos && <span className="texto-suave"> · {e.alumnos} alumno{e.alumnos === 1 ? '' : 's'}</span>}</span>
          <b>{e.veces} {e.veces === 1 ? 'vez' : 'veces'}</b>
        </li>
      ))}
    </ul>
  );
}

/** 2. "Todo el grupo" o un alumno (por apodo). */
export function GraficasAvance({ datos, onAlumno }) {
  const [quien, setQuien] = useState('grupo');
  const alumno = datos.alumnos.find((a) => String(a.id) === quien);

  return (
    <section className="tarjeta pila-md">
      <div className="fila-entre" style={{ flexWrap: 'wrap', gap: 10 }}>
        <h3 className="t-md" style={{ margin: 0 }}><I n="pulso" tamano={20} className="texto-naranja" /> {alumno ? `Cómo va ${alumno.apodo}` : 'Cómo va el grupo'}</h3>
        <label className="fila" style={{ gap: 6 }}>
          <span className="etq">Ver</span>
          <select className="entrada entrada-chica" value={quien} onChange={(e) => setQuien(e.target.value)} style={{ maxWidth: 220 }}>
            <option value="grupo">Todo el grupo</option>
            {datos.alumnos.map((a) => <option key={a.id} value={String(a.id)}>{a.apodo}</option>)}
          </select>
        </label>
      </div>

      {!alumno ? (
        <>
          <p className="cuerpo-sm texto-suave" style={{ margin: 0 }}>Cuántos alumnos hay en cada estado, por módulo.</p>
          <BarrasApiladas categorias={CATEGORIAS_SEMAFORO} unidad="alumno"
            filas={datos.grupo.por_modulo.map((b) => ({
              clave: b.modulo, nombre: b.nombre, conteo: Object.fromEntries(ESTADOS.map((e) => [e.id, b[e.id]])),
              quienes: Object.fromEntries(ESTADOS.map((e) => [e.id, datos.alumnos.filter((a) => a.modulos[b.modulo]?.estado === e.id).map((a) => a.apodo)])),
            }))} />
          <div className="sem-dos">
            <div className="tarjeta-suave">
              <span className="sobre gris">Tienen problemas en…</span>
              {datos.grupo.con_problemas.every((p) => !p.alumnos.length) ? <p className="cuerpo-sm texto-suave" style={{ margin: '6px 0 0' }}>Nadie está en rojo por ahora.</p> : (
                <ul className="comp-lista">
                  {datos.grupo.con_problemas.filter((p) => p.alumnos.length).map((p) => (
                    <li key={p.modulo}>
                      <b>{p.nombre}:</b>{' '}
                      {p.alumnos.map((x, i) => (
                        <span key={x.id}>{i > 0 && ', '}<button type="button" className="enlace" onClick={() => onAlumno(datos.alumnos.find((a) => a.id === x.id))}>{x.apodo}</button></span>
                      ))}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="tarjeta-suave">
              <span className="sobre gris">Errores más comunes del grupo</span>
              <ErroresComunes errores={datos.grupo.errores_comunes} conAlumnos />
            </div>
          </div>
        </>
      ) : (
        <>
          <p className="cuerpo-sm texto-suave" style={{ margin: 0 }}>Sus problemas de cada módulo y cómo los resolvió.</p>
          <BarrasApiladas categorias={RESULTADOS} unidad="problema" vacio="Todavía no lo practica"
            filas={datos.modulos.map((m) => ({ clave: m.id, nombre: m.nombre,
              conteo: Object.fromEntries(RESULTADOS.map((r) => [r.id, alumno.modulos[m.id]?.[r.id] || 0])) }))} />
          <div className="chips" style={{ margin: 0 }}>
            {datos.modulos.map((m) => {
              const e = estadoVisual(alumno.modulos[m.id]?.estado);
              return <span key={m.id} className="chip chip-blanco"><span className={`sem-muestra sem-${e.color}`} aria-hidden="true">{e.marca}</span> {m.nombre}: {e.nombre}</span>;
            })}
          </div>
          <div className="sem-dos">
            <div className="tarjeta-suave">
              <span className="sobre gris">Sus errores más comunes</span>
              <ErroresComunes errores={alumno.resumen.errores} />
            </div>
            <div className="tarjeta-suave">
              <span className="sobre gris">Lo que le ha funcionado</span>
              {datos.modulos.some((m) => alumno.modulos[m.id]?.le_ha_funcionado?.length) ? (
                <ul className="comp-lista">
                  {datos.modulos.filter((m) => alumno.modulos[m.id]?.le_ha_funcionado?.length).map((m) => (
                    <li key={m.id}><b>{m.nombre}:</b> {alumno.modulos[m.id].le_ha_funcionado.join(', ')}</li>
                  ))}
                </ul>
              ) : <p className="cuerpo-sm texto-suave" style={{ margin: '6px 0 0' }}>Todavía no hay dibujos o explicaciones de Mix que le hayan ayudado.</p>}
            </div>
          </div>
          <button type="button" className="btn btn-blanco btn-chico" style={{ alignSelf: 'flex-start' }} onClick={() => onAlumno(alumno)}>Ver sus respuestas</button>
        </>
      )}
    </section>
  );
}

/** 3. Quién necesita atención y por qué (alfabético). */
export function NecesitanAtencion({ datos, onAlumno }) {
  const u = datos.umbrales;
  return (
    <section className="tarjeta pila-sm sem-atencion">
      <h3 className="t-md" style={{ margin: 0 }}><I n="campana" tamano={20} className="texto-naranja" /> Necesitan atención</h3>
      {datos.atencion.length === 0 ? <p className="cuerpo-sm texto-suave" style={{ margin: 0 }}>Nadie por ahora.</p> : (
        <ul className="sem-avisos">
          {datos.atencion.map((x) => (
            <li key={x.id}>
              <button type="button" className="enlace" onClick={() => onAlumno(datos.alumnos.find((a) => a.id === x.id))}>{x.apodo}</button>
              <ul className="chips" style={{ margin: 0 }}>
                {x.avisos.map((m) => <li key={m.tipo} className="chip chip-blanco">{m.texto}</li>)}
              </ul>
            </li>
          ))}
        </ul>
      )}
      <p className="cuerpo-sm texto-suave" style={{ margin: 0 }}>
        Avisa si repite el mismo error {u.repite_error_min} veces o más, si tiene tareas vencidas sin entregar, si usa la ayuda de Mix
        en más del {Math.round(u.ayuda_proporcion * 100)} % de lo que resuelve (desde {u.ayuda_min_resueltos} problemas) o si lleva {u.dias_sin_actividad} días sin trabajar en sus tareas.
      </p>
    </section>
  );
}

/** 4. Grupos por error frecuente y por módulo en rojo, con "Asignar refuerzo" (solo para esos alumnos). */
export function GruposRefuerzo({ datos, aula, onAsignado }) {
  const [abierto, setAbierto] = useState(null);
  const [hecho, setHecho] = useState(null);
  const grupo = datos.grupos_refuerzo.find((g) => g.id === abierto);

  return (
    <section className="tarjeta pila-md">
      <div>
        <h3 className="t-md" style={{ margin: 0 }}><I n="foco" tamano={20} className="texto-naranja" /> Grupos para reforzar</h3>
        <p className="cuerpo-sm texto-suave" style={{ margin: '2px 0 0' }}>Alumnos con el mismo error o en rojo en un módulo. El refuerzo solo lo ven ellos.</p>
      </div>
      {hecho && <div className="aviso-ok" role="status">Refuerzo publicado para {hecho}.</div>}
      {datos.grupos_refuerzo.length === 0 ? <p className="cuerpo-sm texto-suave" style={{ margin: 0 }}>Nadie necesita refuerzo por ahora.</p> : (
        <ul className="sem-grupos">
          {datos.grupos_refuerzo.map((g) => {
            const n = g.alumnos.length;
            const nombres = listaNombres(g.alumnos.map((a) => a.apodo));
            return (
              <li key={g.id} className="tarjeta-suave sem-grupo">
                <span className="chip">{g.modulo_nombre}</span>
                <p className="cuerpo-sm" style={{ margin: 0 }}>
                  {g.tipo === 'error'
                    ? <>{n === 1 ? 'Este alumno' : `Estos ${n} alumnos`} <b>{g.error}</b>: {nombres}.</>
                    : <>{n === 1 ? 'Necesita' : 'Necesitan'} refuerzo en <b>{g.modulo_nombre}</b>: {nombres}.</>}
                </p>
                <button type="button" className="btn btn-naranja btn-chico" style={{ alignSelf: 'flex-start' }}
                  aria-expanded={abierto === g.id} onClick={() => { setHecho(null); setAbierto(abierto === g.id ? null : g.id); }}>
                  {abierto === g.id ? 'Cerrar' : 'Asignar refuerzo'}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {grupo && (
        <NuevaActividad key={grupo.id} aulaId={aula.id} nivel={aula.nivel}
          inicial={{ titulo: grupo.titulo_sugerido, modulos: [grupo.modulo], problemas: grupo.problemas, alumnos: grupo.alumnos }}
          onCancelar={() => setAbierto(null)}
          onCreada={() => { setHecho(listaNombres(grupo.alumnos.map((a) => a.apodo))); setAbierto(null); onAsignado(); }} />
      )}
    </section>
  );
}

export default function AvanceAula({ aula, onQuitarAlumno }) {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState(null);
  const [alumno, setAlumno] = useState(null);
  const cargar = useCallback(() => {
    setError(null);
    return api.avanceAula(aula.id).then(setDatos).catch((e) => setError(e.message));
  }, [aula.id]);
  useEffect(() => { setDatos(null); setAlumno(null); cargar(); }, [cargar]);

  if (error) return <div className="aviso-casi" role="alert">{error}</div>;
  if (!datos) return <p className="cuerpo-md texto-suave">Cargando el avance del grupo…</p>;

  if (alumno) {
    return (
      <DetalleAlumno aulaId={aula.id} alumno={alumno} resumen={alumno.resumen} onCerrar={() => setAlumno(null)}
        onExpulsar={async () => { if (await onQuitarAlumno(alumno)) { setAlumno(null); cargar(); } }} />
    );
  }

  return (
    <div className="pila-lg">
      <div className="fila-entre" style={{ flexWrap: 'wrap', gap: 8 }}>
        <div>
          <span className="sobre"><I n="cerebro" tamano={14} /> Privado: no lo proyectes</span>
          <p className="cuerpo-sm texto-suave" style={{ margin: '2px 0 0' }}>Solo con lo que resolvieron en las tareas de esta clase (nada del Mapa).</p>
        </div>
        <button type="button" className="btn btn-blanco btn-chico" onClick={cargar}><I n="recargar" tamano={16} /> Actualizar</button>
      </div>
      <NecesitanAtencion datos={datos} onAlumno={setAlumno} />
      <TablaSemaforo datos={datos} onAlumno={setAlumno} />
      <GraficasAvance datos={datos} onAlumno={setAlumno} />
      <GruposRefuerzo datos={datos} aula={aula} onAsignado={cargar} />
    </div>
  );
}
