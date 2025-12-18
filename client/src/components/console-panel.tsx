import { useRef, useEffect } from "react";
import {
  Terminal,
  Info,
  AlertTriangle,
  XCircle,
  CheckCircle,
  Bug,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { ConsoleLog, LogLevel } from "@shared/schema";

const logIcons: Record<LogLevel, typeof Info> = {
  info: Info,
  warn: AlertTriangle,
  error: XCircle,
  success: CheckCircle,
  debug: Bug,
};

const logColors: Record<LogLevel, string> = {
  info: "text-blue-500",
  warn: "text-amber-500",
  error: "text-red-500",
  success: "text-green-500",
  debug: "text-purple-500",
};

interface ConsolePanelProps {
  logs: ConsoleLog[];
  onClear: () => void;
}

export function ConsolePanel({ logs, onClear }: ConsolePanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const formatTimestamp = (timestamp: number): string => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-10 items-center justify-between border-b px-4">
        <h2 className="text-sm font-medium flex items-center gap-2">
          <Terminal className="h-4 w-4 text-muted-foreground" />
          Console
        </h2>
        {logs.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClear}
            className="h-7 px-2 text-xs text-muted-foreground"
            data-testid="button-clear-console"
          >
            <Trash2 className="h-3 w-3 mr-1" />
            Clear
          </Button>
        )}
      </div>
      <ScrollArea className="flex-1" ref={scrollRef}>
        {logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <Terminal className="h-10 w-10 text-muted-foreground/50 mb-3" />
            <p className="text-sm text-muted-foreground">
              Console output will appear here when code executes.
            </p>
          </div>
        ) : (
          <div className="p-2 space-y-0.5">
            {logs.map((log) => {
              const Icon = logIcons[log.level];
              return (
                <div
                  key={log.id}
                  className={cn(
                    "flex items-start gap-2 rounded px-2 py-1 font-mono text-xs",
                    log.level === "error" && "bg-red-500/5"
                  )}
                  data-testid={`log-${log.id}`}
                >
                  <Icon className={cn("h-3.5 w-3.5 shrink-0 mt-0.5", logColors[log.level])} />
                  <span className="text-muted-foreground shrink-0">
                    [{formatTimestamp(log.timestamp)}]
                  </span>
                  <span className="whitespace-pre-wrap break-all">{log.message}</span>
                </div>
              );
            })}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
