import * as authService from '../services/authService.js';

export const login = async (req, res, next) => {
  try {
    const resultado = await authService.login(req.body);
    res.json(resultado);
  } catch (err) {
    next(err);
  }
};

export const me = (req, res) => {
  const usuario = authService.obtenerPerfil(req.usuario);
  res.json(usuario);
};
