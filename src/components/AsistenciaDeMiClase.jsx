import { useEffect, useState } from 'react';
import { AlertTriangle, ClipboardList, RefreshCw, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import AppShell from './AppShell';
import FotoPerfil from './FotoPerfil';
import { obtenerAsistenciaDeMiClase } from '../services/asistenciaService';
import { colorDeClase } from '../styles/temaClase';
import './AsistenciaDeMiClase.css';

const fechaCorta = (texto) => new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short' })
  .format(new Date(texto + 'T12:00:00'))
  .replace('.', '');

const fechaLarga = (texto) => new Intl.DateTimeFormat('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })
  .format(new Date(texto + 'T12:00:00'));

const sabados = (cantidad) => `${cantidad} ${cantidad === 1 ? 'sábado' : 'sábados'}`;

/**
 * Lo que ve un consejero de la asistencia: el porcentaje del año de su clase y de cada chico,
 * los últimos sábados y quién viene faltando seguido. La lista la toman la dirección y el secretario.
 */
export default function AsistenciaDeMiClase({ perfil }) {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError('');
    obtenerAsistenciaDeMiClase()
      .then((respuesta) => { if (activo) setDatos(respuesta); })
      .catch((fallo) => {
        if (activo) setError(fallo?.response?.data?.mensaje || 'No pudimos cargar la asistencia. Revisá la conexión e intentá de nuevo.');
      })
      .finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, [intento]);

  const chicos = datos?.conquistadores || [];
  const faltando = chicos.filter((chico) => chico.faltas_seguidas >= 2);

  return (
    <AppShell perfil={perfil}>
      <div className="amc">
        <header className="amc-head">
          <div className="amc-head__top">
            <span className="amc-head__eyebrow"><ClipboardList size={16} aria-hidden="true" />Asistencia</span>
            <Link className="amc-link" to="/puntos"><Trophy size={16} aria-hidden="true" />Ver puntos</Link>
          </div>
          <h1>{datos?.clase ? 'Clase ' + datos.clase.nombre : 'Tu clase'}</h1>
          <p>La lista la toma la dirección cada sábado. Acá ves cómo viene tu clase en {datos?.anio || new Date().getFullYear()}.</p>
        </header>

        {cargando ? (
          <div className="amc-state" role="status"><span className="amc-spinner" aria-hidden="true" />Cargando asistencia...</div>
        ) : error ? (
          <div className="amc-state">
            <p role="alert">{error}</p>
            <button type="button" className="amc-button" onClick={() => setIntento((actual) => actual + 1)}>
              <RefreshCw size={18} aria-hidden="true" />Intentar de nuevo
            </button>
          </div>
        ) : chicos.length === 0 ? (
          <p className="amc-state">Tu clase todavía no tiene conquistadores.</p>
        ) : (
          <>
            <section className="amc-total" style={{ '--clase': colorDeClase(datos.clase) }} aria-label="Asistencia de la clase">
              <strong>{datos.porcentaje_clase === null ? '—' : datos.porcentaje_clase + '%'}</strong>
              <div>
                <span>de asistencia de la clase este año</span>
                <small>
                  {datos.ultima_fecha ? 'Última lista: ' + fechaLarga(datos.ultima_fecha) : 'Todavía no se tomó lista este año'}
                </small>
              </div>
            </section>

            {faltando.length > 0 && (
              <section className="amc-alerta" aria-label="Vienen faltando">
                <AlertTriangle size={18} aria-hidden="true" />
                <p>
                  {faltando.length === 1 ? 'Viene faltando seguido: ' : 'Vienen faltando seguido: '}
                  {faltando.map((chico) => `${chico.nombre_completo.split(' ')[0]} (${sabados(chico.faltas_seguidas)})`).join(', ')}.
                  {' '}Quizás vale la pena escribirle a la familia.
                </p>
              </section>
            )}

            <ul className="amc-list">
              {chicos.map((chico) => (
                <li key={chico.id}>
                  <Link className="amc-row" to={`/clase/${chico.id}`} style={{ '--clase': colorDeClase(datos.clase) }}>
                    <span className="amc-avatar" aria-hidden="true"><FotoPerfil usuario={chico} /></span>
                    <div className="amc-row__info">
                      <div className="amc-row__top">
                        <strong>{chico.nombre_completo}</strong>
                        <span className="amc-pct">{chico.porcentaje === null ? '—' : chico.porcentaje + '%'}</span>
                      </div>
                      <div className="amc-bar" aria-hidden="true"><span style={{ width: (chico.porcentaje || 0) + '%' }} /></div>
                      <div className="amc-row__bottom">
                        <small>
                          {chico.sabados === 0 ? 'Sin sábados registrados' : `Vino ${chico.presentes} de ${sabados(chico.sabados)}`}
                        </small>
                        {chico.ultimos.length > 0 && (
                          <ol className="amc-dots" aria-label="Últimos sábados">
                            {chico.ultimos.map((dia) => (
                              <li
                                key={dia.fecha}
                                className={dia.presente ? 'is-vino' : ''}
                                title={`${fechaCorta(dia.fecha)}: ${dia.presente ? 'vino' : 'faltó'}`}
                                aria-label={`${fechaCorta(dia.fecha)}: ${dia.presente ? 'vino' : 'faltó'}`}
                              />
                            ))}
                          </ol>
                        )}
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </AppShell>
  );
}
