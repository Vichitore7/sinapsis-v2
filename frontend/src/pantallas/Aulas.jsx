// Modo Aula (profesor), con la estructura de "Clases" de Classroom:
// - #/aulas         → cuadrícula de tarjetas, una por aula (sin configuración).
// - #/aulas/<id>    → dentro del aula: código, configuración (nombre, nivel, VARIOS módulos, cómo entran), solicitudes y alumnos.
// - #/aulas/nueva   → crear un aula con el mismo formulario.
// El avance y el diagnóstico de cada alumno viven en la página "Diagnóstico".
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../api.js';
import { useJuego } from '../estado/store.jsx';
import { ir } from '../ruta.js';
import I from '../componentes/IconosUI.jsx';
import Ajolote from '../componentes/Ajolote.jsx';
import AvanceAula from '../componentes/AvanceAula.jsx';

const NIVELES = [
  ...['1°', '2°', '3°', '4°', '5°', '6°'].map((g) => `Primaria • ${g}`),
  ...['1°', '2°', '3°'].map((g) => `Secundaria • ${g}`),
];

/** Catálogo de módulos = unidades del contenido (las "próximamente" también se pueden programar). */
function useCatalogo() {
  const { mundos } = useJuego();
  return useMemo(() => {
    const vistos = new Map();
    mundos.forEach((m) => {
      const u = m.unidad;
      if (u && !vistos.has(u.id)) vistos.set(u.id, { id: u.id, nombre: u.nombre, proximamente: !!m.proximamente });
    });
    return [...vistos.values()];
  }, [mundos]);
}

function FormGrupo({ inicial, onGuardar, onCancelar, titulo, textoBoton }) {
  const catalogo = useCatalogo();
  const [f, setF] = useState(inicial);
  const [guardando, setGuardando] = useState(false);
  useEffect(() => { setF(inicial); }, [inicial]);

  const alternar = (id) => setF((x) => ({ ...x, modulos: x.modulos.includes(id) ? x.modulos.filter((m) => m !== id) : [...x.modulos, id] }));
  const enviar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    try { await onGuardar(f); } finally { setGuardando(false); }
  };
  const cambio = JSON.stringify(f) !== JSON.stringify(inicial);

  return (
    <form className="tarjeta tarjeta-grande pila-md" onSubmit={enviar}>
      <div className="fila-entre">
        <h2 className="t-lg" style={{ margin: 0 }}><I n="ajustes" tamano={22} className="texto-naranja" /> {titulo}</h2>
        {onCancelar && <button type="button" className="btn btn-blanco btn-chico" onClick={onCancelar}>Cancelar</button>}
      </div>

      <div className="rejilla-2 apretada">
        <label className="campo-st"><span className="etq">Nombre del aula</span>
          <input className="entrada entrada-chica" value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} maxLength={60} placeholder="Ej. 5.º B" required /></label>
        <label className="campo-st"><span className="etq">Nivel</span>
          <select className="entrada entrada-chica" value={f.nivel} onChange={(e) => setF({ ...f, nivel: e.target.value })}>
            <option value="">Elige el grado…</option>
            {NIVELES.map((n) => <option key={n} value={n}>{n}</option>)}
          </select></label>
      </div>

      <div className="campo-st">
        <div className="fila-entre"><span className="etq">Módulos del año escolar</span><span className="etq texto-suave">{f.modulos.length} elegido{f.modulos.length === 1 ? '' : 's'}</span></div>
        <div className="modulos-elegir">
          {catalogo.map((m) => {
            const on = f.modulos.includes(m.id);
            return (
              <button type="button" key={m.id} className={`modulo-chip${on ? ' activo' : ''}`} aria-pressed={on} onClick={() => alternar(m.id)}>
                <I n={on ? 'check' : 'libro'} tamano={16} /> {m.nombre}
                {m.proximamente && <small>pronto</small>}
              </button>
            );
          })}
        </div>
        {f.modulos.length > 0 && (
          <p className="cuerpo-sm texto-suave" style={{ margin: 0 }}>
            Orden en que los verán: {f.modulos.map((id) => catalogo.find((c) => c.id === id)?.nombre || id).join(' → ')}
          </p>
        )}
      </div>

      <div className="campo-st">
        <span className="etq">¿Cómo entran los alumnos?</span>
        <div className="rejilla-2 apretada">
          <button type="button" className={`opcion${!f.requiere_aprobacion ? ' activa' : ''}`} aria-pressed={!f.requiere_aprobacion} onClick={() => setF({ ...f, requiere_aprobacion: false })}>
            <span className="icono-caja"><I n="llave" /></span>
            <span><b>Solo con el código</b><small>Entran directo. Menos trabajo para ti.</small></span>
          </button>
          <button type="button" className={`opcion${f.requiere_aprobacion ? ' activa' : ''}`} aria-pressed={f.requiere_aprobacion} onClick={() => setF({ ...f, requiere_aprobacion: true })}>
            <span className="icono-caja"><I n="escudo" /></span>
            <span><b>Yo apruebo a cada alumno</b><small>Si el código se filtra, nadie entra sin tu permiso.</small></span>
          </button>
        </div>
      </div>

      <div className="fila-fin">
        <button className="btn btn-naranja" disabled={guardando || !f.nombre.trim() || !cambio}>{guardando ? 'Guardando…' : textoBoton}</button>
      </div>
    </form>
  );
}

