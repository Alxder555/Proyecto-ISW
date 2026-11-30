import * as incidenteService from '../services/incidente.service.js';

export const listarIncidentes = async (req, res, next) => {
    try {
        const incidentes = await incidenteService.listarIncidentes();
        return res.status(200).json(incidentes);
    } catch (error) {
        next(error);
    }
}

export const marcarRevisado = async (req, res, next) => {
    try {
        const incidente = await incidenteService.marcarIncidenteRevisado(req.params.id);
        return res.status(200).json(incidente);
    } catch (error) {
        if (error.code === 'INCIDENTE_NOT_FOUND') {
            return res.status(404).json({ error: error.message });
        }
        if (error.code === 'INCIDENTE_YA_REVISADO') {
            return res.status(409).json({ error: error.message });
        }
        next(error);
    }
}