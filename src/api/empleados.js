import client from './client';

/**
 * Lista empleados
 * @returns {Promise<Array>}
 */
export async function listar() {
  const { data } = await client.get('/empleados');
  return data.datos;
}
