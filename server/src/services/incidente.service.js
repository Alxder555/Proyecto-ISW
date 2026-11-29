import prisma from "../config/prisma.js";

const ESTADOS_INCIDENTE = ['DANADO', 'PERDIDO'];

const INCLUDE_INCIDENTE = {
    equipo: { select: { id: true, nombre: true, marca: true, modelo: true } },
    evento: { select: { id: true, nombre: true } },
};

export const listarIncidentes = () => {
    return prisma.incidenteEquipo.findMany({
        orderBy: { fecha: 'desc' },
        include: INCLUDE_INCIDENTE,
    });
}

export const marcarIncidenteRevisado = async (id) => {
    // Solo actualiza si todavía no estaba revisado (operación atómica)
    const resultado = await prisma.incidenteEquipo.updateMany({
        where: { id, revisado: false },
        data: { revisado: true, fechaRevision: new Date() },
    });

    if (resultado.count === 0) {
        const existente = await prisma.incidenteEquipo.findUnique({
            where: { id },
            select: { id: true },
        });

        if (!existente) {
            const error = new Error('El incidente especificado no existe');
            error.code = 'INCIDENTE_NOT_FOUND';
            throw error;
        }

        const error = new Error('Este incidente ya fue marcado como revisado');
        error.code = 'INCIDENTE_YA_REVISADO';
        throw error;
    }

    return prisma.incidenteEquipo.findUnique({
        where: { id },
        include: INCLUDE_INCIDENTE,
    });
}
export const registrarIncidenteSiCorresponde = async (
    tx,
    { equipoId, estadoAnterior, estadoNuevo, origen, eventoId, asignacionId, observaciones },
) => {
    if (!ESTADOS_INCIDENTE.includes(estadoNuevo) || estadoNuevo === estadoAnterior) {
        return null;
    }

    return tx.incidenteEquipo.create({
        data: { equipoId, tipo: estadoNuevo, origen, eventoId, asignacionId, observaciones },
    });
}
