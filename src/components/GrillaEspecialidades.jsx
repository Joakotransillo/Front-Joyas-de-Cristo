import { Link } from 'react-router-dom';
import { temaDeEspecialidad } from '../styles/temaEspecialidad';
import Parche from './Parche';
import './GrillaEspecialidades.css';

/** Parches en grilla: cada uno con el nombre y el código debajo, y lleva a la ficha de la especialidad. */
export default function GrillaEspecialidades({ especialidades }) {
  return (
    <ul className="esp-parches">
      {especialidades.map((item) => (
        <li key={item.id}>
          <Link
            className="esp-parches__item"
            to={'/especialidades/' + item.id}
            style={{ '--cat-tinta': temaDeEspecialidad(item).tinta }}
          >
            <Parche especialidad={item} tamano={88} />
            <strong>{item.nombre}</strong>
            {item.codigo && <small>{item.codigo}</small>}
            {item.completada && <span className="sr-only"> (completada)</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
