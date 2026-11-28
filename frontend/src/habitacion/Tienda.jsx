import { useState } from 'react';
import I from '../componentes/IconosUI.jsx';
import { recurso } from './Escenario.jsx';
import { imagenFondo } from './geometria.js';

// Sirve para stickers y para habitaciones: las dos tienen precio y trajineraRequerida.
export function estadoCompra(sticker, inventario, trajineras, saldo) {
  if (inventario.includes(sticker.id)) return 'adquirido';
  if (sticker.trajineraRequerida !== 0 && !trajineras.some(t => t.numero === sticker.trajineraRequerida && t.superada)) return 'bloqueado';
  return saldo >= sticker.precio ? 'disponible' : 'sinSaldo';
}

/** Ampliar el cuarto va en orden: normal → mediano → grande. */
export function estadoAmpliacion(a, actual, trajineras, saldo) {
  if (a.nivel <= actual) return 'adquirido';
  if (a.nivel > actual + 1) return 'bloqueado';
  return estadoCompra(a, [], trajineras, saldo);
}

/** Stickers de una habitación, agrupados por la trajinera que los desbloquea. */
export function stickersDe(catalogo, habitacion) {
  return catalogo.stickers.filter(s => (s.habitacion || 'acuario') === habitacion);
}

function Articulo({ item, estado, imagen, detalle, ocupado, comprar, adquirido = 'Adquirido', ancho = false }) {
  return <article className={`hab-item hab-item-tienda estado-${estado}${ancho ? ' hab-item-fondo' : ''}`}>
    <div className="hab-item-ilustracion"><img src={imagen} alt=""/></div>
    <div className="hab-item-meta">
      <strong>{item.nombre}</strong>
      <small>{detalle}</small>
    </div>
    <div className="hab-item-pie">
      <small className="hab-precio"><I n="estrella" tamano={17} className="texto-selva hab-estrella"/> {item.precio}</small>
      <button type="button" className="hab-btn" disabled={ocupado || estado !== 'disponible'} onClick={() => comprar(item)}>
        {estado === 'adquirido' ? adquirido : estado === 'bloqueado' ? <><I n="candado" tamano={15}/> Bloqueado</> : estado === 'sinSaldo' ? 'Faltan estrellas' : 'Comprar'}
      </button>
    </div>
  </article>;
}

const desbloqueo = (numero, inicio) => numero === 0 ? inicio : `Se desbloquea al superar la trajinera ${numero}`;

