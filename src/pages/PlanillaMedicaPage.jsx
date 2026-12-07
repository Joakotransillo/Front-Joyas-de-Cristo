import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle, ArrowLeft, Camera, CalendarDays, Check, ExternalLink, FilePlus2, FileText, RefreshCw, ShieldCheck, Trash2, Upload, X
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import AppShell from '../components/AppShell';
import FotoPerfil from '../components/FotoPerfil';
import { obtenerPerfil } from '../services/authService';
import {
  PAGINAS_MAXIMAS, agregarPagina, borrarPlanilla, cambiarFecha, obtenerPaginaUrl, obtenerPlanilla, quitarPagina
} from '../services/planillaMedicaService';
import { colorDeClase } from '../styles/temaClase';
import { fechaLarga, hoy, tamanoLegible } from '../utils/planillaMedica';
import './PlanillasMedicasPage.css';

const mensajeDe = (fallo, porDefecto) => fallo?.response?.data?.mensaje || fallo?.message || porDefecto;

/** Botones para elegir archivos (PDF o fotos) o sacar una foto con la cámara del celular. */
function ElegirArchivos({ onElegir, deshabilitado, etiqueta }) {
  const archivos = useRef(null);
  const camara = useRef(null);
  const elegir = (event) => {
    const lista = Array.from(event.target.files || []);
    event.target.value = '';
    if (lista.length > 0) onElegir(lista);
  };
  return (
    <div className="pm-elegir">
      <button type="button" className="pm-btn" disabled={deshabilitado} onClick={() => archivos.current?.click()}>
        <Upload size={18} aria-hidden="true" />{etiqueta}
      </button>
      <button type="button" className="pm-btn pm-btn--ghost" disabled={deshabilitado} onClick={() => camara.current?.click()}>
        <Camera size={18} aria-hidden="true" />Sacar foto
      </button>
      <input ref={archivos} type="file" accept="application/pdf,image/*" multiple hidden onChange={elegir} />
      <input ref={camara} type="file" accept="image/*" capture="environment" hidden onChange={elegir} />
    </div>
  );
}

/** Miniatura de una página: la foto, o un ícono si es PDF. */
function Pagina({ usuarioId, pagina, onAbrir, onQuitar, ocupado }) {
  const esPdf = pagina.tipo === 'application/pdf';
  const [url, setUrl] = useState(null);
  const [confirmar, setConfirmar] = useState(false);

  useEffect(() => {
    if (esPdf) return undefined;
    let activo = true;
    let creada = null;
    obtenerPaginaUrl(usuarioId, pagina.id)
      .then((nueva) => {
        creada = nueva;
        if (activo) setUrl(nueva);
        else URL.revokeObjectURL(nueva);
      })
      .catch(() => {});
    return () => {
      activo = false;
      if (creada) URL.revokeObjectURL(creada);
    };
  }, [usuarioId, pagina.id, esPdf]);

  return (
    <li className="pm-pagina">
      <button type="button" className="pm-pagina__ver" onClick={() => onAbrir(pagina)} aria-label={`Ver la página ${pagina.numero}`}>
        {esPdf ? (
          <span className="pm-pagina__pdf"><FileText size={34} aria-hidden="true" />PDF</span>
        ) : url ? (
          <img src={url} alt="" />
        ) : (
          <span className="pm-spinner" aria-hidden="true" />
        )}
      </button>
      <div className="pm-pagina__pie">
        <span>Página {pagina.numero} · {tamanoLegible(pagina.tamano)}</span>
        {confirmar ? (
          <span className="pm-pagina__confirmar">
            <button type="button" className="pm-mini pm-mini--peligro" disabled={ocupado} onClick={() => onQuitar(pagina)}>Quitar</button>
            <button type="button" className="pm-mini" onClick={() => setConfirmar(false)}>No</button>
          </span>
        ) : (
          <button type="button" className="pm-mini" disabled={ocupado} onClick={() => setConfirmar(true)} aria-label={`Quitar la página ${pagina.numero}`}>
            <Trash2 size={15} aria-hidden="true" />
          </button>
        )}
      </div>
    </li>
  );
}

