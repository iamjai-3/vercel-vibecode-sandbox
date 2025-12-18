import { useState } from "react";
import { Code, Eye, ExternalLink, RefreshCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { FileEntry, SandboxSession } from "@shared/schema";

interface CodePreviewProps {
  selectedFile: FileEntry | null;
  openFiles: FileEntry[];
  sandbox: SandboxSession | null;
  onCloseFile: (file: FileEntry) => void;
  onSelectFile: (file: FileEntry) => void;
}

export function CodePreview({
  selectedFile,
  openFiles,
  sandbox,
  onCloseFile,
  onSelectFile,
}: CodePreviewProps) {
  const [viewMode, setViewMode] = useState<"preview" | "code">("preview");
  const hasPreview = sandbox?.previewUrl && sandbox.status === "ready";

  const getLanguage = (filename: string): string => {
    const ext = filename.split(".").pop()?.toLowerCase();
    switch (ext) {
      case "js":
      case "jsx":
        return "javascript";
      case "ts":
      case "tsx":
        return "typescript";
      case "py":
        return "python";
      case "json":
        return "json";
      case "html":
        return "html";
      case "css":
        return "css";
      case "md":
        return "markdown";
      default:
        return "plaintext";
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-10 items-center justify-between gap-2 border-b px-4">
        <Tabs
          value={viewMode}
          onValueChange={(v) => setViewMode(v as "preview" | "code")}
        >
          <TabsList className="h-7">
            <TabsTrigger value="preview" className="gap-1.5 px-2 text-xs" data-testid="tab-preview">
              <Eye className="h-3 w-3" />
              Preview
            </TabsTrigger>
            <TabsTrigger value="code" className="gap-1.5 px-2 text-xs" data-testid="tab-code">
              <Code className="h-3 w-3" />
              Code
            </TabsTrigger>
          </TabsList>
        </Tabs>
        {viewMode === "preview" && hasPreview && (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => {
                const iframe = document.getElementById("preview-iframe") as HTMLIFrameElement;
                if (iframe) iframe.src = iframe.src;
              }}
              data-testid="button-refresh-preview"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => window.open(sandbox?.previewUrl, "_blank")}
              data-testid="button-open-external"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}
      </div>

      {viewMode === "code" && openFiles.length > 0 && (
        <div className="flex h-9 items-center gap-1 overflow-x-auto border-b bg-muted/30 px-2">
          {openFiles.map((file) => (
            <button
              key={file.path}
              onClick={() => onSelectFile(file)}
              className={cn(
                "group flex items-center gap-1.5 rounded-md px-2 py-1 text-xs transition-colors",
                selectedFile?.path === file.path
                  ? "bg-background text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
              data-testid={`tab-file-${file.path.replace(/[/\\]/g, "-")}`}
            >
              <span className="truncate max-w-24">{file.name}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onCloseFile(file);
                }}
                className="rounded p-0.5 opacity-0 group-hover:opacity-100 hover:bg-muted transition-opacity"
                data-testid={`button-close-${file.path.replace(/[/\\]/g, "-")}`}
              >
                <X className="h-3 w-3" />
              </button>
            </button>
          ))}
        </div>
      )}

      <div className="flex-1 overflow-hidden">
        {viewMode === "preview" ? (
          hasPreview ? (
            <iframe
              id="preview-iframe"
              src={sandbox.previewUrl}
              className="h-full w-full border-0"
              title="Application Preview"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              data-testid="iframe-preview"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center p-8 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                <Eye className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="mb-2 text-lg font-medium">No Preview Available</h3>
              <p className="max-w-sm text-sm text-muted-foreground">
                {sandbox?.status === "initializing"
                  ? "Sandbox is initializing..."
                  : sandbox?.status === "running"
                  ? "Application is building..."
                  : "Start a conversation to generate and preview your application."}
              </p>
            </div>
          )
        ) : selectedFile ? (
          <ScrollArea className="h-full">
            <pre className="p-4">
              <code
                className={cn(
                  "text-xs font-mono leading-relaxed",
                  `language-${getLanguage(selectedFile.name)}`
                )}
                data-testid="code-content"
              >
                {selectedFile.content || "// No content available"}
              </code>
            </pre>
          </ScrollArea>
        ) : (
          <div className="flex h-full flex-col items-center justify-center p-8 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <Code className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="mb-2 text-lg font-medium">No File Selected</h3>
            <p className="max-w-sm text-sm text-muted-foreground">
              Select a file from the explorer to view its contents.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
