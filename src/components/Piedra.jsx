import { piedraDeUnidad } from '../styles/temaUnidad';

/** Piedra tallada con el color de la unidad, sobre un círculo suave. Es decorativa. */
export default function Piedra({ unidad, size = 34, className = '' }) {
  const piedra = piedraDeUnidad(unidad);
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 34 34" aria-hidden="true" focusable="false">
      <circle cx="17" cy="17" r="17" fill={piedra.fondo} />
      <path d="M11 10h12l4 5.5L17 27 7 15.5z" fill={piedra.color} />
      <path d="M7 15.5h20M17 27l-3.5-11.5L17 10l3.5 5.5z" fill="none" stroke="#FFFFFF" strokeWidth="1" opacity=".55" />
    </svg>
  );
}
