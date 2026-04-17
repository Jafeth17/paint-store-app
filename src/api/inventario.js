import client from './client';

/**
 * Lista el inventario de una sucursal
 * @param {number} sucursalId
 * @returns {Promise<Array>}
 */
export async function listarPorSucursal(sucursalId) {
  const { data } = await client.get(`/inventario/${sucursalId}`);
  return data.datos;
}

/**
 * Productos bajo nivel de stock en una sucursal
 * @param {number} sucursalId
 * @returns {Promise<Array>}
 */
export async function bajoStock(sucursalId) {
  const { data } = await client.get(`/inventario/bajo-stock/${sucursalId}`);
  return data.datos;
}

/**
 * Stock de un producto en una sucursal
 * @param {number} sucursalId
 * @param {number} productoId
 * @returns {Promise<object>}
 */
export async function obtenerProductoSucursal(sucursalId, productoId) {
  const { data } = await client.get(`/inventario/${sucursalId}/producto/${productoId}`);
  return data.datos;
}

/**
 * Ajuste manual de inventario (cantidad nueva o delta)
 * @param {{ sucursal_id: number, producto_id: number, cantidad?: number, delta?: number, concepto?: string }} body
 * @returns {Promise<object>}
 */
export async function ajuste(body) {
  const { data } = await client.post('/inventario/ajuste', body);
  return data.datos;
}

/**
 * Actualiza un registro de inventario (cantidad, nivel_bajo_stock)
 * @param {number} id - ID del registro de inventario
 * @param {{ cantidad?: number, nivel_bajo_stock?: number | null }} body
 * @returns {Promise<object>}
 */
export async function actualizar(id, body) {
  const { data } = await client.put(`/inventario/${id}`, body);
  return data.datos;
}
