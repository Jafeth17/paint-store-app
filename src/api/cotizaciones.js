import client from './client';

/**
 * Lista cotizaciones
 * @param {{ cliente_id?: number, sucursal_id?: number, estado?: string }} filtros
 * @returns {Promise<Array>}
 */
export async function listar(filtros = {}) {
  const params = new URLSearchParams();
  if (filtros.cliente_id) params.append('cliente_id', filtros.cliente_id);
  if (filtros.sucursal_id) params.append('sucursal_id', filtros.sucursal_id);
  if (filtros.estado) params.append('estado', filtros.estado);
  const { data } = await client.get(`/cotizaciones?${params.toString()}`);
  return data.datos;
}

/**
 * Obtiene una cotización por ID
 * @param {number} id
 * @returns {Promise<object>}
 */
export async function obtenerPorId(id) {
  const { data } = await client.get(`/cotizaciones/${id}`);
  return data.datos;
}

/**
 * Crea una cotización
 * @param {{ cliente_id?: number, sucursal_id?: number, empleado_id?: number, items: Array<{ producto_id: number, cantidad: number, unidad_medida_id?: number, lista_precio_id?: number }> }} body
 * @returns {Promise<object>}
 */
export async function crear(body) {
  const { data } = await client.post('/cotizaciones', body);
  return data.datos;
}

/**
 * Convierte cotización en borrador a venta
 * @param {number} id
 * @param {{ metodo_pago: 'efectivo'|'tarjeta', monto_pagado?: number }} body
 * @returns {Promise<object>} venta creada
 */
export async function convertirAVenta(id, body) {
  const { data } = await client.post(`/cotizaciones/${id}/convertir`, body);
  return data.datos;
}
