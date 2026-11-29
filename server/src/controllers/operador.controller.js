import * as operadorService from '../services/operador.service.js';

export const listarOperadores = async (req, res, next) => {
    try {
        const operadores = await operadorService.listarOperadores();
        return res.status(200).json(operadores);
    } catch (error) {
        next(error);
    }
}
