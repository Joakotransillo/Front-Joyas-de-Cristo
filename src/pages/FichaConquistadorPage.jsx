import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Check, ChevronDown, CircleUser, ClipboardCheck, Medal, RefreshCw, Undo2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import AppShell from '../components/AppShell';
import EvaluacionModal from '../components/EvaluacionModal';
import FotoPerfil from '../components/FotoPerfil';
import Piedra from '../components/Piedra';
import RestablecerContrasena from '../components/RestablecerContrasena';
import { obtenerPerfil } from '../services/authService';
import { obtenerFichaDeConquistador, quitarFirma, restablecerContrasenaDeConquistador } from '../services/consejeroService';
import { colorDeClase, mezclar } from '../styles/temaClase';
import './FichaConquistadorPage.css';

// Las fechas llegan como "AAAA-MM-DD" o "AAAA-MM-DD hh:mm:ss" (UTC).
function aFecha(valor) {
  if (!valor) return null;
  const texto = String(valor);
  const fecha = texto.length <= 10 ? new Date(texto + 'T12:00:00') : new Date(texto.replace(' ', 'T') + 'Z');
  return Number.isNaN(fecha.getTime()) ? null : fecha;
}

function fechaCorta(valor) {
  const fecha = aFecha(valor);
  return fecha ? new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short' }).format(fecha).replace('.', '') : '';
}

const nombreDeLibro = { REGULAR: 'Cuadernillo regular', AVANZADA: 'Clase avanzada' };

// Un requisito: firmado (con quién y cuándo, y la opción de quitar la firma) o pendiente.
function Requisito({ requisito, onQuitar, quitando }) {
  const [confirmando, setConfirmando] = useState(false);
  const [titulo, ...resto] = requisito.descripcion.split(':');
  const detalle = resto.join(':').trim();

  return (
    <li className={requisito.firmado ? 'fc-req is-firmado' : 'fc-req'}>
      <span className="fc-req__marca" aria-hidden="true">{requisito.firmado && <Check size={14} strokeWidth={3} />}</span>
      <div className="fc-req__texto">
        <p>
          <span className="fc-req__num">{requisito.numero_item}.</span> {detalle ? <><b>{titulo}:</b> {detalle}</> : titulo}
        </p>
        {requisito.firmado && (
          confirmando ? (
            <div className="fc-req__confirmar" role="group" aria-label="Confirmar quitar firma">
              <span>¿Quitar esta firma?</span>
              <button type="button" className="fc-link fc-link--peligro" onClick={() => onQuitar(requisito)} disabled={quitando}>
                {quitando ? 'Quitando...' : 'Sí, quitar'}
              </button>
              <button type="button" className="fc-link" onClick={() => setConfirmando(false)} disabled={quitando}>Cancelar</button>
            </div>
          ) : (
            <small>
              Firmado el {fechaCorta(requisito.fecha_firma)}{requisito.evaluador_nombre ? ` por ${requisito.evaluador_nombre}` : ''}
              <button type="button" className="fc-link" onClick={() => setConfirmando(true)}>
                <Undo2 size={14} aria-hidden="true" />Quitar firma
              </button>
            </small>
          )
        )}
      </div>
    </li>
  );
}

/**
 * Ficha de un conquistador para su consejero: avance, cuadernillo completo con quién firmó cada requisito,
 * especialidades aprobadas y los últimos sábados de asistencia.
 */
