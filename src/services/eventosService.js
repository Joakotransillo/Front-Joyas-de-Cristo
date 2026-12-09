import api from './api';

// Eventos del club. El calendario lo ven consejeros y dirección; los carga el secretario
// (la dirección, solo mientras no haya secretario).
// Las fechas van y vienen como hora de Argentina, "AAAA-MM-DDTHH:MM".

/** Eventos de un rango de días (AAAA-MM-DD). Sin rango, los próximos (desde hoy, un año). */
export async function listarEventos({ desde, hasta } = {}) {
  const params = {};
  if (desde) params.desde = desde;
  if (hasta) params.hasta = hasta;
  const { data } = await api.get('/eventos', { params });
  return {
    hoy: data?.hoy || null,
    secretario: data?.secretario || null,
    puedeCargar: data?.puede_cargar === true,
    eventos: Array.isArray(data?.eventos) ? data.eventos : []
  };
}

export async function crearEvento(evento) {
  const { data } = await api.post('/eventos', evento);
  return data.evento;
}

/** Se mandan solo los campos que cambian; también sirve para publicar o cancelar. */
export async function editarEvento(id, cambios) {
  const { data } = await api.patch('/eventos/' + encodeURIComponent(id), cambios);
  return data.evento;
}

export async function borrarEvento(id) {
  const { data } = await api.delete('/eventos/' + encodeURIComponent(id));
  return data;
}
