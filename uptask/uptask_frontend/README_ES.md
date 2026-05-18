# UpTask Frontend

## Descripción general
UpTask es una interfaz colaborativa de gestión de proyectos diseñada para ofrecer claridad y rapidez. 
Se centra en un flujo de trabajo limpio para proyectos, seguimiento del estado de tareas y colaboración en equipo, manteniendo una experiencia ligera y responsiva.

## Capturas de pantalla

<p align="center">
  <img src="public/screenshots/auth-login.png" width="320" />
  <img src="public/screenshots/projects-dashboard.png" width="320" />
</p>

<p align="center">
  <img src="public/screenshots/kanban-board.png" width="700" />
</p>

## Características principales
- Flujo de tareas estilo Kanban con transiciones de estado
- Detalles de tareas con notas y actualizaciones de actividad
- Gestión de equipos (agregar / eliminar colaboradores)
- Flujos de autenticación: registro, confirmación de cuenta, inicio de sesión y recuperación de contraseña
- Interfaz responsiva con componentes accesibles

## Tecnologías utilizadas
- React + TypeScript (Vite)
- Tailwind CSS
- React Router
- TanStack Query
- React Hook Form + Zod
- Axios
- React Toastify
- Chakra UI (PinInput)
- @dnd-kit (drag & drop)

## Primeros pasos

### Requisitos
- Node.js 18 o superior
- npm

### Instalación
1. Instalar dependencias
2. Configurar variables de entorno
3. Ejecutar el servidor de desarrollo

### Variables de entorno
- `VITE_API_URL` — URL base de la API del backend

### Scripts disponibles
- `npm run dev` — Inicia el entorno de desarrollo
- `npm run build` — Genera el build de producción
- `npm run preview` — Previsualiza el build de producción

## Despliegue
El frontend está desplegado en Vercel y configurado como una Single Page Application (SPA).
El enrutamiento del lado del cliente es gestionado automáticamente por Vercel.

## Integración
El frontend consume la API REST expuesta por el backend. La variable `VITE_API_URL` debe apuntar al backend desplegado correspondiente al entorno.
