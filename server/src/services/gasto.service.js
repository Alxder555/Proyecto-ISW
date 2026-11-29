import prisma from '../config/prisma.js';

async function resolverPrecioEquipo(modeloEquipo) {
  const modeloLimpio = modeloEquipo?.trim();
  if (!modeloLimpio) {
    const err = new Error('Debes ingresar el modelo del equipo');
    err.status = 400;
    throw err;
  }

  const equipo = await prisma.equipo.findFirst({
    where: {
      modelo: {
        equals: modeloLimpio,
        mode: 'insensitive',
      },
    },
  });

  if (!equipo) {
    const err = new Error(`No se encontró un equipo con el modelo "${modeloLimpio}"`);
    err.status = 404;
    throw err;
  }

  const precioNum = Number(equipo.precio);
  if (equipo.precio === undefined || equipo.precio === null || Number.isNaN(precioNum)) {
    const err = new Error(`El equipo "${modeloLimpio}" no tiene un precio válido`);
    err.status = 400;
    throw err;
  }

  return precioNum;
}

export async function listarGastos() {
  return prisma.gasto.findMany({
    orderBy: { fecha: 'desc' },
  });
}

export async function crearGasto(datos) {
  const evento = await prisma.evento.findUnique({
    where: { id: Number(datos.eventoId) },
  });
  if (!evento) {
    const err = new Error(`El evento #${datos.eventoId} no existe`);
    err.status = 404;
    throw err;
  }

  let montoFinal = datos.monto;
  if (datos.tipo === 'PERDIDA_EQUIPO') {
    montoFinal = await resolverPrecioEquipo(datos.modeloEquipo);
  }

  if (montoFinal === undefined || montoFinal === null || Number.isNaN(Number(montoFinal))) {
    const err = new Error('El monto es obligatorio');
    err.status = 400;
    throw err;
  }

  return prisma.gasto.create({
    data: {
      eventoId: Number(datos.eventoId),
      tipo: datos.tipo,
      monto: montoFinal,
      ...(datos.fecha ? { fecha: datos.fecha } : {}),
      puntoSalida: datos.tipo === 'MOVILIZACION' ? datos.puntoSalida ?? null : null,
      puntoLlegada: datos.tipo === 'MOVILIZACION' ? datos.puntoLlegada ?? null : null,
      modeloEquipo: datos.tipo === 'PERDIDA_EQUIPO' ? datos.modeloEquipo.trim() : null,
      comprobante: datos.comprobante ?? null,
      observacion: datos.observacion ?? null,
    },
  });
}

export async function actualizarGasto(id, datos) {
  const gastoActual = await prisma.gasto.findUnique({ where: { id } });
  if (!gastoActual) {
    const err = new Error(`Gasto #${id} no encontrado`);
    err.status = 404;
    throw err;
  }

  const tipoFinal = datos.tipo ?? gastoActual.tipo;
  const modeloFinal =
    datos.modeloEquipo !== undefined ? datos.modeloEquipo : gastoActual.modeloEquipo;

  let montoFinal = datos.monto !== undefined ? datos.monto : gastoActual.monto;

  if (tipoFinal === 'PERDIDA_EQUIPO') {
    montoFinal = await resolverPrecioEquipo(modeloFinal);
  }

  return prisma.gasto.update({
    where: { id },
    data: {
      ...(datos.eventoId !== undefined ? { eventoId: Number(datos.eventoId) } : {}),
      tipo: tipoFinal,
      monto: montoFinal,
      ...(datos.fecha !== undefined ? { fecha: datos.fecha } : {}),
      puntoSalida:
        tipoFinal === 'MOVILIZACION'
          ? (datos.puntoSalida !== undefined ? datos.puntoSalida : gastoActual.puntoSalida)
          : null,
      puntoLlegada:
        tipoFinal === 'MOVILIZACION'
          ? (datos.puntoLlegada !== undefined ? datos.puntoLlegada : gastoActual.puntoLlegada)
          : null,
      modeloEquipo: tipoFinal === 'PERDIDA_EQUIPO' ? modeloFinal?.trim() ?? null : null,
      ...(datos.comprobante !== undefined ? { comprobante: datos.comprobante } : {}),
      ...(datos.observacion !== undefined ? { observacion: datos.observacion } : {}),
    },
  });
}

export async function eliminarGasto(id) {
  const existente = await prisma.gasto.findUnique({ where: { id } });
  if (!existente) {
    const err = new Error(`Gasto #${id} no encontrado`);
    err.status = 404;
    throw err;
  }

  await prisma.gasto.delete({ where: { id } });
  return { eliminado: true, id };
}
