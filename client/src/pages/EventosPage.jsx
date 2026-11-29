import { useEffect, useMemo, useState } from 'react';
import {
    ActionIcon, Alert, Badge, Button, Group, Loader, Stack, Table, Text, TextInput, Title,
    Tooltip,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconEye, IconPlus, IconRefresh, IconSearch, IconPencil } from '@tabler/icons-react';
import { useAuth } from '../services/AuthContext';
import { useEventos } from '../hooks/useEventos';
import { useKits } from '../hooks/useKits';
import { listarOperadores } from '../services/operadorService';
import { tienePrivilegio } from '../config/menu';
import { estadoEvento } from '../config/estadosEvento';
import { formatoFechaCalendario } from '../utils/fechas';
import EventoFormModal from '../components/EventoFormModal';
import EventoDrawer from '../components/EventoDrawer';

function EventosPage() {
    const { usuario } = useAuth();
    const puedeCrear = tienePrivilegio(usuario, ['rolSupervisor']);

    const { eventos, cargando, error, agregarEvento, editarEvento, recargar } = useEventos();
    const { kits } = useKits();
    const [operadores, setOperadores] = useState([]);
    const [errorOperadores, setErrorOperadores] = useState(null);

    const [modalAbierto, modal] = useDisclosure(false);
    const [drawerAbierto, drawer] = useDisclosure(false);
    const [seleccionadoId, setSeleccionadoId] = useState(null);
    const [busqueda, setBusqueda] = useState('');
    const [exito, setExito] = useState(null);
    const [eventoEditando, setEventoEditando] = useState(null);

    useEffect(() => {
        if (!puedeCrear) return;
        listarOperadores().then(setOperadores).catch((err) => setErrorOperadores(err.message));
    }, [puedeCrear]);

    const seleccionado = eventos.find((e) => e.id === seleccionadoId) ?? null;

    const filtrados = useMemo(() => {
        const texto = busqueda.trim().toLowerCase();
        if (!texto) return eventos;
        return eventos.filter((e) =>
            [e.nombre, e.cliente, e.ubicacion].some((v) => v?.toLowerCase().includes(texto)),
        );
    }, [eventos, busqueda]);

    async function crear(datos) {
        const evento = await agregarEvento(datos);
        setExito(`Evento "${evento.nombre}" creado correctamente`);
    }

    function abrirDetalle(evento) {
        setSeleccionadoId(evento.id);
        drawer.open();
    }

    function abrirNuevo() {
        setEventoEditando(null);
        modal.open();
    }

    function abrirEdicion(evento) {
        setEventoEditando(evento);
        drawer.close(); // si se abrió desde el detalle
        modal.open();
    }

    async function guardar(datos) {
        if (eventoEditando) {
            const evento = await editarEvento(eventoEditando.id, datos);
            setExito(`Evento "${evento.nombre}" actualizado correctamente`);
        } else {
            const evento = await agregarEvento(datos);
            setExito(`Evento "${evento.nombre}" creado correctamente`);
        }
    }

    return (
        <Stack>
            <Group justify="space-between" align="flex-end">
                <div>
                    <Title order={2}>Eventos</Title>
                    {!cargando && !error && (
                        <Text size="sm" c="dimmed">
                            {filtrados.length} de {eventos.length} eventos
                        </Text>
                    )}
                </div>
                <Group>
                    <Button
                        variant="default"
                        leftSection={<IconRefresh size={16} />}
                        onClick={recargar}
                        loading={cargando}
                    >
                        Actualizar
                    </Button>
                    {puedeCrear && (
                        <Button leftSection={<IconPlus size={16} />} onClick={modal.open}>
                            Nuevo evento
                        </Button>
                    )}
                </Group>
            </Group>

            {exito && (
                <Alert color="green" variant="light" withCloseButton onClose={() => setExito(null)}>
                    {exito}
                </Alert>
            )}
            {errorOperadores && (
                <Alert color="orange" variant="light" title="No se pudieron cargar los operadores">
                    {errorOperadores}
                </Alert>
            )}

            <TextInput
                placeholder="Buscar por nombre, cliente o ubicación"
                leftSection={<IconSearch size={16} />}
                value={busqueda}
                onChange={(e) => setBusqueda(e.currentTarget.value)}
                w={{ base: '100%', sm: 360 }}
            />

            {error ? (
                <Alert color="red" title="No se pudieron cargar los eventos">
                    <Group justify="space-between">
                        <Text size="sm">{error}</Text>
                        <Button size="xs" variant="light" color="red" onClick={recargar}>
                            Reintentar
                        </Button>
                    </Group>
                </Alert>
            ) : cargando && eventos.length === 0 ? (
                <Loader />
            ) : filtrados.length === 0 ? (
                <Text c="dimmed">
                    {eventos.length === 0
                        ? 'Aún no hay eventos registrados'
                        : 'Ningún evento coincide con la búsqueda'}
                </Text>
            ) : (
                <Table.ScrollContainer minWidth={720}>
                    <Table highlightOnHover verticalSpacing="sm">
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
                            {filtrados.map((e) => {
                                const estado = estadoEvento(e.estado);
                                return (
                                    <Table.Tr key={e.id}>
                                        <Table.Td>{e.nombre}</Table.Td>
                                        <Table.Td>{e.cliente || '—'}</Table.Td>
                                        <Table.Td>{e.ubicacion}</Table.Td>
                                        <Table.Td>{formatoFechaCalendario(e.fechaInicio)}</Table.Td>
                                        <Table.Td>{formatoFechaCalendario(e.fechaFin)}</Table.Td>
                                        <Table.Td>
                                            <Badge color={estado.color} variant="light">{estado.label}</Badge>
                                        </Table.Td>
                                        <Table.Td>
                                            <Group gap={4} wrap="nowrap">
                                                <Tooltip label="Ver detalle">
                                                    <ActionIcon variant="subtle" onClick={() => abrirDetalle(e)} aria-label="Ver evento">
                                                        <IconEye size={16} />
                                                    </ActionIcon>
                                                </Tooltip>
                                                {puedeCrear && (
                                                    <Tooltip label="Editar">
                                                        <ActionIcon variant="subtle" onClick={() => abrirEdicion(e)} aria-label="Editar evento">
                                                            <IconPencil size={16} />
                                                        </ActionIcon>
                                                    </Tooltip>
                                                )}
                                            </Group>
                                        </Table.Td>
                                    </Table.Tr>
                                );
                            })}
                        </Table.Tbody>
                    </Table>
                </Table.ScrollContainer>
            )}

            <EventoFormModal
                opened={modalAbierto}
                onClose={modal.close}
                onSubmit={guardar}
                operadores={operadores}
                kits={kits}
                evento={eventoEditando}
            />

            <EventoDrawer
                opened={drawerAbierto}
                onClose={drawer.close}
                evento={seleccionado}
                onEditar={puedeCrear ? abrirEdicion : undefined}
            />
        </Stack>
    );
}

export default EventosPage;
