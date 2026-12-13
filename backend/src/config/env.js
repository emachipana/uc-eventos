import 'dotenv/config';

const parseOrigins = (rawOrigins) =>
  (rawOrigins || 'http://localhost:3000')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

export const env = {
  port: Number(process.env.PORT) || 5000,
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET || 'uc_eventos_dev_secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  corsOrigins: parseOrigins(process.env.CORS_ORIGIN),
  seedOnStart: process.env.SEED_ON_START === 'true',
};
