import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(req: Request, { params }: { params: Promise<{ entityType: string, entityId: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });
    
    const awaitedParams = await params;
    const { entityType, entityId } = awaitedParams;
    const dbType = entityType.toUpperCase() as "PROJECT" | "DOCUMENT";
    
    const searchFilter = dbType === "PROJECT" ? { projectId: entityId } : { documentId: entityId };
    
    const existing = await prisma.shareLink.findFirst({
      where: searchFilter
    });
    
    return NextResponse.json(existing || { isActive: false, isNew: true });
  } catch (error) {
    console.error(error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
