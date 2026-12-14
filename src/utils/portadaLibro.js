// Arma la portada de un libro: la primera página del PDF o una imagen elegida,
// achicada a JPEG para que pese poco (unos 50 KB).

const ANCHO_PORTADA = 480;
const CALIDAD = 0.82;

const lienzoAJpeg = (lienzo) => new Promise((resolve, reject) => {
  lienzo.toBlob(
    (blob) => (blob ? resolve(blob) : reject(new Error('No pudimos preparar la portada.'))),
    'image/jpeg',
    CALIDAD
  );
});

// pdf.js pesa bastante: se carga solo cuando alguien sube o edita un libro.
let cargaPdfjs = null;
function cargarPdfjs() {
  if (!cargaPdfjs) {
    cargaPdfjs = Promise.all([
      import('pdfjs-dist'),
      import('pdfjs-dist/build/pdf.worker.min.mjs?url')
    ]).then(([pdfjs, worker]) => {
      pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
      return pdfjs;
    }).catch((error) => {
      cargaPdfjs = null;
      throw error;
    });
  }
  return cargaPdfjs;
}

/** Dibuja la primera página del PDF (File o Blob) y la devuelve como JPEG. */
export async function portadaDesdePdf(pdf) {
  const pdfjs = await cargarPdfjs();
  const datos = new Uint8Array(await pdf.arrayBuffer());
  // isEvalSupported: false → pdf.js no evalúa código que venga dentro del PDF.
  const tarea = pdfjs.getDocument({ data: datos, isEvalSupported: false });
  try {
    const documento = await tarea.promise;
    const pagina = await documento.getPage(1);
    const base = pagina.getViewport({ scale: 1 });
    const vista = pagina.getViewport({ scale: ANCHO_PORTADA / base.width });
    const lienzo = document.createElement('canvas');
    lienzo.width = Math.round(vista.width);
    lienzo.height = Math.round(vista.height);
    const contexto = lienzo.getContext('2d');
    contexto.fillStyle = '#fff';
    contexto.fillRect(0, 0, lienzo.width, lienzo.height);
    await pagina.render({ canvasContext: contexto, canvas: lienzo, viewport: vista }).promise;
    return await lienzoAJpeg(lienzo);
  } finally {
    tarea.destroy();
  }
}

/** Achica una imagen elegida (JPG, PNG o WebP) al ancho de la portada. */
export async function portadaDesdeImagen(archivo) {
  if (!archivo?.type?.startsWith('image/')) throw new Error('La portada tiene que ser una imagen.');
  const url = URL.createObjectURL(archivo);
  try {
    const imagen = await new Promise((resolve, reject) => {
      const elemento = new Image();
      elemento.onload = () => resolve(elemento);
      elemento.onerror = () => reject(new Error('No pudimos leer esa imagen.'));
      elemento.src = url;
    });
    const escala = Math.min(1, ANCHO_PORTADA / imagen.naturalWidth);
    const lienzo = document.createElement('canvas');
    lienzo.width = Math.max(1, Math.round(imagen.naturalWidth * escala));
    lienzo.height = Math.max(1, Math.round(imagen.naturalHeight * escala));
    const contexto = lienzo.getContext('2d');
    contexto.fillStyle = '#fff';
    contexto.fillRect(0, 0, lienzo.width, lienzo.height);
    contexto.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
    return await lienzoAJpeg(lienzo);
  } finally {
    URL.revokeObjectURL(url);
  }
}
