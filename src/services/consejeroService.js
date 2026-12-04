import api from './api';

export async function obtenerMiUnidad() {
  const { data } = await api.get('/consejero/mi-unidad');
  return data;
}

export async function obtenerCuadernilloDeConquistador(conquistadorId) {
  const { data } = await api.get('/consejero/conquistadores/' + encodeURIComponent(conquistadorId) + '/cuadernillo');
  return data;
}

/**
 * Firma requisitos del cuadernillo.
 * evaluaciones: [{ conquistador_id, requisitos_ids: [..] }]
 */
export async function firmarRequisitos(evaluaciones) {
  const { data } = await api.post('/consejero/evaluar', { evaluaciones });
  return data;
}

/** Avisos del tablón de la unidad del consejero. */
export async function obtenerAvisos() {
  const { data } = await api.get('/consejero/anuncios');
  return Array.isArray(data?.avisos) ? data.avisos : [];
}

/** Publica un aviso en el tablón de la unidad. */
export async function publicarAviso({ titulo, contenido }) {
  const { data } = await api.post('/consejero/anuncios', { titulo, contenido });
  return data.aviso;
}

/** Saca un aviso del tablón. */
export async function borrarAviso(avisoId) {
  const { data } = await api.delete('/consejero/anuncios/' + encodeURIComponent(avisoId));
  return data;
}

/** Quiénes de la unidad tienen aprobada una especialidad. */
export async function obtenerEspecialidadEnUnidad(especialidadId) {
  const { data } = await api.get('/consejero/especialidades/' + encodeURIComponent(especialidadId));
  return data;
}

/** Aprueba una especialidad a varios conquistadores de la unidad. */
export async function aprobarEspecialidad(especialidadId, conquistadoresIds) {
  const { data } = await api.post('/consejero/especialidades/evaluar', {
    especialidad_id: Number(especialidadId),
    conquistadores_ids: conquistadoresIds
  });
  return data;
}

/** Deshace la aprobación de una especialidad a un conquistador. */
export async function quitarEspecialidad(especialidadId, conquistadorId) {
  const { data } = await api.delete(
    '/consejero/especialidades/' + encodeURIComponent(especialidadId) + '/conquistadores/' + encodeURIComponent(conquistadorId)
  );
  return data;
}
