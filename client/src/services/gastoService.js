import { tokenStorage } from './apiFetch.js';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const getHeaders = () => {
  const token = tokenStorage.get();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const obtenerGastos = async () => {
  const res = await fetch(`${BASE_URL}/gastos`, {
    headers: getHeaders(),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || data.message || 'Error al cargar los gastos');
  }
  return Array.isArray(data) ? data : data.gastos || [];
};

export const crearGasto = async (payload) => {
  const res = await fetch(`${BASE_URL}/gastos`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || data.message || 'Error al crear el gasto');
  }
  return data;
};

export const actualizarGasto = async (id, payload) => {
  const res = await fetch(`${BASE_URL}/gastos/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || data.message || 'Error al actualizar el gasto');
  }
  return data;
};

export const eliminarGasto = async (id) => {
  const res = await fetch(`${BASE_URL}/gastos/${id}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || data.message || 'Error al eliminar el gasto');
  }
  return data;
};

export const obtenerEquipos = async () => {
  const res = await fetch(`${BASE_URL}/equipos`, {
    headers: getHeaders(),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || data.message || 'Error al consultar equipos');
  }
  return Array.isArray(data) ? data : data.equipos || [];
};