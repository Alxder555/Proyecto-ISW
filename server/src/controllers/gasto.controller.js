import { crearGastoService, obtenerGastosService } from '../services/gasto.service.js';

export const crearGasto = async (req, res, next) => {
    try {
        const gasto = await crearGastoService(req.body);
        res.status(201).json(gasto);
    } catch (error) {
        next(error);
    }
};

export const obtenerGastos = async (req, res, next) => {
    try {
        const gastos = await obtenerGastosService();
        res.status(200).json(gastos);
    } catch (error) {
        next(error);
    }
};