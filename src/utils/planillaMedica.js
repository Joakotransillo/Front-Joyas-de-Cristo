// Ayudas de la planilla médica compartidas entre la lista y la ficha.

/** 'FALTA' si no tiene planilla, 'VENCIDA' si tiene más de un año, 'AL_DIA' si no. */
export function estadoPlanilla(planilla) {
  if (!planilla) return 'FALTA';
  return planilla.vencida ? 'VENCIDA' : 'AL_DIA';
}

/** "12 de marzo de 2026" (o "12/03/2026" si corta es true) para una fecha YYYY-MM-DD. */
export function fechaLarga(valor, corta = false) {
  if (!valor) return '';
  const fecha = new Date(String(valor).slice(0, 10) + 'T12:00:00');
  if (Number.isNaN(fecha.getTime())) return '';
  const opciones = corta
    ? { day: '2-digit', month: '2-digit', year: 'numeric' }
    : { day: 'numeric', month: 'long', year: 'numeric' };
  return new Intl.DateTimeFormat('es-AR', opciones).format(fecha);
}

/** Hoy en YYYY-MM-DD, en la hora local. */
export function hoy() {
  const fecha = new Date();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

/** "320 KB" o "1,4 MB". */
export function tamanoLegible(bytes = 0) {
  if (bytes < 1024 * 1024) return Math.max(1, Math.round(bytes / 1024)) + ' KB';
  return (bytes / (1024 * 1024)).toLocaleString('es-AR', { maximumFractionDigits: 1 }) + ' MB';
}
