import { useMemo, useState } from 'react';
import {
  Alert,
  Button,
  Group,
  LoadingOverlay,
  Paper,
  Select,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { IconRefresh, IconSearch } from '@tabler/icons-react';
import PerdidasTable from '../components/PerdidasTable';
import { formatearMontoCLP, MESES } from '../config/finanzas';
import { usePerdidasMes } from '../hooks/useFinanzas';

const obtenerMontoPerdida = (ev) =>
  Number(
    ev?.totalPerdidas ??
      ev?.perdidaTotalEvento ??
      ev?.perdidaTotal ??
      ev?.perdida ??
      0
  );

function PerdidasPage() {
  const ahora = new Date();
  const anioActual = ahora.getFullYear();

  const [anio, setAnio] = useState(String(anioActual));
  const [mes, setMes] = useState(String(ahora.getMonth() + 1));
  const [busqueda, setBusqueda] = useState('');
  const [estado, setEstado] = useState(null);

  const { resumen, cargando, error, recargar } = usePerdidasMes(anio, mes);

  const opcionesAnio = useMemo(
    () =>
      Array.from({ length: 6 }, (_, idx) => {
        const y = String(anioActual - 3 + idx);
        return { value: y, label: y };
      }),
    [anioActual]
  );

  const opcionesEstado = useMemo(() => {
    const estadosBase = ['ACTIVO', 'FINALIZADO'];
    const estadosUnicos = Array.from(
      new Set([
        ...estadosBase,
        ...(resumen.eventos || []).map((ev) => ev.estado).filter(Boolean),
      ])
    );
    return estadosUnicos.map((val) => ({ value: val, label: val }));
  }, [resumen.eventos]);

  const filtrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return resumen.eventos.filter((ev) => {
      const coincideEstado = !estado || ev.estado === estado;
      const coincideTexto =
        !texto ||
        [ev.nombre, ev.cliente].some((campo) => campo?.toLowerCase().includes(texto));
      return coincideEstado && coincideTexto;
    });
  }, [resumen.eventos, busqueda, estado]);

  const hayFiltros = busqueda.trim() !== '' || estado !== null;
  const nombreMes = MESES.find((m) => m.value === mes)?.label || mes;

  const totalMostrado = useMemo(() => {
    if (!hayFiltros) return resumen.totalPerdidasMes;
    return filtrados.reduce((acc, ev) => acc + obtenerMontoPerdida(ev), 0);
  }, [hayFiltros, resumen.totalPerdidasMes, filtrados]);

  const eventosMostrados = hayFiltros ? filtrados.length : resumen.totalEventos;

  return (
    <Stack style={{ position: 'relative' }}>
      <LoadingOverlay visible={cargando} />

      <Group justify="space-between" align="flex-end">
        <div>
          <Title order={2}>Pérdidas</Title>
          {!cargando && !error && (
            <Text size="sm" c="dimmed">
              {filtrados.length} de {resumen.eventos.length} eventos en {nombreMes} {anio}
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
        </Group>
      </Group>

      <Group>
        <Select
          placeholder="Año"
          data={opcionesAnio}
          value={anio}
          onChange={(val) => val && setAnio(val)}
          w={{ base: '50%', sm: 130 }}
        />
        <Select
          placeholder="Mes"
          data={MESES}
          value={mes}
          onChange={(val) => val && setMes(val)}
          w={{ base: '50%', sm: 160 }}
        />
        <TextInput
          placeholder="Buscar por evento o cliente"
          leftSection={<IconSearch size={16} />}
          value={busqueda}
          onChange={(e) => setBusqueda(e.currentTarget.value)}
          w={{ base: '100%', sm: 280 }}
        />
        <Select
          placeholder="Todos los estados"
          data={opcionesEstado}
          value={estado}
          onChange={setEstado}
          clearable
          w={{ base: '100%', sm: 190 }}
        />
      </Group>

      {error ? (
        <Alert color="red" title="No se pudieron cargar las pérdidas">
          <Group justify="space-between">
            <Text size="sm">{error}</Text>
            <Button size="xs" variant="light" color="red" onClick={recargar}>
              Reintentar
            </Button>
          </Group>
        </Alert>
      ) : (
        <>
          <SimpleGrid cols={{ base: 1, sm: 2 }}>
            <Paper withBorder p="md" radius="md">
              <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                Total pérdidas del mes
              </Text>
              <Text size="xl" fw={700} c="red" mt={4}>
                {formatearMontoCLP(totalMostrado)}
              </Text>
            </Paper>
            <Paper withBorder p="md" radius="md">
              <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                Eventos evaluados
              </Text>
              <Text size="xl" fw={700} mt={4}>
                {eventosMostrados}
              </Text>
            </Paper>
          </SimpleGrid>

          <PerdidasTable eventos={filtrados} hayFiltros={hayFiltros} />
        </>
      )}
    </Stack>
  );
}

export default PerdidasPage;
