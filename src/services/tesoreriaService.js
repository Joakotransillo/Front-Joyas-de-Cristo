import api from './api';

// Tesorería del club: saldo, movimientos y sus altas, cambios y bajas.
// La carga el tesorero; la dirección la ve (y carga solo si no hay tesorero).

/**
 * Saldo, meses, categorías usadas y movimientos (de un mes AAAA-MM, o todos), más quién es el
 * tesorero y si quien pide puede cargar.
 */
export async function obtenerTesoreria(mes) {
  const { data } = await api.get('/director/tesoreria', { params: mes ? { mes } : undefined });
  return {
    saldo: Number(data?.saldo) || 0,
    tesorero: data?.tesorero || null,
    puede_cargar: data?.puede_cargar === true,
    periodo: data?.periodo || { mes: null, ingresos: 0, egresos: 0 },
    meses: Array.isArray(data?.meses) ? data.meses : [],
    categorias: Array.isArray(data?.categorias) ? data.categorias : [],
    movimientos: Array.isArray(data?.movimientos) ? data.movimientos : []
  };
}

/** Carga un ingreso o un gasto: { tipo, monto, concepto, categoria, fecha }. */
export async function crearMovimiento(movimiento) {
  const { data } = await api.post('/director/tesoreria/movimientos', movimiento);
  return data.movimiento;
}

/** Corrige un movimiento; se mandan solo los campos que cambian. */
export async function editarMovimiento(id, cambios) {
  const { data } = await api.patch('/director/tesoreria/movimientos/' + encodeURIComponent(id), cambios);
  return data.movimiento;
}

export async function borrarMovimiento(id) {
  const { data } = await api.delete('/director/tesoreria/movimientos/' + encodeURIComponent(id));
  return data;
}
