import client from './client';

/**
 * Lista pedidos de compra
 * @param {{ proveedor_id?: number, sucursal_id?: number, estado?: string }} filtros
 */
export async function listar(filtros = {}) {
  const params = new URLSearchParams();
  if (filtros.proveedor_id) params.append('proveedor_id', filtros.proveedor_id);
  if (filtros.sucursal_id) params.append('sucursal_id', filtros.sucursal_id);
  if (filtros.estado) params.append('estado', filtros.estado);
  const { data } = await client.get(`/pedidos-compra?${params.toString()}`);
  return data.datos;
}

/**
 * Obtiene un pedido por ID
 */
export async function obtenerPorId(id) {
  const { data } = await client.get(`/pedidos-compra/${id}`);
  return data.datos;
}

/**
 * Crea un pedido de compra
 * @param {{ proveedor_id: number, sucursal_id: number, items: Array<{ producto_id: number, cantidad_solicitada: number, precio_unitario?: number }> }} body
 */
export async function crear(body) {
  const { data } = await client.post('/pedidos-compra', body);
  return data.datos;
}

/**
 * Actualiza estado del pedido (borrador, enviado)
 */
export async function actualizarEstado(id, estado) {
  const { data } = await client.put(`/pedidos-compra/${id}/estado`, { estado });
  return data.datos;
}

/**
 * Registra recepción
 * @param {number} id
 * @param {{ sucursal_id?: number, items: Array<{ detalle_id: number, cantidad_recibida: number, costo_unitario?: number }> }} body
 */
export async function recibir(id, body) {
  const { data } = await client.put(`/pedidos-compra/${id}/recibir`, body);
  return data.datos;
}

/**
 * Exporta el pedido a PDF y dispara la descarga
 * @param {number} id - ID del pedido
 * @param {string} filename - Nombre del archivo (opcional)
 */
export async function exportarPdf(id, filename = `pedido-${id}.pdf`) {
  const { data } = await client.get(`/pedidos-compra/${id}/pdf`, {
    responseType: 'blob',
  });
  const url = window.URL.createObjectURL(new Blob([data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
