import { prisma } from '../config/prisma.js';
import { AppError } from '../middlewares/errores.js';

const buildEventoInclude = (usuarioAutenticado) => ({
  _count: {
    select: { inscripciones: true },
  },
  ...(usuarioAutenticado.rol === 'PARTICIPANTE'
    ? {
        inscripciones: {
          where: { usuarioId: usuarioAutenticado.id },
          select: { id: true },
        },
      }
    : {}),
});

const formatearEvento = (evento, usuarioAutenticado) => {
  const inscritos = evento._count.inscripciones;
  const resultado = {
    id: evento.id,
    nombre: evento.nombre,
    tipo: evento.tipo,
    fecha: evento.fecha,
    hora: evento.hora,
    lugar: evento.lugar,
    cupos: evento.cupos,
    descripcion: evento.descripcion,
    creadoEn: evento.creadoEn,
    inscritos,
    cuposDisponibles: evento.cupos - inscritos,
  };

  if (usuarioAutenticado.rol === 'PARTICIPANTE') {
    resultado.inscrito = Array.isArray(evento.inscripciones) && evento.inscripciones.length > 0;
  }

  return resultado;
};

export const listarEventos = async ({ search, tipo }, usuarioAutenticado) => {
  const where = {
    ...(search ? { nombre: { contains: search, mode: 'insensitive' } } : {}),
    ...(tipo ? { tipo } : {}),
  };

  const eventos = await prisma.evento.findMany({
    where,
    include: buildEventoInclude(usuarioAutenticado),
    orderBy: [{ fecha: 'asc' }, { hora: 'asc' }, { id: 'asc' }],
  });

  return eventos.map((evento) => formatearEvento(evento, usuarioAutenticado));
};

export const obtenerEventoPorId = async (id, usuarioAutenticado) => {
  const evento = await prisma.evento.findUnique({
    where: { id },
    include: buildEventoInclude(usuarioAutenticado),
  });

  if (!evento) {
    throw new AppError('Evento no encontrado', 404);
  }

  return formatearEvento(evento, usuarioAutenticado);
};

export const crearEvento = async (datos) => {
  const evento = await prisma.evento.create({
    data: {
      nombre: datos.nombre,
      tipo: datos.tipo,
      fecha: datos.fecha,
      hora: datos.hora,
      lugar: datos.lugar,
      cupos: datos.cupos,
      descripcion: datos.descripcion ?? null,
    },
  });

  return {
    ...evento,
    inscritos: 0,
    cuposDisponibles: evento.cupos,
  };
};

export const actualizarEvento = async (id, datos) => {
  return prisma.$transaction(async (tx) => {
    const eventoExistente = await tx.evento.findUnique({
      where: { id },
      include: {
        _count: { select: { inscripciones: true } },
      },
    });

    if (!eventoExistente) {
      throw new AppError('Evento no encontrado', 404);
    }

    const inscritosActuales = eventoExistente._count.inscripciones;
    if (datos.cupos < inscritosActuales) {
      throw new AppError(
        `No se pueden reducir los cupos por debajo de los inscritos actuales (${inscritosActuales})`,
        409
      );
    }

    const actualizado = await tx.evento.update({
      where: { id },
      data: {
        nombre: datos.nombre,
        tipo: datos.tipo,
        fecha: datos.fecha,
        hora: datos.hora,
        lugar: datos.lugar,
        cupos: datos.cupos,
        descripcion: datos.descripcion ?? null,
      },
    });

    return {
      ...actualizado,
      inscritos: inscritosActuales,
      cuposDisponibles: actualizado.cupos - inscritosActuales,
    };
  });
};

export const eliminarEvento = async (id) => {
  const evento = await prisma.evento.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!evento) {
    throw new AppError('Evento no encontrado', 404);
  }

  await prisma.evento.delete({ where: { id } });
  return { mensaje: 'Evento eliminado correctamente' };
};

export const listarInscritosEvento = async (id) => {
  const evento = await prisma.evento.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!evento) {
    throw new AppError('Evento no encontrado', 404);
  }

  const inscripciones = await prisma.inscripcion.findMany({
    where: { eventoId: id },
    orderBy: { fechaInscripcion: 'asc' },
    select: {
      id: true,
      fechaInscripcion: true,
      usuario: {
        select: {
          id: true,
          nombre: true,
          codigo: true,
          correo: true,
        },
      },
    },
  });

  return inscripciones.map((inscripcion) => ({
    inscripcionId: inscripcion.id,
    usuario: inscripcion.usuario,
    fechaInscripcion: inscripcion.fechaInscripcion,
  }));
};
