import { useMemo, useState } from 'react';
import { Alert, Button, Group, Stack, Text, Title } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconPlus, IconRefresh } from '@tabler/icons-react';
import { useAuth } from '../services/AuthContext';
import { useKits } from '../hooks/useKits';
import { useEquipos } from '../hooks/useEquipos';
import { tienePrivilegio } from '../config/menu';
import KitsTable from '../components/KitsTable';
import KitFormModal from '../components/KitFormModal';
import KitDrawer from '../components/KitDrawer';

function KitsPage() {
  const { usuario } = useAuth();
  const puedeEditar = tienePrivilegio(usuario, ['rolInventario']);

  const { kits, cargando, error, agregarKit, recargar } = useKits();
  const { equipos, recargar: recargarEquipos } = useEquipos();

  const [modalAbierto, modal] = useDisclosure(false);
  const [drawerAbierto, drawer] = useDisclosure(false);
  const [kitSeleccionado, setKitSeleccionado] = useState(null);
  const [exito, setExito] = useState(null);

  // Solo equipos en buen estado y sin kit pueden añadirse
  const equiposDisponibles = useMemo(
    () => equipos.filter((e) => e.estado === 'BUEN_ESTADO' && !e.kit),
    [equipos],
  );

  async function crear(datos) {
    const kit = await agregarKit(datos);
    setExito(`Kit "${kit.nombre}" creado correctamente`);
  }

  function abrirDetalle(kit) {
    setKitSeleccionado(kit.id);
    drawer.open();
  }

  function alCambiarKit() {
    recargar();
    recargarEquipos();
  }

  return (
    <Stack>
      <Group justify="space-between" align="flex-end">
        <div>
          <Title order={2}>Kits</Title>
          {!cargando && !error && (
            <Text size="sm" c="dimmed">{kits.length} kits</Text>
          )}
        </div>
        <Group>
          <Button
            variant="default"
            leftSection={<IconRefresh size={16} />}
            onClick={alCambiarKit}
            loading={cargando}
          >
            Actualizar
          </Button>
          {puedeEditar && (
            <Button leftSection={<IconPlus size={16} />} onClick={modal.open}>
              Nuevo kit
            </Button>
          )}
        </Group>
      </Group>

      {exito && (
        <Alert color="green" variant="light" withCloseButton onClose={() => setExito(null)}>
          {exito}
        </Alert>
      )}

      {error ? (
        <Alert color="red" title="No se pudieron cargar los kits">
          <Group justify="space-between">
            <Text size="sm">{error}</Text>
            <Button size="xs" variant="light" color="red" onClick={recargar}>
              Reintentar
            </Button>
          </Group>
        </Alert>
      ) : (
        <KitsTable
          kits={kits}
          cargando={cargando}
          onVer={abrirDetalle}
          mensajeVacio="Aún no hay kits registrados"
        />
      )}

      <KitFormModal opened={modalAbierto} onClose={modal.close} onSubmit={crear} />

      <KitDrawer
        opened={drawerAbierto}
        onClose={drawer.close}
        kitId={kitSeleccionado}
        equiposDisponibles={equiposDisponibles}
        puedeEditar={puedeEditar}
        onCambio={alCambiarKit}
      />
    </Stack>
  );
}

export default KitsPage;