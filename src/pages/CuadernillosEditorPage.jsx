import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookOpenCheck, ChevronDown, ChevronUp, NotebookPen, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react';
import AppShell from '../components/AppShell';
import { usePerfil } from '../hooks/usePerfil';
import {
  borrarRequisitoCuadernillo,
  borrarSeccionCuadernillo,
  crearRequisitoCuadernillo,
  crearSeccionCuadernillo,
  editarRequisitoCuadernillo,
  moverRequisitoCuadernillo,
  moverSeccionCuadernillo,
  obtenerCuadernilloParaEditar,
  obtenerCuadernillosParaEditar,
  renombrarSeccionCuadernillo
} from '../services/directorService';
import './CuadernillosEditorPage.css';

const mensajeError = (error, alternativo) => error?.response?.data?.mensaje || alternativo;
const TIPOS = [
  { valor: 'REGULAR', etiqueta: 'Regular' },
  { valor: 'AVANZADA', etiqueta: 'Avanzada' }
];
const cantidad = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
const totalRequisitos = (cuadernillo) => cuadernillo.secciones.reduce((suma, seccion) => suma + seccion.requisitos.length, 0);

/** Pregunta antes de borrar, en el mismo lugar. */
function Confirmar({ texto, onSi, onNo, ocupado }) {
  return (
    <div className="cue-confirmar" role="alertdialog" aria-label={texto}>
      <p>{texto}</p>
      <div>
        <button type="button" className="cue-btn cue-btn--peligro" onClick={onSi} disabled={ocupado}>{ocupado ? 'Borrando...' : 'Sí, borrar'}</button>
        <button type="button" className="cue-btn" onClick={onNo} disabled={ocupado}>No</button>
      </div>
    </div>
  );
}

/** Texto de un requisito o nombre de sección: se escribe y se guarda ahí mismo. */
function CampoTexto({ inicial = '', multilinea, etiqueta, ayuda, textoGuardar, onGuardar, onCancelar, permitirVarios = false }) {
  const ids = useId();
  const [valor, setValor] = useState(inicial);
  const [varios, setVarios] = useState(false);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const campo = useRef(null);

  useEffect(() => {
    campo.current?.focus();
  }, []);

  const enviar = async (evento) => {
    evento.preventDefault();
    const texto = valor.trim();
    if (!texto) {
      setError(multilinea ? 'Escribí el requisito.' : 'Escribí el nombre.');
      return;
    }
    const partes = varios ? texto.split(/\n+/).map((parte) => parte.trim()).filter(Boolean) : [texto];
    setGuardando(true);
    setError('');
    try {
      const seguir = await onGuardar(partes, { dejar: setValor });
      if (seguir) {
        setValor('');
        setVarios(false);
        campo.current?.focus();
      }
    } catch (fallo) {
      setError(mensajeError(fallo, 'No pudimos guardar. Probá de nuevo.'));
    } finally {
      setGuardando(false);
    }
  };

  const alTeclear = (evento) => {
    if (evento.key === 'Escape') onCancelar();
    if (!multilinea || varios) return;
    // En un requisito suelto, Enter guarda y Shift+Enter baja de renglón.
    if (evento.key === 'Enter' && !evento.shiftKey) enviar(evento);
  };

  return (
    <form className="cue-campo" onSubmit={enviar}>
      <label className="sr-only" htmlFor={`${ids}-texto`}>{etiqueta}</label>
      {multilinea ? (
        <textarea
          id={`${ids}-texto`}
          ref={campo}
          rows={varios ? 6 : 3}
          maxLength={varios ? undefined : 2000}
          value={valor}
          onChange={(evento) => setValor(evento.target.value)}
          onKeyDown={alTeclear}
          placeholder={varios ? 'Un requisito por renglón' : etiqueta}
          aria-describedby={ayuda ? `${ids}-ayuda` : undefined}
        />
      ) : (
        <input
          id={`${ids}-texto`}
          ref={campo}
          type="text"
          maxLength={150}
          value={valor}
          onChange={(evento) => setValor(evento.target.value)}
          onKeyDown={alTeclear}
          placeholder={etiqueta}
        />
      )}
      {permitirVarios && (
        <label className="cue-campo__varios">
          <input type="checkbox" checked={varios} onChange={(evento) => setVarios(evento.target.checked)} />
          Pegar varios a la vez (uno por renglón)
        </label>
      )}
      {ayuda && <p className="cue-campo__ayuda" id={`${ids}-ayuda`}>{ayuda}</p>}
      {error && <p className="cue-campo__error" role="alert">{error}</p>}
      <div className="cue-campo__acciones">
        <button type="submit" className="cue-btn cue-btn--primario cue-btn--chico" disabled={guardando}>
          {guardando ? 'Guardando...' : textoGuardar}
        </button>
        <button type="button" className="cue-btn cue-btn--quieto cue-btn--chico" onClick={onCancelar} disabled={guardando}>
          {permitirVarios ? 'Listo' : 'Cancelar'}
        </button>
      </div>
    </form>
  );
}

