import { useEffect, useMemo, useState } from 'react';
import { RefreshCw, Search, Trophy } from 'lucide-react';
import AppShell from '../components/AppShell';
import FotoPerfil from '../components/FotoPerfil';
import { obtenerPerfil } from '../services/authService';
import { formatearPuntos, obtenerPuntos } from '../services/puntosService';
import { colorDeClase } from '../styles/temaClase';
import './PuntosPage.css';

const MARCAS = [
  { campo: 'biblia', etiqueta: 'Biblia' },
  { campo: 'cuota', etiqueta: 'Cuota' },
  { campo: 'panuelo', etiqueta: 'Pañuelo' }
];

const sabadosTexto = (cantidad) => `${cantidad} ${cantidad === 1 ? 'sábado' : 'sábados'}`;
const sinTildes = (texto) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function Puesto({ numero }) {
  const clase = numero <= 3 ? `pt-puesto is-podio is-${numero}` : 'pt-puesto';
  return <span className={clase} aria-label={`Puesto ${numero}`}>{numero}</span>;
}

// "Vino 12 sábados · Biblia 10 · Cuota 3 meses · Pañuelo 11"
function detalleDe(chico) {
  return [`Vino ${sabadosTexto(chico.presentes)}`, ...MARCAS.map(({ campo, etiqueta }) => `${etiqueta} ${chico.marcas[campo]}${campo === 'cuota' ? (chico.marcas[campo] === 1 ? ' mes' : ' meses') : ''}`)].join(' · ');
}

