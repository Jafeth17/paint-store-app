import client from './client';

/**
 * Lista transferencias
 * @param {{ sucursal_id?: number }} filtros
 */
export async function listar(filtros = {}) {
  const params = new URLSearchParams();
  if (filtros.sucursal_id) params.append('sucursal_id', filtros.sucursal_id);
  const { data } = await client.get(`/transferencias?${params.toString()}`);
  return data.datos;
}

/**
 * Obtiene una transferencia por ID
 */
export async function obtenerPorId(id) {
  const { data } = await client.get(`/transferencias/${id}`);
  return data.datos;
}

/**
 * Crea una transferencia
 * @param {{ sucursal_origen_id: number, sucursal_destino_id: number, items: Array<{ producto_id: number, cantidad: number }> }} body
 */
export async function crear(body) {
  const { data } = await client.post('/transferencias', body);
  return data.datos;
}

/**
 * Confirma la transferencia (baja origen, alta destino)
 */
export async function confirmar(id) {
  const { data } = await client.put(`/transferencias/${id}/confirmar`);
  return data.datos;
}
