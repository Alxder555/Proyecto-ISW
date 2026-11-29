import { obtenerPerdidasMesSchema } from '../schemas/perdidas.schema.js';
import { obtenerResumenPerdidasMesService } from '../services/perdidas.service.js';

export const obtenerResumenPerdidasMes = async (req, res, next) => {
  try {
    const result = obtenerPerdidasMesSchema.safeParse(req.query);
    if (!result.success) {
      const errors = result.error.issues.map((err) => ({
        campo: err.path.join('.'),
        mensaje: err.message,
      }));
      return res.status(400).json({
        error: 'Error en la validación de los datos enviados',
        detalles: errors,
      });
    }

    const { anio, mes } = result.data;
    const resumen = await obtenerResumenPerdidasMesService(anio, mes);
    return res.status(200).json(resumen);
  } catch (error) {
    return next(error);
  }
};

export const obtenerPerdidasMensuales = obtenerResumenPerdidasMes;