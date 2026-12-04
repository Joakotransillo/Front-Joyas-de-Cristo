import api from './api';

/** Categorías del manual en su orden, con cuántas especialidades tiene cada una y cuántas completó el usuario. */
export async function obtenerCategoriasEspecialidad() {
  const { data } = await api.get('/especialidades/categorias');
  return Array.isArray(data?.categorias) ? data.categorias : [];
}

/** Todas las especialidades, ordenadas por categoría y código. */
export async function obtenerEspecialidades() {
  const { data } = await api.get('/especialidades');
  return Array.isArray(data?.especialidades) ? data.especialidades : [];
}

/** Una categoría (por su sigla, por ejemplo EN) con sus especialidades ordenadas por código. */
export async function obtenerEspecialidadesDeCategoria(sigla) {
  const { data } = await api.get('/especialidades', { params: { categoria: sigla } });
  return {
    categoria: data?.categoria || null,
    especialidades: Array.isArray(data?.especialidades) ? data.especialidades : []
  };
}

export async function obtenerEspecialidad(id) {
  const { data } = await api.get('/especialidades/' + encodeURIComponent(id));
  return data;
}
