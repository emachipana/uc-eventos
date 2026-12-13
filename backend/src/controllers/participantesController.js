import * as participantesService from '../services/participantesService.js';

export const listarParticipantes = async (req, res, next) => {
  try {
    const participantes = await participantesService.listarParticipantes(req.query);
    res.json(participantes);
  } catch (err) {
    next(err);
  }
};

export const crearParticipante = async (req, res, next) => {
  try {
    const participante = await participantesService.crearParticipante(req.body);
    res.status(201).json(participante);
  } catch (err) {
    next(err);
  }
};
