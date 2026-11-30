import { Router } from 'express';
import { listarOperadores } from '../controllers/operador.controller.js';
import { requierePrivilegio } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(requierePrivilegio('SUPERVISOR', 'ADMINISTRADOR'))

router.get('/', listarOperadores);

export default router;