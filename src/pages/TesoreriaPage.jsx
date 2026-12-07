import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownLeft, ArrowUpRight, Minus, Plus, RefreshCw, Trash2, UserRound, Wallet } from 'lucide-react';
import AppShell from '../components/AppShell';
import { obtenerPerfil } from '../services/authService';
import { borrarMovimiento, crearMovimiento, editarMovimiento, obtenerTesoreria } from '../services/tesoreriaService';
import { fechaLarga, hoy } from '../utils/planillaMedica';
import { CATEGORIAS_SUGERIDAS, leerMonto, montoParaEditar, nombreDelMes, pesos } from '../utils/tesoreria';
import './TesoreriaPage.css';

const mensajeError = (error, alternativo) => error?.response?.data?.mensaje || alternativo;

/** Alta o corrección de un movimiento. En la corrección también se puede borrar. */
function FormMovimiento({ inicial, categorias, onGuardar, onBorrar, onCancelar }) {
  const ids = useId();
  const editando = Boolean(inicial.id);
  const [tipo, setTipo] = useState(inicial.tipo);
  const [monto, setMonto] = useState(editando ? montoParaEditar(inicial.monto) : '');
  const [concepto, setConcepto] = useState(inicial.concepto || '');
  const [categoria, setCategoria] = useState(inicial.categoria || '');
  const [fecha, setFecha] = useState(inicial.fecha || hoy());
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [confirmarBorrado, setConfirmarBorrado] = useState(false);
  const formulario = useRef(null);

  useEffect(() => {
    formulario.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, []);

  const sugerencias = useMemo(() => {
    const vistas = new Set();
    return [...categorias, ...CATEGORIAS_SUGERIDAS].filter((nombre) => {
      const clave = nombre.toLocaleLowerCase('es');
      if (vistas.has(clave)) return false;
      vistas.add(clave);
      return true;
    });
  }, [categorias]);

  const enviar = async (evento) => {
    evento.preventDefault();
    const numero = leerMonto(monto);
    if (numero === null) {
      setError('Escribí un monto mayor a cero, por ejemplo 1500 o 1.500,50.');
      return;
    }
    if (!concepto.trim()) {
      setError('Escribí en qué se usó o de dónde vino la plata.');
      return;
    }
    if (!fecha || fecha > hoy()) {
      setError('Elegí una fecha que no sea futura.');
      return;
    }

    const datos = { tipo, monto: numero.toFixed(2), concepto: concepto.trim(), categoria: categoria.trim() || null, fecha };
    let envio = datos;
    if (editando) {
      envio = {};
      if (datos.tipo !== inicial.tipo) envio.tipo = datos.tipo;
      if (Number(datos.monto) !== Number(inicial.monto)) envio.monto = datos.monto;
      if (datos.concepto !== inicial.concepto) envio.concepto = datos.concepto;
      if (datos.categoria !== (inicial.categoria || null)) envio.categoria = datos.categoria;
      if (datos.fecha !== inicial.fecha) envio.fecha = datos.fecha;
      if (Object.keys(envio).length === 0) {
        onCancelar();
        return;
      }
    }

    setGuardando(true);
    setError('');
    try {
      await onGuardar(envio, datos);
    } catch (fallo) {
      setError(mensajeError(fallo, 'No pudimos guardar el movimiento. Intentá de nuevo.'));
      setGuardando(false);
    }
  };

  const borrar = async () => {
    setGuardando(true);
    setError('');
    try {
      await onBorrar();
    } catch (fallo) {
      setError(mensajeError(fallo, 'No pudimos borrar el movimiento. Intentá de nuevo.'));
      setGuardando(false);
      setConfirmarBorrado(false);
    }
  };

  const esIngreso = tipo === 'INGRESO';

  return (
    <form ref={formulario} className={'te-form jc-ficha te-form--' + tipo.toLowerCase()} onSubmit={enviar} noValidate>
      <h2>{editando ? 'Corregir movimiento' : esIngreso ? 'Cargar un ingreso' : 'Cargar un gasto'}</h2>

      <div className="te-tipo" role="group" aria-label="Tipo de movimiento">
        <button type="button" className={esIngreso ? 'is-on' : ''} aria-pressed={esIngreso} onClick={() => setTipo('INGRESO')} disabled={guardando}>
          <Plus size={16} aria-hidden="true" />Ingreso
        </button>
        <button type="button" className={!esIngreso ? 'is-on' : ''} aria-pressed={!esIngreso} onClick={() => setTipo('EGRESO')} disabled={guardando}>
          <Minus size={16} aria-hidden="true" />Gasto
        </button>
      </div>

      <div className="te-campos">
        <label className="te-campo te-campo--monto" htmlFor={ids + 'monto'}>
          <span>Monto</span>
          <span className="te-monto">
            <span aria-hidden="true">$</span>
            <input
              id={ids + 'monto'}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0"
              value={monto}
              onChange={(evento) => setMonto(evento.target.value)}
              disabled={guardando}
              autoFocus
            />
          </span>
        </label>

        <label className="te-campo" htmlFor={ids + 'fecha'}>
          <span>Fecha</span>
          <input id={ids + 'fecha'} type="date" max={hoy()} value={fecha} onChange={(evento) => setFecha(evento.target.value)} disabled={guardando} />
        </label>

        <label className="te-campo te-campo--ancho" htmlFor={ids + 'concepto'}>
          <span>Concepto</span>
          <input
            id={ids + 'concepto'}
            type="text"
            maxLength={160}
            placeholder={esIngreso ? 'Ej.: Cuotas de diciembre' : 'Ej.: Compra de pañoletas'}
            value={concepto}
            onChange={(evento) => setConcepto(evento.target.value)}
            disabled={guardando}
          />
        </label>

        <label className="te-campo te-campo--ancho" htmlFor={ids + 'categoria'}>
          <span>Categoría <small>(opcional)</small></span>
          <input
            id={ids + 'categoria'}
            type="text"
            maxLength={40}
            list={ids + 'categorias'}
            placeholder="Cuotas, Salidas, Materiales…"
            value={categoria}
            onChange={(evento) => setCategoria(evento.target.value)}
            disabled={guardando}
          />
          <datalist id={ids + 'categorias'}>
            {sugerencias.map((nombre) => <option key={nombre} value={nombre} />)}
          </datalist>
        </label>
      </div>

      {error && <p className="te-error" role="alert">{error}</p>}

      <div className="te-form__acciones">
        <button type="submit" className="te-btn te-btn--primario" disabled={guardando}>
          {guardando && !confirmarBorrado ? 'Guardando...' : editando ? 'Guardar cambios' : esIngreso ? 'Cargar ingreso' : 'Cargar gasto'}
        </button>
        <button type="button" className="te-btn" onClick={onCancelar} disabled={guardando}>Cancelar</button>
        {editando && !confirmarBorrado && (
          <button type="button" className="te-btn te-btn--borrar" onClick={() => setConfirmarBorrado(true)} disabled={guardando}>
            <Trash2 size={16} aria-hidden="true" />Borrar
          </button>
        )}
      </div>

      {confirmarBorrado && (
        <div className="te-confirmar" role="alertdialog" aria-labelledby={ids + 'confirmar'}>
          <p id={ids + 'confirmar'}>¿Borrar este movimiento? El saldo se vuelve a calcular sin él.</p>
          <div>
            <button type="button" className="te-btn te-btn--peligro" onClick={borrar} disabled={guardando}>
              {guardando ? 'Borrando...' : 'Sí, borrar'}
            </button>
            <button type="button" className="te-btn" onClick={() => setConfirmarBorrado(false)} disabled={guardando}>No</button>
          </div>
        </div>
      )}
    </form>
  );
}

/** Un movimiento de la lista: tocarlo abre la corrección (si quien mira puede cargar). */
function FilaMovimiento({ movimiento, onAbrir }) {
  const ingreso = movimiento.tipo === 'INGRESO';
  const Icono = ingreso ? ArrowDownLeft : ArrowUpRight;
  const clase = 'te-mov te-mov--' + movimiento.tipo.toLowerCase();
  // Solo ver: la misma fila, sin abrir nada.
  const Contenedor = onAbrir ? 'button' : 'div';
  const props = onAbrir
    ? { type: 'button', className: clase, onClick: () => onAbrir(movimiento) }
    : { className: clase + ' te-mov--solo-ver' };
  return (
    <li>
      <Contenedor {...props}>
        <span className="te-mov__icono" aria-hidden="true"><Icono size={18} /></span>
        <span className="te-mov__que">
          <strong>{movimiento.concepto}</strong>
          <span>{[movimiento.categoria, fechaLarga(movimiento.fecha, true)].filter(Boolean).join(' · ')}</span>
        </span>
        <span className="te-mov__monto">
          <strong>{pesos(ingreso ? movimiento.monto : -movimiento.monto, { conSigno: true })}</strong>
          <small>Saldo {pesos(movimiento.saldo_despues)}</small>
        </span>
      </Contenedor>
    </li>
  );
}

/**
 * Tesorería del club: cuánta plata hay, lo que entró y lo que salió.
 * La carga el tesorero; la dirección la ve, y la carga solo mientras no haya tesorero.
 */
export default function TesoreriaPage() {
  const [perfil, setPerfil] = useState(null);
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);
  const [mes, setMes] = useState(null);
  const [formulario, setFormulario] = useState(null);
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    let activo = true;
    setError('');
    Promise.all([obtenerTesoreria(mes), obtenerPerfil().catch(() => null)])
      .then(([tesoreria, usuario]) => {
        if (!activo) return;
        setDatos(tesoreria);
        setPerfil(usuario);
      })
      .catch((fallo) => {
        if (activo) {
          setError(fallo?.response?.status === 403
            ? 'Solo la dirección y el tesorero pueden ver la tesorería.'
            : mensajeError(fallo, 'No pudimos cargar la tesorería. Revisá la conexión e intentá de nuevo.'));
        }
      })
      .finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, [mes, intento]);

  const recargar = () => setIntento((actual) => actual + 1);

  const abrirNuevo = (tipo) => {
    setAviso('');
    setFormulario({ tipo, fecha: hoy() });
  };

  const abrirEdicion = useCallback((movimiento) => {
    setAviso('');
    setFormulario(movimiento);
  }, []);

  const guardar = async (envio, completo) => {
    const editando = Boolean(formulario?.id);
    if (editando) await editarMovimiento(formulario.id, envio);
    else await crearMovimiento(envio);
    setFormulario(null);
    const tipo = completo.tipo === 'INGRESO' ? 'un ingreso' : 'un gasto';
    setAviso(editando ? 'Guardaste los cambios.' : `Cargaste ${tipo} de ${pesos(completo.monto)}.`);
    // Si el movimiento quedó en otro mes que el que se está mirando, se pasa a ese mes.
    if (mes && !completo.fecha.startsWith(mes)) setMes(completo.fecha.slice(0, 7));
    else recargar();
  };

  const borrar = async () => {
    await borrarMovimiento(formulario.id);
    setFormulario(null);
    setAviso('Borraste el movimiento.');
    recargar();
  };

  // Con "Todo", la lista va separada por mes.
  const grupos = useMemo(() => {
    if (!datos) return [];
    const porMes = [];
    datos.movimientos.forEach((movimiento) => {
      const clave = movimiento.fecha.slice(0, 7);
      const ultimo = porMes[porMes.length - 1];
      if (ultimo && ultimo.mes === clave) ultimo.movimientos.push(movimiento);
      else porMes.push({ mes: clave, movimientos: [movimiento] });
    });
    return porMes;
  }, [datos]);

  const contenido = () => {
    if (cargando) {
      return <div className="te-state" role="status"><span className="te-spinner" aria-hidden="true" />Cargando la tesorería...</div>;
    }
    if (error && !datos) {
      return (
        <div className="te-state">
          <p role="alert">{error}</p>
          <button type="button" className="te-btn" onClick={recargar}><RefreshCw size={18} aria-hidden="true" />Intentar de nuevo</button>
        </div>
      );
    }

    const { saldo, periodo, meses, categorias, movimientos, tesorero } = datos;
    const puedeCargar = datos.puede_cargar === true;
    const balance = periodo.ingresos - periodo.egresos;
    const esDirector = perfil?.rol === 'DIRECTOR';

    return (
      <>
        <section className={saldo < 0 ? 'te-saldo is-negativo' : 'te-saldo'} aria-labelledby="te-saldo-titulo">
          <span id="te-saldo-titulo" className="te-saldo__titulo">Plata del club</span>
          <strong className="te-saldo__monto">{pesos(saldo)}</strong>
          <span className="te-saldo__nota">{saldo < 0 ? 'La caja está en negativo.' : 'Saldo de todos los movimientos cargados.'}</span>
          {puedeCargar && (
            <div className="te-saldo__acciones">
              <button type="button" className="te-accion" onClick={() => abrirNuevo('INGRESO')}>
                <Plus size={18} aria-hidden="true" />Ingreso
              </button>
              <button type="button" className="te-accion" onClick={() => abrirNuevo('EGRESO')}>
                <Minus size={18} aria-hidden="true" />Gasto
              </button>
            </div>
          )}
        </section>

        {esDirector && (
          <p className="te-quien">
            <UserRound size={16} aria-hidden="true" />
            {tesorero
              ? <span>Los movimientos los carga <strong>{tesorero.nombre_completo}</strong>, el tesorero. Vos los ves.</span>
              : <span>Todavía no hay tesorero, así que cargás vos. Lo nombrás en <Link to="/usuarios">Usuarios</Link>.</span>}
          </p>
        )}

        {formulario && puedeCargar && (
          <FormMovimiento
            key={formulario.id || 'nuevo-' + formulario.tipo}
            inicial={formulario}
            categorias={categorias}
            onGuardar={guardar}
            onBorrar={borrar}
            onCancelar={() => setFormulario(null)}
          />
        )}

        {aviso && <p className="te-aviso" role="status">{aviso}</p>}
        {error && <p className="te-error" role="alert">{error}</p>}

        {meses.length > 0 && (
          <div className="te-meses" role="group" aria-label="Elegir el mes">
            <button type="button" className={mes === null ? 'is-on' : ''} aria-pressed={mes === null} onClick={() => setMes(null)}>Todo</button>
            {meses.map((item) => (
              <button key={item.mes} type="button" className={mes === item.mes ? 'is-on' : ''} aria-pressed={mes === item.mes} onClick={() => setMes(item.mes)}>
                {nombreDelMes(item.mes, true)}
              </button>
            ))}
          </div>
        )}

        {meses.length > 0 && (
          <dl className="te-totales">
            <div><dt>Entró</dt><dd className="te-ingreso">{pesos(periodo.ingresos)}</dd></div>
            <div><dt>Salió</dt><dd className="te-egreso">{pesos(periodo.egresos)}</dd></div>
            <div><dt>{mes ? 'Balance del mes' : 'Balance'}</dt><dd className={balance < 0 ? 'te-egreso' : 'te-ingreso'}>{pesos(balance, { conSigno: true })}</dd></div>
          </dl>
        )}

        {movimientos.length === 0 ? (
          <div className="te-state te-state--vacio">
            <Wallet size={24} aria-hidden="true" />
            <p>
              {mes
                ? 'No hay movimientos en ' + nombreDelMes(mes) + '.'
                : puedeCargar ? 'Todavía no hay movimientos. Cargá el primero con Ingreso o Gasto.' : 'Todavía no hay movimientos.'}
            </p>
          </div>
        ) : (
          grupos.map((grupo) => (
            <section key={grupo.mes} className="te-grupo" aria-label={nombreDelMes(grupo.mes)}>
              {!mes && <h2 className="te-grupo__titulo">{nombreDelMes(grupo.mes)}</h2>}
              <ul className="te-lista">
                {grupo.movimientos.map((movimiento) => (
                  <FilaMovimiento key={movimiento.id} movimiento={movimiento} onAbrir={puedeCargar ? abrirEdicion : null} />
                ))}
              </ul>
            </section>
          ))
        )}
      </>
    );
  };

  return (
    <AppShell perfil={perfil}>
      <div className="te">
        <header className="te-head">
          <span className="te-head__eyebrow">
            <Wallet size={16} aria-hidden="true" />{perfil?.rol === 'DIRECTOR' ? 'Dirección' : 'Tesorero'}
          </span>
          <h1>Tesorería</h1>
          <p>
            La plata del club: lo que entra y lo que sale.
            {datos?.puede_cargar ? ' Tocá un movimiento para corregirlo.' : ''}
          </p>
        </header>
        {contenido()}
      </div>
    </AppShell>
  );
}
