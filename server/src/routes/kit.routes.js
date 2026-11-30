import { Router } from "express";
import { crearKit, listarKits, obtenerKit, asignarEquipo,retirarEquipo,reemplazarEquipo } from "../controllers/kit.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { crearKitSchema, asignarEquipoSchema, idParamSchema,equipoEnKitParamSchema,retirarEquipoSchema,reemplazarEquipoSchema } from "../schemas/kit.schema.js";
import { requierePrivilegio } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(requierePrivilegio('INVENTARIO', 'ADMINISTRADOR'))

router.post('/', validate(crearKitSchema), crearKit);
router.get('/', listarKits);
router.get('/:id', validate(idParamSchema, 'params'), obtenerKit);
router.post('/:id/equipos', validate(idParamSchema, 'params'), validate(asignarEquipoSchema), asignarEquipo);
router.post('/:id/equipos/:equipoId/retirar', validate(equipoEnKitParamSchema, 'params'), validate(retirarEquipoSchema), retirarEquipo);
router.post('/:id/equipos/:equipoId/reemplazar', validate(equipoEnKitParamSchema, 'params'), validate(reemplazarEquipoSchema), reemplazarEquipo);

export default router;