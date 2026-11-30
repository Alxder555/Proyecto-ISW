import { useCallback, useEffect, useState } from 'react';
import { listarIncidentes, marcarIncidenteRevisado } from '../services/incidentesService';

export function useIncidentes() {
    const [incidentes, setIncidentes] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    const cargar = useCallback(async () => {
        setCargando(true);
        setError(null);
        try {
            setIncidentes(await listarIncidentes());
        } catch (err) {
            setError(err.message);
        } finally {
            setCargando(false);
        }
    }, []);

    useEffect(() => {
        cargar();
    }, [cargar]);

    async function marcarIncidente(id) {
        const actualizado = await marcarIncidenteRevisado(id);
        setIncidentes((prev) => prev.map((i) => (i.id === actualizado.id ? actualizado : i)));
        return actualizado;
    }

    return { incidentes, cargando, error, marcarIncidente, recargar: cargar };
}