import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Sidebar from "./Sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  // Fetch workspaces where user is a member
  const userRoleWorkspaces = await prisma.workspaceMember.findMany({
    where: { userId: session.user.id },
    include: { workspace: true },
  });

  const workspaces = userRoleWorkspaces.map(wsm => wsm.workspace);
  
  // If somehow they have no workspaces, something went wrong with onboarding.
  if (workspaces.length === 0) {
    // In a real app we'd redirect to an onboarding flow. 
    // Here we assume signup worked.
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar workspaces={workspaces} user={session.user} />
      <main className="flex-1 overflow-auto bg-white dark:bg-stone-900 border-l border-stone-200 dark:border-stone-800">
        {children}
      </main>
    </div>
  );
}
