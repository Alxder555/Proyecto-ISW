import { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Group,
  LoadingOverlay,
  Modal,
  Paper,
  Select,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { IconPlus, IconRefresh, IconSearch } from '@tabler/icons-react';
import {
  OPCIONES_TIPO_GASTO,
  formatearMontoCLP,
  obtenerPrecioEquipo,
} from '../config/finanzas';
import { useGastos } from '../hooks/useFinanzas';
import GastosTable from '../components/GastosTable';

const FORM_GASTO_INICIAL = {
  eventoId: '',
  tipo: 'MOVILIZACION',
  monto: '',
  puntoSalida: '',
  puntoLlegada: '',
  modeloEquipo: '',
  comprobante: '',
  observacion: '',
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

function GastosPage() {
  const {
    gastos,
    equipos,
    cargando,
    error: errorCarga,
    recargar,
    agregarGasto,
    editarGasto,
    borrarGasto,
  } = useGastos();

  const [enviando, setEnviando] = useState(false);
  const [errorAccion, setErrorAccion] = useState('');
  const [exito, setExito] = useState(null);
  const [avisoEquipo, setAvisoEquipo] = useState('');
  const [formData, setFormData] = useState(FORM_GASTO_INICIAL);

  const [busqueda, setBusqueda] = useState('');
  const [tipoFiltro, setTipoFiltro] = useState(null);
  const [filtroFecha, setFiltroFecha] = useState('');

  const [gastoDetalle, setGastoDetalle] = useState(null);
  const [editandoId, setEditandoId] = useState(null);
  const [editForm, setEditForm] = useState(FORM_GASTO_INICIAL);
  const [guardandoEdicion, setGuardandoEdicion] = useState(false);

  const errorVisible = errorAccion || errorCarga;

  const handleChange = (field, value) => {
    setFormData((prev) => {
      const siguiente = { ...prev, [field]: value };

      if (field === 'tipo' && value === 'PERDIDA_EQUIPO') {
        const precioAuto = obtenerPrecioEquipo(equipos, prev.modeloEquipo);
        if (precioAuto !== null) {
          siguiente.monto = String(precioAuto);
          setAvisoEquipo(`Precio obtenido automáticamente: ${formatearMontoCLP(precioAuto)}`);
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
          setAvisoEquipo(`Precio obtenido automáticamente: ${formatearMontoCLP(precioAuto)}`);
        } else {
          setAvisoEquipo('Modelo no encontrado en el catálogo; revisa o ingresa el monto si aplica.');
        }
      }

      return siguiente;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setErrorAccion('');
    setExito(null);
    try {
      const creado = await agregarGasto(construirPayload(formData));
      setFormData(FORM_GASTO_INICIAL);
      setAvisoEquipo('');
      setExito(
        creado?.id ? `Gasto #${creado.id} registrado correctamente` : 'Gasto registrado correctamente'
      );
    } catch (err) {
      setErrorAccion(err.message || 'Error al registrar el gasto. Revisa los datos.');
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
    setErrorAccion('');
    setExito(null);
    try {
      await editarGasto(editandoId, construirPayload(editForm));
      setExito(`Gasto #${editandoId} actualizado correctamente`);
      setEditandoId(null);
    } catch (err) {
      setErrorAccion(err.message || 'No se pudo actualizar el gasto');
    } finally {
      setGuardandoEdicion(false);
    }
  };

  const handleEliminar = async (id) => {
    const confirmar = window.confirm(
      `¿Eliminar el gasto #${id}? Esta acción no se puede deshacer.`
    );
    if (!confirmar) return;
    setErrorAccion('');
    setExito(null);
    try {
      await borrarGasto(id);
      setExito(`Gasto #${id} eliminado correctamente`);
    } catch (err) {
      setErrorAccion(err.message || 'No se pudo eliminar el gasto');
    }
  };

  const gastosFiltrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    return gastos.filter((g) => {
      const coincideTipo = !tipoFiltro || g.tipo === tipoFiltro;
      const coincideTexto =
        !texto ||
        [
          String(g.eventoId ?? ''),
          g.modeloEquipo,
          g.puntoSalida,
          g.puntoLlegada,
          g.observacion,
          g.comprobante,
        ].some((campo) => campo?.toLowerCase().includes(texto));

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

      return coincideTipo && coincideTexto && coincideFecha;
    });
  }, [gastos, busqueda, tipoFiltro, filtroFecha]);

  const hayFiltros =
    busqueda.trim() !== '' || tipoFiltro !== null || filtroFecha !== '';

  return (
    <Stack style={{ position: 'relative' }}>
      <LoadingOverlay visible={cargando} />

      <Group justify="space-between" align="flex-end">
        <div>
          <Title order={2}>Gastos</Title>
          {!cargando && !errorVisible && (
            <Text size="sm" c="dimmed">
              {gastosFiltrados.length} de {gastos.length} gastos
            </Text>
          )}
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

      {exito && (
        <Alert color="green" variant="light" withCloseButton onClose={() => setExito(null)}>
          {exito}
        </Alert>
      )}

      <Paper withBorder p="md" radius="md">
        <Title order={4} mb="md">
          Registrar nuevo gasto o reembolso
        </Title>

        <form onSubmit={handleSubmit}>
          <Stack gap="md">
            <SimpleGrid cols={{ base: 1, sm: 2 }}>
              <TextInput
                label="ID de evento"
                placeholder="Ej. 102"
                type="number"
                value={formData.eventoId}
                onChange={(e) => handleChange('eventoId', e.target.value)}
                required
              />
              <Select
                label="Tipo de gasto"
                value={formData.tipo}
                onChange={(value) => handleChange('tipo', value)}
                data={OPCIONES_TIPO_GASTO}
              />
            </SimpleGrid>

            {formData.tipo === 'PERDIDA_EQUIPO' && (
              <Stack gap="xs">
                <TextInput
                  label="Modelo del equipo"
                  placeholder="Ej. Sony FX3, Rode Wireless Pro..."
                  value={formData.modeloEquipo}
                  onChange={(e) => handleChange('modeloEquipo', e.target.value)}
                  required
                />
                {avisoEquipo && (
                  <Text size="xs" c="dimmed">
                    {avisoEquipo}
                  </Text>
                )}
              </Stack>
            )}

            <SimpleGrid cols={{ base: 1, sm: 2 }}>
              <TextInput
                label={
                  formData.tipo === 'PERDIDA_EQUIPO' ? 'Monto automático ($)' : 'Monto ($)'
                }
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
                label="Comprobante"
                placeholder="URL o código de boleta / voucher"
                value={formData.comprobante}
                onChange={(e) => handleChange('comprobante', e.target.value)}
              />
            </SimpleGrid>

            {formData.tipo === 'MOVILIZACION' && (
              <SimpleGrid cols={{ base: 1, sm: 2 }}>
                <TextInput
                  label="Punto de salida"
                  placeholder="Dirección de origen"
                  value={formData.puntoSalida}
                  onChange={(e) => handleChange('puntoSalida', e.target.value)}
                />
                <TextInput
                  label="Punto de llegada"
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

            <Box>
              <Button type="submit" leftSection={<IconPlus size={16} />} loading={enviando}>
                Guardar gasto
              </Button>
            </Box>
          </Stack>
        </form>
      </Paper>

      <Group>
        <TextInput
          placeholder="Buscar por ID de evento, equipo, ruta o nota"
          leftSection={<IconSearch size={16} />}
          value={busqueda}
          onChange={(e) => setBusqueda(e.currentTarget.value)}
          w={{ base: '100%', sm: 340 }}
        />
        <Select
          placeholder="Todos los tipos"
          data={OPCIONES_TIPO_GASTO}
          value={tipoFiltro}
          onChange={setTipoFiltro}
          clearable
          w={{ base: '100%', sm: 200 }}
        />
        <TextInput
          type="date"
          value={filtroFecha}
          onChange={(e) => setFiltroFecha(e.target.value)}
          w={{ base: '100%', sm: 175 }}
        />
        {hayFiltros && (
          <Button
            variant="default"
            onClick={() => {
              setBusqueda('');
              setTipoFiltro(null);
              setFiltroFecha('');
            }}
          >
            Limpiar filtros
          </Button>
        )}
      </Group>

      {errorVisible ? (
        <Alert color="red" title="No se pudieron cargar o procesar los gastos">
          <Group justify="space-between">
            <Text size="sm">{errorVisible}</Text>
            <Button
              size="xs"
              variant="light"
              color="red"
              onClick={() => {
                setErrorAccion('');
                recargar();
              }}
            >
              Reintentar
            </Button>
          </Group>
        </Alert>
      ) : (
        <GastosTable
          gastos={gastosFiltrados}
          gastoDetalle={gastoDetalle}
          onVerDetalle={setGastoDetalle}
          onCerrarDetalle={() => setGastoDetalle(null)}
          onEditar={abrirEdicion}
          onEliminar={handleEliminar}
          mensajeVacio={
            hayFiltros
              ? 'Ningún gasto coincide con la búsqueda'
              : 'Aún no hay gastos registrados'
          }
        />
      )}

      <Modal
        opened={Boolean(editandoId)}
        onClose={() => setEditandoId(null)}
        title={`Modificar Gasto #${editandoId ?? ''}`}
        centered
      >
        <form onSubmit={handleGuardarEdicion}>
          <Stack gap="sm">
            <TextInput
              label="ID de evento"
              type="number"
              value={editForm.eventoId}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, eventoId: e.target.value }))
              }
              required
            />
            <Select
              label="Tipo de gasto"
              value={editForm.tipo}
              onChange={(value) =>
                setEditForm((prev) => ({ ...prev, tipo: value }))
              }
              data={OPCIONES_TIPO_GASTO}
            />
            {editForm.tipo === 'PERDIDA_EQUIPO' && (
              <TextInput
                label="Modelo del equipo"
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
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, monto: e.target.value }))
              }
              required
            />
            <TextInput
              label="Comprobante"
              value={editForm.comprobante}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, comprobante: e.target.value }))
              }
            />
            <Textarea
              label="Observación"
              value={editForm.observacion}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, observacion: e.target.value }))
              }
            />
            <Group justify="flex-end" mt="sm">
              <Button variant="default" onClick={() => setEditandoId(null)}>
                Cancelar
              </Button>
              <Button type="submit" loading={guardandoEdicion}>
                Guardar cambios
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>
    </Stack>
  );
}

export default GastosPage;