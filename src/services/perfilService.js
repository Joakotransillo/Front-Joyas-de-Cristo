import api from './api';

// Perfil de una persona: datos, clases completadas (todas las clases, con el año si la completó) y especialidades.
export async function obtenerPerfilDe(id) {
  const { data } = await api.get(`/perfiles/${id}`);
  return data;
}

// Solo la dirección: marca una clase como completada en un año, o le corrige el año.
export async function marcarClaseCompletada(id, claseId, anio) {
  const { data } = await api.put(`/perfiles/${id}/clases/${claseId}`, { anio });
  return data;
}

export async function quitarClaseCompletada(id, claseId) {
  const { data } = await api.delete(`/perfiles/${id}/clases/${claseId}`);
  return data;
}
