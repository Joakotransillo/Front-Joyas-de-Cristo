import { Check } from 'lucide-react';
import { temaDeEspecialidad } from '../styles/temaEspecialidad';
import './Parche.css';

/**
 * Parche redondo de una especialidad: borde del color de su categoría y costura punteada, como los de tela.
 * Si la especialidad tiene imagen (insignia_url) se usa esa; si no, el ícono de la categoría.
 * Las completadas llevan un tilde.
 */
export default function Parche({ especialidad, tamano = 72 }) {
  const { color, tinta, Icono } = temaDeEspecialidad(especialidad);
  const completa = Boolean(especialidad.completada);

  return (
    <span
      className={completa ? 'parche is-done' : 'parche'}
      style={{ '--parche': color, '--parche-tinta': tinta, '--tam': `${tamano}px` }}
      aria-hidden="true"
    >
      {especialidad.insignia_url
        ? <img src={especialidad.insignia_url} alt="" />
        : <Icono size={Math.round(tamano * 0.4)} strokeWidth={1.7} />}
      {completa && <span className="parche__ok"><Check size={Math.max(12, Math.round(tamano * 0.16))} strokeWidth={3} /></span>}
    </span>
  );
}
