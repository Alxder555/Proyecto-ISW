import prisma from '../config/prisma.js';

export const crearGastoService = async (data) => {
    return await prisma.gasto.create({
        data,
    });
};

export const obtenerGastosService = async () => {
    return await prisma.gasto.findMany({
        include: {
            evento: true,
        },
        orderBy: {
            fecha: 'desc',
        },
    });
};