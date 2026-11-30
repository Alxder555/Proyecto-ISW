import { useCallback, useEffect, useState } from 'react';
import { listarEventos, crearEvento, actualizarEvento } from '../services/eventoService';

export function useEventos() {
  const [eventos, setEventos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      setEventos(await listarEventos());
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function agregarEvento(data) {
    const evento = await crearEvento(data);
    await cargar();
    return evento;
  }
  async function editarEvento(id, data) {
  const evento = await actualizarEvento(id, data);
  await cargar();
  return evento;
}

  return { eventos, cargando, error, agregarEvento,editarEvento, recargar: cargar };
}