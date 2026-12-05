import { useCallback, useEffect, useState } from 'react';
import { Check, RefreshCw, Undo2 } from 'lucide-react';
import { iniciales } from './AppShell';
import { colorDeClase } from '../styles/temaClase';
import { aprobarEspecialidad, obtenerEspecialidadEnUnidad, quitarEspecialidad } from '../services/consejeroService';
import {
  aprobarEspecialidadDelPersonal,
  obtenerEspecialidadDelPersonal,
  quitarEspecialidadDelPersonal
} from '../services/directorService';
import './AprobarEspecialidad.css';

function fechaCorta(valor) {
  if (!valor) return '';
  const fecha = new Date(String(valor).slice(0, 10) + 'T12:00:00');
  if (Number.isNaN(fecha.getTime())) return '';
  return new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short' }).format(fecha);
}

const mensajeError = (error, alternativo) => error?.response?.data?.mensaje || alternativo;
const primerNombre = (nombre) => String(nombre || '').split(/\s+/)[0];

// El consejero firma a los conquistadores de su clase; la dirección, a los consejeros y a sí misma.
const MODOS = {
  consejero: {
    cargar: obtenerEspecialidadEnUnidad,
    aprobar: aprobarEspecialidad,
    quitar: quitarEspecialidad,
    lista: (datos) => datos.conquistadores,
    titulo: (datos) => 'Clase ' + (datos.clase?.nombre || ''),
    color: (datos) => colorDeClase(datos.clase),
    detalle: (item) => (item.unidad ? 'Unidad ' + item.unidad.nombre : 'Sin unidad'),
    cantidad: (n) => (n === 1 ? '1 conquistador' : `${n} conquistadores`),
    cargando: 'Cargando tu clase...',
    errorCarga: 'No pudimos cargar tu clase. Revisá la conexión e intentá de nuevo.',
    vacio: 'Tu clase todavía no tiene conquistadores.'
  },
  director: {
    cargar: obtenerEspecialidadDelPersonal,
    aprobar: aprobarEspecialidadDelPersonal,
    quitar: quitarEspecialidadDelPersonal,
    lista: (datos) => datos.personas,
    titulo: () => 'Consejeros y dirección',
    color: (datos, item) => colorDeClase(item.clase),
    detalle: (item) => (item.es_vos
      ? 'Vos · Dirección'
      : item.clase ? 'Consejero · Clase ' + item.clase.nombre : 'Consejero'),
    cantidad: (n) => (n === 1 ? '1 persona' : `${n} personas`),
    cargando: 'Cargando a los consejeros...',
    errorCarga: 'No pudimos cargar a los consejeros. Revisá la conexión e intentá de nuevo.',
    vacio: 'Todavía no hay consejeros activos.'
  }
};

/**
 * Lista de quienes puede firmar quien aprueba, con esta especialidad.
 * Tilda a los que la terminaron y la aprueba a todos juntos; también puede deshacer.
 * modo: 'consejero' (sus conquistadores) o 'director' (los consejeros y él mismo).
 * onCambio recibe los datos cada vez que se cargan, para que la ficha refleje la firma propia.
 */
