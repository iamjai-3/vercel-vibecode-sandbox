# Vibe Code Platform

## Overview
This is a Vibe Code platform - an AI-powered code generation application that allows users to describe applications in natural language and have AI generate working code. Built as a clone of Vercel's Vibe Code OSS with e2b sandbox integration instead of Vercel Sandbox.

## Recent Changes
- 2024-12-18: Initial implementation with full frontend and backend
  - React frontend with 3-column responsive layout
  - Express backend with SSE streaming
  - OpenAI GPT-5 integration via Replit AI Integrations
  - e2b sandbox integration (mock mode when E2B_API_KEY not set)

## User Preferences
- Dark mode enabled by default
- JetBrains Mono for code, Inter for UI text

## Project Architecture

### Directory Structure
```
├── client/                  # Frontend React application
│   └── src/
│       ├── components/      # UI components
│       │   ├── ui/         # Shadcn UI components
│       │   ├── chat-interface.tsx
│       │   ├── file-explorer.tsx
│       │   ├── code-preview.tsx
│       │   ├── console-panel.tsx
│       │   ├── tool-call-card.tsx
│       │   ├── header.tsx
│       │   ├── model-selector.tsx
│       │   ├── theme-toggle.tsx
│       │   └── mobile-tabs.tsx
│       ├── pages/          # Route pages
│       │   └── home.tsx    # Main application page
│       └── lib/            # Utilities
├── server/                  # Backend Express application
│   ├── lib/
│   │   ├── openai.ts       # OpenAI client setup
│   │   ├── sandbox.ts      # e2b sandbox management
│   │   └── tools.ts        # AI tool definitions
│   └── routes.ts           # API routes
├── shared/                  # Shared types and schemas
│   └── schema.ts           # Zod schemas and TypeScript types
└── design_guidelines.md    # Frontend design specifications
```

### Key Technologies
- **Frontend**: React, TypeScript, Tailwind CSS, Shadcn UI, Wouter (routing)
- **Backend**: Express, OpenAI SDK, e2b Code Interpreter
- **State Management**: React hooks, TanStack Query
- **Styling**: Tailwind CSS with CSS variables for theming

### API Endpoints
- `GET /api/health` - Health check
- `POST /api/chat` - SSE streaming chat with AI tool execution

### Environment Variables
- `AI_INTEGRATIONS_OPENAI_BASE_URL` - OpenAI API base URL (auto-set)
- `AI_INTEGRATIONS_OPENAI_API_KEY` - OpenAI API key (auto-set)
- `E2B_API_KEY` - (Optional) e2b API key for real sandbox execution
