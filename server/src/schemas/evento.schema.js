import { z } from 'zod';

export const crearEventoSchema = z.object({
  nombre: z.string().min(1, { error: 'El nombre del evento es requerido' }),
  cliente: z.string().optional(),
  ubicacion: z.string().min(1, { error: 'La ubicación es requerida' }),
  fechaInicio: z.coerce.date({ error: 'La fecha de inicio es requerida' }),
  fechaFin: z.coerce.date().optional(),
  estado: z.string().optional(),
  operadoresIds: z.array(z.number().int().positive()).optional(),
  kitsIds: z.array(z.number().int().positive()).optional(),
});

export const ESTADOS_EVENTO = ['ACTIVO', 'FINALIZADO', 'CANCELADO'];

export const eventoIdParamSchema = z.object({
  id: z.coerce.number().int().positive({ error: 'El id del evento debe ser un número válido' }),
});

export const actualizarEventoSchema = z.object({
    nombre: z.string().trim().min(1, { error: 'El nombre no puede estar vacío' }).optional(),
    cliente: z.string().trim().min(1, { error: 'El cliente no puede estar vacío' }).nullable().optional(),
    ubicacion: z.string().trim().min(1, { error: 'La ubicación no puede estar vacía' }).optional(),
    fechaInicio: z.coerce.date({ error: 'La fecha de inicio no es válida' }).optional(),
    fechaFin: z.coerce.date({ error: 'La fecha de término no es válida' }).nullable().optional(),
    estado: z.enum(ESTADOS_EVENTO, { error: 'Estado de evento no válido' }).optional(),
    operadoresIds: z.array(z.number().int().positive()).optional(),
    kitsIds: z.array(z.number().int().positive()).optional(),
  }).refine((datos) => Object.keys(datos).length > 0, {
    error: 'Debes enviar al menos un campo para actualizar',
  });


export const idParamSchema = z.object({
  id: z.coerce.number().int().positive({ error: 'El id debe ser un número válido' }),
});