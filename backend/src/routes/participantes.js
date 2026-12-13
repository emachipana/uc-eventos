import { Router } from 'express';
import * as participantesController from '../controllers/participantesController.js';
import { requerirRol, verificarToken } from '../middlewares/auth.js';
import { validar } from '../middlewares/validar.js';
import {
  crearParticipanteSchema,
  listarParticipantesSchema,
} from '../validators/participantesValidator.js';

const router = Router();

router.use(verificarToken, requerirRol('ADMIN'));

router.get('/', validar(listarParticipantesSchema), participantesController.listarParticipantes);
router.post('/', validar(crearParticipanteSchema), participantesController.crearParticipante);

export default router;
