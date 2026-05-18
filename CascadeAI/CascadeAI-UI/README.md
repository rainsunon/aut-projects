# CascadeAI UI

Web interface for CascadeAI — an AI-powered pipeline that automates software development workflows from meeting transcripts to pull requests.

## Overview

CascadeAI processes meeting transcripts through a multi-stage pipeline:

1. **Transcribe** — audio transcription
2. **Analyze** — meeting content analysis
3. **Extract requirements** — identify software requirements with priorities
4. **Approval** — human review and approval of extracted requirements
5. **Code generation** — AI-generated code from approved requirements
6. **Pull request** — automatic PR creation and verification
7. **Notification** — email notification to senior engineers

This UI provides visibility and control over pipeline runs, requirement management, and approval workflows.

## Tech Stack

- **React 19** with TypeScript
- **Vite** — build tooling
- **Tailwind CSS 4** — styling
- **TanStack React Query** — data fetching and caching
- **React Router 7** — client-side routing
- **shadcn/ui** — component library
- **Lucide React** — icons
- **Sonner** — toast notifications

## Getting Started

### Prerequisites

- Node.js 18+
- Backend API running at `http://localhost:8080/api/v1` (configurable via `VITE_API_BASE_URL` env var)

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Opens at `http://localhost:5173` by default.

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

### Lint

```bash
npm run lint
```

## Project Structure

```
src/
├── api/                    # HTTP client and API endpoint definitions
├── components/
│   ├── layout/             # App header, page container
│   ├── pipeline/           # Pipeline-specific components (stepper, run cards,
│   │                         requirement cards, approval/PR actions, file upload)
│   ├── shared/             # Reusable states (loading, empty, error)
│   └── ui/                 # shadcn/ui base components
├── hooks/                  # React Query hooks for runs, requirements, mutations
├── lib/                    # Utility functions
├── pages/                  # Route pages (dashboard, run detail)
├── types/                  # TypeScript interfaces for API models
├── App.tsx                 # Root layout
├── router.tsx              # Route definitions
├── main.tsx                # Entry point with QueryClient setup
└── index.css               # Tailwind CSS imports
```

## Features

- Upload meeting transcripts via drag-and-drop
- Monitor pipeline progress through a visual stepper
- View and edit extracted requirements with priority levels
- Approve or reject requirements with reviewer attribution
- Verify or reject auto-generated pull requests
- Real-time status updates with auto-refresh
- Dark mode support

## Related Repositories

CascadeAI is a multi-repo project. See the other components:

- [**CascadeAI-Agents**](https://github.com/sachin-gupta99/CascadeAI-Agents) — Python AI agent pipeline — multi-stage agents (transcript, requirements, coding, PR, email) powered by LLMs and coordinated through Redis Streams
- [**CascadeAI-Orchestrator**](https://github.com/sachin-gupta99/CascadeAI-Orchestrator) — Spring Boot orchestrator — coordinates AI agents via Redis Streams with human-in-the-loop approval gates and a REST API
