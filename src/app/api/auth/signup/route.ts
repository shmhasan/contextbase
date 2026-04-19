import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";
import * as z from "zod";

const userSchema = z.object({
  name: z.string().min(2, "Name should have at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password should have at least 6 characters"),
  workspaceName: z.string().min(2, "Workspace name should have at least 2 characters"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, name, password, workspaceName } = userSchema.parse(body);

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json({ message: "User with this email already exists" }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await prisma.$transaction(async (tx) => {
      // 1. Create User
      const user = await tx.user.create({
        data: {
          email,
          name,
          passwordHash: hashedPassword,
        },
      });

      // 2. Create default workspace
      const workspace = await tx.workspace.create({
        data: {
          name: workspaceName,
          creatorId: user.id,
        },
      });

      // 3. Make user admin of the workspace
      await tx.workspaceMember.create({
        data: {
          userId: user.id,
          workspaceId: workspace.id,
          role: "ADMIN",
        },
      });

      return { user, workspace };
    });

    return NextResponse.json(
      { user: { id: result.user.id, email: result.user.email, name: result.user.name } },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ message: error.errors[0].message }, { status: 400 });
    }
    console.error("Signup error:", error);
    return NextResponse.json({ message: "Something went wrong" }, { status: 500 });
  }
}
