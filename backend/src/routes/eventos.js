import { Router } from 'express';
import * as eventosController from '../controllers/eventosController.js';
import { requerirRol, verificarToken } from '../middlewares/auth.js';
import { validar } from '../middlewares/validar.js';
import {
  actualizarEventoSchema,
  crearEventoSchema,
  eliminarEventoSchema,
  listarEventosSchema,
  listarInscritosEventoSchema,
  obtenerEventoSchema,
} from '../validators/eventosValidator.js';

const router = Router();

router.use(verificarToken);

router.get('/', validar(listarEventosSchema), eventosController.listarEventos);
router.get('/:id', validar(obtenerEventoSchema), eventosController.obtenerEvento);
router.post('/', requerirRol('ADMIN'), validar(crearEventoSchema), eventosController.crearEvento);
router.put('/:id', requerirRol('ADMIN'), validar(actualizarEventoSchema), eventosController.actualizarEvento);
router.delete('/:id', requerirRol('ADMIN'), validar(eliminarEventoSchema), eventosController.eliminarEvento);
router.get(
  '/:id/inscritos',
  requerirRol('ADMIN'),
  validar(listarInscritosEventoSchema),
  eventosController.listarInscritosEvento
);

export default router;
