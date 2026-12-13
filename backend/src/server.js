import { pathToFileURL } from 'node:url';
import app from './app.js';
import { env } from './config/env.js';
import { prisma } from './config/prisma.js';
import { ejecutarSeed } from '../prisma/seed.js';

const iniciarServidor = async () => {
  try {
    if (env.seedOnStart) {
      await ejecutarSeed();
    }

    const server = app.listen(env.port, () => {
      console.log(`Servidor uc-eventos escuchando en http://localhost:${env.port}`);
    });

    const cerrar = async () => {
      server.close(async () => {
        await prisma.$disconnect();
        process.exit(0);
      });
    };

    process.on('SIGINT', cerrar);
    process.on('SIGTERM', cerrar);
  } catch (err) {
    console.error('Error al iniciar el servidor:', err);
    await prisma.$disconnect();
    process.exit(1);
  }
};

const esModuloPrincipal =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (esModuloPrincipal) {
  iniciarServidor();
}
