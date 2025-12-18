import { z } from "zod";

// Message roles
export const messageRoleSchema = z.enum(["user", "assistant", "system"]);
export type MessageRole = z.infer<typeof messageRoleSchema>;

// Tool call status
export const toolCallStatusSchema = z.enum(["pending", "running", "success", "error"]);
export type ToolCallStatus = z.infer<typeof toolCallStatusSchema>;

// Tool call types
export const toolCallTypeSchema = z.enum([
  "createFile",
  "runCommand",
  "installDependency",
  "readFile",
  "deleteFile"
]);
export type ToolCallType = z.infer<typeof toolCallTypeSchema>;

// Tool call schema
export const toolCallSchema = z.object({
  id: z.string(),
  type: toolCallTypeSchema,
  name: z.string(),
  description: z.string(),
  status: toolCallStatusSchema,
  result: z.string().optional(),
  error: z.string().optional(),
  timestamp: z.number(),
});
export type ToolCall = z.infer<typeof toolCallSchema>;

// Message schema
export const messageSchema = z.object({
  id: z.string(),
  role: messageRoleSchema,
  content: z.string(),
  toolCalls: z.array(toolCallSchema).optional(),
  timestamp: z.number(),
});
export type Message = z.infer<typeof messageSchema>;

// File entry schema (for file explorer)
export const fileEntrySchema = z.object({
  name: z.string(),
  path: z.string(),
  type: z.enum(["file", "folder"]),
  children: z.lazy(() => z.array(fileEntrySchema)).optional(),
  content: z.string().optional(),
  language: z.string().optional(),
});
export type FileEntry = z.infer<typeof fileEntrySchema>;

// Console log entry
export const logLevelSchema = z.enum(["info", "warn", "error", "success", "debug"]);
export type LogLevel = z.infer<typeof logLevelSchema>;

export const consoleLogSchema = z.object({
  id: z.string(),
  level: logLevelSchema,
  message: z.string(),
  timestamp: z.number(),
});
export type ConsoleLog = z.infer<typeof consoleLogSchema>;

// Sandbox session schema
export const sandboxSessionSchema = z.object({
  id: z.string(),
  status: z.enum(["initializing", "ready", "running", "stopped", "error"]),
  previewUrl: z.string().optional(),
  createdAt: z.number(),
  expiresAt: z.number().optional(),
});
export type SandboxSession = z.infer<typeof sandboxSessionSchema>;

// AI Model options
export const aiModelSchema = z.enum([
  "gpt-5",
  "gpt-5-mini",
  "gpt-4o",
  "gpt-4o-mini"
]);
export type AIModel = z.infer<typeof aiModelSchema>;

// Chat request schema
export const chatRequestSchema = z.object({
  message: z.string().min(1),
  model: aiModelSchema.optional().default("gpt-5"),
  conversationHistory: z.array(messageSchema).optional(),
});
export type ChatRequest = z.infer<typeof chatRequestSchema>;

// Chat response schema (for streaming)
export const chatResponseChunkSchema = z.object({
  type: z.enum(["text", "toolCall", "toolResult", "error", "done"]),
  content: z.string().optional(),
  toolCall: toolCallSchema.optional(),
  error: z.string().optional(),
});
export type ChatResponseChunk = z.infer<typeof chatResponseChunkSchema>;

// Execute code request
export const executeCodeRequestSchema = z.object({
  code: z.string(),
  language: z.enum(["javascript", "typescript", "python"]),
  sandboxId: z.string().optional(),
});
export type ExecuteCodeRequest = z.infer<typeof executeCodeRequestSchema>;

// Execute code response
export const executeCodeResponseSchema = z.object({
  success: z.boolean(),
  output: z.string().optional(),
  error: z.string().optional(),
  logs: z.array(consoleLogSchema).optional(),
  executionTime: z.number().optional(),
});
export type ExecuteCodeResponse = z.infer<typeof executeCodeResponseSchema>;

// User schema (keeping existing for compatibility)
export const insertUserSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});
export type InsertUser = z.infer<typeof insertUserSchema>;

export interface User {
  id: string;
  username: string;
  password: string;
}
