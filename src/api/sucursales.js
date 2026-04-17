import client from './client';

/**
 * Lista sucursales
 * @param {{ incluirInactivos?: boolean }} opts
 * @returns {Promise<Array>}
 */
export async function listar(opts = {}) {
  const params = new URLSearchParams();
  if (opts.incluirInactivos) params.append('incluirInactivos', '1');
  const { data } = await client.get(`/sucursales?${params.toString()}`);
  return data.datos;
}

/**
 * Obtiene una sucursal por ID
 */
export async function obtenerPorId(id) {
  const { data } = await client.get(`/sucursales/${id}`);
  return data.datos;
}

/**
 * Actualiza una sucursal
 */
export async function actualizar(id, body) {
  const { data } = await client.put(`/sucursales/${id}`, body);
  return data.datos;
}
