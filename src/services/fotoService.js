import api from './api';

// Lado de la foto guardada. Alcanza para verse nítida en el avatar más grande (64 px)
// en pantallas de alta densidad, y pesa pocos KB.
const LADO = 320;
const CALIDAD = 0.85;

// Fotos ya descargadas, por usuario: { version, url } o una promesa en curso.
// Así cada foto se pide una sola vez aunque aparezca en varias pantallas.
const cache = new Map();

/**
 * Devuelve una URL local (blob:) con la foto del usuario, o null si no tiene
 * o no hay permiso para verla. `version` es la foto_version que manda la API.
 */
export function obtenerFotoUrl(usuarioId, version) {
  if (!usuarioId || !version) return Promise.resolve(null);

  const guardada = cache.get(usuarioId);
  if (guardada && guardada.version === version) return guardada.promesa;

  const promesa = api.get(`/usuarios/${usuarioId}/foto`, { responseType: 'blob', params: { v: version } })
    .then(({ data }) => URL.createObjectURL(data))
    .catch(() => null);

  // La URL de la versión anterior ya no se va a usar.
  if (guardada) guardada.promesa.then((url) => url && URL.revokeObjectURL(url));
  cache.set(usuarioId, { version, promesa });
  return promesa;
}

/** Recorta la imagen al centro en un cuadrado de 320x320 y la pasa a JPEG. */
async function prepararFoto(archivo) {
  let imagen;
  try {
    // from-image respeta la rotación que guardan las fotos del celular.
    imagen = await createImageBitmap(archivo, { imageOrientation: 'from-image' });
  } catch {
    throw new Error('No pudimos leer esa imagen. Probá con una foto JPG o PNG.');
  }

  const lado = Math.min(imagen.width, imagen.height);
  const canvas = document.createElement('canvas');
  canvas.width = LADO;
  canvas.height = LADO;
  const contexto = canvas.getContext('2d');
  // Fondo blanco por si la imagen tiene partes transparentes (JPEG no las admite).
  contexto.fillStyle = '#fff';
  contexto.fillRect(0, 0, LADO, LADO);
  contexto.imageSmoothingQuality = 'high';
  contexto.drawImage(
    imagen,
    (imagen.width - lado) / 2, (imagen.height - lado) / 2, lado, lado,
    0, 0, LADO, LADO
  );
  imagen.close?.();

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('No pudimos preparar la foto.'))),
      'image/jpeg',
      CALIDAD
    );
  });
}

/** Sube la foto propia y devuelve la nueva foto_version. */
export async function subirFoto(archivo) {
  if (!archivo?.type?.startsWith('image/')) {
    throw new Error('Elegí un archivo de imagen.');
  }
  const foto = await prepararFoto(archivo);
  const { data } = await api.put('/auth/me/foto', foto, { headers: { 'Content-Type': 'image/jpeg' } });
  return data.foto_version;
}

/** Quita la foto propia. */
export async function borrarFoto() {
  await api.delete('/auth/me/foto');
}
