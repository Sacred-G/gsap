"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import type { MessageItem, ArtifactItem, ArtifactVersion, SkillFile } from "@/lib/chat-types";

// Shape returned by GET /api/chats/[id]
interface ServerChat {
  id: string;
  title: string;
  mode: string;
  model: string;
  temperature: number;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
  messages: Array<{
    id: string;
    role: string;
    content: string;
    reasoning: string | null;
    image: string | null;
    model: string | null;
    inputTokens: number;
    outputTokens: number;
    createdAt: string;
  }>;
  artifacts: Array<{
    id: string;
    title: string;
    language: string;
    code: string;
    skillFiles: string | null;
    isPublic: boolean;
    shareId: string | null;
    createdAt: string;
    updatedAt: string;
    versions: Array<{
      id: string;
      title: string;
      language: string;
      code: string;
      skillFiles: string | null;
      createdAt: string;
    }>;
  }>;
}

export interface ChatSummary {
  id: string;
  title: string;
  mode: string;
  model: string;
  pinned: boolean;
  updatedAt: string;
  messageCount: number;
}

type LocalChat = ServerChat;

const LS_KEY = "gsap-lab:local-chats";

function loadLocalChats(): Record<string, LocalChat> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, LocalChat>) : {};
  } catch {
    return {};
  }
}

function saveLocalChats(chats: Record<string, LocalChat>) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(chats));
    window.dispatchEvent(new CustomEvent("gsap-lab:local-chats-updated"));
  } catch {
    // ignore quota errors
  }
}

function toMessageItems(s: ServerChat): MessageItem[] {
  return s.messages.map((m) => ({
    id: m.id,
    role: m.role === "user" ? "user" : "assistant",
    content: m.content,
    reasoning: m.reasoning ?? undefined,
    image: m.image ?? undefined,
    model: m.model ?? undefined,
    inputTokens: m.inputTokens,
    outputTokens: m.outputTokens,
    saved: true,
  }));
}

