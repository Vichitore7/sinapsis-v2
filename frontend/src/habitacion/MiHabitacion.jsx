// Ventanita de Inicio: la habitación actual del ajolote (solo para ver). Al tocarla lleva a la Habitación.
import { useEffect, useMemo, useState } from 'react';
import { useJuego } from '../estado/store.jsx';
import { api } from '../api.js';
import I from '../componentes/IconosUI.jsx';
import Escenario from './Escenario.jsx';
import { useNocheHabitacion } from './tema.js';
import { escenarioDe, imagenFondo } from './geometria.js';
import './habitacion.css';

export function animoDe(estado) {
  const b = estado.bienestar || {};
  if (estado.dormido) return 'dormido';
  if (b.comida <= 2) return 'hambriento';
  if (b.pecera <= 2 || b.alegria <= 2) return 'cansado';
  return 'feliz';
}

export default function MiHabitacion() {
  const { estado, tema } = useJuego();
  const noche = useNocheHabitacion(tema);
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let vivo = true;
    api.habitacion().then((d) => { if (vivo) setDatos(d); }).catch(() => { if (vivo) setError(true); });
    return () => { vivo = false; };
  }, []);

  const hab = datos && ((datos.catalogo.habitaciones || []).find((h) => h.id === datos.fondo)
    || { nombre: 'Acuario', imagen: datos.catalogo.escenario.imagen });
  const animo = animoDe(estado);
  const nivel = datos?.ampliacion || 0;
  const vista = useMemo(() => datos && { ...datos.catalogo, escenario: escenarioDe(datos.catalogo, nivel) }, [datos, nivel]);

  return (
    <a className="tarjeta mi-habitacion" href="#/habitacion" aria-label={`Mi habitación${hab ? `: ${hab.nombre}` : ''}. Ir a la habitación`}>
      <div className="fila-entre" style={{ marginBottom: 10 }}>
        <h2 className="t-md" style={{ margin: 0 }}><I n="habitacion" tamano={20} className="texto-naranja" /> Mi habitación</h2>
        {hab && <span className="chip">{hab.nombre}</span>}
      </div>
      <div className="mi-habitacion-vista">
        {datos ? (
          <Escenario catalogo={vista} objetos={datos.objetos} fondo={imagenFondo(hab.imagen, datos.catalogo, nivel)} noche={noche}
            editar={false} bloqueado seleccionado={null} seleccionar={() => {}} cambiar={() => {}} avisar={() => {}}
            animo={animo} reaccion={estado.dormido ? 'dormido' : null} dormido={estado.dormido}
            interactivo={false} traje={estado.traje} accesorios={estado.stickers} mundosSuperados={estado.mundosTerminados.length} />
        ) : <p className="cuerpo-sm texto-suave">{error ? 'No pudimos cargar tu habitación.' : 'Cargando tu habitación…'}</p>}
      </div>
      <span className="cuerpo-sm texto-naranja mi-habitacion-ir">Decorar y cuidar a {estado.nombreAjolote} <I n="flecha" tamano={14} /></span>
    </a>
  );
}
