import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import PublicProjectClient from "./PublicProjectClient";
import { Box } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Logo } from "@/components/Logo";

export default async function PublicProjectShare({ params }: { params: Promise<{ shareId: string }> }) {
  const awaitedParams = await params;
  const shareId = awaitedParams.shareId;

  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(shareId)) return notFound();

  const share = await prisma.shareLink.findUnique({
    where: { id: shareId },
    include: { project: { include: { documents: { orderBy: { createdAt: "asc" } } } } }
  });

  if (!share || !share.isActive || share.entityType !== "PROJECT" || !share.project) {
    return notFound();
  }

  // Increment views
  await prisma.shareLink.update({
    where: { id: shareId },
    data: { views: { increment: 1 } }
  });

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-900 flex flex-col">
      <header className="p-4 border-b border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950 flex items-center justify-between">
         <div className="flex items-center gap-2.5">
            <Logo size={24} />
            <span className="font-bold tracking-tight text-sm text-stone-900 dark:text-white">ContextBase</span>
         </div>
         <ThemeToggle />
      </header>
      
      <main className="flex-1 w-full bg-stone-50 dark:bg-stone-900">
         <PublicProjectClient project={share.project} documents={share.project.documents} />
      </main>
    </div>
  );
}
