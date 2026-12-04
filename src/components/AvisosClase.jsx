import { useEffect, useState } from 'react';
import { Check, Megaphone, RefreshCw, Trash2 } from 'lucide-react';
import { borrarAviso, obtenerAvisos, publicarAviso } from '../services/consejeroService';
import './AvisosClase.css';

const MAX_TITULO = 150;
const MAX_CONTENIDO = 2000;
// En el inicio, cada conquistador ve los últimos avisos de su clase.
const VISIBLES_EN_INICIO = 5;

function aFecha(valor) {
  if (!valor) return null;
  const fecha = new Date(typeof valor === 'string' ? valor.replace(' ', 'T') : valor);
  return Number.isNaN(fecha.getTime()) ? null : fecha;
}

function haceCuanto(valor) {
  const fecha = aFecha(valor);
  if (!fecha) return '';
  const diferencia = fecha.getTime() - Date.now();
  const dias = Math.round(diferencia / 86_400_000);
  const formato = new Intl.RelativeTimeFormat('es-AR', { numeric: 'auto' });
  if (Math.abs(dias) < 1) {
    const horas = Math.round(diferencia / 3_600_000);
    return horas === 0 ? 'recién' : formato.format(horas, 'hour');
  }
  if (Math.abs(dias) < 30) return formato.format(dias, 'day');
  return new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short' }).format(fecha);
}

const mensajeError = (error, alternativo) => error?.response?.data?.mensaje || alternativo;

/**
 * Tablón de la clase para el consejero: publicar avisos y sacarlos.
 * Los chicos de su clase (de cualquier unidad) los ven en su inicio.
 */
export default function AvisosClase() {
  const [avisos, setAvisos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');
  const [intento, setIntento] = useState(0);

  const [borrador, setBorrador] = useState({ titulo: '', contenido: '' });
  const [publicando, setPublicando] = useState(false);
  const [errorForm, setErrorForm] = useState('');
  const [publicado, setPublicado] = useState(false);

  const [confirmando, setConfirmando] = useState(null);
  const [borrando, setBorrando] = useState(null);
  const [errorLista, setErrorLista] = useState('');

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setErrorCarga('');
    obtenerAvisos()
      .then((lista) => { if (activo) setAvisos(lista); })
      .catch((error) => { if (activo) setErrorCarga(mensajeError(error, 'No pudimos cargar los avisos.')); })
      .finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, [intento]);

  const cambiar = (event) => {
    const { name, value } = event.target;
    setBorrador((actual) => ({ ...actual, [name]: value }));
    setErrorForm('');
    setPublicado(false);
  };

  const publicar = async (event) => {
    event.preventDefault();
    const titulo = borrador.titulo.trim();
    if (!titulo) {
      setErrorForm('Escribí un título para el aviso.');
      return;
    }

    setPublicando(true);
    setErrorForm('');
    try {
      const nuevo = await publicarAviso({ titulo, contenido: borrador.contenido.trim() });
      setAvisos((actuales) => [nuevo, ...actuales]);
      setBorrador({ titulo: '', contenido: '' });
      setPublicado(true);
    } catch (error) {
      setErrorForm(mensajeError(error, 'No pudimos publicar el aviso. Intentá de nuevo.'));
    } finally {
      setPublicando(false);
    }
  };

  const borrar = async (aviso) => {
    setBorrando(aviso.id);
    setErrorLista('');
    try {
      await borrarAviso(aviso.id);
      setAvisos((actuales) => actuales.filter((item) => item.id !== aviso.id));
      setConfirmando(null);
    } catch (error) {
      setErrorLista(mensajeError(error, 'No pudimos borrar el aviso. Intentá de nuevo.'));
    } finally {
      setBorrando(null);
    }
  };

  return (
    <section className="avu" aria-labelledby="avu-titulo">
      <div className="avu-head">
        <h2 id="avu-titulo">Avisos para tu clase</h2>
        <p>Tus conquistadores ven los últimos {VISIBLES_EN_INICIO} en su inicio.</p>
      </div>

      <form className="avu-form" onSubmit={publicar} noValidate>
        <label className="avu-sr" htmlFor="avu-nuevo-titulo">Título del aviso</label>
        <input
          id="avu-nuevo-titulo"
          name="titulo"
          type="text"
          placeholder="Título, por ejemplo: Salida al parque el sábado"
          maxLength={MAX_TITULO}
          value={borrador.titulo}
          onChange={cambiar}
          disabled={publicando}
        />
        <label className="avu-sr" htmlFor="avu-nuevo-contenido">Mensaje (opcional)</label>
        <textarea
          id="avu-nuevo-contenido"
          name="contenido"
          rows={3}
          placeholder="Mensaje (opcional): qué traer, horario, lugar..."
          maxLength={MAX_CONTENIDO}
          value={borrador.contenido}
          onChange={cambiar}
          disabled={publicando}
        />
        {errorForm && <p className="avu-error" role="alert">{errorForm}</p>}
        <div className="avu-form__foot">
          {publicado && <p className="avu-ok" role="status"><Check size={16} aria-hidden="true" />Publicado.</p>}
          <button type="submit" className="uni-button uni-button--small" disabled={publicando}>
            <Megaphone size={17} aria-hidden="true" />{publicando ? 'Publicando...' : 'Publicar'}
          </button>
        </div>
      </form>

      {cargando ? (
        <p className="avu-muted" role="status">Cargando avisos...</p>
      ) : errorCarga ? (
        <div className="avu-muted">
          <p role="alert">{errorCarga}</p>
          <button type="button" className="avu-link" onClick={() => setIntento((actual) => actual + 1)}>
            <RefreshCw size={15} aria-hidden="true" />Intentar de nuevo
          </button>
        </div>
      ) : avisos.length === 0 ? (
        <p className="avu-muted">Todavía no publicaste avisos.</p>
      ) : (
        <>
          {errorLista && <p className="avu-error" role="alert">{errorLista}</p>}
          <ul className="avu-list">
            {avisos.map((aviso, indice) => (
              <li key={aviso.id} className="avu-item">
                <div className="avu-item__body">
                  <strong>{aviso.titulo}</strong>
                  {aviso.contenido && <p>{aviso.contenido}</p>}
                  <small>
                    {[aviso.autor?.nombre_completo, haceCuanto(aviso.fecha_publicacion)].filter(Boolean).join(' · ')}
                    {indice >= VISIBLES_EN_INICIO && ' · ya no aparece en el inicio'}
                  </small>
                </div>
                {confirmando === aviso.id ? (
                  <div className="avu-confirm" role="group" aria-label="Confirmar borrado">
                    <span>¿Borrarlo?</span>
                    <button type="button" className="avu-link avu-link--danger" onClick={() => borrar(aviso)} disabled={borrando !== null}>
                      {borrando === aviso.id ? 'Borrando...' : 'Sí, borrar'}
                    </button>
                    <button type="button" className="avu-link" onClick={() => setConfirmando(null)} disabled={borrando !== null}>
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="avu-delete"
                    onClick={() => { setErrorLista(''); setConfirmando(aviso.id); }}
                    aria-label={'Borrar el aviso ' + aviso.titulo}
                  >
                    <Trash2 size={17} aria-hidden="true" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
