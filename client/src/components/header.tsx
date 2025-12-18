import { Code2, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./theme-toggle";
import { ModelSelector } from "./model-selector";
import type { AIModel } from "@shared/schema";

interface HeaderProps {
  selectedModel: AIModel;
  onModelChange: (model: AIModel) => void;
}

export function Header({ selectedModel, onModelChange }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 flex h-14 items-center justify-between gap-4 border-b bg-background px-4">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
            <Code2 className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-lg font-semibold">Vibe Code</span>
        </div>
        <div className="hidden sm:block">
          <ModelSelector value={selectedModel} onChange={onModelChange} />
        </div>
      </div>
      <div className="flex items-center gap-1">
        <div className="sm:hidden">
          <ModelSelector value={selectedModel} onChange={onModelChange} />
        </div>
        <ThemeToggle />
        <Button
          variant="ghost"
          size="icon"
          data-testid="button-settings"
        >
          <Settings className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}
