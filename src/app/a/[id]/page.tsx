"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Zap, Sparkles, ArrowLeft, Copy, Check, Download, Share2, Lock } from "lucide-react";
import Editor from "@monaco-editor/react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import type { SkillFile } from "@/lib/chat-types";

interface SharedArtifact {
  id: string;
  title: string;
  language: string;
  code: string;
  skillFiles: string | null;
  isPublic: boolean;
  shareId: string | null;
  versions: Array<{
    id: string;
    title: string;
    language: string;
    code: string;
    skillFiles: string | null;
    createdAt: string;
  }>;
}

const langFromPath = (path: string): string => {
  const ext = path.split(".").pop()?.toLowerCase() || "";
  switch (ext) {
    case "md": case "markdown": return "markdown";
    case "json": return "json";
    case "yaml": case "yml": return "yaml";
    case "py": return "python";
    case "sh": case "bash": return "bash";
    case "ts": case "tsx": return "typescript";
    case "js": case "mjs": case "jsx": return "javascript";
    case "html": return "html";
    case "css": return "css";
    default: return "markdown";
  }
};

const toMonacoLang = (lang: string): string => {
  switch ((lang || "").toLowerCase()) {
    case "tsx": case "ts": return "typescript";
    case "jsx": case "js": case "mjs": return "javascript";
    case "py": return "python";
    case "sh": case "bash": return "shell";
    case "yml": return "yaml";
    case "md": return "markdown";
    default: return lang || "plaintext";
  }
};

