"use client";

import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Save, FileText, PencilLine, Eye, Loader2, Play, Share2 } from "lucide-react";
import mermaid from "mermaid";

import { MarkdownViewer } from "./markdown/MarkdownViewer";
import { ShareModal } from "./ShareModal";

export interface Doc {
  id: string;
  title: string;
  content: string;
  projectId: string;
}

export default function MarkdownEditor({ document, onSave }: { document: Doc, onSave: (doc: Doc) => Promise<void> }) {
  const [content, setContent] = useState(document.content);
  const [title, setTitle] = useState(document.title);
  const [isSaving, setIsSaving] = useState(false);
  const [mode, setMode] = useState<"edit" | "preview" | "split">("split");
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  // Sync state if document prop changes
  useEffect(() => {
    setContent(document.content || "");
    setTitle(document.title || "Untitled");
  }, [document]);

  const handleSave = async (t: string, c: string) => {
    setIsSaving(true);
    await onSave({ ...document, title: t, content: c });
    setIsSaving(false);
  };

  // Autosave
  useEffect(() => {
    const hasChanges = content !== document.content || title !== document.title;
    if (hasChanges) {
      const handler = setTimeout(() => {
        handleSave(title, content);
      }, 2500);
      return () => clearTimeout(handler);
    }
  }, [content, title, document]);

  // Keyboard shortcut Ctrl+S / Cmd+S
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSave(title, content);
      }
    };
    
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [title, content, document]);

  return (
    <div className="flex flex-col h-full bg-white dark:bg-stone-900">
      <div className="flex items-center justify-between p-3 border-b border-stone-200 dark:border-stone-800">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="text-lg font-semibold bg-transparent border-none focus:outline-none focus:ring-0 px-2"
          placeholder="Document Title"
        />
        <div className="flex items-center gap-2">
          <div className="flex bg-stone-100 dark:bg-stone-800 p-1 rounded-lg">
            <button
              onClick={() => setMode("edit")}
              className={`p-1.5 rounded-md text-sm ${mode === "edit" ? "bg-white dark:bg-stone-700 shadow-sm" : "text-stone-500 hover:text-stone-900"}`}
            >
              <PencilLine size={16} />
            </button>
            <button
              onClick={() => setMode("split")}
              className={`p-1.5 rounded-md text-sm ${mode === "split" ? "bg-white dark:bg-stone-700 shadow-sm" : "text-stone-500 hover:text-stone-900"}`}
            >
              <FileText size={16} />
            </button>
            <button
              onClick={() => setMode("preview")}
              className={`p-1.5 rounded-md text-sm ${mode === "preview" ? "bg-white dark:bg-stone-700 shadow-sm" : "text-stone-500 hover:text-stone-900"}`}
              title="Preview"
            >
              <Eye size={16} />
            </button>
          </div>
          <button
            onClick={() => setIsShareModalOpen(true)}
            className="p-1.5 rounded-md text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 bg-stone-100 dark:bg-stone-800 transition-colors"
            title="Share Document"
          >
            <Share2 size={16} />
          </button>
          <button
            onClick={() => handleSave(title, content)}
            disabled={isSaving}
            className="flex items-center gap-1 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-stone-800 dark:hover:bg-stone-200 disabled:opacity-50 transition-colors"
          >
            {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            <span>Save</span>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex">
        {(mode === "edit" || mode === "split") && (
          <div className="flex-1 h-full border-r border-stone-200 dark:border-stone-800 flex flex-col">
            <textarea
              className="flex-1 w-full p-6 bg-transparent resize-none focus:outline-none font-mono text-sm leading-relaxed"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write Markdown here..."
            />
          </div>
        )}

        {(mode === "preview" || mode === "split") && (
          <div className="flex-1 h-full overflow-y-auto p-4 bg-stone-50/50 dark:bg-stone-950/50">
            <MarkdownViewer content={content} />
          </div>
        )}
      </div>

      <ShareModal 
        isOpen={isShareModalOpen} 
        onClose={() => setIsShareModalOpen(false)} 
        entityType="DOCUMENT" 
        entityId={document.id} 
        entityName={title || document.title} 
      />
    </div>
  );
}
