import { useEffect, useMemo, useState } from 'react';
import { BookOpen, CalendarDays, Check, ClipboardList, Coins, RefreshCw, Ribbon, Search, Trophy, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import AppShell from '../components/AppShell';
import AsistenciaDeMiClase from '../components/AsistenciaDeMiClase';
import FotoPerfil from '../components/FotoPerfil';
import { guardarAsistencia, obtenerAsistencia } from '../services/asistenciaService';
import { obtenerPerfil } from '../services/authService';
import { colorDeClase } from '../styles/temaClase';
import './AsistenciaPage.css';

// Lo que se marca de cada chico presente. Presente suma 1 punto y cada marca 0,5 (ver Puntos).
const MARCAS = [
  { campo: 'biblia', etiqueta: 'Biblia', Icono: BookOpen },
  { campo: 'cuota', etiqueta: 'Cuota', Icono: Coins },
  { campo: 'panuelo', etiqueta: 'Pañuelo', Icono: Ribbon }
];

const VACIO = { presente: false, biblia: false, cuota: false, panuelo: false };

const aTexto = (fecha) => fecha.getFullYear() + '-' + String(fecha.getMonth() + 1).padStart(2, '0') + '-' + String(fecha.getDate()).padStart(2, '0');

// El sábado de hoy o, si hoy no es sábado, el último que pasó.
function ultimoSabado() {
  const hoy = new Date();
  hoy.setDate(hoy.getDate() - ((hoy.getDay() + 1) % 7));
  return aTexto(hoy);
}

function fechaLarga(texto) {
  const fecha = new Date(texto + 'T12:00:00');
  const largo = new Intl.DateTimeFormat('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }).format(fecha);
  return largo.charAt(0).toUpperCase() + largo.slice(1);
}

const mesDe = (texto) => new Intl.DateTimeFormat('es-AR', { month: 'long' }).format(new Date(texto + 'T12:00:00'));
// '2026-03-07' → '7/3'
const diaCorto = (texto) => Number(texto.slice(8)) + '/' + Number(texto.slice(5, 7));

const sinTildes = (texto) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Planilla del sábado con todos los chicos, agrupados por unidad. La usan la dirección y el secretario. */
function PlanillaAsistencia({ perfil }) {
  const [fecha, setFecha] = useState(ultimoSabado);
  const [busqueda, setBusqueda] = useState('');
  const [planilla, setPlanilla] = useState(null);
  const [marcas, setMarcas] = useState({});
  const [cambios, setCambios] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);
  const [guardando, setGuardando] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState('');
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError('');
    setAviso('');
    setErrorGuardado('');
    obtenerAsistencia({ fecha })
      .then((datos) => {
        if (!activo) return;
        setPlanilla(datos);
        setMarcas(Object.fromEntries(datos.conquistadores.map((item) => [item.id, item.registro || VACIO])));
        setCambios(false);
      })
      .catch((fallo) => {
        if (activo) setError(fallo?.response?.data?.mensaje || 'No pudimos cargar la planilla. Revisá la conexión e intentá de nuevo.');
      })
      .finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, [fecha, intento]);

  // Avisa antes de salir si hay cambios sin guardar.
  useEffect(() => {
    if (!cambios) return undefined;
    const alSalir = (event) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', alSalir);
    return () => window.removeEventListener('beforeunload', alSalir);
  }, [cambios]);

  const conquistadores = useMemo(() => planilla?.conquistadores || [], [planilla]);

  const totales = useMemo(() => {
    const valores = Object.values(marcas);
    return {
      presentes: valores.filter((item) => item.presente).length,
      ...Object.fromEntries(MARCAS.map(({ campo }) => [campo, valores.filter((item) => item[campo]).length])),
      // La cuota es por mes: también cuentan los que ya la pagaron otro sábado.
      cuota: conquistadores.filter((item) => item.cuota_pagada || marcas[item.id]?.cuota).length
    };
  }, [marcas, conquistadores]);

  const cambiar = (id, campo) => {
    setAviso('');
    setErrorGuardado('');
    setCambios(true);
    setMarcas((actuales) => {
      const actual = actuales[id] || VACIO;
      if (campo === 'presente') {
        // Al marcar ausente se limpian las demás marcas.
        return { ...actuales, [id]: actual.presente ? { ...VACIO } : { ...actual, presente: true } };
      }
      // Marcar Biblia, cuota o pañuelo implica que vino.
      return { ...actuales, [id]: { ...actual, presente: true, [campo]: !actual[campo] } };
    });
  };

  const todosPresentes = () => {
    setAviso('');
    setCambios(true);
    setMarcas((actuales) => Object.fromEntries(
      conquistadores.map((item) => [item.id, { ...(actuales[item.id] || VACIO), presente: true }])
    ));
  };

  const cambiarFiltro = (aplicar) => {
    if (cambios && !window.confirm('Tenés cambios sin guardar en esta planilla. ¿Querés descartarlos?')) return;
    aplicar();
  };

  const guardar = async () => {
    setGuardando(true);
    setErrorGuardado('');
    try {
      const respuesta = await guardarAsistencia({
        fecha,
        registros: conquistadores.map((item) => ({ conquistador_id: item.id, ...(marcas[item.id] || VACIO) }))
      });
      setCambios(false);
      // Si alguien ya había pagado este mes (lo cargó otra persona mientras tanto), su cuota no se repite.
      const repetidas = new Map((respuesta.cuotas_repetidas || []).map((item) => [item.id, item]));
      setPlanilla((actual) => ({
        ...actual,
        guardada: true,
        conquistadores: actual.conquistadores.map((item) => (
          repetidas.has(item.id) ? { ...item, cuota_pagada: repetidas.get(item.id).fecha } : item
        ))
      }));
      if (repetidas.size > 0) {
        setMarcas((actuales) => ({
          ...actuales,
          ...Object.fromEntries([...repetidas.keys()].map((id) => [id, { ...actuales[id], cuota: false }]))
        }));
      }
      const yaPagaron = [...repetidas.values()].map((item) => `${item.nombre_completo} (${diaCorto(item.fecha)})`).join(', ');
      setAviso(`Guardamos la asistencia: ${respuesta.presentes} de ${respuesta.guardados} presentes.${yaPagaron ? ` No repetimos la cuota de quienes ya pagaron este mes: ${yaPagaron}.` : ''}`);
    } catch (fallo) {
      setErrorGuardado(fallo?.response?.data?.mensaje || 'No pudimos guardar la asistencia. Intentá de nuevo.');
    } finally {
      setGuardando(false);
    }
  };

  // Los chicos que coinciden con la búsqueda, agrupados por unidad (en el orden que manda el servidor).
  const grupos = useMemo(() => {
    const texto = sinTildes(busqueda.trim());
    const mapa = new Map();
    conquistadores.forEach((item) => {
      if (texto && !sinTildes(item.nombre_completo).includes(texto)) return;
      const clave = item.unidad ? item.unidad.id : 'sin-unidad';
      if (!mapa.has(clave)) mapa.set(clave, { clave, nombre: item.unidad ? 'Unidad ' + item.unidad.nombre : 'Sin unidad', items: [] });
      mapa.get(clave).items.push(item);
    });
    return [...mapa.values()];
  }, [conquistadores, busqueda]);

  return (
    <AppShell perfil={perfil}>
      <div className="as">
        <header className="as-head">
          <div className="as-head__top">
            <span className="as-head__eyebrow"><ClipboardList size={16} aria-hidden="true" />Asistencia</span>
            <Link className="as-link as-link--puntos" to="/puntos"><Trophy size={16} aria-hidden="true" />Ver puntos</Link>
          </div>
          <h1>Asistencia del sábado</h1>

          <div className="as-filters">
            <label className="as-date">
              <CalendarDays size={18} aria-hidden="true" />
              <span className="sr-only">Fecha</span>
              <input
                type="date"
                value={fecha}
                max={aTexto(new Date())}
                onChange={(event) => { const nueva = event.target.value; if (nueva) cambiarFiltro(() => setFecha(nueva)); }}
              />
            </label>
            <span className="as-date__text">{fechaLarga(fecha)}</span>
          </div>

          {conquistadores.length > 0 && (
            <label className="as-search">
              <Search size={18} aria-hidden="true" />
              <span className="sr-only">Buscar</span>
              <input
                type="search"
                placeholder="Buscar un conquistador"
                value={busqueda}
                onChange={(event) => setBusqueda(event.target.value)}
              />
            </label>
          )}
        </header>

        {cargando ? (
          <div className="as-state" role="status"><span className="as-spinner" aria-hidden="true" />Cargando planilla...</div>
        ) : error ? (
          <div className="as-state">
            <p role="alert">{error}</p>
            <button type="button" className="as-button" onClick={() => setIntento((actual) => actual + 1)}>
              <RefreshCw size={18} aria-hidden="true" />Intentar de nuevo
            </button>
          </div>
        ) : conquistadores.length === 0 ? (
          <div className="as-empty"><p>Todavía no hay conquistadores activos en el club.</p></div>
        ) : (
          <>
            <div className="as-summary">
              <span className={planilla.guardada ? 'as-status is-saved' : 'as-status'}>
                {planilla.guardada ? 'Ya cargada · podés corregirla' : 'Todavía no se tomó'}
              </span>
              <div className="as-totals">
                <span><strong>{totales.presentes}</strong>/{conquistadores.length} presentes</span>
                {MARCAS.map(({ campo, etiqueta }) => <span key={campo}><strong>{totales[campo]}</strong> {campo === 'cuota' ? `cuota de ${mesDe(fecha)}` : etiqueta.toLowerCase()}</span>)}
              </div>
              <button type="button" className="as-link" onClick={todosPresentes}>
                <UserCheck size={16} aria-hidden="true" />Marcar a todos presentes
              </button>
            </div>

            {aviso && <p className="as-aviso" role="status"><Check size={18} aria-hidden="true" />{aviso}</p>}

            {grupos.length === 0 && <p className="as-nadie">Nadie coincide con “{busqueda.trim()}”.</p>}
            {grupos.map((grupo) => (
            <section key={grupo.clave} className="as-group" aria-label={grupo.nombre}>
            <h2 className="as-group__title">
              {grupo.nombre}
              <small>{grupo.items.filter((item) => (marcas[item.id] || VACIO).presente).length}/{grupo.items.length} presentes</small>
            </h2>
            <ul className="as-list">
              {grupo.items.map((item) => {
                const marca = marcas[item.id] || VACIO;
                return (
                  <li key={item.id} className={marca.presente ? 'as-row is-in' : 'as-row'} style={{ '--clase': colorDeClase(item.clase) }}>
                    <div className="as-row__who">
                      <span className="as-avatar" aria-hidden="true"><FotoPerfil usuario={item} /></span>
                      <div>
                        <strong>{item.nombre_completo}</strong>
                        <span>
                          {item.clase ? 'Clase ' + item.clase.nombre : 'Sin clase'}
                        </span>
                      </div>
                    </div>
                    <div className="as-row__marks">
                      <button
                        type="button"
                        className={marca.presente ? 'as-toggle as-toggle--main is-on' : 'as-toggle as-toggle--main'}
                        aria-pressed={marca.presente}
                        onClick={() => cambiar(item.id, 'presente')}
                      >
                        {marca.presente ? <Check size={16} strokeWidth={3} aria-hidden="true" /> : null}
                        {marca.presente ? 'Presente' : 'Ausente'}
                      </button>
                      {MARCAS.map(({ campo, etiqueta, Icono }) => (campo === 'cuota' && item.cuota_pagada ? (
                        <span key={campo} className="as-toggle as-toggle--pagada">
                          <Check size={16} strokeWidth={3} aria-hidden="true" />
                          <span><span className="sr-only">Cuota de {mesDe(fecha)}: </span>Pagó {diaCorto(item.cuota_pagada)}</span>
                        </span>
                      ) : (
                        <button
                          key={campo}
                          type="button"
                          className={marca[campo] ? 'as-toggle is-on' : 'as-toggle'}
                          aria-pressed={marca[campo]}
                          aria-label={`${etiqueta} de ${item.nombre_completo}`}
                          onClick={() => cambiar(item.id, campo)}
                        >
                          <Icono size={16} aria-hidden="true" />
                          <span>{etiqueta}</span>
                        </button>
                      )))}
                    </div>
                  </li>
                );
              })}
            </ul>
            </section>
            ))}

            <div className="as-foot">
              {errorGuardado && <p className="as-error" role="alert">{errorGuardado}</p>}
              <div className="as-foot__row">
                <span>{cambios ? 'Hay cambios sin guardar' : planilla.guardada ? 'Todo guardado' : 'Marcá la asistencia y guardá'}</span>
                <button type="button" className="as-button" onClick={guardar} disabled={guardando || !cambios}>
                  {guardando ? 'Guardando...' : 'Guardar asistencia'}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}

/**
 * Asistencia: la dirección y el secretario toman la lista de todo el club;
 * los demás consejeros ven cómo viene su clase, sin cargar nada.
 */
export default function AsistenciaPage() {
  const [perfil, setPerfil] = useState(null);
  const [errorPerfil, setErrorPerfil] = useState(false);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    setErrorPerfil(false);
    obtenerPerfil().then(setPerfil).catch(() => setErrorPerfil(true));
  }, [intento]);

  if (!perfil) {
    return (
      <AppShell perfil={null}>
        <div className="as">
          {errorPerfil ? (
            <div className="as-state">
              <p role="alert">No pudimos cargar tu cuenta. Revisá la conexión e intentá de nuevo.</p>
              <button type="button" className="as-button" onClick={() => setIntento((actual) => actual + 1)}>
                <RefreshCw size={18} aria-hidden="true" />Intentar de nuevo
              </button>
            </div>
          ) : (
            <div className="as-state" role="status"><span className="as-spinner" aria-hidden="true" />Cargando...</div>
          )}
        </div>
      </AppShell>
    );
  }

  const tomaLista = perfil.rol === 'DIRECTOR' || perfil.es_secretario === true;
  return tomaLista ? <PlanillaAsistencia perfil={perfil} /> : <AsistenciaDeMiClase perfil={perfil} />;
}
