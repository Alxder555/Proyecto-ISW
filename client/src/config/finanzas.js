export const MESES = [
  { value: '1', label: 'Enero' },
  { value: '2', label: 'Febrero' },
  { value: '3', label: 'Marzo' },
  { value: '4', label: 'Abril' },
  { value: '5', label: 'Mayo' },
  { value: '6', label: 'Junio' },
  { value: '7', label: 'Julio' },
  { value: '8', label: 'Agosto' },
  { value: '9', label: 'Septiembre' },
  { value: '10', label: 'Octubre' },
  { value: '11', label: 'Noviembre' },
  { value: '12', label: 'Diciembre' },
];

export const OPCIONES_TIPO_GASTO = [
  { value: 'MOVILIZACION', label: 'Movilización' },
  { value: 'PEAJE', label: 'Peaje' },
  { value: 'PERDIDA_EQUIPO', label: 'Pérdida de equipo' },
];

export const FORM_GASTO_INICIAL = {
  eventoId: '',
  tipo: 'MOVILIZACION',
  monto: '',
  puntoSalida: '',
  puntoLlegada: '',
  modeloEquipo: '',
  comprobante: '',
  observacion: '',
};

export function formatearMontoCLP(valor, fallback = '$0') {
  const num = Number(valor);
  if (valor === null || valor === undefined || valor === '' || Number.isNaN(num)) {
    return fallback;
  }
  return num.toLocaleString('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  });
}

export function formatearFechaCL(fechaIso, estilo = 'short') {
  if (!fechaIso) return '—';
  const fecha = new Date(fechaIso);
  if (Number.isNaN(fecha.getTime())) return '—';
  return estilo === 'full' ? fecha.toLocaleDateString('es-CL') : fecha.toLocaleDateString('es-CL', { dateStyle: 'short' });
}

export function colorEstadoEvento(estado) {
  const normalizado = String(estado || '').toUpperCase();
  if (normalizado === 'ACTIVO' || normalizado === 'EN_CURSO') return 'teal';
  if (normalizado === 'FINALIZADO' || normalizado === 'COMPLETADO') return 'indigo';
  if (normalizado === 'CANCELADO' || normalizado === 'ANULADO') return 'red';
  return 'gray';
}

export function colorTipoGasto(tipo) {
  const normalizado = String(tipo || '').toUpperCase();
  if (normalizado === 'PERDIDA_EQUIPO') return 'red';
  if (normalizado === 'MOVILIZACION') return 'indigo';
  if (normalizado === 'PEAJE') return 'teal';
  return 'gray';
}

export function obtenerPrecioEquipo(equipos, modeloBuscado) {
  if (!modeloBuscado || !Array.isArray(equipos)) return null;
  const normalizado = modeloBuscado.trim().toLowerCase();
  if (!normalizado) return null;

  const encontrado = equipos.find((eq) => {
    const candidatos = [eq.modelo, eq.nombre, eq.codigo]
      .filter(Boolean)
      .map((v) => String(v).toLowerCase());
    return candidatos.some((c) => c === normalizado || c.includes(normalizado));
  });

  if (!encontrado) return null;
  const precio = Number(encontrado.precio ?? encontrado.valor ?? encontrado.costo ?? null);
  return Number.isNaN(precio) ? null : precio;
}