const AYUDA_LECTURA = 'Para una lectura bíblica escribí "Lectura bíblica:" y los capítulos, separando los libros con punto. Por ejemplo: Lectura bíblica: Génesis 1; 2; 4:1-16. Éxodo 3. Los chicos van a ver la lista para tildar.';

/** Botones chicos de una fila: subir, bajar, editar y borrar. */
function Acciones({ nombre, esPrimero, esUltimo, ocupado, onMover, onEditar, onBorrar }) {
  return (
    <div className="cue-acciones">
      <button type="button" className="cue-icono" onClick={() => onMover('arriba')} disabled={ocupado || esPrimero} aria-label={`Subir ${nombre}`} title="Subir">
        <ChevronUp size={18} aria-hidden="true" />
      </button>
      <button type="button" className="cue-icono" onClick={() => onMover('abajo')} disabled={ocupado || esUltimo} aria-label={`Bajar ${nombre}`} title="Bajar">
        <ChevronDown size={18} aria-hidden="true" />
      </button>
      <button type="button" className="cue-icono" onClick={onEditar} disabled={ocupado} aria-label={`Editar ${nombre}`} title="Editar">
        <Pencil size={17} aria-hidden="true" />
      </button>
      <button type="button" className="cue-icono cue-icono--borrar" onClick={onBorrar} disabled={ocupado} aria-label={`Borrar ${nombre}`} title="Borrar">
        <Trash2 size={17} aria-hidden="true" />
      </button>
    </div>
  );
}

function Requisito({ requisito, esPrimero, esUltimo, ocupado, ejecutar }) {
  const [editando, setEditando] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [borrando, setBorrando] = useState(false);
  const nombre = `el requisito ${requisito.numero_item}`;
  const lectura = requisito.referencias_lectura.length;

  if (editando) {
    return (
      <li className="cue-requisito is-editando">
        <span className="cue-requisito__numero" aria-hidden="true">{requisito.numero_item}</span>
        <CampoTexto
          inicial={requisito.descripcion}
          multilinea
          etiqueta={`Texto del requisito ${requisito.numero_item}`}
          ayuda={requisito.firmas > 0 ? `Los ${cantidad(requisito.firmas, 'chico que lo tiene firmado lo sigue', 'chicos que lo tienen firmado lo siguen')} teniendo.` : null}
          textoGuardar="Guardar"
          onGuardar={async ([texto]) => {
            await ejecutar(() => editarRequisitoCuadernillo(requisito.id, texto), 'Requisito corregido.', { lanzar: true });
            setEditando(false);
            return false;
          }}
          onCancelar={() => setEditando(false)}
        />
      </li>
    );
  }

  return (
    <li className="cue-requisito">
      <span className="cue-requisito__numero" aria-hidden="true">{requisito.numero_item}</span>
      <div className="cue-requisito__cuerpo">
        <p><span className="sr-only">{requisito.numero_item}. </span>{requisito.descripcion}</p>
        {(requisito.firmas > 0 || lectura > 0) && (
          <div className="cue-requisito__datos">
            {lectura > 0 && <span className="cue-dato cue-dato--lectura"><BookOpenCheck size={14} aria-hidden="true" />Lectura bíblica · {cantidad(lectura, 'pasaje', 'pasajes')}</span>}
            {requisito.firmas > 0 && <span className="cue-dato">Firmado por {cantidad(requisito.firmas, 'chico', 'chicos')}</span>}
          </div>
        )}
        {confirmando && (
          <Confirmar
            texto={requisito.firmas > 0
              ? `¿Borrar este requisito? ${requisito.firmas === 1 ? 'Un chico lo tiene firmado y pierde' : `${requisito.firmas} chicos lo tienen firmado y pierden`} esa firma.`
              : '¿Borrar este requisito?'}
            ocupado={borrando}
            onSi={async () => {
              setBorrando(true);
              const listo = await ejecutar(() => borrarRequisitoCuadernillo(requisito.id), 'Requisito borrado.');
              if (!listo) {
                setBorrando(false);
                setConfirmando(false);
              }
            }}
            onNo={() => setConfirmando(false)}
          />
        )}
      </div>
      <Acciones
        nombre={nombre}
        esPrimero={esPrimero}
        esUltimo={esUltimo}
        ocupado={ocupado}
        onMover={(direccion) => ejecutar(() => moverRequisitoCuadernillo(requisito.id, direccion))}
        onEditar={() => setEditando(true)}
        onBorrar={() => setConfirmando(true)}
      />
    </li>
  );
}

