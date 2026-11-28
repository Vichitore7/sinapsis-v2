// Actividades del aula (profesor): crear actividades con material y problemas (propios o del banco por grado),
// ver quién entregó y qué contestó cada alumno en cada problema. Los alumnos las resuelven en su cuaderno y las
// escanean; Mix las revisa (app/actividades.py).
import { useEffect, useState } from 'react';
import { api } from '../api.js';
import I from './IconosUI.jsx';

const VACIA = { titulo: '', instrucciones: '', material: '', fecha_limite: '', problemas: [] };
const ICONO = { bien: '✓', con_ayuda: '✓', mal: '✗', pendiente: '–' };
// La tarea se organiza por módulo (los mismos del aula); dentro se eligen sus ejercicios.
const MODULOS = [
  { id: 'suma-resta', nombre: 'Suma y resta', ops: ['+', '−'], icono: '➕' },
  { id: 'multiplicacion', nombre: 'Multiplicación', ops: ['×'], icono: '✖️' },
  { id: 'division', nombre: 'División', ops: ['÷'], icono: '➗' },
  { id: 'fracciones', nombre: 'Fracciones', ops: ['+', '−', '×', '÷'], icono: '🍕' },
];
const clave = (p) => `${p.a}${p.op}${p.b}`;
/** Igual que modulo_de del backend: fracciones si lleva "/"; si no, según la operación. */
const moduloDe = (p) => (`${p.a}${p.b}`.includes('/') ? 'fracciones'
  : { '+': 'suma-resta', '−': 'suma-resta', '×': 'multiplicacion', '÷': 'division' }[p.op]);
const comoProblema = (p) => ({ a: String(p.a), op: p.op, b: String(p.b), enunciado: p.enunciado || '' });

/** "Primaria • 3°" → "P3" (para abrir el banco en el grado del grupo). */
function claveDeNivel(nivel) {
  const m = /^(Primaria|Secundaria)\s*•\s*(\d)/.exec(nivel || '');
  return m ? `${m[1][0]}${m[2]}` : 'P3';
}

/** Formulario de una tarea nueva. Con `inicial` llega prellenado (p. ej. "Asignar refuerzo" del panel Avance):
 *  { titulo, modulos: [id], problemas: [{a, op, b, enunciado}], alumnos: [{id, apodo}] }. Con `alumnos`, la tarea
 *  es solo para ellos; si no, para todo el grupo. Todo se puede editar antes de publicar. */
