import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { esParcheSubido, obtenerUrlParche } from '../services/especialidadesService';
import { temaDeEspecialidad } from '../styles/temaEspecialidad';
import './Parche.css';

/** De dónde sale la foto: la del manual es un archivo de la app; la que subió la dirección se baja con la sesión. */
function useFotoParche(insigniaUrl) {
  const subido = esParcheSubido(insigniaUrl);
  const [bajada, setBajada] = useState({ de: null, url: null });
  useEffect(() => {
    if (!subido) return undefined;
    let activo = true;
    obtenerUrlParche(insigniaUrl).then((url) => { if (activo) setBajada({ de: insigniaUrl, url }); });
    return () => { activo = false; };
  }, [insigniaUrl, subido]);
  if (!subido) return insigniaUrl || null;
  return bajada.de === insigniaUrl ? bajada.url : null;
}

/**
 * Parche de una especialidad. Si tiene la foto del parche del manual (insignia_url) se muestra esa, recortada;
 * si no, un parche redondo con el ícono de la categoría, borde de su color y costura punteada.
 * Las completadas llevan un tilde.
 */
export default function Parche({ especialidad, tamano = 72 }) {
  const { color, tinta, Icono } = temaDeEspecialidad(especialidad);
  const foto = useFotoParche(especialidad.insignia_url);
  const completa = Boolean(especialidad.completada);
  const clases = ['parche', foto && 'parche--foto', completa && 'is-done'].filter(Boolean).join(' ');

  return (
    <span
      className={clases}
      style={{ '--parche': color, '--parche-tinta': tinta, '--tam': `${tamano}px` }}
      aria-hidden="true"
    >
      {foto
        ? <img src={foto} alt="" loading="lazy" decoding="async" />
        : <Icono size={Math.round(tamano * 0.4)} strokeWidth={1.7} />}
      {completa && <span className="parche__ok"><Check size={Math.max(12, Math.round(tamano * 0.16))} strokeWidth={3} /></span>}
    </span>
  );
}
