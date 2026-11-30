import { useEffect, useMemo, useState } from 'react';
import { Alert, Button, Group, Stack, Text, TextInput, Title } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconPlus, IconRefresh, IconSearch } from '@tabler/icons-react';
import { useAuth } from '../services/AuthContext';
import { useEventos } from '../hooks/useEventos';
import { useKits } from '../hooks/useKits';
import { listarOperadores } from '../services/operadorService';
import { tienePrivilegio } from '../config/menu';
import EventosTable from '../components/EventosTable';
import EventoFormModal from '../components/EventoFormModal';
import EventoDrawer from '../components/EventoDrawer';

function EventosPage() {
    const { usuario } = useAuth();
    const puedeEditar = tienePrivilegio(usuario, ['rolSupervisor']);

    const { eventos, cargando, error, agregarEvento, editarEvento, recargar } = useEventos();
    const { kits } = useKits();
    const [operadores, setOperadores] = useState([]);
    const [errorOperadores, setErrorOperadores] = useState(null);

    const [modalAbierto, modal] = useDisclosure(false);
    const [drawerAbierto, drawer] = useDisclosure(false);
    const [seleccionadoId, setSeleccionadoId] = useState(null);
    const [eventoEditando, setEventoEditando] = useState(null);
    const [busqueda, setBusqueda] = useState('');
    const [exito, setExito] = useState(null);

    useEffect(() => {
        if (!puedeEditar) return;
        listarOperadores().then(setOperadores).catch((err) => setErrorOperadores(err.message));
    }, [puedeEditar]);

    const seleccionado = eventos.find((e) => e.id === seleccionadoId) ?? null;

    const filtrados = useMemo(() => {
        const texto = busqueda.trim().toLowerCase();
        if (!texto) return eventos;
        return eventos.filter((e) =>
            [e.nombre, e.cliente, e.ubicacion].some((v) => v?.toLowerCase().includes(texto)),
        );
    }, [eventos, busqueda]);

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

    function abrirDetalle(evento) {
        setSeleccionadoId(evento.id);
        drawer.open();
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
                    {puedeEditar && (
                        <Button leftSection={<IconPlus size={16} />} onClick={abrirNuevo}>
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
            ) : (
                <EventosTable
                    eventos={filtrados}
                    cargando={cargando}
                    onVer={abrirDetalle}
                    onEditar={puedeEditar ? abrirEdicion : undefined}
                    mensajeVacio={
                        eventos.length === 0
                            ? 'Aún no hay eventos registrados'
                            : 'Ningún evento coincide con la búsqueda'
                    }
                />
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
                onEditar={puedeEditar ? abrirEdicion : undefined}
            />
        </Stack>
    );
}

export default EventosPage;