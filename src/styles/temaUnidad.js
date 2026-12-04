// Cada unidad del club lleva el nombre de una piedra preciosa y toma su color.
// Si se crea una unidad con otro nombre, se le asigna uno de estos tonos de forma estable.

const PIEDRAS = {
  amatista: { color: '#7B4FB8', fondo: '#EEE7F7', tinta: '#5E3A92', pista: '#F0ECF5' },
  calcedonia: { color: '#5B87A6', fondo: '#E6EEF4', tinta: '#3D6480', pista: '#EBF1F5' },
  esmeralda: { color: '#12855A', fondo: '#E2F2EA', tinta: '#0E6B48', pista: '#E8F3ED' },
  rubi: { color: '#B83A4B', fondo: '#F7E6E8', tinta: '#922E3C', pista: '#F6ECEE' },
  zafiro: { color: '#2F5BB7', fondo: '#E5ECF8', tinta: '#244793', pista: '#ECF0F8' },
  topacio: { color: '#C98A1B', fondo: '#F8EFD9', tinta: '#8A5D0E', pista: '#F7F1E3' },
  jaspe: { color: '#A65B3A', fondo: '#F4E7E0', tinta: '#7E4229', pista: '#F5EDE8' }
};

const DE_RESPALDO = ['amatista', 'calcedonia', 'esmeralda', 'zafiro', 'topacio', 'rubi', 'jaspe'];

// "Sin unidad" y similares van en gris tranquilo.
const SIN_PIEDRA = { color: '#8A938D', fondo: '#EEF0EC', tinta: '#5E6963', pista: '#EEF0EC' };

const normalizar = (texto) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();

/** Colores de la piedra de una unidad: color, fondo, tinta (texto) y pista (fondo de la barra). */
export function piedraDeUnidad(unidad) {
  const nombre = typeof unidad === 'string' ? unidad : unidad?.nombre;
  if (!nombre || (typeof unidad === 'object' && unidad?.id == null)) return SIN_PIEDRA;
  const clave = normalizar(nombre);
  if (PIEDRAS[clave]) return PIEDRAS[clave];
  const suma = [...clave].reduce((total, letra) => total + letra.charCodeAt(0), 0);
  return PIEDRAS[DE_RESPALDO[suma % DE_RESPALDO.length]];
}