export default function AprobarEspecialidad({ especialidadId, nombre, modo = 'consejero', onCambio }) {
  const config = MODOS[modo] || MODOS.consejero;
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');
  const [elegidos, setElegidos] = useState(() => new Set());
  const [guardando, setGuardando] = useState(false);
  const [quitando, setQuitando] = useState(null);
  const [aviso, setAviso] = useState({ tipo: '', texto: '' });

  const cargar = useCallback(async ({ silencioso = false } = {}) => {
    if (!silencioso) setCargando(true);
    setErrorCarga('');
    try {
      const nuevos = await config.cargar(especialidadId);
      setDatos(nuevos);
      onCambio?.(nuevos);
    } catch (error) {
      setErrorCarga(mensajeError(error, config.errorCarga));
    } finally {
      setCargando(false);
    }
  }, [especialidadId, config, onCambio]);

  useEffect(() => {
    setElegidos(new Set());
    setAviso({ tipo: '', texto: '' });
    cargar();
  }, [cargar]);

  const alternar = (id) => {
    setAviso({ tipo: '', texto: '' });
    setElegidos((actuales) => {
      const nuevos = new Set(actuales);
      if (nuevos.has(id)) nuevos.delete(id);
      else nuevos.add(id);
      return nuevos;
    });
  };

  const aprobar = async () => {
    if (elegidos.size === 0) return;
    setGuardando(true);
    setAviso({ tipo: '', texto: '' });
    try {
      const respuesta = await config.aprobar(especialidadId, [...elegidos]);
      setElegidos(new Set());
      setAviso({ tipo: 'ok', texto: `Aprobaste ${nombre} a ${config.cantidad(respuesta.aprobadas)}.` });
      await cargar({ silencioso: true });
    } catch (error) {
      setAviso({ tipo: 'error', texto: mensajeError(error, 'No pudimos guardar la aprobación. Intentá de nuevo.') });
    } finally {
      setGuardando(false);
    }
  };

  const deshacer = async (persona) => {
    setQuitando(persona.id);
    setAviso({ tipo: '', texto: '' });
    try {
      await config.quitar(especialidadId, persona.id);
      setAviso({
        tipo: 'ok',
        texto: persona.es_vos ? 'Quitaste tu aprobación.' : `Quitaste la aprobación de ${primerNombre(persona.nombre_completo)}.`
      });
      await cargar({ silencioso: true });
    } catch (error) {
      setAviso({ tipo: 'error', texto: mensajeError(error, 'No pudimos quitar la aprobación. Intentá de nuevo.') });
    } finally {
      setQuitando(null);
    }
  };

  if (cargando) {
    return (
      <div className="apr apr--state" role="status">
        <span className="esp-spinner" aria-hidden="true" />
        <p>{config.cargando}</p>
      </div>
    );
  }

  if (errorCarga || !datos) {
    return (
      <div className="apr apr--state">
        <p role="alert">{errorCarga || config.errorCarga}</p>
        <button type="button" className="esp-button" onClick={() => cargar()}>
          <RefreshCw size={18} aria-hidden="true" />Intentar de nuevo
        </button>
      </div>
    );
  }

  const personas = Array.isArray(config.lista(datos)) ? config.lista(datos) : [];
  const aprobados = personas.filter((item) => item.aprobada).length;

  if (personas.length === 0) {
    return (
      <div className="esp-empty">
        <p>{config.vacio}</p>
      </div>
    );
  }

  return (
    <section className="apr" aria-labelledby="apr-titulo">
      <div className="apr-head">
        <h2 id="apr-titulo">{config.titulo(datos)}</h2>
        <span>{aprobados} de {personas.length} la tienen</span>
      </div>

      <ul className="apr-list">
        {personas.map((item) => {
          const elegido = elegidos.has(item.id);
          const contenido = (
            <>
              <span className="apr-avatar" style={{ '--clase': config.color(datos, item) }} aria-hidden="true">{iniciales(item.nombre_completo)}</span>
              <span className="apr-who">
                <strong>{item.nombre_completo}{item.es_vos && <em className="apr-vos">Vos</em>}</strong>
                <small>
                  {item.aprobada
                    ? ['Aprobada el ' + fechaCorta(item.fecha_completado), item.evaluador_nombre && 'por ' + item.evaluador_nombre].filter(Boolean).join(' ')
                    : config.detalle(item)}
                </small>
              </span>
            </>
          );

          if (item.aprobada) {
            return (
              <li key={item.id} className="apr-row is-done">
                {contenido}
                <span className="apr-done" aria-hidden="true"><Check size={16} strokeWidth={3} /></span>
                <button
                  type="button"
                  className="apr-undo"
                  onClick={() => deshacer(item)}
                  disabled={quitando !== null || guardando}
                  aria-label={item.es_vos ? 'Quitar tu aprobación' : 'Quitar la aprobación de ' + item.nombre_completo}
                >
                  <Undo2 size={16} aria-hidden="true" />{quitando === item.id ? 'Quitando...' : 'Quitar'}
                </button>
              </li>
            );
          }

          return (
            <li key={item.id} className={elegido ? 'apr-row is-on' : 'apr-row'}>
              <label className="apr-pick">
                <input type="checkbox" checked={elegido} onChange={() => alternar(item.id)} disabled={guardando} />
                {contenido}
                <span className="apr-check" aria-hidden="true"><Check size={16} strokeWidth={3} /></span>
              </label>
            </li>
          );
        })}
      </ul>

      {aviso.texto && (
        <p className={aviso.tipo === 'error' ? 'apr-msg is-error' : 'apr-msg'} role={aviso.tipo === 'error' ? 'alert' : 'status'}>
          {aviso.tipo === 'ok' && <Check size={16} aria-hidden="true" />}{aviso.texto}
        </p>
      )}

      {aprobados < personas.length && (
        <button type="button" className="esp-button apr-submit" onClick={aprobar} disabled={elegidos.size === 0 || guardando}>
          {guardando
            ? 'Guardando...'
            : elegidos.size === 0
              ? 'Tildá a quienes la terminaron'
              : 'Aprobar a ' + config.cantidad(elegidos.size)}
        </button>
      )}
    </section>
  );
}
