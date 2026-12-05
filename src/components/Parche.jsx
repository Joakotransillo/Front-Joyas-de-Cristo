import { Check } from 'lucide-react';
import { temaDeEspecialidad } from '../styles/temaEspecialidad';
import './Parche.css';

/**
 * Parche de una especialidad. Si tiene la foto del parche del manual (insignia_url) se muestra esa, recortada;
 * si no, un parche redondo con el ícono de la categoría, borde de su color y costura punteada.
 * Las completadas llevan un tilde.
 */
export default function Parche({ especialidad, tamano = 72 }) {
  const { color, tinta, Icono } = temaDeEspecialidad(especialidad);
  const completa = Boolean(especialidad.completada);
  const clases = ['parche', especialidad.insignia_url && 'parche--foto', completa && 'is-done'].filter(Boolean).join(' ');

  return (
    <span
      className={clases}
      style={{ '--parche': color, '--parche-tinta': tinta, '--tam': `${tamano}px` }}
      aria-hidden="true"
    >
      {especialidad.insignia_url
        ? <img src={especialidad.insignia_url} alt="" loading="lazy" decoding="async" />
        : <Icono size={Math.round(tamano * 0.4)} strokeWidth={1.7} />}
      {completa && <span className="parche__ok"><Check size={Math.max(12, Math.round(tamano * 0.16))} strokeWidth={3} /></span>}
    </span>
  );
}
