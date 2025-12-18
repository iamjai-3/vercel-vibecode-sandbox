import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { openai, SYSTEM_PROMPT, DEFAULT_MODEL } from "./lib/openai";
import {
  createSandbox,
  getSandbox,
  writeFileToSandbox,
  runSandboxCommand,
  closeSandbox,
} from "./lib/sandbox";
import {
  tools,
  createFileArgsSchema,
  runCommandArgsSchema,
  installDependencyArgsSchema,
} from "./lib/tools";
import { chatRequestSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Health check
  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ status: "ok", timestamp: Date.now() });
  });

  // Main chat endpoint with streaming
  app.post("/api/chat", async (req: Request, res: Response) => {
    let sandboxId: string | null = null;
    let isClientConnected = true;
    
    // Ensure cleanup on client disconnect
    req.on("close", () => {
      isClientConnected = false;
      if (sandboxId) {
        closeSandbox(sandboxId).catch(console.error);
        sandboxId = null;
      }
    });

    try {
      const validation = chatRequestSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: "Invalid request body" });
      }

      const { message, model, conversationHistory } = validation.data;

      // Set up SSE headers
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");
      res.setHeader("X-Accel-Buffering", "no");

      const sendEvent = (data: Record<string, unknown>) => {
        if (isClientConnected && !res.writableEnded) {
          try {
            res.write(`data: ${JSON.stringify(data)}\n\n`);
          } catch {
            isClientConnected = false;
          }
        }
      };
      
      // Helper to check if we should continue processing
      const shouldContinue = () => isClientConnected && !res.writableEnded;

      // Create sandbox for this session
      const sandboxInstance = await createSandbox();
      sandboxId = sandboxInstance.id;
      sendEvent({
        type: "sandbox",
        sandbox: {
          id: sandboxInstance.id,
          status: sandboxInstance.status,
          createdAt: sandboxInstance.createdAt,
        },
      });

      // Build messages array
      const messages: Array<{
        role: "system" | "user" | "assistant";
        content: string;
      }> = [{ role: "system", content: SYSTEM_PROMPT }];

      // Add conversation history
      if (conversationHistory) {
        for (const msg of conversationHistory) {
          if (msg.role === "user" || msg.role === "assistant") {
            messages.push({
              role: msg.role,
              content: msg.content,
            });
          }
        }
      }

      // Add new user message
      messages.push({ role: "user", content: message });

      // Use the selected model, default to gpt-5
      // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
      const selectedModel = model || DEFAULT_MODEL;

      let continueLoop = true;
      let iterations = 0;
      const maxIterations = 10;

      while (continueLoop && iterations < maxIterations && shouldContinue()) {
        iterations++;

        // Check if client disconnected before making API call
        if (!shouldContinue()) break;

        const response = await openai.chat.completions.create({
          model: selectedModel,
          messages: messages as Array<{
            role: "system" | "user" | "assistant";
            content: string;
          }>,
          tools,
          tool_choice: "auto",
          max_completion_tokens: 4096,
        });

        const assistantMessage = response.choices[0]?.message;

        if (!assistantMessage) {
          sendEvent({ type: "error", error: "No response from AI" });
          break;
        }

        // Send text content if present
        if (assistantMessage.content) {
          sendEvent({ type: "text", content: assistantMessage.content });
        }

        // Check for tool calls
        if (
          assistantMessage.tool_calls &&
          assistantMessage.tool_calls.length > 0
        ) {
          // Add assistant message with tool calls to history
          messages.push({
            role: "assistant",
            content: assistantMessage.content || "",
          });

          // Process each tool call
          for (const toolCall of assistantMessage.tool_calls) {
            // Check if client disconnected before processing tool
            if (!shouldContinue()) {
              continueLoop = false;
              break;
            }
            
            const toolName = toolCall.function.name;
            let toolArgs: Record<string, unknown>;

            try {
              toolArgs = JSON.parse(toolCall.function.arguments);
            } catch {
              sendEvent({
                type: "toolCall",
                toolCall: {
                  id: toolCall.id,
                  type: toolName,
                  name: toolName,
                  description: "Failed to parse arguments",
                  status: "error",
                  error: "Invalid JSON in tool arguments",
                  timestamp: Date.now(),
                },
              });
              continue;
            }

            // Send tool call started
            sendEvent({
              type: "toolCall",
              toolCall: {
                id: toolCall.id,
                type: toolName,
                name: toolName,
                description: getToolDescription(toolName, toolArgs),
                status: "running",
                timestamp: Date.now(),
              },
            });

            let toolResult: string;

            try {
              switch (toolName) {
                case "createFile": {
                  const args = createFileArgsSchema.parse(toolArgs);
                  const result = await writeFileToSandbox(
                    sandboxInstance.id,
                    args.path,
                    args.content
                  );

                  if (result.success) {
                    // Send file to frontend
                    sendEvent({
                      type: "file",
                      file: {
                        name: args.path.split("/").pop(),
                        path: args.path,
                        type: "file",
                        content: args.content,
                        language:
                          args.language || getLanguageFromPath(args.path),
                      },
                    });
                    toolResult = `Created file: ${args.path}`;
                    sendEvent({
                      type: "toolCall",
                      toolCall: {
                        id: toolCall.id,
                        type: toolName,
                        name: toolName,
                        description: `Created ${args.path}`,
                        status: "success",
                        result: toolResult,
                        timestamp: Date.now(),
                      },
                    });
                  } else {
                    toolResult = `Error creating file: ${result.error}`;
                    sendEvent({
                      type: "toolCall",
                      toolCall: {
                        id: toolCall.id,
                        type: toolName,
                        name: toolName,
                        description: `Failed to create ${args.path}`,
                        status: "error",
                        error: result.error,
                        timestamp: Date.now(),
                      },
                    });
                  }
                  break;
                }

                case "runCommand": {
                  const args = runCommandArgsSchema.parse(toolArgs);
                  const result = await runSandboxCommand(
                    sandboxInstance.id,
                    args.command
                  );

                  // Send logs
                  for (const log of result.logs) {
                    sendEvent({
                      type: "log",
                      log: {
                        id: crypto.randomUUID(),
                        level: log.level,
                        message: log.message,
                        timestamp: log.timestamp,
                      },
                    });
                  }

                  if (result.success) {
                    toolResult = result.output || "Command completed";
                    sendEvent({
                      type: "toolCall",
                      toolCall: {
                        id: toolCall.id,
                        type: toolName,
                        name: toolName,
                        description: `Ran: ${args.command}`,
                        status: "success",
                        result: toolResult,
                        timestamp: Date.now(),
                      },
                    });
                  } else {
                    toolResult = `Error: ${result.error}`;
                    sendEvent({
                      type: "toolCall",
                      toolCall: {
                        id: toolCall.id,
                        type: toolName,
                        name: toolName,
                        description: `Failed: ${args.command}`,
                        status: "error",
                        error: result.error,
                        timestamp: Date.now(),
                      },
                    });
                  }
                  break;
                }

                case "installDependency": {
                  const args = installDependencyArgsSchema.parse(toolArgs);
                  const pm = args.packageManager || "npm";
                  const command =
                    pm === "pip"
                      ? `pip install ${args.packages.join(" ")}`
                      : `${pm} install ${args.packages.join(" ")}`;

                  const result = await runSandboxCommand(
                    sandboxInstance.id,
                    command
                  );

                  // Send logs
                  for (const log of result.logs) {
                    sendEvent({
                      type: "log",
                      log: {
                        id: crypto.randomUUID(),
                        level: log.level,
                        message: log.message,
                        timestamp: log.timestamp,
                      },
                    });
                  }

                  if (result.success) {
                    toolResult = `Installed: ${args.packages.join(", ")}`;
                    sendEvent({
                      type: "toolCall",
                      toolCall: {
                        id: toolCall.id,
                        type: toolName,
                        name: toolName,
                        description: `Installed ${args.packages.join(", ")}`,
                        status: "success",
                        result: toolResult,
                        timestamp: Date.now(),
                      },
                    });
                  } else {
                    toolResult = `Error installing: ${result.error}`;
                    sendEvent({
                      type: "toolCall",
                      toolCall: {
                        id: toolCall.id,
                        type: toolName,
                        name: toolName,
                        description: `Failed to install packages`,
                        status: "error",
                        error: result.error,
                        timestamp: Date.now(),
                      },
                    });
                  }
                  break;
                }

                default:
                  toolResult = `Unknown tool: ${toolName}`;
              }
            } catch (error) {
              toolResult = `Error: ${error instanceof Error ? error.message : "Unknown error"}`;
              sendEvent({
                type: "toolCall",
                toolCall: {
                  id: toolCall.id,
                  type: toolName,
                  name: toolName,
                  description: "Tool execution failed",
                  status: "error",
                  error: toolResult,
                  timestamp: Date.now(),
                },
              });
            }

            // Add tool result to messages for next iteration
            messages.push({
              role: "user" as const,
              content: `Tool ${toolName} result: ${toolResult}`,
            });
          }
        } else {
          // No tool calls, we're done
          continueLoop = false;
        }
      }

      // Send completion
      sendEvent({ type: "done" });
      
      if (!res.writableEnded) {
        res.end();
      }

      // Cleanup sandbox after a delay (keep alive for potential follow-ups)
      setTimeout(() => {
        if (sandboxId) {
          closeSandbox(sandboxId).catch(console.error);
        }
      }, 60000); // 1 minute
    } catch (error) {
      console.error("Chat error:", error);
      
      // Cleanup sandbox immediately on error
      if (sandboxId) {
        closeSandbox(sandboxId).catch(console.error);
        sandboxId = null;
      }
      
      if (!res.headersSent) {
        res.status(500).json({
          error: error instanceof Error ? error.message : "Unknown error",
        });
      } else if (!res.writableEnded) {
        res.write(
          `data: ${JSON.stringify({
            type: "error",
            error: error instanceof Error ? error.message : "Unknown error",
          })}\n\n`
        );
        res.end();
      }
    }
  });

  return httpServer;
}

function getToolDescription(
  toolName: string,
  args: Record<string, unknown>
): string {
  switch (toolName) {
    case "createFile":
      return `Creating ${args.path}`;
    case "runCommand":
      return `Running: ${args.command}`;
    case "installDependency":
      return `Installing: ${(args.packages as string[])?.join(", ")}`;
    default:
      return `Executing ${toolName}`;
  }
}

function getLanguageFromPath(path: string): string {
  const ext = path.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "js":
    case "jsx":
      return "javascript";
    case "ts":
    case "tsx":
      return "typescript";
    case "py":
      return "python";
    case "html":
      return "html";
    case "css":
      return "css";
    case "json":
      return "json";
    case "md":
      return "markdown";
    default:
      return "plaintext";
  }
}
