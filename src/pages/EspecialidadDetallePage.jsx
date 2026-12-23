import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Check, Lock, Pencil, RefreshCw, Users } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import AppShell from '../components/AppShell';
import AprobarEspecialidad from '../components/AprobarEspecialidad';
import Parche from '../components/Parche';
import { obtenerPerfil } from '../services/authService';
import { obtenerEspecialidad } from '../services/especialidadesService';
import { temaDeEspecialidad } from '../styles/temaEspecialidad';
import { separarIncisos } from '../utils/buscarEspecialidades';
import './EspecialidadesPage.css';
import './EspecialidadDetallePage.css';

function fechaCorta(valor) {
  if (!valor) return '';
  const fecha = new Date(String(valor).slice(0, 10) + 'T12:00:00');
  if (Number.isNaN(fecha.getTime())) return '';
  return new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long', year: 'numeric' }).format(fecha);
}

/** Viñetas de un punto o de un inciso; las listas largas (como las de las maestrías) van en columnas. */
function Vinetas({ items }) {
  if (items.length === 0) return null;
  return (
    <ul className={items.length > 8 ? 'espf-vinetas espf-vinetas--larga' : 'espf-vinetas'}>
      {items.map((texto, indice) => <li key={indice}>{texto}</li>)}
    </ul>
  );
}

/** Un punto de la ficha: número, texto, viñetas e incisos (a, b, c…). Para consejeros, también el desarrollo. */
function Punto({ item, conDesarrollo }) {
  const { texto, vinetas, incisos } = separarIncisos(item.pregunta);
  return (
    <li className="espf-punto">
      <span className="espf-punto__num" aria-hidden="true">{item.numero}</span>
      <div className="espf-punto__cuerpo">
        {texto && <p>{texto}</p>}
        <Vinetas items={vinetas} />
        {incisos.length > 0 && (
          <ul className="espf-incisos">
            {incisos.map((inciso, indice) => (
              <li key={indice}>
                <strong>{inciso.letra})</strong> {inciso.texto}
                <Vinetas items={inciso.vinetas} />
              </li>
            ))}
          </ul>
        )}
        {conDesarrollo && (
          item.desarrollo
            ? <div className="espd-answer">{item.desarrollo}</div>
            : <div className="espd-answer espd-answer--empty">Sin desarrollar todavía.</div>
        )}
      </div>
    </li>
  );
}

