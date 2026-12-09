import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, EyeOff, Info, MapPin, Plus, RefreshCw, Trash2, Users } from 'lucide-react';
import AppShell from '../components/AppShell';
import { obtenerPerfil } from '../services/authService';
import { obtenerCatalogo } from '../services/directorService';
import { borrarEvento, crearEvento, editarEvento, listarEventos } from '../services/eventosService';
import {
  DIAS_SEMANA,
  cuandoEs,
  diaCorto,
  diaDe,
  diaLargo,
  diasDelEvento,
  grillaDelMes,
  isoDia,
  nombreDelMes,
  paraInput,
  sumarMeses
} from '../utils/eventos';
import './CalendarioPage.css';

const mensajeError = (error, alternativo) => error?.response?.data?.mensaje || alternativo;

const ESTADOS = {
  BORRADOR: 'Borrador',
  PUBLICADO: 'Publicado',
  CANCELADO: 'Cancelado'
};

/** Alta o edición de un evento (solo dirección). */
function FormEvento({ inicial, unidades, onGuardar, onBorrar, onCerrar }) {
  const ids = useId();
  const editando = Boolean(inicial.id);
  const [titulo, setTitulo] = useState(inicial.titulo || '');
  const [inicio, setInicio] = useState(paraInput(inicial.fecha_inicio));
  const [fin, setFin] = useState(paraInput(inicial.fecha_fin));
  const [lugar, setLugar] = useState(inicial.lugar || '');
  const [descripcion, setDescripcion] = useState(inicial.descripcion || '');
  const [unidadId, setUnidadId] = useState(inicial.unidad ? String(inicial.unidad.id) : '');
  const [soloPersonal, setSoloPersonal] = useState(Boolean(inicial.solo_personal));
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [confirmarBorrado, setConfirmarBorrado] = useState(false);
  const formulario = useRef(null);

  useEffect(() => {
    formulario.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, []);

  const armarDatos = () => ({
    titulo: titulo.trim(),
    fecha_inicio: inicio,
    fecha_fin: fin || null,
    lugar: lugar.trim() || null,
    descripcion: descripcion.trim() || null,
    unidad_id: unidadId ? Number(unidadId) : null,
    solo_personal: soloPersonal
  });

  const validar = (datos) => {
    if (!datos.titulo) return 'Escribí el nombre del evento.';
    if (!datos.fecha_inicio) return 'Elegí el día y la hora de inicio.';
    if (datos.fecha_fin && datos.fecha_fin < datos.fecha_inicio) return 'El fin no puede ser antes del inicio.';
    return '';
  };

  /** Guarda con el estado indicado (o el que tenía, si no se indica). */
  const guardar = async (estado) => {
    const datos = armarDatos();
    const problema = validar(datos);
    if (problema) {
      setError(problema);
      return;
    }
    let envio = { ...datos, ...(estado ? { estado } : {}) };
    if (editando) {
      envio = {};
      const anteriores = {
        titulo: inicial.titulo,
        fecha_inicio: inicial.fecha_inicio,
        fecha_fin: inicial.fecha_fin || null,
        lugar: inicial.lugar || null,
        descripcion: inicial.descripcion || null,
        unidad_id: inicial.unidad ? inicial.unidad.id : null,
        solo_personal: Boolean(inicial.solo_personal)
      };
      Object.keys(datos).forEach((campo) => {
        if (datos[campo] !== anteriores[campo]) envio[campo] = datos[campo];
      });
      if (estado && estado !== inicial.estado) envio.estado = estado;
      if (Object.keys(envio).length === 0) {
        onCerrar();
        return;
      }
    }

    setGuardando(true);
    setError('');
    try {
      await onGuardar(envio, { ...datos, estado: estado || inicial.estado || 'PUBLICADO' });
    } catch (fallo) {
      setError(mensajeError(fallo, 'No pudimos guardar el evento. Intentá de nuevo.'));
      setGuardando(false);
    }
  };

  const borrar = async () => {
    setGuardando(true);
    setError('');
    try {
      await onBorrar();
    } catch (fallo) {
      setError(mensajeError(fallo, 'No pudimos borrar el evento. Intentá de nuevo.'));
      setGuardando(false);
      setConfirmarBorrado(false);
    }
  };

  const enviar = (evento) => {
    evento.preventDefault();
    guardar(editando ? undefined : 'PUBLICADO');
  };

  return (
    <form ref={formulario} className="cal-form jc-ficha" onSubmit={enviar} noValidate>
      <div className="cal-form__head">
        <h2>{editando ? 'Editar evento' : 'Nuevo evento'}</h2>
        {editando && <span className={'cal-estado cal-estado--' + inicial.estado.toLowerCase()}>{ESTADOS[inicial.estado]}</span>}
      </div>

      <div className="cal-campos">
        <label className="cal-campo cal-campo--ancho" htmlFor={ids + 'titulo'}>
          <span>Nombre</span>
          <input id={ids + 'titulo'} type="text" maxLength={150} placeholder="Ej.: Salida al parque" value={titulo} onChange={(e) => setTitulo(e.target.value)} disabled={guardando} autoFocus={!editando} />
        </label>

        <label className="cal-campo" htmlFor={ids + 'inicio'}>
          <span>Empieza</span>
          <input id={ids + 'inicio'} type="datetime-local" value={inicio} onChange={(e) => setInicio(e.target.value)} disabled={guardando} />
        </label>

        <label className="cal-campo" htmlFor={ids + 'fin'}>
          <span>Termina <small>(opcional)</small></span>
          <input id={ids + 'fin'} type="datetime-local" min={inicio || undefined} value={fin} onChange={(e) => setFin(e.target.value)} disabled={guardando} />
        </label>

        <label className="cal-campo" htmlFor={ids + 'lugar'}>
          <span>Lugar <small>(opcional)</small></span>
          <input id={ids + 'lugar'} type="text" maxLength={180} placeholder="Ej.: Iglesia central" value={lugar} onChange={(e) => setLugar(e.target.value)} disabled={guardando} />
        </label>

        <label className="cal-campo" htmlFor={ids + 'unidad'}>
          <span>Para</span>
          <select id={ids + 'unidad'} value={unidadId} onChange={(e) => setUnidadId(e.target.value)} disabled={guardando}>
            <option value="">Todo el club</option>
            {unidades.map((unidad) => <option key={unidad.id} value={unidad.id}>Unidad {unidad.nombre}</option>)}
          </select>
        </label>

        <label className="cal-campo cal-campo--ancho" htmlFor={ids + 'descripcion'}>
          <span>Detalles <small>(opcional)</small></span>
          <textarea id={ids + 'descripcion'} rows={3} maxLength={2000} placeholder="Qué llevar, horario de salida, costo…" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} disabled={guardando} />
        </label>

        <label className="cal-check cal-campo--ancho">
          <input type="checkbox" checked={soloPersonal} onChange={(e) => setSoloPersonal(e.target.checked)} disabled={guardando} />
          <span>
            <strong>Solo para consejeros y dirección</strong>
            <small>Los chicos no lo ven en su inicio. Sirve para reuniones o cosas internas.</small>
          </span>
        </label>
      </div>

      {error && <p className="cal-error" role="alert">{error}</p>}

      <div className="cal-form__acciones">
        {editando ? (
          <>
            <button type="submit" className="cal-btn cal-btn--primario" disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar cambios'}</button>
            {inicial.estado === 'BORRADOR' && (
              <button type="button" className="cal-btn" onClick={() => guardar('PUBLICADO')} disabled={guardando}>Publicar</button>
            )}
            {inicial.estado === 'PUBLICADO' && (
              <button type="button" className="cal-btn" onClick={() => guardar('CANCELADO')} disabled={guardando}>Marcar cancelado</button>
            )}
            {inicial.estado === 'CANCELADO' && (
              <button type="button" className="cal-btn" onClick={() => guardar('PUBLICADO')} disabled={guardando}>Volver a activarlo</button>
            )}
          </>
        ) : (
          <>
            <button type="submit" className="cal-btn cal-btn--primario" disabled={guardando}>{guardando ? 'Guardando...' : 'Publicar'}</button>
            <button type="button" className="cal-btn" onClick={() => guardar('BORRADOR')} disabled={guardando}>Guardar como borrador</button>
          </>
        )}
        <button type="button" className="cal-btn cal-btn--quieto" onClick={onCerrar} disabled={guardando}>Cerrar</button>
        {editando && !confirmarBorrado && (
          <button type="button" className="cal-btn cal-btn--borrar" onClick={() => setConfirmarBorrado(true)} disabled={guardando}>
            <Trash2 size={16} aria-hidden="true" />Borrar
          </button>
        )}
      </div>

      {!editando && <p className="cal-ayuda">El borrador solo lo ves vos; al publicarlo lo ven los consejeros (y los chicos, si no es solo para el personal).</p>}

      {confirmarBorrado && (
        <div className="cal-confirmar" role="alertdialog" aria-labelledby={ids + 'confirmar'}>
          <p id={ids + 'confirmar'}>¿Borrar este evento? Si solo se suspendió, mejor marcalo cancelado: así queda en el calendario.</p>
          <div>
            <button type="button" className="cal-btn cal-btn--peligro" onClick={borrar} disabled={guardando}>{guardando ? 'Borrando...' : 'Sí, borrar'}</button>
            <button type="button" className="cal-btn" onClick={() => setConfirmarBorrado(false)} disabled={guardando}>No</button>
          </div>
        </div>
      )}
    </form>
  );
}

