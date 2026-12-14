import { useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Clapperboard, Plus, RefreshCw, Search, X } from 'lucide-react';
import AppShell from '../components/AppShell';
import EscenaBiblioteca from '../components/EscenaBiblioteca';
import {
  FormLibro,
  FormVideo,
  Reproductor,
  TarjetaLibro,
  TarjetaVideo,
  cantidad,
  coloresDeTapa,
  useAbrirLibro,
  useAviso,
  useBiblioteca
} from '../components/BibliotecaPiezas';
import { usePerfil } from '../hooks/usePerfil';
import './BibliotecaPage.css';

const SECCIONES = { libros: 'LIBROS', videos: 'VIDEOS' };
const sinAcentos = (texto = '') => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Una categoría de la biblioteca: la ilustración arriba y los libros (con sus portadas) o los videos. */
export default function BibliotecaCategoriaPage() {
  const { seccion: ruta, id } = useParams();
  const seccion = SECCIONES[ruta];
  const categoriaId = Number(id);
  const perfil = usePerfil();
  const { datos, cargando, error, recargar, reintentar } = useBiblioteca();
  const [aviso, mostrarAviso] = useAviso();
  const [abriendo, abrirLibro] = useAbrirLibro(mostrarAviso);
  const [busqueda, setBusqueda] = useState('');
  const [formLibro, setFormLibro] = useState(null);
  const [formVideo, setFormVideo] = useState(null);
  const [videoAbierto, setVideoAbierto] = useState(null);

  const categorias = useMemo(() => datos?.categorias || [], [datos]);
  const categoria = categorias.find((item) => item.id === categoriaId && item.seccion === seccion) || null;
  const categoriasLibros = useMemo(() => categorias.filter((item) => item.seccion === 'LIBROS'), [categorias]);
  const categoriasVideos = useMemo(() => categorias.filter((item) => item.seccion === 'VIDEOS'), [categorias]);
  const colorDe = useMemo(() => coloresDeTapa(categoriasLibros), [categoriasLibros]);
  const esLibros = seccion === 'LIBROS';
  const items = useMemo(
    () => (esLibros ? datos?.libros || [] : datos?.videos || []).filter((item) => item.categoria_id === categoriaId),
    [datos, esLibros, categoriaId]
  );
  const palabras = sinAcentos(busqueda).split(/\s+/).filter(Boolean);
  const visibles = palabras.length === 0
    ? items
    : items.filter((item) => {
      const texto = sinAcentos(`${item.titulo} ${item.descripcion || ''}`);
      return palabras.every((palabra) => texto.includes(palabra));
    });
  const puedeEditar = datos?.puedeEditar === true;

  if (!seccion) return <Navigate to="/biblioteca" replace />;

  const volver = (
    <Link className="bib-volver" to="/biblioteca" aria-label="Volver a la biblioteca">
      <ArrowLeft size={20} aria-hidden="true" />
    </Link>
  );

  if (cargando || (error && !datos) || !categoria) {
    return (
      <AppShell perfil={perfil}>
        <div className="bib bib--estado" role={cargando ? 'status' : undefined}>
          {cargando ? (
            <><span className="bib-spinner" aria-hidden="true" /><p>Cargando...</p></>
          ) : (
            <>
              <h1>No pudimos abrir la categoría</h1>
              <p role="alert">{error || 'No encontramos esa categoría. Puede que la hayan borrado o renombrado.'}</p>
              <div className="bib-estado__acciones">
                {error && <button type="button" className="bib-btn" onClick={reintentar}><RefreshCw size={18} aria-hidden="true" />Intentar de nuevo</button>}
                <Link className="bib-link" to="/biblioteca">Volver a la biblioteca</Link>
              </div>
            </>
          )}
        </div>
      </AppShell>
    );
  }

  const alGuardar = (item, editado, sinPortada) => {
    setFormLibro(null);
    setFormVideo(null);
    if (sinPortada) mostrarAviso('El libro se guardó, pero no pudimos guardar la portada. Probá de nuevo desde Editar.');
    else if (item.categoria_id !== categoriaId) mostrarAviso(`"${item.titulo}" quedó en otra categoría.`);
    else mostrarAviso(editado ? 'Guardaste los cambios.' : `Agregaste "${item.titulo}".`);
    recargar();
  };
  const alBorrar = (item) => {
    setFormLibro(null);
    setFormVideo(null);
    mostrarAviso(`Borraste "${item.titulo}".`);
    recargar();
  };

  return (
    <AppShell perfil={perfil}>
      <div className="bib bib--categoria">
        <div className="bib-portada">
          <EscenaBiblioteca categoria={categoria} className="bib-portada__escena" />
          {volver}
        </div>

        <div className="bib-hoja">
          <header className="bib-hoja__head">
            <div>
              <span className="bib-head__eyebrow">
                {esLibros ? <BookOpen size={16} aria-hidden="true" /> : <Clapperboard size={16} aria-hidden="true" />}
                {esLibros ? 'Biblioteca' : 'Videoteca'}
              </span>
              <h1>{categoria.nombre}</h1>
              <p>
                {items.length === 0
                  ? esLibros ? 'Todavía no hay libros.' : 'Todavía no hay videos.'
                  : esLibros ? `${cantidad(items.length, 'libro', 'libros')} · tocá uno para abrirlo` : `${cantidad(items.length, 'video', 'videos')} · tocá uno para verlo`}
              </p>
            </div>
            {puedeEditar && (
              <button
                type="button"
                className="bib-btn bib-btn--primario bib-hoja__agregar"
                onClick={() => (esLibros ? setFormLibro({ categoria_id: categoriaId }) : setFormVideo({ categoria_id: categoriaId }))}
              >
                <Plus size={18} aria-hidden="true" />{esLibros ? 'Agregar libro' : 'Agregar video'}
              </button>
            )}
          </header>

          {aviso && <p className="bib-aviso" role="status">{aviso}</p>}

          {items.length > 6 && (
            <label className="bib-buscar">
              <Search size={18} aria-hidden="true" />
              <span className="sr-only">Buscar en {categoria.nombre}</span>
              <input type="search" placeholder={`Buscar en ${categoria.nombre}`} value={busqueda} onChange={(event) => setBusqueda(event.target.value)} />
              {busqueda && <button type="button" onClick={() => setBusqueda('')} aria-label="Borrar búsqueda"><X size={16} aria-hidden="true" /></button>}
            </label>
          )}

          {items.length === 0 ? (
            <div className="bib-state bib-state--vacio">
              {esLibros ? <BookOpen size={22} aria-hidden="true" /> : <Clapperboard size={22} aria-hidden="true" />}
              <p>
                {puedeEditar
                  ? esLibros ? 'Subí el primero con "Agregar libro".' : 'Agregá el primero con el enlace de YouTube.'
                  : esLibros ? 'Cuando la dirección suba libros acá, los vas a ver.' : 'Cuando la dirección agregue videos acá, los vas a ver.'}
              </p>
            </div>
          ) : visibles.length === 0 ? (
            <div className="bib-state bib-state--vacio"><Search size={22} aria-hidden="true" /><p>No encontramos nada con &quot;{busqueda.trim()}&quot;.</p></div>
          ) : esLibros ? (
            <ul className="bib-libros">
              {visibles.map((libro) => (
                <TarjetaLibro
                  key={libro.id}
                  libro={libro}
                  categoria={categoria}
                  color={colorDe.get(libro.categoria_id)}
                  puedeEditar={puedeEditar}
                  abriendo={abriendo}
                  onAbrir={abrirLibro}
                  onEditar={setFormLibro}
                />
              ))}
            </ul>
          ) : (
            <ul className="bib-videos">
              {visibles.map((video) => (
                <TarjetaVideo key={video.id} video={video} categoria={categoria} puedeEditar={puedeEditar} onVer={setVideoAbierto} onEditar={setFormVideo} />
              ))}
            </ul>
          )}
        </div>
      </div>

      {formLibro && (
        <FormLibro inicial={formLibro} categorias={categoriasLibros} colorDe={colorDe} onGuardado={alGuardar} onBorrado={alBorrar} onCerrar={() => setFormLibro(null)} />
      )}
      {formVideo && (
        <FormVideo inicial={formVideo} categorias={categoriasVideos} onGuardado={alGuardar} onBorrado={alBorrar} onCerrar={() => setFormVideo(null)} />
      )}
      {videoAbierto && <Reproductor video={videoAbierto} categoria={categoria} onCerrar={() => setVideoAbierto(null)} />}
    </AppShell>
  );
}