function Seccion({ seccion, esPrimera, esUltima, ocupado, ejecutar }) {
  const [renombrando, setRenombrando] = useState(false);
  const [agregando, setAgregando] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [borrando, setBorrando] = useState(false);
  const firmas = seccion.requisitos.reduce((suma, requisito) => suma + requisito.firmas, 0);
  const tituloId = useId();

  const avisoBorrado = () => {
    if (seccion.requisitos.length === 0) return `¿Borrar la sección "${seccion.nombre}"?`;
    const requisitos = cantidad(seccion.requisitos.length, 'requisito', 'requisitos');
    const extra = firmas > 0 ? ` y ${cantidad(firmas, 'firma', 'firmas')} de los chicos` : '';
    return `¿Borrar la sección "${seccion.nombre}"? Se borran también sus ${requisitos}${extra}.`;
  };

  return (
    <section className="cue-seccion" aria-labelledby={tituloId}>
      <header className="cue-seccion__head">
        {renombrando ? (
          <CampoTexto
            inicial={seccion.nombre}
            etiqueta="Nombre de la sección"
            textoGuardar="Guardar"
            onGuardar={async ([nombre]) => {
              await ejecutar(() => renombrarSeccionCuadernillo(seccion.id, nombre), 'Sección renombrada.', { lanzar: true });
              setRenombrando(false);
              return false;
            }}
            onCancelar={() => setRenombrando(false)}
          />
        ) : (
          <>
            <div className="cue-seccion__titulo">
              <h2 id={tituloId}>{seccion.nombre}</h2>
              <small>{seccion.requisitos.length === 0 ? 'Sin requisitos' : cantidad(seccion.requisitos.length, 'requisito', 'requisitos')}</small>
            </div>
            <Acciones
              nombre={`la sección ${seccion.nombre}`}
              esPrimero={esPrimera}
              esUltimo={esUltima}
              ocupado={ocupado}
              onMover={(direccion) => ejecutar(() => moverSeccionCuadernillo(seccion.id, direccion))}
              onEditar={() => setRenombrando(true)}
              onBorrar={() => setConfirmando(true)}
            />
          </>
        )}
      </header>

      {confirmando && (
        <Confirmar
          texto={avisoBorrado()}
          ocupado={borrando}
          onSi={async () => {
            setBorrando(true);
            const listo = await ejecutar(() => borrarSeccionCuadernillo(seccion.id), 'Sección borrada.');
            if (!listo) {
              setBorrando(false);
              setConfirmando(false);
            }
          }}
          onNo={() => setConfirmando(false)}
        />
      )}

      {seccion.requisitos.length > 0 && (
        <ol className="cue-requisitos">
          {seccion.requisitos.map((requisito, indice) => (
            <Requisito
              key={requisito.id}
              requisito={requisito}
              esPrimero={indice === 0}
              esUltimo={indice === seccion.requisitos.length - 1}
              ocupado={ocupado}
              ejecutar={ejecutar}
            />
          ))}
        </ol>
      )}

      {agregando ? (
        <div className="cue-agregar">
          <CampoTexto
            multilinea
            permitirVarios
            etiqueta="Nuevo requisito"
            ayuda={AYUDA_LECTURA}
            textoGuardar="Agregar"
            onGuardar={async (textos, { dejar }) => {
              // Uno por vez, para que queden en el mismo orden en que se pegaron.
              for (const [indice, texto] of textos.entries()) {
                const exito = indice === textos.length - 1
                  ? (textos.length > 1 ? `Agregaste ${cantidad(textos.length, 'requisito', 'requisitos')}.` : 'Requisito agregado.')
                  : null;
                try {
                  await ejecutar(() => crearRequisitoCuadernillo(seccion.id, texto), exito, { lanzar: true });
                } catch (error) {
                  // Quedan escritos solo los que faltan, así no se cargan dos veces.
                  if (indice > 0) dejar(textos.slice(indice).join('\n'));
                  throw error;
                }
              }
              return true;
            }}
            onCancelar={() => setAgregando(false)}
          />
        </div>
      ) : (
        <button type="button" className="cue-btn cue-btn--suave" onClick={() => setAgregando(true)} disabled={ocupado}>
          <Plus size={18} aria-hidden="true" />Agregar requisito
        </button>
      )}
    </section>
  );
}

