import { Badge, Drawer, Group, Stack, Text, Button } from '@mantine/core';
import { IconPencil } from '@tabler/icons-react';
import { estadoEvento } from '../config/estadosEvento';
import { estadoKit } from '../config/estadosKit';
import { formatoFechaCalendario } from '../utils/fechas';

function Dato({ etiqueta, children }) {
    return (
        <div>
            <Text size="xs" c="dimmed">{etiqueta}</Text>
            <Text>{children}</Text>
        </div>
    );
}

function EventoDrawer({ opened, onClose, evento, onEditar }) {
    const estado = evento ? estadoEvento(evento.estado) : null;

    return (
        <Drawer
            opened={opened}
            onClose={onClose}
            position="right"
            size="lg"
            title={<Text size="lg">{evento?.nombre ?? 'Evento'}</Text>}
        >
            {evento && (
                <Stack>
                    <Group justify="space-between">
                        <Badge color={estado.color} variant="light">{estado.label}</Badge>
                        {onEditar && (
                            <Button
                                variant="light"
                                size="xs"
                                leftSection={<IconPencil size={14} />}
                                onClick={() => onEditar(evento)}
                            > Editar </Button>
                        )}
                    </Group>

                    <Group gap="xl" align="flex-start">
                        <Dato etiqueta="Cliente">{evento.cliente || '—'}</Dato>
                        <Dato etiqueta="Ubicación">{evento.ubicacion}</Dato>
                        <Dato etiqueta="Inicio">{formatoFechaCalendario(evento.fechaInicio)}</Dato>
                        <Dato etiqueta="Término">
                            {evento.fechaFin ? formatoFechaCalendario(evento.fechaFin) : 'Sin definir'}
                        </Dato>
                    </Group>

                    <Text fw={500}>Operadores ({evento.operadores?.length ?? 0})</Text>
                    {evento.operadores?.length ? (
                        <Stack gap={4}>
                            {evento.operadores.map((o) => (
                                <Text key={o.id} size="sm">
                                    {o.nombre} <Text span c="dimmed">· {o.funcion}</Text>
                                </Text>
                            ))}
                        </Stack>
                    ) : (
                        <Text size="sm" c="dimmed">Sin operadores asignados.</Text>
                    )}

                    <Text fw={500}>Kits ({evento.kits?.length ?? 0})</Text>
                    {evento.kits?.length ? (
                        <Stack gap={4}>
                            {evento.kits.map((k) => {
                                const e = estadoKit(k.estado);
                                return (
                                    <Group key={k.id} gap="xs">
                                        <Text size="sm">{k.nombre}</Text>
                                        <Badge color={e.color} variant="light" size="sm">{e.label}</Badge>
                                    </Group>
                                );
                            })}
                        </Stack>
                    ) : (
                        <Text size="sm" c="dimmed">Sin kits asociados.</Text>
                    )}
                </Stack>
            )}
        </Drawer>
    );
}

export default EventoDrawer;