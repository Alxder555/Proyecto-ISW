import { ActionIcon, Badge, Group, Loader, Paper, Table, Text, Tooltip } from "@mantine/core";
import { IconEye, IconPencil } from "@tabler/icons-react";
import { estadoEvento } from "../config/estadosEvento";
import { formatoFechaCalendario } from "../utils/fechas";

function EventosTable({
    eventos = [],
    cargando,
    onVer,
    onEditar,
    mensajeVacio = 'No se encuentran eventos',
}) {
    return (
        <Paper withBorder radius="md" style={{ overflowX: 'auto' }}>
            <Table highlightOnHover verticalSpacing="sm" horizontalSpacing="md" miw={720}>
                <Table.Thead>
                    <Table.Tr>
                        <Table.Th>Nombre</Table.Th>
                        <Table.Th>Cliente</Table.Th>
                        <Table.Th>Ubicación</Table.Th>
                        <Table.Th>Inicio</Table.Th>
                        <Table.Th>Término</Table.Th>
                        <Table.Th>Estado</Table.Th>
                        <Table.Th />
                    </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                    {cargando && eventos.length === 0 ? (
                        <Table.Tr>
                            <Table.Td colSpan={7}>
                                <Loader size="sm" mx="auto" display="block" my="md" />
                            </Table.Td>
                        </Table.Tr>
                    ) : eventos.length === 0 ? (
                        <Table.Tr>
                            <Table.Td colSpan={7}>
                                <Text size="sm" c="dimmed" ta="center" py="md">
                                    {mensajeVacio}
                                </Text>
                            </Table.Td>
                        </Table.Tr>
                    ) : (
                        eventos.map((e) => {
                            const estado = estadoEvento(e.estado);
                            return (
                                <Table.Tr key={e.id}>
                                    <Table.Td>{e.nombre}</Table.Td>
                                    <Table.Td>{e.cliente || '—'}</Table.Td>
                                    <Table.Td>{e.ubicacion || '—'}</Table.Td>
                                    <Table.Td>{formatoFechaCalendario(e.fechaInicio)}</Table.Td>
                                    <Table.Td>{formatoFechaCalendario(e.fechaFin)}</Table.Td>
                                    <Table.Td>
                                        <Badge color={estado.color} variant="light">
                                            {estado.label}
                                        </Badge>
                                    </Table.Td>
                                    <Table.Td>
                                        <Group gap={4} wrap="nowrap">
                                            {onVer && (
                                                <Tooltip label="Ver detalle">
                                                    <ActionIcon
                                                        variant="subtle"
                                                        onClick={() => onVer(e)}
                                                        aria-label="Ver evento"
                                                    >
                                                        <IconEye size={16} />
                                                    </ActionIcon>
                                                </Tooltip>
                                            )}
                                            {onEditar && (
                                                <Tooltip label="Editar">
                                                    <ActionIcon
                                                        variant="subtle"
                                                        onClick={() => onEditar(e)}
                                                        aria-label="Editar evento"
                                                    >
                                                        <IconPencil size={16} />
                                                    </ActionIcon>
                                                </Tooltip>
                                            )}
                                        </Group>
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

export default EventosTable;