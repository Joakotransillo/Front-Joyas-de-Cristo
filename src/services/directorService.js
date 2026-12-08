import api from './api';

export async function obtenerSolicitudes() {
  const { data } = await api.get('/director/solicitudes');
  return Array.isArray(data?.solicitudes) ? data.solicitudes : [];
}

export async function obtenerCatalogo() {
  const { data } = await api.get('/director/catalogo');
  return {
    clases: Array.isArray(data?.clases) ? data.clases : [],
    unidades: Array.isArray(data?.unidades) ? data.unidades : []
  };
}

/** Aprueba una solicitud. Devuelve el usuario creado y su contraseña temporal. */
export async function aprobarSolicitud(id, { claseId, unidadId }) {
  const { data } = await api.patch(`/director/solicitudes/${encodeURIComponent(id)}/responder`, {
    decision: 'APROBAR',
    clase_id: claseId,
    unidad_id: unidadId
  });
  return data;
}

export async function rechazarSolicitud(id) {
  const { data } = await api.patch(`/director/solicitudes/${encodeURIComponent(id)}/responder`, {
    decision: 'RECHAZAR'
  });
  return data;
}

export async function obtenerMetricas() {
  const { data } = await api.get('/director/metricas');
  return data;
}

export async function obtenerUsuarios() {
  const { data } = await api.get('/director/usuarios');
  return Array.isArray(data?.usuarios) ? data.usuarios : [];
}

/** Elimina para siempre a un integrante que ya está dado de baja. */
export async function eliminarUsuario(id) {
  const { data } = await api.delete('/director/usuarios/' + encodeURIComponent(id) + '/permanente');
  return data;
}

/** Genera una contraseña temporal para un integrante. Devuelve { usuario, contrasena_temporal }. */
export async function restablecerContrasena(id) {
  const { data } = await api.post('/director/usuarios/' + encodeURIComponent(id) + '/restablecer-contrasena');
  return data;
}

/** cambios: { rol?, unidad_id?, clase_id?, estado? }. Devuelve el usuario actualizado. */
/** Alta directa de un integrante por la dirección. Devuelve { usuario, contrasena_temporal }. */
export async function crearUsuario(datos) {
  const { data } = await api.post('/director/usuarios', datos);
  return data;
}

export async function editarUsuario(id, cambios) {
  const { data } = await api.patch('/director/usuarios/' + encodeURIComponent(id), cambios);
  return data.usuario;
}

/** Consejeros activos y el propio director, y quiénes tienen aprobada una especialidad. La dirección les firma a ellos. */
export async function obtenerEspecialidadDelPersonal(especialidadId) {
  const { data } = await api.get('/director/especialidades/' + encodeURIComponent(especialidadId));
  return data;
}

/** Aprueba una especialidad a consejeros o al propio director. */
export async function aprobarEspecialidadDelPersonal(especialidadId, usuariosIds) {
  const { data } = await api.post('/director/especialidades/evaluar', {
    especialidad_id: Number(especialidadId),
    usuarios_ids: usuariosIds
  });
  return data;
}

/** Deshace la aprobación de una especialidad a un consejero o al propio director. */
export async function quitarEspecialidadDelPersonal(especialidadId, usuarioId) {
  const { data } = await api.delete(
    '/director/especialidades/' + encodeURIComponent(especialidadId) + '/usuarios/' + encodeURIComponent(usuarioId)
  );
  return data;
}
