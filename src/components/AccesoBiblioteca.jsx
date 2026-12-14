import { Link } from 'react-router-dom';
import { ChevronRight, Library } from 'lucide-react';
import './AccesoBiblioteca.css';

/**
 * Acceso a la biblioteca desde el inicio. Solo se ve en el celular:
 * en la computadora la biblioteca ya está en el menú lateral.
 */
export default function AccesoBiblioteca() {
  return (
    <Link className="acceso-bib jc-ficha" to="/biblioteca">
      <span className="acceso-bib__icono" aria-hidden="true"><Library size={20} /></span>
      <span className="acceso-bib__texto">
        <strong>Biblioteca y videoteca</strong>
        <small>Libros, manuales y videos del club</small>
      </span>
      <ChevronRight size={18} aria-hidden="true" />
    </Link>
  );
}
