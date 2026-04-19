import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });

    const awaitedParams = await params;
    const documentId = awaitedParams.id;
    const { title, content } = await req.json();

    // Verify access to the document's project
    const document = await prisma.document.findUnique({
      where: { id: documentId },
      select: { projectId: true }
    });

    if (!document) return new NextResponse("Not Found", { status: 404 });

    const projectMember = await prisma.projectMember.findUnique({
      where: {
        userId_projectId: {
          userId: session.user.id,
          projectId: document.projectId,
        }
      }
    });

    if (!projectMember) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const updatedDocument = await prisma.document.update({
      where: { id: documentId },
      data: {
        title,
        content,
      }
    });

    return NextResponse.json(updatedDocument);
  } catch (error) {
    console.error(error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });

    const awaitedParams = await params;
    const documentId = awaitedParams.id;

    // Verify access
    const document = await prisma.document.findUnique({
      where: { id: documentId },
      select: { projectId: true }
    });

    if (!document) return new NextResponse("Not Found", { status: 404 });

    const projectMember = await prisma.projectMember.findUnique({
      where: {
        userId_projectId: {
          userId: session.user.id,
          projectId: document.projectId,
        }
      }
    });

    if (!projectMember) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    await prisma.document.delete({
      where: { id: documentId },
    });

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error(error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
