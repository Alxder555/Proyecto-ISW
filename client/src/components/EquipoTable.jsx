import { useMemo } from 'react';
import { Badge, Button, Group, Paper, Table, Text } from '@mantine/core';
import { ESTADOS } from '../config/estados';

function EquipoTable({ equipos = [], cargando, mensajeVacio, onEditar }) {
  const equiposOrdenados = useMemo(() => {
    return [...equipos].sort((a, b) => Number(a.id ?? 0) - Number(b.id ?? 0));
  }, [equipos]);

  return (
    <Paper withBorder radius="md" style={{ overflowX: 'auto' }}>
      <Table verticalSpacing="sm" horizontalSpacing="md">
        <Table.Thead>
          <Table.Tr>
            <Table.Th>ID</Table.Th>
            <Table.Th>Nombre</Table.Th>
            <Table.Th>Marca</Table.Th>
            <Table.Th>Modelo</Table.Th>
            <Table.Th>Kit</Table.Th>
            <Table.Th>Estado</Table.Th>
            {onEditar && <Table.Th>Acciones</Table.Th>}
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {!cargando && equiposOrdenados.length === 0 ? (
            <Table.Tr>
              <Table.Td colSpan={onEditar ? 7 : 6}>
                <Text size="sm" c="dimmed" ta="center" py="md">
                  {mensajeVacio}
                </Text>
              </Table.Td>
            </Table.Tr>
          ) : (
            equiposOrdenados.map((e) => {
              const estadoInfo = ESTADOS[e.estado];
              return (
                <Table.Tr key={e.id}>
                  <Table.Td>#{e.id}</Table.Td>
                  <Table.Td fw={500}>{e.nombre}</Table.Td>
                  <Table.Td>{e.marca || '—'}</Table.Td>
                  <Table.Td>{e.modelo || '—'}</Table.Td>
                  <Table.Td>{e.kit?.nombre || '—'}</Table.Td>
                  <Table.Td>
                    <Badge color={estadoInfo?.color || 'gray'} variant="light">
                      {estadoInfo?.label || e.estado || '—'}
                    </Badge>
                  </Table.Td>
                  {onEditar && (
                    <Table.Td>
                      <Group gap="xs" wrap="nowrap">
                        <Button
                          size="xs"
                          variant="default"
                          onClick={() => onEditar(e)}
                        >
                          Editar
                        </Button>
                      </Group>
                    </Table.Td>
                  )}
                </Table.Tr>
              );
            })
          )}
        </Table.Tbody>
      </Table>
    </Paper>
  );
}

export default EquipoTable;