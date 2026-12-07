import { useEffect, useMemo, useState } from 'react';
import { ChevronRight, RefreshCw, Search, ShieldCheck, Stethoscope, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import AppShell from '../components/AppShell';
import FotoPerfil from '../components/FotoPerfil';
import { obtenerPerfil } from '../services/authService';
import { obtenerPlanillas } from '../services/planillaMedicaService';
import { colorDeClase } from '../styles/temaClase';
import { estadoPlanilla, fechaLarga } from '../utils/planillaMedica';
import './PlanillasMedicasPage.css';

const normalizar = (texto = '') => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const FILTROS = [
  { valor: 'TODOS', nombre: 'Todos' },
  { valor: 'FALTA', nombre: 'Sin planilla' },
  { valor: 'VENCIDA', nombre: 'Vencidas' },
  { valor: 'AL_DIA', nombre: 'Al día' }
];

/** Planillas médicas del club: quién la tiene al día, vencida o sin cargar. Solo dirección. */
export default function PlanillasMedicasPage() {
  const [perfil, setPerfil] = useState(null);
  const [conquistadores, setConquistadores] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState('TODOS');

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError('');
    Promise.all([obtenerPlanillas(), obtenerPerfil().catch(() => null)])
      .then(([datos, usuario]) => {
        if (!activo) return;
        setConquistadores(datos.conquistadores);
        setPerfil(usuario);
      })
      .catch((fallo) => {
        if (activo) {
          setError(fallo?.response?.status === 403
            ? 'Solo la dirección y el secretario pueden ver las planillas médicas.'
            : fallo?.response?.data?.mensaje || 'No pudimos cargar las planillas. Revisá la conexión e intentá de nuevo.');
        }
      })
      .finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, [intento]);

  const cuenta = useMemo(() => {
    const totales = { TODOS: conquistadores.length, FALTA: 0, VENCIDA: 0, AL_DIA: 0 };
    conquistadores.forEach((item) => { totales[estadoPlanilla(item.planilla)] += 1; });
    return totales;
  }, [conquistadores]);

  const visibles = useMemo(() => {
    const texto = normalizar(busqueda.trim());
    return conquistadores.filter((item) => {
      if (filtro !== 'TODOS' && estadoPlanilla(item.planilla) !== filtro) return false;
      return !texto || normalizar(item.nombre_completo).includes(texto);
    });
  }, [conquistadores, busqueda, filtro]);

  return (
    <AppShell perfil={perfil}>
      <div className="pm">
        <header className="pm-head">
          <span className="pm-head__eyebrow"><Stethoscope size={16} aria-hidden="true" />Dirección</span>
          <h1>Planillas médicas</h1>
          <p className="pm-privado"><ShieldCheck size={16} aria-hidden="true" />Datos de salud: solo la dirección y el secretario pueden verlos.</p>
        </header>

        {cargando ? (
          <div className="pm-state" role="status"><span className="pm-spinner" aria-hidden="true" />Cargando planillas...</div>
        ) : error ? (
          <div className="pm-state">
            <p role="alert">{error}</p>
            <button type="button" className="pm-btn" onClick={() => setIntento((actual) => actual + 1)}>
              <RefreshCw size={18} aria-hidden="true" />Intentar de nuevo
            </button>
          </div>
        ) : (
          <>
            <div className="pm-filtros" role="group" aria-label="Filtrar por estado de la planilla">
              {FILTROS.map((opcion) => (
                <button
                  key={opcion.valor}
                  type="button"
                  className={'pm-filtro pm-filtro--' + opcion.valor.toLowerCase() + (filtro === opcion.valor ? ' is-on' : '')}
                  aria-pressed={filtro === opcion.valor}
                  onClick={() => setFiltro(opcion.valor)}
                >
                  <strong>{cuenta[opcion.valor]}</strong>{opcion.nombre}
                </button>
              ))}
            </div>

            <label className="pm-search">
              <Search size={18} aria-hidden="true" />
              <span className="sr-only">Buscar conquistador</span>
              <input type="search" placeholder="Buscar conquistador" value={busqueda} onChange={(event) => setBusqueda(event.target.value)} />
              {busqueda && (
                <button type="button" onClick={() => setBusqueda('')} aria-label="Borrar búsqueda"><X size={16} aria-hidden="true" /></button>
              )}
            </label>

            {visibles.length === 0 ? (
              <div className="pm-state"><p>{conquistadores.length === 0 ? 'Todavía no hay conquistadores activos.' : 'No hay conquistadores que coincidan.'}</p></div>
            ) : (
              <ul className="pm-lista">
                {visibles.map((item) => {
                  const estado = estadoPlanilla(item.planilla);
                  return (
                    <li key={item.id}>
                      <Link className="pm-fila" to={'/planillas-medicas/' + item.id}>
                        <span className="pm-avatar" style={{ '--clase': item.clase ? colorDeClase(item.clase) : 'var(--jc-pino)' }} aria-hidden="true">
                          <FotoPerfil usuario={item} />
                        </span>
                        <span className="pm-fila__quien">
                          <strong>{item.nombre_completo}</strong>
                          <span>{[item.clase?.nombre, item.unidad?.nombre].filter(Boolean).join(' · ') || 'Sin clase'}</span>
                        </span>
                        <span className={'pm-estado pm-estado--' + estado.toLowerCase()}>
                          {estado === 'FALTA' ? 'Falta cargar' : `${estado === 'VENCIDA' ? 'Vencida' : 'Al día'} · ${fechaLarga(item.planilla.fecha, true)}`}
                        </span>
                        <ChevronRight className="pm-fila__ir" size={18} aria-hidden="true" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