/** Visor a pantalla completa de una página. Los PDF se muestran embebidos, con opción de abrirlos aparte. */
function Visor({ usuarioId, pagina, onCerrar }) {
  const [url, setUrl] = useState(null);
  const [error, setError] = useState('');
  const cerrar = useRef(null);
  const esPdf = pagina.tipo === 'application/pdf';

  useEffect(() => {
    let activo = true;
    let creada = null;
    obtenerPaginaUrl(usuarioId, pagina.id)
      .then((nueva) => {
        creada = nueva;
        if (activo) setUrl(nueva);
        else URL.revokeObjectURL(nueva);
      })
      .catch(() => { if (activo) setError('No pudimos abrir la página.'); });
    return () => {
      activo = false;
      if (creada) URL.revokeObjectURL(creada);
    };
  }, [usuarioId, pagina.id]);

  useEffect(() => {
    cerrar.current?.focus();
    const tecla = (event) => { if (event.key === 'Escape') onCerrar(); };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [onCerrar]);

  return (
    <div className="pm-visor" role="dialog" aria-modal="true" aria-label={`Página ${pagina.numero} de la planilla`}>
      <div className="pm-visor__barra">
        <strong>Página {pagina.numero}</strong>
        {url && (
          <a className="pm-mini pm-mini--claro" href={url} target="_blank" rel="noreferrer">
            <ExternalLink size={15} aria-hidden="true" />Abrir aparte
          </a>
        )}
        <button ref={cerrar} type="button" className="pm-mini pm-mini--claro" onClick={onCerrar} aria-label="Cerrar">
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div className="pm-visor__cuerpo" onClick={(event) => { if (event.target === event.currentTarget) onCerrar(); }}>
        {error ? <p role="alert">{error}</p>
          : !url ? <span className="pm-spinner" aria-hidden="true" />
            : esPdf ? (
              <object data={url} type="application/pdf" aria-label={`PDF de la página ${pagina.numero}`}>
                <p>Este navegador no muestra el PDF acá. <a href={url} target="_blank" rel="noreferrer">Abrilo aparte</a>.</p>
              </object>
            ) : <img src={url} alt={`Página ${pagina.numero} de la planilla médica`} />}
      </div>
    </div>
  );
}

/** Planilla médica de un conquistador: ver, subir páginas (PDF o fotos), cambiar la fecha y reemplazarla. */
export default function PlanillaMedicaPage() {
  const { id } = useParams();
  const [perfil, setPerfil] = useState(null);
  const [conquistador, setConquistador] = useState(null);
  const [planilla, setPlanilla] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);
  const [fechaNueva, setFechaNueva] = useState(hoy());
  const [progreso, setProgreso] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState('');
  const [fallo, setFallo] = useState('');
  const [editandoFecha, setEditandoFecha] = useState(false);
  const [reemplazar, setReemplazar] = useState(false);
  const [abierta, setAbierta] = useState(null);
  const cerrarVisor = useCallback(() => setAbierta(null), []);

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError('');
    Promise.all([obtenerPlanilla(id), obtenerPerfil().catch(() => null)])
      .then(([datos, usuario]) => {
        if (!activo) return;
        setConquistador(datos.conquistador);
        setPlanilla(datos.planilla);
        setPerfil(usuario);
      })
      .catch((problema) => {
        if (!activo) return;
        const estado = problema?.response?.status;
        setError(estado === 403 ? 'Solo la dirección y el secretario pueden ver las planillas médicas.'
          : estado === 404 ? 'No encontramos a ese conquistador.'
            : mensajeDe(problema, 'No pudimos cargar la planilla. Revisá la conexión e intentá de nuevo.'));
      })
      .finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, [id, intento]);

  const primerNombre = conquistador?.nombre_completo.trim().split(/\s+/)[0] || '';
  const paginas = planilla?.paginas || [];
  const lugares = PAGINAS_MAXIMAS - paginas.length;

  // Sube los archivos de a uno; si uno falla, los anteriores quedan subidos.
  const subir = async (archivos, fecha) => {
    setFallo('');
    setAviso('');
    if (archivos.length > lugares) {
      setFallo(`Podés subir hasta ${PAGINAS_MAXIMAS} páginas por planilla${paginas.length ? ` (ya hay ${paginas.length})` : ''}.`);
      return;
    }
    setOcupado(true);
    let subidas = 0;
    try {
      for (const [indice, archivo] of archivos.entries()) {
        setProgreso(archivos.length > 1 ? `Subiendo ${indice + 1} de ${archivos.length}...` : 'Subiendo...');
        const actualizada = await agregarPagina(id, archivo, indice === 0 ? fecha : undefined);
        setPlanilla(actualizada);
        subidas += 1;
      }
      setAviso(subidas === 1 ? 'Subimos la página.' : `Subimos ${subidas} páginas.`);
      setReemplazar(false);
    } catch (problema) {
      setFallo(mensajeDe(problema, 'No pudimos subir el archivo. Intentá de nuevo.')
        + (subidas > 0 ? ` (Se subieron ${subidas} de ${archivos.length}.)` : ''));
    } finally {
      setProgreso('');
      setOcupado(false);
    }
  };

  const accion = async (hacer, mensaje) => {
    setFallo('');
    setAviso('');
    setOcupado(true);
    try {
      await hacer();
      if (mensaje) setAviso(mensaje);
    } catch (problema) {
      setFallo(mensajeDe(problema, 'No pudimos guardar el cambio. Intentá de nuevo.'));
    } finally {
      setOcupado(false);
    }
  };

  const quitar = (pagina) => accion(async () => {
    setPlanilla(await quitarPagina(id, pagina.id));
  }, 'Quitamos la página.');

  const guardarFecha = (event) => {
    event.preventDefault();
    accion(async () => {
      setPlanilla(await cambiarFecha(id, fechaNueva));
      setEditandoFecha(false);
    }, 'Cambiamos la fecha.');
  };

  const borrarYEmpezar = () => accion(async () => {
    await borrarPlanilla(id);
    setPlanilla(null);
    setReemplazar(false);
    setFechaNueva(hoy());
  }, `Borramos la planilla anterior. Subí la nueva de ${primerNombre}.`);

  if (cargando || error || !conquistador) {
    return (
      <AppShell perfil={perfil}>
        <div className="pm">
          <Link className="pm-volver" to="/planillas-medicas"><ArrowLeft size={18} aria-hidden="true" />Planillas médicas</Link>
          <div className="pm-state" role={cargando ? 'status' : undefined}>
            {cargando ? (<><span className="pm-spinner" aria-hidden="true" />Cargando planilla...</>) : (
              <>
                <p role="alert">{error}</p>
                <button type="button" className="pm-btn" onClick={() => setIntento((actual) => actual + 1)}>
                  <RefreshCw size={18} aria-hidden="true" />Intentar de nuevo
                </button>
              </>
            )}
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell perfil={perfil}>
      <div className="pm">
        <Link className="pm-volver" to="/planillas-medicas"><ArrowLeft size={18} aria-hidden="true" />Planillas médicas</Link>

        <header className="pm-ficha">
          <span className="pm-avatar pm-avatar--grande" style={{ '--clase': conquistador.clase ? colorDeClase(conquistador.clase) : 'var(--jc-pino)' }} aria-hidden="true">
            <FotoPerfil usuario={conquistador} />
          </span>
          <div>
            <h1>{conquistador.nombre_completo}</h1>
            <p>{[conquistador.clase?.nombre, conquistador.unidad?.nombre].filter(Boolean).join(' · ') || 'Sin clase'}</p>
          </div>
        </header>
        <p className="pm-privado"><ShieldCheck size={16} aria-hidden="true" />Datos de salud: solo la dirección y el secretario pueden verlos.</p>

        {aviso && (
          <p className="pm-aviso" role="status">
            <Check size={18} aria-hidden="true" />{aviso}
            <button type="button" onClick={() => setAviso('')} aria-label="Cerrar aviso">×</button>
          </p>
        )}
        {fallo && <p className="pm-error" role="alert">{fallo}</p>}

        {!planilla ? (
          <section className="pm-vacia" aria-labelledby="pm-vacia-titulo">
            <FilePlus2 size={36} aria-hidden="true" />
            <h2 id="pm-vacia-titulo">Todavía no está la planilla de {primerNombre}</h2>
            <p>Subí la fotocopia escaneada en PDF o sacale fotos a cada hoja (frente y dorso). Podés subir hasta {PAGINAS_MAXIMAS} páginas.</p>
            <label className="pm-fecha">
              <span>Fecha de la planilla</span>
              <input type="date" value={fechaNueva} max={hoy()} onChange={(event) => setFechaNueva(event.target.value)} required />
            </label>
            <ElegirArchivos
              etiqueta="Subir planilla"
              deshabilitado={ocupado || !fechaNueva}
              onElegir={(archivos) => subir(archivos, fechaNueva)}
            />
            {progreso && <p className="pm-progreso" role="status"><span className="pm-spinner pm-spinner--chico" aria-hidden="true" />{progreso}</p>}
          </section>
        ) : (
          <section className="pm-planilla" aria-labelledby="pm-planilla-titulo">
            <div className={planilla.vencida ? 'pm-resumen is-vencida' : 'pm-resumen'}>
              <div className="pm-resumen__datos">
                <h2 id="pm-planilla-titulo">{planilla.vencida ? 'Planilla vencida' : 'Planilla al día'}</h2>
                {editandoFecha ? (
                  <form className="pm-fecha pm-fecha--linea" onSubmit={guardarFecha}>
                    <label htmlFor="pm-fecha-editar">Fecha de la planilla</label>
                    <input id="pm-fecha-editar" type="date" value={fechaNueva} max={hoy()} onChange={(event) => setFechaNueva(event.target.value)} required />
                    <button type="submit" className="pm-mini" disabled={ocupado}>Guardar</button>
                    <button type="button" className="pm-mini" onClick={() => setEditandoFecha(false)}>Cancelar</button>
                  </form>
                ) : (
                  <p>
                    <CalendarDays size={16} aria-hidden="true" />Fecha: {fechaLarga(planilla.fecha)}
                    <button type="button" className="pm-link" onClick={() => { setFechaNueva(planilla.fecha); setEditandoFecha(true); }}>Cambiar</button>
                  </p>
                )}
                {planilla.subida_por && <p className="pm-resumen__quien">Cargada por {planilla.subida_por}</p>}
              </div>
              {planilla.vencida && (
                <p className="pm-resumen__alerta">
                  <AlertTriangle size={18} aria-hidden="true" />Tiene más de un año: pedile a la familia la planilla nueva.
                </p>
              )}
            </div>

            <ul className="pm-paginas">
              {paginas.map((pagina) => (
                <Pagina key={pagina.id} usuarioId={id} pagina={pagina} ocupado={ocupado} onAbrir={setAbierta} onQuitar={quitar} />
              ))}
            </ul>

            {progreso && <p className="pm-progreso" role="status"><span className="pm-spinner pm-spinner--chico" aria-hidden="true" />{progreso}</p>}

            <div className="pm-acciones">
              {lugares > 0 && (
                <ElegirArchivos etiqueta="Agregar páginas" deshabilitado={ocupado} onElegir={(archivos) => subir(archivos)} />
              )}
              <span className="pm-acciones__espacio" />
              {reemplazar ? (
                <div className="pm-confirmar" role="group" aria-label="Confirmar reemplazo">
                  <span>Se borra la planilla actual para cargar la nueva.</span>
                  <button type="button" className="pm-btn pm-btn--ghost" onClick={() => setReemplazar(false)} disabled={ocupado}>Cancelar</button>
                  <button type="button" className="pm-btn pm-btn--peligro" onClick={borrarYEmpezar} disabled={ocupado}>Borrar y cargar otra</button>
                </div>
              ) : (
                <button type="button" className="pm-btn pm-btn--ghost" onClick={() => setReemplazar(true)} disabled={ocupado}>
                  <RefreshCw size={17} aria-hidden="true" />Reemplazar planilla
                </button>
              )}
            </div>
          </section>
        )}
      </div>

      {abierta && <Visor usuarioId={id} pagina={abierta} onCerrar={cerrarVisor} />}
    </AppShell>
  );
}
