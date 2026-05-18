# UpTask Backend API

## Descripción general
UpTask Backend es una API REST que gestiona la autenticación, los flujos de trabajo de proyectos, la colaboración en equipo y el seguimiento de tareas. Está diseñada para ser segura, mantenible y fácil de desplegar junto con el frontend.

## Funcionalidades principales
- Creación de cuentas, confirmación y recuperación de contraseña
- Autenticación basada en JWT y rutas protegidas
- Gestión de proyectos, tareas y notas
- Flujos de membresía de equipos y control de acceso
- Notificaciones por correo para confirmación y recuperación de contraseña

## Tecnologías utilizadas
- Node.js + Express + TypeScript
- MongoDB + Mongoose
- Autenticación con JWT
- Nodemailer (Mailtrap en entorno de desarrollo)
- Morgan + CORS
- bcrypt

## Primeros pasos

### Requisitos
- Node.js 18 o superior
- npm
- Cadena de conexión a MongoDB

### Instalación
1. Instalar dependencias
2. Configurar variables de entorno
3. Ejecutar el servidor

### Variables de entorno
- `DATABASE_URL` — Cadena de conexión a MongoDB
- `FRONTEND_URL` — URL del frontend (usada para CORS y enlaces en correos)
- `CORS_ORIGINS` — Orígenes permitidos adicionales (opcional, separados por comas)
- `JWT_SECRET` — Secreto para la firma de JWT
- `PORT` — Puerto del servidor
- `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` — Configuración del proveedor de correo
- `SKIP_AUTH` — Flag opcional para desarrollo (usar con precaución)

### Scripts disponibles
- `npm run dev` — Inicia el servidor en modo desarrollo
- `npm run build` — Compila el proyecto TypeScript
- `npm start` — Ejecuta el servidor compilado

## Notas de la API
Todos los endpoints están disponibles bajo `/api`.  
La autenticación se realiza mediante JWT enviado en el header `Authorization`.

## CORS
Asegúrate de que `FRONTEND_URL` (y `CORS_ORIGINS` si se utiliza) incluyan el dominio del frontend desplegado.

## Despliegue
El backend está preparado para desplegarse en plataformas como Render.  
Configura las variables de entorno desde el panel de la plataforma y habilita el auto-deploy desde la rama principal.

## Seguridad
Rota los secretos si llegaran a exponerse.  
Nunca subas el archivo `.env` al control de versiones.