export default function Tienda({ catalogo, inventario, fondos = ['acuario'], fondoActivo = 'acuario', ampliacion = 0, trajineras, saldo, ocupado, comprar, comprarFondo, ampliar, noche = false }) {
  const habitaciones = catalogo.habitaciones || [];
  const ampliaciones = catalogo.ampliaciones || [];
  const [apartado, setApartado] = useState('stickers');
  const [vista, setVista] = useState(fondoActivo);
  const imagenActiva = (habitaciones.find(h => h.id === fondoActivo) || habitaciones[0])?.imagen;
  const propios = stickersDe(catalogo, vista);
  const grupos = [...new Set(propios.map(s => s.trajineraRequerida))].sort((a,b) => a-b);
  const superadas = trajineras.filter(t => t.superada).length;
  const nombreVista = habitaciones.find(h => h.id === vista)?.nombre || 'Acuario';
  return <>
    <div className="hab-seccion-head"><h2>Tienda</h2><span className="hab-seccion-badge">Saldo <I n="estrella" tamano={15} className="texto-selva hab-estrella"/> {saldo}</span></div>
    <p>Supera trajineras de {catalogo.mapaTienda.nombre} para desbloquear habitaciones y decoraciones. Compra con tus estrellas verdes.</p>
    <div className="hab-tienda-progreso">
      <div className="hab-tienda-progreso-head"><strong>{superadas} de {trajineras.length} trajineras superadas</strong><a href="#/mapa" className="hab-enlace">Ir al mapa</a></div>
      <progress value={superadas} max={trajineras.length || 1} aria-label="Trajineras superadas"/>
    </div>

    {habitaciones.length > 1 && <div className="hab-tienda-apartados" role="tablist" aria-label="Apartados de la tienda">
      {[['stickers', 'Stickers'], ['habitaciones', 'Habitaciones']].map(([id, t]) =>
        <button key={id} type="button" role="tab" aria-selected={apartado === id} onClick={() => setApartado(id)}>{t}</button>)}
    </div>}

    {apartado === 'habitaciones' && habitaciones.length > 1 && <section className="hab-tienda-grupo" aria-label="Habitaciones">
      <div className="hab-seccion-head"><h3>Habitaciones</h3><span className="hab-seccion-badge">{fondos.length} de {habitaciones.length}</span></div>
      <p>Al comprar una habitación, cámbiala en Decorar. Tus stickers sirven en todas.</p>
      <div className="hab-tienda-estante">
        {habitaciones.map(h => <Articulo key={h.id} item={h} ancho ocupado={ocupado} comprar={comprarFondo} adquirido="Ya es tuya"
          estado={estadoCompra(h, fondos, trajineras, saldo)} imagen={recurso(h.imagen, noche)}
          detalle={`${h.descripcion} ${desbloqueo(h.trajineraRequerida, 'Disponible desde el inicio.')}`.trim()}/>)}
      </div>
    </section>}

    {apartado === 'habitaciones' && ampliaciones.length > 1 && <section className="hab-tienda-grupo" aria-label="Tamaño del cuarto">
      <div className="hab-seccion-head"><h3>Amplía tu cuarto</h3><span className="hab-seccion-badge">{ampliaciones[ampliacion]?.nombre}</span></div>
      <p>Un cuarto más grande tiene más piso y paredes para decorar. Sirve para todas tus habitaciones y lo que ya pusiste se queda en su lugar.</p>
      <div className="hab-tienda-estante">
        {ampliaciones.filter(a => a.nivel > 0).map(a => {
          const estado = estadoAmpliacion(a, ampliacion, trajineras, saldo);
          const detalle = a.nivel > ampliacion + 1 ? `Primero amplía a ${ampliaciones[a.nivel - 1].nombre.toLowerCase()}.` : desbloqueo(a.trajineraRequerida, 'Disponible desde el inicio.');
          return <Articulo key={a.id} item={a} ancho ocupado={ocupado} comprar={ampliar} adquirido="Ya lo tienes" estado={estado}
            imagen={recurso(imagenFondo(imagenActiva || catalogo.escenario.imagen, catalogo, a.nivel), noche)} detalle={`${a.descripcion} ${detalle}`}/>;
        })}
      </div>
    </section>}

    {apartado === 'stickers' && habitaciones.length > 1 && <div className="hab-tienda-filtro" role="group" aria-label="Ver stickers de la habitación">
      {habitaciones.map(h => <button key={h.id} type="button" aria-pressed={vista === h.id} onClick={() => setVista(h.id)}>{h.nombre}</button>)}
    </div>}

    {apartado === 'stickers' && grupos.map(numero => {
      const t = trajineras.find(t => t.numero === numero);
      return <section key={numero} className="hab-tienda-grupo">
        <div className="hab-seccion-head"><h3>{numero === 0 ? `${nombreVista}: desde el inicio` : `${nombreVista} · Trajinera ${numero}${t?.titulo ? ` · ${t.titulo}` : ''}`}</h3><span className="hab-seccion-badge">{numero===0?'Inicio':t?.superada?'Desbloqueado':'Bloqueado'}</span></div>
        {numero !== 0 && <p>{t?.superada ? 'Trajinera superada' : t ? `Completa sus retos (${t.resueltos}/${t.total})` : 'Todavía no disponible'}</p>}
        <div className="hab-tienda-estante">
          {propios.filter(s => s.trajineraRequerida === numero).map(s => <Articulo key={s.id} item={s} ocupado={ocupado} comprar={comprar}
            estado={estadoCompra(s, inventario, trajineras, saldo)} imagen={recurso(s.imagen, noche)}
            detalle={desbloqueo(numero, 'Disponible desde el inicio')}/>)}
        </div>
      </section>;
    })}
  </>;
}
