import prisma from "../config/prisma.js";

export const listarOperadores = () => {
    return prisma.operador.findMany({ orderBy: { nombre: 'asc' } });
}
