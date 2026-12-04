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
 * Separa un punto de la ficha en su texto y sus incisos.
 * Los incisos se cargan en líneas que empiezan con "a)", "b)"… (o "a.").
 * Una línea sin letra después de un inciso se suma a ese inciso.
 */
export function separarIncisos(texto = '') {
  const lineas = String(texto).split(/\r?\n/).map((linea) => linea.trim()).filter(Boolean);
  const principal = [];
  const incisos = [];
  for (const linea of lineas) {
    const inciso = linea.match(/^([a-zñ])[).]\s+(.*)$/i);
    if (inciso) {
      incisos.push({ letra: inciso[1].toLowerCase(), texto: inciso[2] });
    } else if (incisos.length > 0) {
      incisos[incisos.length - 1].texto += ' ' + linea;
    } else {
      principal.push(linea);
    }
  }
  return { texto: principal.join(' '), incisos };
}
