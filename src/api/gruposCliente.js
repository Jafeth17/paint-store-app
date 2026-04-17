import client from './client';

/**
 * Lista grupos de cliente
 * @returns {Promise<Array>}
 */
export async function listar() {
  const { data } = await client.get('/grupos-cliente');
  return data.datos;
}
