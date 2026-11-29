import { tokenStorage } from './apiFetch.js';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const getHeaders = () => {
    const token = tokenStorage.get();
    return {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
};

export const obtenerEventos = async () => {
    const res = await fetch(`${BASE_URL}/eventos`, {
        headers: getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) {
        throw new Error(data.message || 'No se pudieron cargar los eventos');
    }
    return data;
};

export const crearEvento = async (datosEvento) => {
    const res = await fetch(`${BASE_URL}/eventos`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(datosEvento),
    });
    const data = await res.json();
    if (!res.ok) {
        throw new Error(data.message || 'Error al crear el evento');
    }
    return data;
};

export const actualizarEvento = async (id, datosEvento) => {
    const res = await fetch(`${BASE_URL}/eventos/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(datosEvento),
    });
    const data = await res.json();
    if (!res.ok) {
        throw new Error(data.message || 'Error al actualizar el evento');
    }
    return data;
};