import * as inscripcionesService from '../services/inscripcionesService.js';

export const crearInscripcion = async (req, res, next) => {
  try {
    const inscripcion = await inscripcionesService.crearInscripcion(req.body, req.usuario);
    res.status(201).json(inscripcion);
  } catch (err) {
    next(err);
  }
};

export const listarMisInscripciones = async (req, res, next) => {
  try {
    const inscripciones = await inscripcionesService.listarMisInscripciones(req.usuario.id);
    res.json(inscripciones);
  } catch (err) {
    next(err);
  }
};
