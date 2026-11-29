import prisma from '../config/prisma.js'
import { registrarIncidenteSiCorresponde } from './incidente.service.js';

export const crearEquipo = (data) => {
  return prisma.equipo.create({ data });
}

export const listarEquipos = () => {
  return prisma.equipo.findMany({
    include: { kit: true },
    orderBy: { createdAt: 'desc' },
  });
}

export const obtenerEquipoPorId = (id) => {
  return prisma.equipo.findUnique({
    where: { id },
    include: { kit: true },
  });
}



export const actualizarEquipo = (id, data) => {
    return prisma.$transaction(async (tx) => {
        const actual = await tx.equipo.findUnique({ where: { id } });
        if (!actual) {
            const error = new Error('El equipo especificado no existe');
            error.code = 'EQUIPO_NOT_FOUND';
            throw error;
        }

        const actualizado = await tx.equipo.update({ where: { id }, data });

        await registrarIncidenteSiCorresponde(tx, {
            equipoId: id,
            estadoAnterior: actual.estado,
            estadoNuevo: actualizado.estado,
            origen: 'ACTUALIZACION_MANUAL',
        });

        return actualizado;
    });
}