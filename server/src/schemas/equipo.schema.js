import { z } from 'zod';

export const crearEquipoSchema = z.object({
  nombre: z.string().trim().min(1, 'El nombre es requerido'),
  marca: z.string().trim().min(1, 'La marca es requerida'),
  modelo: z.string().trim().min(1, 'El modelo es requerido'),
  precio: z.number().positive('El precio debe ser mayor a 0').max(99999999.99, 'El precio no puede superar 99.999.999,99'),
  cantidad: z.number().int().positive('La cantidad debe ser mayor a 0'),
  estado: z.enum(['BUEN_ESTADO', 'DANADO', 'PERDIDO']).optional(),
  kitId: z.number().int().positive().optional(),
});

export const actualizarEquipoSchema = crearEquipoSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debes enviar al menos un campo para actualizar',
  });

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive('El id debe ser un numero valido'),
});