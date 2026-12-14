import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { BookOpen, Clapperboard, Download, ExternalLink, FileText, Library, Pencil, Play, Plus, RefreshCw, Tags, Trash2, X } from 'lucide-react';
import AppShell from '../components/AppShell';
import { obtenerPerfil } from '../services/authService';
import {
  TAMANO_MAXIMO_LIBRO,
  agregarVideo,
  borrarCategoria,
  borrarLibro,
  borrarVideo,
  crearCategoria,
  editarLibro,
  editarVideo,
  enlaceYoutube,
  idDeYoutube,
  miniaturaYoutube,
  obtenerBiblioteca,
  obtenerUrlLibro,
  renombrarCategoria,
  subirLibro
} from '../services/bibliotecaService';
import './BibliotecaPage.css';

const mensajeError = (error, alternativo) => error?.response?.data?.mensaje || error?.message || alternativo;

// Color de la tapa según la categoría (se repiten si hay más categorías que colores).
const TAPAS = ['#1F5A43', '#D9792B', '#3E6E8E', '#7A4E8C', '#8E3420', '#5C6B2E'];

function pesoLegible(bytes) {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toLocaleString('es-AR', { maximumFractionDigits: 1 })} MB`;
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
    <div className="bib-modal" onMouseDown={(event) => { if (event.target === event.currentTarget && !bloqueado) onCerrar(); }}>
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

/** Confirmación de borrado dentro de un formulario. */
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

/** Alta o edición de un libro. Al editar no se cambia el PDF. */
function FormLibro({ inicial, categorias, onGuardado, onBorrado, onCerrar }) {
  const ids = useId();
  const editando = Boolean(inicial?.id);
  const [titulo, setTitulo] = useState(inicial?.titulo || '');
  const [categoriaId, setCategoriaId] = useState(String(inicial?.categoria_id || categorias[0]?.id || ''));
  const [descripcion, setDescripcion] = useState(inicial?.descripcion || '');
  const [archivo, setArchivo] = useState(null);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [confirmar, setConfirmar] = useState(false);

  const elegirArchivo = (event) => {
    const elegido = event.target.files?.[0] || null;
    setError('');
    if (elegido && elegido.size > TAMANO_MAXIMO_LIBRO) {
      setError('El PDF pesa más de 15 MB. Probá con una versión comprimida.');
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
    if (!titulo.trim()) return setError('Escribí el título del libro.');
    if (!categoriaId) return setError('Elegí una categoría.');
    if (!editando && !archivo) return setError('Elegí el PDF del libro.');

    setGuardando(true);
    setError('');
    try {
      const libro = editando
        ? await editarLibro(inicial.id, { titulo: titulo.trim(), categoria_id: Number(categoriaId), descripcion: descripcion.trim() })
        : await subirLibro({ archivo, titulo: titulo.trim(), categoriaId: Number(categoriaId), descripcion: descripcion.trim() });
      onGuardado(libro, editando);
    } catch (fallo) {
      setError(mensajeError(fallo, 'No pudimos guardar el libro. Intentá de nuevo.'));
      setGuardando(false);
    }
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
function FormVideo({ inicial, categorias, onGuardado, onBorrado, onCerrar }) {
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
        {youtubeId && (
          <img className="bib-form__miniatura" src={miniaturaYoutube(youtubeId)} alt="Miniatura del video" loading="lazy" />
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
function EditorCategorias({ seccion, categorias, cuentas, onCambio, onCerrar }) {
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
          const cantidad = cuentas.get(categoria.id) || 0;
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
                  disabled={ocupado !== null || cantidad > 0}
                  aria-label={cantidad > 0 ? `${categoria.nombre} tiene ${cantidad} y no se puede borrar` : 'Borrar ' + categoria.nombre}
                  title={cantidad > 0 ? 'Tiene material: movelo o borralo antes' : 'Borrar'}
                >
                  <Trash2 size={17} aria-hidden="true" />
                </button>
              )}
              <small className="bib-cats__cuenta">{cantidad}</small>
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
      <p className="bib-ayuda">Solo se puede borrar una categoría vacía.</p>
      {error && <p className="bib-error" role="alert">{error}</p>}
    </Modal>
  );
}

/** El video, dentro de la app. */
function Reproductor({ video, categoria, onCerrar }) {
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

/** Fila de categorías para filtrar. */
function Filtros({ categorias, cuentas, total, elegida, onElegir, etiqueta }) {
  return (
    <div className="bib-chips" role="group" aria-label={etiqueta}>
      <button type="button" className={elegida === null ? 'bib-chip is-on' : 'bib-chip'} aria-pressed={elegida === null} onClick={() => onElegir(null)}>
        Todo<span>{total}</span>
      </button>
      {categorias.map((categoria) => (
        <button
          key={categoria.id}
          type="button"
          className={elegida === categoria.id ? 'bib-chip is-on' : 'bib-chip'}
          aria-pressed={elegida === categoria.id}
          onClick={() => onElegir(categoria.id)}
        >
          {categoria.nombre}<span>{cuentas.get(categoria.id) || 0}</span>
        </button>
      ))}
    </div>
  );
}

const contarPorCategoria = (items) => {
  const cuentas = new Map();
  for (const item of items) cuentas.set(item.categoria_id, (cuentas.get(item.categoria_id) || 0) + 1);
  return cuentas;
};

export default function BibliotecaPage() {
  const [perfil, setPerfil] = useState(null);
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);
  const [aviso, setAviso] = useState('');
  const [filtroLibros, setFiltroLibros] = useState(null);
  const [filtroVideos, setFiltroVideos] = useState(null);
  const [formLibro, setFormLibro] = useState(null);
  const [formVideo, setFormVideo] = useState(null);
  const [editorCategorias, setEditorCategorias] = useState(null);
  const [videoAbierto, setVideoAbierto] = useState(null);
  const [abriendo, setAbriendo] = useState(null);

  useEffect(() => {
    obtenerPerfil().then(setPerfil).catch(() => {});
  }, []);

  const recargar = useCallback(async () => {
    try {
      const nuevos = await obtenerBiblioteca();
      setDatos(nuevos);
      setError('');
    } catch (fallo) {
      setError(mensajeError(fallo, 'No pudimos cargar la biblioteca.'));
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => { recargar(); }, [recargar]);

  const categoriasLibros = useMemo(() => (datos?.categorias || []).filter((categoria) => categoria.seccion === 'LIBROS'), [datos]);
  const categoriasVideos = useMemo(() => (datos?.categorias || []).filter((categoria) => categoria.seccion === 'VIDEOS'), [datos]);
  const categoriaPorId = useMemo(() => new Map((datos?.categorias || []).map((categoria) => [categoria.id, categoria])), [datos]);
  const colorDeTapa = useMemo(() => new Map(categoriasLibros.map((categoria, indice) => [categoria.id, TAPAS[indice % TAPAS.length]])), [categoriasLibros]);
  const libros = datos?.libros || [];
  const videos = datos?.videos || [];
  const cuentasLibros = useMemo(() => contarPorCategoria(libros), [libros]);
  const cuentasVideos = useMemo(() => contarPorCategoria(videos), [videos]);
  // Si la categoría elegida ya no existe (la borraron), se vuelve a "Todo".
  const filtroLibrosValido = filtroLibros !== null && categoriaPorId.has(filtroLibros) ? filtroLibros : null;
  const filtroVideosValido = filtroVideos !== null && categoriaPorId.has(filtroVideos) ? filtroVideos : null;
  const librosVisibles = filtroLibrosValido === null ? libros : libros.filter((libro) => libro.categoria_id === filtroLibrosValido);
  const videosVisibles = filtroVideosValido === null ? videos : videos.filter((video) => video.categoria_id === filtroVideosValido);
  const puedeEditar = datos?.puedeEditar === true;

  const timerAviso = useRef(null);
  useEffect(() => () => window.clearTimeout(timerAviso.current), []);
  const mostrarAviso = (texto) => {
    setAviso(texto);
    window.clearTimeout(timerAviso.current);
    timerAviso.current = window.setTimeout(() => setAviso(''), 4000);
  };

  // El PDF se baja con la sesión y se abre en otra pestaña. En Android se descarga (Chrome no lo muestra en la pestaña).
  const abrirLibro = async (libro, descargar = false) => {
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

  const libroGuardado = (libro, editado) => {
    setFormLibro(null);
    mostrarAviso(editado ? 'Guardaste los cambios del libro.' : `Subiste "${libro.titulo}".`);
    recargar();
  };
  const libroBorrado = (libro) => {
    setFormLibro(null);
    mostrarAviso(`Borraste "${libro.titulo}".`);
    recargar();
  };
  const videoGuardado = (video, editado) => {
    setFormVideo(null);
    mostrarAviso(editado ? 'Guardaste los cambios del video.' : `Agregaste "${video.titulo}".`);
    recargar();
  };
  const videoBorrado = (video) => {
    setFormVideo(null);
    mostrarAviso(`Borraste "${video.titulo}".`);
    recargar();
  };

  return (
    <AppShell perfil={perfil}>
      <div className="bib">
        <header className="bib-head">
          <span className="bib-head__eyebrow"><Library size={16} aria-hidden="true" />Club</span>
          <h1>Biblioteca</h1>
          <p>Libros, manuales y videos del club.{puedeEditar ? ' Vos podés agregar, editar y borrar.' : ''}</p>
        </header>

        {aviso && <p className="bib-aviso" role="status">{aviso}</p>}

        {cargando ? (
          <div className="bib-state" role="status"><span className="bib-spinner" aria-hidden="true" />Cargando la biblioteca...</div>
        ) : error && !datos ? (
          <div className="bib-state">
            <p role="alert">{error}</p>
            <button type="button" className="bib-btn" onClick={() => { setCargando(true); recargar(); }}>
              <RefreshCw size={18} aria-hidden="true" />Intentar de nuevo
            </button>
          </div>
        ) : (
          <>
            <section className="bib-seccion" aria-labelledby="bib-libros">
              <div className="bib-seccion__head">
                <h2 id="bib-libros"><BookOpen size={20} aria-hidden="true" />Libros</h2>
                {puedeEditar && (
                  <div className="bib-seccion__acciones">
                    <button type="button" className="bib-btn bib-btn--quieto" onClick={() => setEditorCategorias('LIBROS')}>
                      <Tags size={17} aria-hidden="true" />Categorías
                    </button>
                    <button type="button" className="bib-btn bib-btn--primario" onClick={() => setFormLibro({})} disabled={categoriasLibros.length === 0}>
                      <Plus size={18} aria-hidden="true" />Agregar libro
                    </button>
                  </div>
                )}
              </div>

              <Filtros
                etiqueta="Categorías de libros"
                categorias={categoriasLibros}
                cuentas={cuentasLibros}
                total={libros.length}
                elegida={filtroLibrosValido}
                onElegir={setFiltroLibros}
              />

              {librosVisibles.length === 0 ? (
                <div className="bib-state bib-state--vacio">
                  <BookOpen size={22} aria-hidden="true" />
                  <p>
                    {filtroLibrosValido === null ? 'Todavía no hay libros.' : `Todavía no hay libros en ${categoriaPorId.get(filtroLibrosValido)?.nombre}.`}
                    {puedeEditar && ' Subilos con "Agregar libro".'}
                  </p>
                </div>
              ) : (
                <ul className="bib-libros">
                  {librosVisibles.map((libro) => {
                    const categoria = categoriaPorId.get(libro.categoria_id);
                    return (
                      <li key={libro.id} className="bib-libro">
                        <button
                          type="button"
                          className="bib-libro__abrir"
                          onClick={() => abrirLibro(libro)}
                          disabled={abriendo === libro.id}
                          aria-label={`Abrir ${libro.titulo}`}
                        >
                          <span className="bib-tapa" style={{ '--tapa': colorDeTapa.get(libro.categoria_id) || TAPAS[0] }} aria-hidden="true">
                            <span className="bib-tapa__titulo">{libro.titulo}</span>
                            <BookOpen className="bib-tapa__icono" size={18} />
                          </span>
                          <span className="bib-libro__titulo">{abriendo === libro.id ? 'Abriendo...' : libro.titulo}</span>
                        </button>
                        <span className="bib-libro__dato">{categoria?.nombre}{libro.tamano ? ` · ${pesoLegible(libro.tamano)}` : ''}</span>
                        {libro.descripcion && <p className="bib-libro__desc">{libro.descripcion}</p>}
                        <div className="bib-libro__acciones">
                          <button type="button" className="bib-icono" onClick={() => abrirLibro(libro, true)} aria-label={'Descargar ' + libro.titulo} title="Descargar">
                            <Download size={17} aria-hidden="true" />
                          </button>
                          {puedeEditar && (
                            <button type="button" className="bib-icono" onClick={() => setFormLibro(libro)} aria-label={'Editar ' + libro.titulo} title="Editar">
                              <Pencil size={17} aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section className="bib-seccion" aria-labelledby="bib-videos">
              <div className="bib-seccion__head">
                <h2 id="bib-videos"><Clapperboard size={20} aria-hidden="true" />Videoteca</h2>
                {puedeEditar && (
                  <div className="bib-seccion__acciones">
                    <button type="button" className="bib-btn bib-btn--quieto" onClick={() => setEditorCategorias('VIDEOS')}>
                      <Tags size={17} aria-hidden="true" />Categorías
                    </button>
                    <button type="button" className="bib-btn bib-btn--primario" onClick={() => setFormVideo({})} disabled={categoriasVideos.length === 0}>
                      <Plus size={18} aria-hidden="true" />Agregar video
                    </button>
                  </div>
                )}
              </div>

              <Filtros
                etiqueta="Categorías de videos"
                categorias={categoriasVideos}
                cuentas={cuentasVideos}
                total={videos.length}
                elegida={filtroVideosValido}
                onElegir={setFiltroVideos}
              />

              {videosVisibles.length === 0 ? (
                <div className="bib-state bib-state--vacio">
                  <Clapperboard size={22} aria-hidden="true" />
                  <p>
                    {filtroVideosValido === null ? 'Todavía no hay videos.' : `Todavía no hay videos en ${categoriaPorId.get(filtroVideosValido)?.nombre}.`}
                    {puedeEditar && ' Agregalos con el enlace de YouTube.'}
                  </p>
                </div>
              ) : (
                <ul className="bib-videos">
                  {videosVisibles.map((video) => (
                    <li key={video.id} className="bib-video">
                      <button type="button" className="bib-video__abrir" onClick={() => setVideoAbierto(video)} aria-label={'Ver ' + video.titulo}>
                        <span className="bib-video__miniatura">
                          <img src={miniaturaYoutube(video.youtube_id)} alt="" loading="lazy" />
                          <span className="bib-video__play" aria-hidden="true"><Play size={22} fill="currentColor" /></span>
                        </span>
                        <span className="bib-video__titulo">{video.titulo}</span>
                      </button>
                      <div className="bib-video__pie">
                        <span className="bib-libro__dato">{categoriaPorId.get(video.categoria_id)?.nombre}</span>
                        {puedeEditar && (
                          <button type="button" className="bib-icono" onClick={() => setFormVideo(video)} aria-label={'Editar ' + video.titulo} title="Editar">
                            <Pencil size={17} aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>

      {formLibro && (
        <FormLibro
          inicial={formLibro}
          categorias={categoriasLibros}
          onGuardado={libroGuardado}
          onBorrado={libroBorrado}
          onCerrar={() => setFormLibro(null)}
        />
      )}
      {formVideo && (
        <FormVideo
          inicial={formVideo}
          categorias={categoriasVideos}
          onGuardado={videoGuardado}
          onBorrado={videoBorrado}
          onCerrar={() => setFormVideo(null)}
        />
      )}
      {editorCategorias && (
        <EditorCategorias
          seccion={editorCategorias}
          categorias={editorCategorias === 'LIBROS' ? categoriasLibros : categoriasVideos}
          cuentas={editorCategorias === 'LIBROS' ? cuentasLibros : cuentasVideos}
          onCambio={recargar}
          onCerrar={() => setEditorCategorias(null)}
        />
      )}
      {videoAbierto && (
        <Reproductor video={videoAbierto} categoria={categoriaPorId.get(videoAbierto.categoria_id)} onCerrar={() => setVideoAbierto(null)} />
      )}
    </AppShell>
  );
}
