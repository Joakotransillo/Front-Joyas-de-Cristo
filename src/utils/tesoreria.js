// Ayudas de la tesorería: plata en pesos y montos escritos a la argentina.

const PESOS = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** "$ 15.000,50". Con conSigno, los positivos llevan "+" (los negativos siempre "-"). */
export function pesos(valor, { conSigno = false } = {}) {
  const numero = Number(valor) || 0;
  const texto = PESOS.format(Math.abs(numero));
  if (numero < 0) return '-' + texto;
  return conSigno && numero > 0 ? '+' + texto : texto;
}

/**
 * Lee lo que se escribió en el campo del monto: "1500", "1.500", "1.500,50", "1500,5" o "1500.50".
 * Devuelve el número (mayor a cero, hasta dos decimales) o null si no se entiende.
 */
export function leerMonto(texto) {
  let limpio = String(texto ?? '').replace(/[\s$]/g, '');
  if (limpio.includes(',')) {
    limpio = limpio.replace(/\./g, '').replace(',', '.');
  } else if (/^\d{1,3}(\.\d{3})+$/.test(limpio)) {
    limpio = limpio.replace(/\./g, '');
  }
  if (!/^\d{1,10}(\.\d{1,2})?$/.test(limpio)) return null;
  const numero = Number(limpio);
  return numero > 0 ? numero : null;
}

/** Para volver a mostrar un monto en el campo al editar: 1500.5 → "1500,50". */
export function montoParaEditar(valor) {
  return (Number(valor) || 0).toFixed(2).replace('.', ',').replace(/,00$/, '');
}

/** "diciembre de 2026" para "2026-12". */
export function nombreDelMes(mes, corto = false) {
  const fecha = new Date(mes + '-15T12:00:00');
  if (Number.isNaN(fecha.getTime())) return mes;
  const texto = new Intl.DateTimeFormat('es-AR', corto ? { month: 'short', year: 'numeric' } : { month: 'long', year: 'numeric' }).format(fecha);
  return texto.replace('.', '');
}

// Sugerencias para la categoría; se suman las que ya se usaron.
export const CATEGORIAS_SUGERIDAS = ['Cuotas', 'Ofrendas', 'Donaciones', 'Salidas y campamentos', 'Materiales', 'Uniformes', 'Insignias', 'Comida', 'Transporte', 'Otros'];
