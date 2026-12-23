import { ChevronDown, ChevronUp, Pencil, Trash2 } from 'lucide-react';
import './EditorPiezas.css';

// Lo que comparten los editores de la dirección (cuadernillos y especialidades).

export const mensajeError = (error, alternativo) => error?.response?.data?.mensaje || alternativo;
export const cantidad = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

/** Pregunta antes de borrar, en el mismo lugar. */
export function Confirmar({ texto, onSi, onNo, ocupado }) {
  return (
    <div className="cue-confirmar" role="alertdialog" aria-label={texto}>
      <p>{texto}</p>
      <div>
        <button type="button" className="cue-btn cue-btn--peligro" onClick={onSi} disabled={ocupado}>{ocupado ? 'Borrando...' : 'Sí, borrar'}</button>
        <button type="button" className="cue-btn" onClick={onNo} disabled={ocupado}>No</button>
      </div>
    </div>
  );
}

/** Botones chicos de una fila: subir, bajar, editar y borrar. */
export function Acciones({ nombre, esPrimero, esUltimo, ocupado, onMover, onEditar, onBorrar }) {
  return (
    <div className="cue-acciones">
      <button type="button" className="cue-icono" onClick={() => onMover('arriba')} disabled={ocupado || esPrimero} aria-label={`Subir ${nombre}`} title="Subir">
        <ChevronUp size={18} aria-hidden="true" />
      </button>
      <button type="button" className="cue-icono" onClick={() => onMover('abajo')} disabled={ocupado || esUltimo} aria-label={`Bajar ${nombre}`} title="Bajar">
        <ChevronDown size={18} aria-hidden="true" />
      </button>
      <button type="button" className="cue-icono" onClick={onEditar} disabled={ocupado} aria-label={`Editar ${nombre}`} title="Editar">
        <Pencil size={17} aria-hidden="true" />
      </button>
      <button type="button" className="cue-icono cue-icono--borrar" onClick={onBorrar} disabled={ocupado} aria-label={`Borrar ${nombre}`} title="Borrar">
        <Trash2 size={17} aria-hidden="true" />
      </button>
    </div>
  );
}
