import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Clapperboard, Library, Plus, RefreshCw, Search, Tags, X } from 'lucide-react';
import AppShell from '../components/AppShell';
import EscenaBiblioteca from '../components/EscenaBiblioteca';
import {
  EditorCategorias,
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

const sinAcentos = (texto = '') => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const contarPorCategoria = (items) => {
  const cuentas = new Map();
  for (const item of items) cuentas.set(item.categoria_id, (cuentas.get(item.categoria_id) || 0) + 1);
  return cuentas;
};

/** Tarjetas de las categorías de una sección, con su ilustración (como en especialidades). */
function GrillaCategorias({ categorias, cuentas, seccion }) {
  const ruta = seccion === 'LIBROS' ? 'libros' : 'videos';
  return (
    <ul className="bib-categorias">
      {categorias.map((categoria) => {
        const total = cuentas.get(categoria.id) || 0;
        return (
          <li key={categoria.id}>
            <Link className="bib-categoria" to={`/biblioteca/${ruta}/${categoria.id}`}>
              <span className="bib-categoria__escena">
                <EscenaBiblioteca categoria={categoria} />
              </span>
              <span className="bib-categoria__texto">
                <strong>{categoria.nombre}</strong>
                <small>
                  {total === 0
                    ? 'Próximamente'
                    : seccion === 'LIBROS' ? cantidad(total, 'libro', 'libros') : cantidad(total, 'video', 'videos')}
                </small>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Biblioteca: arriba las categorías de libros y abajo las de videos; el buscador encuentra cualquiera. */
export default function BibliotecaPage() {
  const perfil = usePerfil();
  const { datos, cargando, error, recargar, reintentar } = useBiblioteca();
  const [aviso, mostrarAviso] = useAviso();
  const [abriendo, abrirLibro] = useAbrirLibro(mostrarAviso);
  const [busqueda, setBusqueda] = useState('');
  const [formLibro, setFormLibro] = useState(null);
  const [formVideo, setFormVideo] = useState(null);
  const [editorCategorias, setEditorCategorias] = useState(null);
  const [videoAbierto, setVideoAbierto] = useState(null);

  const categorias = useMemo(() => datos?.categorias || [], [datos]);
  const libros = useMemo(() => datos?.libros || [], [datos]);
  const videos = useMemo(() => datos?.videos || [], [datos]);
  const categoriasLibros = useMemo(() => categorias.filter((categoria) => categoria.seccion === 'LIBROS'), [categorias]);
  const categoriasVideos = useMemo(() => categorias.filter((categoria) => categoria.seccion === 'VIDEOS'), [categorias]);
  const categoriaPorId = useMemo(() => new Map(categorias.map((categoria) => [categoria.id, categoria])), [categorias]);
  const colorDe = useMemo(() => coloresDeTapa(categoriasLibros), [categoriasLibros]);
  const cuentasLibros = useMemo(() => contarPorCategoria(libros), [libros]);
  const cuentasVideos = useMemo(() => contarPorCategoria(videos), [videos]);
  const puedeEditar = datos?.puedeEditar === true;
  // La videoteca sin categorías ni videos solo la ve quien la puede armar.
  const hayVideoteca = categoriasVideos.length > 0 || videos.length > 0;
  const mostrarVideoteca = hayVideoteca || puedeEditar;

  const buscando = busqueda.trim() !== '';
  const coincide = (item) => {
    const palabras = sinAcentos(busqueda).split(/\s+/).filter(Boolean);
    const texto = sinAcentos(`${item.titulo} ${item.descripcion || ''} ${categoriaPorId.get(item.categoria_id)?.nombre || ''}`);
    return palabras.every((palabra) => texto.includes(palabra));
  };
  const librosEncontrados = buscando ? libros.filter(coincide) : [];
  const videosEncontrados = buscando ? videos.filter(coincide) : [];

  const alGuardarLibro = (libro, editado, sinPortada) => {
    setFormLibro(null);
    mostrarAviso(sinPortada
      ? 'El libro se guardó, pero no pudimos guardar la portada. Probá de nuevo desde Editar.'
      : editado ? 'Guardaste los cambios del libro.' : `Subiste "${libro.titulo}".`);
    recargar();
  };
  const alGuardarVideo = (video, editado) => {
    setFormVideo(null);
    mostrarAviso(editado ? 'Guardaste los cambios del video.' : `Agregaste "${video.titulo}".`);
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
      <div className="bib">
        <header className="bib-head">
          <span className="bib-head__eyebrow"><Library size={16} aria-hidden="true" />Club</span>
          <h1>Biblioteca</h1>
          <p>{hayVideoteca ? 'Elegí una categoría para ver los libros y los videos del club.' : 'Elegí una categoría para ver los libros del club.'}</p>
        </header>

        {aviso && <p className="bib-aviso" role="status">{aviso}</p>}

        {cargando ? (
          <div className="bib-state" role="status"><span className="bib-spinner" aria-hidden="true" />Cargando la biblioteca...</div>
        ) : error && !datos ? (
          <div className="bib-state">
            <p role="alert">{error}</p>
            <button type="button" className="bib-btn" onClick={reintentar}><RefreshCw size={18} aria-hidden="true" />Intentar de nuevo</button>
          </div>
        ) : (
          <>
            <label className="bib-buscar">
              <Search size={18} aria-hidden="true" />
              <span className="sr-only">Buscar en la biblioteca</span>
              <input type="search" placeholder={hayVideoteca ? 'Buscar un libro o un video' : 'Buscar un libro'} value={busqueda} onChange={(event) => setBusqueda(event.target.value)} />
              {buscando && (
                <button type="button" onClick={() => setBusqueda('')} aria-label="Borrar búsqueda"><X size={16} aria-hidden="true" /></button>
              )}
            </label>

            {buscando ? (
              <section className="bib-seccion" aria-label="Resultados de la búsqueda">
                {librosEncontrados.length === 0 && videosEncontrados.length === 0 ? (
                  <div className="bib-state bib-state--vacio">
                    <Search size={22} aria-hidden="true" />
                    <p>No encontramos nada con &quot;{busqueda.trim()}&quot;.</p>
                  </div>
                ) : (
                  <>
                    <p className="bib-resultados" role="status">
                      {[
                        librosEncontrados.length > 0 && cantidad(librosEncontrados.length, 'libro', 'libros'),
                        videosEncontrados.length > 0 && cantidad(videosEncontrados.length, 'video', 'videos')
                      ].filter(Boolean).join(' y ')}
                    </p>
                    {librosEncontrados.length > 0 && (
                      <ul className="bib-libros">
                        {librosEncontrados.map((libro) => (
                          <TarjetaLibro
                            key={libro.id}
                            libro={libro}
                            categoria={categoriaPorId.get(libro.categoria_id)}
                            color={colorDe.get(libro.categoria_id)}
                            mostrarCategoria
                            puedeEditar={puedeEditar}
                            abriendo={abriendo}
                            onAbrir={abrirLibro}
                            onEditar={setFormLibro}
                          />
                        ))}
                      </ul>
                    )}
                    {videosEncontrados.length > 0 && (
                      <ul className="bib-videos">
                        {videosEncontrados.map((video) => (
                          <TarjetaVideo
                            key={video.id}
                            video={video}
                            categoria={categoriaPorId.get(video.categoria_id)}
                            mostrarCategoria
                            puedeEditar={puedeEditar}
                            onVer={setVideoAbierto}
                            onEditar={setFormVideo}
                          />
                        ))}
                      </ul>
                    )}
                  </>
                )}
              </section>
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
                  {categoriasLibros.length === 0 ? (
                    <div className="bib-state bib-state--vacio"><BookOpen size={22} aria-hidden="true" /><p>Todavía no hay categorías de libros.</p></div>
                  ) : (
                    <GrillaCategorias categorias={categoriasLibros} cuentas={cuentasLibros} seccion="LIBROS" />
                  )}
                </section>

                {mostrarVideoteca && (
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
                  {categoriasVideos.length === 0 ? (
                    <div className="bib-state bib-state--vacio">
                      <Clapperboard size={22} aria-hidden="true" />
                      <p>La videoteca todavía está vacía y los chicos no la ven. Cuando quieran sumar videos, creá una categoría desde <strong>Categorías</strong>.</p>
                    </div>
                  ) : (
                    <GrillaCategorias categorias={categoriasVideos} cuentas={cuentasVideos} seccion="VIDEOS" />
                  )}
                </section>
                )}
              </>
            )}
          </>
        )}
      </div>

      {formLibro && (
        <FormLibro inicial={formLibro} categorias={categoriasLibros} colorDe={colorDe} onGuardado={alGuardarLibro} onBorrado={alBorrar} onCerrar={() => setFormLibro(null)} />
      )}
      {formVideo && (
        <FormVideo inicial={formVideo} categorias={categoriasVideos} onGuardado={alGuardarVideo} onBorrado={alBorrar} onCerrar={() => setFormVideo(null)} />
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
