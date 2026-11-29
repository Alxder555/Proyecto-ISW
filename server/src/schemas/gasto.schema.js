import { z } from 'zod';

const TIPOS_GASTO = ['MOVILIZACION', 'PEAJE', 'PERDIDA_EQUIPO'];

const baseGastoSchema = z.object({
  eventoId: z.coerce.number().int().positive('El ID de evento debe ser un número positivo'),
  tipo: z.enum(TIPOS_GASTO, {
    errorMap: () => ({ message: 'Tipo de gasto no válido' }),
  }),
  // Para PERDIDA_EQUIPO el servicio puede calcularlo automáticamente desde el equipo
  monto: z.coerce.number().nonnegative('El monto no puede ser negativo').optional(),
  fecha: z.coerce.date().optional(),
  puntoSalida: z.string().trim().max(255).nullable().optional(),
  puntoLlegada: z.string().trim().max(255).nullable().optional(),
  modeloEquipo: z.string().trim().min(1).max(150).nullable().optional(),
  comprobante: z.string().trim().max(255).nullable().optional(),
  observacion: z.string().trim().max(500).nullable().optional(),
});

const validarReglasNegocio = (data, ctx) => {
  if (data.tipo === 'PERDIDA_EQUIPO' && !data.modeloEquipo?.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['modeloEquipo'],
      message: 'Debes ingresar el modelo del equipo para gastos por pérdida de equipo',
    });
  }
};

export const crearGastoSchema = baseGastoSchema.superRefine(validarReglasNegocio);

export const actualizarGastoSchema = baseGastoSchema
  .partial()
  .superRefine((data, ctx) => {
    if (data.tipo === 'PERDIDA_EQUIPO' && data.modeloEquipo !== undefined && !data.modeloEquipo?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['modeloEquipo'],
        message: 'El modelo del equipo no puede estar vacío',
      });
    }
  });