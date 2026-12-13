# UC Eventos

Plataforma de gestión de eventos universitarios compuesta por un backend REST (Node.js 20, Express, Prisma ORM, PostgreSQL 16, JWT y Zod) y un frontend en React (Create React App, React Router, Axios, Reactstrap + Bootstrap y Emotion).

## Estructura del repositorio

```text
uc-eventos/
├── backend/    # API REST, Prisma, PostgreSQL y Docker Compose
├── frontend/   # Aplicación web React
└── README.md
```

## Requisitos

- [Docker](https://docs.docker.com/get-docker/) y Docker Compose v2+ (para levantar el backend y PostgreSQL)
- [Node.js](https://nodejs.org/) 20+ y `npm` (para ejecutar el frontend localmente)

---

## 1. Cómo levantar el Backend (Docker)

El backend y la base de datos PostgreSQL se levantan juntos con Docker Compose desde la carpeta `backend/`:

1. Entra a la carpeta `backend` y copia el archivo de variables de entorno:

   ```bash
   cd backend
   cp .env.example .env
   ```

2. Levanta PostgreSQL y el backend:

   ```bash
   docker compose up --build
   ```

   Al iniciar, el contenedor `backend` ejecuta automáticamente `npx prisma migrate deploy` y, si `SEED_ON_START=true`, carga los datos iniciales de forma idempotente.

- **URL base de la API**: `http://localhost:5000/api`
- **Healthcheck**: `GET http://localhost:5000/api/health` -> `{ "status": "ok" }`
- **Seed manual** (opcional, dentro de `backend/`): `npm run seed`

### Cómo reiniciar la base de datos

Para detener los contenedores y eliminar el volumen persistente de PostgreSQL (reiniciando datos y migraciones desde cero), ejecuta dentro de `backend/`:

```bash
docker compose down -v
docker compose up --build
```

---

## 2. Cómo levantar el Frontend

Con el backend ya corriendo en `http://localhost:5000/api`, abre otra terminal en la raíz del proyecto:

1. Entra a la carpeta `frontend` e instala las dependencias:

   ```bash
   cd frontend
   npm install
   ```

2. Inicia el servidor de desarrollo:

   ```bash
   npm start
   ```

   La aplicación estará disponible en `http://localhost:3000`.

> Por defecto el frontend apunta a `http://localhost:5000/api` (definido en `frontend/src/config/env.js`). Si necesitas cambiarlo, define `REACT_APP_API_URL` en `frontend/.env`.

### Scripts útiles del frontend (dentro de `frontend/`)

- `npm test` — Ejecuta las pruebas unitarias y de integración con Jest y React Testing Library.
- `npm run build` — Genera el build optimizado de producción en `frontend/build/`.

---

## Credenciales de prueba (Seed)

| Rol | Nombre | Código | Correo | Contraseña |
| :--- | :--- | :--- | :--- | :--- |
| `ADMIN` | Administrador General | `ADMIN001` | `admin@continental.edu.pe` | `Admin123!` |
| `PARTICIPANTE` | Ana Torres | `U2024001` | `ana.torres@continental.edu.pe` | `U2024001` |
| `PARTICIPANTE` | Luis Ramos | `U2024014` | `luis.ramos@continental.edu.pe` | `U2024014` |
| `PARTICIPANTE` | Marta Quispe | `U2023087` | `marta.quispe@continental.edu.pe` | `U2023087` |
| `PARTICIPANTE` | Diego Salas | `U2025102` | `diego.salas@continental.edu.pe` | `U2025102` |

---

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
