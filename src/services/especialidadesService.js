import api from './api';

/** Categorías del manual en su orden, con cuántas especialidades tiene cada una y cuántas completó el usuario. */
export async function obtenerCategoriasEspecialidad() {
  const { data } = await api.get('/especialidades/categorias');
  return Array.isArray(data?.categorias) ? data.categorias : [];
}

/** Todas las especialidades, ordenadas por categoría y código. */
export async function obtenerEspecialidades() {
  const { data } = await api.get('/especialidades');
  return Array.isArray(data?.especialidades) ? data.especialidades : [];
}

/** Una categoría (por su sigla, por ejemplo EN) con sus especialidades ordenadas por código. */
export async function obtenerEspecialidadesDeCategoria(sigla) {
  const { data } = await api.get('/especialidades', { params: { categoria: sigla } });
  return {
    categoria: data?.categoria || null,
    especialidades: Array.isArray(data?.especialidades) ? data.especialidades : []
  };
}

export async function obtenerEspecialidad(id) {
  const { data } = await api.get('/especialidades/' + encodeURIComponent(id));
  return data;
}

// Parches que subió la dirección: el servidor los da con sesión, así que se bajan con axios.
// Por especialidad: { ruta, promesa }. La ruta lleva la versión, cada una se pide una sola vez.
const parches = new Map();

export const esParcheSubido = (insigniaUrl) => String(insigniaUrl || '').startsWith('/api/especialidades/');

/** URL local (blob:) de un parche subido, o null si falla. */
export function obtenerUrlParche(insigniaUrl) {
  const [clave] = insigniaUrl.split('?');
  const guardado = parches.get(clave);
  if (guardado?.ruta === insigniaUrl) return guardado.promesa;
  const promesa = api.get(insigniaUrl.replace(/^\/api/, ''), { responseType: 'blob' })
    .then(({ data }) => URL.createObjectURL(data))
    .catch(() => {
      parches.delete(clave);
      return null;
    });
  guardado?.promesa.then((url) => url && URL.revokeObjectURL(url));
  parches.set(clave, { ruta: insigniaUrl, promesa });
  return promesa;
}

// Editor (solo dirección). Los cambios devuelven la especialidad completa.

const ruta = (id, resto = '') => '/especialidades/' + encodeURIComponent(id) + resto;
const rutaPunto = (id, resto = '') => '/especialidades/puntos/' + encodeURIComponent(id) + resto;

export async function obtenerEspecialidadParaEditar(id) {
  const { data } = await api.get(ruta(id, '/editar'));
  return data.especialidad;
}

/** ficha: { nombre, categoria_id, codigo, nivel, anio, institucion, nota } */
export async function crearEspecialidad(ficha) {
  const { data } = await api.post('/especialidades', ficha);
  return data.especialidad;
}

export async function editarEspecialidad(id, ficha) {
  const { data } = await api.patch(ruta(id), ficha);
  return data.especialidad;
}

export async function borrarEspecialidad(id) {
  await api.delete(ruta(id));
}

/** punto: { pregunta, desarrollo } */
export async function crearPunto(id, punto) {
  const { data } = await api.post(ruta(id, '/puntos'), punto);
  return data.especialidad;
}

export async function editarPunto(puntoId, punto) {
  const { data } = await api.patch(rutaPunto(puntoId), punto);
  return data.especialidad;
}

export async function borrarPunto(puntoId) {
  const { data } = await api.delete(rutaPunto(puntoId));
  return data.especialidad;
}

/** direccion: 'arriba' o 'abajo'. */
export async function moverPunto(puntoId, direccion) {
  const { data } = await api.post(rutaPunto(puntoId, '/mover'), { direccion });
  return data.especialidad;
}

export async function cambiarParche(id, imagen) {
  const { data } = await api.put(ruta(id, '/parche'), imagen, { headers: { 'Content-Type': imagen.type } });
  return data.especialidad;
}

/** Quita el parche subido; si tenía el del manual, vuelve ese. */
export async function quitarParche(id) {
  const { data } = await api.delete(ruta(id, '/parche'));
  return data.especialidad;
}
