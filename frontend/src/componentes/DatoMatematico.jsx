// Ventana del dato curioso: al terminar un nivel (sus 3 ejercicios) aparece un matemático o matemática de la
// historia. Paso 1: el dato curioso. Al darle «Continuar», paso 2: Mix le regala el sticker de Mix vestido como
// esa persona (solo la primera vez; si ya lo tenía, la ventana se cierra). Los datos viven en contenido/matematicos.js.
import { useEffect, useRef, useState } from 'react';
import Ajolote from './Ajolote.jsx';

export default function DatoMatematico({ persona, nuevo, nombreAjolote = 'Mix' }) {
  const [paso, setPaso] = useState('dato'); // dato → sticker → cerrado
  const boton = useRef(null);
  useEffect(() => { boton.current?.focus(); }, [paso]);
  if (paso === 'cerrado') return null;

  const continuar = () => setPaso(paso === 'dato' && nuevo ? 'sticker' : 'cerrado');
  return (
    <div className="dato-mate-fondo" onKeyDown={(e) => e.key === 'Escape' && setPaso('cerrado')}>
      <section className="sm-card dato-mate" role="dialog" aria-modal="true" aria-labelledby="dato-mate-titulo">
        {paso === 'dato' ? (
          <>
            <span className="etq dato-mate-chip">Dato curioso</span>
            <h2 id="dato-mate-titulo" className="subtitulo" style={{ margin: 0 }}>{persona.nombre}</h2>
            <small className="texto-suave">{persona.cuando}</small>
            <p className="cuerpo dato-mate-texto">{persona.dato}</p>
            <button ref={boton} className="sm-btn ancho" onClick={continuar}>Continuar</button>
          </>
        ) : (
          <>
            <span className="etq dato-mate-chip">¡Sticker nuevo!</span>
            <span className="dato-mate-arte rebota">
              <Ajolote estado="celebrando" tamano={150} traje={persona.id} etiqueta={`${nombreAjolote} vestido como ${persona.nombre}`} />
            </span>
            <h2 id="dato-mate-titulo" className="subtitulo" style={{ margin: 0 }}>{nombreAjolote} como {persona.nombre}</h2>
            <p className="cuerpo" style={{ margin: 0 }}>Te regalo este sticker. Lo encuentras en tu Perfil → Stickers.</p>
            <button ref={boton} className="sm-btn ancho" onClick={continuar}>¡Gracias!</button>
          </>
        )}
      </section>
    </div>
  );
}