const VACIO = { nombre: '', nivel: '', modulos: [], requiere_aprobacion: false };

// Franja de color de cada tarjeta: estable por aula (según su id). Los colores viven en stitch.css (.clase-color-N).
const COLORES = 5;
const colorDe = (id) => `clase-color-${Math.abs(Number(id) || 0) % COLORES}`;

/** "Primaria • 5°" → "5.º de primaria". Si no tiene esa forma, se muestra tal cual. */
function nivelLegible(nivel) {
  const m = /^(Primaria|Secundaria)\s*•\s*(\d)°$/.exec(nivel || '');
  return m ? `${m[2]}.º de ${m[1].toLowerCase()}` : nivel || 'Sin nivel';
}

/** Copiar el código de un aula; recuerda cuál se copió para mostrar "¡Copiado!" un momento. */
function useCopiarCodigo() {
  const [copiado, setCopiado] = useState(null);
  const copiar = useCallback(async (aula) => {
    try {
      await navigator.clipboard.writeText(aula.codigo);
      setCopiado(aula.id);
      setTimeout(() => setCopiado(null), 1500);
    } catch { /* sin portapapeles */ }
  }, []);
  return [copiado, copiar];
}

function MenuClase({ aula, acciones }) {
  const [abierto, setAbierto] = useState(false);
  const caja = useRef(null);
  useEffect(() => {
    if (!abierto) return undefined;
    const fuera = (e) => { if (!caja.current?.contains(e.target)) setAbierto(false); };
    const tecla = (e) => {
      if (e.key === 'Escape') { setAbierto(false); caja.current?.querySelector('button')?.focus(); }
    };
    document.addEventListener('mousedown', fuera);
    document.addEventListener('keydown', tecla);
    return () => { document.removeEventListener('mousedown', fuera); document.removeEventListener('keydown', tecla); };
  }, [abierto]);
  const elegir = (fn) => () => { setAbierto(false); fn(aula); };

  return (
    <div className="menu-clase" ref={caja}>
      <button type="button" className="icono-clase" aria-label={`Más opciones de ${aula.nombre}`} title="Más opciones"
        aria-haspopup="menu" aria-expanded={abierto} onClick={() => setAbierto((x) => !x)}>
        <span className="tres-puntos" aria-hidden="true">⋮</span>
      </button>
      {abierto && (
        <div className="popover menu-clase-lista" role="menu" aria-label={`Opciones de ${aula.nombre}`}>
          <button type="button" role="menuitem" className="popover-item" onClick={elegir(acciones.configurar)}><I n="ajustes" tamano={16} /> Configurar</button>
          <button type="button" role="menuitem" className="popover-item" onClick={elegir(acciones.regenerar)}><I n="recargar" tamano={16} /> Regenerar código</button>
          <button type="button" role="menuitem" className="popover-item peligro" onClick={elegir(acciones.borrar)}><I n="triangulo" tamano={16} /> Borrar aula</button>
        </div>
      )}
    </div>
  );
}

