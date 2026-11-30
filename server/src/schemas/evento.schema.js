import { z } from 'zod';

const textoOpcional = z.preprocess(
  (val) => (val === '' || val === null || val === undefined ? undefined : val),
  z.string().trim().optional()
);

const fechaOpcional = z.preprocess(
  (val) => (val === '' || val === null || val === undefined ? undefined : val),
  z.coerce.date({ invalid_type_error: 'La fecha no es válida' }).optional()
);

const numeroOpcional = z.preprocess(
  (val) => (val === '' || val === null || val === undefined ? undefined : val),
  z.coerce
    .number({ invalid_type_error: 'Debe ser un número válido' })
    .nonnegative('No puede ser negativo')
    .optional()
);

const validarRangoFechas = (data) =>
  !data.fechaInicio || !data.fechaFin || data.fechaFin >= data.fechaInicio;

const mensajeRangoFechas = {
  message: 'La fecha de término no puede ser anterior a la fecha de inicio',
  path: ['fechaFin'],
};

const eventoBaseSchema = z.object({
  nombre: z.string().trim().min(1, 'El nombre del evento es obligatorio'),
  cliente: textoOpcional,
  ubicacion: textoOpcional,
  fechaInicio: z.coerce.date({
    required_error: 'La fecha de inicio es obligatoria',
    invalid_type_error: 'La fecha de inicio no es válida',
  }),
  fechaFin: fechaOpcional,
  estado: z.enum(['ACTIVO', 'FINALIZADO', 'CANCELADO']).optional().default('ACTIVO'),
  valorTransmision: z.coerce
    .number({
      required_error: 'El valor de transmisión es obligatorio',
      invalid_type_error: 'El valor de transmisión debe ser un número',
    })
    .nonnegative('El valor de transmisión no puede ser negativo'),
  aporteAuspiciador: numeroOpcional,
});

export const crearEventoSchema = eventoBaseSchema.refine(
  validarRangoFechas,
  mensajeRangoFechas
);

export const actualizarEventoSchema = eventoBaseSchema
  .partial()
  .refine(validarRangoFechas, mensajeRangoFechas);

export const eventoIdParamSchema = z.object({
  id: z.coerce.number().int().positive({ error: 'El id del evento debe ser un número válido' }),
});
