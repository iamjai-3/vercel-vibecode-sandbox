import { Sandbox } from "@e2b/code-interpreter";

export interface SandboxInstance {
  sandbox: Sandbox;
  id: string;
  status: "initializing" | "ready" | "running" | "stopped" | "error";
  previewUrl?: string;
  createdAt: number;
}

// Store active sandboxes
const activeSandboxes = new Map<string, SandboxInstance>();

export async function createSandbox(): Promise<SandboxInstance> {
  const id = crypto.randomUUID();
  
  try {
    // Check if E2B_API_KEY is available
    if (!process.env.E2B_API_KEY) {
      console.warn("E2B_API_KEY not set - sandbox will run in mock mode");
      // Return a mock sandbox for development
      const mockInstance: SandboxInstance = {
        sandbox: null as unknown as Sandbox,
        id,
        status: "ready",
        createdAt: Date.now(),
      };
      activeSandboxes.set(id, mockInstance);
      return mockInstance;
    }

    const sandbox = await Sandbox.create({
      apiKey: process.env.E2B_API_KEY,
    });

    const instance: SandboxInstance = {
      sandbox,
      id,
      status: "ready",
      createdAt: Date.now(),
    };

    activeSandboxes.set(id, instance);
    return instance;
  } catch (error) {
    console.error("Failed to create sandbox:", error);
    const instance: SandboxInstance = {
      sandbox: null as unknown as Sandbox,
      id,
      status: "error",
      createdAt: Date.now(),
    };
    activeSandboxes.set(id, instance);
    return instance;
  }
}

export function getSandbox(id: string): SandboxInstance | undefined {
  return activeSandboxes.get(id);
}

export async function executeSandboxCode(
  sandboxId: string,
  code: string,
  language: string = "python"
): Promise<{
  success: boolean;
  output?: string;
  error?: string;
  logs: Array<{ level: string; message: string; timestamp: number }>;
}> {
  const instance = activeSandboxes.get(sandboxId);
  const logs: Array<{ level: string; message: string; timestamp: number }> = [];

  if (!instance) {
    return {
      success: false,
      error: "Sandbox not found",
      logs,
    };
  }

  // Mock mode when E2B_API_KEY is not set
  if (!process.env.E2B_API_KEY || !instance.sandbox) {
    logs.push({
      level: "info",
      message: `[Mock] Executing ${language} code...`,
      timestamp: Date.now(),
    });
    logs.push({
      level: "success",
      message: "[Mock] Code execution simulated successfully",
      timestamp: Date.now(),
    });
    return {
      success: true,
      output: `[Mock Mode] Code would execute here:\n${code.slice(0, 200)}...`,
      logs,
    };
  }

  try {
    instance.status = "running";
    
    const execution = await instance.sandbox.runCode(code);

    if (execution.logs.stdout.length > 0) {
      execution.logs.stdout.forEach((line) => {
        logs.push({
          level: "info",
          message: line,
          timestamp: Date.now(),
        });
      });
    }

    if (execution.logs.stderr.length > 0) {
      execution.logs.stderr.forEach((line) => {
        logs.push({
          level: "error",
          message: line,
          timestamp: Date.now(),
        });
      });
    }

    instance.status = "ready";

    if (execution.error) {
      return {
        success: false,
        error: execution.error.message,
        logs,
      };
    }

    return {
      success: true,
      output: execution.text || "Execution completed",
      logs,
    };
  } catch (error) {
    instance.status = "error";
    logs.push({
      level: "error",
      message: error instanceof Error ? error.message : "Unknown error",
      timestamp: Date.now(),
    });
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
      logs,
    };
  }
}

export async function runSandboxCommand(
  sandboxId: string,
  command: string
): Promise<{
  success: boolean;
  output?: string;
  error?: string;
  logs: Array<{ level: string; message: string; timestamp: number }>;
}> {
  const instance = activeSandboxes.get(sandboxId);
  const logs: Array<{ level: string; message: string; timestamp: number }> = [];

  if (!instance) {
    return {
      success: false,
      error: "Sandbox not found",
      logs,
    };
  }

  // Mock mode
  if (!process.env.E2B_API_KEY || !instance.sandbox) {
    logs.push({
      level: "info",
      message: `[Mock] Running command: ${command}`,
      timestamp: Date.now(),
    });
    logs.push({
      level: "success",
      message: "[Mock] Command simulated successfully",
      timestamp: Date.now(),
    });
    return {
      success: true,
      output: `[Mock Mode] Would run: ${command}`,
      logs,
    };
  }

  try {
    instance.status = "running";
    
    const result = await instance.sandbox.commands.run(command);

    if (result.stdout) {
      logs.push({
        level: "info",
        message: result.stdout,
        timestamp: Date.now(),
      });
    }

    if (result.stderr) {
      logs.push({
        level: "warn",
        message: result.stderr,
        timestamp: Date.now(),
      });
    }

    instance.status = "ready";

    return {
      success: result.exitCode === 0,
      output: result.stdout || "Command completed",
      error: result.exitCode !== 0 ? result.stderr : undefined,
      logs,
    };
  } catch (error) {
    instance.status = "error";
    logs.push({
      level: "error",
      message: error instanceof Error ? error.message : "Unknown error",
      timestamp: Date.now(),
    });
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
      logs,
    };
  }
}

export async function writeFileToSandbox(
  sandboxId: string,
  path: string,
  content: string
): Promise<{
  success: boolean;
  error?: string;
}> {
  const instance = activeSandboxes.get(sandboxId);

  if (!instance) {
    return {
      success: false,
      error: "Sandbox not found",
    };
  }

  // Mock mode
  if (!process.env.E2B_API_KEY || !instance.sandbox) {
    console.log(`[Mock] Would write file: ${path}`);
    return { success: true };
  }

  try {
    await instance.sandbox.files.write(path, content);
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to write file",
    };
  }
}

export async function closeSandbox(sandboxId: string): Promise<void> {
  const instance = activeSandboxes.get(sandboxId);
  if (instance?.sandbox && process.env.E2B_API_KEY) {
    try {
      await instance.sandbox.kill();
    } catch (error) {
      console.error("Error closing sandbox:", error);
    }
  }
  activeSandboxes.delete(sandboxId);
}