/** Un evento en la lista. La dirección lo toca para editarlo; los consejeros ven el detalle. */
function TarjetaEvento({ evento, puedeEditar, onEditar }) {
  const dia = diaDe(evento.fecha_inicio);
  const fecha = new Date(dia + 'T12:00:00');
  const contenido = (
    <>
      <span className="cal-ev__fecha" aria-hidden="true">
        <strong>{fecha.getDate()}</strong>
        <small>{new Intl.DateTimeFormat('es-AR', { month: 'short' }).format(fecha).replace('.', '')}</small>
      </span>
      <span className="cal-ev__cuerpo">
        <span className="cal-ev__titulo">
          <strong>{evento.titulo}</strong>
          {evento.estado !== 'PUBLICADO' && <span className={'cal-estado cal-estado--' + evento.estado.toLowerCase()}>{ESTADOS[evento.estado]}</span>}
          {evento.solo_personal && <span className="cal-estado cal-estado--personal"><EyeOff size={12} aria-hidden="true" />Solo personal</span>}
        </span>
        <span className="cal-ev__dato">{cuandoEs(evento)}</span>
        {(evento.lugar || evento.unidad) && (
          <span className="cal-ev__dato">
            {evento.lugar && <><MapPin size={14} aria-hidden="true" />{evento.lugar}</>}
            {evento.lugar && evento.unidad && ' · '}
            {evento.unidad && <><Users size={14} aria-hidden="true" />Unidad {evento.unidad.nombre}</>}
          </span>
        )}
        {evento.descripcion && <span className="cal-ev__desc">{evento.descripcion}</span>}
      </span>
    </>
  );

  return (
    <li>
      {puedeEditar ? (
        <button type="button" className={'cal-ev cal-ev--' + evento.estado.toLowerCase()} onClick={() => onEditar(evento)} aria-label={'Editar ' + evento.titulo}>
          {contenido}
        </button>
      ) : (
        <div className={'cal-ev cal-ev--' + evento.estado.toLowerCase()}>{contenido}</div>
      )}
    </li>
  );
}

