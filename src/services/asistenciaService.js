import api from './api';

// La planilla del sábado, con todos los conquistadores activos. La toman la dirección y el secretario.
export async function obtenerAsistencia({ fecha }) {
  const { data } = await api.get('/secretaria/asistencia', { params: { fecha } });
  return data;
}

export async function guardarAsistencia({ fecha, registros }) {
  const { data } = await api.post('/secretaria/asistencia', { fecha, registros });
  return data;
}

// Lo que ve un consejero de su clase: porcentajes del año y últimos sábados (sin cargar nada).
export async function obtenerAsistenciaDeMiClase(anio) {
  const { data } = await api.get('/consejero/asistencia', { params: anio ? { anio } : {} });
  return data;
}
