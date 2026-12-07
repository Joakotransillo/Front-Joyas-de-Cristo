// Ayudas del calendario. Los días son texto "AAAA-MM-DD" y las fechas con hora "AAAA-MM-DDTHH:MM",
// siempre en la hora del club; así no se corren por la zona horaria del navegador.

export const DIAS_SEMANA = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

const capitalizar = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);

/** Date (hora local) → "AAAA-MM-DD". */
export function isoDia(fecha = new Date()) {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

/** "AAAA-MM-DD" → Date al mediodía (para no cruzar de día con los cambios de hora). */
export function deIso(dia) {
  return new Date(dia + 'T12:00:00');
}

export function sumarDias(dia, cantidad) {
  const fecha = deIso(dia);
  fecha.setDate(fecha.getDate() + cantidad);
  return isoDia(fecha);
}

/** "2026-12" → "2027-01" con cantidad 1. */
export function sumarMeses(mes, cantidad) {
  const [anio, numero] = mes.split('-').map(Number);
  const fecha = new Date(anio, numero - 1 + cantidad, 15, 12);
  return isoDia(fecha).slice(0, 7);
}

/** Días de la grilla del mes, de lunes a domingo, con los del mes anterior y el siguiente para completar. */
export function grillaDelMes(mes) {
  const primero = deIso(mes + '-01');
  const corrimiento = (primero.getDay() + 6) % 7;
  const inicio = sumarDias(mes + '-01', -corrimiento);
  const ultimo = deIso(sumarMeses(mes, 1) + '-01');
  ultimo.setDate(ultimo.getDate() - 1);
  const totalDias = corrimiento + ultimo.getDate();
  const semanas = Math.ceil(totalDias / 7);
  return Array.from({ length: semanas * 7 }, (_, indice) => sumarDias(inicio, indice));
}

/** "diciembre de 2026" */
export function nombreDelMes(mes) {
  return new Intl.DateTimeFormat('es-AR', { month: 'long', year: 'numeric' }).format(deIso(mes + '-15'));
}

export const diaDe = (fechaHora) => (fechaHora ? fechaHora.slice(0, 10) : null);
export const horaDe = (fechaHora) => (fechaHora ? fechaHora.slice(11, 16) : null);

/** Días que ocupa un evento (hasta 60, por si alguno queda mal cargado). */
export function diasDelEvento(evento) {
  const desde = diaDe(evento.fecha_inicio);
  const hasta = diaDe(evento.fecha_fin) || desde;
  const dias = [desde];
  while (dias.length < 60 && dias[dias.length - 1] < hasta) dias.push(sumarDias(dias[dias.length - 1], 1));
  return dias;
}

/** "9:00" (sin el cero de adelante). */
const horaCorta = (hora) => hora.replace(/^0(\d)/, '$1');

/** "Sábado 13 de diciembre" */
export function diaLargo(dia) {
  return capitalizar(new Intl.DateTimeFormat('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }).format(deIso(dia)));
}

/** "sáb 13 dic" */
export function diaCorto(dia) {
  return new Intl.DateTimeFormat('es-AR', { weekday: 'short', day: 'numeric', month: 'short' }).format(deIso(dia)).replace(/\./g, '');
}

/** Cuándo es un evento, en una línea: "Sábado 13 de diciembre · 9:00 a 13:30 h" o "Del viernes 15 al lunes 18 de enero". */
export function cuandoEs(evento) {
  const diaInicio = diaDe(evento.fecha_inicio);
  const diaFin = diaDe(evento.fecha_fin);
  const inicio = horaCorta(horaDe(evento.fecha_inicio));
  if (diaFin && diaFin !== diaInicio) {
    const formato = new Intl.DateTimeFormat('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
    return `Del ${formato.format(deIso(diaInicio))} (${inicio} h) al ${formato.format(deIso(diaFin))} (${horaCorta(horaDe(evento.fecha_fin))} h)`;
  }
  const horas = evento.fecha_fin ? `${inicio} a ${horaCorta(horaDe(evento.fecha_fin))} h` : `${inicio} h`;
  return `${diaLargo(diaInicio)} · ${horas}`;
}

/** Para un input datetime-local: "AAAA-MM-DDTHH:MM" tal cual. */
export const paraInput = (fechaHora) => fechaHora || '';
