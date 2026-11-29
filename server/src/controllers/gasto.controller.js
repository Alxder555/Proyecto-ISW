import * as gastoService from '../services/gasto.service.js';

export async function obtenerGastos(req, res, next) {
  try {
    const gastos = await gastoService.listarGastos();
    res.json(gastos);
  } catch (err) {
    next(err);
  }
}

export async function crearGasto(req, res, next) {
  try {
    const creado = await gastoService.crearGasto(req.validatedData ?? req.body);
    res.status(201).json(creado);
  } catch (err) {
    next(err);
  }
}

export async function actualizarGasto(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'ID de gasto no válido' });
    }
    const actualizado = await gastoService.actualizarGasto(id, req.validatedData ?? req.body);
    res.json(actualizado);
  } catch (err) {
    next(err);
  }
}

export async function eliminarGasto(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'ID de gasto no válido' });
    }
    const resultado = await gastoService.eliminarGasto(id);
    res.json(resultado);
  } catch (err) {
    next(err);
  }
}