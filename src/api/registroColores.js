import client from './client';

export async function listar(filtros = {}) {
  const params = new URLSearchParams();
  if (filtros.placa) params.append('placa', filtros.placa);
  if (filtros.codigo_color) params.append('codigo_color', filtros.codigo_color);
  if (filtros.nombre_taller) params.append('nombre_taller', filtros.nombre_taller);
  if (filtros.sucursal_id) params.append('sucursal_id', filtros.sucursal_id);
  const { data } = await client.get(`/registro-colores-automotriz?${params.toString()}`);
  return data.datos;
}

export async function obtenerPorId(id) {
  const { data } = await client.get(`/registro-colores-automotriz/${id}`);
  return data.datos;
}

export async function buscarPorPlaca(placa) {
  const { data } = await client.get(`/registro-colores-automotriz/buscar?placa=${encodeURIComponent(placa)}`);
  return data.datos;
}

export async function crear(body) {
  const { data } = await client.post('/registro-colores-automotriz', body);
  return data.datos;
}

export async function escalar(id, unidad_medida_id) {
  const { data } = await client.post(`/registro-colores-automotriz/${id}/escalar`, { unidad_medida_id });
  return data.datos;
}
