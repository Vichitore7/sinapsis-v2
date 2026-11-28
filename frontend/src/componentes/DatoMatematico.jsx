// Tarjeta del dato curioso: al terminar un nivel (sus 3 ejercicios) aparece un matemático o matemática de la
// historia, con su sticker de Mix vestido como esa persona. Los datos viven en contenido/matematicos.js.
import Ajolote from './Ajolote.jsx';

export default function DatoMatematico({ persona, nuevo, nombreAjolote = 'Mix' }) {
  return (
    <section className="sm-card dato-mate" aria-label={`Dato curioso: ${persona.nombre}`}>
      <span className="dato-mate-arte">
        <Ajolote estado="feliz" tamano={118} traje={persona.id} etiqueta={`${nombreAjolote} vestido como ${persona.nombre}`} />
      </span>
      <div className="dato-mate-texto">
        <span className="etq dato-mate-chip">{nuevo ? '¡Sticker nuevo! · Dato curioso' : 'Dato curioso'}</span>
        <h3 className="subtitulo" style={{ margin: 0 }}>{persona.nombre}</h3>
        <small className="texto-suave">{persona.cuando}</small>
        <p className="cuerpo" style={{ margin: 0 }}>{persona.dato}</p>
      </div>
    </section>
  );
}
