import { z } from 'zod';

export const incidenteIdParamSchema = z.object({
  id: z.coerce.number().int().positive({ error: 'El id del incidente debe ser un número válido' }),
});