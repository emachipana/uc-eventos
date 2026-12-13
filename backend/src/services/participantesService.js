import bcrypt from 'bcryptjs';
import { prisma } from '../config/prisma.js';
import { AppError } from '../middlewares/errores.js';

export const listarParticipantes = async ({ search }) => {
  const where = {
    rol: 'PARTICIPANTE',
    ...(search
      ? {
          OR: [
            { nombre: { contains: search, mode: 'insensitive' } },
            { codigo: { contains: search, mode: 'insensitive' } },
            { correo: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const participantes = await prisma.usuario.findMany({
    where,
    select: {
      id: true,
      nombre: true,
      codigo: true,
      correo: true,
      rol: true,
      creadoEn: true,
      _count: {
        select: { inscripciones: true },
      },
    },
    orderBy: { id: 'asc' },
  });

  return participantes.map(({ _count, ...usuario }) => ({
    ...usuario,
    eventosInscritos: _count.inscripciones,
  }));
};

export const crearParticipante = async ({ nombre, codigo, correo }) => {
  const existente = await prisma.usuario.findFirst({
    where: {
      OR: [{ correo }, { codigo }],
    },
    select: {
      correo: true,
      codigo: true,
    },
  });

  if (existente) {
    if (existente.correo === correo) {
      throw new AppError('Ya existe un usuario registrado con ese correo', 409);
    }
    throw new AppError('Ya existe un usuario registrado con ese código', 409);
  }

  const passwordHash = await bcrypt.hash(codigo, 10);

  const participante = await prisma.usuario.create({
    data: {
      nombre,
      codigo,
      correo,
      passwordHash,
      rol: 'PARTICIPANTE',
    },
    select: {
      id: true,
      nombre: true,
      codigo: true,
      correo: true,
      rol: true,
      creadoEn: true,
    },
  });

  return {
    ...participante,
    eventosInscritos: 0,
  };
};
