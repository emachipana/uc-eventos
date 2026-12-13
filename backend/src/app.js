import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middlewares/errores.js';
import authRoutes from './routes/auth.js';
import eventosRoutes from './routes/eventos.js';
import inscripcionesRoutes from './routes/inscripciones.js';
import participantesRoutes from './routes/participantes.js';

const app = express();

app.use(
  cors({
    origin: env.corsOrigins,
    credentials: true,
  })
);
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/eventos', eventosRoutes);
app.use('/api/participantes', participantesRoutes);
app.use('/api/inscripciones', inscripcionesRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
