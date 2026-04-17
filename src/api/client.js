import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

const client = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: add x-auth-token if exists
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('x-auth-token') || sessionStorage.getItem('x-auth-token');
  if (token) {
    config.headers['x-auth-token'] = token;
  }
  return config;
});

// Response interceptor: handle 401, normalize { tipo, datos, msj }
client.interceptors.response.use(
  (response) => {
    const { tipo, datos, msj } = response.data ?? {};
    if (tipo === 0 || (response.status >= 400)) {
      const err = new Error(msj?.[0]?.msj || 'Error en la respuesta');
      err.tipo = tipo;
      err.datos = datos;
      err.msj = msj;
      return Promise.reject(err);
    }
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('x-auth-token');
      sessionStorage.removeItem('x-auth-token');
      window.location.href = '/login';
    }
    const data = error.response?.data;
    const msj = data?.msj;
    const err = new Error(msj?.[0]?.msj || error.message || 'Error de conexión');
    err.tipo = data?.tipo;
    err.datos = data?.datos;
    err.msj = msj;
    return Promise.reject(err);
  }
);

export default client;
