import { Router } from 'express';
import * as gastoController from '../controllers/gasto.controller.js';
import { crearGastoSchema, actualizarGastoSchema } from '../schemas/gasto.schema.js';
import { autenticar, requierePrivilegio } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';

const router = Router();

router.use(autenticar);

router.get(
  '/',
  requierePrivilegio('CONTADOR', 'SUPERVISOR', 'INVENTARIO'),
  gastoController.obtenerGastos
);

router.post(
  '/',
  requierePrivilegio('CONTADOR', 'SUPERVISOR'),
  validate(crearGastoSchema),
  gastoController.crearGasto
);

router.put(
  '/:id',
  requierePrivilegio('CONTADOR', 'SUPERVISOR'),
  validate(actualizarGastoSchema),
  gastoController.actualizarGasto
);

router.delete(
  '/:id',
  requierePrivilegio('CONTADOR', 'SUPERVISOR'),
  gastoController.eliminarGasto
);

export default router;