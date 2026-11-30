import prisma from "../config/prisma.js";

export const crearKit = (data) => {
    return prisma.kit.create({ data });
}

export const listarKits = () => {
    return prisma.kit.findMany({
        include: { equipos: true },
        orderBy: { createdAt: 'desc' },
    });
}

export const obtenerKitPorId = (id) => {
    return prisma.kit.findUnique({
        where: { id },
        include: { equipos: true },
    });
}

export const asignarEquipoAKit = (kitId, equipoId, motivo) => {
    return prisma.$transaction(async (tx) => {
        const kit = await tx.kit.findUnique({ where: { id: kitId } });
        if (!kit) {
            const error = new Error('El kit especificado no existe');
            error.code = 'KIT_NOT_FOUND';
            throw error;
        }

        const equipo = await tx.equipo.findUnique({ where: { id: equipoId } });
        if (!equipo) {
            const error = new Error('El equipo especificado no existe');
            error.code = 'EQUIPO_NOT_FOUND';
            throw error;
        }

        if (equipo.kitId && equipo.kitId !== kitId) {
            await tx.historialEquipoKit.updateMany({
                where: { equipoId, kitId: equipo.kitId, fechaSalida: null },
                data: { fechaSalida: new Date(), motivo: 'Reasginado a otros kit' },
            });
        }
        if (equipo.estado === 'DANADO' || equipo.estado === 'PERDIDO') {
            const error = new Error(`El equipo no puede ser asignado por que su estado acutal es ${equipo.estado}`);
            error.code = 'EQUIPO_NO_DISPONIBLE';
            throw error;
        }

        const equipoActualizado = await tx.equipo.update({
            where: { id: equipoId },
            data: { kitId },
        });

        await tx.historialEquipoKit.create({
            data: { equipoId, kitId, motivo: motivo ?? 'Ingreso al kit' }
        })
        return equipoActualizado;
    })
}

const validarKitModificable = async (tx, kitId) => {
    const kit = await tx.kit.findUnique({ where: { id: kitId } });
    if (!kit) {
        const error = new Error('El kit especificado no existe');
        error.code = 'KIT_NOT_FOUND';
        throw error;
    }

    const entregado = await tx.asignacionKit.findFirst({
        where: { kitId, fechaDevolucion: null },
        select: { id: true },
    });
    if (entregado) {
        const error = new Error('El kit está entregado a un evento: no se puede modificar hasta que sea devuelto');
        error.code = 'KIT_ENTREGADO';
        throw error;
    }
}

const sacarEquipoDelKit = async (tx, kitId, equipoId, motivo) => {
    const equipo = await tx.equipo.findUnique({ where: { id: equipoId } });
    if (!equipo) {
        const error = new Error('El equipo especificado no existe');
        error.code = 'EQUIPO_NOT_FOUND';
        throw error;
    }
    if (equipo.kitId !== kitId) {
        const error = new Error('El equipo no pertenece a este kit');
        error.code = 'EQUIPO_NO_EN_KIT';
        throw error;
    }

    await tx.historialEquipoKit.updateMany({
        where: { equipoId, kitId, fechaSalida: null },
        data: { fechaSalida: new Date(), motivo },
    });

    return tx.equipo.update({
        where: { id: equipoId },
        data: { kitId: null },
    });
}

export const retirarEquipoDeKit = (kitId, equipoId, motivo) => {
    return prisma.$transaction(async (tx) => {
        await validarKitModificable(tx, kitId);
        return sacarEquipoDelKit(tx, kitId, equipoId, motivo ?? 'Retirado del kit');
    });
}

export const reemplazarEquipoDeKit = (kitId, equipoId, nuevoEquipoId, motivo) => {
    return prisma.$transaction(async (tx) => {
        if (equipoId === nuevoEquipoId) {
            const error = new Error('El equipo nuevo debe ser distinto al que se reemplaza');
            error.code = 'REEMPLAZO_IGUAL';
            throw error;
        }

        await validarKitModificable(tx, kitId);

        const nuevo = await tx.equipo.findUnique({ where: { id: nuevoEquipoId } });
        if (!nuevo) {
            const error = new Error('El equipo de reemplazo no existe');
            error.code = 'EQUIPO_NOT_FOUND';
            throw error;
        }
        if (nuevo.estado === 'DANADO' || nuevo.estado === 'PERDIDO') {
            const error = new Error(`El equipo de reemplazo no puede usarse porque su estado actual es ${nuevo.estado}`);
            error.code = 'EQUIPO_NO_DISPONIBLE';
            throw error;
        }
        if (nuevo.kitId) {
            const error = new Error('El equipo de reemplazo ya pertenece a un kit');
            error.code = 'EQUIPO_NO_DISPONIBLE';
            throw error;
        }

        const retirado = await sacarEquipoDelKit(
            tx, kitId, equipoId, motivo ?? 'Reemplazado por otro equipo',
        );

        const ingresado = await tx.equipo.update({
            where: { id: nuevoEquipoId },
            data: { kitId },
        });

        await tx.historialEquipoKit.create({
            data: {
                equipoId: nuevoEquipoId,
                kitId,
                motivo: `Reemplaza al equipo #${equipoId}${motivo ? `: ${motivo}` : ''}`,
            },
        });

        return { retirado, ingresado };
    });
}