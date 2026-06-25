import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

interface Params {
  params: Promise<{ id: string }>;
}

interface NewMessage {
  role: string;
  content: string;
  reasoning?: string | null;
  image?: string | null;
  model?: string | null;
  inputTokens?: number;
  outputTokens?: number;
}

interface SaveBody {
  title?: string;
  messages?: NewMessage[];
  artifact?: {
    title: string;
    language: string;
    code: string;
    skillFiles?: string | null;
  };
  newVersion?: boolean;
}

function deriveTitle(content: string): string {
  const trimmed = content.trim().replace(/\s+/g, " ");
  if (!trimmed) return "New chat";
  return trimmed.length > 48 ? trimmed.slice(0, 48) + "…" : trimmed;
}

export async function POST(req: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const body = (await req.json().catch(() => ({}))) as SaveBody;

  const chat = await db.chat.findFirst({ where: { id, userId: session.user.id } });
  if (!chat) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Append new messages + auto-title from first user message if still default.
  let newTitle = chat.title;
  if (body.title) {
    newTitle = body.title;
  } else if (chat.title === "New chat" && body.messages?.length) {
    const firstUser = body.messages.find((m) => m.role === "user" && m.content);
    if (firstUser) newTitle = deriveTitle(firstUser.content);
  }

  await db.$transaction(async (tx) => {
    await tx.chat.update({
      where: { id },
      data: { title: newTitle, updatedAt: new Date() },
    });

    if (body.messages?.length) {
      await tx.message.createMany({
        data: body.messages.map((m) => ({
          chatId: id,
          role: m.role,
          content: m.content ?? "",
          reasoning: m.reasoning ?? null,
          image: m.image ?? null,
          model: m.model ?? null,
          inputTokens: m.inputTokens ?? 0,
          outputTokens: m.outputTokens ?? 0,
        })),
      });
    }

    if (body.artifact) {
      const existing = await tx.artifact.findFirst({
        where: { chatId: id },
        orderBy: { updatedAt: "desc" },
      });
      if (existing) {
        await tx.artifact.update({
          where: { id: existing.id },
          data: {
            title: body.artifact.title,
            language: body.artifact.language,
            code: body.artifact.code,
            skillFiles: body.artifact.skillFiles ?? null,
            updatedAt: new Date(),
          },
        });
        if (body.newVersion) {
          await tx.artifactVersion.create({
            data: {
              artifactId: existing.id,
              title: body.artifact.title,
              language: body.artifact.language,
              code: body.artifact.code,
              skillFiles: body.artifact.skillFiles ?? null,
            },
          });
        }
      } else {
        const created = await tx.artifact.create({
          data: {
            chatId: id,
            userId: session.user!.id,
            title: body.artifact.title,
            language: body.artifact.language,
            code: body.artifact.code,
            skillFiles: body.artifact.skillFiles ?? null,
          },
        });
        await tx.artifactVersion.create({
          data: {
            artifactId: created.id,
            title: body.artifact.title,
            language: body.artifact.language,
            code: body.artifact.code,
            skillFiles: body.artifact.skillFiles ?? null,
          },
        });
      }
    }
  });

  const updated = await db.chat.findUnique({
    where: { id },
    include: {
      messages: { orderBy: { createdAt: "asc" } },
      artifacts: {
        orderBy: { updatedAt: "desc" },
        take: 1,
        include: { versions: { orderBy: { createdAt: "asc" } } },
      },
    },
  });
  return NextResponse.json({ chat: updated });
}
