import { tokenStorage } from './apiFetch.js';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const obtenerResumenGananciasMes = async (anio, mes) => {
  const token = tokenStorage.get();
  const params = new URLSearchParams({
    anio: String(anio),
    mes: String(mes),
  });

  const res = await fetch(`${BASE_URL}/ganancias/mes?${params.toString()}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || data.message || 'No se pudieron cargar las ganancias del mes');
  }
  return data;
};