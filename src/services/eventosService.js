import api from './api';

// Eventos del club. El calendario lo ven consejeros y dirección; los carga la dirección.
// Las fechas van y vienen como hora de Argentina, "AAAA-MM-DDTHH:MM".

/** Eventos de un rango de días (AAAA-MM-DD). Sin rango, los próximos (desde hoy, un año). */
export async function listarEventos({ desde, hasta } = {}) {
  const params = {};
  if (desde) params.desde = desde;
  if (hasta) params.hasta = hasta;
  const { data } = await api.get('/eventos', { params });
  return { hoy: data?.hoy || null, eventos: Array.isArray(data?.eventos) ? data.eventos : [] };
}

export async function crearEvento(evento) {
  const { data } = await api.post('/director/eventos', evento);
  return data.evento;
}

/** Se mandan solo los campos que cambian; también sirve para publicar o cancelar. */
export async function editarEvento(id, cambios) {
  const { data } = await api.patch('/director/eventos/' + encodeURIComponent(id), cambios);
  return data.evento;
}

export async function borrarEvento(id) {
  const { data } = await api.delete('/director/eventos/' + encodeURIComponent(id));
  return data;
}
