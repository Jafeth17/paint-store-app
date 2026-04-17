import client from './client';

/**
 * Obtiene el estado de la caja de una sucursal
 * @param {number} sucursalId
 * @returns {Promise<{ caja, monto_inicial, monto_ventas, monto_gastos, efectivo_actual }>}
 */
export async function estado(sucursalId) {
  const { data } = await client.get(`/caja/estado/${sucursalId}`);
  return data.datos;
}

/**
 * Abre la caja de una sucursal
 * @param {{ sucursal_id?: number, monto_inicial?: number }} body
 * @returns {Promise<object>}
 */
export async function abrir(body = {}) {
  const { data } = await client.post('/caja/abrir', body);
  return data.datos;
}

/**
 * Cierra la caja de una sucursal
 * @param {{ sucursal_id?: number }} body
 * @returns {Promise<object>}
 */
export async function cerrar(body = {}) {
  const { data } = await client.post('/caja/cerrar', body);
  return data.datos;
}

/**
 * Registra un gasto operativo en la caja abierta
 * @param {{ sucursal_id?: number, monto: number, concepto?: string }} body
 * @returns {Promise<object>}
 */
export async function registrarGasto(body) {
  const { data } = await client.post('/caja/gastos-operativos', body);
  return data.datos;
}

/**
 * Obtiene utilidad por sucursal y fecha (admin)
 * @param {number} sucursalId
 * @param {string} fecha YYYY-MM-DD
 * @returns {Promise<{ sucursal_id, fecha, monto_ventas, monto_gastos, utilidad_bruta }>}
 */
export async function utilidad(sucursalId, fecha) {
  const { data } = await client.get(`/caja/utilidad/${sucursalId}/${fecha}`);
  return data.datos;
}
