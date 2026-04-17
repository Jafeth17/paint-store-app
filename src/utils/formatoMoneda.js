/**
 * Formatea un valor numérico como moneda en Lempiras (L.).
 * @param {number|string} valor - Cantidad a formatear
 * @returns {string} Valor formateado (ej. "L. 1,234.56")
 */
export function formatoLempiras(valor) {
  const num = Number(valor);
  if (Number.isNaN(num)) return 'L. 0.00';
  return `L. ${num.toLocaleString('es-HN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
