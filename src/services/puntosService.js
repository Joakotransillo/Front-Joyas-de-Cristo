import api from './api';

// Ranking de puntos de asistencia del año (sin año, el actual).
export async function obtenerPuntos(anio) {
  const { data } = await api.get('/puntos', { params: anio ? { anio } : {} });
  return data;
}

const FORMATO = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 });

// 23.5 → "23,5"
export const formatearPuntos = (valor) => FORMATO.format(Number(valor) || 0);
