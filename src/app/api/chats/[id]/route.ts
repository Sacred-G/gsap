import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(_req: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const chat = await db.chat.findFirst({
    where: { id, userId: session.user.id },
    include: {
      messages: { orderBy: { createdAt: "asc" } },
      artifacts: {
        orderBy: { updatedAt: "desc" },
        take: 1,
        include: { versions: { orderBy: { createdAt: "asc" } } },
      },
    },
  });
  if (!chat) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ chat });
}

export async function PATCH(req: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const { title, mode, model, temperature, pinned } = body;

  const existing = await db.chat.findFirst({ where: { id, userId: session.user.id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const chat = await db.chat.update({
    where: { id },
    data: {
      ...(typeof title === "string" ? { title } : {}),
      ...(mode ? { mode } : {}),
      ...(model ? { model } : {}),
      ...(typeof temperature === "number" ? { temperature } : {}),
      ...(typeof pinned === "boolean" ? { pinned } : {}),
    },
  });
  return NextResponse.json({ chat });
}

export async function DELETE(_req: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const existing = await db.chat.findFirst({ where: { id, userId: session.user.id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await db.chat.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
