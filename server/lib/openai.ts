import OpenAI from "openai";

// This is using Replit's AI Integrations service, which provides OpenAI-compatible API access without requiring your own API key.
// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
export const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
});

export const DEFAULT_MODEL = "gpt-5";

export const SYSTEM_PROMPT = `You are an expert software developer assistant that helps users build applications. You can:

1. Create files with code
2. Run shell commands
3. Install dependencies
4. Read and modify files

When a user asks you to build something, follow these steps:

1. Think through the architecture and required files
2. Create the necessary files with proper code
3. Install any required dependencies
4. Run commands to start or test the application

Always provide clear, working code. Use modern best practices and include proper error handling.

When creating files, use the createFile tool with the full file path and content.
When running commands, use the runCommand tool with the appropriate shell command.
When installing packages, use the installDependency tool.

Respond conversationally while showing your work through tool calls.`;
