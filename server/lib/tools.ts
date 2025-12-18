import { z } from "zod";

// Tool definitions for the LLM
export const tools = [
  {
    type: "function" as const,
    function: {
      name: "createFile",
      description: "Create a new file with the specified content",
      parameters: {
        type: "object",
        properties: {
          path: {
            type: "string",
            description: "The file path (e.g., 'src/App.tsx' or 'index.html')",
          },
          content: {
            type: "string",
            description: "The content of the file",
          },
          language: {
            type: "string",
            description: "The programming language of the file",
          },
        },
        required: ["path", "content"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "runCommand",
      description: "Run a shell command in the sandbox environment",
      parameters: {
        type: "object",
        properties: {
          command: {
            type: "string",
            description: "The shell command to execute",
          },
          wait: {
            type: "boolean",
            description: "Whether to wait for the command to complete (false for background processes like dev servers)",
          },
        },
        required: ["command"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "installDependency",
      description: "Install npm packages or other dependencies",
      parameters: {
        type: "object",
        properties: {
          packages: {
            type: "array",
            items: { type: "string" },
            description: "List of package names to install",
          },
          packageManager: {
            type: "string",
            enum: ["npm", "yarn", "pip"],
            description: "The package manager to use",
          },
        },
        required: ["packages"],
      },
    },
  },
];

// Tool argument schemas for validation
export const createFileArgsSchema = z.object({
  path: z.string(),
  content: z.string(),
  language: z.string().optional(),
});

export const runCommandArgsSchema = z.object({
  command: z.string(),
  wait: z.boolean().optional().default(true),
});

export const installDependencyArgsSchema = z.object({
  packages: z.array(z.string()),
  packageManager: z.enum(["npm", "yarn", "pip"]).optional().default("npm"),
});

export type CreateFileArgs = z.infer<typeof createFileArgsSchema>;
export type RunCommandArgs = z.infer<typeof runCommandArgsSchema>;
export type InstallDependencyArgs = z.infer<typeof installDependencyArgsSchema>;
