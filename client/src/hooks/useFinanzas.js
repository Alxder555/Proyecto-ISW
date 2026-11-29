import { useCallback, useEffect, useState } from 'react';
import { obtenerResumenGananciasMes } from '../services/gananciasService';
import { obtenerPerdidasMes } from '../services/perdidasService';
import {
  actualizarGasto,
  crearGasto,
  eliminarGasto,
  obtenerEquipos,
  obtenerGastos,
} from '../services/gastoService';

export function useGananciasMes(anio, mes) {
  const [resumen, setResumen] = useState({
    totalGananciasMes: 0,
    totalEventos: 0,
    eventos: [],
  });
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const recargar = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      const data = await obtenerResumenGananciasMes(anio, mes);
      setResumen({
        totalGananciasMes: Number(data?.totalGananciasMes ?? 0),
        totalEventos: Number(
          data?.cantidadEventos ?? data?.totalEventos ?? (data?.eventos?.length || 0)
        ),
        eventos: Array.isArray(data?.eventos) ? data.eventos : [],
      });
    } catch (err) {
      setError(err.message || 'Error al cargar el resumen de ganancias');
    } finally {
      setCargando(false);
    }
  }, [anio, mes]);

  useEffect(() => {
    recargar();
  }, [recargar]);

  return { resumen, cargando, error, recargar };
}

export function usePerdidasMes(anio, mes) {
  const [resumen, setResumen] = useState({
    totalPerdidasMes: 0,
    totalEventos: 0,
    eventos: [],
  });
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const recargar = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      const data = await obtenerPerdidasMes(anio, mes);
      setResumen({
        totalPerdidasMes: Number(data?.totalPerdidasMes || 0),
        totalEventos: Number(data?.totalEventos || 0),
        eventos: Array.isArray(data?.eventos) ? data.eventos : [],
      });
    } catch (err) {
      setError(err.message || 'Error al cargar el resumen de pérdidas');
    } finally {
      setCargando(false);
    }
  }, [anio, mes]);

  useEffect(() => {
    recargar();
  }, [recargar]);

  return { resumen, cargando, error, recargar };
}

export function useGastos() {
  const [gastos, setGastos] = useState([]);
  const [equipos, setEquipos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const recargar = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      const [listaGastos, listaEquipos] = await Promise.all([
        obtenerGastos(),
        obtenerEquipos().catch(() => []),
      ]);
      setGastos(Array.isArray(listaGastos) ? listaGastos : []);
      setEquipos(Array.isArray(listaEquipos) ? listaEquipos : []);
    } catch (err) {
      setError(err.message || 'Error al cargar los gastos financieros');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    recargar();
  }, [recargar]);

  const agregarGasto = useCallback(
    async (payload) => {
      const creado = await crearGasto(payload);
      await recargar();
      return creado;
    },
    [recargar]
  );

  const editarGasto = useCallback(
    async (id, payload) => {
      const actualizado = await actualizarGasto(id, payload);
      await recargar();
      return actualizado;
    },
    [recargar]
  );

  const borrarGasto = useCallback(async (id) => {
    await eliminarGasto(id);
    setGastos((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return {
    gastos,
    equipos,
    cargando,
    error,
    recargar,
    agregarGasto,
    editarGasto,
    borrarGasto,
  };
}