import prisma from '../config/prisma.js';

export const calcularGananciasMes = async (anio, mes) => {
    const anioNum = Number(anio);
    const mesNum = Number(mes);

    // Primer y último instante del mes consultado (mes en JS es 0-indexado)
    const fechaInicioMes = new Date(anioNum, mesNum - 1, 1, 0, 0, 0, 0);
    const fechaFinMes = new Date(anioNum, mesNum, 0, 23, 59, 59, 999);

    const eventos = await prisma.evento.findMany({
        where: {
            estado: 'ACTIVO',
            fechaFin: {
                gte: fechaInicioMes,
                lte: fechaFinMes,
            },
        },
        select: {
            id: true,
            nombre: true,
            cliente: true,
            fechaFin: true,
            valorTransmision: true,
            aporteAuspiciador: true,
        },
        orderBy: {
            fechaFin: 'asc',
        },
    });

    let totalGananciasMes = 0;

    const detalleEventos = eventos.map((evento) => {
        const valorTransmision = Number(evento.valorTransmision ?? 0);
        const aporteAuspiciador = Number(evento.aporteAuspiciador ?? 0);
        const gananciaTotalEvento = valorTransmision + aporteAuspiciador;

        totalGananciasMes += gananciaTotalEvento;

        return {
            ...evento,
            valorTransmision,
            aporteAuspiciador,
            gananciaTotalEvento,
        };
    });

    return {
        anio: anioNum,
        mes: mesNum,
        cantidadEventos: detalleEventos.length,
        totalGananciasMes,
        eventos: detalleEventos,
    };
};