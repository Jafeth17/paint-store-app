import client from './client';

/**
 * Lista unidades de medida (activas por defecto)
 * @param {{ incluirInactivos?: boolean }} opts
 * @returns {Promise<Array>}
 */
export async function listar(opts = {}) {
  const params = new URLSearchParams();
  if (opts.incluirInactivos) params.append('incluirInactivos', '1');
  const { data } = await client.get(`/unidades-medida?${params.toString()}`);
  return data.datos;
}

/**
 * Obtiene una unidad por ID
 * @param {number} id
 * @returns {Promise<object>}
 */
export async function obtenerPorId(id) {
  const { data } = await client.get(`/unidades-medida/${id}`);
  return data.datos;
}

/**
 * Crea una unidad de medida
 * @param {{ nombre: string, factor_galon?: number }} body
 * @returns {Promise<object>}
 */
export async function crear(body) {
  const { data } = await client.post('/unidades-medida', body);
  return data.datos;
}

/**
 * Actualiza una unidad
 * @param {number} id
 * @param {{ nombre?: string, factor_galon?: number | null, activo?: boolean }} body
 * @returns {Promise<object>}
 */
export async function actualizar(id, body) {
  const { data } = await client.put(`/unidades-medida/${id}`, body);
  return data.datos;
}

/**
 * Elimina una unidad (física; falla si hay precios que la usan)
 * @param {number} id
 */
export async function eliminar(id) {
  const { data } = await client.delete(`/unidades-medida/${id}`);
  return data.datos;
}

/**
 * Desactiva una unidad
 * @param {number} id
 * @returns {Promise<object>}
 */
export async function desactivar(id) {
  const { data } = await client.patch(`/unidades-medida/${id}/desactivar`);
  return data.datos;
}