export default function FichaConquistadorPage() {
  const { id } = useParams();
  const [perfil, setPerfil] = useState(null);
  const [ficha, setFicha] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);
  const [evaluando, setEvaluando] = useState(false);
  const [quitandoId, setQuitandoId] = useState(null);
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError('');
    Promise.all([obtenerFichaDeConquistador(id), obtenerPerfil().catch(() => null)])
      .then(([datos, usuario]) => {
        if (!activo) return;
        setFicha(datos);
        setPerfil(usuario);
      })
      .catch((fallo) => {
        if (activo) setError(fallo?.response?.data?.mensaje || 'No pudimos cargar la ficha. Revisá la conexión e intentá de nuevo.');
      })
      .finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, [id, intento]);

  const recargar = useCallback(() => obtenerFichaDeConquistador(id).then(setFicha).catch(() => {}), [id]);

  const alFirmar = useCallback(({ cantidad }) => {
    setEvaluando(false);
    setAviso(cantidad === 0 ? 'Esos requisitos ya estaban firmados.' : `Firmaste ${cantidad} ${cantidad === 1 ? 'requisito' : 'requisitos'}.`);
    recargar();
  }, [recargar]);

  const alQuitar = useCallback(async (requisito) => {
    setQuitandoId(requisito.id);
    setAviso('');
    try {
      await quitarFirma(id, requisito.id);
      setAviso(`Quitaste la firma del requisito ${requisito.numero_item}.`);
      await recargar();
    } catch (fallo) {
      setAviso(fallo?.response?.data?.mensaje || 'No pudimos quitar la firma. Intentá de nuevo.');
    } finally {
      setQuitandoId(null);
    }
  }, [id, recargar]);

  if (cargando || error || !ficha) {
    return (
      <AppShell perfil={perfil}>
        <div className="fc fc--state" role={cargando ? 'status' : undefined}>
          {cargando ? (
            <><span className="fc-spinner" aria-hidden="true" /><p>Cargando la ficha...</p></>
          ) : (
            <>
              <h1>No pudimos abrir la ficha</h1>
              <p role="alert">{error}</p>
              <div className="fc-state__acciones">
                <button type="button" className="fc-button" onClick={() => setIntento((actual) => actual + 1)}>
                  <RefreshCw size={18} aria-hidden="true" />Intentar de nuevo
                </button>
                <Link className="fc-link" to="/clase">Volver a mi clase</Link>
              </div>
            </>
          )}
        </div>
      </AppShell>
    );
  }

  const { conquistador, avance, cuadernillo, especialidades, asistencia } = ficha;
  const color = colorDeClase(conquistador.clase);
  const nombreCorto = conquistador.nombre_completo.trim().split(/\s+/)[0];
  const presentes = asistencia.filter((dia) => dia.presente).length;
  const datos = [
    conquistador.clase ? `Clase ${conquistador.clase.nombre}` : 'Sin clase asignada',
    conquistador.edad !== null ? `${conquistador.edad} años` : null
  ].filter(Boolean).join(' · ');

  return (
    <AppShell perfil={perfil}>
      <div className="fc" style={{ '--clase': color, '--clase-suave': mezclar(color, '#FFFFFF', 0.88) }}>
        <div className="fc-arriba">
          <Link className="fc-volver" to="/clase"><ArrowLeft size={18} aria-hidden="true" />Mi clase</Link>
          <Link className="fc-volver" to={'/perfil/' + conquistador.id}><CircleUser size={18} aria-hidden="true" />Ver perfil</Link>
        </div>

        <header className="fc-head">
          <span className="fc-avatar" aria-hidden="true"><FotoPerfil usuario={conquistador} /></span>
          <div className="fc-head__quien">
            <h1>{conquistador.nombre_completo}</h1>
            <p>{datos}</p>
            {conquistador.unidad && (
              <p className="fc-head__unidad"><Piedra unidad={conquistador.unidad} size={20} />Unidad {conquistador.unidad.nombre}</p>
            )}
          </div>
        </header>

        {aviso && (
          <p className="fc-aviso" role="status">
            <Check size={18} aria-hidden="true" />{aviso}
            <button type="button" onClick={() => setAviso('')} aria-label="Cerrar aviso">×</button>
          </p>
        )}

        <section className="fc-avance" aria-label="Avance del cuadernillo">
          <div className="fc-avance__fila">
            <strong>{avance.porcentaje}%</strong>
            <span>{avance.requisitos_firmados} de {avance.total_requisitos} requisitos firmados</span>
          </div>
          <div className="fc-barra" role="progressbar" aria-label={'Avance de ' + nombreCorto} aria-valuemin={0} aria-valuemax={100} aria-valuenow={avance.porcentaje}>
            <span className="jc-crece-ancho" style={{ width: `${Math.max(avance.porcentaje, avance.porcentaje ? 2 : 0)}%` }} />
          </div>
          {cuadernillo && avance.total_requisitos > 0 && (
            <button type="button" className="fc-button" onClick={() => { setAviso(''); setEvaluando(true); }}>
              <ClipboardCheck size={18} aria-hidden="true" />Evaluar a {nombreCorto}
            </button>
          )}
        </section>

        <div className="fc-grid">
          <div className="fc-col">
            <section className="fc-card" aria-labelledby="fc-asistencia">
              <h2 id="fc-asistencia">Asistencia</h2>
              {asistencia.length === 0 ? (
                <p className="fc-nota">Todavía no hay sábados registrados.</p>
              ) : (
                <>
                  <p className="fc-sub">Vino {presentes} de los últimos {asistencia.length} sábados.</p>
                  <ol className="fc-sabados">
                    {asistencia.map((dia) => (
                      <li key={dia.fecha} className={dia.presente ? 'is-presente' : ''}>
                        <span className="fc-sabados__punto" aria-hidden="true" />
                        <small>{fechaCorta(dia.fecha)}</small>
                        <span className="fc-oculto">{dia.presente ? 'Presente' : 'Ausente'}</span>
                      </li>
                    ))}
                  </ol>
                </>
              )}
            </section>

            <section className="fc-card" aria-labelledby="fc-especialidades">
              <h2 id="fc-especialidades">Especialidades</h2>
              {especialidades.length === 0 ? (
                <p className="fc-nota">Todavía no tiene especialidades aprobadas. Las aprobás desde <Link to="/especialidades">Especialidades</Link>.</p>
              ) : (
                <ul className="fc-especialidades">
                  {especialidades.map((especialidad) => (
                    <li key={especialidad.id}>
                      <Medal size={18} aria-hidden="true" />
                      <span>{especialidad.nombre}</span>
                      <small>{fechaCorta(especialidad.fecha_completado)}</small>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="fc-card fc-card--cuenta" aria-labelledby="fc-cuenta">
              <h2 id="fc-cuenta">Cuenta</h2>
              <p className="fc-nota">¿Se olvidó la contraseña? Generale una nueva y pasásela en persona.</p>
              <RestablecerContrasena nombre={nombreCorto} restablecer={() => restablecerContrasenaDeConquistador(conquistador.id)} />
            </section>
          </div>

          <section className="fc-card fc-card--cuadernillo" aria-labelledby="fc-cuadernillo">
            <h2 id="fc-cuadernillo">Cuadernillo</h2>
            {!cuadernillo ? (
              <p className="fc-nota">{ficha.motivo_sin_cuadernillo || 'Todavía no hay cuadernillo para su clase.'}</p>
            ) : (
              cuadernillo.map((libro) => (
                <div key={libro.id} className="fc-libro">
                  {cuadernillo.length > 1 && <h3>{nombreDeLibro[libro.tipo] || libro.tipo}</h3>}
                  {libro.categorias.map((categoria) => {
                    const firmados = categoria.requisitos.filter((requisito) => requisito.firmado).length;
                    const total = categoria.requisitos.length;
                    const completa = total > 0 && firmados === total;
                    return (
                      <details key={categoria.id} className="fc-cat">
                        <summary>
                          <span className="fc-cat__nombre">{categoria.nombre}</span>
                          <span className={completa ? 'fc-cat__cuenta is-completa' : 'fc-cat__cuenta'}>{firmados}/{total}</span>
                          <ChevronDown className="fc-cat__flecha" size={18} aria-hidden="true" />
                        </summary>
                        {total === 0 ? (
                          <p className="fc-nota">Sin requisitos cargados.</p>
                        ) : (
                          <ul className="fc-reqs">
                            {categoria.requisitos.map((requisito) => (
                              <Requisito key={requisito.id} requisito={requisito} onQuitar={alQuitar} quitando={quitandoId === requisito.id} />
                            ))}
                          </ul>
                        )}
                      </details>
                    );
                  })}
                </div>
              ))
            )}
          </section>
        </div>
      </div>

      {evaluando && (
        <EvaluacionModal conquistador={conquistador} onCerrar={() => setEvaluando(false)} onFirmado={alFirmar} />
      )}
    </AppShell>
  );
}
