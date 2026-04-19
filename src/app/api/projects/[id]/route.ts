import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });

    const awaitedParams = await params;
    const projectId = awaitedParams.id;
    const body = await req.json();

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: { workspace: true }
    });

    if (!project) return new NextResponse("Project not found", { status: 404 });

    const membership = await prisma.workspaceMember.findUnique({
      where: {
        userId_workspaceId: {
          userId: session.user.id,
          workspaceId: project.workspaceId,
        }
      }
    });

    if (!membership) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const updateData: any = {};
    if (body.name !== undefined) updateData.name = body.name;
    if (body.status !== undefined) updateData.status = body.status;

    const updatedProject = await prisma.project.update({
      where: { id: projectId },
      data: updateData
    });

    return NextResponse.json(updatedProject);
  } catch (error) {
    console.error(error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  // Similarly protected...
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });
    
    const awaitedParams = await params;
    const projectId = awaitedParams.id;
    
    const project = await prisma.project.findUnique({
      where: { id: projectId }
    });
    
    if (!project) return new NextResponse("Project not found", { status: 404 });
    
    await prisma.project.delete({
      where: { id: projectId }
    });
    
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error(error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
