import { useEffect, useMemo, useState } from 'react';
import { Medal, RefreshCw, Search, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import AppShell from '../components/AppShell';
import EscenaCategoria from '../components/EscenaCategoria';
import GrillaEspecialidades from '../components/GrillaEspecialidades';
import { obtenerPerfil } from '../services/authService';
import { obtenerCategoriasEspecialidad, obtenerEspecialidades } from '../services/especialidadesService';
import { temaDeCategoria } from '../styles/temaEspecialidad';
import { filtrarEspecialidades } from '../utils/buscarEspecialidades';
import './EspecialidadesPage.css';

function cantidad(numero, singular, plural) {
  return `${numero} ${numero === 1 ? singular : plural}`;
}

/** Especialidades: primero se elige la categoría (como en el manual); el buscador encuentra cualquiera por nombre o código. */
export default function EspecialidadesPage() {
  const [perfil, setPerfil] = useState(null);
  const [categorias, setCategorias] = useState([]);
  const [especialidades, setEspecialidades] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError('');
    Promise.all([obtenerCategoriasEspecialidad(), obtenerEspecialidades(), obtenerPerfil().catch(() => null)])
      .then(([listaCategorias, lista, usuario]) => {
        if (!activo) return;
        setCategorias(listaCategorias);
        setEspecialidades(lista);
        setPerfil(usuario);
      })
      .catch((fallo) => {
        if (activo) setError(fallo?.response?.data?.mensaje || 'No pudimos cargar las especialidades. Revisá la conexión e intentá de nuevo.');
      })
      .finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, [intento]);

  // Conquistadores, consejeros y dirección hacen especialidades; la secretaría solo consulta.
  const haceEspecialidades = ['CONQUISTADOR', 'CONSEJERO', 'DIRECTOR'].includes(perfil?.rol);
  const completadas = especialidades.filter((item) => item.completada).length;
  const buscando = busqueda.trim() !== '';
  const encontradas = useMemo(() => filtrarEspecialidades(especialidades, { busqueda }), [especialidades, busqueda]);

  if (cargando || error) {
    return (
      <AppShell perfil={perfil}>
        <div className="esp esp--state" role={cargando ? 'status' : undefined}>
          {cargando ? (
            <>
              <span className="esp-spinner" aria-hidden="true" />
              <p>Cargando especialidades...</p>
            </>
          ) : (
            <>
              <h1>No pudimos abrir las especialidades</h1>
              <p role="alert">{error}</p>
              <button type="button" className="esp-button" onClick={() => setIntento((actual) => actual + 1)}>
                <RefreshCw size={18} aria-hidden="true" />Intentar de nuevo
              </button>
            </>
          )}
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell perfil={perfil}>
      <div className="esp">
        <header className="esp-head">
          <p className="esp-head__eyebrow">Especialidades</p>
          <h1>Elegí una categoría</h1>
          <p>
            {haceEspecialidades && especialidades.length > 0
              ? completadas === 0
                ? 'Todavía no completaste ninguna. ¡Elegí la primera!'
                : `Completaste ${completadas} de ${especialidades.length}.`
              : 'Cada categoría tiene sus especialidades, como en el manual.'}
            {/* Los conquistadores tienen el medallero en la barra; consejeros y dirección, acá. */}
            {haceEspecialidades && perfil?.rol !== 'CONQUISTADOR' && (
              <> <Link className="esp-head__link" to="/medallero">Ver tu medallero</Link></>
            )}
          </p>
        </header>

        <div className="esp-tools">
          <label className="esp-search">
            <Search size={18} aria-hidden="true" />
            <span className="sr-only">Buscar especialidad</span>
            <input
              type="search"
              placeholder="Buscar por nombre o código (EN001)"
              value={busqueda}
              onChange={(event) => setBusqueda(event.target.value)}
            />
            {buscando && (
              <button type="button" onClick={() => setBusqueda('')} aria-label="Borrar búsqueda">
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </label>
        </div>

        {buscando ? (
          encontradas.length === 0 ? (
            <div className="esp-empty">
              <Search size={22} aria-hidden="true" />
              <p>No encontramos especialidades con "{busqueda.trim()}".</p>
            </div>
          ) : (
            <section aria-label="Resultados de la búsqueda">
              <p className="esp-resultados" role="status">{cantidad(encontradas.length, 'especialidad encontrada', 'especialidades encontradas')}</p>
              <GrillaEspecialidades especialidades={encontradas} />
            </section>
          )
        ) : categorias.length === 0 ? (
          <div className="esp-empty">
            <Medal size={22} aria-hidden="true" />
            <p>Todavía no hay categorías cargadas.</p>
          </div>
        ) : (
          <ul className="esp-categorias">
            {categorias.map((categoria) => {
              const tema = temaDeCategoria(categoria);
              return (
                <li key={categoria.id}>
                  <Link className="esp-categoria" to={'/especialidades/categoria/' + categoria.sigla}>
                    <span className="esp-categoria__escena">
                      <EscenaCategoria sigla={categoria.sigla} />
                      <span className="esp-sigla" style={{ background: tema.color, color: tema.texto }}>{categoria.sigla}</span>
                    </span>
                    <span className="esp-categoria__texto">
                      <strong>{categoria.nombre}</strong>
                      <small>
                        {categoria.total === 0
                          ? 'Próximamente'
                          : haceEspecialidades && categoria.completadas > 0
                            ? `${categoria.completadas} de ${categoria.total} completadas`
                            : cantidad(categoria.total, 'especialidad', 'especialidades')}
                      </small>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </AppShell>
  );
}
