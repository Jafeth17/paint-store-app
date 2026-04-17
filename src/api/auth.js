import client from './client';

/**
 * Inicia sesión y devuelve { token, usuario } en datos
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{ token: string, usuario: object }>}
 */
export async function login(email, password) {
  const { data } = await client.post('/auth/login', { email, password });
  return data.datos;
}

/**
 * Obtiene el perfil del usuario autenticado
 * @returns {Promise<object>}
 */
export async function perfil() {
  const { data } = await client.get('/usuarios/perfil');
  return data.datos;
}
