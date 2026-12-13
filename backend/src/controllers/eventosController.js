import * as eventosService from '../services/eventosService.js';

export const listarEventos = async (req, res, next) => {
  try {
    const eventos = await eventosService.listarEventos(req.query, req.usuario);
    res.json(eventos);
  } catch (err) {
    next(err);
  }
};

export const obtenerEvento = async (req, res, next) => {
  try {
    const evento = await eventosService.obtenerEventoPorId(req.params.id, req.usuario);
    res.json(evento);
  } catch (err) {
    next(err);
  }
};

export const crearEvento = async (req, res, next) => {
  try {
    const evento = await eventosService.crearEvento(req.body);
    res.status(201).json(evento);
  } catch (err) {
    next(err);
  }
};

export const actualizarEvento = async (req, res, next) => {
  try {
    const evento = await eventosService.actualizarEvento(req.params.id, req.body);
    res.json(evento);
  } catch (err) {
    next(err);
  }
};

export const eliminarEvento = async (req, res, next) => {
  try {
    const resultado = await eventosService.eliminarEvento(req.params.id);
    res.json(resultado);
  } catch (err) {
    next(err);
  }
};

export const listarInscritosEvento = async (req, res, next) => {
  try {
    const inscritos = await eventosService.listarInscritosEvento(req.params.id);
    res.json(inscritos);
  } catch (err) {
    next(err);
  }
};
