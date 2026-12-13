import { pathToFileURL } from 'node:url';
import bcrypt from 'bcryptjs';
import { prisma } from '../src/config/prisma.js';

export const ejecutarSeed = async () => {
  const adminExistente = await prisma.usuario.findUnique({
    where: { correo: 'admin@continental.edu.pe' },
    select: { id: true },
  });

  if (adminExistente) {
    console.log('Seed omitido: los datos iniciales ya existen.');
    return;
  }

  console.log('Ejecutando seed inicial de uc-eventos...');

  const adminPasswordHash = await bcrypt.hash('Admin123!', 10);
  await prisma.usuario.upsert({
    where: { correo: 'admin@continental.edu.pe' },
    update: {},
    create: {
      nombre: 'Administrador General',
      codigo: 'ADMIN001',
      correo: 'admin@continental.edu.pe',
      passwordHash: adminPasswordHash,
      rol: 'ADMIN',
    },
  });

  const participantesSeed = [
    { nombre: 'Ana Torres', codigo: 'U2024001', correo: 'ana.torres@continental.edu.pe' },
    { nombre: 'Luis Ramos', codigo: 'U2024014', correo: 'luis.ramos@continental.edu.pe' },
    { nombre: 'Marta Quispe', codigo: 'U2023087', correo: 'marta.quispe@continental.edu.pe' },
    { nombre: 'Diego Salas', codigo: 'U2025102', correo: 'diego.salas@continental.edu.pe' },
  ];

  const participantes = [];
  for (const p of participantesSeed) {
    const passwordHash = await bcrypt.hash(p.codigo, 10);
    const usuario = await prisma.usuario.upsert({
      where: { correo: p.correo },
      update: {},
      create: {
        nombre: p.nombre,
        codigo: p.codigo,
        correo: p.correo,
        passwordHash,
        rol: 'PARTICIPANTE',
      },
    });
    participantes.push(usuario);
  }

  const eventosSeed = [
    {
      nombre: 'Conferencia Inaugural de Inteligencia Artificial',
      tipo: 'CONFERENCIA',
      fecha: new Date('2026-12-20T00:00:00.000Z'),
      hora: '10:00',
      lugar: 'Auditorio Central',
      cupos: 120,
      descripcion: 'Tendencias actuales de IA aplicada en investigación universitaria.',
    },
    {
      nombre: 'Taller Práctico de Docker y Microservicios',
      tipo: 'TALLER',
      fecha: new Date('2026-12-22T00:00:00.000Z'),
      hora: '15:00',
      lugar: 'Laboratorio 302 - Pabellón B',
      cupos: 25,
      descripcion: 'Contenerización de aplicaciones Node.js y PostgreSQL con Compose.',
    },
    {
      nombre: 'Seminario de Ciberseguridad en Aplicaciones Web',
      tipo: 'SEMINARIO',
      fecha: new Date('2026-12-24T00:00:00.000Z'),
      hora: '18:00',
      lugar: 'Sala de Conferencias 2',
      cupos: 40,
      descripcion: 'Buenas prácticas OWASP, manejo de JWT y protección de APIs REST.',
    },
    {
      nombre: 'Taller de React Moderno y Consumo de APIs',
      tipo: 'TALLER',
      fecha: new Date('2027-01-08T00:00:00.000Z'),
      hora: '14:30',
      lugar: 'Laboratorio 105 - Sistemas',
      cupos: 30,
      descripcion: 'Estado asíncrono, interceptores Axios y arquitectura de componentes.',
    },
    {
      nombre: 'Conferencia sobre Computación en la Nube',
      tipo: 'CONFERENCIA',
      fecha: new Date('2027-01-12T00:00:00.000Z'),
      hora: '11:00',
      lugar: 'Paraninfo Universitario',
      cupos: 80,
      descripcion: 'Arquitecturas escalables, observabilidad y despliegue continuo.',
    },
    {
      nombre: 'Seminario de Investigación en Ciencia de Datos',
      tipo: 'SEMINARIO',
      fecha: new Date('2027-01-15T00:00:00.000Z'),
      hora: '16:00',
      lugar: 'Aula Magna',
      cupos: 2,
      descripcion: 'Análisis exploratorio, modelado estadístico y ética de datos.',
    },
  ];

  const eventos = [];
  for (const ev of eventosSeed) {
    const eventoCreado = await prisma.evento.create({ data: ev });
    eventos.push(eventoCreado);
  }

  const inscripcionesSeed = [
    { usuarioId: participantes[0].id, eventoId: eventos[0].id },
    { usuarioId: participantes[0].id, eventoId: eventos[1].id },
    { usuarioId: participantes[1].id, eventoId: eventos[0].id },
    { usuarioId: participantes[1].id, eventoId: eventos[2].id },
    { usuarioId: participantes[2].id, eventoId: eventos[3].id },
    { usuarioId: participantes[3].id, eventoId: eventos[5].id },
  ];

  for (const ins of inscripcionesSeed) {
    await prisma.inscripcion.upsert({
      where: {
        usuarioId_eventoId: {
          usuarioId: ins.usuarioId,
          eventoId: ins.eventoId,
        },
      },
      update: {},
      create: ins,
    });
  }

  console.log('Seed completado correctamente.');
};

const esModuloPrincipal =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (esModuloPrincipal) {
  ejecutarSeed()
    .catch((err) => {
      console.error('Error al ejecutar el seed:', err);
      process.exitCode = 1;
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
