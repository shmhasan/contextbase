import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Folder, FileText, Activity, Clock, LogOut, ArrowRight, Sparkles } from "lucide-react";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user?.email) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });

  if (!user) redirect("/login");

  // Fetch workspaces user has access to
  const workspaces = await prisma.workspace.findMany({
    where: {
      OR: [
        { creatorId: user.id },
        { members: { some: { userId: user.id } } }
      ]
    },
    select: { id: true }
  });

  const workspaceIds = workspaces.map(w => w.id);

  const [totalProjects, totalDocs, recentProjects, recentDocs, totalViews] = await Promise.all([
    prisma.project.count({
      where: { workspaceId: { in: workspaceIds }, status: "ACTIVE" }
    }),
    prisma.document.count({
      where: { project: { workspaceId: { in: workspaceIds }, status: "ACTIVE" } }
    }),
    prisma.project.findMany({
      where: { workspaceId: { in: workspaceIds }, status: "ACTIVE" },
      orderBy: { updatedAt: "desc" },
      take: 4,
      include: { _count: { select: { documents: true } } }
    }),
    prisma.document.findMany({
      where: { project: { workspaceId: { in: workspaceIds }, status: "ACTIVE" } },
      orderBy: { updatedAt: "desc" },
      take: 5,
      include: { project: { select: { name: true } } }
    }),
    prisma.shareLink.aggregate({
      where: { creatorId: user.id },
      _sum: { views: true }
    })
  ]);

  const viewsCount = totalViews._sum.views || 0;

  return (
    <div className="h-full w-full bg-stone-50/50 dark:bg-stone-950/50 overflow-y-auto px-4 py-8 lg:px-12 xl:px-24">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header section */}
        <header className="flex flex-col md:flex-row md:items-end justify-between border-b border-stone-200 dark:border-stone-800 pb-6 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
               <Sparkles size={18} className="text-emerald-500" />
               <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">Welcome back</p>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-stone-900 dark:text-stone-50">{user.name || "User"}</h1>
            <p className="text-stone-500 dark:text-stone-400 mt-1">Here is what is happening across your workspaces today.</p>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 shadow-sm flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-blue-50 dark:bg-blue-950/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
               <Folder size={24} />
            </div>
            <div>
               <p className="text-sm font-medium text-stone-500 dark:text-stone-400">Active Projects</p>
               <h3 className="text-2xl font-bold tracking-tight">{totalProjects}</h3>
            </div>
          </div>
          
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 shadow-sm flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
               <FileText size={24} />
            </div>
            <div>
               <p className="text-sm font-medium text-stone-500 dark:text-stone-400">Total Documents</p>
               <h3 className="text-2xl font-bold tracking-tight">{totalDocs}</h3>
            </div>
          </div>

          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 shadow-sm flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-purple-50 dark:bg-purple-950/30 flex items-center justify-center text-purple-600 dark:text-purple-400">
               <Activity size={24} />
            </div>
            <div>
               <p className="text-sm font-medium text-stone-500 dark:text-stone-400">Public Views</p>
               <h3 className="text-2xl font-bold tracking-tight">{viewsCount}</h3>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-4">
          
          {/* Recent Documents */}
          <section className="space-y-4">
             <div className="flex items-center gap-2 px-1">
                <Clock size={18} className="text-stone-400" />
                <h2 className="font-semibold text-lg tracking-tight">Recent Documents</h2>
             </div>
             <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm overflow-hidden">
                {recentDocs.length > 0 ? (
                  <div className="divide-y divide-stone-100 dark:divide-stone-800/50">
                    {recentDocs.map(doc => (
                      <Link 
                        key={doc.id} 
                        href={`/project/${doc.projectId}/${doc.id}`}
                        className="flex items-center justify-between p-4 hover:bg-stone-50 dark:hover:bg-stone-800/50 transition-colors group"
                      >
                         <div className="flex items-center gap-3 overflow-hidden">
                            <div className="h-8 w-8 rounded bg-stone-100 dark:bg-stone-800 flex items-center justify-center flex-shrink-0 text-stone-500 group-hover:text-stone-900 dark:group-hover:text-stone-50 transition-colors">
                               <FileText size={16} />
                            </div>
                            <div className="truncate">
                               <p className="font-medium text-sm text-stone-900 dark:text-stone-100 truncate">{doc.title}</p>
                               <p className="text-xs text-stone-500 dark:text-stone-400 truncate">in {doc.project.name}</p>
                            </div>
                         </div>
                         <ArrowRight size={16} className="text-stone-300 dark:text-stone-600 group-hover:text-stone-600 dark:group-hover:text-stone-300 transition-colors flex-shrink-0 ml-4" />
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center text-sm text-stone-500">
                     No documents created yet.
                  </div>
                )}
             </div>
          </section>

          {/* Recent Projects */}
          <section className="space-y-4">
             <div className="flex items-center gap-2 px-1">
                <Folder size={18} className="text-stone-400" />
                <h2 className="font-semibold text-lg tracking-tight">Active Projects</h2>
             </div>
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {recentProjects.length > 0 ? (
                  recentProjects.map(project => (
                     <Link 
                        key={project.id}
                        href={`/project/${project.id}`}
                        className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-primary/30 transition-all group flex flex-col justify-between min-h-[120px]"
                     >
                        <div className="flex items-center gap-3 mb-4">
                           <Folder size={20} className="text-blue-500" />
                           <h3 className="font-medium text-stone-900 dark:text-stone-100 truncate">{project.name}</h3>
                        </div>
                        <div className="flex items-center justify-between mt-auto">
                           <span className="text-xs font-medium px-2.5 py-1 bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 rounded-md">
                             {project._count.documents} files
                           </span>
                           <ArrowRight size={16} className="text-stone-300 dark:text-stone-600 group-hover:translate-x-1 transition-all" />
                        </div>
                     </Link>
                  ))
                ) : (
                  <div className="col-span-2 p-8 text-center bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl text-sm text-stone-500">
                     No projects started. Use the sidebar to create one.
                  </div>
                )}
             </div>
          </section>

        </div>
      </div>
    </div>
  );
}
