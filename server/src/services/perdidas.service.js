import prisma from '../config/prisma.js';

export async function obtenerResumenPerdidasMesService(anio, mes) {
  const anioNum = Number(anio);
  const mesNum = Number(mes);

  if (!Number.isInteger(anioNum) || anioNum < 2000 || anioNum > 2100) {
    const err = new Error('El año ingresado no es válido');
    err.status = 400;
    throw err;
  }

  if (!Number.isInteger(mesNum) || mesNum < 1 || mesNum > 12) {
    const err = new Error('El mes ingresado debe estar entre 1 y 12');
    err.status = 400;
    throw err;
  }

  const inicioMes = new Date(anioNum, mesNum - 1, 1, 0, 0, 0, 0);
  const inicioSiguienteMes = new Date(anioNum, mesNum, 1, 0, 0, 0, 0);

  const eventos = await prisma.evento.findMany({
    where: {
      fechaInicio: {
        gte: inicioMes,
        lt: inicioSiguienteMes,
      },
    },
    orderBy: {
      fechaInicio: 'asc',
    },
    include: {
      gastos: true,
    },
  });

  let totalPerdidasMes = 0;

  const detalleEventos = eventos.map((evento) => {
    const totalPerdidaEvento = (evento.gastos || []).reduce(
      (acumulado, gasto) => acumulado + Number(gasto.monto || 0),
      0
    );

    totalPerdidasMes += totalPerdidaEvento;

    return {
      eventoId: evento.id,
      nombre: evento.nombre,
      cliente: evento.cliente ?? null,
      fechaInicio: evento.fechaInicio,
      estado: evento.estado,
      cantidadGastos: (evento.gastos || []).length,
      totalPerdidas: totalPerdidaEvento,
    };
  });

  return {
    anio: anioNum,
    mes: mesNum,
    totalPerdidasMes,
    totalEventos: detalleEventos.length,
    eventos: detalleEventos,
  };
}

export const obtenerPerdidasMensualesService = obtenerResumenPerdidasMesService;