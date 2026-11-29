export const ESTADOS_EVENTO = {
  ACTIVO: { label: 'Activo', color: 'green' },
  FINALIZADO: { label: 'Finalizado', color: 'gray' },
  CANCELADO: { label: 'Cancelado', color: 'red' },
}

export const OPCIONES_ESTADO_EVENTO = Object.entries(ESTADOS_EVENTO).map(
  ([value, { label }]) => ({ value, label }),
);


export function estadoEvento(valor) {
  return ESTADOS_EVENTO[valor] ?? { label: valor, color: 'gray' };
}