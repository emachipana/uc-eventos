import { ZodError } from 'zod';

export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
  }
}

export const notFoundHandler = (req, res) => {
  res.status(404).json({ error: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
};

const formatZodError = (err) => {
  const details = err.issues.map((issue) => {
    const field = issue.path.join('.');
    return field ? `${field}: ${issue.message}` : issue.message;
  });
  return details.join('; ');
};

export const errorHandler = (err, req, res, _next) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({ error: formatZodError(err) });
  }

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'JSON inválido en el cuerpo de la petición' });
  }

  if (err?.code === 'P2002') {
    const target = Array.isArray(err.meta?.target)
      ? err.meta.target.join(', ')
      : err.meta?.target;

    if (target?.includes('usuarioId') && target?.includes('eventoId')) {
      return res.status(409).json({ error: 'El participante ya está inscrito en este evento' });
    }
    if (target?.includes('correo')) {
      return res.status(409).json({ error: 'Ya existe un usuario registrado con ese correo' });
    }
    if (target?.includes('codigo')) {
      return res.status(409).json({ error: 'Ya existe un usuario registrado con ese código' });
    }
    return res.status(409).json({ error: 'Conflicto de unicidad: el registro ya existe' });
  }

  if (err?.code === 'P2025') {
    return res.status(404).json({ error: 'Recurso no encontrado' });
  }

  if (err?.code === 'P2003') {
    return res.status(404).json({ error: 'El recurso relacionado no existe' });
  }

  console.error('Error no controlado:', err);
  return res.status(500).json({ error: 'Error interno del servidor' });
};
