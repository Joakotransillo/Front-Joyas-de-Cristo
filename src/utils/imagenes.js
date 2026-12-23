/**
 * Abre una imagen elegida (JPG, PNG o WebP) y la dibuja achicada en un lienzo.
 * escala(ancho, alto) devuelve cuánto achicar (nunca agranda); con fondo se pinta detrás (el JPEG no tiene transparencia).
 */
export async function imagenALienzo(archivo, { escala, fondo = null }) {
  const url = URL.createObjectURL(archivo);
  try {
    const imagen = await new Promise((resolve, reject) => {
      const elemento = new Image();
      elemento.onload = () => resolve(elemento);
      elemento.onerror = () => reject(new Error('No pudimos leer esa imagen.'));
      elemento.src = url;
    });
    const factor = Math.min(1, escala(imagen.naturalWidth, imagen.naturalHeight));
    const lienzo = document.createElement('canvas');
    lienzo.width = Math.max(1, Math.round(imagen.naturalWidth * factor));
    lienzo.height = Math.max(1, Math.round(imagen.naturalHeight * factor));
    const contexto = lienzo.getContext('2d');
    if (fondo) {
      contexto.fillStyle = fondo;
      contexto.fillRect(0, 0, lienzo.width, lienzo.height);
    }
    contexto.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
    return lienzo;
  } finally {
    URL.revokeObjectURL(url);
  }
}

const LADO_PARCHE = 320;

/** El parche achicado a 320 px, en WebP para conservar el fondo transparente (el navegador que no sabe WebP manda PNG). */
export async function prepararParche(archivo) {
  if (!archivo?.type?.startsWith('image/')) throw new Error('El parche tiene que ser una imagen.');
  const lienzo = await imagenALienzo(archivo, { escala: (ancho, alto) => LADO_PARCHE / Math.max(ancho, alto) });
  return new Promise((resolve, reject) => {
    lienzo.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No pudimos preparar el parche.'))), 'image/webp', 0.88);
  });
}
