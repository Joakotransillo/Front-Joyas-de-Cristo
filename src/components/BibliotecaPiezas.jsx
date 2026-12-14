import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { BookOpen, Download, ExternalLink, FileText, ImagePlus, Pencil, Play, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import {
  TAMANO_MAXIMO_LIBRO,
  agregarVideo,
  borrarCategoria,
  borrarLibro,
  borrarVideo,
  cambiarPortada,
  crearCategoria,
  editarLibro,
  editarVideo,
  enlaceYoutube,
  idDeYoutube,
  miniaturaYoutube,
  obtenerBiblioteca,
  obtenerPdfLibro,
  obtenerUrlLibro,
  obtenerUrlPortada,
  quitarPortada,
  renombrarCategoria,
  subirLibro
} from '../services/bibliotecaService';
import { portadaDesdeImagen, portadaDesdePdf } from '../utils/portadaLibro';

// Piezas de la biblioteca que usan la página principal y la de cada categoría.

export const mensajeError = (error, alternativo) => error?.response?.data?.mensaje || error?.message || alternativo;

// Color de la tapa (cuando el libro no tiene portada) según la categoría.
const TAPAS = ['#1F5A43', '#D9792B', '#3E6E8E', '#7A4E8C', '#8E3420', '#5C6B2E'];

export function coloresDeTapa(categoriasLibros) {
  return new Map(categoriasLibros.map((categoria, indice) => [categoria.id, TAPAS[indice % TAPAS.length]]));
}

export function pesoLegible(bytes) {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toLocaleString('es-AR', { maximumFractionDigits: 1 })} MB`;
}

export const cantidad = (numero, singular, plural) => `${numero} ${numero === 1 ? singular : plural}`;

/** Trae la biblioteca entera (sin los PDF) y deja recargarla. */
export function useBiblioteca() {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const recargar = useCallback(async () => {
    try {
      setDatos(await obtenerBiblioteca());
      setError('');
    } catch (fallo) {
      setError(mensajeError(fallo, 'No pudimos cargar la biblioteca.'));
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => { recargar(); }, [recargar]);

  const reintentar = () => {
    setCargando(true);
    recargar();
  };

  return { datos, cargando, error, recargar, reintentar };
}

/** Aviso que se va solo a los 4 segundos. */
export function useAviso() {
  const [aviso, setAviso] = useState('');
  const timer = useRef(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const mostrar = useCallback((texto) => {
    setAviso(texto);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAviso(''), 4000);
  }, []);
  return [aviso, mostrar];
}

/**
 * Abre un libro: el PDF se baja con la sesión y se abre en otra pestaña.
 * En Android (Chrome no lo muestra en la pestaña) o si el navegador bloquea la pestaña, se descarga.
 */
export function useAbrirLibro(mostrarAviso) {
  const [abriendo, setAbriendo] = useState(null);

  const abrir = async (libro, descargar = false) => {
    const bajar = descargar || /Android/i.test(navigator.userAgent);
    const ventana = bajar ? null : window.open('', '_blank');
    if (ventana) ventana.document.write('<p style="font-family:system-ui,sans-serif;padding:24px">Abriendo el libro...</p>');
    setAbriendo(libro.id);
    try {
      const url = await obtenerUrlLibro(libro.id);
      if (ventana) {
        ventana.location.href = url;
      } else {
        const enlace = document.createElement('a');
        enlace.href = url;
        enlace.download = `${libro.titulo.replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'libro'}.pdf`;
        document.body.appendChild(enlace);
        enlace.click();
        enlace.remove();
      }
      window.setTimeout(() => URL.revokeObjectURL(url), 5 * 60 * 1000);
    } catch (fallo) {
      ventana?.close();
      mostrarAviso(mensajeError(fallo, 'No pudimos abrir el libro. Intentá de nuevo.'));
    } finally {
      setAbriendo(null);
    }
  };

  return [abriendo, abrir];
}

/** Ventana encima de la página: se cierra con Escape, con la X o tocando afuera. */
function Modal({ titulo, onCerrar, children, ancho = false, bloqueado = false }) {
  const idTitulo = useId();
  const caja = useRef(null);
  // Se guarda en una ref para no volver a enganchar Escape en cada render.
  const cerrar = useRef(onCerrar);
  cerrar.current = bloqueado ? null : onCerrar;

  useEffect(() => {
    const alApretar = (event) => {
      if (event.key === 'Escape') cerrar.current?.();
    };
    document.addEventListener('keydown', alApretar);
    const anterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', alApretar);
      document.body.style.overflow = anterior;
    };
  }, []);

  useEffect(() => {
    // El primer campo para escribir; si no hay (el reproductor), la X.
    const primero = caja.current?.querySelector('input:not([type="file"]), select, textarea')
      || caja.current?.querySelector('.bib-modal__cerrar');
    primero?.focus();
  }, []);

  return (
    <div className="bib-modal" onMouseDown={(event) => { if (event.target === event.currentTarget) cerrar.current?.(); }}>
      <div ref={caja} className={ancho ? 'bib-modal__caja bib-modal__caja--ancha' : 'bib-modal__caja'} role="dialog" aria-modal="true" aria-labelledby={idTitulo}>
        <div className="bib-modal__head">
          <h2 id={idTitulo}>{titulo}</h2>
          <button type="button" className="bib-modal__cerrar" onClick={onCerrar} disabled={bloqueado} aria-label="Cerrar">
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Confirmar({ texto, onSi, onNo, ocupado }) {
  return (
    <div className="bib-confirmar" role="alertdialog" aria-label={texto}>
      <p>{texto}</p>
      <div>
        <button type="button" className="bib-btn bib-btn--peligro" onClick={onSi} disabled={ocupado}>{ocupado ? 'Borrando...' : 'Sí, borrar'}</button>
        <button type="button" className="bib-btn" onClick={onNo} disabled={ocupado}>No</button>
      </div>
    </div>
  );
}

/** La tapa del libro: su portada, o una tapa de color con el título si no tiene. */
export function TapaLibro({ libro, color, urlPropia = null }) {
  const [url, setUrl] = useState(null);
  const version = libro?.portada_version ?? null;

  useEffect(() => {
    let activo = true;
    if (urlPropia || !libro?.id || version === null) {
      setUrl(null);
      return undefined;
    }
    obtenerUrlPortada(libro.id, version).then((encontrada) => { if (activo) setUrl(encontrada); });
    return () => { activo = false; };
  }, [libro?.id, version, urlPropia]);

  const imagen = urlPropia || url;
  if (imagen) {
    return (
      <span className="bib-tapa bib-tapa--foto" aria-hidden="true">
        <img src={imagen} alt="" />
      </span>
    );
  }
  return (
    <span className="bib-tapa" style={{ '--tapa': color || TAPAS[0] }} aria-hidden="true">
      <span className="bib-tapa__titulo">{libro?.titulo || 'Sin título'}</span>
      <BookOpen className="bib-tapa__icono" size={18} />
    </span>
  );
}

export function TarjetaLibro({ libro, categoria, color, mostrarCategoria = false, puedeEditar, abriendo, onAbrir, onEditar }) {
  return (
    <li className="bib-libro">
      <button
        type="button"
        className="bib-libro__abrir"
        onClick={() => onAbrir(libro)}
        disabled={abriendo === libro.id}
        aria-label={`Abrir ${libro.titulo}`}
      >
        <TapaLibro libro={libro} color={color} />
        <span className="bib-libro__titulo">{abriendo === libro.id ? 'Abriendo...' : libro.titulo}</span>
      </button>
      <span className="bib-libro__dato">
        {mostrarCategoria && categoria ? `${categoria.nombre} · ` : ''}{pesoLegible(libro.tamano)}
      </span>
      {libro.descripcion && <p className="bib-libro__desc">{libro.descripcion}</p>}
      <div className="bib-libro__acciones">
        <button type="button" className="bib-icono" onClick={() => onAbrir(libro, true)} aria-label={'Descargar ' + libro.titulo} title="Descargar">
          <Download size={17} aria-hidden="true" />
        </button>
        {puedeEditar && (
          <button type="button" className="bib-icono" onClick={() => onEditar(libro)} aria-label={'Editar ' + libro.titulo} title="Editar">
            <Pencil size={17} aria-hidden="true" />
          </button>
        )}
      </div>
    </li>
  );
}

export function TarjetaVideo({ video, categoria, mostrarCategoria = false, puedeEditar, onVer, onEditar }) {
  return (
    <li className="bib-video">
      <button type="button" className="bib-video__abrir" onClick={() => onVer(video)} aria-label={'Ver ' + video.titulo}>
        <span className="bib-video__miniatura">
          <img src={miniaturaYoutube(video.youtube_id)} alt="" loading="lazy" />
          <span className="bib-video__play" aria-hidden="true"><Play size={22} fill="currentColor" /></span>
        </span>
        <span className="bib-video__titulo">{video.titulo}</span>
      </button>
      {(puedeEditar || (mostrarCategoria && categoria)) && (
        <div className="bib-video__pie">
          <span className="bib-libro__dato">{mostrarCategoria && categoria ? categoria.nombre : ''}</span>
          {puedeEditar && (
            <button type="button" className="bib-icono" onClick={() => onEditar(video)} aria-label={'Editar ' + video.titulo} title="Editar">
              <Pencil size={17} aria-hidden="true" />
            </button>
          )}
        </div>
      )}
      {video.descripcion && <p className="bib-libro__desc">{video.descripcion}</p>}
    </li>
  );
}

/**
 * Portada en el formulario del libro. `cambio` es lo que se va a guardar:
 * null (dejar la que está), un Blob (la nueva) o 'quitar'.
 */
function EditorPortada({ libro, color, titulo, pdf, cambio, onCambio, ocupado }) {
  const ids = useId();
  const [url, setUrl] = useState(null);
  const [trabajando, setTrabajando] = useState(false);
  const [nota, setNota] = useState('');
  const pedido = useRef(0);

  // Vista previa de la portada nueva.
  useEffect(() => {
    if (!(cambio instanceof Blob)) {
      setUrl(null);
      return undefined;
    }
    const nueva = URL.createObjectURL(cambio);
    setUrl(nueva);
    return () => URL.revokeObjectURL(nueva);
  }, [cambio]);

  const desdePdf = async (fuente) => {
    const numero = ++pedido.current;
    setTrabajando(true);
    setNota('');
    try {
      const archivo = fuente || await obtenerPdfLibro(libro.id);
      const imagen = await portadaDesdePdf(archivo);
      if (numero === pedido.current) onCambio(imagen);
    } catch {
      if (numero === pedido.current) setNota('No pudimos sacar la portada del PDF. Podés elegir una imagen.');
    } finally {
      if (numero === pedido.current) setTrabajando(false);
    }
  };

  // Al elegir un PDF nuevo, la portada sale sola de la primera página.
  useEffect(() => {
    if (pdf) desdePdf(pdf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pdf]);

  const elegirImagen = async (event) => {
    const archivo = event.target.files?.[0];
    event.target.value = '';
    if (!archivo) return;
    ++pedido.current;
    setNota('');
    setTrabajando(true);
    try {
      onCambio(await portadaDesdeImagen(archivo));
    } catch (fallo) {
      setNota(mensajeError(fallo, 'No pudimos leer esa imagen.'));
    } finally {
      setTrabajando(false);
    }
  };

  const tienePortada = cambio instanceof Blob || (cambio === null && libro?.portada_version != null);
  const hayPdf = Boolean(pdf || libro?.id);

  return (
    <div className="bib-portada-editor">
      <div className="bib-portada-editor__vista">
        {trabajando ? (
          <span className="bib-tapa bib-tapa--cargando" aria-hidden="true"><span className="bib-spinner" /></span>
        ) : (
          <TapaLibro libro={cambio === 'quitar' ? { titulo } : { ...libro, titulo }} color={color} urlPropia={url} />
        )}
      </div>
      <div className="bib-portada-editor__acciones">
        <strong>Portada</strong>
        <small>
          {trabajando
            ? 'Armando la portada...'
            : cambio instanceof Blob
              ? 'Se guarda junto con el libro.'
              : tienePortada ? 'La que tiene ahora.' : 'Sin portada: se ve la tapa de color.'}
        </small>
        <label className="bib-btn bib-btn--chico bib-portada-editor__imagen" htmlFor={ids + 'imagen'}>
          <ImagePlus size={16} aria-hidden="true" />Elegir imagen
          <input id={ids + 'imagen'} type="file" accept="image/jpeg,image/png,image/webp" onChange={elegirImagen} disabled={ocupado || trabajando} />
        </label>
        {hayPdf && (
          <button type="button" className="bib-btn bib-btn--chico bib-btn--quieto" onClick={() => desdePdf(pdf)} disabled={ocupado || trabajando}>
            <RotateCcw size={16} aria-hidden="true" />Primera página del PDF
          </button>
        )}
        {tienePortada && (
          <button type="button" className="bib-btn bib-btn--chico bib-btn--quieto" onClick={() => { ++pedido.current; setTrabajando(false); onCambio('quitar'); }} disabled={ocupado}>
            <X size={16} aria-hidden="true" />Sin portada
          </button>
        )}
        {nota && <p className="bib-error" role="alert">{nota}</p>}
      </div>
    </div>
  );
}

/** Alta o edición de un libro. Al editar no se cambia el PDF, pero sí la portada. */
export function FormLibro({ inicial, categorias, colorDe, onGuardado, onBorrado, onCerrar }) {
  const ids = useId();
  const editando = Boolean(inicial?.id);
  const [titulo, setTitulo] = useState(inicial?.titulo || '');
  const [categoriaId, setCategoriaId] = useState(String(inicial?.categoria_id || categorias[0]?.id || ''));
  const [descripcion, setDescripcion] = useState(inicial?.descripcion || '');
  const [archivo, setArchivo] = useState(null);
  const [portada, setPortada] = useState(null);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [confirmar, setConfirmar] = useState(false);

  const elegirArchivo = (event) => {
    const elegido = event.target.files?.[0] || null;
    setError('');
    if (elegido && elegido.size > TAMANO_MAXIMO_LIBRO) {
      setError('El PDF pesa más de 15 MB. Comprimilo (por ejemplo en ilovepdf.com) o dividilo en partes.');
      event.target.value = '';
      setArchivo(null);
      return;
    }
    setArchivo(elegido);
    // Si todavía no hay título, se propone el nombre del archivo.
    if (elegido && !titulo.trim()) {
      setTitulo(elegido.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim().slice(0, 150));
    }
  };

  const enviar = async (event) => {
    event.preventDefault();
    if (!editando && !archivo) return setError('Elegí el PDF del libro.');
    if (!titulo.trim()) return setError('Escribí el título del libro.');
    if (!categoriaId) return setError('Elegí una categoría.');

    setGuardando(true);
    setError('');
    let libro;
    try {
      libro = editando
        ? await editarLibro(inicial.id, { titulo: titulo.trim(), categoria_id: Number(categoriaId), descripcion: descripcion.trim() })
        : await subirLibro({ archivo, titulo: titulo.trim(), categoriaId: Number(categoriaId), descripcion: descripcion.trim() });
    } catch (fallo) {
      setError(mensajeError(fallo, 'No pudimos guardar el libro. Intentá de nuevo.'));
      setGuardando(false);
      return;
    }

    // La portada va aparte: si falla, el libro ya quedó guardado.
    let sinPortada = false;
    try {
      if (portada instanceof Blob) await cambiarPortada(libro.id, portada);
      else if (portada === 'quitar' && editando && inicial.portada_version != null) await quitarPortada(libro.id);
    } catch {
      sinPortada = true;
    }
    onGuardado(libro, editando, sinPortada);
  };

  const borrar = async () => {
    setGuardando(true);
    try {
      await borrarLibro(inicial.id);
      onBorrado(inicial);
    } catch (fallo) {
      setError(mensajeError(fallo, 'No pudimos borrar el libro.'));
      setGuardando(false);
      setConfirmar(false);
    }
  };

  return (
    <Modal titulo={editando ? 'Editar libro' : 'Agregar libro'} onCerrar={onCerrar} bloqueado={guardando}>
      <form className="bib-form" onSubmit={enviar} noValidate>
        {!editando && (
          <label className={archivo ? 'bib-archivo is-listo' : 'bib-archivo'} htmlFor={ids + 'archivo'}>
            <FileText size={22} aria-hidden="true" />
            <span>
              <strong>{archivo ? archivo.name : 'Elegí el PDF'}</strong>
              <small>{archivo ? pesoLegible(archivo.size) : 'Hasta 15 MB'}</small>
            </span>
            <input id={ids + 'archivo'} type="file" accept="application/pdf,.pdf" onChange={elegirArchivo} disabled={guardando} />
          </label>
        )}

        {(editando || archivo) && (
          <EditorPortada
            libro={editando ? inicial : null}
            color={colorDe?.get(Number(categoriaId))}
            titulo={titulo}
            pdf={archivo}
            cambio={portada}
            onCambio={setPortada}
            ocupado={guardando}
          />
        )}

        <label className="bib-campo" htmlFor={ids + 'titulo'}>
          Título
          <input id={ids + 'titulo'} value={titulo} maxLength={150} onChange={(event) => setTitulo(event.target.value)} disabled={guardando} />
        </label>
        <label className="bib-campo" htmlFor={ids + 'categoria'}>
          Categoría
          <select id={ids + 'categoria'} value={categoriaId} onChange={(event) => setCategoriaId(event.target.value)} disabled={guardando}>
            {categorias.map((categoria) => <option key={categoria.id} value={categoria.id}>{categoria.nombre}</option>)}
          </select>
        </label>
        <label className="bib-campo" htmlFor={ids + 'descripcion'}>
          <span>Descripción <small>(opcional)</small></span>
          <textarea id={ids + 'descripcion'} rows={3} value={descripcion} maxLength={500} onChange={(event) => setDescripcion(event.target.value)} disabled={guardando} />
        </label>
        {editando && <p className="bib-ayuda">El PDF no se cambia. Si querés subir otro, borrá este libro y agregalo de nuevo.</p>}

        {error && <p className="bib-error" role="alert">{error}</p>}

        <div className="bib-form__acciones">
          <button type="submit" className="bib-btn bib-btn--primario" disabled={guardando}>
            {guardando && !confirmar ? (editando ? 'Guardando...' : 'Subiendo...') : (editando ? 'Guardar cambios' : 'Subir libro')}
          </button>
          <button type="button" className="bib-btn bib-btn--quieto" onClick={onCerrar} disabled={guardando}>Cancelar</button>
          {editando && !confirmar && (
            <button type="button" className="bib-btn bib-btn--borrar" onClick={() => setConfirmar(true)} disabled={guardando}>
              <Trash2 size={16} aria-hidden="true" />Borrar
            </button>
          )}
        </div>
        {confirmar && <Confirmar texto={`¿Borrar "${inicial.titulo}"? No se puede deshacer.`} onSi={borrar} onNo={() => setConfirmar(false)} ocupado={guardando} />}
      </form>
    </Modal>
  );
}

/** Alta o edición de un video de YouTube. */
export function FormVideo({ inicial, categorias, onGuardado, onBorrado, onCerrar }) {
  const ids = useId();
  const editando = Boolean(inicial?.id);
  const [titulo, setTitulo] = useState(inicial?.titulo || '');
  const [categoriaId, setCategoriaId] = useState(String(inicial?.categoria_id || categorias[0]?.id || ''));
  const [url, setUrl] = useState(inicial?.youtube_id ? enlaceYoutube(inicial.youtube_id) : '');
  const [descripcion, setDescripcion] = useState(inicial?.descripcion || '');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const youtubeId = idDeYoutube(url);

  const enviar = async (event) => {
    event.preventDefault();
    if (!youtubeId) return setError('Pegá un enlace de YouTube válido.');
    if (!titulo.trim()) return setError('Escribí el título del video.');
    if (!categoriaId) return setError('Elegí una categoría.');

    setGuardando(true);
    setError('');
    const datos = { titulo: titulo.trim(), categoria_id: Number(categoriaId), url: url.trim(), descripcion: descripcion.trim() };
    try {
      const video = editando ? await editarVideo(inicial.id, datos) : await agregarVideo(datos);
      onGuardado(video, editando);
    } catch (fallo) {
      setError(mensajeError(fallo, 'No pudimos guardar el video. Intentá de nuevo.'));
      setGuardando(false);
    }
  };

  const borrar = async () => {
    setGuardando(true);
    try {
      await borrarVideo(inicial.id);
      onBorrado(inicial);
    } catch (fallo) {
      setError(mensajeError(fallo, 'No pudimos borrar el video.'));
      setGuardando(false);
      setConfirmar(false);
    }
  };

  return (
    <Modal titulo={editando ? 'Editar video' : 'Agregar video'} onCerrar={onCerrar} bloqueado={guardando}>
      <form className="bib-form" onSubmit={enviar} noValidate>
        <label className="bib-campo" htmlFor={ids + 'url'}>
          Enlace de YouTube
          <input
            id={ids + 'url'}
            type="url"
            inputMode="url"
            placeholder="https://youtu.be/..."
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            disabled={guardando}
          />
          <small>Sirve también un video &quot;no listado&quot;: solo lo ve quien tiene el enlace.</small>
        </label>
        {youtubeId && <img className="bib-form__miniatura" src={miniaturaYoutube(youtubeId)} alt="Miniatura del video" loading="lazy" />}
        <label className="bib-campo" htmlFor={ids + 'titulo'}>
          Título
          <input id={ids + 'titulo'} value={titulo} maxLength={150} onChange={(event) => setTitulo(event.target.value)} disabled={guardando} />
        </label>
        <label className="bib-campo" htmlFor={ids + 'categoria'}>
          Categoría
          <select id={ids + 'categoria'} value={categoriaId} onChange={(event) => setCategoriaId(event.target.value)} disabled={guardando}>
            {categorias.map((categoria) => <option key={categoria.id} value={categoria.id}>{categoria.nombre}</option>)}
          </select>
        </label>
        <label className="bib-campo" htmlFor={ids + 'descripcion'}>
          <span>Descripción <small>(opcional)</small></span>
          <textarea id={ids + 'descripcion'} rows={3} value={descripcion} maxLength={500} onChange={(event) => setDescripcion(event.target.value)} disabled={guardando} />
        </label>

        {error && <p className="bib-error" role="alert">{error}</p>}

        <div className="bib-form__acciones">
          <button type="submit" className="bib-btn bib-btn--primario" disabled={guardando}>
            {guardando && !confirmar ? 'Guardando...' : (editando ? 'Guardar cambios' : 'Agregar video')}
          </button>
          <button type="button" className="bib-btn bib-btn--quieto" onClick={onCerrar} disabled={guardando}>Cancelar</button>
          {editando && !confirmar && (
            <button type="button" className="bib-btn bib-btn--borrar" onClick={() => setConfirmar(true)} disabled={guardando}>
              <Trash2 size={16} aria-hidden="true" />Borrar
            </button>
          )}
        </div>
        {confirmar && <Confirmar texto={`¿Borrar "${inicial.titulo}" de la videoteca?`} onSi={borrar} onNo={() => setConfirmar(false)} ocupado={guardando} />}
      </form>
    </Modal>
  );
}

/** Lista de categorías de una sección: renombrar, borrar (si está vacía) y agregar. */
export function EditorCategorias({ seccion, categorias, cuentas, onCambio, onCerrar }) {
  const ids = useId();
  const [nombres, setNombres] = useState(() => Object.fromEntries(categorias.map((categoria) => [categoria.id, categoria.nombre])));
  const [nueva, setNueva] = useState('');
  const [ocupado, setOcupado] = useState(null);
  const [error, setError] = useState('');

  const correr = async (clave, accion) => {
    setOcupado(clave);
    setError('');
    try {
      await accion();
      await onCambio();
    } catch (fallo) {
      setError(mensajeError(fallo, 'No pudimos guardar el cambio.'));
    } finally {
      setOcupado(null);
    }
  };

  const agregar = (event) => {
    event.preventDefault();
    if (!nueva.trim()) return;
    correr('nueva', async () => {
      const categoria = await crearCategoria(seccion, nueva.trim());
      setNombres((actuales) => ({ ...actuales, [categoria.id]: categoria.nombre }));
      setNueva('');
    });
  };

  return (
    <Modal titulo={seccion === 'LIBROS' ? 'Categorías de la biblioteca' : 'Categorías de la videoteca'} onCerrar={onCerrar}>
      <ul className="bib-cats">
        {categorias.map((categoria) => {
          const total = cuentas.get(categoria.id) || 0;
          const cambiado = (nombres[categoria.id] ?? categoria.nombre).trim() !== categoria.nombre;
          return (
            <li key={categoria.id} className="bib-cats__fila">
              <input
                aria-label={'Nombre de ' + categoria.nombre}
                value={nombres[categoria.id] ?? categoria.nombre}
                maxLength={60}
                onChange={(event) => setNombres((actuales) => ({ ...actuales, [categoria.id]: event.target.value }))}
                disabled={ocupado !== null}
              />
              {cambiado ? (
                <button
                  type="button"
                  className="bib-btn bib-btn--primario bib-btn--chico"
                  onClick={() => correr(categoria.id, () => renombrarCategoria(categoria.id, nombres[categoria.id].trim()))}
                  disabled={ocupado !== null || !nombres[categoria.id]?.trim()}
                >
                  {ocupado === categoria.id ? 'Guardando...' : 'Guardar'}
                </button>
              ) : (
                <button
                  type="button"
                  className="bib-icono"
                  onClick={() => correr(categoria.id, () => borrarCategoria(categoria.id))}
                  disabled={ocupado !== null || total > 0}
                  aria-label={total > 0 ? `${categoria.nombre} tiene ${total} y no se puede borrar` : 'Borrar ' + categoria.nombre}
                  title={total > 0 ? 'Tiene material: movelo o borralo antes' : 'Borrar'}
                >
                  <Trash2 size={17} aria-hidden="true" />
                </button>
              )}
              <small className="bib-cats__cuenta">{total}</small>
            </li>
          );
        })}
      </ul>
      <form className="bib-cats__nueva" onSubmit={agregar}>
        <label className="bib-campo" htmlFor={ids + 'nueva'}>
          Nueva categoría
          <input id={ids + 'nueva'} value={nueva} maxLength={60} onChange={(event) => setNueva(event.target.value)} disabled={ocupado !== null} />
        </label>
        <button type="submit" className="bib-btn" disabled={ocupado !== null || !nueva.trim()}>
          <Plus size={17} aria-hidden="true" />{ocupado === 'nueva' ? 'Agregando...' : 'Agregar'}
        </button>
      </form>
      <p className="bib-ayuda">Solo se puede borrar una categoría vacía. La ilustración se elige sola según el nombre.</p>
      {error && <p className="bib-error" role="alert">{error}</p>}
    </Modal>
  );
}

/** El video, dentro de la app. */
export function Reproductor({ video, categoria, onCerrar }) {
  return (
    <Modal titulo={video.titulo} onCerrar={onCerrar} ancho>
      <div className="bib-player">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.youtube_id)}?autoplay=1&rel=0`}
          title={video.titulo}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
      <div className="bib-player__pie">
        {categoria && <span className="bib-etiqueta">{categoria.nombre}</span>}
        {video.descripcion && <p>{video.descripcion}</p>}
        <a className="bib-player__yt" href={enlaceYoutube(video.youtube_id)} target="_blank" rel="noopener noreferrer">
          Abrir en YouTube<ExternalLink size={15} aria-hidden="true" />
        </a>
      </div>
    </Modal>
  );
}
