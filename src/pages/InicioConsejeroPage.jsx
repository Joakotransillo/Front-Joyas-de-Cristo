import { useEffect, useState } from 'react';
import { BadgeCheck, CalendarCheck, Check, ChevronRight, ClipboardList, Inbox, LayoutDashboard, Medal, PenLine, RefreshCw, Stethoscope, TrendingUp, UserCog, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';
import AppShell from '../components/AppShell';
import AccesoBiblioteca from '../components/AccesoBiblioteca';
import CurvasDeNivel from '../components/CurvasDeNivel';
import EscenaEncabezado from '../components/EscenaEncabezado';
import FotoPerfil from '../components/FotoPerfil';
import ProximoEvento from '../components/ProximoEvento';
import useContador from '../hooks/useContador';
import useMomentoDelDia from '../hooks/useMomentoDelDia';
import { obtenerPerfil } from '../services/authService';
import { obtenerMiClase } from '../services/consejeroService';
import { colorDeClase } from '../styles/temaClase';
import './InicioConsejeroPage.css';

const DIA = 86_400_000;
const SEMANAS_SIN_FIRMAR = 4;

const aIso = (fecha) => [fecha.getFullYear(), String(fecha.getMonth() + 1).padStart(2, '0'), String(fecha.getDate()).padStart(2, '0')].join('-');

// El sábado de esta semana (hoy si es sábado).
function proximoSabado(hoy = new Date()) {
  const fecha = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  fecha.setDate(fecha.getDate() + ((6 - fecha.getDay() + 7) % 7));
  return fecha;
}

const fechaLarga = (fecha) => new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long' }).format(fecha);

// Motivos para darle una mano a un chico, del más urgente al más leve.
function motivoDeAtencion(chico, hoy = new Date()) {
  if (chico.faltas_seguidas >= 2) return `Faltó los últimos ${chico.faltas_seguidas} sábados`;
  if (!chico.clase) return 'No tiene clase asignada';
  if (chico.avance?.total_requisitos > 0) {
    if (!chico.ultima_firma) return 'Todavía no tiene requisitos firmados';
    const ultima = new Date(String(chico.ultima_firma).replace(' ', 'T') + 'Z');
    const semanas = Math.floor((hoy.getTime() - ultima.getTime()) / (7 * DIA));
    if (semanas >= SEMANAS_SIN_FIRMAR) return `Sin firmas hace ${semanas} semanas`;
  }
  return null;
}

function Indicador({ etiqueta, valor, sufijo = '', Icono }) {
  const visible = useContador(valor);
  return (
    <div className="ic-kpi jc-ficha">
      <Icono className="ic-kpi__icon" size={20} strokeWidth={1.8} aria-hidden="true" />
      <small>{etiqueta}</small>
      <strong aria-label={`${valor}${sufijo}`}><span aria-hidden="true">{visible}{sufijo}</span></strong>
    </div>
  );
}

/**
 * Inicio del consejero: el sábado que viene, cómo va su clase y quién necesita una mano.
 */
export default function InicioConsejeroPage() {
  const { saludo } = useMomentoDelDia();
  const [perfil, setPerfil] = useState(null);
  const [unidad, setUnidad] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError('');
    Promise.all([obtenerMiClase(), obtenerPerfil().catch(() => null)])
      .then(([datos, usuario]) => {
        if (!activo) return;
        setUnidad(datos);
        setPerfil(usuario);
      })
      .catch((fallo) => {
        if (activo) setError(fallo?.response?.data?.mensaje || 'No pudimos cargar tu clase. Revisá la conexión e intentá de nuevo.');
      })
      .finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, [intento]);

  if (cargando || error || !unidad) {
    return (
      <AppShell perfil={perfil}>
        <div className="ic ic--state" role={cargando ? 'status' : undefined}>
          {cargando ? (
            <><span className="ic-spinner" aria-hidden="true" /><p>Cargando tu clase...</p></>
          ) : (
            <>
              <h1>No pudimos abrir tu inicio</h1>
              <p role="alert">{error}</p>
              <button type="button" className="ic-button" onClick={() => setIntento((actual) => actual + 1)}>
                <RefreshCw size={18} aria-hidden="true" />Intentar de nuevo
              </button>
            </>
          )}
        </div>
      </AppShell>
    );
  }

  const chicos = Array.isArray(unidad.conquistadores) ? unidad.conquistadores : [];
  const nombreCorto = perfil?.nombre_completo?.trim().split(/\s+/)[0];
  const conRequisitos = chicos.filter((chico) => chico.avance?.total_requisitos > 0);
  const promedio = conRequisitos.length
    ? Math.round(conRequisitos.reduce((suma, chico) => suma + (chico.avance.porcentaje || 0), 0) / conRequisitos.length)
    : 0;
  const firmados = chicos.reduce((suma, chico) => suma + (chico.avance?.requisitos_completados || 0), 0);
  const especialidades = chicos.reduce((suma, chico) => suma + (chico.especialidades_completadas || 0), 0);
  const atencion = chicos
    .map((chico) => ({ chico, motivo: motivoDeAtencion(chico) }))
    .filter((item) => item.motivo);

  const hoy = new Date();
  const sabado = proximoSabado(hoy);
  const esHoy = aIso(sabado) === aIso(hoy);
  const listaTomada = esHoy && unidad.ultima_asistencia === aIso(hoy);
  // La lista la toman la dirección y el secretario; el resto de los consejeros solo la ve.
  const tomaLista = perfil?.es_secretario === true;

  return (
    <AppShell perfil={perfil}>
      <div className="ic">
        <EscenaEncabezado
          titulo={`${saludo.replace('!', '')}${nombreCorto ? `, ${nombreCorto}` : ''}!`}
          subtitulo={`Clase ${unidad.clase?.nombre} · ${chicos.length} ${chicos.length === 1 ? 'conquistador' : 'conquistadores'}`}
        />

        <div className="ic-body">
          <CurvasDeNivel />

          <section className={listaTomada ? 'ic-sabado is-listo' : 'ic-sabado'} aria-labelledby="ic-sabado">
            <span className="ic-sabado__icono" aria-hidden="true">
              {listaTomada ? <Check size={22} /> : <CalendarCheck size={22} />}
            </span>
            <div className="ic-sabado__texto">
              <h2 id="ic-sabado">{esHoy ? 'Hoy es sábado' : `Sábado ${fechaLarga(sabado)}`}</h2>
              <p>
                {tomaLista
                  ? (listaTomada
                    ? 'Ya se tomó la lista de hoy.'
                    : esHoy ? 'Si la dirección no está, tomá la lista desde Asistencia.' : 'La lista la toma la dirección; si falta, la tomás vos.')
                  : (listaTomada
                    ? 'La dirección ya tomó la lista de hoy.'
                    : 'La lista la toma la dirección. En Asistencia ves cómo viene tu clase.')}
              </p>
            </div>
            {tomaLista && esHoy && !listaTomada ? (
              <Link className="ic-button" to="/asistencia">
                <ClipboardList size={18} aria-hidden="true" />Tomar asistencia
              </Link>
            ) : (
              <Link className="ic-link" to="/asistencia">{tomaLista && listaTomada ? 'Revisar' : 'Ver asistencia'}</Link>
            )}
          </section>

          <ProximoEvento />
          <AccesoBiblioteca />

          {(perfil?.es_secretario || perfil?.es_tesorero) && (
            // El secretario y el tesorero no tienen estas secciones en la barra del celular: entran desde acá.
            <section className="ic-secretaria jc-ficha" aria-labelledby="ic-secretaria">
              <h2 id="ic-secretaria">
                {perfil.es_secretario
                  ? <><BadgeCheck size={18} aria-hidden="true" />{perfil.es_tesorero ? 'Secretaría y tesorería' : 'Secretaría'}</>
                  : <><Wallet size={18} aria-hidden="true" />Tesorería</>}
              </h2>
              <nav className="ic-secretaria__links" aria-label="Lo que manejás para el club">
                {perfil.es_secretario && (
                  <>
                    <Link to="/resumen"><LayoutDashboard size={18} aria-hidden="true" />Resumen</Link>
                    <Link to="/solicitudes"><Inbox size={18} aria-hidden="true" />Solicitudes</Link>
                    <Link to="/usuarios"><UserCog size={18} aria-hidden="true" />Usuarios</Link>
                    <Link to="/planillas-medicas"><Stethoscope size={18} aria-hidden="true" />Planillas médicas</Link>
                  </>
                )}
                {perfil.es_tesorero && (
                  <Link to="/tesoreria">
                    <Wallet size={18} aria-hidden="true" />{perfil.es_secretario ? 'Tesorería' : 'Ver la caja y cargar movimientos'}
                  </Link>
                )}
              </nav>
            </section>
          )}

          <section className="ic-kpis" aria-label="Cómo va tu clase">
            <Indicador etiqueta="Avance promedio" valor={promedio} sufijo="%" Icono={TrendingUp} />
            <Indicador etiqueta="Requisitos firmados" valor={firmados} Icono={PenLine} />
            <Indicador etiqueta="Especialidades" valor={especialidades} Icono={Medal} />
          </section>

          <section className="ic-card" aria-labelledby="ic-atencion">
            <h2 id="ic-atencion">Necesitan una mano</h2>
            {chicos.length === 0 ? (
              <p className="ic-nota">Tu clase todavía no tiene conquistadores.</p>
            ) : atencion.length === 0 ? (
              <p className="ic-bien"><Check size={18} aria-hidden="true" />Todos vienen bien. ¡Buen trabajo!</p>
            ) : (
              <>
                <p className="ic-nota">Tocá a cada uno para ver su ficha.</p>
                <ul className="ic-lista">
                  {atencion.map(({ chico, motivo }) => (
                    <li key={chico.id}>
                      <Link to={`/clase/${chico.id}`} className="ic-chico">
                        <span className="ic-avatar" style={{ background: colorDeClase(chico.clase) }} aria-hidden="true"><FotoPerfil usuario={chico} /></span>
                        <span className="ic-chico__texto">
                          <b>{chico.nombre_completo}</b>
                          <small>{motivo}</small>
                        </span>
                        <ChevronRight size={18} aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <Link className="ic-link ic-card__pie" to="/clase">Ver a toda la clase<ChevronRight size={16} aria-hidden="true" /></Link>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
