import client from './client';

/**
 * Busca fórmulas por código o nombre
 * @param {{ codigo?: string, nombre?: string }} filtros
 * @returns {Promise<Array>}
 */
export async function buscar(filtros = {}) {
  const params = new URLSearchParams();
  if (filtros.codigo) params.append('codigo', filtros.codigo);
  if (filtros.nombre) params.append('nombre', filtros.nombre);
  const { data } = await client.get(`/formulas?${params.toString()}`);
  return data.datos;
}

/**
 * Obtiene el detalle de una fórmula (colorantes y presentaciones)
 * @param {number} id
 * @returns {Promise<object>}
 */
export async function obtenerPorId(id) {
  const { data } = await client.get(`/formulas/${id}`);
  return data.datos;
}
