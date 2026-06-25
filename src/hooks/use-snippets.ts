"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";

export interface Snippet {
  id: string;
  title: string;
  language: string;
  code: string;
  tags: string;
  source: string;
  createdAt: string;
  updatedAt: string;
}

const LS_KEY = "gsap-lab:local-snippets";

function loadLocal(): Snippet[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? (JSON.parse(raw) as Snippet[]) : [];
  } catch {
    return [];
  }
}

function saveLocal(snippets: Snippet[]) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(snippets));
    window.dispatchEvent(new CustomEvent("gsap-lab:snippets-updated"));
  } catch {
    // ignore
  }
}

export function useSnippets() {
  const { data: session, status } = useSession();
  const authed = status === "authenticated" && !!session?.user?.id;
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (authed) {
      try {
        const res = await fetch("/api/snippets");
        if (res.ok) {
          const data = await res.json();
          setSnippets(data.snippets);
        }
      } catch {
        // ignore
      }
    } else {
      // Defer to a microtask so setState is not synchronous in the caller.
      const local = loadLocal();
      Promise.resolve(local).then((s) => setSnippets(s));
    }
  }, [authed]);

  const initialized = useRef(false);
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    let active = true;
    // setState runs inside a .finally callback (async), not synchronously.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh().finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [refresh]);

  useEffect(() => {
    if (!authed) {
      const handler = () => refresh();
      window.addEventListener("gsap-lab:snippets-updated", handler);
      window.addEventListener("storage", handler);
      return () => {
        window.removeEventListener("gsap-lab:snippets-updated", handler);
        window.removeEventListener("storage", handler);
      };
    }
  }, [authed, refresh]);

  const addSnippet = useCallback(
    async (input: { title: string; language: string; code: string; tags?: string; source?: string }): Promise<Snippet | null> => {
      if (authed) {
        try {
          const res = await fetch("/api/snippets", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              title: input.title,
              language: input.language,
              code: input.code,
              tags: input.tags || "",
              source: input.source || "chat",
            }),
          });
          if (!res.ok) return null;
          const data = await res.json();
          await refresh();
          return data.snippet;
        } catch {
          return null;
        }
      } else {
        const snip: Snippet = {
          id: `local_snip_${Math.random().toString(36).slice(2)}`,
          title: input.title,
          language: input.language,
          code: input.code,
          tags: input.tags || "",
          source: input.source || "chat",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        const all = loadLocal();
        all.unshift(snip);
        saveLocal(all);
        await refresh();
        return snip;
      }
    },
    [authed, refresh]
  );

  const updateSnippet = useCallback(
    async (id: string, patch: Partial<Pick<Snippet, "title" | "code" | "language" | "tags">>): Promise<boolean> => {
      if (authed) {
        try {
          const res = await fetch(`/api/snippets/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(patch),
          });
          if (!res.ok) return false;
          await refresh();
          return true;
        } catch {
          return false;
        }
      } else {
        const all = loadLocal();
        const idx = all.findIndex((s) => s.id === id);
        if (idx < 0) return false;
        all[idx] = { ...all[idx], ...patch, updatedAt: new Date().toISOString() };
        saveLocal(all);
        await refresh();
        return true;
      }
    },
    [authed, refresh]
  );

  const deleteSnippet = useCallback(
    async (id: string): Promise<boolean> => {
      if (authed) {
        try {
          const res = await fetch(`/api/snippets/${id}`, { method: "DELETE" });
          if (!res.ok) return false;
          await refresh();
          return true;
        } catch {
          return false;
        }
      } else {
        const all = loadLocal().filter((s) => s.id !== id);
        saveLocal(all);
        await refresh();
        return true;
      }
    },
    [authed, refresh]
  );

  return {
    authed,
    snippets,
    loading,
    refresh,
    addSnippet,
    updateSnippet,
    deleteSnippet,
  };
}
