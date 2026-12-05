// Ignora mayúsculas y tildes al buscar ("nudos" encuentra "Nudos", "arboles" encuentra "Árboles").
export const normalizar = (texto = '') => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Filtra por nombre o código (EN001) y, si se pide, solo las completadas. */
export function filtrarEspecialidades(especialidades, { busqueda = '', soloMias = false } = {}) {
  const texto = normalizar(busqueda.trim());
  return especialidades.filter((item) => {
    if (soloMias && !item.completada) return false;
    if (!texto) return true;
    return normalizar(item.nombre).includes(texto) || normalizar(item.codigo || '').includes(texto);
  });
}

/**
 * Separa un punto de la ficha en su texto, sus viñetas y sus incisos.
 * Los incisos se cargan en líneas que empiezan con "a)", "b)"… (o "a.") y las viñetas con "- ".
 * Una viñeta va al inciso anterior (o al punto, si todavía no hay incisos).
 * Una línea sin marca se suma a lo último que se cargó.
 */
export function separarIncisos(texto = '') {
  const lineas = String(texto).split(/\r?\n/).map((linea) => linea.trim()).filter(Boolean);
  const principal = [];
  const vinetas = [];
  const incisos = [];
  const sumarAlFinal = (lista, linea) => { lista[lista.length - 1] += ' ' + linea; };
  for (const linea of lineas) {
    const inciso = linea.match(/^([a-zñ])[).]\s+(.*)$/i);
    const vineta = linea.match(/^[-•]\s+(.*)$/);
    const ultimo = incisos[incisos.length - 1];
    if (inciso) {
      incisos.push({ letra: inciso[1].toLowerCase(), texto: inciso[2], vinetas: [] });
    } else if (vineta) {
      (ultimo ? ultimo.vinetas : vinetas).push(vineta[1]);
    } else if (ultimo) {
      if (ultimo.vinetas.length > 0) sumarAlFinal(ultimo.vinetas, linea);
      else ultimo.texto += ' ' + linea;
    } else if (vinetas.length > 0) {
      sumarAlFinal(vinetas, linea);
    } else {
      principal.push(linea);
    }
  }
  return { texto: principal.join(' '), vinetas, incisos };
}
