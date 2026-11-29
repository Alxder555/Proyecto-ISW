import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Group,
  LoadingOverlay,
  Paper,
  Select,
  SimpleGrid,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { IconRefresh, IconSearch } from '@tabler/icons-react';
import { obtenerPerdidasMes } from '../services/perdidasService';

const MESES = [
  { value: '1', label: 'Enero' },
  { value: '2', label: 'Febrero' },
  { value: '3', label: 'Marzo' },
  { value: '4', label: 'Abril' },
  { value: '5', label: 'Mayo' },
  { value: '6', label: 'Junio' },
  { value: '7', label: 'Julio' },
  { value: '8', label: 'Agosto' },
  { value: '9', label: 'Septiembre' },
  { value: '10', label: 'Octubre' },
  { value: '11', label: 'Noviembre' },
  { value: '12', label: 'Diciembre' },
];

const formatearMonto = (valor) => {
  const num = Number(valor || 0);
  if (Number.isNaN(num)) return '$0';
  return num.toLocaleString('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  });
};

const formatearFecha = (fechaIso) => {
  if (!fechaIso) return '—';
  const fecha = new Date(fechaIso);
  if (Number.isNaN(fecha.getTime())) return '—';
  return fecha.toLocaleDateString('es-CL', { dateStyle: 'short' });
};

const colorEstado = (estado) => {
  if (estado === 'ACTIVO') return 'teal';
  if (estado === 'FINALIZADO') return 'indigo';
  if (estado === 'CANCELADO') return 'red';
  return 'gray';
};

function PerdidasPage() {
  const ahora = new Date();
  const anioActual = ahora.getFullYear();

  const [anio, setAnio] = useState(String(anioActual));
  const [mes, setMes] = useState(String(ahora.getMonth() + 1));
  const [busqueda, setBusqueda] = useState('');
  const [estado, setEstado] = useState(null);

  const [resumen, setResumen] = useState({
    totalPerdidasMes: 0,
    totalEventos: 0,
    eventos: [],
  });
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const opcionesAnio = useMemo(
    () =>
      Array.from({ length: 6 }, (_, idx) => {
        const y = String(anioActual - 3 + idx);
        return { value: y, label: y };
      }),
    [anioActual]
  );

  const opcionesEstado = useMemo(() => {
    const estadosUnicos = Array.from(
      new Set((resumen.eventos || []).map((ev) => ev.estado).filter(Boolean))
    );
    return estadosUnicos.map((val) => ({ value: val, label: val }));
  }, [resumen.eventos]);

  const cargarPerdidas = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      const data = await obtenerPerdidasMes(anio, mes);
      setResumen({
        totalPerdidasMes: Number(data?.totalPerdidasMes || 0),
        totalEventos: Number(data?.totalEventos || 0),
        eventos: Array.isArray(data?.eventos) ? data.eventos : [],
      });
    } catch (err) {
      setError(err.message || 'Error al cargar el resumen de pérdidas');
    } finally {
      setCargando(false);
    }
  }, [anio, mes]);

  useEffect(() => {
    cargarPerdidas();
  }, [cargarPerdidas]);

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
            onClick={cargarPerdidas}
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
            <Button size="xs" variant="light" color="red" onClick={cargarPerdidas}>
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
                {formatearMonto(resumen.totalPerdidasMes)}
              </Text>
            </Paper>
            <Paper withBorder p="md" radius="md">
              <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                Eventos evaluados
              </Text>
              <Text size="xl" fw={700} mt={4}>
                {resumen.totalEventos}
              </Text>
            </Paper>
          </SimpleGrid>

          <Paper withBorder radius="md" style={{ overflowX: 'auto' }}>
            <Table verticalSpacing="sm" horizontalSpacing="md">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>ID</Table.Th>
                  <Table.Th>Evento</Table.Th>
                  <Table.Th>Cliente</Table.Th>
                  <Table.Th>Fecha inicio</Table.Th>
                  <Table.Th>Estado</Table.Th>
                  <Table.Th>Gastos</Table.Th>
                  <Table.Th>Pérdida total</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {filtrados.length === 0 ? (
                  <Table.Tr>
                    <Table.Td colSpan={7}>
                      <Text size="sm" c="dimmed" ta="center" py="md">
                        {hayFiltros
                          ? 'Ningún evento coincide con los filtros aplicados'
                          : 'Aún no hay eventos registrados para este período'}
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                ) : (
                  filtrados.map((ev) => {
                    const idEvento = ev.eventoId ?? ev.id;
                    return (
                      <Table.Tr key={idEvento}>
                        <Table.Td>#{idEvento}</Table.Td>
                        <Table.Td fw={500}>{ev.nombre}</Table.Td>
                        <Table.Td>{ev.cliente || '—'}</Table.Td>
                        <Table.Td>{formatearFecha(ev.fechaInicio)}</Table.Td>
                        <Table.Td>
                          <Badge color={colorEstado(ev.estado)} variant="light">
                            {ev.estado}
                          </Badge>
                        </Table.Td>
                        <Table.Td>{ev.cantidadGastos ?? 0}</Table.Td>
                        <Table.Td fw={600} c="red">
                          {formatearMonto(ev.totalPerdidas)}
                        </Table.Td>
                      </Table.Tr>
                    );
                  })
                )}
              </Table.Tbody>
            </Table>
          </Paper>
        </>
      )}
    </Stack>
  );
}

export default PerdidasPage;