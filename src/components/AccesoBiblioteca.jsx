import { Link } from 'react-router-dom';
import { ChevronRight, Library } from 'lucide-react';
import './AccesoBiblioteca.css';

/** Tarjeta de acceso a una sección desde el inicio. Solo se ve en el celular (en la computadora está en el menú). */
export function AccesoRapido({ to, Icono, titulo, detalle }) {
  return (
    <Link className="acceso-bib jc-ficha" to={to}>
      <span className="acceso-bib__icono" aria-hidden="true"><Icono size={20} /></span>
      <span className="acceso-bib__texto">
        <strong>{titulo}</strong>
        <small>{detalle}</small>
      </span>
      <ChevronRight size={18} aria-hidden="true" />
    </Link>
  );
}

/**
 * Acceso a la biblioteca desde el inicio. Solo se ve en el celular:
 * en la computadora la biblioteca ya está en el menú lateral.
 */
export default function AccesoBiblioteca() {
  return <AccesoRapido to="/biblioteca" Icono={Library} titulo="Biblioteca" detalle="Cursos de lectura, Elena de White y más" />;
}
