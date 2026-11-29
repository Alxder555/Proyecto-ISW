import { useState } from 'react';
import {
    TextInput,
    Select,
    Button,
    Paper,
    Title,
    Stack,
    Group,
    Alert,
    Box,
} from '@mantine/core';
import { crearEvento } from '../services/eventoService';

const ESTADO_INICIAL = {
    nombre: '',
    cliente: '',
    ubicacion: '',
    fechaInicio: '',
    fechaFin: '',
    estado: 'ACTIVO',
    valorTransmision: '',
    aporteAuspiciador: '',
};

export function FormularioEvento({ onCreado }) {
    const [form, setForm] = useState(ESTADO_INICIAL);
    const [error, setError] = useState('');
    const [cargando, setCargando] = useState(false);

    const handleChange = (field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setCargando(true);

        try {
            const payload = {
                nombre: form.nombre.trim(),
                cliente: form.cliente.trim() || null,
                ubicacion: form.ubicacion.trim() || null,
                fechaInicio: form.fechaInicio,
                fechaFin: form.fechaFin || null,
                estado: form.estado,
                valorTransmision: form.valorTransmision === '' ? null : Number(form.valorTransmision),
                aporteAuspiciador: form.aporteAuspiciador === '' ? null : Number(form.aporteAuspiciador),
            };

            const creado = await crearEvento(payload);
            setForm(ESTADO_INICIAL);
            if (onCreado) {
                onCreado(creado);
            }
        } catch (err) {
            setError(err.message || 'Error al crear el evento');
        } finally {
            setCargando(false);
        }
    };

    return (
        <Paper shadow="xs" radius="md" p="xl" withBorder style={{ backgroundColor: '#f8fafc' }}>
            <Title order={4} mb="lg" style={{ color: '#334155' }}>
                Registrar Nuevo Evento
            </Title>

            {error && (
                <Alert color="red" variant="light" radius="md" mb="md">
                    {error}
                </Alert>
            )}

            <form onSubmit={handleSubmit}>
                <Stack spacing="md">
                    <Group grow preventGrowOverflow={false} breakpoints={{ maxWidth: 'sm', cols: 1 }}>
                        <TextInput
                            label="Nombre del Evento"
                            placeholder="Ej. Final Campeonato Regional"
                            value={form.nombre}
                            onChange={(e) => handleChange('nombre', e.target.value)}
                            required
                        />
                        <TextInput
                            label="Cliente"
                            placeholder="Ej. Asociación Deportiva"
                            value={form.cliente}
                            onChange={(e) => handleChange('cliente', e.target.value)}
                        />
                    </Group>

                    <Group grow preventGrowOverflow={false} breakpoints={{ maxWidth: 'sm', cols: 1 }}>
                        <TextInput
                            label="Ubicación"
                            placeholder="Ej. Gimnasio Municipal, Concepción"
                            value={form.ubicacion}
                            onChange={(e) => handleChange('ubicacion', e.target.value)}
                        />
                        <Select
                            label="Estado"
                            value={form.estado}
                            onChange={(value) => handleChange('estado', value)}
                            data={[
                                { value: 'ACTIVO', label: 'Activo' },
                                { value: 'FINALIZADO', label: 'Finalizado' },
                                { value: 'CANCELADO', label: 'Cancelado' },
                            ]}
                        />
                    </Group>

                    <Group grow preventGrowOverflow={false} breakpoints={{ maxWidth: 'sm', cols: 1 }}>
                        <TextInput
                            label="Fecha y Hora de Inicio"
                            type="datetime-local"
                            value={form.fechaInicio}
                            onChange={(e) => handleChange('fechaInicio', e.target.value)}
                            required
                        />
                        <TextInput
                            label="Fecha y Hora de Término"
                            type="datetime-local"
                            value={form.fechaFin}
                            onChange={(e) => handleChange('fechaFin', e.target.value)}
                        />
                    </Group>

                    <Group grow preventGrowOverflow={false} breakpoints={{ maxWidth: 'sm', cols: 1 }}>
                        <TextInput
                            label="Valor Transmisión ($)"
                            placeholder="0"
                            type="number"
                            step="0.01"
                            min="0"
                            value={form.valorTransmision}
                            onChange={(e) => handleChange('valorTransmision', e.target.value)}
                            required
                        />
                        <TextInput
                            label="Aporte Auspiciador ($)"
                            placeholder="0"
                            type="number"
                            step="0.01"
                            min="0"
                            value={form.aporteAuspiciador}
                            onChange={(e) => handleChange('aporteAuspiciador', e.target.value)}
                        />
                    </Group>

                    <Box pt="sm">
                        <Button type="submit" color="indigo" radius="md" loading={cargando}>
                            Guardar Evento
                        </Button>
                    </Box>
                </Stack>
            </form>
        </Paper>
    );
}