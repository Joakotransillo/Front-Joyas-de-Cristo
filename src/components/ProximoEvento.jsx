import { useEffect, useState } from 'react';
import { CalendarDays, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { listarEventos } from '../services/eventosService';
import { cuandoEs } from '../utils/eventos';
import './ProximoEvento.css';

/**
 * Tarjeta del inicio de consejeros y dirección con el próximo evento del club.
 * Lleva al calendario (en el celular es el camino, porque la barra ya está llena).
 */
export default function ProximoEvento({ className = '' }) {
  const [estado, setEstado] = useState({ cargado: false, evento: null });

  useEffect(() => {
    let activo = true;
    listarEventos()
      .then(({ eventos }) => {
        if (activo) setEstado({ cargado: true, evento: eventos.find((evento) => evento.estado === 'PUBLICADO') || null });
      })
      .catch(() => { if (activo) setEstado({ cargado: true, evento: null }); });
    return () => { activo = false; };
  }, []);

  if (!estado.cargado) return null;
  const { evento } = estado;

  return (
    <Link className={('pe jc-ficha ' + className).trim()} to="/calendario">
      <span className="pe__icono" aria-hidden="true"><CalendarDays size={20} /></span>
      <span className="pe__texto">
        <small>{evento ? 'Próximo evento' : 'Calendario'}</small>
        <strong>{evento ? evento.titulo : 'No hay eventos próximos'}</strong>
        {evento && <span>{cuandoEs(evento)}{evento.lugar ? ' · ' + evento.lugar : ''}</span>}
      </span>
      <ChevronRight className="pe__ir" size={18} aria-hidden="true" />
    </Link>
  );
}