/** Tarjeta de la cuadrícula: la parte de arriba entra al aula; la barra de abajo son accesos rápidos. */
function TarjetaClase({ aula, copiado, acciones }) {
  const alumnos = aula.alumnos.length;
  const enEspera = aula.pendientes?.length || 0;

  return (
    <article className={`tarjeta-clase ${colorDe(aula.id)}`}>
      <a className="clase-enlace" href={`#/aulas/${aula.id}`}>
        <div className="clase-franja">
          <h2 className="clase-nombre" title={aula.nombre}>{aula.nombre}</h2>
          <p className="clase-nivel">{nivelLegible(aula.nivel)}</p>
          {aula.profesor && <p className="clase-profe">{aula.profesor}</p>}
        </div>
        <div className="clase-cuerpo">
          <p className="clase-dato"><I n="aula" tamano={16} /> {alumnos} alumno{alumnos === 1 ? '' : 's'}</p>
          {enEspera > 0 && <p className="clase-dato clase-aviso"><I n="escudo" tamano={16} /> {enEspera} en espera</p>}
          {aula.modulos.length > 0 ? (
            <ul className="clase-modulos" aria-label="Módulos del año">
              {aula.modulos.map((m) => <li key={m.id} className="chip">{m.nombre}</li>)}
            </ul>
          ) : <p className="clase-dato texto-suave">Sin módulos todavía</p>}
        </div>
      </a>
      <div className="clase-pie">
        <a className="icono-clase" href={`#/actividades/${aula.id}`} aria-label={`Actividades de ${aula.nombre}`} title="Actividades"><I n="tarea" tamano={20} /></a>
        <a className="icono-clase" href={`#/diagnostico/${aula.id}`} aria-label={`Diagnóstico de ${aula.nombre}`} title="Diagnóstico"><I n="cerebro" tamano={20} /></a>
        <button type="button" className="icono-clase" onClick={() => acciones.copiar(aula)}
          aria-label={`Copiar el código ${aula.codigo} de ${aula.nombre}`} title={copiado ? '¡Copiado!' : 'Copiar código'}>
          <I n={copiado ? 'check' : 'copiar'} tamano={20} />
        </button>
        <MenuClase aula={aula} acciones={acciones} />
      </div>
    </article>
  );
}

function Volver() {
  return <button type="button" className="btn btn-blanco btn-chico volver-clases" onClick={() => ir('/aulas')}><I n="atras" tamano={16} /> Mis clases</button>;
}

