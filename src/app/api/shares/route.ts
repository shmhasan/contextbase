import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });

    const body = await req.json();
    const { entityType, entityId, isActive } = body; // entityType: "PROJECT" | "DOCUMENT"

    if (!entityType || !entityId || isActive === undefined) {
      return new NextResponse("Missing criteria", { status: 400 });
    }

    // Verify ownership/membership
    let workspaceId = "";
    if (entityType === "PROJECT") {
      const p = await prisma.project.findUnique({ where: { id: entityId } });
      if (!p) return new NextResponse("Project not found", { status: 404 });
      workspaceId = p.workspaceId;
    } else if (entityType === "DOCUMENT") {
      const d = await prisma.document.findUnique({ where: { id: entityId }, include: { project: true } });
      if (!d) return new NextResponse("Document not found", { status: 404 });
      workspaceId = d.project.workspaceId;
    } else {
      return new NextResponse("Invalid entity type", { status: 400 });
    }

    const membership = await prisma.workspaceMember.findUnique({
      where: { userId_workspaceId: { userId: session.user.id, workspaceId } }
    });
    if (!membership) return new NextResponse("Forbidden", { status: 403 });

    // Find existing share link
    const searchFilter = entityType === "PROJECT" ? { projectId: entityId } : { documentId: entityId };
    const existing = await prisma.shareLink.findFirst({
      where: searchFilter
    });

    if (existing) {
      const updated = await prisma.shareLink.update({
        where: { id: existing.id },
        data: { isActive }
      });
      return NextResponse.json(updated);
    } else {
      if (!isActive) return NextResponse.json({ isActive: false }); 

      const data: any = {
        entityType,
        creatorId: session.user.id,
        isActive: true,
      };
      
      if (entityType === "PROJECT") data.projectId = entityId;
      if (entityType === "DOCUMENT") data.documentId = entityId;
      
      const created = await prisma.shareLink.create({ data });
      return NextResponse.json(created);
    }

  } catch (error) {
    console.error(error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
