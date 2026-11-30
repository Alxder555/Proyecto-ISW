import { ActionIcon, Badge, Loader, Paper, Table, Text, Tooltip } from "@mantine/core";
import { IconEye } from "@tabler/icons-react";
import { estadoKit } from "../config/estadosKit";

const contarEquipos = (kit) => kit.equipos?.length ?? kit._count?.equipos ?? 0;

function KitsTable({ kits = [], cargando, onVer, mensajeVacio = 'No se encuentran kits' }) {
    return (
        <Paper withBorder radius="md" style={{ overflowX: 'auto' }}>
            <Table highlightOnHover verticalSpacing="sm" horizontalSpacing="md" miw={500}>
                <Table.Thead>
                    <Table.Tr>
                        <Table.Th>Nombre</Table.Th>
                        <Table.Th>Estado</Table.Th>
                        <Table.Th>Equipos</Table.Th>
                        <Table.Th />
                    </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                    {cargando && kits.length === 0 ? (
                        <Table.Tr>
                            <Table.Td colSpan={4}>
                                <Loader size="sm" mx="auto" display="block" my="md" />
                            </Table.Td>
                        </Table.Tr>
                    ) : kits.length === 0 ? (
                        <Table.Tr>
                            <Table.Td colSpan={4}>
                                <Text size="sm" c="dimmed" ta="center" py="md">
                                    {mensajeVacio}
                                </Text>
                            </Table.Td>
                        </Table.Tr>
                    ) : (
                        kits.map((kit) => {
                            const estado = estadoKit(kit.estado);
                            return (
                                <Table.Tr key={kit.id}>
                                    <Table.Td>{kit.nombre}</Table.Td>
                                    <Table.Td>
                                        <Badge color={estado.color} variant="light">
                                            {estado.label}
                                        </Badge>
                                    </Table.Td>
                                    <Table.Td>{contarEquipos(kit)}</Table.Td>
                                    <Table.Td>
                                        {onVer && (
                                            <Tooltip label="Ver y gestionar">
                                                <ActionIcon
                                                    variant="subtle"
                                                    onClick={() => onVer(kit)}
                                                    aria-label="Ver kit"
                                                >
                                                    <IconEye size={16} />
                                                </ActionIcon>
                                            </Tooltip>
                                        )}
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

export default KitsTable;