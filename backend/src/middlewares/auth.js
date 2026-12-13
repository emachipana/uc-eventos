import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { AppError } from './errores.js';

export const verificarToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Token de autenticación requerido', 401);
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new AppError('Token de autenticación requerido', 401);
    }

    let payload;
    try {
      payload = jwt.verify(token, env.jwtSecret);
    } catch {
      throw new AppError('Token inválido o expirado', 401);
    }

    const usuario = await prisma.usuario.findUnique({
      where: { id: payload.id },
      select: {
        id: true,
        nombre: true,
        codigo: true,
        correo: true,
        rol: true,
        creadoEn: true,
      },
    });

    if (!usuario) {
      throw new AppError('Usuario no autorizado', 401);
    }

    req.usuario = usuario;
    next();
  } catch (err) {
    next(err);
  }
};

export const requerirRol = (...rolesPermitidos) => (req, res, next) => {
  if (!req.usuario) {
    return next(new AppError('Token de autenticación requerido', 401));
  }

  if (!rolesPermitidos.includes(req.usuario.rol)) {
    return next(new AppError('No tienes permisos para realizar esta acción', 403));
  }

  return next();
};
