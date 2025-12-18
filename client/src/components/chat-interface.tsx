import { useState, useRef, useEffect } from "react";
import { Send, Loader2, Sparkles, Code, Server, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { ToolCallCard } from "./tool-call-card";
import type { Message } from "@shared/schema";

const examplePrompts = [
  {
    icon: Code,
    title: "React Todo App",
    prompt: "Build a React todo list with add, complete, and delete functionality. Use modern styling with Tailwind.",
  },
  {
    icon: Server,
    title: "Express API",
    prompt: "Create an Express REST API for a book library with CRUD operations and SQLite database.",
  },
  {
    icon: Palette,
    title: "Landing Page",
    prompt: "Generate a modern landing page for a SaaS product with hero section, features, and pricing.",
  },
];

interface ChatInterfaceProps {
  messages: Message[];
  isLoading: boolean;
  onSendMessage: (message: string) => void;
}

export function ChatInterface({
  messages,
  isLoading,
  onSendMessage,
}: ChatInterfaceProps) {
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim());
      setInput("");
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = Math.min(e.target.scrollHeight, 200) + "px";
  };

  const isEmpty = messages.length === 0;

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-10 items-center border-b px-4">
        <h2 className="text-sm font-medium">Chat</h2>
      </div>

      <ScrollArea className="flex-1" ref={scrollRef}>
        <div className="p-4">
          {isEmpty ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <Sparkles className="h-8 w-8 text-primary" />
              </div>
              <h3 className="mb-2 text-lg font-semibold">What would you like to build?</h3>
              <p className="mb-8 text-center text-sm text-muted-foreground max-w-sm">
                Describe your application and I'll generate the code, run it in a secure sandbox, and show you the results.
              </p>
              <div className="grid w-full gap-3">
                {examplePrompts.map((example, i) => (
                  <button
                    key={i}
                    onClick={() => setInput(example.prompt)}
                    className="flex items-start gap-3 rounded-lg border bg-card p-4 text-left transition-colors hover-elevate active-elevate-2"
                    data-testid={`button-example-${i}`}
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted">
                      <example.icon className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{example.title}</p>
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {example.prompt}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex",
                    message.role === "user" ? "justify-end" : "justify-start"
                  )}
                  data-testid={`message-${message.id}`}
                >
                  {message.role === "user" ? (
                    <div className="max-w-[85%] rounded-2xl bg-primary px-4 py-3 text-sm text-primary-foreground">
                      {message.content}
                    </div>
                  ) : (
                    <div className="w-full space-y-3">
                      {message.content && (
                        <div className="prose prose-sm dark:prose-invert max-w-none">
                          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                        </div>
                      )}
                      {message.toolCalls && message.toolCalls.length > 0 && (
                        <div className="space-y-2">
                          {message.toolCalls.map((toolCall) => (
                            <ToolCallCard key={toolCall.id} toolCall={toolCall} />
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
              {isLoading && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Thinking...</span>
                </div>
              )}
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="sticky bottom-0 border-t bg-background p-4">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            placeholder="Describe what you want to build..."
            className="min-h-[44px] max-h-[200px] resize-none"
            disabled={isLoading}
            data-testid="input-chat"
          />
          <Button
            type="submit"
            size="icon"
            disabled={!input.trim() || isLoading}
            data-testid="button-send"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
