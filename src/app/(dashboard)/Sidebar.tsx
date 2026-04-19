"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Folder, Box, Plus, Settings, LogOut, Loader2, Moon, Sun, MoreHorizontal, Archive, Trash2, Edit2, Menu, ChevronLeft } from "lucide-react";
import { signOut } from "next-auth/react";
import { useTheme } from "next-themes";
import { Logo } from "@/components/Logo";

type Workspace = { id: string; name: string };
type Project = { id: string; name: string; status: "ACTIVE" | "ARCHIVED" };

export default function Sidebar({ workspaces, user }: { workspaces: Workspace[], user: any }) {
  const router = useRouter();
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>(workspaces[0]?.id || "");
  const [projects, setProjects] = useState<Project[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(false);
  
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [menuOpenProjectId, setMenuOpenProjectId] = useState<string | null>(null);
  const [renameProjectId, setRenameProjectId] = useState<string | null>(null);
  const [renameProjectName, setRenameProjectName] = useState("");
  
  const [showArchived, setShowArchived] = useState(false);

  useEffect(() => {
    if (activeWorkspaceId) {
      fetchProjects();
    }
  }, [activeWorkspaceId]);

  const fetchProjects = async () => {
    setLoadingProjects(true);
    try {
      const res = await fetch(`/api/workspaces/${activeWorkspaceId}/projects`);
      if (res.ok) {
        const data = await res.json();
        setProjects(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingProjects(false);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;
    
    try {
      const res = await fetch(`/api/workspaces/${activeWorkspaceId}/projects`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newProjectName }),
      });
      if (res.ok) {
        const newProject = await res.json();
        setProjects([newProject, ...projects]);
        setNewProjectName("");
        setIsCreatingProject(false);
        if (isCollapsed) setIsCollapsed(false);
        router.push(`/project/${newProject.id}`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleArchiveProject = async (pId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res = await fetch(`/api/projects/${pId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "ARCHIVED" })
      });
      if (res.ok) {
        setProjects(projects.map(p => p.id === pId ? { ...p, status: "ARCHIVED" } : p));
      }
      setMenuOpenProjectId(null);
    } catch(e) {
       console.error(e);
    }
  };

  const handleRenameProjectSubmit = async (pId: string, e?: React.FormEvent) => {
    e?.preventDefault();
    if (!renameProjectName.trim()) {
      setRenameProjectId(null);
      return;
    }
    
    try {
      const res = await fetch(`/api/projects/${pId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: renameProjectName })
      });
      if (res.ok) {
        setProjects(projects.map(p => p.id === pId ? { ...p, name: renameProjectName } : p));
      }
      setRenameProjectId(null);
      setMenuOpenProjectId(null);
    } catch(e) {
       console.error(e);
    }
  };

  const activeProjects = projects.filter(p => p.status !== "ARCHIVED");
  const archivedProjects = projects.filter(p => p.status === "ARCHIVED");

  return (
    <aside className={`${isCollapsed ? "w-16" : "w-64"} transition-all duration-300 ease-in-out bg-stone-50 dark:bg-stone-950 flex flex-col h-full border-r border-stone-200 dark:border-stone-800`}>
      <div className="p-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2.5 overflow-hidden" title="Dashboard">
          <div className="flex-shrink-0 flex items-center justify-center">
            <Logo size={24} />
          </div>
          {!isCollapsed && <span className="font-bold tracking-tight whitespace-nowrap text-stone-900 dark:text-stone-50">ContextBase</span>}
        </Link>
        <button onClick={() => setIsCollapsed(!isCollapsed)} className="text-stone-400 hover:text-stone-900 dark:hover:text-stone-100">
          {isCollapsed ? <Menu size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {!isCollapsed && (
        <div className="p-4">
          <select
            value={activeWorkspaceId}
            onChange={(e) => setActiveWorkspaceId(e.target.value)}
            className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-lg text-sm px-3 py-2 font-medium focus:outline-none focus:ring-2 focus:ring-stone-500"
          >
            {workspaces.map((w) => (
              <option key={w.id} value={w.id}>{w.name}</option>
            ))}
          </select>
        </div>
      )}

      <div className={`flex-1 overflow-y-auto ${isCollapsed ? 'px-2 py-4' : 'px-3 pt-2'} custom-scrollbar`}>
        {!isCollapsed && (
          <div className="flex items-center justify-between px-1 mb-2 text-[10px] font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">
            <span>Projects</span>
            <button 
              onClick={() => setIsCreatingProject(!isCreatingProject)}
              className="hover:text-stone-900 dark:hover:text-stone-100 transition-colors"
            >
              <Plus size={14} />
            </button>
          </div>
        )}

        {isCreatingProject && !isCollapsed && (
          <form onSubmit={handleCreateProject} className="mb-2 px-1">
            <input
              autoFocus
              type="text"
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
              placeholder="Project name..."
              className="w-full text-sm px-2 py-1.5 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded outline-none focus:border-stone-400"
            />
          </form>
        )}

        {loadingProjects ? (
          <div className="flex justify-center p-4">
            <Loader2 className="animate-spin text-stone-400" size={16} />
          </div>
        ) : (
          <div className="space-y-0.5">
            {activeProjects.map((p) => {
              const isActive = pathname.includes(`/project/${p.id}`);
              return (
                <div key={p.id} className="group relative">
                  <Link
                    href={`/project/${p.id}`}
                    title={p.name}
                    className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} px-2.5 py-1.5 rounded-lg text-sm transition-colors ${
                      isActive 
                        ? "bg-stone-200 dark:bg-stone-800 font-medium text-stone-900 dark:text-stone-100" 
                        : "text-stone-600 dark:text-stone-400 hover:bg-stone-200/50 dark:hover:bg-stone-800/50 hover:text-stone-900 dark:hover:text-stone-200"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 overflow-hidden w-full">
                      <Folder size={16} className={`flex-shrink-0 ${isActive ? "text-stone-900 dark:text-stone-100" : "text-stone-400"}`} />
                      
                      {!isCollapsed && renameProjectId === p.id ? (
                        <form onSubmit={(e) => handleRenameProjectSubmit(p.id, e)} className="flex-1 w-full" onClick={e => e.stopPropagation()}>
                           <input 
                             autoFocus
                             className="w-full text-xs px-1 py-0.5 bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-600 rounded outline-none"
                             value={renameProjectName}
                             onChange={(e) => setRenameProjectName(e.target.value)}
                             onBlur={() => handleRenameProjectSubmit(p.id)}
                           />
                        </form>
                      ) : !isCollapsed ? (
                        <span className="truncate">{p.name}</span>
                      ) : null}
                    </div>
                  </Link>

                  {!isCollapsed && (
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 flex items-center pr-1 transition-opacity">
                      <button 
                         onClick={(e) => {
                           e.preventDefault(); 
                           setMenuOpenProjectId(menuOpenProjectId === p.id ? null : p.id);
                         }} 
                         className="p-1 hover:bg-stone-300 dark:hover:bg-stone-700 rounded text-stone-500 hover:text-stone-900 dark:hover:text-stone-100"
                      >
                         <MoreHorizontal size={14} />
                      </button>
                    </div>
                  )}

                  {/* Context Menu Dropdown */}
                  {!isCollapsed && menuOpenProjectId === p.id && (
                    <div className="absolute z-10 right-0 top-8 w-36 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-lg shadow-lg py-1 text-sm overflow-hidden">
                      <button 
                        onClick={(e) => { e.preventDefault(); setRenameProjectId(p.id); setRenameProjectName(p.name); setMenuOpenProjectId(null); }}
                        className="w-full flex items-center gap-2 px-3 py-1.5 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 text-left"
                      >
                        <Edit2 size={14} /> Rename
                      </button>
                      <button 
                        onClick={(e) => handleArchiveProject(p.id, e)}
                        className="w-full flex items-center gap-2 px-3 py-1.5 text-orange-600 dark:text-orange-400 hover:bg-red-50 dark:hover:bg-red-950/30 text-left"
                      >
                        <Archive size={14} /> Archive
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
            {activeProjects.length === 0 && !isCreatingProject && !isCollapsed && (
              <p className="text-xs text-stone-500 text-center py-4">No projects yet</p>
            )}
          </div>
        )}

        {/* Archived Section */}
        {!isCollapsed && archivedProjects.length > 0 && (
          <div className="mt-8">
            <button 
              onClick={() => setShowArchived(!showArchived)}
              className="flex items-center w-full justify-between px-1 mb-2 text-[10px] font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider hover:text-stone-900 dark:hover:text-stone-200"
            >
              <span>Archived Projects</span>
              <Archive size={12} />
            </button>
            {showArchived && (
              <div className="space-y-0.5 opacity-70">
                {archivedProjects.map((p) => (
                  <Link
                    key={p.id}
                    href={`/project/${p.id}`}
                    className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-sm text-stone-500 dark:text-stone-500 hover:bg-stone-200/50 dark:hover:bg-stone-800/50"
                  >
                    <Folder size={14} />
                    <span className="truncate">{p.name}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="p-3 border-t border-stone-200 dark:border-stone-800 flex flex-col items-center">
        {!isCollapsed ? (
          <div className="w-full">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 overflow-hidden px-1">
                <div className="w-6 h-6 rounded-full bg-stone-200 dark:bg-stone-700 flex items-center justify-center flex-shrink-0 text-xs font-medium">
                  {user?.name?.charAt(0) || "U"}
                </div>
                <span className="text-sm font-medium truncate">{user?.name}</span>
              </div>
              <button 
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="p-1.5 rounded-md hover:bg-stone-200 dark:hover:bg-stone-800 text-stone-500 transition-colors"
                title="Toggle Theme"
              >
                {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              </button>
            </div>
            <button 
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 text-sm text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-200 dark:hover:bg-stone-800 rounded-lg transition-colors border border-transparent hover:border-stone-300 dark:hover:border-stone-700"
            >
              <LogOut size={16} />
              <span>Sign Out</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 py-2">
             <div className="w-8 h-8 rounded-full bg-stone-200 dark:bg-stone-700 flex items-center justify-center text-xs font-medium" title={user?.name}>
               {user?.name?.charAt(0) || "U"}
             </div>
             <button 
               onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
               className="p-2 rounded-md hover:bg-stone-200 dark:hover:bg-stone-800 text-stone-500 transition-colors"
               title="Toggle Theme"
             >
               {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
             </button>
             <button 
               onClick={() => signOut({ callbackUrl: "/login" })}
               className="p-2 text-stone-500 hover:text-red-500 dark:hover:text-red-400 rounded-md hover:bg-stone-200 dark:hover:bg-stone-800 transition-colors"
               title="Sign Out"
             >
               <LogOut size={16} />
             </button>
          </div>
        )}
      </div>
    </aside>
  );
}
