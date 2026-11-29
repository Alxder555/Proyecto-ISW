import { Router } from 'express';
import { obtenerResumenPerdidasMes } from '../controllers/perdidas.controller.js';

const router = Router();

// Ruta: GET /api/perdidas/mes
router.get('/mes', obtenerResumenPerdidasMes);

export default router;