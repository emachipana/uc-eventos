# UC Eventos - Backend REST API

Backend REST de la plataforma universitaria **uc-eventos**, construido con Node.js 20, Express, Prisma ORM, PostgreSQL 16, JWT y Zod.

## Requisitos

- [Docker](https://docs.docker.com/get-docker/) y Docker Compose v2+

## Cómo levantar el proyecto

1. Copia el archivo de variables de entorno en la raíz del repositorio:

   ```bash
   cp .env.example .env
   ```

2. Levanta PostgreSQL y el backend con un solo comando:

   ```bash
   docker compose up --build
   ```

   Al iniciar, el contenedor `backend` ejecuta automáticamente `npx prisma migrate deploy` y, si `SEED_ON_START=true`, carga los datos iniciales de forma idempotente.

## URL base

- `http://localhost:5000/api`
- Healthcheck: `GET http://localhost:5000/api/health` -> `{ "status": "ok" }`

## Credenciales de prueba (Seed)

| Rol | Nombre | Código | Correo | Contraseña |
| :--- | :--- | :--- | :--- | :--- |
| `ADMIN` | Administrador General | `ADMIN001` | `admin@continental.edu.pe` | `Admin123!` |
| `PARTICIPANTE` | Ana Torres | `U2024001` | `ana.torres@continental.edu.pe` | `U2024001` |
| `PARTICIPANTE` | Luis Ramos | `U2024014` | `luis.ramos@continental.edu.pe` | `U2024014` |
| `PARTICIPANTE` | Marta Quispe | `U2023087` | `marta.quispe@continental.edu.pe` | `U2023087` |
| `PARTICIPANTE` | Diego Salas | `U2025102` | `diego.salas@continental.edu.pe` | `U2025102` |

> Para ejecutar el seed manualmente desde `backend/`: `npm run seed`

## Cómo reiniciar la base de datos

Para detener los contenedores y eliminar el volumen persistente de PostgreSQL (reiniciando datos y migraciones desde cero):

```bash
docker compose down -v
docker compose up --build
```

## Endpoints de la API

Todos los errores responden con formato `{ "error": "mensaje" }` y códigos HTTP estándar (`400`, `401`, `403`, `404`, `409`).

| Método | Ruta | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Público | Verifica estado del servicio |
| `POST` | `/api/auth/login` | Público | Inicia sesión y devuelve JWT |
| `GET` | `/api/auth/me` | Autenticado | Devuelve el usuario autenticado |
| `GET` | `/api/eventos` | Autenticado | Lista eventos (`?search=&tipo=`) |
| `GET` | `/api/eventos/:id` | Autenticado | Obtiene un evento por ID |
| `POST` | `/api/eventos` | `ADMIN` | Crea un nuevo evento |
| `PUT` | `/api/eventos/:id` | `ADMIN` | Actualiza un evento completo |
| `DELETE` | `/api/eventos/:id` | `ADMIN` | Elimina un evento |
| `GET` | `/api/eventos/:id/inscritos` | `ADMIN` | Lista participantes inscritos en un evento |
| `GET` | `/api/participantes` | `ADMIN` | Lista participantes (`?search=`) |
| `POST` | `/api/participantes` | `ADMIN` | Registra un participante (contraseña inicial = código) |
| `POST` | `/api/inscripciones` | `PARTICIPANTE` / `ADMIN` | Crea una inscripción en transacción |
| `GET` | `/api/inscripciones/mias` | `PARTICIPANTE` | Lista los eventos inscritos del usuario actual |