export function NuevaActividad({ aulaId, nivel, onCreada, onCancelar, inicial = null }) {
  const [f, setF] = useState(() => (inicial ? { ...VACIA, titulo: inicial.titulo || '', problemas: (inicial.problemas || []).map(comoProblema) } : VACIA));
  const [banco, setBanco] = useState(null);
  const [grado, setGrado] = useState(claveDeNivel(nivel));
  // Uno o varios módulos, siempre en el orden de MODULOS.
  const [modulos, setModulos] = useState(() => MODULOS.map((m) => m.id).filter((id) => inicial?.modulos?.includes(id)));
  // Para quién es: [] = todo el grupo. Un refuerzo llega con sus alumnos (se pueden quitar, pero no todos).
  const [para, setPara] = useState(inicial?.alumnos || []);
  const [propio, setPropio] = useState(() => ({ a: '', op: MODULOS.find((m) => inicial?.modulos?.includes(m.id))?.ops[0] || '+', b: '', enunciado: '' }));
  const [error, setError] = useState(null);
  const [guardando, setGuardando] = useState(false);
  useEffect(() => { api.bancoProblemas().then((r) => setBanco(r.grados)).catch(() => setBanco([])); }, []);

  const mods = MODULOS.filter((m) => modulos.includes(m.id));
  const opsPermitidas = [...new Set(mods.flatMap((m) => m.ops))];
  const nombreGrado = banco?.find((g) => g.clave === grado)?.grado || '';
  const delGrado = banco?.find((g) => g.clave === grado)?.problemas || [];
  const delModulo = (id) => delGrado.filter((p) => p.modulo === id);
  const nombres = mods.map((m) => m.nombre).join(', ').replace(/, ([^,]*)$/, ' y $1');
  const elegido = (p) => f.problemas.some((q) => clave(q) === clave(p));
  const alternar = (p) => setF((x) => ({
    ...x,
    problemas: elegido(p) ? x.problemas.filter((q) => clave(q) !== clave(p)) : [...x.problemas, comoProblema(p)],
  }));
  const todos = (id) => setF((x) => ({
    ...x,
    problemas: [...x.problemas, ...delModulo(id).filter((p) => !elegido(p)).map(comoProblema)],
  }));
  // El título se llena solo ("Suma y resta y División · 3.º de primaria") mientras el profe no escriba uno suyo.
  const tituloAuto = (ids) => {
    const n = MODULOS.filter((m) => ids.includes(m.id)).map((m) => m.nombre);
    return n.length ? `${n.join(', ').replace(/, ([^,]*)$/, ' y $1')} · ${nombreGrado}` : '';
  };
  const alternarModulo = (m) => {
    const quitando = modulos.includes(m.id);
    const suyos = f.problemas.filter((p) => moduloDe(p) === m.id);
    if (quitando && suyos.length && !window.confirm(`Al quitar ${m.nombre} se quitan sus ${suyos.length} ejercicio${suyos.length === 1 ? '' : 's'}. ¿Quitarlo?`)) return;
    const nuevos = MODULOS.map((o) => o.id).filter((id) => (id === m.id ? !quitando : modulos.includes(id)));
    setModulos(nuevos);
    const ops = [...new Set(MODULOS.filter((o) => nuevos.includes(o.id)).flatMap((o) => o.ops))];
    if (!ops.includes(propio.op)) setPropio((x) => ({ ...x, op: ops[0] || '+' }));
    setF((x) => ({
      ...x,
      problemas: quitando ? x.problemas.filter((p) => moduloDe(p) !== m.id) : x.problemas,
      titulo: !x.titulo.trim() || x.titulo === tituloAuto(modulos) ? tituloAuto(nuevos) : x.titulo,
    }));
  };
  const agregarPropio = () => {
    setError(null);
    const m = moduloDe(propio);
    if (!modulos.includes(m)) {
      setError(`${propio.a} ${propio.op} ${propio.b} es de ${MODULOS.find((o) => o.id === m)?.nombre || 'otro módulo'}: agrégalo en el paso 1 o cambia el ejercicio.`);
      return;
    }
    if (!elegido(propio)) alternar(propio);
    setPropio({ a: '', op: propio.op, b: '', enunciado: '' });
  };

  const guardar = async (e) => {
    e.preventDefault();
    setError(null);
    setGuardando(true);
    try {
      await api.crearActividad(aulaId, { ...f, modulos, titulo: f.titulo.trim(), fecha_limite: f.fecha_limite || null,
        ...(para.length ? { alumno_ids: para.map((a) => a.id) } : {}) });
      onCreada();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <form className="tarjeta pila-md" onSubmit={guardar}>
      <h3 className="t-md" style={{ margin: 0 }}>{para.length ? 'Nuevo refuerzo' : 'Nueva tarea'}</h3>
      {error && <div className="aviso-casi" role="alert">{error}</div>}
      {para.length > 0 && (
        <div className="pila-sm">
          <b className="t-sm">Solo para {para.length === 1 ? 'este alumno' : `estos ${para.length} alumnos`}</b>
          <ul className="chips para-lista" style={{ margin: 0 }} aria-label="Alumnos que verán esta tarea">
            {para.map((a) => (
              <li key={a.id} className="chip">
                {a.apodo}
                {para.length > 1 && (
                  <button type="button" className="chip-quitar" aria-label={`Quitar a ${a.apodo}`} title={`Quitar a ${a.apodo}`}
                    onClick={() => setPara((xs) => xs.filter((x) => x.id !== a.id))}>×</button>
                )}
              </li>
            ))}
          </ul>
          <p className="cuerpo-sm texto-suave" style={{ margin: 0 }}>Los demás alumnos del grupo no la verán.</p>
        </div>
      )}

      <div className="pila-sm">
        <div className="fila-entre">
          <b className="t-sm">1. Elige uno o varios módulos</b>
          {modulos.length > 0 && <span className="etq texto-suave">{modulos.length} elegido{modulos.length === 1 ? '' : 's'}</span>}
        </div>
        <div className="modulos-elegir">
          {MODULOS.map((m) => {
            const on = modulos.includes(m.id);
            return (
              <button key={m.id} type="button" className={`modulo-opcion${on ? ' activo' : ''}`} aria-pressed={on} onClick={() => alternarModulo(m)}>
                <span aria-hidden="true">{on ? '✓' : m.icono}</span> {m.nombre}
              </button>
            );
          })}
        </div>
      </div>

      {mods.length > 0 && (
        <>
          <div className="pila-sm">
            <div className="fila-entre">
              <b className="t-sm">2. Elige los ejercicios de {nombres}</b>
              <select className="entrada entrada-chica" style={{ maxWidth: 220 }} value={grado} onChange={(e) => setGrado(e.target.value)} aria-label="Grado">
                {(banco || []).map((g) => <option key={g.clave} value={g.clave}>{g.grado}</option>)}
              </select>
            </div>
            {mods.map((m) => {
              const lista = delModulo(m.id);
              return (
                <div key={m.id} className="pila-sm">
                  {mods.length > 1 && <span className="etq"><span aria-hidden="true">{m.icono}</span> {m.nombre}</span>}
                  {lista.length === 0 ? <p className="cuerpo-sm texto-suave" style={{ margin: 0 }}>No hay ejercicios de {m.nombre} para {nombreGrado} en el banco; escribe los tuyos abajo.</p> : (
                    <>
                      <ul className="banco-lista">
                        {lista.map((p) => (
                          <li key={clave(p)}>
                            <label className="banco-check">
                              <input type="checkbox" checked={elegido(p)} onChange={() => alternar(p)} />
                              <span style={{ flex: 1 }}>
                                <b>{p.a} {p.op} {p.b}</b>
                                {p.enunciado && <span className="cuerpo-sm texto-suave" style={{ display: 'block' }}>{p.enunciado}</span>}
                              </span>
                            </label>
                          </li>
                        ))}
                      </ul>
                      <button type="button" className="enlace" style={{ alignSelf: 'flex-start', background: 'none', border: 0, padding: 0, cursor: 'pointer' }} onClick={() => todos(m.id)}>
                        Seleccionar todos{mods.length > 1 ? ` los de ${m.nombre}` : ''}
                      </button>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          <fieldset className="caja-suave pila-sm">
            <legend className="t-sm">O escribe un ejercicio de {nombres}</legend>
            <div className="fila-op">
              <input className="entrada entrada-chica" aria-label="Primer número" placeholder={modulos.includes('fracciones') ? '3/4' : '12'} value={propio.a} onChange={(e) => setPropio({ ...propio, a: e.target.value })} />
              <select className="entrada entrada-chica" aria-label="Operación" value={propio.op} onChange={(e) => setPropio({ ...propio, op: e.target.value })}>
                {opsPermitidas.map((o) => <option key={o}>{o}</option>)}
              </select>
              <input className="entrada entrada-chica" aria-label="Segundo número" placeholder={modulos.includes('fracciones') ? '1/2' : '5'} value={propio.b} onChange={(e) => setPropio({ ...propio, b: e.target.value })} />
            </div>
            <input className="entrada entrada-chica" maxLength={300} placeholder="Problema con texto (opcional): Hay 12 dulces…" value={propio.enunciado}
              onChange={(e) => setPropio({ ...propio, enunciado: e.target.value })} />
            <button type="button" className="btn btn-crema btn-chico" style={{ alignSelf: 'flex-start' }} disabled={!propio.a.trim() || !propio.b.trim()}
              onClick={agregarPropio}>
              + Agregar ejercicio
            </button>
          </fieldset>

          <div className="pila-sm">
            <b className="t-sm">3. Tu tarea: {f.problemas.length} ejercicio{f.problemas.length === 1 ? '' : 's'}</b>
            <ol className="problemas-lista">
              {f.problemas.map((p, i) => (
                <li key={clave(p)} className="problema">
                  <span className="problema-num">{i + 1}</span>
                  <div style={{ flex: 1 }}>
                    {p.enunciado && <p className="cuerpo-sm" style={{ margin: 0 }}>{p.enunciado}</p>}
                    <b className="problema-op">{p.a} {p.op} {p.b}</b>
                  </div>
                  <button type="button" className="btn btn-blanco btn-chico" onClick={() => alternar(p)}>Quitar</button>
                </li>
              ))}
            </ol>
          </div>

          <label className="campo-etq">Título
            <input className="entrada entrada-chica" required maxLength={80} value={f.titulo} onChange={(e) => setF({ ...f, titulo: e.target.value })} />
          </label>
          <label className="campo-etq">Instrucciones
            <textarea className="entrada entrada-chica" rows={2} maxLength={2000} value={f.instrucciones} onChange={(e) => setF({ ...f, instrucciones: e.target.value })}
              placeholder="Ej. Resuelve cada ejercicio en tu cuaderno y escanéalo." />
          </label>
          <label className="campo-etq">Material para estudiar (texto y enlaces)
            <textarea className="entrada entrada-chica" rows={3} maxLength={6000} value={f.material} onChange={(e) => setF({ ...f, material: e.target.value })}
              placeholder="Explicación, ejemplos o enlaces (https://…) para que repasen antes." />
          </label>
          <label className="campo-etq" style={{ maxWidth: 220 }}>Fecha de entrega (opcional)
            <input className="entrada entrada-chica" type="date" value={f.fecha_limite} onChange={(e) => setF({ ...f, fecha_limite: e.target.value })} />
          </label>
        </>
      )}

      <div className="fila" style={{ gap: 8 }}>
        <button className="btn btn-naranja" disabled={guardando || !modulos.length || !f.titulo.trim() || !f.problemas.length}>{guardando ? 'Guardando…' : 'Publicar tarea'}</button>
        <button type="button" className="btn btn-blanco" onClick={onCancelar}>Cancelar</button>
      </div>
    </form>
  );
}

/** Quién entregó y qué contestó cada alumno, problema por problema. */
function Respuestas({ aulaId, actividadId }) {
  const [d, setD] = useState(null);
  useEffect(() => { api.actividad(aulaId, actividadId).then(setD).catch(() => setD(false)); }, [aulaId, actividadId]);
  if (d === null) return <p className="cuerpo-sm texto-suave">Cargando respuestas…</p>;
  if (!d) return <p className="cuerpo-sm texto-suave">No se pudieron cargar las respuestas.</p>;
  if (!d.entregas.length) return <p className="cuerpo-sm texto-suave">Todavía no hay alumnos en el grupo.</p>;
  return (
    <div className="tabla-scroll">
      <table className="tabla-respuestas">
        <thead>
          <tr>
            <th scope="col">Alumno</th>
            {d.problemas.map((p, i) => <th key={p.id} scope="col" title={p.enunciado || p.texto}>{i + 1}. {p.texto}</th>)}
            <th scope="col">Entrega</th>
          </tr>
        </thead>
        <tbody>
          {d.entregas.map((e) => (
            <tr key={e.alumno.id}>
              <th scope="row">{e.alumno.apodo}</th>
              {e.respuestas.map((r) => (
                <td key={r.numero} className={`resp-${r.estado}`} title={r.nota}>
                  <span aria-hidden="true">{ICONO[r.estado]}</span> <span className="resp-nota">{r.nota}</span>
                </td>
              ))}
              <td>{e.entregada ? <span className="chip chip-verde">Entregada</span> : <span className="chip chip-gris">Pendiente</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** [[nombre del módulo, actividades]] en el orden de los módulos; las de varios módulos ("Suma y resta + División")
 *  van después de las de uno solo, y "Otras actividades" al final. */
export function agrupar(lista) {
  const solos = MODULOS.map((m) => m.nombre);
  const lugar = (n) => {
    if (n === 'Otras actividades') return [2, 0];
    if (solos.includes(n)) return [0, solos.indexOf(n)];
    return [1, solos.indexOf(n.split(' + ')[0])]; // varios módulos: por el primero
  };
  const grupos = new Map();
  for (const a of lista) {
    const n = a.modulo_nombre || 'Otras actividades';
    grupos.set(n, [...(grupos.get(n) || []), a]);
  }
  return [...grupos.entries()].sort(([x], [y]) => {
    const [gx, ix] = lugar(x);
    const [gy, iy] = lugar(y);
    return gx - gy || ix - iy || x.localeCompare(y);
  });
}

export default function ActividadesProfe({ aulaId, nivel }) {
  const [lista, setLista] = useState(null);
  const [creando, setCreando] = useState(false);
  const [abierta, setAbierta] = useState(null);
  const cargar = () => api.actividades(aulaId).then((r) => setLista(r.actividades)).catch(() => setLista([]));
  useEffect(() => { setCreando(false); setAbierta(null); cargar(); }, [aulaId]); // eslint-disable-line react-hooks/exhaustive-deps

  const borrar = async (a) => {
    if (!window.confirm(`¿Borrar la actividad «${a.titulo}»? Se pierden las respuestas de los alumnos.`)) return;
    await api.borrarActividad(aulaId, a.id);
    cargar();
  };

  return (
    <section className="tarjeta pila-md">
      <div className="fila-entre">
        <h2 className="t-md" style={{ margin: 0 }}><I n="libro" tamano={20} className="texto-naranja" /> Actividades de este grupo</h2>
        {!creando && <button className="btn btn-naranja btn-chico" onClick={() => setCreando(true)}>+ Nueva tarea</button>}
      </div>
      <p className="cuerpo-sm texto-suave" style={{ margin: 0 }}>
        Tus alumnos resuelven los problemas en su cuaderno y los escanean: Mix revisa cada uno y les ayuda si algo está mal.
        Lo que resuelven alimenta la gráfica de comprensión en Diagnóstico.
      </p>
      {creando && <NuevaActividad aulaId={aulaId} nivel={nivel} onCreada={() => { setCreando(false); cargar(); }} onCancelar={() => setCreando(false)} />}
      {lista && lista.length === 0 && !creando && <p className="cuerpo-sm texto-suave">Aún no hay tareas.</p>}
      {agrupar(lista || []).map(([nombre, del]) => (
        <div key={nombre} className="pila-sm">
          <h3 className="t-sm modulo-titulo">{nombre}</h3>
          {del.map((a) => (
        <div key={a.id} className="actividad-profe">
          <div className="fila-entre">
            <div>
              <b className="t-sm">{a.titulo}</b>
              <p className="cuerpo-sm texto-suave" style={{ margin: 0 }}>
                {a.problemas} problemas · entregaron {a.entregaron} de {a.alumnos}{a.fecha_limite ? ` · entrega ${a.fecha_limite}` : ''}
                {a.para && <> · solo para {a.para.map((x) => x.apodo).join(', ')}</>}
              </p>
            </div>
            <div className="fila" style={{ gap: 6 }}>
              <button className="btn btn-crema btn-chico" onClick={() => setAbierta(abierta === a.id ? null : a.id)}>
                {abierta === a.id ? 'Ocultar respuestas' : 'Ver respuestas'}
              </button>
              <button className="btn btn-blanco btn-chico" onClick={() => borrar(a)}>Borrar</button>
            </div>
          </div>
          {abierta === a.id && <Respuestas aulaId={aulaId} actividadId={a.id} />}
        </div>
          ))}
        </div>
      ))}
    </section>
  );
}
