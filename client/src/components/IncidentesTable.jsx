import { Badge, Button, Loader, Paper, Table, Text } from "@mantine/core";
import EstadoBadge from "./EstadoBadge";

const ORIGENES = {
    DEVOLUCION: 'Devolución',
    ACTUALIZACION_MANUAL: 'Edición manual',
};

const formatoFechaHora = (fecha) =>
    new Date(fecha).toLocaleString('es-CL', { dateStyle: 'short', timeStyle: 'short' });

function IncidentesTable({ incidentes = [], cargando, onRevisar, revisandoId = null, mensajeVacio = 'No se encuentran incidentes', }) {

    const columnas = onRevisar ? 7 : 6;

    return (
        <Paper withBorder radius="md" style={{ overflowX: 'auto' }}>
            <Table verticalSpacing="sm" horizontalSpacing="md">
                <Table.Thead>
                    <Table.Tr>
                        <Table.Th>Equipo</Table.Th>
                        <Table.Th>Tipo</Table.Th>
                        <Table.Th>Evento</Table.Th>
                        <Table.Th>Origen</Table.Th>
                        <Table.Th>Fecha</Table.Th>
                        <Table.Th>Estado</Table.Th>
                        {onRevisar && <Table.Th>Acciones</Table.Th>}
                    </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                    {cargando && incidentes.length === 0 ? (
                        <Table.Tr>
                            <Table.Td colSpan={columnas}>
                                <Loader size="sm" mx="auto" display="block" my="md" />
                            </Table.Td>
                        </Table.Tr>
                    ) : incidentes.length === 0 ? (
                        <Table.Tr>
                            <Table.Td colSpan={columnas}>
                                <Text size="sm" c="dimmed" ta="center" py="md">
                                    {mensajeVacio}
                                </Text>
                            </Table.Td>
                        </Table.Tr>
                    ) : (
                        incidentes.map((i) => (
                            <Table.Tr key={i.id}>
                                <Table.Td>
                                    {i.equipo?.nombre || '—'}
                                    {i.equipo && (
                                        <Text size="xs" c="dimmed">
                                            {i.equipo.marca} {i.equipo.modelo}
                                        </Text>
                                    )}
                                </Table.Td>
                                <Table.Td>
                                    <EstadoBadge estado={i.tipo} />
                                </Table.Td>
                                <Table.Td>{i.evento?.nombre || '—'}</Table.Td>
                                <Table.Td>
                                    {ORIGENES[i.origen] ?? i.origen}
                                    {i.observaciones && (
                                        <Text size="xs" c="dimmed" maw={260}>
                                            {i.observaciones}
                                        </Text>
                                    )}
                                </Table.Td>
                                <Table.Td>{formatoFechaHora(i.fecha)}</Table.Td>
                                <Table.Td>
                                    {i.revisado ? (
                                        <>
                                            <Badge color="green" variant="light">Revisado</Badge>
                                            {i.fechaRevision && (
                                                <Text size="xs" c="dimmed">
                                                    {formatoFechaHora(i.fechaRevision)}
                                                </Text>
                                            )}
                                        </>
                                    ) : (
                                        <Badge color="orange" variant="light">Pendiente</Badge>
                                    )}
                                </Table.Td>
                                {onRevisar && (
                                    <Table.Td>
                                        {!i.revisado && (
                                            <Button
                                                size="xs"
                                                variant="light"
                                                loading={revisandoId === i.id}
                                                onClick={() => onRevisar(i)}
                                            >
                                                Marcar como revisado
                                            </Button>
                                        )}
                                    </Table.Td>
                                )}
                            </Table.Tr>
                        ))
                    )}
                </Table.Tbody>
            </Table>
        </Paper>
    );
}

export default IncidentesTable;