# UpTask Backend API

## Overview
UpTask Backend is a RESTful API that powers authentication, project workflows, team collaboration, and task tracking. It is designed to be secure, maintainable, and easy to deploy alongside the frontend.

## Core Features
- Account creation, confirmation, and password recovery
- JWT-based authentication and protected routes
- Projects, tasks, and notes management
- Team membership workflows and access control
- Email notifications for confirmation and password reset

## Tech Stack
- Node.js + Express + TypeScript
- MongoDB + Mongoose
- JWT authentication
- Nodemailer (Mailtrap in development)
- Morgan + CORS
- bcrypt

## Getting Started
### Prerequisites
- Node.js 18+
- npm
- MongoDB connection string

### Installation
1. Install dependencies
2. Configure environment variables
3. Run the server

### Environment Variables
Create a `.env` file in the backend root with:
- `DATABASE_URL` — MongoDB connection string
- `FRONTEND_URL` — Frontend origin (used for CORS and email links)
- `CORS_ORIGINS` — Optional comma-separated origins
- `JWT_SECRET` — JWT signing secret
- `PORT` — Server port
- `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` — Mail provider settings
- `SKIP_AUTH` — Optional dev flag (use with caution)

### Scripts
- `npm run dev` — Start in watch mode
- `npm run build` — Compile TypeScript
- `npm start` — Run the compiled server

## API Notes
All endpoints are exposed under `/api`. Authentication uses JWT in the `Authorization` header.

## CORS
Ensure `FRONTEND_URL` (and `CORS_ORIGINS` if needed) include the deployed frontend domain.

## Deployment
Works well on Render. Configure environment variables in the dashboard and enable auto-deploy on your main branch.

## Security Notes
Rotate secrets if they are exposed. Never commit `.env` to source control.
