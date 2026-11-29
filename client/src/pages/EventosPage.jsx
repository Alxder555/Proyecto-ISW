import { useEffect, useMemo, useState } from 'react';
import {
  Title,
  Text,
  Button,
  Table,
  Paper,
  Stack,
  Group,
  Alert,
  LoadingOverlay,
  Badge,
  Box,
} from '@mantine/core';
import { obtenerEventos } from '../services/eventoService';
import { FormularioEvento } from '../components/FormularioEvento';
import { useAuth } from '../services/AuthContext';

const formatearFecha = (fechaIso) => {
  if (!fechaIso) return '—';
  const fecha = new Date(fechaIso);
  if (Number.isNaN(fecha.getTime())) return '—';
  return fecha.toLocaleString('es-CL', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
};

const formatearMonto = (valor) => {
  if (valor === null || valor === undefined || valor === '') return '—';
  const num = Number(valor);
  if (Number.isNaN(num)) return '—';
  return num.toLocaleString('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  });
};

const colorEstado = (estado) => {
  if (estado === 'ACTIVO') return 'teal';
  if (estado === 'FINALIZADO') return 'indigo';
  if (estado === 'CANCELADO') return 'red';
  return 'gray';
};

export default function EventosPage() {
  const [eventos, setEventos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [mostrarFormulario, setMostrarFormulario] = useState(false);

  const { usuario, cargando: cargandoAuth } = useAuth();
  const puedeCrearEvento = Boolean(usuario?.rolSupervisor || usuario?.rolAdministrador);

  const cargarEventos = async () => {
    setCargando(true);
    setError('');
    try {
      const data = await obtenerEventos();
      setEventos(Array.isArray(data) ? data : data.eventos || []);
    } catch (err) {
      setError(err.message || 'Error al cargar los eventos');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarEventos();
  }, []);

  const handleEventoCreado = async (respuesta) => {
    const eventoCreado = respuesta?.evento || respuesta;
    if (eventoCreado?.id) {
      setEventos((prev) => {
        const existe = prev.some((item) => item.id === eventoCreado.id);
        return existe
          ? prev.map((item) => (item.id === eventoCreado.id ? eventoCreado : item))
          : [...prev, eventoCreado];
      });
    } else {
      await cargarEventos();
    }
    setMostrarFormulario(false);
  };

  const eventosOrdenados = useMemo(() => {
    return [...eventos].sort((a, b) => Number(a.id ?? 0) - Number(b.id ?? 0));
  }, [eventos]);

  if (cargando || cargandoAuth) {
    return (
      <Box style={{ position: 'relative', minHeight: '200px' }}>
        <LoadingOverlay visible loaderProps={{ color: 'indigo', type: 'bars' }} />
      </Box>
    );
  }

  return (
    <Stack gap="xl">
      <Group
        justify="space-between"
        align="center"
        style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '1rem' }}
      >
        <Box>
          <Title order={2} fw={700} c="#1e293b">
            Eventos de Transmisión
          </Title>
          <Text size="sm" c="dimmed">
            Planifica, administra y supervisa las transmisiones programadas.
          </Text>
        </Box>

        {puedeCrearEvento && (
          <Button
            color={mostrarFormulario ? 'gray' : 'indigo'}
            variant={mostrarFormulario ? 'light' : 'filled'}
            radius="md"
            onClick={() => setMostrarFormulario((prev) => !prev)}
          >
            {mostrarFormulario ? 'Cerrar formulario' : '+ Nuevo Evento'}
          </Button>
        )}
      </Group>

      {error && (
        <Alert color="red" variant="light" radius="md">
          {error}
        </Alert>
      )}

      {puedeCrearEvento && mostrarFormulario && (
        <FormularioEvento onCreado={handleEventoCreado} />
      )}

      <Box>
        <Title order={4} mb="md" c="#334155">
          Listado de Eventos
        </Title>

        {eventosOrdenados.length === 0 ? (
          <Paper
            p="xl"
            radius="md"
            withBorder
            style={{ textAlign: 'center', backgroundColor: '#f8fafc' }}
          >
            <Text size="sm" c="dimmed">
              No hay eventos registrados todavía.
            </Text>
          </Paper>
        ) : (
          <Paper shadow="xs" radius="md" withBorder style={{ overflowX: 'auto' }}>
            <Table verticalSpacing="sm" horizontalSpacing="md" highlightOnHover>
              <Table.Thead bg="#f1f5f9">
                <Table.Tr>
                  <Table.Th>ID</Table.Th>
                  <Table.Th>Nombre</Table.Th>
                  <Table.Th>Cliente</Table.Th>
                  <Table.Th>Ubicación</Table.Th>
                  <Table.Th>Inicio</Table.Th>
                  <Table.Th>Término</Table.Th>
                  <Table.Th>Estado</Table.Th>
                  <Table.Th>Transmisión</Table.Th>
                  <Table.Th>Auspiciador</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {eventosOrdenados.map((evento) => {
                  const cliente =
                    evento.cliente?.nombre ??
                    evento.cliente ??
                    evento.nombreCliente ??
                    '—';
                  const valorTransmision =
                    evento.valorTransmision ?? evento.valor_transmision ?? null;
                  const aporteAuspiciador =
                    evento.aporteAuspiciador ??
                    evento.aporte_auspiciador ??
                    evento.auspiciador ??
                    null;

                  return (
                    <Table.Tr key={evento.id}>
                      <Table.Td>
                        <Text size="sm" fw={600} c="dimmed">
                          #{evento.id}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm" fw={600} c="indigo">
                          {evento.nombre}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm">{cliente || '—'}</Text>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm" c="dimmed">
                          {evento.ubicacion || '—'}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm" c="dimmed">
                          {formatearFecha(evento.fechaInicio)}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm" c="dimmed">
                          {formatearFecha(evento.fechaFin)}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Badge color={colorEstado(evento.estado)} variant="light">
                          {evento.estado}
                        </Badge>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm" fw={500}>
                          {formatearMonto(valorTransmision)}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm" fw={500}>
                          {formatearMonto(aporteAuspiciador)}
                        </Text>
                      </Table.Td>
                    </Table.Tr>
                  );
                })}
              </Table.Tbody>
            </Table>
          </Paper>
        )}
      </Box>
    </Stack>
  );
}