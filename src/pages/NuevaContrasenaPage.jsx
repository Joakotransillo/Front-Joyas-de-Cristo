import { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, Check, Eye, EyeOff, LockKeyhole, TriangleAlert } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import { restablecerContrasena } from '../services/authService';
import './RecuperarContrasena.css';

const TOKEN_VALIDO = /^[A-Za-z0-9_-]{43}$/;

const limpiarSesionGuardada = () => {
  try {
    window.localStorage.removeItem('token');
    window.localStorage.removeItem('usuario');
  } catch {
    // Si el navegador bloquea el almacenamiento, no hay sesión que limpiar.
  }
};

export default function NuevaContrasenaPage() {
  const location = useLocation();
  const navigate = useNavigate();
  // El enlace se lee una sola vez y después se saca de la barra de direcciones,
  // así no queda en el historial ni se comparte por error al copiar la dirección.
  const [token] = useState(() => new URLSearchParams(location.search).get('token') || '');
  const [password, setPassword] = useState('');
  const [repetida, setRepetida] = useState('');
  const [verPassword, setVerPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [enlaceVencido, setEnlaceVencido] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [listo, setListo] = useState(false);

  useEffect(() => {
    if (location.search) {
      navigate(location.pathname, { replace: true });
    }
  }, [location.pathname, location.search, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const errores = {};
    if (password.length < 8) {
      errores.password = 'Usá al menos 8 caracteres.';
    } else if (new TextEncoder().encode(password).length > 72) {
      errores.password = 'Es demasiado larga. Probá con una más corta.';
    }
    if (!errores.password && repetida !== password) {
      errores.repetida = 'Las dos contraseñas no coinciden.';
    }
    setFieldErrors(errores);
    if (Object.keys(errores).length > 0) return;

    setIsSubmitting(true);
    setSubmitError('');
    try {
      await restablecerContrasena({ token, password });
      // El servidor cerró todas las sesiones: la de este equipo tampoco sirve más.
      limpiarSesionGuardada();
      setListo(true);
    } catch (error) {
      const status = error?.response?.status;
      const mensaje = error?.response?.data?.mensaje || error?.response?.data?.message;
      if (status === 400 && /enlace/i.test(mensaje || '')) {
        setEnlaceVencido(true);
      } else if (status === 400 && mensaje) {
        setSubmitError(mensaje);
      } else if (!error?.response) {
        setSubmitError('No pudimos conectar con el servidor. Revisá tu conexión e intentá de nuevo.');
      } else {
        setSubmitError('No pudimos guardar la contraseña. Intentá nuevamente en unos minutos.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (listo) {
    return (
      <AuthLayout labelledBy="rp-title">
        <div className="rp-done" role="status">
          <span className="rp-done__icon"><Check size={30} strokeWidth={2.5} aria-hidden="true" /></span>
          <h1 id="rp-title">¡Listo!</h1>
          <p className="rp-done__copy">
            Ya tenés tu contraseña nueva. Por seguridad cerramos la sesión en todos los equipos donde estabas.
          </p>
          <Link className="lg-submit rp-done__link" to="/login">Ingresar</Link>
        </div>
      </AuthLayout>
    );
  }

  if (!TOKEN_VALIDO.test(token) || enlaceVencido) {
    return (
      <AuthLayout labelledBy="rp-title">
        <div className="rp-done" role="alert">
          <span className="rp-done__icon is-warning"><TriangleAlert size={30} aria-hidden="true" /></span>
          <h1 id="rp-title">{enlaceVencido ? 'El enlace ya no sirve' : 'Enlace incompleto'}</h1>
          <p className="rp-done__copy">
            {enlaceVencido
              ? 'Cada enlace dura 1 hora y se puede usar una sola vez. Pedí uno nuevo y usá el último que te llegue.'
              : 'Abrí el enlace tocándolo directo desde el correo. Si lo copiaste, puede que haya quedado cortado.'}
          </p>
          <Link className="lg-submit rp-done__link" to="/olvide-contrasena">Pedir un enlace nuevo</Link>
          <p className="rp-back">
            <Link to="/login"><ArrowLeft size={16} aria-hidden="true" />Volver al inicio</Link>
          </p>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout labelledBy="rp-title">
      <header className="lg-heading rp-heading">
        <h1 id="rp-title">Elegí tu contraseña nueva</h1>
        <p className="lg-heading__sub">Usá al menos 8 caracteres y que no sea fácil de adivinar.</p>
      </header>

      <form className="lg-form" onSubmit={handleSubmit} noValidate>
        <div className="lg-field">
          <label htmlFor="rp-password">Contraseña nueva</label>
          <div className={fieldErrors.password ? 'lg-input has-error' : 'lg-input'}>
            <LockKeyhole size={18} aria-hidden="true" />
            <input
              autoComplete="new-password"
              id="rp-password"
              name="password"
              type={verPassword ? 'text' : 'password'}
              placeholder="Al menos 8 caracteres"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setFieldErrors({});
                setSubmitError('');
              }}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={fieldErrors.password ? 'rp-password-error' : undefined}
              required
            />
            <button
              className="lg-input__toggle"
              type="button"
              onClick={() => setVerPassword((visible) => !visible)}
              aria-label={verPassword ? 'Ocultar contraseñas' : 'Mostrar contraseñas'}
              aria-pressed={verPassword}
            >
              {verPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {fieldErrors.password && <p className="lg-field__error" id="rp-password-error">{fieldErrors.password}</p>}
        </div>

        <div className="lg-field">
          <label htmlFor="rp-repetida">Repetila</label>
          <div className={fieldErrors.repetida ? 'lg-input has-error' : 'lg-input'}>
            <LockKeyhole size={18} aria-hidden="true" />
            <input
              autoComplete="new-password"
              id="rp-repetida"
              name="repetida"
              type={verPassword ? 'text' : 'password'}
              placeholder="La misma de arriba"
              value={repetida}
              onChange={(event) => {
                setRepetida(event.target.value);
                setFieldErrors({});
                setSubmitError('');
              }}
              aria-invalid={Boolean(fieldErrors.repetida)}
              aria-describedby={fieldErrors.repetida ? 'rp-repetida-error' : undefined}
              required
            />
          </div>
          {fieldErrors.repetida && <p className="lg-field__error" id="rp-repetida-error">{fieldErrors.repetida}</p>}
        </div>

        {submitError && (
          <div className="lg-alert" role="alert">
            <AlertCircle size={18} aria-hidden="true" />
            <p>{submitError}</p>
          </div>
        )}

        <button className="lg-submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <span className="lg-submit__spinner" aria-hidden="true" />
              Guardando...
            </>
          ) : 'Guardar contraseña'}
        </button>
      </form>
    </AuthLayout>
  );
}