function toArtifactState(s: ServerChat): {
  artifact: ArtifactItem | null;
  versions: ArtifactVersion[];
  skillFiles: SkillFile[];
} {
  const a = s.artifacts[0];
  if (!a) return { artifact: null, versions: [], skillFiles: [] };
  const skillFiles: SkillFile[] = a.skillFiles ? safeParse(a.skillFiles) : [];
  return {
    artifact: { title: a.title, language: a.language, code: a.code },
    versions: a.versions.map((v) => ({
      id: v.id,
      timestamp: new Date(v.createdAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
      title: v.title,
      language: v.language,
      code: v.code,
      files: v.skillFiles ? safeParse(v.skillFiles) : undefined,
    })),
    skillFiles,
  };
}

function safeParse<T>(s: string): T {
  try {
    return JSON.parse(s) as T;
  } catch {
    return [] as unknown as T;
  }
}

export interface NewMessagePayload {
  role: "user" | "assistant";
  content: string;
  reasoning?: string;
  image?: string;
  model?: string;
  inputTokens?: number;
  outputTokens?: number;
}

export interface SaveChatPayload {
  title?: string;
  messages: NewMessagePayload[];
  artifact?: { title: string; language: string; code: string; skillFiles?: SkillFile[] | null };
  newVersion?: boolean;
}

export function useChatPersistence() {
  const { data: session, status } = useSession();
  const authed = status === "authenticated" && !!session?.user?.id;
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [loadingChat, setLoadingChat] = useState(false);
  const initialized = useRef(false);

  // Refresh chat list
  const refreshList = useCallback(async () => {
    if (authed) {
      try {
        const res = await fetch("/api/chats");
        if (res.ok) {
          const data = await res.json();
          const summaries: ChatSummary[] = (data.chats || []).map((c: any) => ({
            id: c.id,
            title: c.title,
            mode: c.mode,
            model: c.model,
            pinned: c.pinned,
            updatedAt: c.updatedAt,
            messageCount: c._count?.messages ?? 0,
          }));
          setChats(summaries);
        }
      } catch {
        // ignore
      }
    } else {
      const local = loadLocalChats();
      const summaries: ChatSummary[] = Object.values(local)
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        .map((c) => ({
          id: c.id,
          title: c.title,
          mode: c.mode,
          model: c.model,
          pinned: c.pinned,
          updatedAt: c.updatedAt,
          messageCount: c.messages.length,
        }));
      setChats(summaries);
    }
    setLoadingList(false);
  }, [authed]);

  // Initial load + listen for local changes
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    refreshList();
  }, [refreshList]);

  useEffect(() => {
    if (!authed) {
      const handler = () => refreshList();
      window.addEventListener("gsap-lab:local-chats-updated", handler);
      window.addEventListener("storage", handler);
      return () => {
        window.removeEventListener("gsap-lab:local-chats-updated", handler);
        window.removeEventListener("storage", handler);
      };
    }
  }, [authed, refreshList]);

  // Create a new chat
  const createChat = useCallback(
    async (opts?: { title?: string; mode?: string; model?: string; temperature?: number }): Promise<string | null> => {
      if (authed) {
        try {
          const res = await fetch("/api/chats", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              title: opts?.title || "New chat",
              mode: opts?.mode,
              model: opts?.model,
              temperature: opts?.temperature,
            }),
          });
          if (!res.ok) return null;
          const data = await res.json();
          await refreshList();
          return data.chat.id as string;
        } catch {
          return null;
        }
      } else {
        const id = `local_${Math.random().toString(36).slice(2)}`;
        const now = new Date().toISOString();
        const chat: LocalChat = {
          id,
          title: opts?.title || "New chat",
          mode: opts?.mode || "artifact",
          model: opts?.model || "glm-5.2",
          temperature: opts?.temperature ?? 0.7,
          pinned: false,
          messages: [],
          artifacts: [],
          createdAt: now,
          updatedAt: now,
        };
        const all = loadLocalChats();
        all[id] = chat;
        saveLocalChats(all);
        await refreshList();
        return id;
      }
    },
    [authed, refreshList]
  );

  // Load a chat by id
  const loadChat = useCallback(
    async (id: string): Promise<{
      id: string;
      title: string;
      mode: string;
      model: string;
      temperature: number;
      messages: MessageItem[];
      artifact: ArtifactItem | null;
      versions: ArtifactVersion[];
      skillFiles: SkillFile[];
    } | null> => {
      setLoadingChat(true);
      try {
        if (authed) {
          const res = await fetch(`/api/chats/${id}`);
          if (!res.ok) return null;
          const data = await res.json();
          const s = data.chat as ServerChat;
          const art = toArtifactState(s);
          return {
            id: s.id,
            title: s.title,
            mode: s.mode,
            model: s.model,
            temperature: s.temperature,
            messages: toMessageItems(s),
            artifact: art.artifact,
            versions: art.versions,
            skillFiles: art.skillFiles,
          };
        } else {
          const local = loadLocalChats();
          const s = local[id];
          if (!s) return null;
          const art = toArtifactState(s);
          return {
            id: s.id,
            title: s.title,
            mode: s.mode,
            model: s.model,
            temperature: s.temperature,
            messages: toMessageItems(s),
            artifact: art.artifact,
            versions: art.versions,
            skillFiles: art.skillFiles,
          };
        }
      } finally {
        setLoadingChat(false);
      }
    },
    [authed]
  );

  // Save (append messages + upsert artifact + optional version)
  const saveChat = useCallback(
    async (id: string, payload: SaveChatPayload): Promise<void> => {
      if (authed) {
        try {
          await fetch(`/api/chats/${id}/save`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              title: payload.title,
              messages: payload.messages.map((m) => ({
                role: m.role,
                content: m.content,
                reasoning: m.reasoning ?? null,
                image: m.image ?? null,
                model: m.model ?? null,
                inputTokens: m.inputTokens ?? 0,
                outputTokens: m.outputTokens ?? 0,
              })),
              artifact: payload.artifact
                ? {
                    title: payload.artifact.title,
                    language: payload.artifact.language,
                    code: payload.artifact.code,
                    skillFiles: payload.artifact.skillFiles
                      ? JSON.stringify(payload.artifact.skillFiles)
                      : null,
                  }
                : undefined,
              newVersion: payload.newVersion,
            }),
          });
          await refreshList();
        } catch {
          // ignore
        }
      } else {
        const all = loadLocalChats();
        const s = all[id];
        if (!s) return;
        for (const m of payload.messages) {
          s.messages.push({
            id: `local_msg_${Math.random().toString(36).slice(2)}`,
            role: m.role,
            content: m.content,
            reasoning: m.reasoning ?? null,
            image: m.image ?? null,
            model: m.model ?? null,
            inputTokens: m.inputTokens ?? 0,
            outputTokens: m.outputTokens ?? 0,
            createdAt: new Date().toISOString(),
          });
        }
        if (payload.artifact) {
          const existing = s.artifacts[0];
          const skillFilesStr = payload.artifact.skillFiles
            ? JSON.stringify(payload.artifact.skillFiles)
            : null;
          if (existing) {
            existing.title = payload.artifact.title;
            existing.language = payload.artifact.language;
            existing.code = payload.artifact.code;
            existing.skillFiles = skillFilesStr;
            existing.updatedAt = new Date().toISOString();
            if (payload.newVersion) {
              existing.versions.push({
                id: `local_ver_${Math.random().toString(36).slice(2)}`,
                title: payload.artifact.title,
                language: payload.artifact.language,
                code: payload.artifact.code,
                skillFiles: skillFilesStr,
                createdAt: new Date().toISOString(),
              });
            }
          } else {
            s.artifacts.push({
              id: `local_art_${Math.random().toString(36).slice(2)}`,
              title: payload.artifact.title,
              language: payload.artifact.language,
              code: payload.artifact.code,
              skillFiles: skillFilesStr,
              isPublic: false,
              shareId: null,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              versions: [
                {
                  id: `local_ver_${Math.random().toString(36).slice(2)}`,
                  title: payload.artifact.title,
                  language: payload.artifact.language,
                  code: payload.artifact.code,
                  skillFiles: skillFilesStr,
                  createdAt: new Date().toISOString(),
                },
              ],
            });
          }
        }
        if (payload.title) s.title = payload.title;
        s.updatedAt = new Date().toISOString();
        all[id] = s;
        saveLocalChats(all);
        await refreshList();
      }
    },
    [authed, refreshList]
  );

  // Rename chat
  const renameChat = useCallback(
    async (id: string, title: string): Promise<void> => {
      if (authed) {
        await fetch(`/api/chats/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title }),
        });
        await refreshList();
      } else {
        const all = loadLocalChats();
        if (all[id]) {
          all[id].title = title;
          saveLocalChats(all);
        }
        await refreshList();
      }
    },
    [authed, refreshList]
  );

  // Delete chat
  const deleteChat = useCallback(
    async (id: string): Promise<void> => {
      if (authed) {
        await fetch(`/api/chats/${id}`, { method: "DELETE" });
        await refreshList();
      } else {
        const all = loadLocalChats();
        delete all[id];
        saveLocalChats(all);
        await refreshList();
      }
    },
    [authed, refreshList]
  );

  // Toggle public sharing (authed only — guests can't share publicly)
  const togglePublic = useCallback(
    async (artifactId: string, isPublic: boolean): Promise<{ shareId?: string } | null> => {
      if (!authed) return null;
      try {
        const res = await fetch(`/api/artifacts/${artifactId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isPublic }),
        });
        if (!res.ok) return null;
        const data = await res.json();
        return { shareId: data.artifact.shareId ?? undefined };
      } catch {
        return null;
      }
    },
    [authed]
  );

  return {
    authed,
    session,
    chats,
    loadingList,
    currentChatId,
    setCurrentChatId,
    loadingChat,
    refreshList,
    createChat,
    loadChat,
    saveChat,
    renameChat,
    deleteChat,
    togglePublic,
  };
}
