import prisma from '../config/prisma.js';

export async function crearEvento({ operadoresIds, kitsIds, ...data }) {
  return prisma.evento.create({
    data: {
      ...data,
      operadores: operadoresIds
        ? { connect: operadoresIds.map((id) => ({ id })) }
        : undefined,
      kits: kitsIds
        ? { connect: kitsIds.map((id) => ({ id })) }
        : undefined,
    },
    include: {
      operadores: true,
      kits: true,
    },
  });
}

export async function obtenerEventos() {
  return prisma.evento.findMany({
    orderBy: { fechaInicio: 'desc' },
  });
}

export const actualizarEvento = (id, { operadoresIds, kitsIds, ...datos }) => {
    return prisma.$transaction(async (tx) => {
        const evento = await tx.evento.findUnique({
            where: { id },
            include: { kits: { select: { id: true } } },
        });
        if (!evento) {
            const error = new Error('El evento no existe');
            error.code = 'EVENTO_NOT_FOUND';
            throw error;
        }

        // Las fechas se validan contra el valor final (lo nuevo, o lo que ya había)
        const inicio = datos.fechaInicio ?? evento.fechaInicio;
        const fin = datos.fechaFin === undefined ? evento.fechaFin : datos.fechaFin;
        if (fin && fin < inicio) {
            const error = new Error('La fecha de término no puede ser anterior al inicio');
            error.code = 'FECHAS_INVALIDAS';
            throw error;
        }

        // No se puede quitar un kit que está entregado a este evento
        if (kitsIds) {
            const quitados = evento.kits.map((k) => k.id).filter((kitId) => !kitsIds.includes(kitId));
            if (quitados.length > 0) {
                const entregado = await tx.asignacionKit.findFirst({
                    where: { eventoId: id, kitId: { in: quitados }, fechaDevolucion: null },
                    select: { id: true },
                });
                if (entregado) {
                    const error = new Error('No puedes quitar un kit que está entregado a este evento: registra primero su devolución');
                    error.code = 'KIT_ENTREGADO';
                    throw error;
                }
            }
        }

        return tx.evento.update({
            where: { id },
            data: {
                ...datos,
                ...(operadoresIds && {
                    operadores: { set: operadoresIds.map((opId) => ({ id: opId })) },
                }),
                ...(kitsIds && {
                    kits: { set: kitsIds.map((kitId) => ({ id: kitId })) },
                }),
            },
            include: {
                operadores: { select: { id: true, nombre: true, funcion: true } },
                kits: { select: { id: true, nombre: true, estado: true } },
            },
        });
    });
}