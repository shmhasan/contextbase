"use client";

import { useState, useEffect } from "react";
import { X, Globe, Link as LinkIcon, Check, Loader2 } from "lucide-react";

export interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  entityType: "PROJECT" | "DOCUMENT";
  entityId: string;
  entityName: string;
}

export function ShareModal({ isOpen, onClose, entityType, entityId, entityName }: ShareModalProps) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [shareId, setShareId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchShareStatus();
      setCopied(false);
    }
  }, [isOpen, entityType, entityId]);

  const fetchShareStatus = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/shares/${entityType.toLowerCase()}/${entityId}`);
      if (res.ok) {
        const data = await res.json();
        setIsActive(data.isActive);
        if (data.id) setShareId(data.id);
      } else {
        setError("Could not load share status.");
      }
    } catch (e) {
      console.error(e);
      setError("Network error fetching status.");
    } finally {
      setLoading(false);
    }
  };

  const toggleShare = async () => {
    setSaving(true);
    setError(null);
    const newStatus = !isActive;
    try {
      const res = await fetch(`/api/shares`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entityType, entityId, isActive: newStatus })
      });
      if (res.ok) {
        const data = await res.json();
        setIsActive(newStatus);
        if (data?.id) setShareId(data.id);
      } else {
        const txt = await res.text();
        setError(txt || "Failed to update sharing settings.");
      }
    } catch (e) {
      console.error(e);
      setError("Network error updating share status.");
    } finally {
      setSaving(false);
    }
  };

  const copyToClipboard = () => {
    if (!shareId) return;
    const prefix = entityType === "PROJECT" ? "p" : "d";
    const url = `${window.location.origin}/public/${prefix}/${shareId}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-stone-900 w-full max-w-md rounded-xl shadow-xl overflow-hidden border border-stone-200 dark:border-stone-800">
        <div className="flex items-center justify-between p-4 border-b border-stone-200 dark:border-stone-800">
          <h3 className="font-semibold text-lg">Share "{entityName}"</h3>
          <button onClick={onClose} className="p-1 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-md text-stone-500">
            <X size={18} />
          </button>
        </div>
        
        <div className="p-5">
          {loading ? (
            <div className="flex justify-center py-8"><Loader2 className="animate-spin text-stone-400" /></div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="bg-blue-50 dark:bg-blue-500/10 p-2 rounded-lg text-blue-600 dark:text-blue-400 mt-0.5">
                    <Globe size={20} />
                  </div>
                  <div>
                    <h4 className="font-medium text-sm text-stone-900 dark:text-stone-100">Share with anyone</h4>
                    <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">Anyone with the link can view this {entityType.toLowerCase()}</p>
                  </div>
                </div>
                <div>
                  <button 
                    onClick={toggleShare} 
                    disabled={saving}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-stone-500 focus:ring-offset-2 ${isActive ? 'bg-blue-500' : 'bg-stone-200 dark:bg-stone-700'}`}
                  >
                    <span className="sr-only">Use setting</span>
                    <span aria-hidden="true" className={`pointer-events-none absolute left-0 inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${isActive ? 'translate-x-4' : 'translate-x-[2px]'}`} />
                  </button>
                </div>
              </div>
              
              {isActive && shareId && (
                <div className="mt-4 pt-4 border-t border-stone-200 dark:border-stone-800">
                  <label className="block text-xs font-medium text-stone-500 dark:text-stone-400 mb-2">Public Link</label>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-stone-100 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-lg px-3 py-2 text-sm text-stone-600 dark:text-stone-400 flex items-center gap-2 truncate">
                      <LinkIcon size={14} className="flex-shrink-0" />
                      <span className="truncate">{window.location.origin}/public/{entityType === "PROJECT" ? "p" : "d"}/{shareId}</span>
                    </div>
                    <button 
                      onClick={copyToClipboard}
                      className="bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 px-3 py-2 rounded-lg text-sm font-medium hover:bg-stone-800 dark:hover:bg-stone-200 transition-colors flex-shrink-0 w-20 flex justify-center"
                    >
                      {copied ? <Check size={16} /> : "Copy"}
                    </button>
                  </div>
                </div>
              )}
              {error && (
                <div className="mt-2 text-xs font-medium text-red-500 bg-red-50 dark:bg-red-950/30 p-2 rounded border border-red-200 dark:border-red-900">
                  Error: {error}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
