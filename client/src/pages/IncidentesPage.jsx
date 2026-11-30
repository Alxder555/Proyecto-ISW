import { useMemo, useState } from 'react';
import { Alert, Button, Group, SegmentedControl, Stack, Text, Title } from '@mantine/core';
import { IconRefresh } from '@tabler/icons-react';
import IncidentesTable from '../components/IncidentesTable';
import { useIncidentes } from '../hooks/useIncidentes';
import { useAuth } from '../services/AuthContext';
import { tienePrivilegio } from '../config/menu';

const MENSAJES_VACIO = {
    pendientes: 'No hay incidentes pendientes de revisión',
    revisados: 'Aún no hay incidentes revisados',
    todos: 'No se encuentran incidentes',
};

function IncidentesPage() {
    const { usuario } = useAuth();
    const puedeRevisar = tienePrivilegio(usuario, ['rolSupervisor']);

    const { incidentes, cargando, error, marcarIncidente, recargar } = useIncidentes();

    const [filtro, setFiltro] = useState('pendientes');
    const [revisandoId, setRevisandoId] = useState(null);
    const [errorRevision, setErrorRevision] = useState(null);

    const pendientes = useMemo(() => incidentes.filter((i) => !i.revisado).length, [incidentes]);

    const filtrados = useMemo(
        () =>
            incidentes.filter((i) => {
                if (filtro === 'pendientes') return !i.revisado;
                if (filtro === 'revisados') return i.revisado;
                return true;
            }),
        [incidentes, filtro],
    );

    async function revisar(incidente) {
        setRevisandoId(incidente.id);
        setErrorRevision(null);
        try {
            await marcarIncidente(incidente.id);
        } catch (err) {
            setErrorRevision(err.message);
            // Si otro supervisor ya lo revisó (409) o no existe (404), se refresca la lista
            if (err.status === 409 || err.status === 404) recargar();
        } finally {
            setRevisandoId(null);
        }
    }

    return (
        <Stack>
            <Group justify="space-between" align="flex-end">
                <div>
                    <Title order={1}>Incidentes</Title>
                    <Text size="sm" c="dimmed">Reportes de inventario</Text>
                </div>
                <Button
                    variant="default"
                    leftSection={<IconRefresh size={16} />}
                    onClick={recargar}
                    loading={cargando}
                >
                    Actualizar
                </Button>
            </Group>

            <SegmentedControl
                value={filtro}
                onChange={setFiltro}
                data={[
                    { value: 'pendientes', label: `Pendientes (${pendientes})` },
                    { value: 'revisados', label: 'Revisados' },
                    { value: 'todos', label: 'Todos' },
                ]}
                w={{ base: '100%', sm: 380 }}
            />

            {errorRevision && (
                <Alert
                    color="red"
                    variant="light"
                    withCloseButton
                    onClose={() => setErrorRevision(null)}
                >
                    {errorRevision}
                </Alert>
            )}

            {error ? (
                <Alert color="red" title="No se pudieron cargar los incidentes">
                    <Group justify="space-between">
                        <Text size="sm">{error}</Text>
                        <Button size="xs" variant="light" color="red" onClick={recargar}>
                            Reintentar
                        </Button>
                    </Group>
                </Alert>
            ) : (
                <IncidentesTable
                    incidentes={filtrados}
                    cargando={cargando}
                    onRevisar={puedeRevisar ? revisar : undefined}
                    revisandoId={revisandoId}
                    mensajeVacio={MENSAJES_VACIO[filtro]}
                />
            )}
        </Stack>
    );
}

export default IncidentesPage;