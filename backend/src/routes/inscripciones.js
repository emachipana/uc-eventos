import { Router } from 'express';
import * as inscripcionesController from '../controllers/inscripcionesController.js';
import { requerirRol, verificarToken } from '../middlewares/auth.js';
import { validar } from '../middlewares/validar.js';
import { crearInscripcionSchema } from '../validators/inscripcionesValidator.js';

const router = Router();

router.use(verificarToken);

router.post(
  '/',
  requerirRol('ADMIN', 'PARTICIPANTE'),
  validar(crearInscripcionSchema),
  inscripcionesController.crearInscripcion
);
router.get(
  '/mias',
  requerirRol('PARTICIPANTE'),
  inscripcionesController.listarMisInscripciones
);

export default router;
