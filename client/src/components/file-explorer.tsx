import { useState } from "react";
import {
  ChevronRight,
  ChevronDown,
  File,
  Folder,
  FolderOpen,
  FileCode,
  FileJson,
  FileType,
  FileImage,
  Braces,
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { FileEntry } from "@shared/schema";

const getFileIcon = (name: string) => {
  const ext = name.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "js":
    case "jsx":
    case "ts":
    case "tsx":
      return FileCode;
    case "json":
      return FileJson;
    case "css":
    case "scss":
    case "sass":
      return Braces;
    case "html":
      return FileType;
    case "png":
    case "jpg":
    case "jpeg":
    case "gif":
    case "svg":
      return FileImage;
    default:
      return File;
  }
};

interface FileNodeProps {
  entry: FileEntry;
  depth: number;
  selectedPath: string | null;
  onSelect: (entry: FileEntry) => void;
  expandedFolders: Set<string>;
  onToggleFolder: (path: string) => void;
}

function FileNode({
  entry,
  depth,
  selectedPath,
  onSelect,
  expandedFolders,
  onToggleFolder,
}: FileNodeProps) {
  const isFolder = entry.type === "folder";
  const isExpanded = expandedFolders.has(entry.path);
  const isSelected = selectedPath === entry.path;
  const Icon = isFolder
    ? isExpanded
      ? FolderOpen
      : Folder
    : getFileIcon(entry.name);

  return (
    <div>
      <button
        onClick={() => {
          if (isFolder) {
            onToggleFolder(entry.path);
          } else {
            onSelect(entry);
          }
        }}
        className={cn(
          "flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-sm transition-colors hover-elevate",
          isSelected && "bg-accent text-accent-foreground"
        )}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
        data-testid={`file-${entry.path.replace(/[/\\]/g, "-")}`}
      >
        {isFolder ? (
          isExpanded ? (
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          )
        ) : (
          <span className="w-3.5" />
        )}
        <Icon
          className={cn(
            "h-4 w-4 shrink-0",
            isFolder ? "text-amber-500" : "text-muted-foreground"
          )}
        />
        <span className="truncate">{entry.name}</span>
      </button>
      {isFolder && isExpanded && entry.children && (
        <div>
          {entry.children.map((child) => (
            <FileNode
              key={child.path}
              entry={child}
              depth={depth + 1}
              selectedPath={selectedPath}
              onSelect={onSelect}
              expandedFolders={expandedFolders}
              onToggleFolder={onToggleFolder}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface FileExplorerProps {
  files: FileEntry[];
  selectedFile: FileEntry | null;
  onSelectFile: (file: FileEntry) => void;
}

export function FileExplorer({
  files,
  selectedFile,
  onSelectFile,
}: FileExplorerProps) {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(
    new Set(["/"])
  );

  const toggleFolder = (path: string) => {
    setExpandedFolders((prev) => {
      const next = new Set(prev);
      if (next.has(path)) {
        next.delete(path);
      } else {
        next.add(path);
      }
      return next;
    });
  };

  const isEmpty = files.length === 0;

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-10 items-center border-b px-4">
        <h2 className="text-sm font-medium">Files</h2>
      </div>
      <ScrollArea className="flex-1">
        {isEmpty ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <Folder className="h-10 w-10 text-muted-foreground/50 mb-3" />
            <p className="text-sm text-muted-foreground">
              No files yet. Start by describing what you want to build.
            </p>
          </div>
        ) : (
          <div className="p-2">
            {files.map((entry) => (
              <FileNode
                key={entry.path}
                entry={entry}
                depth={0}
                selectedPath={selectedFile?.path || null}
                onSelect={onSelectFile}
                expandedFolders={expandedFolders}
                onToggleFolder={toggleFolder}
              />
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
