import { Check, ChevronDown, Cpu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { AIModel } from "@shared/schema";

const models: { value: AIModel; label: string; description: string }[] = [
  { value: "gpt-5", label: "GPT-5", description: "Most capable model" },
  { value: "gpt-5-mini", label: "GPT-5 Mini", description: "Fast and efficient" },
  { value: "gpt-4o", label: "GPT-4o", description: "Multimodal capabilities" },
  { value: "gpt-4o-mini", label: "GPT-4o Mini", description: "Cost-effective" },
];

interface ModelSelectorProps {
  value: AIModel;
  onChange: (model: AIModel) => void;
}

export function ModelSelector({ value, onChange }: ModelSelectorProps) {
  const selectedModel = models.find((m) => m.value === value);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="gap-2 px-3"
          data-testid="button-model-selector"
        >
          <Cpu className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">{selectedModel?.label}</span>
          <ChevronDown className="h-3 w-3 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        {models.map((model) => (
          <DropdownMenuItem
            key={model.value}
            onClick={() => onChange(model.value)}
            className="flex items-center justify-between gap-2 cursor-pointer"
            data-testid={`menu-item-model-${model.value}`}
          >
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-medium">{model.label}</span>
              <span className="text-xs text-muted-foreground">
                {model.description}
              </span>
            </div>
            {value === model.value && (
              <Check className="h-4 w-4 text-primary" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
