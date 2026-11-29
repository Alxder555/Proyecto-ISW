import * as kitService from '../services/kit.service.js';

export const crearKit = async (req, res, next) => {
    try {
        const kit = await kitService.crearKit(req.body);
        return res.status(200).json(kit);
    } catch (error) {
        next(error);
    }
}
export const listarKits = async (req, res, next) => {
    try {
        const kits = await kitService.listarKits();
        return res.status(200).json(kits);
    } catch (error) {
        next(error);
    }
}
export const obtenerKit = async (req, res, next) => {
    try {
        const kit = await kitService.obtenerKitPorId(req.params.id);
        if (!kit) {
            return res.status(404).json({ error: 'Kit no encontrado' });
        }
        return res.status(200).json(kit);
    } catch (error) {
        next(error);
    }
}

export const asignarEquipo = async (req, res, next) => {
    try {
        const { equipoId, motivo } = req.body;
        const equipo = await kitService.asignarEquipoAKit(req.params.id, equipoId, motivo);
        return res.status(200).json(equipo);
    } catch (error) {
        if (error.code === 'KIT_NOT_FOUND' || error.code === "EQUIPO_NOT_FOUND") {
            return res.status(404).json({ error: error.message });
        }
        if (error.code === 'EQUIPO_NO_DISPONIBLE') {
            return res.status(409).json({ error: error.message });
        }
        next(error);
    }
}

const CODIGOS_404 = ['KIT_NOT_FOUND', 'EQUIPO_NOT_FOUND'];
const CODIGOS_409 = ['EQUIPO_NO_EN_KIT', 'KIT_ENTREGADO', 'EQUIPO_NO_DISPONIBLE', 'REEMPLAZO_IGUAL'];

const responderError = (error, res, next) => {
    if (CODIGOS_404.includes(error.code)) {
        return res.status(404).json({ error: error.message });
    }
    if (CODIGOS_409.includes(error.code)) {
        return res.status(409).json({ error: error.message });
    }
    next(error);
}

export const retirarEquipo = async (req, res, next) => {
    try {
        const { motivo } = req.body;
        const equipo = await kitService.retirarEquipoDeKit(req.params.id, req.params.equipoId, motivo);
        return res.status(200).json(equipo);
    } catch (error) {
        responderError(error, res, next);
    }
}

export const reemplazarEquipo = async (req, res, next) => {
    try {
        const { nuevoEquipoId, motivo } = req.body;
        const resultado = await kitService.reemplazarEquipoDeKit(
            req.params.id, req.params.equipoId, nuevoEquipoId, motivo,
        );
        return res.status(200).json(resultado);
    } catch (error) {
        responderError(error, res, next);
    }
}