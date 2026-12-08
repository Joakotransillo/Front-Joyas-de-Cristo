import { useState } from 'react';
import { AlertCircle, ArrowLeft, Mail, MailCheck } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import { pedirEnlaceDeContrasena } from '../services/authService';
import './RecuperarContrasena.css';

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function OlvideContrasenaPage() {
  const location = useLocation();
  const [email, setEmail] = useState(() => location.state?.email || '');
  const [fieldError, setFieldError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [enviadoA, setEnviadoA] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    const correo = email.trim().toLowerCase();

    if (!correo) {
      setFieldError('Escribí el correo con el que entrás a la app.');
      return;
    }
    if (!CORREO_VALIDO.test(correo) || correo.length > 150) {
      setFieldError('Revisá el correo, parece que le falta algo.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');
    try {
      await pedirEnlaceDeContrasena(correo);
      setEnviadoA(correo);
    } catch (error) {
      const status = error?.response?.status;
      if (status === 429) {
        setSubmitError('Pediste varios enlaces seguidos. Esperá unos minutos y probá de nuevo.');
      } else if (status === 400) {
        setFieldError('Revisá el correo, parece que le falta algo.');
      } else if (!error?.response) {
        setSubmitError('No pudimos conectar con el servidor. Revisá tu conexión e intentá de nuevo.');
      } else {
        setSubmitError('No pudimos mandar el enlace. Intentá nuevamente en unos minutos.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (enviadoA) {
    return (
      <AuthLayout labelledBy="rp-title">
        <div className="rp-done" role="status">
          <span className="rp-done__icon"><MailCheck size={30} aria-hidden="true" /></span>
          <h1 id="rp-title">Revisá tu correo</h1>
          <p className="rp-done__copy">
            Si <strong>{enviadoA}</strong> tiene una cuenta en el club, te mandamos un enlace para elegir una contraseña nueva.
            El enlace sirve por 1 hora.
          </p>
          <p className="lg-help">
            ¿No te llegó? Esperá unos minutos y mirá en la carpeta de spam o correo no deseado.
            Si igual no aparece, pedile al director que te genere una contraseña nueva.
          </p>
          <button
            type="button"
            className="lg-link"
            onClick={() => setEnviadoA('')}
          >
            Probar con otro correo
          </button>
          <Link className="lg-submit rp-done__link" to="/login">Volver al inicio</Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout labelledBy="rp-title">
      <header className="lg-heading rp-heading">
        <h1 id="rp-title">¿Olvidaste tu contraseña?</h1>
        <p className="lg-heading__sub">
          Escribí tu correo y te mandamos un enlace para elegir una nueva.
        </p>
      </header>

      <form className="lg-form" onSubmit={handleSubmit} noValidate>
        <div className="lg-field">
          <label htmlFor="rp-email">Correo</label>
          <div className={fieldError ? 'lg-input has-error' : 'lg-input'}>
            <Mail size={18} aria-hidden="true" />
            <input
              autoComplete="email"
              autoCapitalize="none"
              spellCheck="false"
              id="rp-email"
              name="email"
              type="email"
              inputMode="email"
              maxLength={150}
              placeholder="tu.correo@gmail.com"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setFieldError('');
                setSubmitError('');
              }}
              aria-invalid={Boolean(fieldError)}
              aria-describedby={fieldError ? 'rp-email-error' : undefined}
              required
            />
          </div>
          {fieldError && <p className="lg-field__error" id="rp-email-error">{fieldError}</p>}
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
              Enviando...
            </>
          ) : 'Mandarme el enlace'}
        </button>
      </form>

      <p className="rp-back">
        <Link to="/login"><ArrowLeft size={16} aria-hidden="true" />Volver al inicio</Link>
      </p>
    </AuthLayout>
  );
}