/** Dentro del aula: todo lo de esa clase se maneja aquí. */
function DetalleClase({ aula, copiado, acciones, enfocarConfig }) {
  const inicial = useMemo(() => ({
    nombre: aula.nombre, nivel: aula.nivel || '', modulos: aula.modulos.map((m) => m.id), requiere_aprobacion: !!aula.requiere_aprobacion,
  }), [aula]);
  // "Configurar" desde el menú ⋮ abre directo la pestaña de configuración.
  const [pestana, setPestana] = useState(() => (enfocarConfig.current ? 'config' : 'avance'));

  // "Configurar" desde el menú ⋮ de la tarjeta: baja directo al formulario.
  useEffect(() => {
    if (!enfocarConfig.current) return;
    enfocarConfig.current = false;
    const caja = document.getElementById('config-clase');
    caja?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    caja?.querySelector('input')?.focus({ preventScroll: true });
  }, [enfocarConfig]);

  return (
    <div className="pila-lg">
      <div className="fila-entre clases-cabecera">
        <div className="pila-sm">
          <Volver />
          <div>
            <span className="sobre"><I n="aula" tamano={14} /> {nivelLegible(aula.nivel)}</span>
            <h1 className="t-xl clase-titulo" style={{ margin: '4px 0 0' }}>{aula.nombre}</h1>
          </div>
        </div>
        <span className="fila" style={{ gap: 8, flexWrap: 'wrap' }}>
          <a className="btn btn-blanco btn-chico" href={`#/actividades/${aula.id}`}><I n="tarea" tamano={16} /> Actividades</a>
          <a className="btn btn-blanco btn-chico" href={`#/diagnostico/${aula.id}`}><I n="cerebro" tamano={16} /> Diagnóstico</a>
        </span>
      </div>

      {/* Pestañas del aula: "Avance" (por defecto) y "Alumnos y configuración". */}
      <div className="chips" role="tablist" aria-label="Secciones del aula" style={{ margin: 0 }}>
        {[['avance', 'Avance', 'pulso'], ['config', 'Alumnos y configuración', 'ajustes']].map(([id, texto, icono]) => (
          <button key={id} type="button" role="tab" id={`pestana-${id}`} aria-selected={pestana === id} aria-controls={`panel-${id}`}
            className={`chip-tab${pestana === id ? ' activo' : ''}`} onClick={() => setPestana(id)}>
            <I n={icono} tamano={14} /> {texto}
            {id === 'config' && aula.pendientes.length > 0 && ` · ${aula.pendientes.length} en espera`}
          </button>
        ))}
      </div>

      {pestana === 'avance' ? (
        <div role="tabpanel" id="panel-avance" aria-labelledby="pestana-avance">
          <AvanceAula aula={aula} onQuitarAlumno={acciones.quitarDesdeAvance} />
        </div>
      ) : (
      <div role="tabpanel" id="panel-config" aria-labelledby="pestana-config" className="pila-lg">
      <section className="tarjeta-codigo codigo-arriba">
        <div>
          <span className="sobre claro">Código de grupo · {aula.nombre}</span>
          <p className="codigo-grande">{aula.codigo}</p>
          <span className="cuerpo-sm" style={{ opacity: 0.8 }}>
            {aula.requiere_aprobacion ? 'Con el código piden entrar y tú los apruebas.' : 'Con este código entran directo a tu aula.'}
          </span>
        </div>
        <div className="pila-sm" style={{ alignItems: 'flex-end' }}>
          <button className="btn btn-blanco btn-chico" onClick={() => acciones.copiar(aula)}><I n="copiar" tamano={16} /> {copiado ? '¡Copiado!' : 'Copiar'}</button>
          <button className="enlace-claro" onClick={() => acciones.regenerar(aula)}>Regenerar código</button>
        </div>
      </section>

      <div className="grid-12">
        <div className="col-7 pila-lg" id="config-clase">
          <FormGrupo inicial={inicial} titulo="Configuración del salón" textoBoton="Guardar cambios" onGuardar={acciones.guardar} />
          <button className="btn btn-blanco btn-chico" style={{ alignSelf: 'flex-start' }} onClick={() => acciones.borrar(aula)}>Borrar aula</button>
        </div>
        <div className="col-5 pila-lg">
          <section className="tarjeta">
            <div className="fila-entre" style={{ marginBottom: 10 }}>
              <h2 className="t-md" style={{ margin: 0 }}><I n="escudo" tamano={20} className="texto-naranja" /> Solicitudes de ingreso</h2>
              <span className="chip">{aula.pendientes.length}</span>
            </div>
            {aula.pendientes.length === 0 ? (
              <p className="cuerpo-sm texto-suave" style={{ margin: 0 }}>
                {aula.requiere_aprobacion ? 'Nadie está esperando. Cuando alguien use el código aparecerá aquí.' : 'Tu grupo entra solo con el código. Activa “Yo apruebo a cada alumno” si quieres revisar quién entra.'}
              </p>
            ) : (
              <ul className="lista-alumnos">
                {aula.pendientes.map((al) => (
                  <li key={al.id}>
                    <span style={{ flex: 1 }}><b className="t-sm">{al.apodo}</b> <small className="texto-suave">@{al.usuario}</small></span>
                    <button className="btn btn-verde btn-chico" onClick={() => acciones.aprobar(al)}><I n="check" tamano={14} /> Aceptar</button>
                    <button className="btn btn-blanco btn-chico" onClick={() => acciones.rechazar(al)}>Rechazar</button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="tarjeta">
            <div className="fila-entre" style={{ marginBottom: 10 }}>
              <h2 className="t-md" style={{ margin: 0 }}><I n="aula" tamano={20} className="texto-naranja" /> Alumnos del grupo</h2>
              <span className="chip">{aula.alumnos.length}</span>
            </div>
            {/* El backend ya los manda en orden alfabético por apodo. */}
            {aula.alumnos.length === 0 ? <p className="cuerpo-sm texto-suave" style={{ margin: 0 }}>Comparte el código para que se unan.</p> : (
              <ul className="lista-alumnos">
                {aula.alumnos.map((al) => (
                  <li key={al.id}>
                    <span style={{ flex: 1 }}><b className="t-sm">{al.apodo}</b> <small className="texto-suave">@{al.usuario}</small></span>
                    <button className="btn btn-blanco btn-chico" onClick={() => acciones.quitar(al)}>Quitar</button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
      </div>
      )}
    </div>
  );
}

export default function Aulas({ retoId }) {
  const [aulas, setAulas] = useState(null);
  const [error, setError] = useState(null);
  const [copiado, copiar] = useCopiarCodigo();
  const enfocarConfig = useRef(false);

  const cargar = useCallback(async () => {
    const r = await api.aulas();
    setAulas(r.aulas);
  }, []);
  useEffect(() => { cargar().catch((e) => setError(e.message)); }, [cargar]);

  const creando = retoId === 'nueva';
  const sel = aulas && retoId && !creando ? aulas.find((a) => String(a.id) === String(retoId)) : null;

  // Al cambiar de vista se limpia el error; si el aula de la URL ya no existe, de vuelta a la cuadrícula.
  useEffect(() => { setError(null); }, [retoId]);
  useEffect(() => { if (aulas && retoId && !creando && !sel) ir('/aulas'); }, [aulas, retoId, creando, sel]);

  const reemplazar = (a) => setAulas((xs) => xs.map((x) => (x.id === a.id ? a : x)));
  const intentar = (fn) => async (...args) => {
    setError(null);
    try { await fn(...args); } catch (e) { setError(e.message); }
  };

  const acciones = {
    copiar,
    configurar: (a) => { enfocarConfig.current = true; ir(`/aulas/${a.id}`); },
    guardar: intentar(async (f) => reemplazar(await api.editarAula(sel.id, { ...f, nombre: f.nombre.trim() }))),
    regenerar: intentar(async (a) => {
      if (!window.confirm(`El código anterior de ${a.nombre} dejará de servir. ¿Generar uno nuevo?`)) return;
      reemplazar(await api.regenerarCodigo(a.id));
    }),
    borrar: intentar(async (a) => {
      if (!window.confirm(`¿Borrar el aula ${a.nombre}? Los alumnos no pierden su progreso.`)) return;
      await api.borrarAula(a.id);
      setAulas((xs) => xs.filter((x) => x.id !== a.id));
      if (sel?.id === a.id) ir('/aulas');
    }),
    aprobar: intentar(async (al) => reemplazar(await api.aprobarAlumno(sel.id, al.id))),
    rechazar: intentar(async (al) => reemplazar(await api.rechazarAlumno(sel.id, al.id))),
    quitar: intentar(async (al) => {
      if (!window.confirm(`¿Quitar a ${al.apodo} del aula?`)) return;
      await api.expulsar(sel.id, al.id);
      await cargar();
    }),
    // Desde el detalle de un alumno en Avance: regresa si sí se quitó (para cerrar el detalle y recargar).
    quitarDesdeAvance: async (al) => {
      if (!window.confirm(`¿Quitar a ${al.apodo} del aula?`)) return false;
      setError(null);
      try { await api.expulsar(sel.id, al.id); await cargar(); return true; } catch (e) { setError(e.message); return false; }
    },
  };
  const crear = intentar(async (f) => {
    const a = await api.crearAula({ ...f, nombre: f.nombre.trim(), nivel: f.nivel || null });
    setAulas((xs) => [...xs, a]);
    ir('/aulas');
  });

  const aviso = error && <div className="aviso-casi" role="alert">{error}</div>;
  if (!aulas) return error ? aviso : <p className="cuerpo-md texto-suave">Cargando aulas…</p>;

  if (creando) {
    return (
      <div className="pila-lg">
        <Volver />
        {aviso}
        <FormGrupo inicial={VACIO} titulo="Crear clase" textoBoton="Crear clase" onGuardar={crear} onCancelar={() => ir('/aulas')} />
      </div>
    );
  }

  if (sel) {
    return (
      <>
        {aviso && <div style={{ marginBottom: 16 }}>{aviso}</div>}
        <DetalleClase aula={sel} copiado={copiado === sel.id} acciones={acciones} enfocarConfig={enfocarConfig} />
      </>
    );
  }

  return (
    <div className="pila-lg">
      <div className="fila-entre clases-cabecera">
        <div>
          <span className="sobre"><I n="aula" tamano={14} /> Modo Aula</span>
          <h1 className="t-xl" style={{ margin: '4px 0 0' }}>Clases</h1>
        </div>
        {aulas.length > 0 && <button type="button" className="btn btn-naranja btn-chico" onClick={() => ir('/aulas/nueva')}>+ Crear clase</button>}
      </div>
      {aviso}
      <span className="solo-lector" role="status">{copiado ? 'Código copiado' : ''}</span>

      {aulas.length === 0 ? (
        <section className="tarjeta tarjeta-grande centro-col clases-vacio">
          <Ajolote estado="curioso" tamano={110} />
          <h2 className="t-lg" style={{ margin: 0 }}>Todavía no tienes clases</h2>
          <p className="cuerpo-md texto-suave" style={{ margin: 0 }}>Crea tu primera clase y comparte el código con tu grupo para que se unan.</p>
          <button type="button" className="btn btn-naranja" onClick={() => ir('/aulas/nueva')}>+ Crear clase</button>
        </section>
      ) : (
        <ul className="clases-rejilla">
          {aulas.map((a) => (
            <li key={a.id}><TarjetaClase aula={a} copiado={copiado === a.id} acciones={acciones} /></li>
          ))}
        </ul>
      )}
    </div>
  );
}
