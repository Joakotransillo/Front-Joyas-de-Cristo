import { useEffect, useState } from 'react';
import { Award, CalendarCheck, ChevronRight, Compass, Medal, NotebookPen, RefreshCw, TrendingUp, Users, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';
import AppShell from '../components/AppShell';
import AccesoBiblioteca, { AccesoRapido } from '../components/AccesoBiblioteca';
import CurvasDeNivel from '../components/CurvasDeNivel';
import EscenaEncabezado from '../components/EscenaEncabezado';
import Piedra from '../components/Piedra';
import ProximoEvento from '../components/ProximoEvento';
import useContador from '../hooks/useContador';
import useMomentoDelDia from '../hooks/useMomentoDelDia';
import { obtenerPerfil } from '../services/authService';
import { obtenerMetricas } from '../services/directorService';
import { obtenerTesoreria } from '../services/tesoreriaService';
import { colorDeClase } from '../styles/temaClase';
import { piedraDeUnidad } from '../styles/temaUnidad';
import { pesos } from '../utils/tesoreria';
import './DirectorDashboardPage.css';

function sabadoCorto(texto) {
  const fecha = new Date(texto + 'T12:00:00');
  return new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short' }).format(fecha).replace('.', '');
}

// Indicador con un ícono de trazo fino y el número que cuenta al aparecer.
// Un número del club. Los porcentajes llevan una barrita; si todavía no hay datos se ve una raya.
function Indicador({ etiqueta, valor, porcentaje = false, nota, Icono }) {
  const sinDatos = valor === null || valor === undefined;
  const visible = useContador(sinDatos ? 0 : valor);
  const sufijo = porcentaje ? '%' : '';
  return (
    <div className={porcentaje ? 'dd-kpi dd-kpi--pct jc-ficha' : 'dd-kpi jc-ficha'}>
      <Icono className="dd-kpi__icon" size={20} strokeWidth={1.8} aria-hidden="true" />
      <small>{etiqueta}</small>
      {sinDatos ? (
        <strong aria-label="Sin datos todavía">—</strong>
      ) : (
        <strong aria-label={`${valor}${sufijo}`}><span aria-hidden="true">{visible}{sufijo}</span></strong>
      )}
      {porcentaje && (
        <span className="dd-kpi__barra" aria-hidden="true"><i style={{ width: (sinDatos ? 0 : valor) + '%' }} /></span>
      )}
      {nota && <span className="dd-kpi__nota">{nota}</span>}
    </div>
  );
}

// Banderita al final de la barra de cada unidad, como quien marca hasta dónde llegó.
function Banderita({ color, asta }) {
  return (
    <svg className="dd-bar__flag" width="12" height="16" viewBox="0 0 12 16" aria-hidden="true" focusable="false">
      <path d="M1.5 1v15" stroke={asta} strokeWidth="1.5" />
      <path d="M2 1.5h8l-2 3 2 3H2z" fill={color} />
    </svg>
  );
}

// Barra horizontal con su valor escrito al lado (el número nunca depende solo del color).
function Barra({ etiqueta, detalle, valor, color, vacio, marca, tinta, pista, bandera }) {
  return (
    <li className={marca ? 'dd-bar dd-bar--marca' : 'dd-bar'} style={pista ? { '--pista': pista } : undefined}>
      {marca}
      <div className="dd-bar__label">
        <span>{etiqueta}</span>
        {detalle && <small>{detalle}</small>}
      </div>
      <div className="dd-bar__track" aria-hidden="true">
        {!vacio && (
          <span className="jc-crece-ancho" style={{ width: `${Math.max(valor, 1)}%`, background: color }}>
            {bandera && valor > 0 && <Banderita color={color} asta={tinta || color} />}
          </span>
        )}
      </div>
      <strong className="dd-bar__value" style={tinta ? { color: tinta } : undefined}>{vacio ? '—' : `${valor}%`}</strong>
    </li>
  );
}

/**
 * Panel de la dirección: indicadores del club, avance por unidad y por clase,
 * y asistencia de los últimos sábados.
 */
export default function DirectorDashboardPage() {
  const { saludo } = useMomentoDelDia();
  const [perfil, setPerfil] = useState(null);
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);
  const [sabado, setSabado] = useState(null);
  const [caja, setCaja] = useState(null);

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError('');
    Promise.all([obtenerMetricas(), obtenerPerfil().catch(() => null)])
      .then(([metricas, usuario]) => {
        if (!activo) return;
        setDatos(metricas);
        setPerfil(usuario);
        setSabado(metricas.asistencia.length ? metricas.asistencia.length - 1 : null);
      })
      .catch((fallo) => {
        if (activo) setError(fallo?.response?.data?.mensaje || 'No pudimos cargar las métricas. Revisá la conexión e intentá de nuevo.');
      })
      .finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, [intento]);

  // La caja del club la ven la dirección y el tesorero (si además es secretario, llega a este resumen).
  const esDirector = perfil?.rol === 'DIRECTOR';
  const veLaCaja = esDirector || perfil?.es_tesorero === true;
  useEffect(() => {
    if (!veLaCaja) return undefined;
    let activo = true;
    obtenerTesoreria()
      .then((tesoreria) => { if (activo) setCaja(tesoreria.saldo); })
      .catch(() => {});
    return () => { activo = false; };
  }, [veLaCaja, intento]);

  if (cargando || error || !datos) {
    return (
      <AppShell perfil={perfil}>
        <div className="dd dd--state" role={cargando ? 'status' : undefined}>
          {cargando ? (
            <><span className="dd-spinner" aria-hidden="true" /><p>Cargando el resumen del club...</p></>
          ) : (
            <>
              <h1>No pudimos abrir el resumen</h1>
              <p role="alert">{error}</p>
              <button type="button" className="dd-button" onClick={() => setIntento((actual) => actual + 1)}>
                <RefreshCw size={18} aria-hidden="true" />Intentar de nuevo
              </button>
            </>
          )}
        </div>
      </AppShell>
    );
  }

  const { totales, por_unidad: porUnidad, por_clase: porClase, asistencia } = datos;
  const nombreCorto = perfil?.nombre_completo?.trim().split(/\s+/)[0];
  const elegido = sabado !== null ? asistencia[sabado] : null;
  const clasesSinRequisitos = porClase.filter((clase) => clase.requisitos_cargados === 0).map((clase) => clase.nombre);

  return (
    <AppShell perfil={perfil}>
      <div className="dd">
        <EscenaEncabezado
          titulo={`${saludo.replace('!', '')}${nombreCorto ? `, ${nombreCorto}` : ''}!`}
          subtitulo="Así está el club hoy."
        />

        <div className="dd-body">
          <CurvasDeNivel />

          {totales.solicitudes_pendientes > 0 && (
            <Link className="dd-alert jc-ficha" to="/solicitudes">
              <span className="jc-latido" aria-hidden="true" />
              <span className="dd-alert__texto">
                Tenés <b>{totales.solicitudes_pendientes}</b> {totales.solicitudes_pendientes === 1 ? 'solicitud' : 'solicitudes'} de cuenta para revisar
              </span>
              <ChevronRight size={18} aria-hidden="true" />
            </Link>
          )}

          {veLaCaja && caja !== null && (
            <Link className="dd-alert dd-alert--caja jc-ficha" to="/tesoreria">
              <Wallet size={20} aria-hidden="true" />
              <span className="dd-alert__texto">
                Caja del club: <b className={caja < 0 ? 'dd-caja--negativa' : undefined}>{pesos(caja)}</b>
              </span>
              <ChevronRight size={18} aria-hidden="true" />
            </Link>
          )}

          {esDirector && <ProximoEvento />}
          <AccesoBiblioteca />
          {esDirector && (
            <AccesoRapido to="/cuadernillos" Icono={NotebookPen} titulo="Cuadernillos" detalle="Cargá y corregí los requisitos de cada clase" />
          )}

          <section className="dd-kpis" aria-label="Indicadores del club">
            <Indicador etiqueta="Avance del cuadernillo" valor={totales.avance_promedio} porcentaje nota="Promedio de los chicos" Icono={TrendingUp} />
            <Indicador etiqueta="Asistencia del año" valor={totales.asistencia_anio} porcentaje nota="Sábados que vinieron" Icono={CalendarCheck} />
            <Indicador etiqueta="Con especialidades" valor={totales.con_especialidad} porcentaje nota="Tienen al menos una" Icono={Medal} />
            <Indicador etiqueta="Investidos este año" valor={totales.investidos_anio} porcentaje nota={`Completaron una clase en ${new Date().getFullYear()}`} Icono={Award} />
            <Indicador etiqueta="Conquistadores" valor={totales.conquistadores} nota={`En ${totales.unidades} ${totales.unidades === 1 ? 'unidad' : 'unidades'}`} Icono={Users} />
            <Indicador etiqueta="Consejeros" valor={totales.consejeros} Icono={Compass} />
          </section>

          <div className="dd-grid">
            <section className="dd-card jc-ficha" aria-labelledby="dd-unidades">
              <h2 id="dd-unidades">Avance por unidad</h2>
              <p className="dd-card__sub">Promedio del cuadernillo de cada unidad.</p>
              <ul className="dd-bars">
                {porUnidad.map((unidad) => {
                  const piedra = piedraDeUnidad(unidad);
                  return (
                    <Barra
                      key={unidad.id ?? 'sin'}
                      marca={<Piedra unidad={unidad} className="dd-bar__gem" />}
                      etiqueta={unidad.nombre}
                      detalle={`${unidad.conquistadores} ${unidad.conquistadores === 1 ? 'chico' : 'chicos'}${unidad.consejeros.length ? ' · ' + unidad.consejeros.join(', ') : ' · sin consejero'}`}
                      valor={unidad.avance_promedio}
                      color={piedra.color}
                      tinta={piedra.tinta}
                      pista={piedra.pista}
                      bandera
                      vacio={unidad.con_requisitos === 0}
                    />
                  );
                })}
              </ul>
            </section>

            <section className="dd-card jc-ficha" aria-labelledby="dd-clases">
              <h2 id="dd-clases">Avance por clase</h2>
              <p className="dd-card__sub">Cada barra con el color de su insignia.</p>
              <ul className="dd-bars">
                {porClase.map((clase) => (
                  <Barra
                    key={clase.id}
                    etiqueta={<><i className="dd-bar__dot" style={{ background: colorDeClase(clase) }} aria-hidden="true" />{clase.nombre}</>}
                    detalle={`${clase.conquistadores} ${clase.conquistadores === 1 ? 'chico' : 'chicos'}`}
                    valor={clase.avance_promedio}
                    color={colorDeClase(clase)}
                    vacio={clase.con_requisitos === 0}
                  />
                ))}
              </ul>
              {clasesSinRequisitos.length > 0 && (
                <p className="dd-note">Sin requisitos cargados todavía: {clasesSinRequisitos.join(', ')}.</p>
              )}
            </section>

            <section className="dd-card dd-card--wide jc-ficha" aria-labelledby="dd-asistencia">
              <h2 id="dd-asistencia">Asistencia de los sábados</h2>
              {asistencia.length === 0 ? (
                <p className="dd-note">Todavía no se cargó asistencia. Cuando la tomes desde Asistencia, aparece acá.</p>
              ) : (
                <>
                  <p className="dd-card__sub">Porcentaje de presentes. Tocá un sábado para ver el detalle.</p>
                  <div className="dd-cols" role="list">
                    {asistencia.map((dia, indice) => (
                      <button
                        key={dia.fecha}
                        type="button"
                        role="listitem"
                        className={indice === sabado ? 'dd-col is-on' : 'dd-col'}
                        onClick={() => setSabado(indice)}
                        aria-pressed={indice === sabado}
                        aria-label={`${sabadoCorto(dia.fecha)}: ${dia.presentes} de ${dia.registrados} presentes (${dia.porcentaje_presentes}%)`}
                        title={`${dia.presentes} de ${dia.registrados} presentes`}
                      >
                        <small>{dia.porcentaje_presentes}%</small>
                        <span className="dd-col__track"><span className="jc-crece-alto" style={{ height: `${Math.max(dia.porcentaje_presentes, 2)}%` }} /></span>
                        <span className="dd-col__date">{sabadoCorto(dia.fecha)}</span>
                      </button>
                    ))}
                  </div>
                  {elegido && (
                    <div className="dd-detail">
                      <strong>{sabadoCorto(elegido.fecha)}: {elegido.presentes} de {elegido.registrados} presentes</strong>
                      <span>De los que vinieron:</span>
                      <ul>
                        <li><b>{elegido.biblia}%</b> con Biblia</li>
                        <li><b>{elegido.cuota}%</b> con la cuota del mes paga</li>
                        <li><b>{elegido.panuelo}%</b> con pañuelo</li>
                      </ul>
                    </div>
                  )}
                </>
              )}
            </section>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
