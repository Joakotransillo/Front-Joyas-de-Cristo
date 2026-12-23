import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ArrowLeft, ImageUp, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import AppShell from '../components/AppShell';
import { Acciones, Confirmar, cantidad, mensajeError } from '../components/EditorPiezas';
import Parche from '../components/Parche';
import { usePerfil } from '../hooks/usePerfil';
import {
  borrarEspecialidad,
  borrarPunto,
  cambiarParche,
  crearEspecialidad,
  crearPunto,
  editarEspecialidad,
  editarPunto,
  moverPunto,
  obtenerCategoriasEspecialidad,
  obtenerEspecialidadParaEditar,
  obtenerEspecialidadesDeCategoria,
  quitarParche
} from '../services/especialidadesService';
import { separarPuntos } from '../utils/buscarEspecialidades';
import { prepararParche } from '../utils/imagenes';
import './EspecialidadEditorPage.css';

const AYUDA_PUNTO = 'Para los incisos empezá el renglón con a), b), c)… y para las viñetas con un guion.';

/** El código que sigue al más alto de la categoría (EN123 → EN124), o null si no quedan números. */
function siguienteCodigo(sigla, especialidades) {
  const numeros = especialidades.map((item) => Number(String(item.codigo || '').slice(sigla.length))).filter(Number.isInteger);
  const siguiente = Math.max(0, ...numeros) + 1;
  return siguiente > 999 ? null : sigla + String(siguiente).padStart(3, '0');
}

