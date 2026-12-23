import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Medal, Plus, RefreshCw, Search, X } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import AppShell from '../components/AppShell';
import EscenaCategoria from '../components/EscenaCategoria';
import GrillaEspecialidades from '../components/GrillaEspecialidades';
import { obtenerPerfil } from '../services/authService';
import { obtenerEspecialidadesDeCategoria } from '../services/especialidadesService';
import { temaDeCategoria } from '../styles/temaEspecialidad';
import { filtrarEspecialidades } from '../utils/buscarEspecialidades';
import './EspecialidadesPage.css';

/** Una categoría: su ilustración arriba y sus especialidades ordenadas por código (EN001, EN002…). */
export default function EspecialidadesCategoriaPage() {
  const { sigla } = useParams();
  const [perfil, setPerfil] = useState(null);
  const [categoria, setCategoria] = useState(null);
  const [especialidades, setEspecialidades] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);
  const [busqueda, setBusqueda] = useState('');
  const [soloMias, setSoloMias] = useState(false);

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError('');
    setBusqueda('');
    setSoloMias(false);
    Promise.all([obtenerEspecialidadesDeCategoria(sigla), obtenerPerfil().catch(() => null)])
      .then(([datos, usuario]) => {
        if (!activo) return;
        setCategoria(datos.categoria);
        setEspecialidades(datos.especialidades);
        setPerfil(usuario);
      })
      .catch((fallo) => {
        if (activo) {
          setError(fallo?.response?.status === 404
            ? 'No encontramos esa categoría.'
            : fallo?.response?.data?.mensaje || 'No pudimos cargar la categoría. Revisá la conexión e intentá de nuevo.');
        }
      })
      .finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, [sigla, intento]);

  // Conquistadores, consejeros y dirección hacen especialidades; la secretaría solo consulta.
  const haceEspecialidades = ['CONQUISTADOR', 'CONSEJERO', 'DIRECTOR'].includes(perfil?.rol);
  const visibles = useMemo(
    () => filtrarEspecialidades(especialidades, { busqueda, soloMias }),
    [especialidades, busqueda, soloMias]
  );

  const volver = (
    <Link className="esp-volver" to="/especialidades" aria-label="Volver a las categorías">
      <ArrowLeft size={20} aria-hidden="true" />
    </Link>
  );

  if (cargando || error || !categoria) {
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
              <h1>No pudimos abrir la categoría</h1>
              <p role="alert">{error}</p>
              <div className="esp-acciones">
                <button type="button" className="esp-button" onClick={() => setIntento((actual) => actual + 1)}>
                  <RefreshCw size={18} aria-hidden="true" />Intentar de nuevo
                </button>
                <Link className="esp-link" to="/especialidades">Ver las categorías</Link>
              </div>
            </>
          )}
        </div>
      </AppShell>
    );
  }

  const tema = temaDeCategoria(categoria);
  const completadas = especialidades.filter((item) => item.completada).length;

  return (
    <AppShell perfil={perfil}>
      <div className="esp esp--categoria">
        <div className="esp-portada">
          <EscenaCategoria sigla={categoria.sigla} className="esp-portada__escena" />
          {volver}
        </div>

        <div className="esp-hoja">
          <header className="esp-head">
            <span className="esp-sigla" style={{ background: tema.color, color: tema.texto }}>{categoria.sigla}</span>
            <h1>{categoria.nombre}</h1>
            <p>
              {especialidades.length === 0
                ? 'Todavía no hay especialidades cargadas.'
                : haceEspecialidades
                  ? `${completadas} de ${especialidades.length} completadas · ordenadas por código`
                  : `${especialidades.length} ${especialidades.length === 1 ? 'especialidad' : 'especialidades'} · ordenadas por código`}
            </p>
            {perfil?.rol === 'DIRECTOR' && (
              <Link className="esp-editar" to={'/especialidades/nueva?categoria=' + categoria.sigla}>
                <Plus size={17} aria-hidden="true" />Agregar especialidad
              </Link>
            )}
          </header>

          {especialidades.length === 0 ? (
            <div className="esp-empty">
              <Medal size={22} aria-hidden="true" />
              <p>Cuando la dirección cargue las especialidades de {categoria.nombre}, las vas a ver acá.</p>
            </div>
          ) : (
            <>
              <div className="esp-tools">
                <label className="esp-search">
                  <Search size={18} aria-hidden="true" />
                  <span className="sr-only">Buscar en {categoria.nombre}</span>
                  <input
                    type="search"
                    placeholder={`Buscar en ${categoria.nombre}`}
                    value={busqueda}
                    onChange={(event) => setBusqueda(event.target.value)}
                  />
                  {busqueda && (
                    <button type="button" onClick={() => setBusqueda('')} aria-label="Borrar búsqueda">
                      <X size={16} aria-hidden="true" />
                    </button>
                  )}
                </label>
                {haceEspecialidades && (
                  <div className="esp-filter" role="group" aria-label="Mostrar">
                    <button type="button" className={soloMias ? '' : 'is-on'} aria-pressed={!soloMias} onClick={() => setSoloMias(false)}>
                      Todas
                    </button>
                    <button type="button" className={soloMias ? 'is-on' : ''} aria-pressed={soloMias} onClick={() => setSoloMias(true)}>
                      Las mías
                    </button>
                  </div>
                )}
              </div>

              {visibles.length === 0 ? (
                <div className="esp-empty">
                  <Search size={22} aria-hidden="true" />
                  <p>
                    {soloMias && !busqueda
                      ? 'Todavía no completaste ninguna de esta categoría.'
                      : `No encontramos especialidades con "${busqueda.trim()}".`}
                  </p>
                </div>
              ) : (
                <GrillaEspecialidades especialidades={visibles} />
              )}
            </>
          )}
        </div>
      </div>
    </AppShell>
  );
}
