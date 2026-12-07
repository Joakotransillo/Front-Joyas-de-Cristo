import api from './api';

// Planilla médica escaneada de cada conquistador. Solo la dirección la ve y la carga.

const base = (usuarioId) => '/director/planillas-medicas/' + encodeURIComponent(usuarioId);

// Las fotos se achican hasta este lado mayor: alcanza para leer la letra chica de la planilla
// y deja cada página en unos cientos de KB.
const LADO_MAXIMO = 2000;
const CALIDAD = 0.85;
export const TAMANO_MAXIMO = 5 * 1024 * 1024;
export const PAGINAS_MAXIMAS = 8;

export async function obtenerPlanillas() {
  const { data } = await api.get('/director/planillas-medicas');
  return {
    diasVigencia: data?.dias_vigencia || 365,
    conquistadores: Array.isArray(data?.conquistadores) ? data.conquistadores : []
  };
}

export async function obtenerPlanilla(usuarioId) {
  const { data } = await api.get(base(usuarioId));
  return data;
}

/** Achica una foto (respetando la rotación del celular) y la pasa a JPEG. */
async function prepararFoto(archivo) {
  let imagen;
  try {
    imagen = await createImageBitmap(archivo, { imageOrientation: 'from-image' });
  } catch {
    throw new Error('No pudimos leer esa imagen. Probá con una foto JPG o PNG, o con un PDF.');
  }
  const escala = Math.min(1, LADO_MAXIMO / Math.max(imagen.width, imagen.height));
  const ancho = Math.round(imagen.width * escala);
  const alto = Math.round(imagen.height * escala);
  const canvas = document.createElement('canvas');
  canvas.width = ancho;
  canvas.height = alto;
  const contexto = canvas.getContext('2d');
  contexto.fillStyle = '#fff';
  contexto.fillRect(0, 0, ancho, alto);
  contexto.imageSmoothingQuality = 'high';
  contexto.drawImage(imagen, 0, 0, ancho, alto);
  imagen.close?.();
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('No pudimos preparar la foto.'))),
      'image/jpeg',
      CALIDAD
    );
  });
}

/**
 * Sube una página (PDF o foto). `fecha` (YYYY-MM-DD) hace falta para la primera página.
 * Devuelve la planilla actualizada.
 */
export async function agregarPagina(usuarioId, archivo, fecha) {
  const esPdf = archivo?.type === 'application/pdf' || /\.pdf$/i.test(archivo?.name || '');
  const esImagen = archivo?.type?.startsWith('image/');
  if (!esPdf && !esImagen) {
    throw new Error(`"${archivo?.name || 'El archivo'}" no es un PDF ni una foto.`);
  }
  const cuerpo = esPdf ? archivo : await prepararFoto(archivo);
  if (cuerpo.size > TAMANO_MAXIMO) {
    throw new Error(`"${archivo.name}" pesa más de 5 MB. Probá escanearlo en menor calidad o subí fotos.`);
  }
  const { data } = await api.post(base(usuarioId) + '/paginas', cuerpo, {
    headers: { 'Content-Type': esPdf ? 'application/pdf' : 'image/jpeg' },
    params: fecha ? { fecha } : undefined
  });
  return data.planilla;
}

export async function cambiarFecha(usuarioId, fecha) {
  const { data } = await api.patch(base(usuarioId), { fecha });
  return data.planilla;
}

export async function quitarPagina(usuarioId, paginaId) {
  const { data } = await api.delete(base(usuarioId) + '/paginas/' + encodeURIComponent(paginaId));
  return data.planilla;
}

export async function borrarPlanilla(usuarioId) {
  await api.delete(base(usuarioId));
}

/** Descarga una página y devuelve una URL local (blob:). Quien la pide la libera con URL.revokeObjectURL. */
export async function obtenerPaginaUrl(usuarioId, paginaId) {
  const { data } = await api.get(base(usuarioId) + '/paginas/' + encodeURIComponent(paginaId), { responseType: 'blob' });
  return URL.createObjectURL(data);
}
