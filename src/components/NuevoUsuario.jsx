import { useId, useState } from 'react';
import { Check, Copy, KeyRound, UserPlus } from 'lucide-react';
import { crearUsuario } from '../services/directorService';
import './RestablecerContrasena.css';
import './NuevoUsuario.css';

const ROLES = [
  { valor: 'CONSEJERO', nombre: 'Consejero' },
  { valor: 'CONQUISTADOR', nombre: 'Conquistador' },
  { valor: 'DIRECTOR', nombre: 'Dirección' }
];

const VACIO = { nombre: '', email: '', rol: 'CONSEJERO', nacimiento: '', unidad: '', clase: '' };

/**
 * Alta directa de un integrante por la dirección (sirve sobre todo para consejeros, que no pueden
 * pedir cuenta). Al crearla muestra la contraseña temporal una sola vez, para copiarla y pasársela.
 */
export default function NuevoUsuario({ catalogo, onCreado, onCerrar }) {
  const ids = useId();
  const [datos, setDatos] = useState(VACIO);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [creado, setCreado] = useState(null);
  const [copiado, setCopiado] = useState(false);

  const cambiar = (campo) => (event) => setDatos((actual) => ({ ...actual, [campo]: event.target.value }));

  const enviar = async (event) => {
    event.preventDefault();
    if (datos.rol === 'CONQUISTADOR' && !datos.clase) {
      setError('Elegí la clase del conquistador.');
      return;
    }
    setGuardando(true);
    setError('');
    try {
      const respuesta = await crearUsuario({
        nombre_completo: datos.nombre,
        email: datos.email,
        rol: datos.rol,
        fecha_nacimiento: datos.nacimiento || null,
        unidad_id: datos.unidad ? Number(datos.unidad) : null,
        clase_id: datos.rol !== 'DIRECTOR' && datos.clase ? Number(datos.clase) : null
      });
      setCreado(respuesta);
      onCreado(respuesta.usuario);
    } catch (fallo) {
      setError(fallo?.response?.data?.mensaje || 'No pudimos crear la cuenta. Intentá de nuevo.');
    } finally {
      setGuardando(false);
    }
  };

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(creado.contrasena_temporal);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2000);
    } catch {
      setCopiado(false);
    }
  };

  if (creado) {
    const primerNombre = creado.usuario.nombre_completo.split(' ')[0];
    return (
      <section className="nu rc rc--lista" role="status" aria-label="Cuenta creada">
        <span className="rc__titulo"><KeyRound size={16} aria-hidden="true" />Cuenta de {creado.usuario.nombre_completo} creada</span>
        <p>Entra con <b>{creado.usuario.email}</b> y esta contraseña temporal:</p>
        <div className="rc__fila">
          <code>{creado.contrasena_temporal}</code>
          <button type="button" className="rc-btn rc-btn--ghost" onClick={copiar}>
            {copiado ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
            {copiado ? 'Copiada' : 'Copiar'}
          </button>
        </div>
        <p>
          Pasásela a {primerNombre} en persona o por un medio privado. <b>Solo se muestra esta vez.</b> Después la
          cambia en Configuración.
        </p>
        <button type="button" className="rc-btn rc__listo" onClick={onCerrar}>Listo, ya se la pasé</button>
      </section>
    );
  }

  const esConquistador = datos.rol === 'CONQUISTADOR';
  return (
    <form className="nu nu--form" onSubmit={enviar} aria-labelledby={ids + 'titulo'}>
      <h2 id={ids + 'titulo'} className="nu__titulo"><UserPlus size={18} aria-hidden="true" />Nuevo usuario</h2>
      <p className="nu__ayuda">
        Para dar de alta a consejeros o a la dirección. Los chicos también pueden pedir su cuenta desde el inicio de sesión.
      </p>
      <div className="nu__grilla">
        <div className="us-field">
          <label htmlFor={ids + 'nombre'}>Nombre y apellido</label>
          <input id={ids + 'nombre'} value={datos.nombre} onChange={cambiar('nombre')} maxLength={150} required autoComplete="off" />
        </div>
        <div className="us-field">
          <label htmlFor={ids + 'email'}>Correo</label>
          <input id={ids + 'email'} type="email" value={datos.email} onChange={cambiar('email')} maxLength={150} required autoComplete="off" />
        </div>
        <div className="us-field">
          <label htmlFor={ids + 'rol'}>Rol</label>
          <select id={ids + 'rol'} value={datos.rol} onChange={cambiar('rol')}>
            {ROLES.map((rol) => <option key={rol.valor} value={rol.valor}>{rol.nombre}</option>)}
          </select>
        </div>
        <div className="us-field">
          <label htmlFor={ids + 'nacimiento'}>Fecha de nacimiento <small>(opcional)</small></label>
          <input id={ids + 'nacimiento'} type="date" value={datos.nacimiento} onChange={cambiar('nacimiento')} max={new Date().toISOString().slice(0, 10)} />
        </div>
        <div className="us-field">
          <label htmlFor={ids + 'unidad'}>Unidad <small>(opcional)</small></label>
          <select id={ids + 'unidad'} value={datos.unidad} onChange={cambiar('unidad')}>
            <option value="">Sin unidad</option>
            {catalogo.unidades.map((unidad) => <option key={unidad.id} value={unidad.id}>{unidad.nombre}</option>)}
          </select>
        </div>
        {datos.rol !== 'DIRECTOR' && (
          <div className="us-field">
            <label htmlFor={ids + 'clase'}>
              {esConquistador ? 'Clase' : <>Clase que guía <small>(opcional)</small></>}
            </label>
            <select id={ids + 'clase'} value={datos.clase} onChange={cambiar('clase')} required={esConquistador}>
              <option value="">{esConquistador ? 'Elegí la clase' : 'Sin clase'}</option>
              {catalogo.clases.map((clase) => <option key={clase.id} value={clase.id}>{clase.nombre}</option>)}
            </select>
          </div>
        )}
      </div>
      {error && <p className="us-error" role="alert">{error}</p>}
      <div className="us-actions">
        <span className="us-actions__spacer" />
        <button type="button" className="us-btn us-btn--ghost" onClick={onCerrar} disabled={guardando}>Cancelar</button>
        <button type="submit" className="us-btn" disabled={guardando}>{guardando ? 'Creando...' : 'Crear cuenta'}</button>
      </div>
    </form>
  );
}
