import { z } from 'zod';

const TIPOS_EVENTO = ['CONFERENCIA', 'TALLER', 'SEMINARIO'];

export const idParamSchema = z.object({
  id: z
    .string()
    .regex(/^\d+$/, 'El id debe ser un número entero positivo')
    .transform(Number)
    .refine((n) => n >= 1, 'El id debe ser un entero positivo'),
});

const eventoBodySchema = z.object({
  nombre: z
    .string({ required_error: 'El nombre es requerido' })
    .trim()
    .min(1, 'El nombre no puede estar vacío')
    .max(120, 'El nombre no puede superar los 120 caracteres'),
  tipo: z.enum(TIPOS_EVENTO, {
    errorMap: () => ({ message: 'El tipo debe ser CONFERENCIA, TALLER o SEMINARIO' }),
  }),
  fecha: z
    .union([
      z.string({ required_error: 'La fecha es requerida' }).trim().min(1, 'La fecha es requerida'),
      z.date(),
    ])
    .transform((val, ctx) => {
      const fecha = val instanceof Date ? val : new Date(val);
      if (Number.isNaN(fecha.getTime())) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'La fecha no es válida',
        });
        return z.NEVER;
      }
      return fecha;
    }),
  hora: z
    .string({ required_error: 'La hora es requerida' })
    .trim()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'La hora debe tener el formato HH:mm'),
  lugar: z
    .string({ required_error: 'El lugar es requerido' })
    .trim()
    .min(1, 'El lugar no puede estar vacío')
    .max(120, 'El lugar no puede superar los 120 caracteres'),
  cupos: z
    .number({
      required_error: 'Los cupos son requeridos',
      invalid_type_error: 'Los cupos deben ser un número entero',
    })
    .int('Los cupos deben ser un número entero')
    .min(1, 'Los cupos deben ser mayor o igual a 1'),
  descripcion: z
    .string({ invalid_type_error: 'La descripción debe ser texto' })
    .trim()
    .optional()
    .nullable(),
});

export const listarEventosSchema = {
  query: z.object({
    search: z.string().trim().optional(),
    tipo: z.preprocess(
      (val) => (val === '' ? undefined : val),
      z
        .enum(TIPOS_EVENTO, {
          errorMap: () => ({ message: 'El tipo debe ser CONFERENCIA, TALLER o SEMINARIO' }),
        })
        .optional()
    ),
  }),
};

export const obtenerEventoSchema = {
  params: idParamSchema,
};

export const crearEventoSchema = {
  body: eventoBodySchema,
};

export const actualizarEventoSchema = {
  params: idParamSchema,
  body: eventoBodySchema,
};

export const eliminarEventoSchema = {
  params: idParamSchema,
};

export const listarInscritosEventoSchema = {
  params: idParamSchema,
};
