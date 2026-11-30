import { ActionIcon, Badge, Loader, Paper, Table, Text, Tooltip } from "@mantine/core";
import { IconEye } from "@tabler/icons-react";

const formatoFecha = (fecha) =>
    new Date(fecha).toLocaleString('es-CL', { dateStyle: 'short', timeStyle: 'short' });

function AsignacionTable({asignaciones = [],cargando, onVer, puedeEditar = false, mensajeVacio = 'No se encuentran asignaciones',}) {
    return (
        <Paper withBorder radius="md" style={{ overflowX: 'auto' }}>
            <Table highlightOnHover verticalSpacing="sm" horizontalSpacing="md" miw={640}>
                <Table.Thead>
                    <Table.Tr>
                        <Table.Th>Evento</Table.Th>
                        <Table.Th>Kit</Table.Th>
                        <Table.Th>Equipos</Table.Th>
                        <Table.Th>Entrega</Table.Th>
                        <Table.Th>Devolución</Table.Th>
                        <Table.Th />
                    </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                    {cargando && asignaciones.length === 0 ? (
                        <Table.Tr>
                            <Table.Td colSpan={6}>
                                <Loader size="sm" mx="auto" display="block" my="md" />
                            </Table.Td>
                        </Table.Tr>
                    ) : asignaciones.length === 0 ? (
                        <Table.Tr>
                            <Table.Td colSpan={6}>
                                <Text size="sm" c="dimmed" ta="center" py="md">
                                    {mensajeVacio}
                                </Text>
                            </Table.Td>
                        </Table.Tr>
                    ) : (
                        asignaciones.map((a) => (
                            <Table.Tr key={a.id}>
                                <Table.Td>{a.evento?.nombre || '—'}</Table.Td>
                                <Table.Td>{a.kit?.nombre || '—'}</Table.Td>
                                <Table.Td>{a.detalles.length}</Table.Td>
                                <Table.Td>{formatoFecha(a.fechaEntrega)}</Table.Td>
                                <Table.Td>
                                    {a.fechaDevolucion ? (
                                        formatoFecha(a.fechaDevolucion)
                                    ) : (
                                        <Badge color="blue" variant="light">Pendiente</Badge>
                                    )}
                                </Table.Td>
                                <Table.Td>
                                    {onVer && (
                                        <Tooltip
                                            label={
                                                a.fechaDevolucion || !puedeEditar
                                                    ? 'Ver detalle'
                                                    : 'Ver / devolver'
                                            }
                                        >
                                            <ActionIcon
                                                variant="subtle"
                                                onClick={() => onVer(a)}
                                                aria-label="Ver asignación"
                                            >
                                                <IconEye size={16} />
                                            </ActionIcon>
                                        </Tooltip>
                                    )}
                                </Table.Td>
                            </Table.Tr>
                        ))
                    )}
                </Table.Tbody>
            </Table>
        </Paper>
    );
}

export default AsignacionTable;