/** Cuadernillos de clase: la dirección carga y corrige secciones y requisitos de cada clase. */
export default function CuadernillosEditorPage() {
  const perfil = usePerfil();
  const [parametros, setParametros] = useSearchParams();
  const [clases, setClases] = useState(null);
  const [errorLista, setErrorLista] = useState('');
  const [cuadernillo, setCuadernillo] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [errorCuadernillo, setErrorCuadernillo] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState({ texto: '', error: false });
  const [agregandoSeccion, setAgregandoSeccion] = useState(false);
  const temporizador = useRef(null);
  const editor = useRef(null);

  const claseId = Number(parametros.get('clase')) || null;
  const tipo = parametros.get('tipo') === 'AVANZADA' ? 'AVANZADA' : 'REGULAR';
  const clase = clases?.find((item) => item.id === claseId) || null;
  const cuadernilloId = clase?.cuadernillos.find((item) => item.tipo === tipo)?.id || null;

  const mostrarAviso = useCallback((texto, error = false) => {
    clearTimeout(temporizador.current);
    setAviso({ texto, error });
    if (!error) temporizador.current = setTimeout(() => setAviso({ texto: '', error: false }), 3500);
  }, []);

  useEffect(() => () => clearTimeout(temporizador.current), []);

  const cargarLista = useCallback(async () => {
    setErrorLista('');
    try {
      setClases(await obtenerCuadernillosParaEditar());
    } catch (error) {
      setErrorLista(mensajeError(error, 'No pudimos traer los cuadernillos.'));
    }
  }, []);

  useEffect(() => {
    cargarLista();
  }, [cargarLista]);

  const cargarCuadernillo = useCallback(async () => {
    if (!cuadernilloId) {
      setCuadernillo(null);
      return;
    }
    setCargando(true);
    setErrorCuadernillo('');
    try {
      setCuadernillo(await obtenerCuadernilloParaEditar(cuadernilloId));
    } catch (error) {
      setCuadernillo(null);
      setErrorCuadernillo(mensajeError(error, 'No pudimos traer el cuadernillo.'));
    } finally {
      setCargando(false);
    }
  }, [cuadernilloId]);

  useEffect(() => {
    setAgregandoSeccion(false);
    cargarCuadernillo();
  }, [cargarCuadernillo]);

  /** Guarda un cambio, pone el cuadernillo que devuelve el servidor y actualiza los totales de arriba. */
  const ejecutar = useCallback(async (accion, exito, { lanzar = false } = {}) => {
    setOcupado(true);
    try {
      const actualizado = await accion();
      setCuadernillo(actualizado);
      setClases((anteriores) => anteriores?.map((item) => ({
        ...item,
        cuadernillos: item.cuadernillos.map((cuad) => (cuad.id === actualizado.id
          ? { ...cuad, secciones: actualizado.secciones.length, requisitos: totalRequisitos(actualizado) }
          : cuad))
      })));
      if (exito) mostrarAviso(exito);
      return true;
    } catch (error) {
      if (lanzar) throw error;
      mostrarAviso(mensajeError(error, 'No pudimos guardar el cambio. Probá de nuevo.'), true);
      return false;
    } finally {
      setOcupado(false);
    }
  }, [mostrarAviso]);

  const elegir = (nuevaClase, nuevoTipo) => {
    setParametros({ clase: String(nuevaClase), tipo: nuevoTipo });
    // En el celular el editor queda abajo: lo acercamos.
    requestAnimationFrame(() => editor.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
  };

  return (
    <AppShell perfil={perfil}>
      <div className="cue">
        <header className="cue-head">
          <span className="cue-head__eyebrow"><NotebookPen size={16} aria-hidden="true" />Dirección</span>
          <h1>Cuadernillos</h1>
          <p>Elegí una clase para cargar o corregir sus requisitos. Los chicos y sus consejeros ven los cambios al instante.</p>
        </header>

        {errorLista ? (
          <div className="cue-estado">
            <p role="alert">{errorLista}</p>
            <button type="button" className="cue-btn" onClick={cargarLista}><RefreshCw size={18} aria-hidden="true" />Intentar de nuevo</button>
          </div>
        ) : !clases ? (
          <div className="cue-estado" role="status"><span className="cue-spinner" aria-hidden="true" />Cargando los cuadernillos...</div>
        ) : (
          <>
            <ul className="cue-clases" aria-label="Clases">
              {clases.map((item) => {
                const regular = item.cuadernillos.find((cuad) => cuad.tipo === 'REGULAR');
                const avanzada = item.cuadernillos.find((cuad) => cuad.tipo === 'AVANZADA');
                const total = (regular?.requisitos || 0) + (avanzada?.requisitos || 0);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`cue-clase${item.id === claseId ? ' is-activa' : ''}`}
                      style={{ '--cue-clase': item.color_insignia || 'var(--jc-pino)' }}
                      aria-pressed={item.id === claseId}
                      onClick={() => elegir(item.id, item.id === claseId ? tipo : 'REGULAR')}
                    >
                      <span className="cue-clase__color" aria-hidden="true" />
                      <strong>{item.nombre}</strong>
                      <small>{total === 0 ? 'Sin cargar' : `${regular?.requisitos || 0} regular · ${avanzada?.requisitos || 0} avanzada`}</small>
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="cue-editor" ref={editor}>
              {!clase ? (
                <p className="cue-estado cue-estado--guia">Tocá una clase para ver su cuadernillo.</p>
              ) : (
                <>
                  <div className="cue-editor__head" style={{ '--cue-clase': clase.color_insignia || 'var(--jc-pino)' }}>
                    <h2>{clase.nombre}</h2>
                    <div className="cue-tipos" role="group" aria-label="Tipo de cuadernillo">
                      {TIPOS.map(({ valor, etiqueta }) => {
                        const cuad = clase.cuadernillos.find((item) => item.tipo === valor);
                        return (
                          <button
                            key={valor}
                            type="button"
                            className={`cue-tipo${valor === tipo ? ' is-activo' : ''}`}
                            aria-pressed={valor === tipo}
                            onClick={() => elegir(clase.id, valor)}
                            disabled={!cuad}
                          >
                            {etiqueta}
                            <span>{cuad ? cuad.requisitos : 0}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {aviso.texto && (
                    <p className={`cue-aviso${aviso.error ? ' is-error' : ''}`} role={aviso.error ? 'alert' : 'status'}>{aviso.texto}</p>
                  )}

                  {!cuadernilloId ? (
                    <p className="cue-estado">Esta clase no tiene cuadernillo {tipo === 'REGULAR' ? 'regular' : 'avanzado'}.</p>
                  ) : cargando && !cuadernillo ? (
                    <div className="cue-estado" role="status"><span className="cue-spinner" aria-hidden="true" />Cargando el cuadernillo...</div>
                  ) : errorCuadernillo ? (
                    <div className="cue-estado">
                      <p role="alert">{errorCuadernillo}</p>
                      <button type="button" className="cue-btn" onClick={cargarCuadernillo}><RefreshCw size={18} aria-hidden="true" />Intentar de nuevo</button>
                    </div>
                  ) : cuadernillo && (
                    <>
                      {cuadernillo.secciones.length === 0 && (
                        <p className="cue-estado">
                          Este cuadernillo todavía está vacío. Empezá agregando una sección con el nombre que trae la tarjeta
                          {tipo === 'AVANZADA' ? ' (por ejemplo, el nombre de la clase avanzada)' : ' (por ejemplo, I. Generales)'}.
                        </p>
                      )}
                      {cuadernillo.secciones.map((seccion, indice) => (
                        <Seccion
                          key={seccion.id}
                          seccion={seccion}
                          esPrimera={indice === 0}
                          esUltima={indice === cuadernillo.secciones.length - 1}
                          ocupado={ocupado}
                          ejecutar={ejecutar}
                        />
                      ))}
                      {agregandoSeccion ? (
                        <div className="cue-agregar cue-agregar--seccion">
                          <CampoTexto
                            etiqueta="Nombre de la nueva sección"
                            textoGuardar="Agregar sección"
                            onGuardar={async ([nombre]) => {
                              await ejecutar(() => crearSeccionCuadernillo(cuadernillo.id, nombre), 'Sección agregada.', { lanzar: true });
                              setAgregandoSeccion(false);
                              return false;
                            }}
                            onCancelar={() => setAgregandoSeccion(false)}
                          />
                        </div>
                      ) : (
                        <button type="button" className="cue-btn cue-btn--seccion" onClick={() => setAgregandoSeccion(true)} disabled={ocupado}>
                          <Plus size={18} aria-hidden="true" />Agregar sección
                        </button>
                      )}
                    </>
                  )}
                </>
              )}
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
