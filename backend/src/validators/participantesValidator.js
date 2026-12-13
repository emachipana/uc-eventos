import { z } from 'zod';

export const listarParticipantesSchema = {
  query: z.object({
    search: z.string().trim().optional(),
  }),
};

export const crearParticipanteSchema = {
  body: z.object({
    nombre: z
      .string({ required_error: 'El nombre es requerido' })
      .trim()
      .min(1, 'El nombre no puede estar vacío')
      .max(120, 'El nombre no puede superar los 120 caracteres'),
    codigo: z
      .string({ required_error: 'El código es requerido' })
      .trim()
      .min(1, 'El código no puede estar vacío'),
    correo: z
      .string({ required_error: 'El correo es requerido' })
      .trim()
      .email('El correo no tiene un formato válido')
      .toLowerCase(),
  }),
};
