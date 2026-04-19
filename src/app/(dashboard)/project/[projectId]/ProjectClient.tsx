"use client";

import { useState, useEffect } from "react";
import { Plus, FileText, Settings, Trash2, Edit2, PanelLeftClose, PanelLeft, Share2 } from "lucide-react";
import MarkdownEditor from "@/components/MarkdownEditor";
import { ShareModal } from "@/components/ShareModal";

type Doc = { id: string; title: string; content: string; projectId: string };
type Project = { id: string; name: string };

export default function ProjectClient({ 
  initialProject, 
  initialDocuments, 
  initialActiveDocId 
}: { 
  initialProject: Project, 
  initialDocuments: Doc[],
  initialActiveDocId?: string | null
}) {
  const [documents, setDocuments] = useState<Doc[]>(initialDocuments);
  const [activeDocId, setActiveDocId] = useState<string | null>(initialActiveDocId || initialDocuments[0]?.id || null);

  const updateActiveDoc = (id: string | null) => {
    setActiveDocId(id);
    if (id) {
       window.history.pushState(null, '', `/project/${initialProject.id}/${id}`);
    } else {
       window.history.pushState(null, '', `/project/${initialProject.id}`);
    }
  };

  // Keep navigation consistent when hitting browser Back/Forward 
  useEffect(() => {
    const handlePopState = () => {
       const parts = window.location.pathname.split("/");
       const docId = parts[3]; // /project/123/456 -> ["", "project", "123", "456"]
       if (docId) setActiveDocId(docId);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("");

  const [renamingDocId, setRenamingDocId] = useState<string | null>(null);
  const [renameTitle, setRenameTitle] = useState("");

  const [isFileExplorerOpen, setIsFileExplorerOpen] = useState(true);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const activeDoc = documents.find(d => d.id === activeDocId);

  const handleCreateDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      const res = await fetch(`/api/projects/${initialProject.id}/documents`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle, content: "# " + newTitle }),
      });
      if (res.ok) {
        const newDoc = await res.json();
        setDocuments([newDoc, ...documents]);
        updateActiveDoc(newDoc.id);
        setNewTitle("");
        setIsCreating(false);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveDocument = async (doc: Doc) => {
    try {
      const res = await fetch(`/api/documents/${doc.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: doc.title, content: doc.content }),
      });
      if (res.ok) {
        setDocuments(documents.map(d => d.id === doc.id ? doc : d));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteDocument = async (docId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this document?")) return;

    try {
      const res = await fetch(`/api/documents/${docId}`, { method: "DELETE" });
      if (res.ok) {
        const updatedDocs = documents.filter(d => d.id !== docId);
        setDocuments(updatedDocs);
        if (activeDocId === docId) updateActiveDoc(updatedDocs[0]?.id || null);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const startRename = (doc: Doc, e: React.MouseEvent) => {
    e.stopPropagation();
    setRenamingDocId(doc.id);
    setRenameTitle(doc.title);
  };

  const handleRenameSubmit = async (doc: Doc, e?: React.FormEvent) => {
    e?.preventDefault();
    if (!renameTitle.trim() || renameTitle === doc.title) {
      setRenamingDocId(null);
      return;
    }

    try {
      const res = await fetch(`/api/documents/${doc.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: renameTitle, content: doc.content }),
      });
      if (res.ok) {
        setDocuments(documents.map(d => d.id === doc.id ? { ...doc, title: renameTitle } : d));
        if (activeDoc && activeDoc.id === doc.id) {
          activeDoc.title = renameTitle;
        }
        setRenamingDocId(null);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files);
      const mdFiles = files.filter(f => f.name.endsWith('.md') || f.name.endsWith('.markdown'));
      
      if (mdFiles.length !== files.length) {
        alert("Only .md files are allowed.");
        return;
      }

      if (mdFiles.length === 0) return;

      const newUploadedDocs = [];

      for (const file of mdFiles) {
        let finalTitle = file.name;
        const content = await file.text();

        // Check if name is already present and format _copy suffix
        const existingDoc = documents.find(d => d.title === finalTitle) || newUploadedDocs.find(d => d.title === finalTitle);

        if (existingDoc) {
             let count = 1;
             const extMatch = finalTitle.match(/(\.md|\.markdown)$/i);
             const ext = extMatch ? extMatch[0] : "";
             const baseName = ext ? finalTitle.substring(0, finalTitle.length - ext.length) : finalTitle;
             
             let newTitle = `${baseName}_copy${ext}`;
             while (documents.some(d => d.title === newTitle) || newUploadedDocs.some(d => d.title === newTitle)) {
               newTitle = `${baseName}_copy_${count}${ext}`;
               count++;
             }
             finalTitle = newTitle;
        }

        try {
             const res = await fetch(`/api/projects/${initialProject.id}/documents`, {
               method: "POST",
               headers: { "Content-Type": "application/json" },
               body: JSON.stringify({ title: finalTitle, content }),
             });
             if (res.ok) {
               const newDoc = await res.json();
               newUploadedDocs.push(newDoc);
             }
        } catch (err) {
          console.error("Failed to upload file", err);
        }
      }

      if (newUploadedDocs.length > 0) {
        setDocuments(prev => [...newUploadedDocs, ...prev]);
        updateActiveDoc(newUploadedDocs[0].id);
      }
    }
  };

  return (
    <div 
      className="flex h-full relative"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Drag & Drop Visual Overlay */}
      {isDragging && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-stone-100/80 dark:bg-stone-900/80 backdrop-blur-sm border-2 border-dashed border-primary m-2 rounded-xl transition-all">
          <div className="text-center pointer-events-none p-8 bg-white dark:bg-stone-950 rounded-2xl shadow-xl border border-stone-200 dark:border-stone-800">
            <FileText className="mx-auto h-12 w-12 text-primary mb-4" />
            <h3 className="text-xl font-bold tracking-tight text-stone-900 dark:text-stone-50">Drop markdown files here</h3>
            <p className="text-sm text-stone-500 dark:text-stone-400 mt-2">Files will be instantly imported into {initialProject.name}</p>
          </div>
        </div>
      )}

      {/* File Explorer Sidebar */}
      {isFileExplorerOpen && (
        <div className="w-56 bg-stone-50 dark:bg-stone-900 border-r border-stone-200 dark:border-stone-800 flex flex-col flex-shrink-0">
          <div className="p-3 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between">
            <span className="font-semibold text-sm truncate pr-2">{initialProject.name}</span>
            <div className="flex gap-1 flex-shrink-0">
              <button 
                onClick={() => setIsShareModalOpen(true)}
                className="text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
                title="Share Project"
              >
                 <Share2 size={16} />
              </button>
              <button
                onClick={() => setIsFileExplorerOpen(false)}
                className="text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
                title="Hide files"
              >
                <PanelLeftClose size={16} />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-2 py-3">
            <div className="flex items-center justify-between px-2 mb-2 text-xs font-semibold text-stone-500 dark:text-stone-400">
              <span>FILES</span>
              <button onClick={() => setIsCreating(true)} className="hover:text-stone-900"><Plus size={14} /></button>
            </div>

            {isCreating && (
              <form onSubmit={handleCreateDocument} className="mb-2 px-1">
                <input
                  autoFocus
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  onBlur={() => { if (!newTitle) setIsCreating(false); }}
                  placeholder="Filename..."
                  className="w-full text-sm px-2 py-1 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded outline-none"
                />
              </form>
            )}

            <div className="space-y-0.5">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => {
                    if (renamingDocId !== doc.id) updateActiveDoc(doc.id);
                  }}
                  className={`group cursor-pointer w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-sm transition-colors ${activeDocId === doc.id
                    ? "bg-stone-200 dark:bg-stone-800 font-medium text-stone-900 dark:text-stone-100"
                    : "text-stone-600 dark:text-stone-400 hover:bg-stone-200/50 dark:hover:bg-stone-800/50"
                    }`}
                >
                  <div className="flex items-center gap-2 overflow-hidden w-full">
                    <FileText size={14} className={`flex-shrink-0 ${activeDocId === doc.id ? "text-stone-900 dark:text-stone-100" : "text-stone-400"}`} />

                    {renamingDocId === doc.id ? (
                      <form onSubmit={(e) => handleRenameSubmit(doc, e)} className="flex-1 w-full" onClick={(e) => e.stopPropagation()}>
                        <input
                          autoFocus
                          className="w-full text-sm px-1 py-0.5 bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-600 rounded outline-none"
                          value={renameTitle}
                          onChange={(e) => setRenameTitle(e.target.value)}
                          onBlur={() => handleRenameSubmit(doc)}
                        />
                      </form>
                    ) : (
                      <span className="truncate">{doc.title}</span>
                    )}
                  </div>

                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={(e) => startRename(doc, e)} className="p-1 hover:text-stone-900 dark:hover:text-white rounded">
                      <Edit2 size={12} />
                    </button>
                    <button onClick={(e) => handleDeleteDocument(doc.id, e)} className="p-1 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
              {documents.length === 0 && !isCreating && (
                <p className="text-center text-xs text-stone-500 py-4">No files</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Editor Main Content */}
      <div className="flex-1 bg-white dark:bg-stone-950 relative overflow-hidden flex flex-col">
        {!isFileExplorerOpen && (
          <button
            onClick={() => setIsFileExplorerOpen(true)}
            className="absolute top-3 left-4 z-10 p-1.5 rounded-md hover:bg-stone-200 dark:hover:bg-stone-800 text-stone-500 bg-white dark:bg-stone-900 shadow-sm border border-stone-200 dark:border-stone-800 transition-colors"
            title="Show files"
          >
            <PanelLeft size={16} />
          </button>
        )}
        {activeDoc ? (
          <MarkdownEditor key={activeDoc.id} document={activeDoc} onSave={handleSaveDocument} />
        ) : (
          <div className="flex h-full items-center justify-center">
            <p className="text-stone-500 text-sm">Select or create a file to start editing</p>
          </div>
        )}
      </div>

      <ShareModal 
        isOpen={isShareModalOpen} 
        onClose={() => setIsShareModalOpen(false)} 
        entityType="PROJECT" 
        entityId={initialProject.id} 
        entityName={initialProject.name} 
      />
    </div>
  );
}
