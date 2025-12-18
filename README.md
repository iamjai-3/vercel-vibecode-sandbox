# Vibe Code Platform - Trigger.dev + e2b Integration

A clone of the [Vercel Vibe Code OSS](https://github.com/vercel/examples/tree/main/apps/vibe-coding-platform) platform with the Vercel Sandbox execution layer replaced by **Trigger.dev workflows** using **e2b sandboxes**.

## Overview

This platform allows users to describe applications in natural language and have AI generate working code. The key difference from the original Vercel implementation is the code execution layer:

- **Original**: Vercel Sandbox (proprietary)
- **This Fork**: e2b Code Interpreter sandboxes + mock mode for development

## Architecture

### Frontend (React + TypeScript)
- 3-column responsive layout (Chat, Preview, Files/Console)
- Real-time SSE streaming for AI responses and tool execution
- Mobile-friendly with bottom tab navigation

### Backend (Express + OpenAI)
- SSE-based chat streaming with OpenAI GPT-5 integration
- Tool calling for file creation, command execution, and dependency installation
- e2b sandbox integration for isolated code execution

### Key Components

1. **ChatInterface**: Natural language input with example prompts
2. **FileExplorer**: Tree view of generated files
3. **CodePreview**: Live preview iframe + code viewer with syntax highlighting
4. **ConsolePanel**: Real-time logs from sandbox execution
5. **ToolCallCard**: Status display for AI tool executions

## Setup

### Prerequisites
- Node.js 20+
- OpenAI API access (via Replit AI Integrations)
- e2b API key (optional - runs in mock mode without it)

### Environment Variables

```bash
# Automatically set by Replit AI Integrations
AI_INTEGRATIONS_OPENAI_BASE_URL=...
AI_INTEGRATIONS_OPENAI_API_KEY=...

# Optional: for real sandbox execution
E2B_API_KEY=your_e2b_api_key
```

### Installation

```bash
npm install
npm run dev
```

## Design Choices

### Why e2b Instead of Vercel Sandbox?
- **Open source**: e2b is fully open source and self-hostable
- **Flexibility**: Can customize sandbox environment and timeout
- **Language support**: Works with Python, JavaScript, and more
- **API simplicity**: Clean SDK for code execution

### Why Streaming (SSE)?
- Real-time feedback as AI generates code
- Progressive tool execution display
- Better UX for long-running operations

### Mock Mode
When `E2B_API_KEY` is not set, the sandbox runs in mock mode:
- All tool executions are simulated
- Useful for frontend development and testing
- No external dependencies required

## API Endpoints

### POST /api/chat
Stream AI responses with tool execution.

**Request:**
```json
{
  "message": "Build a todo app",
  "model": "gpt-5",
  "conversationHistory": []
}
```

**Response (SSE):**
```
data: {"type":"text","content":"I'll create a todo app..."}
data: {"type":"toolCall","toolCall":{...}}
data: {"type":"file","file":{...}}
data: {"type":"log","log":{...}}
data: {"type":"done"}
```

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Shadcn UI
- **Backend**: Express.js, OpenAI SDK
- **Sandbox**: e2b Code Interpreter
- **Styling**: Tailwind CSS with dark mode support

## License

MIT
