import { useEffect, useState } from 'react';
import { ArrowLeft, Award, Check, Medal, Pencil, RefreshCw, Settings, Trophy, X } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import AppShell from '../components/AppShell';
import FotoPerfil from '../components/FotoPerfil';
import Parche from '../components/Parche';
import '../components/GrillaEspecialidades.css';
import { obtenerPerfil } from '../services/authService';
import { marcarClaseCompletada, obtenerPerfilDe, quitarClaseCompletada } from '../services/perfilService';
import { colorDeClase } from '../styles/temaClase';
import { temaDeEspecialidad } from '../styles/temaEspecialidad';
import './EspecialidadesPage.css';
import './PerfilPage.css';

const ANIO_MINIMO = 1950;

function fechaCorta(valor) {
  if (!valor) return '';
  const fecha = new Date(String(valor).slice(0, 10) + 'T12:00:00');
  if (Number.isNaN(fecha.getTime())) return '';
  return new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short', year: 'numeric' }).format(fecha).replace('.', '');
}

function rolDe(usuario) {
  if (usuario.rol === 'DIRECTOR') return 'Director';
  if (usuario.rol === 'CONQUISTADOR') return 'Conquistador';
  const permisos = [usuario.es_secretario && 'secretario', usuario.es_tesorero && 'tesorero'].filter(Boolean);
  return 'Consejero' + (permisos.length ? ' · ' + permisos.join(' y ') : '');
}

/** Editor de una clase (solo la dirección): marcarla en un año, corregir el año o quitarla. */
function EditorClase({ clase, nombre, propio, onGuardar, onQuitar, onCerrar, ocupado, error }) {
  const actual = new Date().getFullYear();
  const [anio, setAnio] = useState(String(clase.anio ?? actual));
  const numero = Number(anio);
  const valido = Number.isInteger(numero) && numero >= ANIO_MINIMO && numero <= actual;

  return (
    <form
      className="pf-editor"
      style={{ '--clase': colorDeClase(clase) }}
      onSubmit={(event) => { event.preventDefault(); if (valido) onGuardar(numero); }}
    >
      <p>
        <strong>{clase.nombre}</strong>
        {propio
          ? (clase.completada ? ` · La completaste en ${clase.anio}` : ' · ¿La completaste?')
          : (clase.completada ? ` · ${nombre} la completó en ${clase.anio}` : ` · ¿${nombre} la completó?`)}
      </p>
      <div className="pf-editor__fila">
        <label>
          <span>Año de la investidura</span>
          <input
            type="number"
            inputMode="numeric"
            min={ANIO_MINIMO}
            max={actual}
            value={anio}
            onChange={(event) => setAnio(event.target.value)}
            disabled={ocupado}
          />
        </label>
        <button type="submit" className="pf-btn" disabled={ocupado || !valido}>
          <Check size={17} aria-hidden="true" />{clase.completada ? 'Guardar año' : 'Marcar completada'}
        </button>
        {clase.completada && (
          <button type="button" className="pf-btn pf-btn--ghost" onClick={onQuitar} disabled={ocupado}>Quitar</button>
        )}
        <button type="button" className="pf-cerrar" onClick={onCerrar} disabled={ocupado} aria-label="Cerrar">
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      {!valido && anio !== '' && <p className="pf-error">El año tiene que estar entre {ANIO_MINIMO} y {actual}.</p>}
      {error && <p className="pf-error" role="alert">{error}</p>}
    </form>
  );
}

/**
 * Perfil de una persona del club: sus clases completadas (la investidura) y sus especialidades.
 * /perfil es el propio; /perfil/:id, el de otro (la dirección ve a todos; el consejero, a los chicos de su clase).
 * Las clases las marca la dirección.
 */
