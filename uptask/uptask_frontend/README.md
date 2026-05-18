# UpTask Frontend

## Overview
UpTask is a collaborative project management interface built for clarity and speed. It focuses on a clean workflow for projects, task status tracking, and team collaboration, while keeping the experience lightweight and responsive.

## Screenshots

<p align="center">
  <img src="public/screenshots/auth-login.png" width="320" />
  <img src="public/screenshots/projects-dashboard.png" width="320" />
</p>

<p align="center">
  <img src="public/screenshots/kanban-board.png" width="700" />
</p>


## Highlights
- Kanban-style task flow with status transitions
- Task details with notes and activity updates
- Team management (add/remove members)
- Authentication flows: sign up, confirm account, login, password reset
- Responsive UI with accessible components

## Tech Stack
- React + TypeScript (Vite)
- Tailwind CSS
- React Router
- TanStack Query
- React Hook Form + Zod
- Axios
- React Toastify
- Chakra UI (PinInput)
- @dnd-kit (drag & drop)

## Getting Started
### Prerequisites
- Node.js 18+
- npm

### Installation
1. Install dependencies
2. Configure environment variables
3. Run the development server

### Environment Variables
- `VITE_API_URL` — Base URL for the backend API


### Scripts
- `npm run dev` — Start local development
- `npm run build` — Build for production
- `npm run preview` — Preview the production build

## Deployment

The frontend is deployed on Vercel and configured as a Single Page Application (SPA).
Client-side routing is handled automatically by Vercel.


## Integration
The frontend consumes the REST API exposed by the backend. Update `VITE_API_URL` to point to your deployed API.
