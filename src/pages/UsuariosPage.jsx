import { useEffect, useMemo, useState } from 'react';
import { BadgeCheck, Check, CircleUser, Pencil, RefreshCw, Search, Stethoscope, Trash2, UserCheck, UserCog, UserPlus, UserX, Wallet, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import AppShell from '../components/AppShell';
import FotoPerfil from '../components/FotoPerfil';
import NuevoUsuario from '../components/NuevoUsuario';
import RestablecerContrasena from '../components/RestablecerContrasena';
import { obtenerPerfil } from '../services/authService';
import { editarUsuario, eliminarUsuario, obtenerCatalogo, obtenerUsuarios, restablecerContrasena } from '../services/directorService';
import { colorDeClase } from '../styles/temaClase';
import './UsuariosPage.css';

const ROLES = [
  { valor: 'CONQUISTADOR', nombre: 'Conquistador', plural: 'Conquistadores' },
  { valor: 'CONSEJERO', nombre: 'Consejero', plural: 'Consejeros' },
  { valor: 'DIRECTOR', nombre: 'Dirección', plural: 'Dirección' }
];
const nombreRol = (valor) => ROLES.find((rol) => rol.valor === valor)?.nombre || valor;

// Permisos que la dirección le da a un consejero. Cada uno lo tiene un solo consejero a la vez,
// y secretario y tesorero son personas distintas.
const PERMISOS = [
  {
    campo: 'es_secretario',
    nombre: 'secretario',
    Icono: BadgeCheck,
    titulo: 'Es el secretario del club',
    ayuda: 'Suma a su menú Planillas médicas, Solicitudes, Usuarios (solo ver) y el Resumen del club.'
  },
  {
    campo: 'es_tesorero',
    nombre: 'tesorero',
    Icono: Wallet,
    titulo: 'Es el tesorero del club',
    ayuda: 'Suma Tesorería a su menú y es el único que carga ingresos y gastos. La dirección los ve.'
  }
];
const primerNombreDe = (usuario) => usuario.nombre_completo.trim().split(/\s+/)[0];
const permisosDe = (usuario) => Object.fromEntries(PERMISOS.map(({ campo }) => [campo, usuario[campo] === true]));

const normalizar = (texto = '') => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function Fila({ usuario, catalogo, puedeEditar, puedeVerPlanillas, titulares, esUnoMismo, onActualizado }) {
  const [modo, setModo] = useState('ver');
  const [rol, setRol] = useState(usuario.rol);
  const [unidadId, setUnidadId] = useState(usuario.unidad ? String(usuario.unidad.id) : '');
  const [claseId, setClaseId] = useState(usuario.clase ? String(usuario.clase.id) : '');
  const [permisos, setPermisos] = useState(() => permisosDe(usuario));
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const inactivo = usuario.estado !== 'ACTIVO';
  const primerNombre = primerNombreDe(usuario);

  const abrirEdicion = () => {
    setRol(usuario.rol);
    setUnidadId(usuario.unidad ? String(usuario.unidad.id) : '');
    setClaseId(usuario.clase ? String(usuario.clase.id) : '');
    setPermisos(permisosDe(usuario));
    setError('');
    setModo('editar');
  };

  const enviar = async (cambios, mensaje) => {
    setGuardando(true);
    setError('');
    try {
      const actualizado = await editarUsuario(usuario.id, cambios);
      onActualizado(actualizado, mensaje);
      setModo('ver');
    } catch (fallo) {
      setError(fallo?.response?.data?.mensaje || 'No pudimos guardar el cambio. Intentá de nuevo.');
    } finally {
      setGuardando(false);
    }
  };

  const guardar = (event) => {
    event.preventDefault();
    const cambios = {};
    if (rol !== usuario.rol) cambios.rol = rol;
    if (unidadId !== (usuario.unidad ? String(usuario.unidad.id) : '')) cambios.unidad_id = unidadId ? Number(unidadId) : null;
    if (claseId !== (usuario.clase ? String(usuario.clase.id) : '')) cambios.clase_id = claseId ? Number(claseId) : null;
    // Los permisos son solo para consejeros; si deja de serlo, el servidor se los saca.
    const frases = [];
    PERMISOS.forEach(({ campo, nombre }) => {
      const queda = rol === 'CONSEJERO' && permisos[campo];
      if (queda === (usuario[campo] === true)) return;
      cambios[campo] = queda;
      const anterior = titulares[campo];
      if (queda) {
        frases.push(`${primerNombre} ahora es el ${nombre}.`
          + (anterior && anterior.id !== usuario.id ? ` ${primerNombreDe(anterior)} dejó de serlo.` : ''));
      } else if (rol === 'CONSEJERO') {
        frases.push(`${primerNombre} ya no es el ${nombre}.`);
      }
    });
    if (Object.keys(cambios).length === 0) {
      setModo('ver');
      return;
    }
    enviar(cambios, frases.length ? frases.join(' ') : `Guardamos los cambios de ${primerNombre}.`);
  };

  return (
    <li className={inactivo ? 'us-row is-off' : 'us-row'}>
      <div className="us-row__main">
        <span className="us-avatar" style={{ '--clase': usuario.rol === 'CONQUISTADOR' && usuario.clase ? colorDeClase(usuario.clase) : 'var(--jc-pino)' }} aria-hidden="true">
          <FotoPerfil usuario={usuario} />
        </span>
        <div className="us-row__who">
          <strong>{usuario.nombre_completo}{esUnoMismo && <small> (vos)</small>}</strong>
          <span>{usuario.email}</span>
        </div>
        <div className="us-row__tags">
          <span className={'us-tag us-tag--' + usuario.rol.toLowerCase()}>{nombreRol(usuario.rol)}</span>
          {PERMISOS.filter(({ campo }) => usuario[campo]).map(({ campo, nombre, Icono }) => (
            <span key={campo} className={'us-tag us-tag--' + nombre}>
              <Icono size={13} aria-hidden="true" />{nombre[0].toUpperCase() + nombre.slice(1)}
            </span>
          ))}
          {usuario.unidad && <span className="us-tag">{usuario.unidad.nombre}</span>}
          {(usuario.rol === 'CONQUISTADOR' || usuario.rol === 'CONSEJERO') && usuario.clase && (
            <span className="us-tag">
              <i style={{ background: colorDeClase(usuario.clase) }} aria-hidden="true" />
              {usuario.rol === 'CONSEJERO' ? 'Guía ' + usuario.clase.nombre : usuario.clase.nombre}
            </span>
          )}
          {inactivo && <span className="us-tag us-tag--off">Dado de baja</span>}
        </div>
        {(puedeEditar || puedeVerPlanillas) && modo === 'ver' && (
          <span className="us-row__botones">
            {usuario.rol === 'CONQUISTADOR' && puedeVerPlanillas && (
              <Link className="us-icon" to={'/planillas-medicas/' + usuario.id} aria-label={'Planilla médica de ' + usuario.nombre_completo} title="Planilla médica">
                <Stethoscope size={17} aria-hidden="true" />
              </Link>
            )}
            {puedeEditar && (
              <Link className="us-icon" to={'/perfil/' + usuario.id} aria-label={'Perfil de ' + usuario.nombre_completo} title="Perfil">
                <CircleUser size={17} aria-hidden="true" />
              </Link>
            )}
            {puedeEditar && (
              <button type="button" className="us-icon" onClick={abrirEdicion} aria-label={'Editar a ' + usuario.nombre_completo}>
                <Pencil size={17} aria-hidden="true" />
              </button>
            )}
          </span>
        )}
      </div>

      {modo === 'editar' && (
        <form className="us-edit" onSubmit={guardar}>
          <div className="us-field">
            <label htmlFor={'us-rol-' + usuario.id}>Rol</label>
            <select id={'us-rol-' + usuario.id} value={rol} onChange={(event) => setRol(event.target.value)} disabled={esUnoMismo}>
              {ROLES.map((opcion) => <option key={opcion.valor} value={opcion.valor}>{opcion.nombre}</option>)}
            </select>
          </div>
          <div className="us-field">
            <label htmlFor={'us-unidad-' + usuario.id}>Unidad</label>
            <select id={'us-unidad-' + usuario.id} value={unidadId} onChange={(event) => setUnidadId(event.target.value)}>
              <option value="">Sin unidad</option>
              {catalogo.unidades.map((unidad) => <option key={unidad.id} value={unidad.id}>{unidad.nombre}</option>)}
            </select>
          </div>
          {(rol === 'CONQUISTADOR' || rol === 'CONSEJERO') && (
            <div className="us-field">
              <label htmlFor={'us-clase-' + usuario.id}>{rol === 'CONSEJERO' ? 'Clase que guía' : 'Clase'}</label>
              <select id={'us-clase-' + usuario.id} value={claseId} onChange={(event) => setClaseId(event.target.value)}>
                <option value="">Sin clase</option>
                {catalogo.clases.map((clase) => <option key={clase.id} value={clase.id}>{clase.nombre}</option>)}
              </select>
            </div>
          )}
          {rol === 'CONSEJERO' && !inactivo && PERMISOS.map(({ campo, titulo, ayuda }) => {
            const anterior = titulares[campo];
            // Si ya tiene el otro permiso, este queda bloqueado: tienen que ser personas distintas.
            const otro = PERMISOS.find((permiso) => permiso.campo !== campo && permisos[permiso.campo]);
            return (
              <label key={campo} className={otro ? 'us-permiso is-off' : 'us-permiso'}>
                <input
                  type="checkbox"
                  checked={permisos[campo]}
                  onChange={(event) => setPermisos((actuales) => ({ ...actuales, [campo]: event.target.checked }))}
                  disabled={guardando || Boolean(otro)}
                />
                <span>
                  <strong>{titulo}</strong>
                  <small>
                    {otro
                      ? `Ya es el ${otro.nombre}: el secretario y el tesorero tienen que ser personas distintas.`
                      : <>
                          {ayuda}
                          {anterior && anterior.id !== usuario.id
                            ? ` Lo tiene uno solo: si se lo das, ${anterior.nombre_completo} deja de serlo.`
                            : ' Lo tiene un solo consejero a la vez.'}
                        </>}
                  </small>
                </span>
              </label>
            );
          })}
          {esUnoMismo && <p className="us-note">No podés cambiar tu propio rol ni darte de baja.</p>}
          {!esUnoMismo && (
            <div className="us-edit__clave">
              <RestablecerContrasena nombre={primerNombre} restablecer={() => restablecerContrasena(usuario.id)} />
            </div>
          )}
          {error && <p className="us-error" role="alert">{error}</p>}
          <div className="us-actions">
            {!esUnoMismo && (
              inactivo ? (
                <button type="button" className="us-btn us-btn--ghost" disabled={guardando}
                  onClick={() => enviar({ estado: 'ACTIVO' }, `${primerNombre} vuelve a estar activo.`)}>
                  <UserCheck size={17} aria-hidden="true" />Reactivar
                </button>
              ) : (
                <button type="button" className="us-btn us-btn--ghost us-btn--danger" disabled={guardando} onClick={() => setModo('baja')}>
                  <UserX size={17} aria-hidden="true" />Dar de baja
                </button>
              )
            )}
            <span className="us-actions__spacer" />
            <button type="button" className="us-btn us-btn--ghost" onClick={() => setModo('ver')} disabled={guardando}>Cancelar</button>
            <button type="submit" className="us-btn" disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar'}</button>
          </div>
        </form>
      )}

      {modo === 'baja' && (
        <div className="us-edit">
          <p className="us-warn">
            ¿Dar de baja a {primerNombre}? No va a poder entrar a la app. Sus datos y su avance se conservan, y lo podés reactivar cuando quieras.
          </p>
          {error && <p className="us-error" role="alert">{error}</p>}
          <div className="us-actions">
            <span className="us-actions__spacer" />
            <button type="button" className="us-btn us-btn--ghost" onClick={() => setModo('editar')} disabled={guardando}>Volver</button>
            <button type="button" className="us-btn us-btn--danger-fill" disabled={guardando}
              onClick={() => enviar({ estado: 'INACTIVO' }, `${primerNombre} quedó dado de baja. Lo encontrás en "Dados de baja".`)}>
              {guardando ? 'Dando de baja...' : 'Sí, dar de baja'}
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

/**
 * Un integrante dado de baja: se puede reactivar o eliminar para siempre (solo la dirección).
 */
function FilaBaja({ usuario, puedeEditar, onReactivado, onEliminado }) {
  const [confirmar, setConfirmar] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');
  const primerNombre = usuario.nombre_completo.trim().split(/\s+/)[0];

  const reactivar = async () => {
    setOcupado(true);
    setError('');
    try {
      const actualizado = await editarUsuario(usuario.id, { estado: 'ACTIVO' });
      onReactivado(actualizado, `${primerNombre} vuelve a estar activo.`);
    } catch (fallo) {
      setError(fallo?.response?.data?.mensaje || 'No pudimos reactivarlo. Intentá de nuevo.');
      setOcupado(false);
    }
  };

  const eliminar = async () => {
    setOcupado(true);
    setError('');
    try {
      await eliminarUsuario(usuario.id);
      onEliminado(usuario.id, `Eliminamos a ${usuario.nombre_completo}. Si vuelve al club, puede pedir una cuenta nueva.`);
    } catch (fallo) {
      setError(fallo?.response?.data?.mensaje || 'No pudimos eliminarlo. Intentá de nuevo.');
      setOcupado(false);
    }
  };

  return (
    <li className="us-row is-off">
      <div className="us-row__main">
        <span className="us-avatar" style={{ '--clase': 'var(--jc-gris)' }} aria-hidden="true">
          <FotoPerfil usuario={usuario} />
        </span>
        <div className="us-row__who">
          <strong>{usuario.nombre_completo}</strong>
          <span>{usuario.email}</span>
        </div>
        <div className="us-row__tags">
          <span className={'us-tag us-tag--' + usuario.rol.toLowerCase()}>{nombreRol(usuario.rol)}</span>
          {usuario.clase && usuario.rol === 'CONQUISTADOR' && <span className="us-tag">{usuario.clase.nombre}</span>}
        </div>
        {puedeEditar && !confirmar && (
          <span className="us-row__botones">
            <button type="button" className="us-btn us-btn--ghost us-btn--chico" onClick={reactivar} disabled={ocupado}>
              <UserCheck size={16} aria-hidden="true" />Reactivar
            </button>
            <button type="button" className="us-btn us-btn--ghost us-btn--danger us-btn--chico" onClick={() => setConfirmar(true)} disabled={ocupado}>
              <Trash2 size={16} aria-hidden="true" />Eliminar
            </button>
          </span>
        )}
      </div>
      {error && !confirmar && <p className="us-error us-row__error" role="alert">{error}</p>}
      {confirmar && (
        <div className="us-edit">
          <p className="us-warn">
            <b>¿Eliminar a {usuario.nombre_completo} para siempre?</b> Se borran su cuenta, su foto, su planilla médica,
            el cuadernillo firmado, sus especialidades y su asistencia. <b>No se puede deshacer.</b> Si vuelve al club,
            va a tener que pedir una cuenta nueva.
          </p>
          {error && <p className="us-error" role="alert">{error}</p>}
          <div className="us-actions">
            <span className="us-actions__spacer" />
            <button type="button" className="us-btn us-btn--ghost" onClick={() => { setConfirmar(false); setError(''); }} disabled={ocupado}>Cancelar</button>
            <button type="button" className="us-btn us-btn--danger-fill" onClick={eliminar} disabled={ocupado}>
              {ocupado ? 'Eliminando...' : 'Sí, eliminar para siempre'}
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

/**
 * Gestión de usuarios: todo el club, con filtros. La dirección puede cambiar rol, unidad
 * y clase, dar de baja o reactivar y nombrar al secretario; el secretario solo consulta.
 */
export default function UsuariosPage() {
  const [perfil, setPerfil] = useState(null);
  const [usuarios, setUsuarios] = useState([]);
  const [catalogo, setCatalogo] = useState({ clases: [], unidades: [] });
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);
  const [busqueda, setBusqueda] = useState('');
  const [filtroRol, setFiltroRol] = useState('TODOS');
  // Los dados de baja van aparte, en su propia sección.
  const [verBajas, setVerBajas] = useState(false);
  const [aviso, setAviso] = useState('');
  const [creando, setCreando] = useState(false);

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError('');
    Promise.all([obtenerUsuarios(), obtenerCatalogo(), obtenerPerfil().catch(() => null)])
      .then(([lista, datosCatalogo, usuario]) => {
        if (!activo) return;
        setUsuarios(lista);
        setCatalogo(datosCatalogo);
        setPerfil(usuario);
      })
      .catch((fallo) => {
        if (activo) setError(fallo?.response?.data?.mensaje || 'No pudimos cargar los usuarios. Revisá la conexión e intentá de nuevo.');
      })
      .finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, [intento]);

  const inactivos = usuarios.filter((usuario) => usuario.estado !== 'ACTIVO').length;
  const visibles = useMemo(() => {
    const texto = normalizar(busqueda.trim());
    return usuarios.filter((usuario) => {
      if ((usuario.estado !== 'ACTIVO') !== verBajas) return false;
      if (!verBajas && filtroRol !== 'TODOS' && usuario.rol !== filtroRol) return false;
      return !texto || normalizar(usuario.nombre_completo).includes(texto) || normalizar(usuario.email).includes(texto);
    });
  }, [usuarios, busqueda, filtroRol, verBajas]);

  const cuenta = (valor) => usuarios.filter((usuario) => usuario.rol === valor && usuario.estado === 'ACTIVO').length;

  const actualizado = (usuario, mensaje) => {
    // Cada permiso lo tiene uno solo: si este pasó a tenerlo, el anterior lo pierde (igual que en el servidor).
    setUsuarios((actuales) => actuales.map((item) => {
      if (item.id === usuario.id) return usuario;
      const sinPermiso = PERMISOS.filter(({ campo }) => usuario[campo] && item[campo]);
      return sinPermiso.length
        ? { ...item, ...Object.fromEntries(sinPermiso.map(({ campo }) => [campo, false])) }
        : item;
    }));
    setAviso(mensaje);
  };

  const eliminado = (id, mensaje) => {
    setUsuarios((actuales) => actuales.filter((item) => item.id !== id));
    setAviso(mensaje);
  };

  const cambiarSeccion = (bajas) => {
    setVerBajas(bajas);
    setAviso('');
  };

  const puedeEditar = perfil?.rol === 'DIRECTOR';
  // El secretario ve la lista (sin editar) y maneja las planillas médicas, como la dirección.
  const puedeVerPlanillas = puedeEditar || perfil?.es_secretario === true;
  const titulares = useMemo(() => Object.fromEntries(PERMISOS.map(({ campo }) => [
    campo,
    usuarios.find((usuario) => usuario[campo] && usuario.estado === 'ACTIVO') || null
  ])), [usuarios]);

  return (
    <AppShell perfil={perfil}>
      <div className="us">
        <header className="us-head">
          <span className="us-head__eyebrow"><UserCog size={16} aria-hidden="true" />Dirección</span>
          <h1>Usuarios del club</h1>
          {puedeVerPlanillas && (
            <Link className="us-head__link" to="/planillas-medicas"><Stethoscope size={16} aria-hidden="true" />Planillas médicas</Link>
          )}
          {!cargando && !error && (
            <p>{usuarios.length - inactivos} activos{inactivos ? ` · ${inactivos} dados de baja` : ''}{!puedeEditar ? ' · solo la dirección puede editar' : ''}</p>
          )}
        </header>

        {cargando ? (
          <div className="us-state" role="status"><span className="us-spinner" aria-hidden="true" />Cargando usuarios...</div>
        ) : error ? (
          <div className="us-state">
            <p role="alert">{error}</p>
            <button type="button" className="us-btn" onClick={() => setIntento((actual) => actual + 1)}>
              <RefreshCw size={18} aria-hidden="true" />Intentar de nuevo
            </button>
          </div>
        ) : (
          <>
            <div className="us-tools">
              <label className="us-search">
                <Search size={18} aria-hidden="true" />
                <span className="sr-only">Buscar por nombre o correo</span>
                <input type="search" placeholder="Buscar por nombre o correo" value={busqueda} onChange={(event) => setBusqueda(event.target.value)} />
                {busqueda && (
                  <button type="button" onClick={() => setBusqueda('')} aria-label="Borrar búsqueda"><X size={16} aria-hidden="true" /></button>
                )}
              </label>
              {puedeEditar && !creando && (
                <button type="button" className="us-btn" onClick={() => { setAviso(''); setCreando(true); }}>
                  <UserPlus size={18} aria-hidden="true" />Nuevo usuario
                </button>
              )}
            </div>

            {creando && (
              <NuevoUsuario
                catalogo={catalogo}
                onCreado={(usuario) => {
                  setUsuarios((actuales) => [...actuales, usuario]);
                  setVerBajas(false);
                }}
                onCerrar={() => setCreando(false)}
              />
            )}

            <div className="us-secciones" role="group" aria-label="Qué integrantes mostrar">
              <button type="button" className={!verBajas ? 'is-on' : ''} aria-pressed={!verBajas} onClick={() => cambiarSeccion(false)}>
                Activos <small>{usuarios.length - inactivos}</small>
              </button>
              <button type="button" className={verBajas ? 'is-on' : ''} aria-pressed={verBajas} onClick={() => cambiarSeccion(true)}>
                <UserX size={16} aria-hidden="true" />Dados de baja <small>{inactivos}</small>
              </button>
            </div>

            {verBajas ? (
              <p className="us-nota-bajas">
                No pueden entrar a la app. {puedeEditar
                  ? 'Podés reactivarlos, o eliminarlos para siempre si no vuelven: así su correo queda libre para pedir una cuenta nueva.'
                  : 'Solo la dirección puede reactivarlos o eliminarlos.'}
              </p>
            ) : (
            <div className="us-roles" role="group" aria-label="Filtrar por rol">
              <button type="button" className={filtroRol === 'TODOS' ? 'is-on' : ''} aria-pressed={filtroRol === 'TODOS'} onClick={() => setFiltroRol('TODOS')}>Todos</button>
              {ROLES.map((rol) => (
                <button key={rol.valor} type="button" className={filtroRol === rol.valor ? 'is-on' : ''} aria-pressed={filtroRol === rol.valor} onClick={() => setFiltroRol(rol.valor)}>
                  {rol.plural} <small>{cuenta(rol.valor)}</small>
                </button>
              ))}
            </div>
            )}

            {aviso && (
              <p className="us-aviso" role="status">
                <Check size={18} aria-hidden="true" />{aviso}
                <button type="button" onClick={() => setAviso('')} aria-label="Cerrar aviso">×</button>
              </p>
            )}

            {visibles.length === 0 ? (
              <div className="us-state">
                <p>{verBajas && !busqueda ? 'No hay nadie dado de baja.' : 'No hay usuarios que coincidan con la búsqueda.'}</p>
              </div>
            ) : verBajas ? (
              <ul className="us-list">
                {visibles.map((usuario) => (
                  <FilaBaja
                    key={usuario.id}
                    usuario={usuario}
                    puedeEditar={puedeEditar}
                    onReactivado={actualizado}
                    onEliminado={eliminado}
                  />
                ))}
              </ul>
            ) : (
              <ul className="us-list">
                {visibles.map((usuario) => (
                  <Fila
                    key={usuario.id}
                    usuario={usuario}
                    catalogo={catalogo}
                    puedeEditar={puedeEditar}
                    puedeVerPlanillas={puedeVerPlanillas}
                    titulares={titulares}
                    esUnoMismo={usuario.id === perfil?.id}
                    onActualizado={actualizado}
                  />
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
