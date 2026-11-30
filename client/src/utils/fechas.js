export function formatoFechaCalendario(fecha) {
  if (!fecha) return '—';
  return new Date(fecha).toLocaleDateString('es-CL', { timeZone: 'UTC' });
}