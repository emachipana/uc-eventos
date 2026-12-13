import { prisma } from '../config/prisma.js';
import { AppError } from '../middlewares/errores.js';

export const crearInscripcion = async ({ eventoId, usuarioId }, usuarioAutenticado) => {
  let targetUsuarioId;

  if (usuarioAutenticado.rol === 'PARTICIPANTE') {
    if (usuarioId !== undefined && usuarioId !== usuarioAutenticado.id) {
      throw new AppError('Un participante solo puede inscribirse a sí mismo', 403);
    }
    targetUsuarioId = usuarioAutenticado.id;
  } else {
    if (usuarioId === undefined) {
      throw new AppError('usuarioId es requerido para inscribir a un participante', 400);
    }
    targetUsuarioId = usuarioId;
  }

  return prisma.$transaction(async (tx) => {
    const usuario = await tx.usuario.findUnique({
      where: { id: targetUsuarioId },
      select: { id: true, rol: true },
    });

    if (!usuario) {
      throw new AppError('Participante no encontrado', 404);
    }

    if (usuario.rol !== 'PARTICIPANTE') {
      throw new AppError('Solo se pueden inscribir usuarios con rol PARTICIPANTE', 400);
    }

    const eventosBloqueados = await tx.$queryRaw`
      SELECT id, cupos FROM "Evento" WHERE id = ${eventoId} FOR UPDATE
    `;

    if (eventosBloqueados.length === 0) {
      throw new AppError('Evento no encontrado', 404);
    }

    const evento = eventosBloqueados[0];

    const inscripcionExistente = await tx.inscripcion.findUnique({
      where: {
        usuarioId_eventoId: {
          usuarioId: targetUsuarioId,
          eventoId,
        },
      },
      select: { id: true },
    });

    if (inscripcionExistente) {
      throw new AppError('El participante ya está inscrito en este evento', 409);
    }

    const inscritosActuales = await tx.inscripcion.count({
      where: { eventoId },
    });

    if (inscritosActuales >= Number(evento.cupos)) {
      throw new AppError('No hay cupos disponibles para este evento', 409);
    }

    return tx.inscripcion.create({
      data: {
        usuarioId: targetUsuarioId,
        eventoId,
      },
      select: {
        id: true,
        usuarioId: true,
        eventoId: true,
        fechaInscripcion: true,
      },
    });
  });
};

export const listarMisInscripciones = async (usuarioId) => {
  const inscripciones = await prisma.inscripcion.findMany({
    where: { usuarioId },
    orderBy: { fechaInscripcion: 'desc' },
    select: {
      id: true,
      fechaInscripcion: true,
      evento: {
        select: {
          id: true,
          nombre: true,
          tipo: true,
          fecha: true,
          hora: true,
          lugar: true,
          cupos: true,
          descripcion: true,
          creadoEn: true,
          _count: {
            select: { inscripciones: true },
          },
        },
      },
    },
  });

  return inscripciones.map((item) => {
    const inscritos = item.evento._count.inscripciones;
    return {
      inscripcionId: item.id,
      fechaInscripcion: item.fechaInscripcion,
      evento: {
        id: item.evento.id,
        nombre: item.evento.nombre,
        tipo: item.evento.tipo,
        fecha: item.evento.fecha,
        hora: item.evento.hora,
        lugar: item.evento.lugar,
        cupos: item.evento.cupos,
        descripcion: item.evento.descripcion,
        creadoEn: item.evento.creadoEn,
        inscritos,
        cuposDisponibles: item.evento.cupos - inscritos,
      },
    };
  });
};