export default function SharedArtifactPage() {
  const params = useParams<{ id: string }>();
  const { toast } = useToast();
  const [artifact, setArtifact] = useState<SharedArtifact | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [view, setView] = useState<"preview" | "code">("preview");
  const [activeFile, setActiveFile] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!params?.id) return;
    (async () => {
      try {
        const res = await fetch(`/api/artifacts/${params.id}?share=1`);
        if (!res.ok) {
          setNotFound(true);
          return;
        }
        const data = await res.json();
        setArtifact(data.artifact);
        const files: SkillFile[] = data.artifact.skillFiles ? JSON.parse(data.artifact.skillFiles) : [];
        if (files.length > 0) {
          const entry = files.find((f) => f.path.toUpperCase() === "SKILL.MD") || files[0];
          setActiveFile(entry.path);
        }
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    })();
  }, [params?.id]);

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[#060608] text-zinc-400">
        <Sparkles className="h-8 w-8 animate-pulse text-cyan-400" />
      </div>
    );
  }

  if (notFound || !artifact) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#060608] text-zinc-300 gap-4">
        <Lock className="h-10 w-10 text-zinc-700" />
        <h1 className="text-xl font-bold">Artifact not found</h1>
        <p className="text-sm text-zinc-500">This artifact is private or has been deleted.</p>
        <Link href="/chat">
          <Button variant="outline" size="sm" className="border-white/10 bg-white/5">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to chat
          </Button>
        </Link>
      </div>
    );
  }

  const files: SkillFile[] = artifact.skillFiles ? JSON.parse(artifact.skillFiles) : [];
  const currentFile = activeFile ? files.find((f) => f.path === activeFile) : null;
  const displayTitle = currentFile?.path || artifact.title;
  const displayCode = currentFile?.content ?? artifact.code;
  const displayLang = currentFile?.language ?? artifact.language;

  const handleCopy = () => {
    navigator.clipboard.writeText(displayCode).then(() => {
      setCopied(true);
      toast({ title: "Copied!", description: "Code copied to clipboard." });
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleCopyShareLink = () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    navigator.clipboard.writeText(url).then(() => {
      toast({ title: "Link copied!", description: "Share this URL with anyone." });
    });
  };

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#060608] text-zinc-100">
      {/* Header */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-white/5 bg-[#070709]/80 px-6 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <Link href="/" className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500 text-[#070709]">
            <Zap className="h-4 w-4 fill-current" />
          </Link>
          <div className="flex flex-col leading-none">
            <span className="text-xs font-black tracking-wider uppercase text-zinc-100">
              {artifact.title}
            </span>
            <span className="text-[9px] text-zinc-500 mt-0.5">Shared artifact · {artifact.language}</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="outline" onClick={handleCopyShareLink} className="h-7 gap-1 text-[10px] font-bold border-white/5 bg-white/5">
            <Share2 className="h-3 w-3" /> Copy link
          </Button>
          <Link href="/chat">
            <Button size="sm" variant="outline" className="h-7 gap-1 text-[10px] font-bold border-white/5 bg-white/5">
              <ArrowLeft className="h-3 w-3" /> Open chat
            </Button>
          </Link>
        </div>
      </header>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {files.length > 0 && (
          <aside className="w-[200px] shrink-0 overflow-y-auto border-r border-white/5 bg-[#08080b] py-2">
            <div className="px-3 pb-1.5 text-[9px] font-bold uppercase tracking-widest text-zinc-600">
              Skill Files
            </div>
            {files.map((f) => {
              const name = f.path.split("/").pop();
              const isActive = f.path === activeFile;
              return (
                <button
                  key={f.path}
                  onClick={() => setActiveFile(f.path)}
                  className={`w-full truncate px-3 py-1 text-left text-[11px] font-medium transition-colors cursor-pointer ${
                    isActive
                      ? "bg-cyan-950/30 text-cyan-300 border-l-2 border-cyan-500"
                      : "text-zinc-400 hover:text-zinc-200 hover:bg-white/5 border-l-2 border-transparent"
                  }`}
                >
                  {name}
                </button>
              );
            })}
          </aside>
        )}

        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Toolbar */}
          <div className="flex h-10 shrink-0 items-center justify-between border-b border-white/5 bg-[#09090c] px-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-zinc-200 truncate max-w-[200px]">{displayTitle}</span>
              <span className="rounded bg-zinc-900 border border-white/5 px-1.5 py-0.5 text-[9px] font-mono font-semibold text-zinc-500 uppercase">
                {displayLang}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="flex items-center bg-zinc-950 border border-white/5 rounded-lg overflow-hidden">
                <button
                  onClick={() => setView("preview")}
                  className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider cursor-pointer ${
                    view === "preview" ? "bg-cyan-950/40 text-cyan-400" : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  Preview
                </button>
                <button
                  onClick={() => setView("code")}
                  className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider cursor-pointer ${
                    view === "code" ? "bg-cyan-950/40 text-cyan-400" : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  Code
                </button>
              </div>
              <Button size="sm" variant="outline" onClick={handleCopy} className="h-7 gap-1 text-[10px] font-bold border-white/5 bg-white/5">
                {copied ? <Check className="h-3 w-3 text-cyan-400" /> : <Copy className="h-3 w-3" />}
                Copy
              </Button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-hidden">
            {view === "code" ? (
              <Editor
                height="100%"
                language={toMonacoLang(displayLang)}
                theme="vs-dark"
                value={displayCode}
                options={{
                  readOnly: true,
                  minimap: { enabled: false },
                  fontSize: 13,
                  automaticLayout: true,
                  scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
                }}
              />
            ) : (
              <div className="h-full overflow-y-auto scrollbar-thin p-6 md:p-8">
                <div className="artifact-preview max-w-none">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      code: ({ className, children, ...props }) => {
                        const match = /language-(\w+)/.exec(className || "");
                        const codeString = String(children).replace(/\n$/, "");
                        if (match) {
                          return (
                            <div className="relative my-4 rounded-xl overflow-hidden border border-white/5 bg-[#0d0d12]">
                              <div className="flex items-center justify-between px-4 py-2 bg-zinc-950 border-b border-white/5">
                                <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-zinc-500">{match[1]}</span>
                              </div>
                              <SyntaxHighlighter
                                style={oneDark}
                                language={match[1]}
                                PreTag="div"
                                customStyle={{ margin: 0, padding: "16px", fontSize: "13px", background: "transparent", borderRadius: 0 }}
                              >
                                {codeString}
                              </SyntaxHighlighter>
                            </div>
                          );
                        }
                        return (
                          <code className="bg-zinc-800/80 text-cyan-300 text-[12px] font-mono px-1.5 py-0.5 rounded-md border border-white/5" {...props}>
                            {children}
                          </code>
                        );
                      },
                    }}
                  >
                    {displayCode}
                  </ReactMarkdown>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
