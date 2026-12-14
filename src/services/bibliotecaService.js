import api from './api';

// Biblioteca (libros en PDF) y videoteca (videos de YouTube) del club.
// La ve cualquiera con cuenta; cargan la dirección y el secretario.

export const TAMANO_MAXIMO_LIBRO = 15 * 1024 * 1024;

export async function obtenerBiblioteca() {
  const { data } = await api.get('/biblioteca');
  return {
    puedeEditar: data?.puede_editar === true,
    categorias: Array.isArray(data?.categorias) ? data.categorias : [],
    libros: Array.isArray(data?.libros) ? data.libros : [],
    videos: Array.isArray(data?.videos) ? data.videos : []
  };
}

/** Descarga el PDF y devuelve una URL local (blob:). Quien la pide la libera con URL.revokeObjectURL. */
export async function obtenerUrlLibro(id) {
  const { data } = await api.get('/biblioteca/libros/' + encodeURIComponent(id) + '/archivo', { responseType: 'blob' });
  return URL.createObjectURL(new Blob([data], { type: 'application/pdf' }));
}

export async function subirLibro({ archivo, titulo, categoriaId, descripcion }) {
  const esPdf = archivo?.type === 'application/pdf' || /\.pdf$/i.test(archivo?.name || '');
  if (!esPdf) throw new Error('El libro tiene que ser un PDF.');
  if (archivo.size > TAMANO_MAXIMO_LIBRO) throw new Error('El PDF pesa más de 15 MB. Probá con una versión comprimida.');

  const params = { titulo, categoria_id: categoriaId };
  if (descripcion) params.descripcion = descripcion;
  const { data } = await api.post('/biblioteca/libros', archivo, {
    headers: { 'Content-Type': 'application/pdf' },
    params
  });
  return data.libro;
}

// Portadas ya descargadas, por libro: { version, promesa }. Cada una se pide una sola vez.
const portadas = new Map();

/** URL local (blob:) de la portada del libro, o null si no tiene o falla. */
export function obtenerUrlPortada(id, version) {
  if (!id || version === null || version === undefined) return Promise.resolve(null);
  const guardada = portadas.get(id);
  if (guardada && guardada.version === version) return guardada.promesa;

  const promesa = api.get('/biblioteca/libros/' + encodeURIComponent(id) + '/portada', { responseType: 'blob', params: { v: version } })
    .then(({ data }) => URL.createObjectURL(data))
    .catch(() => null);
  if (guardada) guardada.promesa.then((url) => url && URL.revokeObjectURL(url));
  portadas.set(id, { version, promesa });
  return promesa;
}

/** Cambia la portada (un JPEG ya achicado). Devuelve el libro actualizado. */
export async function cambiarPortada(id, imagen) {
  const { data } = await api.put('/biblioteca/libros/' + encodeURIComponent(id) + '/portada', imagen, {
    headers: { 'Content-Type': imagen.type || 'image/jpeg' }
  });
  return data.libro;
}

export async function quitarPortada(id) {
  const { data } = await api.delete('/biblioteca/libros/' + encodeURIComponent(id) + '/portada');
  return data.libro;
}

/** El PDF como Blob (para armar la portada de un libro que ya estaba subido). */
export async function obtenerPdfLibro(id) {
  const { data } = await api.get('/biblioteca/libros/' + encodeURIComponent(id) + '/archivo', { responseType: 'blob' });
  return data;
}

export async function editarLibro(id, cambios) {
  const { data } = await api.patch('/biblioteca/libros/' + encodeURIComponent(id), cambios);
  return data.libro;
}

export async function borrarLibro(id) {
  await api.delete('/biblioteca/libros/' + encodeURIComponent(id));
}

export async function agregarVideo(video) {
  const { data } = await api.post('/biblioteca/videos', video);
  return data.video;
}

export async function editarVideo(id, cambios) {
  const { data } = await api.patch('/biblioteca/videos/' + encodeURIComponent(id), cambios);
  return data.video;
}

export async function borrarVideo(id) {
  await api.delete('/biblioteca/videos/' + encodeURIComponent(id));
}

export async function crearCategoria(seccion, nombre) {
  const { data } = await api.post('/biblioteca/categorias', { seccion, nombre });
  return data.categoria;
}

export async function renombrarCategoria(id, nombre) {
  const { data } = await api.patch('/biblioteca/categorias/' + encodeURIComponent(id), { nombre });
  return data.categoria;
}

export async function borrarCategoria(id) {
  await api.delete('/biblioteca/categorias/' + encodeURIComponent(id));
}

/**
 * El identificador de un enlace de YouTube (watch, youtu.be, shorts, live o embed), o null.
 * El back hace la misma cuenta; acá sirve para mostrar la miniatura antes de guardar.
 */
export function idDeYoutube(texto) {
  const valor = typeof texto === 'string' ? texto.trim() : '';
  if (/^[\w-]{11}$/.test(valor)) return valor;
  let url;
  try {
    url = new URL(/^https?:\/\//i.test(valor) ? valor : 'https://' + valor);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase().replace(/^(www\.|m\.|music\.)/, '');
  let id = null;
  if (host === 'youtu.be') id = url.pathname.split('/')[1];
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    if (url.pathname === '/watch') id = url.searchParams.get('v');
    else id = url.pathname.match(/^\/(?:embed|shorts|live|v)\/([^/?#]+)/)?.[1] || null;
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

export const miniaturaYoutube = (id) => `https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`;
export const enlaceYoutube = (id) => `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`;