export default function PerfilPage() {
  const { id: idDeRuta } = useParams();
  const [yo, setYo] = useState(null);
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);
  const [editando, setEditando] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [errorEdicion, setErrorEdicion] = useState('');

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError('');
    setEditando(null);
    obtenerPerfil()
      .then((perfil) => {
        if (!activo) return null;
        setYo(perfil);
        return obtenerPerfilDe(idDeRuta || perfil.id);
      })
      .then((respuesta) => { if (activo && respuesta) setDatos(respuesta); })
      .catch((fallo) => {
        if (activo) setError(fallo?.response?.data?.mensaje || 'No pudimos cargar el perfil. Revisá la conexión e intentá de nuevo.');
      })
      .finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, [idDeRuta, intento]);

  if (cargando || error || !datos) {
    return (
      <AppShell perfil={yo}>
        <div className="esp esp--state" role={cargando ? 'status' : undefined}>
          {cargando ? (
            <>
              <span className="esp-spinner" aria-hidden="true" />
              <p>Cargando el perfil...</p>
            </>
          ) : (
            <>
              <h1>No pudimos abrir el perfil</h1>
              <p role="alert">{error || 'No encontramos ese perfil.'}</p>
              <button type="button" className="esp-button" onClick={() => setIntento((actual) => actual + 1)}>
                <RefreshCw size={18} aria-hidden="true" />Intentar de nuevo
              </button>
            </>
          )}
        </div>
      </AppShell>
    );
  }

  const { usuario, clases, especialidades } = datos;
  const propio = datos.es_propio;
  const nombre = usuario.nombre_completo.trim().split(/\s+/)[0];
  const completadas = clases.filter((clase) => clase.completada);
  const claseEditada = clases.find((clase) => clase.id === editando);

  const actualizarClase = (claseId, cambios) => {
    setDatos((actual) => ({
      ...actual,
      clases: actual.clases.map((clase) => (clase.id === claseId ? { ...clase, ...cambios } : clase))
    }));
  };

  const guardarClase = async (anio) => {
    setOcupado(true);
    setErrorEdicion('');
    try {
      await marcarClaseCompletada(usuario.id, editando, anio);
      actualizarClase(editando, { completada: true, anio });
      setEditando(null);
    } catch (fallo) {
      setErrorEdicion(fallo?.response?.data?.mensaje || 'No pudimos guardar. Intentá de nuevo.');
    } finally {
      setOcupado(false);
    }
  };

  const quitarClase = async () => {
    setOcupado(true);
    setErrorEdicion('');
    try {
      await quitarClaseCompletada(usuario.id, editando);
      actualizarClase(editando, { completada: false, anio: null });
      setEditando(null);
    } catch (fallo) {
      setErrorEdicion(fallo?.response?.data?.mensaje || 'No pudimos quitarla. Intentá de nuevo.');
    } finally {
      setOcupado(false);
    }
  };

  const volver = !propio && (yo?.rol === 'DIRECTOR'
    ? { to: '/usuarios', texto: 'Usuarios' }
    : { to: '/clase/' + usuario.id, texto: 'Ficha de ' + nombre });

  return (
    <AppShell perfil={yo}>
      <div className="esp pf">
        {volver && <Link className="pf-volver" to={volver.to}><ArrowLeft size={18} aria-hidden="true" />{volver.texto}</Link>}

        <header className="pf-head" style={{ '--clase': usuario.clase ? colorDeClase(usuario.clase) : 'var(--jc-pino)' }}>
          <span className="pf-avatar" aria-hidden="true"><FotoPerfil usuario={usuario} /></span>
          <div className="pf-head__quien">
            <h1>{usuario.nombre_completo}</h1>
            <p>
              {rolDe(usuario)}
              {usuario.unidad && ` · Unidad ${usuario.unidad.nombre}`}
              {usuario.clase && (usuario.rol === 'CONQUISTADOR' ? ` · Clase ${usuario.clase.nombre}` : usuario.rol === 'CONSEJERO' ? ` · Guía de ${usuario.clase.nombre}` : '')}
            </p>
            {!usuario.activo && <span className="pf-tag">Dado de baja</span>}
          </div>
          {propio && (
            <Link className="pf-ajustes" to="/configuracion" aria-label="Editar mis datos" title="Editar mis datos">
              <Settings size={18} aria-hidden="true" />
            </Link>
          )}
        </header>

        <section className="pf-section" aria-labelledby="pf-clases">
          <h2 id="pf-clases">
            Clases completadas
            <small>{completadas.length} de {clases.length}</small>
          </h2>
          {datos.puede_marcar_clases && (
            <p className="pf-nota">
              <Pencil size={15} aria-hidden="true" />
              Tocá una clase para marcar {propio ? 'que la completaste' : `que ${nombre} la completó`} y en qué año.
            </p>
          )}
          <ul className="pf-clases">
            {clases.map((clase) => {
              const contenido = (
                <>
                  <span className="pf-insignia" aria-hidden="true">
                    {clase.completada ? <Award size={26} /> : null}
                  </span>
                  <strong>{clase.nombre}</strong>
                  <small>{clase.completada ? clase.anio : 'Pendiente'}</small>
                </>
              );
              const claseCss = 'pf-clase' + (clase.completada ? ' is-hecha' : '') + (editando === clase.id ? ' is-editando' : '');
              return (
                <li key={clase.id} style={{ '--clase': colorDeClase(clase) }}>
                  {datos.puede_marcar_clases ? (
                    <button
                      type="button"
                      className={claseCss}
                      aria-pressed={editando === clase.id}
                      aria-label={`${clase.nombre}: ${clase.completada ? 'completada en ' + clase.anio : 'pendiente'}. Editar`}
                      onClick={() => { setErrorEdicion(''); setEditando(editando === clase.id ? null : clase.id); }}
                    >
                      {contenido}
                    </button>
                  ) : (
                    <div className={claseCss}>{contenido}</div>
                  )}
                </li>
              );
            })}
          </ul>
          {claseEditada && (
            <EditorClase
              key={claseEditada.id}
              clase={claseEditada}
              nombre={nombre}
              propio={propio}
              ocupado={ocupado}
              error={errorEdicion}
              onGuardar={guardarClase}
              onQuitar={quitarClase}
              onCerrar={() => setEditando(null)}
            />
          )}
          {completadas.length === 0 && !datos.puede_marcar_clases && (
            <p className="pf-vacio">
              {propio ? 'Todavía no tenés clases marcadas.' : `${nombre} todavía no tiene clases marcadas.`}
              {' '}Las marca la dirección cuando se completa la investidura.
            </p>
          )}
        </section>

        {propio && usuario.rol === 'CONQUISTADOR' && (
          <section className="pf-section" aria-labelledby="pf-medallas">
            <h2 id="pf-medallas">Medallas</h2>
            <div className="pf-pronto">
              <span className="pf-pronto__icon"><Trophy size={22} aria-hidden="true" /></span>
              <div>
                <strong>Muy pronto</strong>
                <p>Acá vas a ver las medallas por tus logros: el avance del cuadernillo, la clase avanzada y más.</p>
              </div>
            </div>
          </section>
        )}

        <section className="pf-section" aria-labelledby="pf-parches">
          <h2 id="pf-parches">
            Especialidades
            <small>{especialidades.length}</small>
          </h2>
          {especialidades.length === 0 ? (
            <div className="esp-empty">
              <Medal size={22} aria-hidden="true" />
              <p>
                {propio ? (
                  <>
                    Todavía no tenés parches. Elegí una en <Link to="/especialidades">Especialidades</Link> y,
                    {usuario.rol === 'DIRECTOR'
                      ? ' cuando la termines, firmala en la pestaña Aprobar de esa especialidad: aparece acá.'
                      : usuario.rol === 'CONSEJERO'
                        ? ' cuando la dirección la apruebe, aparece acá.'
                        : ' cuando tu consejero la apruebe, aparece acá.'}
                  </>
                ) : `${nombre} todavía no tiene especialidades aprobadas.`}
              </p>
            </div>
          ) : (
            <ul className="esp-parches">
              {especialidades.map((item) => (
                <li key={item.id}>
                  <Link
                    className="esp-parches__item"
                    to={'/especialidades/' + item.id}
                    style={{ '--cat-tinta': temaDeEspecialidad(item).tinta }}
                  >
                    <Parche especialidad={{ ...item, completada: true }} tamano={88} />
                    <strong>{item.nombre}</strong>
                    {item.fecha_completado && <small>{fechaCorta(item.fecha_completado)}</small>}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppShell>
  );
}
