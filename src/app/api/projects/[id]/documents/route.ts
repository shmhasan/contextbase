import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });

    const awaitedParams = await params;
    const projectId = awaitedParams.id;
    const { title, content } = await req.json();

    if (!title) return new NextResponse("Title is required", { status: 400 });

    // Verify project access
    const projectMember = await prisma.projectMember.findUnique({
      where: {
        userId_projectId: {
          userId: session.user.id,
          projectId: projectId,
        }
      }
    });

    if (!projectMember) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const newDocument = await prisma.document.create({
      data: {
        title,
        content: content || "",
        projectId,
      }
    });

    return NextResponse.json(newDocument);
  } catch (error) {
    console.error(error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
