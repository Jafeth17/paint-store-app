import client from './client';

/**
 * Lista listas de precios
 * @returns {Promise<Array>}
 */
export async function listar() {
  const { data } = await client.get('/listas-precios');
  return data.datos;
}

/**
 * Obtiene una lista de precios por ID
 * @param {number} id
 * @returns {Promise<object>}
 */
export async function obtenerPorId(id) {
  const { data } = await client.get(`/listas-precios/${id}`);
  return data.datos;
}

/**
 * Crea una lista de precios (requiere id y nombre)
 * @param {{ id: number, nombre: string }} body
 * @returns {Promise<object>}
 */
export async function crear(body) {
  const { data } = await client.post('/listas-precios', body);
  return data.datos;
}

/**
 * Actualiza una lista de precios (nombre)
 * @param {number} id
 * @param {{ nombre: string }} body
 * @returns {Promise<object>}
 */
export async function actualizar(id, body) {
  const { data } = await client.put(`/listas-precios/${id}`, body);
  return data.datos;
}

/**
 * Elimina una lista (falla si hay precios asociados)
 * @param {number} id
 */
export async function eliminar(id) {
  const { data } = await client.delete(`/listas-precios/${id}`);
  return data.datos;
}