/** Los datos de la hoja del manual: nombre, categoría, código, nivel, año, institución y nota. */
function FormFicha({ especialidad, categorias, siglaInicial, onGuardar }) {
  const ids = useId();
  const [ficha, setFicha] = useState(() => ({
    nombre: especialidad?.nombre || '',
    categoria_id: String(especialidad?.categoria_id || categorias.find((item) => item.sigla === siglaInicial)?.id || ''),
    codigo: especialidad?.codigo || '',
    nivel: String(especialidad?.nivel || ''),
    anio: String(especialidad?.anio || ''),
    institucion: especialidad?.institucion || '',
    nota: especialidad?.nota || ''
  }));
  const [sugerido, setSugerido] = useState(null);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const sigla = categorias.find((item) => String(item.id) === ficha.categoria_id)?.sigla || '';

  useEffect(() => {
    setSugerido(null);
    if (!sigla) return undefined;
    let activo = true;
    obtenerEspecialidadesDeCategoria(sigla)
      .then((datos) => { if (activo) setSugerido(siguienteCodigo(sigla, datos.especialidades)); })
      .catch(() => {});
    return () => { activo = false; };
  }, [sigla]);

  const cambiar = (campo) => (evento) => {
    const { value } = evento.target;
    setError('');
    setFicha((actual) => ({ ...actual, [campo]: value }));
  };

  const enviar = async (evento) => {
    evento.preventDefault();
    if (!ficha.nombre.trim()) return setError('Escribí el nombre de la especialidad.');
    if (!ficha.categoria_id) return setError('Elegí la categoría.');
    setGuardando(true);
    setError('');
    try {
      await onGuardar({ ...ficha, categoria_id: Number(ficha.categoria_id) });
    } catch (fallo) {
      setError(mensajeError(fallo, 'No pudimos guardar. Probá de nuevo.'));
    } finally {
      setGuardando(false);
    }
    return undefined;
  };

  const faltaUsarSugerido = sugerido && ficha.codigo.trim().toUpperCase().slice(0, sigla.length) !== sigla;

  return (
    <form className="cue-seccion cue-campo ese-ficha" onSubmit={enviar} noValidate>
      <h2>Datos de la especialidad</h2>
      <label htmlFor={`${ids}-nombre`}>Nombre</label>
      <input id={`${ids}-nombre`} type="text" maxLength={100} value={ficha.nombre} onChange={cambiar('nombre')} />

      <div className="ese-fila">
        <div>
          <label htmlFor={`${ids}-categoria`}>Categoría</label>
          <select id={`${ids}-categoria`} value={ficha.categoria_id} onChange={cambiar('categoria_id')}>
            <option value="">Elegí una</option>
            {categorias.map((item) => <option key={item.id} value={item.id}>{item.sigla} · {item.nombre}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor={`${ids}-codigo`}>Código <small>(opcional)</small></label>
          <input id={`${ids}-codigo`} type="text" maxLength={8} autoCapitalize="characters" placeholder={sigla ? `${sigla}001` : 'EN001'} value={ficha.codigo} onChange={cambiar('codigo')} />
          {faltaUsarSugerido && (
            <button type="button" className="ese-sugerido" onClick={() => setFicha((actual) => ({ ...actual, codigo: sugerido }))}>
              Usar {sugerido}, el siguiente libre
            </button>
          )}
        </div>
      </div>

      <div className="ese-fila">
        <div>
          <label htmlFor={`${ids}-nivel`}>Nivel de destreza <small>(opcional)</small></label>
          <select id={`${ids}-nivel`} value={ficha.nivel} onChange={cambiar('nivel')}>
            <option value="">Sin nivel</option>
            {[1, 2, 3].map((nivel) => <option key={nivel} value={nivel}>{nivel}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor={`${ids}-anio`}>Año <small>(opcional)</small></label>
          <input id={`${ids}-anio`} type="text" inputMode="numeric" maxLength={4} value={ficha.anio} onChange={cambiar('anio')} />
        </div>
      </div>

      <label htmlFor={`${ids}-institucion`}>Institución de origen <small>(opcional)</small></label>
      <input id={`${ids}-institucion`} type="text" maxLength={120} value={ficha.institucion} onChange={cambiar('institucion')} />

      <label htmlFor={`${ids}-nota`}>Nota <small>(opcional, sale arriba de los puntos)</small></label>
      <textarea id={`${ids}-nota`} rows={2} maxLength={4000} value={ficha.nota} onChange={cambiar('nota')} />

      {error && <p className="cue-campo__error" role="alert">{error}</p>}
      <div className="cue-campo__acciones">
        <button type="submit" className="cue-btn cue-btn--primario" disabled={guardando}>
          {guardando ? 'Guardando...' : especialidad ? 'Guardar los datos' : 'Crear y seguir con los puntos'}
        </button>
      </div>
    </form>
  );
}

/** Escribir un punto (y su desarrollo), o pegar la lista numerada completa cuando es uno nuevo. */
function FormPunto({ inicial = null, onGuardar, onCancelar }) {
  const ids = useId();
  const [pregunta, setPregunta] = useState(inicial?.pregunta || '');
  const [desarrollo, setDesarrollo] = useState(inicial?.desarrollo || '');
  const [lista, setLista] = useState(false);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const campo = useRef(null);
  const separados = lista ? separarPuntos(pregunta) : [];

  useEffect(() => { campo.current?.focus(); }, []);

  const enviar = async (evento) => {
    evento.preventDefault();
    const puntos = lista
      ? separados.map((texto) => ({ pregunta: texto, desarrollo: null }))
      : [{ pregunta: pregunta.trim(), desarrollo: desarrollo.trim() || null }];
    if (!puntos[0]?.pregunta) return setError('Escribí el punto.');
    setGuardando(true);
    setError('');
    let cargados = 0;
    try {
      // De a uno, para que queden en el mismo orden.
      for (const punto of puntos) {
        await onGuardar(punto, cargados === puntos.length - 1 ? puntos.length : 0);
        cargados += 1;
      }
      if (!inicial) {
        setPregunta('');
        setDesarrollo('');
        setLista(false);
        campo.current?.focus();
      }
    } catch (fallo) {
      // Si falló a mitad de la lista, quedan escritos solo los que faltan, numerados para volver a separarlos.
      if (cargados > 0) setPregunta(puntos.slice(cargados).map((punto, indice) => `${indice + 1}. ${punto.pregunta}`).join('\n'));
      setError(mensajeError(fallo, 'No pudimos guardar. Probá de nuevo.'));
    } finally {
      setGuardando(false);
    }
    return undefined;
  };

  return (
    <form className="cue-campo" onSubmit={enviar} onKeyDown={(evento) => { if (evento.key === 'Escape') onCancelar(); }}>
      <label className="ese-etiqueta" htmlFor={`${ids}-punto`}>{lista ? 'Lista de puntos' : 'Punto'}</label>
      <textarea
        id={`${ids}-punto`}
        ref={campo}
        rows={lista ? 10 : 4}
        maxLength={lista ? undefined : 5000}
        placeholder={lista ? '1. Primer punto\na) un inciso\n2. Segundo punto' : 'Texto del punto'}
        value={pregunta}
        onChange={(evento) => setPregunta(evento.target.value)}
        aria-describedby={`${ids}-ayuda`}
      />
      <p className="cue-campo__ayuda" id={`${ids}-ayuda`}>{lista ? 'Cada punto tiene que empezar con su número: 1., 2., 3. ' : ''}{AYUDA_PUNTO}</p>
      {!inicial && (
        <label className="cue-campo__varios">
          <input type="checkbox" checked={lista} onChange={(evento) => setLista(evento.target.checked)} />
          Pegar la lista completa, con los números
        </label>
      )}
      {!lista && (
        <>
          <label className="ese-etiqueta" htmlFor={`${ids}-desarrollo`}>Desarrollo <small>(opcional, solo lo ven consejeros y dirección)</small></label>
          <textarea id={`${ids}-desarrollo`} rows={3} maxLength={10000} value={desarrollo} onChange={(evento) => setDesarrollo(evento.target.value)} />
        </>
      )}
      {error && <p className="cue-campo__error" role="alert">{error}</p>}
      <div className="cue-campo__acciones">
        <button type="submit" className="cue-btn cue-btn--primario cue-btn--chico" disabled={guardando}>
          {guardando ? 'Guardando...' : inicial ? 'Guardar' : separados.length > 1 ? `Agregar ${separados.length} puntos` : 'Agregar'}
        </button>
        <button type="button" className="cue-btn cue-btn--quieto cue-btn--chico" onClick={onCancelar} disabled={guardando}>
          {inicial ? 'Cancelar' : 'Listo'}
        </button>
      </div>
    </form>
  );
}

function Punto({ punto, esPrimero, esUltimo, ocupado, ejecutar }) {
  const [editando, setEditando] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [borrando, setBorrando] = useState(false);

  if (editando) {
    return (
      <li className="cue-requisito is-editando">
        <span className="cue-requisito__numero" aria-hidden="true">{punto.numero}</span>
        <FormPunto
          inicial={punto}
          onGuardar={async (cambios) => {
            await ejecutar(() => editarPunto(punto.id, cambios), 'Punto corregido.', { lanzar: true });
            setEditando(false);
          }}
          onCancelar={() => setEditando(false)}
        />
      </li>
    );
  }

  return (
    <li className="cue-requisito">
      <span className="cue-requisito__numero" aria-hidden="true">{punto.numero}</span>
      <div className="cue-requisito__cuerpo">
        <p><span className="sr-only">{punto.numero}. </span>{punto.pregunta}</p>
        {punto.desarrollo && <div className="cue-requisito__datos"><span className="cue-dato cue-dato--lectura">Con desarrollo</span></div>}
        {confirmando && (
          <Confirmar
            texto="¿Borrar este punto?"
            ocupado={borrando}
            onSi={async () => {
              setBorrando(true);
              if (!await ejecutar(() => borrarPunto(punto.id), 'Punto borrado.')) {
                setBorrando(false);
                setConfirmando(false);
              }
            }}
            onNo={() => setConfirmando(false)}
          />
        )}
      </div>
      <Acciones
        nombre={`el punto ${punto.numero}`}
        esPrimero={esPrimero}
        esUltimo={esUltimo}
        ocupado={ocupado}
        onMover={(direccion) => ejecutar(() => moverPunto(punto.id, direccion))}
        onEditar={() => setEditando(true)}
        onBorrar={() => setConfirmando(true)}
      />
    </li>
  );
}

function EditorParche({ especialidad, ocupado, ejecutar, mostrarAviso }) {
  const [preparando, setPreparando] = useState(false);
  const elegir = async (evento) => {
    const [archivo] = evento.target.files;
    evento.target.value = '';
    if (!archivo) return;
    setPreparando(true);
    try {
      const imagen = await prepararParche(archivo);
      await ejecutar(() => cambiarParche(especialidad.id, imagen), 'Parche guardado.');
    } catch (fallo) {
      mostrarAviso(fallo.message, true);
    } finally {
      setPreparando(false);
    }
  };

  return (
    <section className="cue-seccion ese-parche" aria-labelledby="ese-parche">
      <Parche especialidad={especialidad} tamano={108} />
      <div>
        <h2 id="ese-parche">Parche</h2>
        <p>{especialidad.parche_subido ? 'Se ve la foto que subiste.' : especialidad.insignia_url ? 'Se ve el del manual.' : 'Todavía no tiene foto.'} Queda mejor con fondo transparente.</p>
        <div className="cue-campo__acciones">
          <label className={`cue-btn cue-btn--chico ese-archivo${ocupado || preparando ? ' is-ocupado' : ''}`}>
            <ImageUp size={17} aria-hidden="true" />{preparando ? 'Subiendo...' : especialidad.insignia_url ? 'Cambiar foto' : 'Subir foto'}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={elegir} disabled={ocupado || preparando} />
          </label>
          {especialidad.parche_subido && (
            <button type="button" className="cue-btn cue-btn--quieto cue-btn--chico" disabled={ocupado || preparando} onClick={() => ejecutar(() => quitarParche(especialidad.id), 'Quitaste la foto.')}>
              Quitar la que subí
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

/** Crear o corregir una especialidad: sus datos, el parche y los puntos (solo dirección). */
export default function EspecialidadEditorPage() {
  const { id } = useParams();
  const [parametros] = useSearchParams();
  const navegar = useNavigate();
  const perfil = usePerfil();
  const [categorias, setCategorias] = useState(null);
  const [especialidad, setEspecialidad] = useState(null);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);
  const [ocupado, setOcupado] = useState(false);
  const [agregando, setAgregando] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [aviso, setAviso] = useState({ texto: '', error: false });
  const temporizador = useRef(null);

  const mostrarAviso = useCallback((texto, esError = false) => {
    clearTimeout(temporizador.current);
    setAviso({ texto, error: esError });
    temporizador.current = setTimeout(() => setAviso({ texto: '', error: false }), esError ? 8000 : 3500);
  }, []);
  useEffect(() => () => clearTimeout(temporizador.current), []);

  useEffect(() => {
    let activo = true;
    setError('');
    setEspecialidad(null);
    Promise.all([obtenerCategoriasEspecialidad(), id ? obtenerEspecialidadParaEditar(id) : null])
      .then(([lista, datos]) => {
        if (!activo) return;
        setCategorias(lista);
        setEspecialidad(datos);
        // Recién creada: ya queda abierto el campo para cargar los puntos.
        setAgregando(Boolean(datos) && datos.puntos.length === 0);
      })
      .catch((fallo) => { if (activo) setError(mensajeError(fallo, 'No pudimos traer la especialidad.')); });
    return () => { activo = false; };
  }, [id, intento]);

  /** Guarda un cambio y muestra la especialidad como quedó en el servidor. */
  const ejecutar = useCallback(async (accion, exito, { lanzar = false } = {}) => {
    setOcupado(true);
    try {
      setEspecialidad(await accion());
      if (exito) mostrarAviso(exito);
      return true;
    } catch (fallo) {
      if (lanzar) throw fallo;
      mostrarAviso(mensajeError(fallo, 'No pudimos guardar el cambio. Probá de nuevo.'), true);
      return false;
    } finally {
      setOcupado(false);
    }
  }, [mostrarAviso]);

  const guardarFicha = async (ficha) => {
    if (id) return ejecutar(() => editarEspecialidad(id, ficha), 'Datos guardados.', { lanzar: true });
    const creada = await crearEspecialidad(ficha);
    navegar('/especialidades/' + creada.id + '/editar', { replace: true });
    return true;
  };

  const borrar = async () => {
    setOcupado(true);
    try {
      await borrarEspecialidad(id);
      navegar('/especialidades/categoria/' + especialidad.categoria_sigla, { replace: true });
    } catch (fallo) {
      mostrarAviso(mensajeError(fallo, 'No pudimos borrar la especialidad.'), true);
      setConfirmando(false);
      setOcupado(false);
    }
  };

  const lista = !error && categorias && (!id || String(especialidad?.id) === id);
  const sigla = parametros.get('categoria') || '';
  const volverA = id ? '/especialidades/' + id : sigla ? '/especialidades/categoria/' + sigla : '/especialidades';
  const puntos = especialidad?.puntos || [];

  return (
    <AppShell perfil={perfil}>
      <div className="cue ese">
        <Link className="ese-volver" to={volverA}><ArrowLeft size={18} aria-hidden="true" />{id ? 'Ver la ficha' : 'Volver'}</Link>
        <header className="cue-head">
          <h1>{id ? especialidad?.nombre || 'Editar especialidad' : 'Nueva especialidad'}</h1>
          <p>{id ? 'Los cambios se ven al instante en la ficha.' : 'Primero cargá los datos. Después seguís con los puntos y el parche.'}</p>
        </header>

        {aviso.texto && <p className={`cue-aviso${aviso.error ? ' is-error' : ''}`} role={aviso.error ? 'alert' : 'status'}>{aviso.texto}</p>}

        {error ? (
          <div className="cue-estado">
            <p role="alert">{error}</p>
            <button type="button" className="cue-btn" onClick={() => setIntento((actual) => actual + 1)}><RefreshCw size={18} aria-hidden="true" />Intentar de nuevo</button>
          </div>
        ) : !lista ? (
          <div className="cue-estado" role="status"><span className="cue-spinner" aria-hidden="true" />Cargando...</div>
        ) : (
          <>
            <FormFicha key={id || 'nueva'} especialidad={especialidad} categorias={categorias} siglaInicial={sigla} onGuardar={guardarFicha} />
            {especialidad && (
              <>
                <EditorParche especialidad={especialidad} ocupado={ocupado} ejecutar={ejecutar} mostrarAviso={mostrarAviso} />

                <section className="cue-seccion" aria-labelledby="ese-puntos">
                  <div className="cue-seccion__titulo">
                    <h2 id="ese-puntos">Puntos</h2>
                    <small>{puntos.length === 0 ? 'Sin puntos' : cantidad(puntos.length, 'punto', 'puntos')}</small>
                  </div>
                  {puntos.length > 0 && (
                    <ol className="cue-requisitos">
                      {puntos.map((punto, indice) => (
                        <Punto key={punto.id} punto={punto} esPrimero={indice === 0} esUltimo={indice === puntos.length - 1} ocupado={ocupado} ejecutar={ejecutar} />
                      ))}
                    </ol>
                  )}
                  {agregando ? (
                    <div className="cue-agregar">
                      <FormPunto
                        onGuardar={(punto, total) => ejecutar(
                          () => crearPunto(id, punto),
                          total > 1 ? `Agregaste ${total} puntos.` : total === 1 ? 'Punto agregado.' : null,
                          { lanzar: true }
                        )}
                        onCancelar={() => setAgregando(false)}
                      />
                    </div>
                  ) : (
                    <button type="button" className="cue-btn cue-btn--suave" onClick={() => setAgregando(true)} disabled={ocupado}>
                      <Plus size={18} aria-hidden="true" />Agregar punto
                    </button>
                  )}
                </section>

                {confirmando ? (
                  <Confirmar
                    texto={especialidad.aprobadas > 0
                      ? `¿Borrar ${especialidad.nombre}? ${especialidad.aprobadas === 1 ? 'Una persona la tiene aprobada y la pierde' : `${especialidad.aprobadas} personas la tienen aprobada y la pierden`}.`
                      : `¿Borrar ${especialidad.nombre} con todos sus puntos?`}
                    ocupado={ocupado}
                    onSi={borrar}
                    onNo={() => setConfirmando(false)}
                  />
                ) : (
                  <button type="button" className="cue-btn cue-btn--quieto ese-borrar" onClick={() => setConfirmando(true)} disabled={ocupado}>
                    <Trash2 size={17} aria-hidden="true" />Borrar la especialidad
                  </button>
                )}
              </>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
