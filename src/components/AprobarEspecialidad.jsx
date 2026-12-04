import { useCallback, useEffect, useState } from 'react';
import { Check, RefreshCw, Undo2 } from 'lucide-react';
import { iniciales } from './AppShell';
import { colorDeClase } from '../styles/temaClase';
import { aprobarEspecialidad, obtenerEspecialidadEnUnidad, quitarEspecialidad } from '../services/consejeroService';
import './AprobarEspecialidad.css';

function fechaCorta(valor) {
  if (!valor) return '';
  const fecha = new Date(String(valor).slice(0, 10) + 'T12:00:00');
  if (Number.isNaN(fecha.getTime())) return '';
  return new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short' }).format(fecha);
}

const mensajeError = (error, alternativo) => error?.response?.data?.mensaje || alternativo;

/**
 * Para el consejero: los conquistadores de su unidad con esta especialidad.
 * Tilda a los que la terminaron y la aprueba a todos juntos; también puede deshacer.
 */
export default function AprobarEspecialidad({ especialidadId, nombre }) {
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
      setDatos(await obtenerEspecialidadEnUnidad(especialidadId));
    } catch (error) {
      setErrorCarga(mensajeError(error, 'No pudimos cargar tu unidad. Revisá la conexión e intentá de nuevo.'));
    } finally {
      setCargando(false);
    }
  }, [especialidadId]);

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
      const respuesta = await aprobarEspecialidad(especialidadId, [...elegidos]);
      const cantidad = respuesta.aprobadas;
      setElegidos(new Set());
      setAviso({
        tipo: 'ok',
        texto: cantidad === 1 ? `Aprobaste ${nombre} a 1 conquistador.` : `Aprobaste ${nombre} a ${cantidad} conquistadores.`
      });
      await cargar({ silencioso: true });
    } catch (error) {
      setAviso({ tipo: 'error', texto: mensajeError(error, 'No pudimos guardar la aprobación. Intentá de nuevo.') });
    } finally {
      setGuardando(false);
    }
  };

  const deshacer = async (conquistador) => {
    setQuitando(conquistador.id);
    setAviso({ tipo: '', texto: '' });
    try {
      await quitarEspecialidad(especialidadId, conquistador.id);
      setAviso({ tipo: 'ok', texto: `Quitaste la aprobación de ${conquistador.nombre_completo.split(/\s+/)[0]}.` });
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
        <p>Cargando tu unidad...</p>
      </div>
    );
  }

  if (errorCarga || !datos) {
    return (
      <div className="apr apr--state">
        <p role="alert">{errorCarga || 'No pudimos cargar tu unidad.'}</p>
        <button type="button" className="esp-button" onClick={() => cargar()}>
          <RefreshCw size={18} aria-hidden="true" />Intentar de nuevo
        </button>
      </div>
    );
  }

  const conquistadores = Array.isArray(datos.conquistadores) ? datos.conquistadores : [];
  const aprobados = conquistadores.filter((item) => item.aprobada).length;

  if (conquistadores.length === 0) {
    return (
      <div className="esp-empty">
        <p>Tu unidad todavía no tiene conquistadores.</p>
      </div>
    );
  }

  return (
    <section className="apr" aria-labelledby="apr-titulo">
      <div className="apr-head">
        <h2 id="apr-titulo">Unidad {datos.unidad?.nombre}</h2>
        <span>{aprobados} de {conquistadores.length} la tienen</span>
      </div>

      <ul className="apr-list">
        {conquistadores.map((item) => {
          const color = colorDeClase(item.clase);
          const elegido = elegidos.has(item.id);
          const contenido = (
            <>
              <span className="apr-avatar" style={{ '--clase': color }} aria-hidden="true">{iniciales(item.nombre_completo)}</span>
              <span className="apr-who">
                <strong>{item.nombre_completo}</strong>
                <small>
                  {item.aprobada
                    ? ['Aprobada el ' + fechaCorta(item.fecha_completado), item.evaluador_nombre && 'por ' + item.evaluador_nombre].filter(Boolean).join(' ')
                    : (item.clase ? 'Clase ' + item.clase.nombre : 'Sin clase asignada')}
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
                  aria-label={'Quitar la aprobación de ' + item.nombre_completo}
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

      {aprobados < conquistadores.length && (
        <button type="button" className="esp-button apr-submit" onClick={aprobar} disabled={elegidos.size === 0 || guardando}>
          {guardando
            ? 'Guardando...'
            : elegidos.size === 0
              ? 'Tildá a quienes la terminaron'
              : elegidos.size === 1 ? 'Aprobar a 1 conquistador' : `Aprobar a ${elegidos.size} conquistadores`}
        </button>
      )}
    </section>
  );
}
