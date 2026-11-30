import { Router } from 'express';
import * as gastoController from '../controllers/gasto.controller.js';
import { crearGastoSchema, actualizarGastoSchema } from '../schemas/gasto.schema.js';
import { autenticar, requierePrivilegio } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';

const router = Router();

router.use(autenticar);

router.get(
  '/',
  requierePrivilegio('CONTADOR', 'ADMINISTRADOR'),
  gastoController.obtenerGastos
);

router.post(
  '/',
  requierePrivilegio('CONTADOR', 'ADMINISTRADOR'),
  validate(crearGastoSchema),
  gastoController.crearGasto
);

router.put(
  '/:id',
  requierePrivilegio('CONTADOR', 'ADMINISTRADOR'),
  validate(actualizarGastoSchema),
  gastoController.actualizarGasto
);

router.delete(
  '/:id',
  requierePrivilegio('CONTADOR', 'ADMINISTRADOR'),
  gastoController.eliminarGasto
);

export default router;