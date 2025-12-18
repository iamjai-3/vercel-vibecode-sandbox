import { useState, useCallback } from "react";
import { Header } from "@/components/header";
import { ChatInterface } from "@/components/chat-interface";
import { FileExplorer } from "@/components/file-explorer";
import { CodePreview } from "@/components/code-preview";
import { ConsolePanel } from "@/components/console-panel";
import { MobileTabs, type MobileTab } from "@/components/mobile-tabs";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { cn } from "@/lib/utils";
import type {
  AIModel,
  Message,
  FileEntry,
  ConsoleLog,
  SandboxSession,
} from "@shared/schema";

export default function Home() {
  const [selectedModel, setSelectedModel] = useState<AIModel>("gpt-5");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [selectedFile, setSelectedFile] = useState<FileEntry | null>(null);
  const [openFiles, setOpenFiles] = useState<FileEntry[]>([]);
  const [logs, setLogs] = useState<ConsoleLog[]>([]);
  const [sandbox, setSandbox] = useState<SandboxSession | null>(null);
  const [mobileTab, setMobileTab] = useState<MobileTab>("chat");
  const [hasNewLogs, setHasNewLogs] = useState(false);

  const handleSendMessage = useCallback(
    async (content: string) => {
      const userMessage: Message = {
        id: crypto.randomUUID(),
        role: "user",
        content,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setIsLoading(true);

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: content,
            model: selectedModel,
            conversationHistory: messages,
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to send message");
        }

        const reader = response.body?.getReader();
        if (!reader) throw new Error("No reader available");

        const decoder = new TextDecoder();
        let assistantMessage: Message = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: "",
          toolCalls: [],
          timestamp: Date.now(),
        };

        setMessages((prev) => [...prev, assistantMessage]);

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split("\n").filter((line) => line.trim());

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              try {
                const data = JSON.parse(line.slice(6));

                if (data.type === "text") {
                  assistantMessage = {
                    ...assistantMessage,
                    content: assistantMessage.content + (data.content || ""),
                  };
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === assistantMessage.id ? assistantMessage : m
                    )
                  );
                } else if (data.type === "toolCall") {
                  assistantMessage = {
                    ...assistantMessage,
                    toolCalls: [
                      ...(assistantMessage.toolCalls || []),
                      data.toolCall,
                    ],
                  };
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === assistantMessage.id ? assistantMessage : m
                    )
                  );
                } else if (data.type === "file") {
                  setFiles((prev) => {
                    const existing = prev.find((f) => f.path === data.file.path);
                    if (existing) {
                      return prev.map((f) =>
                        f.path === data.file.path ? data.file : f
                      );
                    }
                    return [...prev, data.file];
                  });
                } else if (data.type === "log") {
                  setLogs((prev) => [...prev, data.log]);
                  setHasNewLogs(true);
                } else if (data.type === "sandbox") {
                  setSandbox(data.sandbox);
                }
              } catch (e) {
                console.error("Error parsing SSE data:", e);
              }
            }
          }
        }
      } catch (error) {
        console.error("Chat error:", error);
        const errorLog: ConsoleLog = {
          id: crypto.randomUUID(),
          level: "error",
          message: error instanceof Error ? error.message : "Unknown error occurred",
          timestamp: Date.now(),
        };
        setLogs((prev) => [...prev, errorLog]);
      } finally {
        setIsLoading(false);
      }
    },
    [selectedModel, messages]
  );

  const handleSelectFile = useCallback((file: FileEntry) => {
    if (file.type === "file") {
      setSelectedFile(file);
      setOpenFiles((prev) => {
        if (prev.find((f) => f.path === file.path)) return prev;
        return [...prev, file];
      });
    }
  }, []);

  const handleCloseFile = useCallback(
    (file: FileEntry) => {
      setOpenFiles((prev) => prev.filter((f) => f.path !== file.path));
      if (selectedFile?.path === file.path) {
        const remaining = openFiles.filter((f) => f.path !== file.path);
        setSelectedFile(remaining.length > 0 ? remaining[0] : null);
      }
    },
    [selectedFile, openFiles]
  );

  const handleClearLogs = useCallback(() => {
    setLogs([]);
    setHasNewLogs(false);
  }, []);

  const handleMobileTabChange = useCallback((tab: MobileTab) => {
    setMobileTab(tab);
    if (tab === "console") {
      setHasNewLogs(false);
    }
  }, []);

  return (
    <div className="flex h-screen flex-col bg-background">
      <Header selectedModel={selectedModel} onModelChange={setSelectedModel} />

      {/* Desktop Layout */}
      <div className="hidden lg:flex flex-1 overflow-hidden">
        <ResizablePanelGroup direction="horizontal">
          <ResizablePanel defaultSize={30} minSize={20} maxSize={50}>
            <ChatInterface
              messages={messages}
              isLoading={isLoading}
              onSendMessage={handleSendMessage}
            />
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={50} minSize={30}>
            <CodePreview
              selectedFile={selectedFile}
              openFiles={openFiles}
              sandbox={sandbox}
              onCloseFile={handleCloseFile}
              onSelectFile={handleSelectFile}
            />
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={20} minSize={15} maxSize={35}>
            <ResizablePanelGroup direction="vertical">
              <ResizablePanel defaultSize={50} minSize={20}>
                <FileExplorer
                  files={files}
                  selectedFile={selectedFile}
                  onSelectFile={handleSelectFile}
                />
              </ResizablePanel>
              <ResizableHandle withHandle />
              <ResizablePanel defaultSize={50} minSize={20}>
                <ConsolePanel logs={logs} onClear={handleClearLogs} />
              </ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>

      {/* Mobile/Tablet Layout */}
      <div className="flex flex-1 flex-col overflow-hidden lg:hidden pb-14">
        <div
          className={cn(
            "flex-1 overflow-hidden",
            mobileTab !== "chat" && "hidden"
          )}
        >
          <ChatInterface
            messages={messages}
            isLoading={isLoading}
            onSendMessage={handleSendMessage}
          />
        </div>
        <div
          className={cn(
            "flex-1 overflow-hidden",
            mobileTab !== "preview" && "hidden"
          )}
        >
          <CodePreview
            selectedFile={selectedFile}
            openFiles={openFiles}
            sandbox={sandbox}
            onCloseFile={handleCloseFile}
            onSelectFile={handleSelectFile}
          />
        </div>
        <div
          className={cn(
            "flex-1 overflow-hidden",
            mobileTab !== "files" && "hidden"
          )}
        >
          <FileExplorer
            files={files}
            selectedFile={selectedFile}
            onSelectFile={handleSelectFile}
          />
        </div>
        <div
          className={cn(
            "flex-1 overflow-hidden",
            mobileTab !== "console" && "hidden"
          )}
        >
          <ConsolePanel logs={logs} onClear={handleClearLogs} />
        </div>
      </div>

      <MobileTabs
        activeTab={mobileTab}
        onTabChange={handleMobileTabChange}
        hasNewLogs={hasNewLogs}
      />
    </div>
  );
}
