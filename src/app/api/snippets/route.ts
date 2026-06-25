import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const snippets = await db.snippet.findMany({
    where: { userId: session.user.id },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      language: true,
      tags: true,
      source: true,
      code: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  return NextResponse.json({ snippets });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const { title, language, code, tags, source } = body;
  if (!title || !code) {
    return NextResponse.json({ error: "title and code are required." }, { status: 400 });
  }
  const snippet = await db.snippet.create({
    data: {
      userId: session.user.id,
      title,
      language: language || "tsx",
      code,
      tags: tags || "",
      source: source || "chat",
    },
  });
  return NextResponse.json({ snippet });
}
