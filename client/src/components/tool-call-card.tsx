import {
  FileCode,
  Terminal,
  Package,
  FileText,
  Trash2,
  Loader2,
  CheckCircle,
  XCircle,
  Clock,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { ToolCall, ToolCallType, ToolCallStatus } from "@shared/schema";

const toolIcons: Record<ToolCallType, typeof FileCode> = {
  createFile: FileCode,
  runCommand: Terminal,
  installDependency: Package,
  readFile: FileText,
  deleteFile: Trash2,
};

const statusIcons: Record<ToolCallStatus, typeof Loader2> = {
  pending: Clock,
  running: Loader2,
  success: CheckCircle,
  error: XCircle,
};

const statusColors: Record<ToolCallStatus, string> = {
  pending: "text-muted-foreground",
  running: "text-primary animate-spin",
  success: "text-green-500",
  error: "text-destructive",
};

interface ToolCallCardProps {
  toolCall: ToolCall;
}

export function ToolCallCard({ toolCall }: ToolCallCardProps) {
  const [expanded, setExpanded] = useState(false);
  const ToolIcon = toolIcons[toolCall.type] || Terminal;
  const StatusIcon = statusIcons[toolCall.status];
  const hasDetails = toolCall.result || toolCall.error;

  return (
    <div
      className={cn(
        "rounded-lg border bg-card p-3 transition-colors",
        hasDetails && "cursor-pointer hover-elevate"
      )}
      onClick={() => hasDetails && setExpanded(!expanded)}
      data-testid={`tool-call-${toolCall.id}`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted">
            <ToolIcon className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium truncate">{toolCall.name}</p>
            <p className="text-xs text-muted-foreground truncate">
              {toolCall.description}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <StatusIcon className={cn("h-4 w-4", statusColors[toolCall.status])} />
          {hasDetails && (
            expanded ? (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            )
          )}
        </div>
      </div>
      {expanded && hasDetails && (
        <div className="mt-3 rounded-md bg-muted p-3">
          <pre className="text-xs font-mono whitespace-pre-wrap break-all text-muted-foreground">
            {toolCall.error || toolCall.result}
          </pre>
        </div>
      )}
    </div>
  );
}
