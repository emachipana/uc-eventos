import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { AppError } from '../middlewares/errores.js';

export const login = async ({ correo, password }) => {
  const usuario = await prisma.usuario.findUnique({
    where: { correo },
    select: {
      id: true,
      nombre: true,
      correo: true,
      rol: true,
      passwordHash: true,
    },
  });

  if (!usuario) {
    throw new AppError('Credenciales inválidas', 401);
  }

  const passwordValido = await bcrypt.compare(password, usuario.passwordHash);
  if (!passwordValido) {
    throw new AppError('Credenciales inválidas', 401);
  }

  const token = jwt.sign(
    { id: usuario.id, rol: usuario.rol },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );

  return {
    token,
    usuario: {
      id: usuario.id,
      nombre: usuario.nombre,
      correo: usuario.correo,
      rol: usuario.rol,
    },
  };
};

export const obtenerPerfil = (usuario) => ({
  id: usuario.id,
  nombre: usuario.nombre,
  codigo: usuario.codigo,
  correo: usuario.correo,
  rol: usuario.rol,
  creadoEn: usuario.creadoEn,
});
