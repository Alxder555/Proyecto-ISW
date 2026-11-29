import { apiFetch } from './apiFetch';

export function listarIncidentes() {
    return apiFetch('/incidentes');
}

export function marcarIncidenteRevisado(id) {
    return apiFetch(`/incidentes/${id}/revisar`, { method: 'PATCH' });
}