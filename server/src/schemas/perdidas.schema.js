import { z } from 'zod';

export const obtenerPerdidasMesSchema = z.object({
  anio: z.preprocess(
    (val) => (val === '' || val === undefined || val === null ? new Date().getFullYear() : val),
    z.coerce
      .number({ invalid_type_error: 'El año debe ser un número' })
      .int('El año debe ser un número entero')
      .min(2000, 'El año no puede ser menor a 2000')
      .max(2100, 'El año no puede ser mayor a 2100')
  ),
  mes: z.preprocess(
    (val) => (val === '' || val === undefined || val === null ? new Date().getMonth() + 1 : val),
    z.coerce
      .number({ invalid_type_error: 'El mes debe ser un número' })
      .int('El mes debe ser un número entero')
      .min(1, 'El mes debe estar entre 1 y 12')
      .max(12, 'El mes debe estar entre 1 y 12')
  ),
});