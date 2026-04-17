import client from './client';

/**
 * Lista donaciones
 * @param {{ sucursal_id?: number, fecha?: string, solicitante?: string }} filtros
 * @returns {Promise<Array>}
 */
export async function listar(filtros = {}) {
  const params = new URLSearchParams();
  if (filtros.sucursal_id) params.append('sucursal_id', filtros.sucursal_id);
  if (filtros.fecha) params.append('fecha', filtros.fecha);
  if (filtros.solicitante) params.append('solicitante', filtros.solicitante);
  const { data } = await client.get(`/donaciones?${params.toString()}`);
  return data.datos;
}

/**
 * Obtiene una donación por ID
 * @param {number} id
 * @returns {Promise<object>}
 */
export async function obtenerPorId(id) {
  const { data } = await client.get(`/donaciones/${id}`);
  return data.datos;
}

/**
 * Registra una donación (con archivo opcional)
 * @param {{ sucursal_id?: number, monto: number, solicitante: string, observacion?: string, carta?: File }} body
 * @returns {Promise<object>}
 */
export async function crear(body) {
  const form = new FormData();
  form.append('sucursal_id', body.sucursal_id ?? 1);
  form.append('monto', body.monto);
  form.append('solicitante', body.solicitante);
  if (body.observacion) form.append('observacion', body.observacion);
  if (body.carta instanceof File) form.append('carta', body.carta);
  const { data } = await client.post('/donaciones', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.datos;
}

/**
 * Descarga la carta de solicitud (usa token en header)
 * @param {number} id
 * @returns {Promise<Blob>}
 */
export async function descargarCarta(id) {
  const { data } = await client.get(`/donaciones/${id}/carta`, { responseType: 'blob' });
  return data;
}
