import { z } from 'zod';

export const crearKitSchema = z.object({
    nombre: z.string().min(1, { error: 'El nombre del kit es requerido' }),
});

export const asignarEquipoSchema = z.object({
    equipoId: z.number().int().positive('El id del equipo es requerido'),
    motivo: z.string().optional(),
});

export const idParamSchema = z.object({
    id: z.coerce.number().int().positive('El id debe ser un numero valido'),
});

export const equipoEnKitParamSchema = z.object({
    id: z.coerce.number().int().positive({ error: 'El id del kit debe ser un número válido' }),
    equipoId: z.coerce.number().int().positive({ error: 'El id del equipo debe ser un número válido' }),
})

export const retirarEquipoSchema = z.object({
    motivo: z.string().trim().min(1).max(200, { error: 'El motivo es muy largo' }).optional(),
});

export const reemplazarEquipoSchema = z.object({
    nuevoEquipoId: z.coerce.number().int().positive({ error: 'Debes indicar el equipo de reemplazo' }),
    motivo: z.string().trim().min(1).max(200, { error: 'El motivo es muy largo' }).optional(),
});
