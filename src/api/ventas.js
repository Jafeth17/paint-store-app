import client from './client';

/**
 * Lista ventas
 * @param {{ cliente_id?: number, sucursal_id?: number, fecha?: string }} filtros
 * @returns {Promise<Array>}
 */
export async function listar(filtros = {}) {
  const params = new URLSearchParams();
  if (filtros.cliente_id) params.append('cliente_id', filtros.cliente_id);
  if (filtros.sucursal_id) params.append('sucursal_id', filtros.sucursal_id);
  if (filtros.fecha) params.append('fecha', filtros.fecha);
  const { data } = await client.get(`/ventas?${params.toString()}`);
  return data.datos;
}

/**
 * Obtiene una venta por ID
 * @param {number} id
 * @returns {Promise<object>}
 */
export async function obtenerPorId(id) {
  const { data } = await client.get(`/ventas/${id}`);
  return data.datos;
}

/**
 * POS: crea venta directa, descuenta inventario y registra caja si aplica.
 * @param {{ cliente_id?: number, sucursal_id?: number, empleado_id?: number, items: Array<{producto_id:number, cantidad:number, precio_unitario:number}>, monto_pagado:number, metodo_pago?: string }} body
 */
export async function crearPos(body) {
  const { data } = await client.post('/ventas/pos', body);
  return data.datos;
}
