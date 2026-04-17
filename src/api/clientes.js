import client from './client';

/**
 * Lista clientes (activos por defecto)
 * @param {{ incluirInactivos?: boolean }} opts
 * @returns {Promise<Array>}
 */
export async function listar(opts = {}) {
  const params = new URLSearchParams();
  if (opts.incluirInactivos) params.append('incluirInactivos', '1');
  const { data } = await client.get(`/clientes?${params.toString()}`);
  return data.datos;
}

/**
 * Obtiene un cliente por ID
 * @param {number} id
 * @returns {Promise<object>}
 */
export async function obtenerPorId(id) {
  const { data } = await client.get(`/clientes/${id}`);
  return data.datos;
}

/**
 * Crea un cliente
 * @param {{ nombre: string, nit?: string, telefono?: string, grupo_cliente_id?: number, empleado_id?: number, limite_credito?: number, dias_credito?: number }} body
 * @returns {Promise<object>}
 */
export async function crear(body) {
  const { data } = await client.post('/clientes', body);
  return data.datos;
}

/**
 * Actualiza un cliente
 * @param {number} id
 * @param {object} body
 * @returns {Promise<object>}
 */
export async function actualizar(id, body) {
  const { data } = await client.put(`/clientes/${id}`, body);
  return data.datos;
}

/**
 * Desactiva un cliente
 * @param {number} id
 * @returns {Promise<object>}
 */
export async function desactivar(id) {
  const { data } = await client.patch(`/clientes/${id}/desactivar`);
  return data.datos;
}
