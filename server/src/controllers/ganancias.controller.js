import { calcularGananciasMes } from '../services/ganancias.service.js';

export const obtenerResumenGananciasMes = async (req, res, next) => {
    try {
        const { anio, mes } = req.query;

        const anioNum = Number(anio);
        const mesNum = Number(mes);

        if (!anio || !mes || Number.isNaN(anioNum) || Number.isNaN(mesNum) || mesNum < 1 || mesNum > 12) {
            return res.status(400).json({
                message: 'Los parámetros "anio" y "mes" (1-12) son obligatorios y deben ser numéricos.',
            });
        }

        const resumen = await calcularGananciasMes(anioNum, mesNum);
        return res.status(200).json(resumen);
    } catch (error) {
        return next(error);
    }
};