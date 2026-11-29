import { Badge, Button, Group, Modal, Paper, Stack, Table, Text } from '@mantine/core';
import { colorTipoGasto, formatearFechaCL, formatearMontoCLP } from '../config/finanzas';

function GastosTable({
  gastos,
  gastoDetalle,
  onVerDetalle,
  onCerrarDetalle,
  onEditar,
  onEliminar,
  mensajeVacio,
}) {
  return (
    <>
      <Paper withBorder radius="md" style={{ overflowX: 'auto' }}>
        <Table verticalSpacing="sm" horizontalSpacing="md">
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Fecha</Table.Th>
              <Table.Th>Tipo</Table.Th>
              <Table.Th>Monto</Table.Th>
              <Table.Th>Evento ID</Table.Th>
              <Table.Th>Detalles</Table.Th>
              <Table.Th>Acciones</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {gastos.length === 0 ? (
              <Table.Tr>
                <Table.Td colSpan={6}>
                  <Text size="sm" c="dimmed" ta="center" py="md">
                    {mensajeVacio}
                  </Text>
                </Table.Td>
              </Table.Tr>
            ) : (
              gastos.map((g) => (
                <Table.Tr key={g.id}>
                  <Table.Td>{formatearFechaCL(g.fecha, 'full')}</Table.Td>
                  <Table.Td>
                    <Badge color={colorTipoGasto(g.tipo)} variant="light">
                      {g.tipo}
                    </Badge>
                  </Table.Td>
                  <Table.Td fw={600}>{formatearMontoCLP(g.monto, '—')}</Table.Td>
                  <Table.Td>#{g.eventoId}</Table.Td>
                  <Table.Td>
                    <Text size="sm" c="dimmed">
                      {g.tipo === 'PERDIDA_EQUIPO'
                        ? `${g.modeloEquipo || 'Equipo'}${
                            g.observacion ? ` — ${g.observacion}` : ''
                          }`
                        : g.puntoSalida
                        ? `${g.puntoSalida} → ${g.puntoLlegada}`
                        : g.observacion || 'Sin detalles'}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Group gap="xs" wrap="nowrap">
                      <Button size="xs" variant="default" onClick={() => onVerDetalle(g)}>
                        Ver
                      </Button>
                      <Button size="xs" variant="default" onClick={() => onEditar(g)}>
                        Editar
                      </Button>
                      <Button
                        size="xs"
                        variant="light"
                        color="red"
                        onClick={() => onEliminar(g.id)}
                      >
                        Eliminar
                      </Button>
                    </Group>
                  </Table.Td>
                </Table.Tr>
              ))
            )}
          </Table.Tbody>
        </Table>
      </Paper>

      <Modal
        opened={Boolean(gastoDetalle)}
        onClose={onCerrarDetalle}
        title={`Características del Gasto #${gastoDetalle?.id ?? ''}`}
        centered
      >
        {gastoDetalle && (
          <Stack gap="xs">
            <Text size="sm">
              <strong>Evento ID:</strong> #{gastoDetalle.eventoId}
            </Text>
            <Text size="sm">
              <strong>Tipo:</strong> {gastoDetalle.tipo}
            </Text>
            <Text size="sm">
              <strong>Fecha:</strong> {formatearFechaCL(gastoDetalle.fecha, 'full')}
            </Text>
            <Text size="sm">
              <strong>Monto:</strong> {formatearMontoCLP(gastoDetalle.monto, '—')}
            </Text>
            {gastoDetalle.modeloEquipo && (
              <Text size="sm">
                <strong>Modelo de equipo:</strong> {gastoDetalle.modeloEquipo}
              </Text>
            )}
            {gastoDetalle.puntoSalida && (
              <Text size="sm">
                <strong>Ruta:</strong> {gastoDetalle.puntoSalida} →{' '}
                {gastoDetalle.puntoLlegada}
              </Text>
            )}
            <Text size="sm">
              <strong>Comprobante:</strong> {gastoDetalle.comprobante || '—'}
            </Text>
            <Text size="sm">
              <strong>Observación:</strong> {gastoDetalle.observacion || '—'}
            </Text>
          </Stack>
        )}
      </Modal>
    </>
  );
}

export default GastosTable;