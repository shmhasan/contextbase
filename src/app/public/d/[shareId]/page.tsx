import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { MarkdownViewer } from "@/components/markdown/MarkdownViewer";
import { Box } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Logo } from "@/components/Logo";

export default async function PublicDocumentShare({ params }: { params: Promise<{ shareId: string }> }) {
  const awaitedParams = await params;
  const shareId = awaitedParams.shareId;

  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(shareId)) return notFound();

  const share = await prisma.shareLink.findUnique({
    where: { id: shareId },
    include: { document: true, project: true }
  });

  if (!share || !share.isActive || share.entityType !== "DOCUMENT" || !share.document) {
    return notFound();
  }

  // Increment views
  await prisma.shareLink.update({
    where: { id: shareId },
    data: { views: { increment: 1 } }
  });

  return (
    <div className="min-h-screen bg-white dark:bg-stone-950 flex flex-col">
      <header className="p-4 border-b border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950 flex items-center justify-between">
         <div className="flex items-center gap-2.5">
            <Logo size={24} />
            <span className="font-bold tracking-tight text-stone-900 dark:text-white">ContextBase</span>
         </div>
         <div className="flex items-center gap-4 text-sm font-medium text-stone-600 dark:text-stone-300">
            <div>
              {share.project?.name && <span className="opacity-50">{share.project.name} / </span>}
              {share.document.title}
            </div>
            <ThemeToggle />
         </div>
      </header>
      
      <main className="flex-1 max-w-5xl w-full mx-auto p-6 md:p-12 min-h-[calc(100vh-65px)]">
         <h1 className="text-3xl font-bold mb-8 text-stone-900 dark:text-white border-b border-stone-200 dark:border-stone-800 pb-4">{share.document.title}</h1>
         <MarkdownViewer content={share.document.content} />
      </main>
    </div>
  );
}
