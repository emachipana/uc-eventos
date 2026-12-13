import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import { verificarToken } from '../middlewares/auth.js';
import { validar } from '../middlewares/validar.js';
import { loginSchema } from '../validators/authValidator.js';

const router = Router();

router.post('/login', validar(loginSchema), authController.login);
router.get('/me', verificarToken, authController.me);

export default router;
