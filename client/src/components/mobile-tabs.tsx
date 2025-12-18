import { MessageSquare, Eye, FolderTree, Terminal } from "lucide-react";
import { cn } from "@/lib/utils";

export type MobileTab = "chat" | "preview" | "files" | "console";

const tabs: { id: MobileTab; label: string; icon: typeof MessageSquare }[] = [
  { id: "chat", label: "Chat", icon: MessageSquare },
  { id: "preview", label: "Preview", icon: Eye },
  { id: "files", label: "Files", icon: FolderTree },
  { id: "console", label: "Console", icon: Terminal },
];

interface MobileTabsProps {
  activeTab: MobileTab;
  onTabChange: (tab: MobileTab) => void;
  hasNewLogs?: boolean;
}

export function MobileTabs({ activeTab, onTabChange, hasNewLogs }: MobileTabsProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex h-14 items-center justify-around border-t bg-background lg:hidden">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={cn(
            "flex flex-1 flex-col items-center justify-center gap-1 py-2 transition-colors",
            activeTab === tab.id
              ? "text-primary"
              : "text-muted-foreground"
          )}
          data-testid={`tab-mobile-${tab.id}`}
        >
          <div className="relative">
            <tab.icon className="h-5 w-5" />
            {tab.id === "console" && hasNewLogs && (
              <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-destructive" />
            )}
          </div>
          <span className="text-[10px] font-medium">{tab.label}</span>
        </button>
      ))}
    </nav>
  );
}
