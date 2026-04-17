import client from './client';

/**
 * Lista categorías (solo activas por defecto)
 * @param {{ incluirInactivos?: boolean }} opts
 * @returns {Promise<Array>}
 */
export async function listar(opts = {}) {
  const params = new URLSearchParams();
  if (opts.incluirInactivos) params.append('incluirInactivos', '1');
  const { data } = await client.get(`/categorias?${params.toString()}`);
  return data.datos;
}

/**
 * Obtiene una categoría por ID
 * @param {number} id
 * @returns {Promise<object>}
 */
export async function obtenerPorId(id) {
  const { data } = await client.get(`/categorias/${id}`);
  return data.datos;
}

/**
 * Crea una categoría
 * @param {{ nombre: string }} body
 * @returns {Promise<object>}
 */
export async function crear(body) {
  const { data } = await client.post('/categorias', body);
  return data.datos;
}

/**
 * Actualiza una categoría
 * @param {number} id
 * @param {{ nombre?: string, activo?: boolean }} body
 * @returns {Promise<object>}
 */
export async function actualizar(id, body) {
  const { data } = await client.put(`/categorias/${id}`, body);
  return data.datos;
}

/**
 * Elimina una categoría (física; falla si tiene productos)
 * @param {number} id
 */
export async function eliminar(id) {
  const { data } = await client.delete(`/categorias/${id}`);
  return data.datos;
}

/**
 * Desactiva una categoría (activo = false)
 * @param {number} id
 * @returns {Promise<object>}
 */
export async function desactivar(id) {
  const { data } = await client.patch(`/categorias/${id}/desactivar`);
  return data.datos;
}
