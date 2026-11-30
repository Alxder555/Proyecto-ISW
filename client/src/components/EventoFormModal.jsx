import { useEffect, useState } from 'react';
import { Alert, Button, Group, Modal, MultiSelect, Select, Stack, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { ESTADOS_EVENTO, OPCIONES_ESTADO_EVENTO } from '../config/estadosEvento';

const VALORES_NUEVO = {
  nombre: '',
  cliente: '',
  ubicacion: '',
  fechaInicio: '',
  fechaFin: '',
  estado: 'ACTIVO',
  valorTransmision: '',
  aporteAuspiciador: '',
  operadoresIds: [],
  kitsIds: [],
};

// Las fechas vienen como ISO en UTC: los 10 primeros caracteres son el día correcto
const aFecha = (f) => (f ? String(f).slice(0, 10) : '');
const aIds = (lista) => (lista ?? []).map((x) => String(x.id));
const mismosIds = (a, b) => a.length === b.length && [...a].sort().join() === [...b].sort().join();

function valoresDesde(evento) {
  return {
    nombre: evento.nombre,
    cliente: evento.cliente ?? '',
    ubicacion: evento.ubicacion ?? '',
    fechaInicio: aFecha(evento.fechaInicio),
    fechaFin: aFecha(evento.fechaFin),
    estado: evento.estado,
    valorTransmision:
      evento.valorTransmision !== null && evento.valorTransmision !== undefined
        ? String(evento.valorTransmision)
        : '',
    aporteAuspiciador:
      evento.aporteAuspiciador !== null && evento.aporteAuspiciador !== undefined
        ? String(evento.aporteAuspiciador)
        : '',
    operadoresIds: aIds(evento.operadores),
    kitsIds: aIds(evento.kits),
  };
}

function EventoFormModal({ opened, onClose, onSubmit, operadores, kits, evento = null }) {
  const editando = evento !== null;
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);

  const form = useForm({
    initialValues: VALORES_NUEVO,
    validate: {
      nombre: (v) => (v.trim() ? null : 'El nombre es requerido'),
      ubicacion: (v) => (v.trim() ? null : 'La ubicación es requerida'),
      fechaInicio: (v) => (v ? null : 'La fecha de inicio es requerida'),
      fechaFin: (v, values) =>
        v && values.fechaInicio && v < values.fechaInicio
          ? 'La fecha de término no puede ser anterior al inicio'
          : null,
      valorTransmision: (v) => {
        if (v === '' || v === null || v === undefined) {
          return 'El valor de transmisión es requerido';
        }
        const num = Number(v);
        if (Number.isNaN(num) || num < 0) {
          return 'Debe ser un monto válido mayor o igual a 0';
        }
        return null;
      },
      aporteAuspiciador: (v) => {
        if (v === '' || v === null || v === undefined) return null;
        const num = Number(v);
        if (Number.isNaN(num) || num < 0) {
          return 'Debe ser un monto válido mayor o igual a 0';
        }
        return null;
      },
    },
  });

  useEffect(() => {
    if (!opened) return;
    const valores = evento ? valoresDesde(evento) : VALORES_NUEVO;
    form.setValues(valores);
    form.resetDirty(valores);
    form.clearErrors();
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opened, evento]);

  function construirPayload(v) {
    if (!editando) {
      return {
        nombre: v.nombre.trim(),
        ubicacion: v.ubicacion.trim(),
        fechaInicio: v.fechaInicio,
        valorTransmision: Number(v.valorTransmision),
        ...(v.cliente.trim() && { cliente: v.cliente.trim() }),
        ...(v.fechaFin && { fechaFin: v.fechaFin }),
        ...(v.aporteAuspiciador !== '' && { aporteAuspiciador: Number(v.aporteAuspiciador) }),
        ...(v.operadoresIds.length > 0 && { operadoresIds: v.operadoresIds.map(Number) }),
        ...(v.kitsIds.length > 0 && { kitsIds: v.kitsIds.map(Number) }),
      };
    }

    // Al editar se envían solo los campos que cambiaron
    const original = valoresDesde(evento);
    const payload = {};
    if (v.nombre.trim() !== original.nombre) payload.nombre = v.nombre.trim();
    if (v.cliente.trim() !== original.cliente) payload.cliente = v.cliente.trim() || null;
    if (v.ubicacion.trim() !== original.ubicacion) payload.ubicacion = v.ubicacion.trim();
    if (v.fechaInicio !== original.fechaInicio) payload.fechaInicio = v.fechaInicio;
    if (v.fechaFin !== original.fechaFin) payload.fechaFin = v.fechaFin || null;
    if (v.estado !== original.estado) payload.estado = v.estado;
    if (v.valorTransmision !== original.valorTransmision) {
      payload.valorTransmision = Number(v.valorTransmision);
    }
    if (v.aporteAuspiciador !== original.aporteAuspiciador) {
      payload.aporteAuspiciador =
        v.aporteAuspiciador === '' ? null : Number(v.aporteAuspiciador);
    }
    if (!mismosIds(v.operadoresIds, original.operadoresIds)) {
      payload.operadoresIds = v.operadoresIds.map(Number);
    }
    if (!mismosIds(v.kitsIds, original.kitsIds)) payload.kitsIds = v.kitsIds.map(Number);
    return payload;
  }

  async function handleSubmit(values) {
    const payload = construirPayload(values);

    if (editando && Object.keys(payload).length === 0) {
      onClose(); // nada que guardar
      return;
    }

    setError(null);
    setCargando(true);
    try {
      await onSubmit(payload);
      onClose();
    } catch (err) {
      if (err.status === 400 && Array.isArray(err.detalles)) {
        err.detalles.forEach(({ campo, mensaje }) => form.setFieldError(campo, mensaje));
        setError('Revisa los campos marcados');
      } else {
        setError(err.message);
      }
    } finally {
      setCargando(false);
    }
  }

  const opcionesOperador = operadores.map((o) => ({
    value: String(o.id),
    label: `${o.nombre} · ${o.funcion}${o.disponible ? '' : ' (no disponible)'}`,
    disabled: !o.disponible,
  }));
  const opcionesKit = kits.map((k) => ({ value: String(k.id), label: k.nombre }));

  // Si el evento tiene un estado que no está en el catálogo, se conserva como opción
  const opcionesEstado = [...OPCIONES_ESTADO_EVENTO];
  if (evento && !ESTADOS_EVENTO[evento.estado]) {
    opcionesEstado.push({ value: evento.estado, label: evento.estado });
  }

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={editando ? 'Editar evento' : 'Nuevo evento'}
      size="lg"
      centered
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack>
          {error && <Alert color="red" variant="light">{error}</Alert>}

          <TextInput label="Nombre" required data-autofocus {...form.getInputProps('nombre')} />

          <Group grow align="flex-start">
            <TextInput label="Cliente" {...form.getInputProps('cliente')} />
            <TextInput label="Ubicación" required {...form.getInputProps('ubicacion')} />
          </Group>

          <Group grow align="flex-start">
            <TextInput
              type="date"
              label="Fecha de inicio"
              required
              {...form.getInputProps('fechaInicio')}
            />
            <TextInput
              type="date"
              label="Fecha de término"
              min={form.values.fechaInicio || undefined}
              {...form.getInputProps('fechaFin')}
            />
          </Group>

          <Group grow align="flex-start">
            <TextInput
              type="number"
              label="Valor transmisión ($)"
              placeholder="0"
              min="0"
              step="1"
              required
              {...form.getInputProps('valorTransmision')}
            />
            <TextInput
              type="number"
              label="Aporte auspiciador ($)"
              placeholder="0"
              min="0"
              step="1"
              {...form.getInputProps('aporteAuspiciador')}
            />
          </Group>

          {editando && (
            <Select
              label="Estado"
              data={opcionesEstado}
              allowDeselect={false}
              {...form.getInputProps('estado')}
            />
          )}

          <MultiSelect
            label="Operadores"
            placeholder={opcionesOperador.length ? 'Selecciona operadores' : 'No hay operadores'}
            data={opcionesOperador}
            searchable
            clearable
            {...form.getInputProps('operadoresIds')}
          />

          <MultiSelect
            label="Kits"
            placeholder={opcionesKit.length ? 'Selecciona kits' : 'No hay kits'}
            data={opcionesKit}
            searchable
            clearable
            {...form.getInputProps('kitsIds')}
          />

          <Group justify="flex-end" mt="xs">
            <Button variant="default" onClick={onClose} disabled={cargando}>
              Cancelar
            </Button>
            <Button type="submit" loading={cargando}>
              {editando ? 'Guardar cambios' : 'Crear evento'}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}

export default EventoFormModal;