/** Ficha de una especialidad con la forma de la hoja del manual: franja de la categoría, parche, datos y puntos. */
export default function EspecialidadDetallePage() {
  const { id } = useParams();
  const [perfil, setPerfil] = useState(null);
  const [especialidad, setEspecialidad] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);
  const [vista, setVista] = useState('preguntas');

  // Cuando el director se firma (o se quita) la propia, la ficha lo muestra sin recargar.
  const alCambiarAprobaciones = useCallback((datos) => {
    const propia = Array.isArray(datos?.personas) ? datos.personas.find((persona) => persona.es_vos) : null;
    if (!propia) return;
    setEspecialidad((actual) => (actual && actual.completada !== propia.aprobada
      ? { ...actual, completada: propia.aprobada, fecha_completado: propia.fecha_completado }
      : actual));
  }, []);

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError('');
    setVista('preguntas');
    Promise.all([obtenerEspecialidad(id), obtenerPerfil().catch(() => null)])
      .then(([detalle, usuario]) => {
        if (!activo) return;
        setEspecialidad(detalle);
        setPerfil(usuario);
      })
      .catch((fallo) => {
        if (activo) {
          setError(fallo?.response?.status === 404
            ? 'No encontramos esa especialidad.'
            : fallo?.response?.data?.mensaje || 'No pudimos cargar la especialidad. Revisá la conexión e intentá de nuevo.');
        }
      })
      .finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, [id, intento]);

  if (cargando || error || !especialidad) {
    return (
      <AppShell perfil={perfil}>
        <div className="esp esp--state" role={cargando ? 'status' : undefined}>
          {cargando ? (
            <>
              <span className="esp-spinner" aria-hidden="true" />
              <p>Cargando especialidad...</p>
            </>
          ) : (
            <>
              <h1>No pudimos abrir la especialidad</h1>
              <p role="alert">{error}</p>
              <div className="esp-acciones">
                <button type="button" className="esp-button" onClick={() => setIntento((actual) => actual + 1)}>
                  <RefreshCw size={18} aria-hidden="true" />Intentar de nuevo
                </button>
                <Link className="esp-link" to="/especialidades">Ver las categorías</Link>
              </div>
            </>
          )}
        </div>
      </AppShell>
    );
  }

  const tema = temaDeEspecialidad(especialidad);
  // El servidor solo manda "desarrollada" a consejeros y dirección.
  const veDesarrollo = typeof especialidad.desarrollada === 'boolean';
  const preguntas = Array.isArray(especialidad.preguntas) ? especialidad.preguntas : [];
  // Conquistadores, consejeros y dirección hacen especialidades; la secretaría solo consulta.
  const haceEspecialidades = ['CONQUISTADOR', 'CONSEJERO', 'DIRECTOR'].includes(perfil?.rol);
  // El consejero aprueba a los chicos de su clase; la dirección, a los consejeros y a sí misma.
  const modoAprobar = perfil?.rol === 'CONSEJERO' ? 'consejero' : perfil?.rol === 'DIRECTOR' ? 'director' : null;
  const destinoVolver = especialidad.categoria_sigla ? '/especialidades/categoria/' + especialidad.categoria_sigla : '/especialidades';

  return (
    <AppShell perfil={perfil}>
      <div className="esp espd" style={{ '--cat': tema.color, '--cat-texto': tema.texto, '--cat-tinta': tema.tinta }}>
        <div className="espd-barra">
          <Link className="espd-back" to={destinoVolver}>
            <ArrowLeft size={18} aria-hidden="true" />{especialidad.categoria || 'Especialidades'}
          </Link>
          {perfil?.rol === 'DIRECTOR' && (
            <Link className="esp-editar" to={'/especialidades/' + especialidad.id + '/editar'}>
              <Pencil size={16} aria-hidden="true" />Editar
            </Link>
          )}
        </div>

        <article className="espf" aria-labelledby="espf-nombre">
          <div className="espf-franja">
            <span>{especialidad.categoria}</span>
            {especialidad.codigo && <span>{especialidad.codigo}</span>}
          </div>

          <header className="espf-head">
            <Parche especialidad={especialidad} tamano={108} />
            <div className="espf-datos">
              <h1 id="espf-nombre">{especialidad.nombre}</h1>
              {especialidad.codigo && <p className="espf-codigo">Código {especialidad.codigo}</p>}
              {(especialidad.nivel || especialidad.anio) && (
                <p>
                  {[especialidad.nivel && `Nivel de destreza ${especialidad.nivel}`, especialidad.anio && `Año ${especialidad.anio}`]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              )}
              {especialidad.institucion && <p>Institución de origen: {especialidad.institucion}</p>}
              {haceEspecialidades && (
                especialidad.completada ? (
                  <span className="espd-state is-done"><Check size={15} strokeWidth={3} aria-hidden="true" />Completada el {fechaCorta(especialidad.fecha_completado)}</span>
                ) : (
                  <span className="espd-state">Todavía no la completaste</span>
                )
              )}
            </div>
          </header>

          {veDesarrollo && (
            <div className="espd-switch" role="group" aria-label="Qué mostrar">
              <button type="button" className={vista === 'preguntas' ? 'is-on' : ''} aria-pressed={vista === 'preguntas'} onClick={() => setVista('preguntas')}>
                Requisitos
              </button>
              <button type="button" className={vista === 'desarrollada' ? 'is-on' : ''} aria-pressed={vista === 'desarrollada'} onClick={() => setVista('desarrollada')}>
                <Lock size={14} aria-hidden="true" />Desarrollada
              </button>
              {modoAprobar && (
                <button type="button" className={vista === 'unidad' ? 'is-on' : ''} aria-pressed={vista === 'unidad'} onClick={() => setVista('unidad')}>
                  <Users size={15} aria-hidden="true" />Aprobar
                </button>
              )}
            </div>
          )}

          {vista === 'unidad' && modoAprobar ? (
            <div className="espf-aprobar">
              <AprobarEspecialidad
                especialidadId={especialidad.id}
                nombre={especialidad.nombre}
                modo={modoAprobar}
                onCambio={modoAprobar === 'director' ? alCambiarAprobaciones : undefined}
              />
            </div>
          ) : (
            <section className="espf-requisitos" aria-labelledby="espf-requisitos">
              <h2 id="espf-requisitos">Requisitos</h2>
              {especialidad.nota && <p className="espf-nota">{especialidad.nota}</p>}
              {vista === 'desarrollada' && veDesarrollo && (
                <p className="espd-note">
                  <Lock size={15} aria-hidden="true" />
                  {especialidad.desarrollada
                    ? 'Solo consejeros y dirección ven las respuestas.'
                    : 'Esta especialidad todavía no está desarrollada. Los puntos se muestran sin respuesta.'}
                </p>
              )}
              {preguntas.length === 0 ? (
                <p className="espf-vacio">Esta especialidad todavía no tiene los puntos cargados.</p>
              ) : (
                <ol className="espf-puntos">
                  {preguntas.map((item) => (
                    <Punto key={item.id} item={item} conDesarrollo={vista === 'desarrollada' && veDesarrollo} />
                  ))}
                </ol>
              )}
            </section>
          )}
        </article>
      </div>
    </AppShell>
  );
}
