import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });

    const awaitedParams = await params;
    const workspaceId = awaitedParams.id;

    // Verify membership
    const membership = await prisma.workspaceMember.findUnique({
      where: {
        userId_workspaceId: {
          userId: session.user.id,
          workspaceId: workspaceId,
        }
      }
    });

    if (!membership) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const projects = await prisma.project.findMany({
      where: {
        workspaceId,
      },
      orderBy: { createdAt: "desc" }
    });

    return NextResponse.json(projects);
  } catch (error) {
    console.error(error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });

    const awaitedParams = await params;
    const workspaceId = awaitedParams.id;
    const { name } = await req.json();

    if (!name) return new NextResponse("Name is required", { status: 400 });

    // Verify membership structure
    const membership = await prisma.workspaceMember.findUnique({
      where: {
        userId_workspaceId: {
          userId: session.user.id,
          workspaceId: workspaceId,
        }
      }
    });

    if (!membership) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const newProject = await prisma.project.create({
      data: {
        name,
        workspaceId,
      }
    });

    // Make creator a member of the project
    await prisma.projectMember.create({
      data: {
        userId: session.user.id,
        projectId: newProject.id
      }
    });

    return NextResponse.json(newProject);
  } catch (error) {
    console.error(error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
