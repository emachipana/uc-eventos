import { z } from 'zod';

export const loginSchema = {
  body: z.object({
    correo: z
      .string({ required_error: 'El correo es requerido' })
      .trim()
      .email('El correo no tiene un formato válido')
      .toLowerCase(),
    password: z
      .string({ required_error: 'La contraseña es requerida' })
      .min(1, 'La contraseña es requerida'),
  }),
};
