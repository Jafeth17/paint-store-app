import client from './client';

/**
 * Lista proveedores (activos por defecto)
 * @param {{ incluirInactivos?: boolean }} opts
 * @returns {Promise<Array>}
 */
export async function listar(opts = {}) {
  const params = new URLSearchParams();
  if (opts.incluirInactivos) params.append('incluirInactivos', '1');
  const { data } = await client.get(`/proveedores?${params.toString()}`);
  return data.datos;
}

/**
 * Obtiene un proveedor por ID
 * @param {number} id
 * @returns {Promise<object>}
 */
export async function obtenerPorId(id) {
  const { data } = await client.get(`/proveedores/${id}`);
  return data.datos;
}

/**
 * Crea un proveedor
 * @param {{ nombre: string, contacto?: string, telefono?: string }} body
 * @returns {Promise<object>}
 */
export async function crear(body) {
  const { data } = await client.post('/proveedores', body);
  return data.datos;
}

/**
 * Actualiza un proveedor
 * @param {number} id
 * @param {{ nombre?: string, contacto?: string, telefono?: string, activo?: boolean }} body
 * @returns {Promise<object>}
 */
export async function actualizar(id, body) {
  const { data } = await client.put(`/proveedores/${id}`, body);
  return data.datos;
}

/**
 * Desactiva un proveedor
 * @param {number} id
 * @returns {Promise<object>}
 */
export async function desactivar(id) {
  const { data } = await client.patch(`/proveedores/${id}/desactivar`);
  return data.datos;
}