/** Calendario del club: lo ven consejeros y dirección; el secretario carga y edita los eventos
 * (la dirección, solo mientras no haya secretario). */
export default function CalendarioPage() {
  const [perfil, setPerfil] = useState(null);
  const [hoy, setHoy] = useState(isoDia());
  const [mes, setMes] = useState(isoDia().slice(0, 7));
  const [eventos, setEventos] = useState([]);
  const [unidades, setUnidades] = useState([]);
  const [permiso, setPermiso] = useState({ puedeCargar: false, secretario: null });
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);
  const [diaElegido, setDiaElegido] = useState(null);
  const [formulario, setFormulario] = useState(null);
  const [aviso, setAviso] = useState('');

  const dias = useMemo(() => grillaDelMes(mes), [mes]);
  const esDireccion = perfil?.rol === 'DIRECTOR';
  const { puedeCargar, secretario } = permiso;

  useEffect(() => {
    obtenerPerfil().then(setPerfil).catch(() => {});
  }, []);

  useEffect(() => {
    if (!puedeCargar) return;
    obtenerCatalogo().then((catalogo) => setUnidades(catalogo.unidades)).catch(() => {});
  }, [puedeCargar]);

  useEffect(() => {
    let activo = true;
    setError('');
    listarEventos({ desde: dias[0], hasta: dias[dias.length - 1] })
      .then((datos) => {
        if (!activo) return;
        setEventos(datos.eventos);
        setPermiso({ puedeCargar: datos.puedeCargar, secretario: datos.secretario });
        if (datos.hoy) setHoy(datos.hoy);
      })
      .catch((fallo) => {
        if (activo) {
          setError(fallo?.response?.status === 403
            ? 'El calendario lo ven solo los consejeros y la dirección.'
            : mensajeError(fallo, 'No pudimos cargar el calendario. Revisá la conexión e intentá de nuevo.'));
        }
      })
      .finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, [dias, intento]);

  const recargar = () => setIntento((actual) => actual + 1);

  // Qué eventos caen en cada día de la grilla.
  const porDia = useMemo(() => {
    const mapa = new Map();
    eventos.forEach((evento) => {
      diasDelEvento(evento).forEach((dia) => {
        if (!mapa.has(dia)) mapa.set(dia, []);
        mapa.get(dia).push(evento);
      });
    });
    return mapa;
  }, [eventos]);

  // La lista de abajo: los del día elegido, o los que tocan este mes.
  const lista = useMemo(() => {
    if (diaElegido) return porDia.get(diaElegido) || [];
    return eventos.filter((evento) => diasDelEvento(evento).some((dia) => dia.startsWith(mes)));
  }, [diaElegido, porDia, eventos, mes]);

  const cambiarMes = (cantidad) => {
    setDiaElegido(null);
    setMes((actual) => sumarMeses(actual, cantidad));
  };

  const irAHoy = () => {
    setMes(hoy.slice(0, 7));
    setDiaElegido(hoy);
  };

  const abrirNuevo = () => {
    setAviso('');
    const dia = diaElegido && diaElegido >= hoy ? diaElegido : hoy;
    setFormulario({ fecha_inicio: `${dia}T09:00` });
  };

  const abrirEdicion = useCallback((evento) => {
    setAviso('');
    setFormulario(evento);
  }, []);

  const guardar = async (envio, completo) => {
    const editando = Boolean(formulario?.id);
    if (editando) await editarEvento(formulario.id, envio);
    else await crearEvento(envio);
    setFormulario(null);
    const textos = {
      BORRADOR: editando ? 'Guardaste los cambios del borrador.' : 'Guardaste el evento como borrador.',
      PUBLICADO: editando ? 'Guardaste los cambios.' : 'Publicaste el evento.',
      CANCELADO: 'Marcaste el evento como cancelado.'
    };
    setAviso(envio.estado === 'PUBLICADO' && editando ? 'El evento quedó publicado.' : textos[completo.estado]);
    // Que se vea el evento: se va a su mes y a su día.
    const dia = diaDe(completo.fecha_inicio);
    if (!dias.includes(dia) || !dia.startsWith(mes)) setMes(dia.slice(0, 7));
    else recargar();
    setDiaElegido(dia);
  };

  const borrar = async () => {
    await borrarEvento(formulario.id);
    setFormulario(null);
    setAviso('Borraste el evento.');
    recargar();
  };

  return (
    <AppShell perfil={perfil}>
      <div className="cal">
        <header className="cal-head">
          <div>
            <span className="cal-head__eyebrow"><CalendarDays size={16} aria-hidden="true" />Club</span>
            <h1>Calendario</h1>
            <p>{puedeCargar ? 'Cargá las salidas, campamentos y reuniones. Tocá un evento para editarlo.' : 'Las salidas, campamentos y reuniones del club.'}</p>
          </div>
          {puedeCargar && (
            <button type="button" className="cal-btn cal-btn--primario cal-head__nuevo" onClick={abrirNuevo}>
              <Plus size={18} aria-hidden="true" />Nuevo evento
            </button>
          )}
        </header>

        {esDireccion && !puedeCargar && secretario && (
          <p className="cal-quien">
            <Info size={16} aria-hidden="true" />
            Los eventos los carga el secretario, {secretario.nombre_completo}. Vos ves todo, también los borradores.
          </p>
        )}
        {esDireccion && puedeCargar && (
          <p className="cal-quien">
            <Info size={16} aria-hidden="true" />
            Por ahora los cargás vos porque no hay secretario. Cuando le des el permiso de secretario a un consejero en Usuarios, pasa a cargarlos esa persona.
          </p>
        )}

        {formulario && puedeCargar && (
          <FormEvento
            key={formulario.id || 'nuevo'}
            inicial={formulario}
            unidades={unidades}
            onGuardar={guardar}
            onBorrar={borrar}
            onCerrar={() => setFormulario(null)}
          />
        )}

        {aviso && <p className="cal-aviso" role="status">{aviso}</p>}

        {cargando ? (
          <div className="cal-state" role="status"><span className="cal-spinner" aria-hidden="true" />Cargando el calendario...</div>
        ) : error && eventos.length === 0 ? (
          <div className="cal-state">
            <p role="alert">{error}</p>
            <button type="button" className="cal-btn" onClick={recargar}><RefreshCw size={18} aria-hidden="true" />Intentar de nuevo</button>
          </div>
        ) : (
          <>
            <section className="cal-mes jc-ficha" aria-label={'Calendario de ' + nombreDelMes(mes)}>
              <div className="cal-mes__nav">
                <button type="button" className="cal-icono" onClick={() => cambiarMes(-1)} aria-label="Mes anterior"><ChevronLeft size={20} /></button>
                <h2>{nombreDelMes(mes)}</h2>
                <button type="button" className="cal-icono" onClick={() => cambiarMes(1)} aria-label="Mes siguiente"><ChevronRight size={20} /></button>
                {(mes !== hoy.slice(0, 7) || diaElegido !== hoy) && (
                  <button type="button" className="cal-hoy" onClick={irAHoy}>Hoy</button>
                )}
              </div>

              <div className="cal-grilla" role="grid">
                <div className="cal-grilla__fila" role="row">
                  {DIAS_SEMANA.map((nombre) => <span key={nombre} className="cal-grilla__dia-semana" role="columnheader">{nombre}</span>)}
                </div>
                {Array.from({ length: dias.length / 7 }, (_, semana) => (
                  <div key={semana} className="cal-grilla__fila" role="row">
                    {dias.slice(semana * 7, semana * 7 + 7).map((dia) => {
                      const delDia = porDia.get(dia) || [];
                      const clases = ['cal-dia'];
                      if (!dia.startsWith(mes)) clases.push('is-afuera');
                      if (dia === hoy) clases.push('is-hoy');
                      if (dia === diaElegido) clases.push('is-elegido');
                      if (delDia.length) clases.push('tiene-eventos');
                      return (
                        <button
                          key={dia}
                          type="button"
                          role="gridcell"
                          className={clases.join(' ')}
                          aria-pressed={dia === diaElegido}
                          aria-label={diaLargo(dia) + (delDia.length ? `, ${delDia.length} ${delDia.length === 1 ? 'evento' : 'eventos'}` : '')}
                          onClick={() => setDiaElegido((actual) => (actual === dia ? null : dia))}
                        >
                          <span className="cal-dia__numero">{Number(dia.slice(8))}</span>
                          <span className="cal-dia__eventos" aria-hidden="true">
                            {delDia.slice(0, 2).map((evento) => (
                              <span key={evento.id} className={'cal-dia__ev cal-dia__ev--' + evento.estado.toLowerCase()}>{evento.titulo}</span>
                            ))}
                            {delDia.length > 2 && <span className="cal-dia__mas">+{delDia.length - 2}</span>}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </section>

            {error && <p className="cal-error" role="alert">{error}</p>}

            <section className="cal-lista" aria-labelledby="cal-lista-titulo">
              <div className="cal-lista__head">
                <h2 id="cal-lista-titulo">{diaElegido ? diaLargo(diaElegido) : 'Eventos de ' + nombreDelMes(mes).replace(/ de \d+$/, '')}</h2>
                {diaElegido && <button type="button" className="cal-hoy" onClick={() => setDiaElegido(null)}>Ver todo el mes</button>}
              </div>
              {lista.length === 0 ? (
                <div className="cal-state cal-state--vacio">
                  <CalendarDays size={22} aria-hidden="true" />
                  <p>
                    {diaElegido ? `No hay nada el ${diaCorto(diaElegido)}.` : 'No hay eventos este mes.'}
                    {puedeCargar && ' Cargalo con "Nuevo evento".'}
                  </p>
                </div>
              ) : (
                <ul className="cal-eventos">
                  {lista.map((evento) => (
                    <TarjetaEvento key={evento.id} evento={evento} puedeEditar={puedeCargar} onEditar={abrirEdicion} />
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}
