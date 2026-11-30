import { Badge, Paper, Table, Text } from '@mantine/core';
import {
  colorEstadoEvento,
  formatearFechaCL,
  formatearMontoCLP,
} from '../config/finanzas';

const obtenerMontoPerdida = (ev) =>
  Number(
    ev?.totalPerdidas ??
      ev?.perdidaTotalEvento ??
      ev?.perdidaTotal ??
      ev?.perdida ??
      0
  );

function PerdidasTable({ eventos = [], hayFiltros = false, onSeleccionarEvento }) {
  const esClickable = typeof onSeleccionarEvento === 'function';

  return (
    <Paper withBorder radius="md" style={{ overflowX: 'auto' }}>
      <Table verticalSpacing="sm" horizontalSpacing="md">
        <Table.Thead>
          <Table.Tr>
            <Table.Th>ID</Table.Th>
            <Table.Th>Evento</Table.Th>
            <Table.Th>Cliente</Table.Th>
            <Table.Th>Fecha inicio</Table.Th>
            <Table.Th>Estado</Table.Th>
            <Table.Th>Gastos</Table.Th>
            <Table.Th>Pérdida total</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {eventos.length === 0 ? (
            <Table.Tr>
              <Table.Td colSpan={7}>
                <Text size="sm" c="dimmed" ta="center" py="md">
                  {hayFiltros
                    ? 'Ningún evento coincide con los filtros aplicados'
                    : 'Aún no hay eventos registrados para este período'}
                </Text>
              </Table.Td>
            </Table.Tr>
          ) : (
            eventos.map((ev) => {
              const idEvento = ev.eventoId ?? ev.id;
              const montoPerdida = obtenerMontoPerdida(ev);
              return (
                <Table.Tr
                  key={idEvento}
                  onClick={esClickable ? () => onSeleccionarEvento(ev) : undefined}
                  style={esClickable ? { cursor: 'pointer' } : undefined}
                >
                  <Table.Td>#{idEvento}</Table.Td>
                  <Table.Td fw={500}>{ev.nombre}</Table.Td>
                  <Table.Td>{ev.cliente || '—'}</Table.Td>
                  <Table.Td>{formatearFechaCL(ev.fechaInicio, 'short')}</Table.Td>
                  <Table.Td>
                    <Badge color={colorEstadoEvento(ev.estado)} variant="light">
                      {ev.estado || '—'}
                    </Badge>
                  </Table.Td>
                  <Table.Td>{ev.cantidadGastos ?? 0}</Table.Td>
                  <Table.Td fw={600} c="red">
                    {formatearMontoCLP(montoPerdida)}
                  </Table.Td>
                </Table.Tr>
              );
            })
          )}
        </Table.Tbody>
      </Table>
    </Paper>
  );
}

export default PerdidasTable;