function ListaUnidades({ unidades, miUnidadId }) {
  if (unidades.length === 0) {
    return <p className="pt-empty">Todavía no hay conquistadores asignados a unidades.</p>;
  }
  return (
    <ol className="pt-list">
      {unidades.map((unidad) => (
        <li key={unidad.id} className={unidad.id === miUnidadId ? 'pt-row is-mia' : 'pt-row'}>
          <Puesto numero={unidad.puesto} />
          <div className="pt-row__who">
            <strong>{unidad.nombre}{unidad.id === miUnidadId && <span className="pt-tag">Tu unidad</span>}</strong>
            <span>
              {unidad.integrantes} {unidad.integrantes === 1 ? 'integrante' : 'integrantes'} · {formatearPuntos(unidad.puntos)} puntos en total
            </span>
          </div>
          <div className="pt-row__pts">
            <strong>{formatearPuntos(unidad.promedio)}</strong>
            <small>por chico</small>
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function PuntosPage() {
  const [perfil, setPerfil] = useState(null);
  const [anio, setAnio] = useState(null);
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);
  const [vista, setVista] = useState('individual');
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    obtenerPerfil().then(setPerfil).catch(() => {});
  }, []);

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError('');
    obtenerPuntos(anio)
      .then((respuesta) => { if (activo) setDatos(respuesta); })
      .catch((fallo) => {
        if (activo) setError(fallo?.response?.data?.mensaje || 'No pudimos cargar los puntos. Revisá la conexión e intentá de nuevo.');
      })
      .finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, [anio, intento]);

  const esConquistador = datos ? datos.individual === null : perfil?.rol === 'CONQUISTADOR';

  const individualFiltrado = useMemo(() => {
    const lista = datos?.individual || [];
    const texto = sinTildes(busqueda.trim());
    if (!texto) return lista;
    return lista.filter((chico) => sinTildes(`${chico.nombre_completo} ${chico.unidad?.nombre || ''}`).includes(texto));
  }, [datos, busqueda]);

  const anioMostrado = datos?.anio || anio || new Date().getFullYear();

  return (
    <AppShell perfil={perfil}>
      <div className="pt">
        <header className="pt-head">
          <span className="pt-head__eyebrow"><Trophy size={16} aria-hidden="true" />Puntos</span>
          <div className="pt-head__row">
            <h1>Ranking {anioMostrado}</h1>
            {datos?.anios?.length > 1 && (
              <label className="pt-year">
                <span className="sr-only">Año</span>
                <select aria-label="Año del ranking" value={anioMostrado} onChange={(event) => setAnio(Number(event.target.value))}>
                  {datos.anios.map((opcion) => <option key={opcion} value={opcion}>{opcion}</option>)}
                </select>
              </label>
            )}
          </div>
          <p className="pt-rules">
            Cada sábado, <b>presente suma 1 punto</b> y <b>Biblia y pañuelo suman 0,5</b> cada una. La <b>cuota suma 0,5 una vez por mes</b>.
            {datos && (datos.sabados === 0
              ? <> Todavía no se cargó asistencia en {anioMostrado}.</>
              : datos.sabados === 1
                ? <> Va 1 sábado cargado en {anioMostrado}.</>
                : <> Van {datos.sabados} sábados cargados en {anioMostrado}.</>)}
          </p>
        </header>

        {cargando && !datos ? (
          <div className="pt-state" role="status"><span className="pt-spinner" aria-hidden="true" />Cargando puntos...</div>
        ) : error ? (
          <div className="pt-state">
            <p role="alert">{error}</p>
            <button type="button" className="pt-button" onClick={() => setIntento((actual) => actual + 1)}>
              <RefreshCw size={18} aria-hidden="true" />Intentar de nuevo
            </button>
          </div>
        ) : esConquistador ? (
          <div className={cargando ? 'pt-body is-loading' : 'pt-body'}>
            {datos.yo ? (
              <section className="pt-me" aria-label="Tus puntos">
                <div className="pt-me__main">
                  <Puesto numero={datos.yo.puesto} />
                  <div>
                    <strong className="pt-me__pts">{formatearPuntos(datos.yo.puntos)} <small>puntos</small></strong>
                    <p>Puesto {datos.yo.puesto} de {datos.yo.participantes}</p>
                  </div>
                </div>
                <ul className="pt-chips">
                  <li><b>{datos.yo.presentes}</b> {datos.yo.presentes === 1 ? 'sábado' : 'sábados'}</li>
                  {MARCAS.map(({ campo, etiqueta }) => <li key={campo}><b>{datos.yo.marcas[campo]}</b> {etiqueta.toLowerCase()}</li>)}
                </ul>
                {datos.yo.unidad && (
                  <p className="pt-me__unidad">
                    Tu unidad, <b>{datos.yo.unidad.nombre}</b>, va {datos.yo.unidad.puesto}.º con {formatearPuntos(datos.yo.unidad.promedio)} puntos por chico.
                  </p>
                )}
              </section>
            ) : (
              <p className="pt-empty">Todavía no tenés puntos este año.</p>
            )}

            <section className="pt-section" aria-labelledby="pt-unidades">
              <h2 id="pt-unidades">Ranking por unidad</h2>
              <p className="pt-section__sub">Se compara el promedio de puntos por integrante, así no gana la unidad más grande.</p>
              <ListaUnidades unidades={datos.unidades} miUnidadId={datos.yo?.unidad?.id} />
            </section>
          </div>
        ) : (
          <div className={cargando ? 'pt-body is-loading' : 'pt-body'}>
            <div className="pt-tabs" role="tablist" aria-label="Tipo de ranking">
              <button type="button" role="tab" aria-selected={vista === 'individual'} className={vista === 'individual' ? 'is-on' : ''} onClick={() => setVista('individual')}>
                Individual
              </button>
              <button type="button" role="tab" aria-selected={vista === 'unidades'} className={vista === 'unidades' ? 'is-on' : ''} onClick={() => setVista('unidades')}>
                Por unidad
              </button>
            </div>

            {vista === 'individual' ? (
              <section className="pt-section" aria-label="Ranking individual">
                {datos.individual.length > 8 && (
                  <label className="pt-search">
                    <Search size={18} aria-hidden="true" />
                    <span className="sr-only">Buscar</span>
                    <input
                      type="search"
                      placeholder="Buscar por nombre o unidad"
                      value={busqueda}
                      onChange={(event) => setBusqueda(event.target.value)}
                    />
                  </label>
                )}
                {datos.individual.length === 0 ? (
                  <p className="pt-empty">Todavía no hay conquistadores activos.</p>
                ) : individualFiltrado.length === 0 ? (
                  <p className="pt-empty">Nadie coincide con “{busqueda.trim()}”.</p>
                ) : (
                  <ol className="pt-list">
                    {individualFiltrado.map((chico) => (
                      <li key={chico.id} className="pt-row" style={{ '--clase': colorDeClase(chico.clase) }}>
                        <Puesto numero={chico.puesto} />
                        <span className="pt-avatar" aria-hidden="true"><FotoPerfil usuario={chico} /></span>
                        <div className="pt-row__who">
                          <strong>{chico.nombre_completo}</strong>
                          <span>{chico.unidad ? 'Unidad ' + chico.unidad.nombre : 'Sin unidad'}{chico.clase ? ' · ' + chico.clase.nombre : ''}</span>
                          <span className="pt-row__detail">{detalleDe(chico)}</span>
                        </div>
                        <div className="pt-row__pts">
                          <strong>{formatearPuntos(chico.puntos)}</strong>
                          <small>puntos</small>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            ) : (
              <section className="pt-section" aria-label="Ranking por unidad">
                <p className="pt-section__sub">Se compara el promedio de puntos por integrante, así no gana la unidad más grande. Los chicos sin unidad no cuentan acá.</p>
                <ListaUnidades unidades={datos.unidades} />
              </section>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
