import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProjectClient from "../ProjectClient";

export default async function ProjectPage({
  params
}: {
  params: Promise<{ projectId: string, docId?: string[] }>
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const awaitedParams = await params;
  const urlDocId = awaitedParams.docId?.[0] || null;

  const project = await prisma.project.findUnique({
    where: { id: awaitedParams.projectId },
    include: {
      documents: {
        orderBy: { updatedAt: 'desc' }
      }
    }
  });

  if (!project) redirect("/dashboard");

  return <ProjectClient initialProject={project} initialDocuments={project.documents} initialActiveDocId={urlDocId} />;
}
