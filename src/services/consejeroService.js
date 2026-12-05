import api from './api';

/** Los chicos de la clase que guía el consejero (de cualquier unidad), con su avance. */
export async function obtenerMiClase() {
  const { data } = await api.get('/consejero/mi-clase');
  return data;
}

/** Ficha completa de un chico de la clase: cuadernillo con firmas, especialidades y asistencia. */
export async function obtenerFichaDeConquistador(conquistadorId) {
  const { data } = await api.get('/consejero/conquistadores/' + encodeURIComponent(conquistadorId) + '/ficha');
  return data;
}

/** Genera una contraseña temporal para un chico de la clase. Devuelve { usuario, contrasena_temporal }. */
export async function restablecerContrasenaDeConquistador(conquistadorId) {
  const { data } = await api.post('/consejero/conquistadores/' + encodeURIComponent(conquistadorId) + '/restablecer-contrasena');
  return data;
}

/** Quita una firma del cuadernillo puesta por error. */
export async function quitarFirma(conquistadorId, requisitoId) {
  const { data } = await api.delete(
    '/consejero/conquistadores/' + encodeURIComponent(conquistadorId) + '/requisitos/' + encodeURIComponent(requisitoId)
  );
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

/** Avisos del tablón de la clase del consejero. */
export async function obtenerAvisos() {
  const { data } = await api.get('/consejero/anuncios');
  return Array.isArray(data?.avisos) ? data.avisos : [];
}

/** Publica un aviso para los chicos de la clase. */
export async function publicarAviso({ titulo, contenido }) {
  const { data } = await api.post('/consejero/anuncios', { titulo, contenido });
  return data.aviso;
}

/** Saca un aviso del tablón. */
export async function borrarAviso(avisoId) {
  const { data } = await api.delete('/consejero/anuncios/' + encodeURIComponent(avisoId));
  return data;
}

/** Quiénes de la clase tienen aprobada una especialidad. */
export async function obtenerEspecialidadEnUnidad(especialidadId) {
  const { data } = await api.get('/consejero/especialidades/' + encodeURIComponent(especialidadId));
  return data;
}

/** Aprueba una especialidad a varios conquistadores de la clase. */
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
