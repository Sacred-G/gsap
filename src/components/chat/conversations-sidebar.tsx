"use client";

import { useMemo, useState } from "react";
import {
  MessageSquarePlus,
  Search,
  Trash2,
  Pencil,
  Check,
  X,
  Sparkles,
  MessageSquare,
  Pin,
  PinOff,
} from "lucide-react";
import type { ChatSummary } from "@/hooks/use-chat-persistence";
import type { ChatMode } from "@/lib/chat-types";
import { cn } from "@/lib/utils";

interface Props {
  chats: ChatSummary[];
  currentChatId: string | null;
  loading: boolean;
  authed: boolean;
  onSelect: (id: string) => void;
  onNew: () => void;
  onRename: (id: string, title: string) => void;
  onDelete: (id: string) => void;
  onTogglePin?: (id: string) => void;
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "now";
  if (min < 60) return `${min}m`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h`;
  const day = Math.floor(hr / 24);
  if (day < 30) return `${day}d`;
  return new Date(iso).toLocaleDateString();
}

function modeColor(mode: string): string {
  if (mode === "prompt") return "text-amber-400";
  if (mode === "skill") return "text-rose-400";
  return "text-cyan-400";
}

export function ConversationsSidebar({
  chats,
  currentChatId,
  loading,
  authed,
  onSelect,
  onNew,
  onRename,
  onDelete,
}: Props) {
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editVal, setEditVal] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? chats.filter((c) => c.title.toLowerCase().includes(q)) : chats;
    return [...list].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [chats, query]);

  const startEdit = (c: ChatSummary) => {
    setEditingId(c.id);
    setEditVal(c.title);
  };
  const commitEdit = () => {
    if (editingId && editVal.trim()) onRename(editingId, editVal.trim());
    setEditingId(null);
  };

  return (
    <div className="flex h-full flex-col bg-[#08080b]">
      {/* Header */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-white/5 px-3">
        <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
          {authed ? "Cloud Chats" : "Local Chats"}
        </span>
        <button
          onClick={onNew}
          title="New chat"
          className="flex h-6 w-6 items-center justify-center rounded-md bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 transition-colors cursor-pointer border border-cyan-500/20"
        >
          <MessageSquarePlus className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Search */}
      <div className="relative px-2.5 py-2 border-b border-white/5">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-3 w-3 text-zinc-600" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search chats..."
          className="w-full bg-zinc-950 border border-white/5 rounded-lg pl-6 pr-2 py-1.5 text-[11px] text-zinc-300 placeholder-zinc-700 focus:outline-none focus:border-cyan-500/40"
        />
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {loading ? (
          <div className="px-3 py-6 text-center text-[11px] text-zinc-600">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="px-3 py-8 text-center">
            <MessageSquare className="h-6 w-6 mx-auto mb-2 text-zinc-700" />
            <p className="text-[11px] text-zinc-600">
              {query ? "No matches" : "No chats yet"}
            </p>
            {!query && (
              <button
                onClick={onNew}
                className="mt-3 text-[10px] font-bold text-cyan-400 hover:text-cyan-300 cursor-pointer"
              >
                + Start a new chat
              </button>
            )}
          </div>
        ) : (
          <div className="py-1">
            {filtered.map((c) => {
              const isActive = c.id === currentChatId;
              const isEditing = editingId === c.id;
              return (
                <div
                  key={c.id}
                  className={cn(
                    "group relative mx-1.5 mb-0.5 rounded-lg border transition-colors cursor-pointer",
                    isActive
                      ? "bg-cyan-950/30 border-cyan-500/30"
                      : "bg-transparent border-transparent hover:bg-white/5"
                  )}
                  onClick={() => !isEditing && onSelect(c.id)}
                >
                  <div className="flex items-center gap-2 px-2.5 py-2">
                    {c.pinned && <Pin className="h-2.5 w-2.5 text-amber-400 shrink-0" />}
                    {isEditing ? (
                      <input
                        autoFocus
                        value={editVal}
                        onChange={(e) => setEditVal(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") commitEdit();
                          if (e.key === "Escape") setEditingId(null);
                        }}
                        onClick={(e) => e.stopPropagation()}
                        className="flex-1 bg-zinc-950 border border-cyan-500/40 rounded px-1.5 py-0.5 text-[11px] text-zinc-200 focus:outline-none"
                      />
                    ) : (
                      <span
                        className={cn(
                          "flex-1 truncate text-[11px] font-semibold",
                          isActive ? "text-cyan-300" : "text-zinc-300"
                        )}
                      >
                        {c.title}
                      </span>
                    )}
                    {!isEditing && (
                      <span className="text-[9px] font-mono text-zinc-600 shrink-0">
                        {timeAgo(c.updatedAt)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between px-2.5 pb-1.5">
                    {isEditing ? (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            commitEdit();
                          }}
                          className="flex h-5 w-5 items-center justify-center rounded text-cyan-400 hover:bg-cyan-500/10 cursor-pointer"
                        >
                          <Check className="h-3 w-3" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingId(null);
                          }}
                          className="flex h-5 w-5 items-center justify-center rounded text-zinc-500 hover:bg-white/5 cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <span className={cn("text-[9px] font-bold uppercase", modeColor(c.mode))}>
                          {c.mode}
                        </span>
                        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              startEdit(c);
                            }}
                            title="Rename"
                            className="flex h-5 w-5 items-center justify-center rounded text-zinc-500 hover:text-zinc-200 hover:bg-white/5 cursor-pointer"
                          >
                            <Pencil className="h-2.5 w-2.5" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (confirm(`Delete "${c.title}"? This cannot be undone.`)) {
                                onDelete(c.id);
                              }
                            }}
                            title="Delete"
                            className="flex h-5 w-5 items-center justify-center rounded text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                          >
                            <Trash2 className="h-2.5 w-2.5" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer status */}
      <div className="shrink-0 border-t border-white/5 px-3 py-2">
        {authed ? (
          <div className="flex items-center gap-1.5 text-[10px] text-cyan-400">
            <Sparkles className="h-3 w-3" />
            <span className="font-bold">Synced</span>
            <span className="text-zinc-600 ml-auto">{chats.length} chats</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-[10px] text-zinc-500">
            <span className="font-bold">Guest mode</span>
            <span className="text-zinc-600 ml-auto">Local only</span>
          </div>
        )}
      </div>
    </div>
  );
}
