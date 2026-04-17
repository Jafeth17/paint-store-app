import client from './client';

/**
 * Lista productos con filtros opcionales
 * @param {{ categoria?: number, tipo?: string, codigo?: string, nombre?: string }} filtros
 * @returns {Promise<Array>}
 */
export async function listar(filtros = {}) {
  const params = new URLSearchParams();
  if (filtros.categoria) params.append('categoria', filtros.categoria);
  if (filtros.tipo) params.append('tipo', filtros.tipo);
  if (filtros.codigo) params.append('codigo', filtros.codigo);
  if (filtros.nombre) params.append('nombre', filtros.nombre);
  if (filtros.buscar) params.append('buscar', filtros.buscar);
  if (filtros.incluirInactivos) params.append('incluirInactivos', '1');
  const { data } = await client.get(`/productos?${params.toString()}`);
  return data.datos;
}

/**
 * Obtiene un producto por ID
 * @param {number} id
 * @returns {Promise<object>}
 */
export async function obtenerPorId(id) {
  const { data } = await client.get(`/productos/${id}`);
  return data.datos;
}

/**
 * Busca un producto por código exacto
 * @param {string} codigo
 * @returns {Promise<object>}
 */
export async function obtenerPorCodigo(codigo) {
  const { data } = await client.get(`/productos/codigo/${encodeURIComponent(codigo)}`);
  return data.datos;
}

/**
 * Obtiene los precios de un producto
 * @param {number} productoId
 * @returns {Promise<Array>}
 */
export async function obtenerPrecios(productoId) {
  const { data } = await client.get(`/productos/precios/${productoId}`);
  return data.datos;
}

/**
 * Crea o actualiza un precio (por unidad + lista)
 * @param {number} productoId
 * @param {{ unidad_medida_id: number, lista_precio_id?: number, precio: number }} body
 * @returns {Promise<object>}
 */
export async function crearPrecio(productoId, body) {
  const { data } = await client.post(`/productos/${productoId}/precios`, body);
  return data.datos;
}

/**
 * Actualiza un precio por su ID
 * @param {number} precioId
 * @param {{ precio: number }} body
 * @returns {Promise<object>}
 */
export async function actualizarPrecio(precioId, body) {
  const { data } = await client.put(`/productos/precios/${precioId}`, body);
  return data.datos;
}

/**
 * Elimina un precio
 * @param {number} precioId
 */
export async function eliminarPrecio(precioId) {
  const { data } = await client.delete(`/productos/precios/${precioId}`);
  return data.datos;
}

/**
 * Actualiza un producto (nombre, codigo, categoria_id, unidad_base_id, etc.)
 * @param {number} id
 * @param {{ codigo?: string, nombre?: string, categoria_id?: number | null, unidad_base_id?: number | null, tipo?: string, precio_base?: number | null, requiere_tinte?: boolean }} body
 * @returns {Promise<object>}
 */
export async function actualizar(id, body) {
  const { data } = await client.put(`/productos/${id}`, body);
  return data.datos;
}

/**
 * Desactiva un producto (activo = false)
 * @param {number} id
 * @returns {Promise<object>}
 */
export async function desactivar(id) {
  const { data } = await client.patch(`/productos/${id}/desactivar`);
  return data.datos;
}
