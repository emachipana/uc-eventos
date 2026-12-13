import { z } from 'zod';

export const crearInscripcionSchema = {
  body: z.object({
    eventoId: z
      .number({
        required_error: 'eventoId es requerido',
        invalid_type_error: 'eventoId debe ser un número entero',
      })
      .int('eventoId debe ser un número entero')
      .positive('eventoId debe ser un entero positivo'),
    usuarioId: z
      .number({
        invalid_type_error: 'usuarioId debe ser un número entero',
      })
      .int('usuarioId debe ser un número entero')
      .positive('usuarioId debe ser un entero positivo')
      .optional(),
  }),
};
