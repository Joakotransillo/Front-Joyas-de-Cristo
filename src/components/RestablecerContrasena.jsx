import { useState } from 'react';
import { Check, Copy, KeyRound } from 'lucide-react';
import './RestablecerContrasena.css';

/**
 * Restablece la contraseña de alguien que se la olvidó: pide confirmación, genera una temporal
 * y la muestra una sola vez para copiarla. `restablecer` es la llamada a la API (devuelve
 * { contrasena_temporal }). Al tocar "Listo" la contraseña se olvida de la pantalla.
 */
export default function RestablecerContrasena({ nombre, restablecer }) {
  const [paso, setPaso] = useState('inicio');
  const [temporal, setTemporal] = useState('');
  const [error, setError] = useState('');
  const [copiado, setCopiado] = useState(false);

  const confirmar = async () => {
    setPaso('enviando');
    setError('');
    try {
      const datos = await restablecer();
      setTemporal(datos.contrasena_temporal);
      setPaso('lista');
    } catch (fallo) {
      setError(fallo?.response?.data?.mensaje || 'No pudimos restablecer la contraseña. Intentá de nuevo.');
      setPaso('confirmar');
    }
  };

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(temporal);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2000);
    } catch {
      setCopiado(false);
    }
  };

  const terminar = () => {
    setTemporal('');
    setCopiado(false);
    setPaso('inicio');
  };

  if (paso === 'lista') {
    return (
      <div className="rc rc--lista" role="status">
        <span className="rc__titulo"><KeyRound size={16} aria-hidden="true" />Contraseña nueva de {nombre}</span>
        <div className="rc__fila">
          <code>{temporal}</code>
          <button type="button" className="rc-btn rc-btn--ghost" onClick={copiar}>
            {copiado ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
            {copiado ? 'Copiada' : 'Copiar'}
          </button>
        </div>
        <p>Pasásela en persona o por un medio privado. <b>Solo se muestra esta vez.</b> Después la puede cambiar en Ajustes.</p>
        <button type="button" className="rc-btn rc__listo" onClick={terminar}>Listo, ya se la pasé</button>
      </div>
    );
  }

  if (paso === 'confirmar' || paso === 'enviando') {
    return (
      <div className="rc rc--confirmar">
        <p>
          Se genera una contraseña nueva para {nombre} y se cierra su sesión en todos los dispositivos.
          La anterior deja de funcionar.
        </p>
        {error && <p className="rc__error" role="alert">{error}</p>}
        <div className="rc__acciones">
          <button type="button" className="rc-btn rc-btn--ghost" onClick={() => { setError(''); setPaso('inicio'); }} disabled={paso === 'enviando'}>
            Cancelar
          </button>
          <button type="button" className="rc-btn" onClick={confirmar} disabled={paso === 'enviando'}>
            {paso === 'enviando' ? 'Generando...' : 'Sí, restablecer'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <button type="button" className="rc-btn rc-btn--ghost rc__abrir" onClick={() => setPaso('confirmar')}>
      <KeyRound size={17} aria-hidden="true" />Restablecer contraseña
    </button>
  );
}
