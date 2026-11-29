import { tokenStorage } from './apiFetch.js';

export function listarEventos() {
  return apiFetch('/eventos');
}

export function crearEvento(data) {
  return apiFetch('/eventos', { method: 'POST', body: data });
}

export function actualizarEvento(id, data) {
  return apiFetch(`/eventos/${id}`, { method: 'PATCH', body: data });
}
