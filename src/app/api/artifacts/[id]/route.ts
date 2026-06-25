import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { randomBytes } from "crypto";

interface Params {
  params: Promise<{ id: string }>;
}

// GET: public artifact by shareId (no auth required if isPublic)
// PATCH: toggle public/share (auth, owner only)
// DELETE: delete artifact (auth, owner only)

export async function GET(req: Request, { params }: Params) {
  const { id } = await params;
  const url = new URL(req.url);
  const byShareId = url.searchParams.get("share") === "1";

  const artifact = byShareId
    ? await db.artifact.findFirst({
        where: { shareId: id, isPublic: true },
        include: { versions: { orderBy: { createdAt: "asc" } } },
      })
    : await db.artifact.findUnique({
        where: { id },
        include: { versions: { orderBy: { createdAt: "asc" } } },
      });

  if (!artifact) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // If looking up by db id (not shareId), require owner
  if (!byShareId) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id || artifact.userId !== session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  return NextResponse.json({ artifact });
}

export async function PATCH(req: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const { isPublic, title, language, code, skillFiles } = body;

  const existing = await db.artifact.findUnique({ where: { id } });
  if (!existing || existing.userId !== session.user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const data: Record<string, unknown> = {};
  if (typeof isPublic === "boolean") {
    data.isPublic = isPublic;
    if (isPublic && !existing.shareId) {
      data.shareId = randomBytes(9).toString("base64url");
    }
  }
  if (typeof title === "string") data.title = title;
  if (typeof language === "string") data.language = language;
  if (typeof code === "string") data.code = code;
  if (typeof skillFiles === "string") data.skillFiles = skillFiles;

  const artifact = await db.artifact.update({ where: { id }, data });
  return NextResponse.json({ artifact });
}

export async function DELETE(_req: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const existing = await db.artifact.findUnique({ where: { id } });
  if (!existing || existing.userId !== session.user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  await db.artifact.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
