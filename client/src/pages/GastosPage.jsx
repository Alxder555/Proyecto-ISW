import { useEffect, useMemo, useState } from 'react';
import {
  TextInput,
  Select,
  Button,
  Table,
  Paper,
  Title,
  Text,
  Group,
  Stack,
  Alert,
  LoadingOverlay,
  Box,
  SimpleGrid,
  Modal,
  Badge,
  Textarea,
} from '@mantine/core';
import {
  obtenerGastos,
  crearGasto,
  actualizarGasto,
  eliminarGasto,
  obtenerEquipos,
} from '../services/gastoService';

const OPCIONES_TIPO_GASTO = [
  { value: 'MOVILIZACION', label: 'Movilización' },
  { value: 'PEAJE', label: 'Peaje' },
  { value: 'PERDIDA_EQUIPO', label: 'Pérdida de equipo' },
];

const FORM_INICIAL = {
  eventoId: '',
  tipo: 'MOVILIZACION',
  monto: '',
  puntoSalida: '',
  puntoLlegada: '',
  modeloEquipo: '',
  comprobante: '',
  observacion: '',
};

const formatearMonto = (valor) => {
  const num = Number(valor);
  if (Number.isNaN(num)) return '—';
  return num.toLocaleString('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  });
};

const formatearFecha = (fechaStr) => {
  if (!fechaStr) return '—';
  const fecha = new Date(fechaStr);
  if (Number.isNaN(fecha.getTime())) return '—';
  return fecha.toLocaleDateString('es-CL');
};

const obtenerPrecioEquipo = (equipos, modeloBuscado) => {
  if (!modeloBuscado || !Array.isArray(equipos)) return null;
  const normalizado = modeloBuscado.trim().toLowerCase();
  if (!normalizado) return null;

  const encontrado = equipos.find((eq) => {
    const candidatos = [eq.modelo, eq.nombre, eq.codigo]
      .filter(Boolean)
      .map((v) => String(v).toLowerCase());
    return candidatos.some((c) => c === normalizado || c.includes(normalizado));
  });

  if (!encontrado) return null;
  const precio = Number(encontrado.precio ?? encontrado.valor ?? encontrado.costo ?? null);
  return Number.isNaN(precio) ? null : precio;
};

export default function GastosPage() {
  const [gastos, setGastos] = useState([]);
  const [equipos, setEquipos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [avisoEquipo, setAvisoEquipo] = useState('');

  const [formData, setFormData] = useState(FORM_INICIAL);

  // Filtros de búsqueda
  const [filtroEventoId, setFiltroEventoId] = useState('');
  const [filtroFecha, setFiltroFecha] = useState('');

  // Modales de Ver / Editar
  const [gastoDetalle, setGastoDetalle] = useState(null);
  const [editandoId, setEditandoId] = useState(null);
  const [editForm, setEditForm] = useState(FORM_INICIAL);
  const [guardandoEdicion, setGuardandoEdicion] = useState(false);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setError('');
      const [listaGastos, listaEquipos] = await Promise.all([
        obtenerGastos(),
        obtenerEquipos().catch(() => []),
      ]);
      setGastos(listaGastos);
      setEquipos(listaEquipos);
    } catch (err) {
      setError(err.message || 'Error al cargar los gastos financieros');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const handleChange = (field, value) => {
    setFormData((prev) => {
      const siguiente = { ...prev, [field]: value };

      if (field === 'tipo' && value === 'PERDIDA_EQUIPO') {
        const precioAuto = obtenerPrecioEquipo(equipos, prev.modeloEquipo);
        if (precioAuto !== null) {
          siguiente.monto = String(precioAuto);
          setAvisoEquipo(`Precio obtenido automáticamente: ${formatearMonto(precioAuto)}`);
        } else {
          setAvisoEquipo('Ingresa el modelo del equipo para obtener su precio automáticamente.');
        }
      } else if (field === 'tipo' && value !== 'PERDIDA_EQUIPO') {
        setAvisoEquipo('');
      }

      if (field === 'modeloEquipo' && prev.tipo === 'PERDIDA_EQUIPO') {
        const precioAuto = obtenerPrecioEquipo(equipos, value);
        if (precioAuto !== null) {
          siguiente.monto = String(precioAuto);
          setAvisoEquipo(`Precio obtenido automáticamente: ${formatearMonto(precioAuto)}`);
        } else {
          setAvisoEquipo('Modelo no encontrado en el catálogo; revisa o ingresa el monto si aplica.');
        }
      }

      return siguiente;
    });
  };

  const construirPayload = (origen) => {
    const esPerdida = origen.tipo === 'PERDIDA_EQUIPO';
    const esMovilizacion = origen.tipo === 'MOVILIZACION';

    return {
      eventoId: Number(origen.eventoId),
      tipo: origen.tipo,
      monto: Number(origen.monto),
      puntoSalida: esMovilizacion ? origen.puntoSalida.trim() || null : null,
      puntoLlegada: esMovilizacion ? origen.puntoLlegada.trim() || null : null,
      modeloEquipo: esPerdida ? origen.modeloEquipo.trim() || null : null,
      comprobante: origen.comprobante.trim() || null,
      observacion: origen.observacion.trim() || null,
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setError('');
    try {
      await crearGasto(construirPayload(formData));
      setFormData(FORM_INICIAL);
      setAvisoEquipo('');
      await cargarDatos();
    } catch (err) {
      setError(err.message || 'Error al registrar el gasto. Revisa los datos.');
    } finally {
      setEnviando(false);
    }
  };

  const abrirEdicion = (gasto) => {
    setEditandoId(gasto.id);
    const tipoValido = OPCIONES_TIPO_GASTO.some((op) => op.value === gasto.tipo)
      ? gasto.tipo
      : 'MOVILIZACION';

    setEditForm({
      eventoId: String(gasto.eventoId ?? ''),
      tipo: tipoValido,
      monto: String(gasto.monto ?? ''),
      puntoSalida: gasto.puntoSalida || '',
      puntoLlegada: gasto.puntoLlegada || '',
      modeloEquipo: gasto.modeloEquipo || '',
      comprobante: gasto.comprobante || '',
      observacion: gasto.observacion || '',
    });
  };

  const handleGuardarEdicion = async (e) => {
    e.preventDefault();
    if (!editandoId) return;
    setGuardandoEdicion(true);
    setError('');
    try {
      await actualizarGasto(editandoId, construirPayload(editForm));
      setEditandoId(null);
      await cargarDatos();
    } catch (err) {
      setError(err.message || 'No se pudo actualizar el gasto');
    } finally {
      setGuardandoEdicion(false);
    }
  };

  const handleEliminar = async (id) => {
    const confirmar = window.confirm(`¿Eliminar el gasto #${id}? Esta acción no se puede deshacer.`);
    if (!confirmar) return;
    setError('');
    try {
      await eliminarGasto(id);
      setGastos((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err.message || 'No se pudo eliminar el gasto');
    }
  };

  const gastosFiltrados = useMemo(() => {
    return gastos.filter((g) => {
      const coincideEvento =
        !filtroEventoId.trim() ||
        String(g.eventoId ?? '').toLowerCase().includes(filtroEventoId.trim().toLowerCase());

      let coincideFecha = true;
      if (filtroFecha) {
        const fechaGasto = g.fecha ? new Date(g.fecha) : null;
        if (!fechaGasto || Number.isNaN(fechaGasto.getTime())) {
          coincideFecha = false;
        } else {
          const yyyy = fechaGasto.getFullYear();
          const mm = String(fechaGasto.getMonth() + 1).padStart(2, '0');
          const dd = String(fechaGasto.getDate()).padStart(2, '0');
          coincideFecha = `${yyyy}-${mm}-${dd}` === filtroFecha;
        }
      }

      return coincideEvento && coincideFecha;
    });
  }, [gastos, filtroEventoId, filtroFecha]);

  if (cargando) {
    return (
      <Box style={{ position: 'relative', minHeight: '200px' }}>
        <LoadingOverlay visible loaderProps={{ color: 'indigo', type: 'bars' }} />
      </Box>
    );
  }

  return (
    <Stack gap="xl">
      <Box style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '1rem' }}>
        <Title order={2} fw={700} c="#1e293b">
          Gestión Financiera y Reembolsos
        </Title>
        <Text size="sm" c="dimmed">
          Registra y administra los gastos operativos y pérdidas de equipo.
        </Text>
      </Box>

      {error && (
        <Alert color="red" variant="light" radius="md">
          {error}
        </Alert>
      )}

      {/* Formulario de Registro */}
      <Paper shadow="xs" radius="md" p="xl" withBorder style={{ backgroundColor: '#f8fafc' }}>
        <Title order={4} mb="lg" c="#334155">
          Registrar Nuevo Gasto / Reembolso
        </Title>

        <form onSubmit={handleSubmit}>
          <Stack gap="md">
            <SimpleGrid cols={{ base: 1, sm: 2 }}>
              <TextInput
                label="ID de Evento"
                placeholder="Ej. 102"
                type="number"
                value={formData.eventoId}
                onChange={(e) => handleChange('eventoId', e.target.value)}
                required
              />
              <Select
                label="Tipo de Gasto"
                value={formData.tipo}
                onChange={(value) => handleChange('tipo', value)}
                data={OPCIONES_TIPO_GASTO}
              />
            </SimpleGrid>

            {formData.tipo === 'PERDIDA_EQUIPO' && (
              <Stack gap="xs">
                <TextInput
                  label="Modelo del Equipo"
                  placeholder="Ej. Sony FX3, Rode Wireless Pro..."
                  value={formData.modeloEquipo}
                  onChange={(e) => handleChange('modeloEquipo', e.target.value)}
                  required
                />
                {avisoEquipo && (
                  <Text size="xs" c="indigo" fw={500}>
                    {avisoEquipo}
                  </Text>
                )}
              </Stack>
            )}

            <SimpleGrid cols={{ base: 1, sm: 2 }}>
              <TextInput
                label={formData.tipo === 'PERDIDA_EQUIPO' ? 'Monto Automático ($)' : 'Monto ($)'}
                placeholder="0"
                type="number"
                step="0.01"
                value={formData.monto}
                onChange={(e) => handleChange('monto', e.target.value)}
                readOnly={
                  formData.tipo === 'PERDIDA_EQUIPO' &&
                  obtenerPrecioEquipo(equipos, formData.modeloEquipo) !== null
                }
                required
              />
              <TextInput
                label="Comprobante (URL o Código)"
                placeholder="Ej. Enlace a boleta o voucher"
                value={formData.comprobante}
                onChange={(e) => handleChange('comprobante', e.target.value)}
              />
            </SimpleGrid>

            {formData.tipo === 'MOVILIZACION' && (
              <SimpleGrid cols={{ base: 1, sm: 2 }}>
                <TextInput
                  label="Punto de Salida"
                  placeholder="Dirección de origen"
                  value={formData.puntoSalida}
                  onChange={(e) => handleChange('puntoSalida', e.target.value)}
                />
                <TextInput
                  label="Punto de Llegada"
                  placeholder="Dirección de destino"
                  value={formData.puntoLlegada}
                  onChange={(e) => handleChange('puntoLlegada', e.target.value)}
                />
              </SimpleGrid>
            )}

            <Textarea
              label="Observación"
              placeholder={
                formData.tipo === 'PERDIDA_EQUIPO'
                  ? 'Describe cómo ocurrió la pérdida o daño del equipo...'
                  : 'Notas adicionales opcionales...'
              }
              value={formData.observacion}
              onChange={(e) => handleChange('observacion', e.target.value)}
              required={formData.tipo === 'PERDIDA_EQUIPO'}
            />

            <Box pt="xs">
              <Button type="submit" color="indigo" radius="md" loading={enviando}>
                Guardar Registro Financiero
              </Button>
            </Box>
          </Stack>
        </form>
      </Paper>

      {/* Búsqueda y Listado */}
      <Box>
        <Group justify="space-between" align="flex-end" mb="md" wrap="wrap">
          <Title order={4} c="#334155">
            Historial de Gastos y Reembolsos
          </Title>

          <Group gap="sm" wrap="wrap">
            <TextInput
              label="Buscar por ID de Evento"
              placeholder="Ej. 102"
              value={filtroEventoId}
              onChange={(e) => setFiltroEventoId(e.target.value)}
              w={180}
            />
            <TextInput
              label="Buscar por Fecha"
              type="date"
              value={filtroFecha}
              onChange={(e) => setFiltroFecha(e.target.value)}
              w={175}
            />
            {(filtroEventoId || filtroFecha) && (
              <Button
                variant="light"
                color="gray"
                onClick={() => {
                  setFiltroEventoId('');
                  setFiltroFecha('');
                }}
              >
                Limpiar filtros
              </Button>
            )}
          </Group>
        </Group>

        {gastosFiltrados.length === 0 ? (
          <Paper p="xl" radius="md" withBorder style={{ textAlign: 'center', backgroundColor: '#f8fafc' }}>
            <Text size="sm" c="dimmed">
              No hay registros financieros que coincidan con el filtro.
            </Text>
          </Paper>
        ) : (
          <Paper shadow="xs" radius="md" withBorder style={{ overflow: 'hidden' }}>
            <Table verticalSpacing="sm" horizontalSpacing="md">
              <Table.Thead bg="#f1f5f9">
                <Table.Tr>
                  <Table.Th>Fecha</Table.Th>
                  <Table.Th>Tipo</Table.Th>
                  <Table.Th>Monto</Table.Th>
                  <Table.Th>Evento ID</Table.Th>
                  <Table.Th>Detalles</Table.Th>
                  <Table.Th>Acciones</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {gastosFiltrados.map((g) => (
                  <Table.Tr key={g.id}>
                    <Table.Td>
                      <Text size="sm" c="dimmed">{formatearFecha(g.fecha)}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Badge
                        color={g.tipo === 'PERDIDA_EQUIPO' ? 'red' : 'indigo'}
                        variant="light"
                      >
                        {g.tipo}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm" fw={600}>{formatearMonto(g.monto)}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm" c="dimmed">#{g.eventoId}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm" c="dimmed">
                        {g.tipo === 'PERDIDA_EQUIPO'
                          ? `${g.modeloEquipo || 'Equipo'}${g.observacion ? ` — ${g.observacion}` : ''}`
                          : g.puntoSalida
                          ? `${g.puntoSalida} → ${g.puntoLlegada}`
                          : g.observacion || 'Sin detalles'}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Group gap="xs" wrap="nowrap">
                        <Button
                          size="xs"
                          variant="light"
                          color="blue"
                          onClick={() => setGastoDetalle(g)}
                        >
                          Ver
                        </Button>
                        <Button
                          size="xs"
                          variant="light"
                          color="indigo"
                          onClick={() => abrirEdicion(g)}
                        >
                          Editar
                        </Button>
                        <Button
                          size="xs"
                          variant="light"
                          color="red"
                          onClick={() => handleEliminar(g.id)}
                        >
                          Eliminar
                        </Button>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Paper>
        )}
      </Box>

      {/* Modal Ver Características */}
      <Modal
        opened={Boolean(gastoDetalle)}
        onClose={() => setGastoDetalle(null)}
        title={`Características del Gasto #${gastoDetalle?.id ?? ''}`}
        centered
      >
        {gastoDetalle && (
          <Stack gap="xs">
            <Text size="sm"><strong>Evento ID:</strong> #{gastoDetalle.eventoId}</Text>
            <Text size="sm"><strong>Tipo:</strong> {gastoDetalle.tipo}</Text>
            <Text size="sm"><strong>Fecha:</strong> {formatearFecha(gastoDetalle.fecha)}</Text>
            <Text size="sm"><strong>Monto:</strong> {formatearMonto(gastoDetalle.monto)}</Text>
            {gastoDetalle.modeloEquipo && (
              <Text size="sm"><strong>Modelo de equipo:</strong> {gastoDetalle.modeloEquipo}</Text>
            )}
            {gastoDetalle.puntoSalida && (
              <Text size="sm"><strong>Ruta:</strong> {gastoDetalle.puntoSalida} → {gastoDetalle.puntoLlegada}</Text>
            )}
            <Text size="sm"><strong>Comprobante:</strong> {gastoDetalle.comprobante || '—'}</Text>
            <Text size="sm"><strong>Observación:</strong> {gastoDetalle.observacion || '—'}</Text>
          </Stack>
        )}
      </Modal>

      {/* Modal Modificar Gasto */}
      <Modal
        opened={Boolean(editandoId)}
        onClose={() => setEditandoId(null)}
        title={`Modificar Gasto #${editandoId ?? ''}`}
        centered
      >
        <form onSubmit={handleGuardarEdicion}>
          <Stack gap="sm">
            <TextInput
              label="ID de Evento"
              type="number"
              value={editForm.eventoId}
              onChange={(e) => setEditForm((prev) => ({ ...prev, eventoId: e.target.value }))}
              required
            />
            <Select
              label="Tipo de Gasto"
              value={editForm.tipo}
              onChange={(value) => setEditForm((prev) => ({ ...prev, tipo: value }))}
              data={OPCIONES_TIPO_GASTO}
            />
            {editForm.tipo === 'PERDIDA_EQUIPO' && (
              <TextInput
                label="Modelo del Equipo"
                value={editForm.modeloEquipo}
                onChange={(e) => {
                  const nuevoModelo = e.target.value;
                  const precioAuto = obtenerPrecioEquipo(equipos, nuevoModelo);
                  setEditForm((prev) => ({
                    ...prev,
                    modeloEquipo: nuevoModelo,
                    monto: precioAuto !== null ? String(precioAuto) : prev.monto,
                  }));
                }}
                required
              />
            )}
            <TextInput
              label="Monto ($)"
              type="number"
              step="0.01"
              value={editForm.monto}
              onChange={(e) => setEditForm((prev) => ({ ...prev, monto: e.target.value }))}
              required
            />
            <TextInput
              label="Comprobante"
              value={editForm.comprobante}
              onChange={(e) => setEditForm((prev) => ({ ...prev, comprobante: e.target.value }))}
            />
            <Textarea
              label="Observación"
              value={editForm.observacion}
              onChange={(e) => setEditForm((prev) => ({ ...prev, observacion: e.target.value }))}
            />
            <Group justify="flex-end" mt="sm">
              <Button variant="subtle" color="gray" onClick={() => setEditandoId(null)}>
                Cancelar
              </Button>
              <Button type="submit" color="indigo" loading={guardandoEdicion}>
                Guardar cambios
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>
    </Stack>
  );
}