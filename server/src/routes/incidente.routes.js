import { Router } from 'express';
import { listarIncidentes, marcarRevisado } from '../controllers/incidente.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import { incidenteIdParamSchema } from '../schemas/incidente.schema.js'
import { requierePrivilegio } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(requierePrivilegio('SUPERVISOR', 'ADMINISTRADOR'));

router.get('/', listarIncidentes);
router.patch('/:id/revisar', validate(incidenteIdParamSchema, 'params'), marcarRevisado,);


export default router;