"use client";

import { useState } from "react";
import { FileText, PanelLeft, PanelLeftClose } from "lucide-react";
import { MarkdownViewer } from "@/components/markdown/MarkdownViewer";

type Doc = { id: string; title: string; content: string; projectId: string };
type Project = { id: string; name: string };

export default function PublicProjectClient({ project, documents }: { project: Project, documents: Doc[] }) {
  const [activeDocId, setActiveDocId] = useState<string | null>(documents[0]?.id || null);
  const [isFileExplorerOpen, setIsFileExplorerOpen] = useState(true);

  const activeDoc = documents.find(d => d.id === activeDocId);

  return (
    <div className="flex h-[calc(100vh-65px)] relative max-w-[1600px] mx-auto w-full">
      {/* File Explorer Sidebar */}
      {isFileExplorerOpen && (
        <div className="w-64 bg-stone-50 dark:bg-stone-900 border-r border-stone-200 dark:border-stone-800 flex flex-col flex-shrink-0">
          <div className="p-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between">
            <span className="font-semibold text-sm truncate pr-2">{project.name}</span>
            <button 
              onClick={() => setIsFileExplorerOpen(false)}
              className="text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 p-1 rounded-md"
              title="Hide files"
            >
               <PanelLeftClose size={16} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-2 py-3 custom-scrollbar">
            <div className="px-2 mb-3 text-xs font-semibold text-stone-500 dark:text-stone-400 uppercase tracking-wider">
              Documents
            </div>
            <div className="space-y-0.5">
              {documents.map((doc) => (
                <button
                  key={doc.id}
                  onClick={() => setActiveDocId(doc.id)}
                  className={`w-full flex items-center justify-start gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
                    activeDocId === doc.id 
                      ? "bg-stone-200 dark:bg-stone-800 font-medium text-stone-900 dark:text-stone-100" 
                      : "text-stone-600 dark:text-stone-400 hover:bg-stone-200/50 dark:hover:bg-stone-800/50"
                  }`}
                >
                  <FileText size={14} className={`flex-shrink-0 ${activeDocId === doc.id ? "text-stone-900 dark:text-stone-100" : "text-stone-400"}`} />
                  <span className="truncate">{doc.title}</span>
                </button>
              ))}
              {documents.length === 0 && (
                <p className="text-center text-xs text-stone-500 py-4">This project is empty.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 bg-white dark:bg-stone-950 relative overflow-y-auto">
        {!isFileExplorerOpen && (
           <button 
             onClick={() => setIsFileExplorerOpen(true)}
             className="absolute top-4 left-4 z-10 p-1.5 rounded-md hover:bg-stone-200 dark:bg-stone-900 text-stone-500 bg-white shadow-sm border border-stone-200 dark:border-stone-800 transition-colors"
             title="Show files"
           >
             <PanelLeft size={16} />
           </button>
        )}
        
        {activeDoc ? (
          <div className="max-w-5xl mx-auto p-6 md:p-12 min-h-full">
            <h1 className="text-3xl font-bold mb-8 text-stone-900 dark:text-white border-b border-stone-200 dark:border-stone-800 pb-4">{activeDoc.title}</h1>
            <MarkdownViewer content={activeDoc.content} />
          </div>
        ) : (
          <div className="flex h-full items-center justify-center">
            <p className="text-stone-500 text-sm">Select a document to read</p>
          </div>
        )}
      </div>
    </div>
  );
}
