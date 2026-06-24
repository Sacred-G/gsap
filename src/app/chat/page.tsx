"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { 
  Zap, 
  Sparkles, 
  Send, 
  Image as ImageIcon, 
  Trash2, 
  Copy, 
  Check, 
  Download, 
  ArrowLeft, 
  Code2,
  FileText,
  FileCode,
  Wrench,
  Eye,
  Pen
} from "lucide-react";
import Editor from "@monaco-editor/react";
import JSZip from "jszip";
import { FolderArchive, File as FileIcon, Folder } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { 
  ResizablePanelGroup, 
  ResizablePanel, 
  ResizableHandle 
} from "@/components/ui/resizable";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface MessageItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  image?: string; // base64 representation of attached image
  thinkingTime?: number;
}

interface ArtifactItem {
  title: string;
  language: string;
  code: string;
}

interface SkillFile {
  path: string;       // e.g. "references/patterns.md"
  language: string;   // monaco/highlighter language id
  content: string;
}

// Infer a syntax-highlighting language id from a file path's extension
const langFromPath = (path: string): string => {
  const ext = path.split(".").pop()?.toLowerCase() || "";
  switch (ext) {
    case "md":
    case "markdown": return "markdown";
    case "json": return "json";
    case "yaml":
    case "yml": return "yaml";
    case "py": return "python";
    case "sh":
    case "bash": return "bash";
    case "ts": return "typescript";
    case "tsx": return "typescript";
    case "js":
    case "mjs": return "javascript";
    case "jsx": return "javascript";
    case "html": return "html";
    case "css": return "css";
    case "txt": return "plaintext";
    default: return "markdown";
  }
};

// Parse an assistant reply containing "=== FILE: path ===" markers into a
// multi-file skill bundle. Returns null when no markers are present so callers
// can fall back to single-code-block extraction.
const extractSkillBundle = (text: string): SkillFile[] | null => {
  const markerRe = /^[ \t]*===\s*FILE:\s*(.+?)\s*===[ \t]*$/gm;
  const matches = [...text.matchAll(markerRe)];
  if (matches.length === 0) return null;

  const files: SkillFile[] = [];
  for (let i = 0; i < matches.length; i++) {
    const path = matches[i][1].trim().replace(/^\/+/, "");
    const start = (matches[i].index ?? 0) + matches[i][0].length;
    const end = i + 1 < matches.length ? matches[i + 1].index ?? text.length : text.length;
    let content = text.slice(start, end).trim();
    // Tolerate models that wrap each file body in a single code fence
    const fenced = content.match(/^```[\w-]*\n([\s\S]*?)\n```$/);
    if (fenced) content = fenced[1];
    if (path) files.push({ path, language: langFromPath(path), content });
  }
  return files.length > 0 ? files : null;
};

const PROMPT_CREATOR_SYSTEM = `You are an elite prompt engineer and system architect.
Your task is to help the user build highly optimized system prompts, .cursorrules configurations, or developer briefs.
Explain your choices briefly in the chat.
BUT, you MUST write the final completed prompt template inside a single standard markdown code block (using \`\`\` or \`\`\`markdown) so that the user's interface can automatically parse it and load it into their Artifact code panel on the right side.`;

const SKILL_CREATOR_SYSTEM = `You are a professional AI Agent Skill architect who designs Claude-style "Agent Skills".

A Skill is a FOLDER of files, not a single document. It always contains a top-level SKILL.md with YAML frontmatter (name, description) followed by markdown instructions, and it MAY contain supporting files and folders for more in-depth skills:
- references/  -> in-depth reference docs the agent loads on demand (API details, patterns, schemas, examples)
- scripts/     -> runnable helper scripts (python, bash, node)
- assets/      -> templates or static files the skill uses

Keep SKILL.md concise and high-signal. Push long, detailed material into reference files and link to them from SKILL.md using relative paths (e.g. "See references/patterns.md"). Create as many reference/script files as the skill genuinely needs for depth.

OUTPUT FORMAT — you MUST emit EACH file of the skill as its own block using this EXACT marker syntax, so the interface can reconstruct the folder tree:

=== FILE: SKILL.md ===
---
name: example-skill
description: One sentence describing exactly when this skill should be used.
---
# Example Skill
High-level instructions go here.
See references/patterns.md for advanced patterns.

=== FILE: references/patterns.md ===
# Advanced Patterns
Detailed reference material goes here.

=== FILE: scripts/run.py ===
print("hello")

Rules:
- ALWAYS start with the SKILL.md file.
- Use forward slashes for folders. Do NOT wrap the file bodies in extra markdown code fences — put the raw file content directly after each marker line.
- Briefly explain the skill's folder structure in the chat BEFORE emitting the file blocks.`;

export default function ChatPage() {
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);
  
  // App states
  const [mode, setMode] = useState<"prompt" | "skill">("prompt");
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [inputVal, setInputVal] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Artifact states
  const [artifact, setArtifact] = useState<ArtifactItem | null>(null);
  const [artifactTitle, setArtifactTitle] = useState("");
  const [artifactLang, setArtifactLang] = useState("markdown");
  const [artifactCode, setArtifactCode] = useState("");
  const [artifactView, setArtifactView] = useState<"preview" | "code">("preview");

  // Multi-file skill bundle (Skill Creator mode)
  const [skillFiles, setSkillFiles] = useState<SkillFile[]>([]);
  const [activeFilePath, setActiveFilePath] = useState<string | null>(null);
  
  const [copied, setCopied] = useState(false);
  const [copiedMd, setCopiedMd] = useState(false);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
    // Seed initial assistant greeting
    setMessages([
      {
        id: "seed-greet",
        role: "assistant",
        content: "Hello! I am your Z.AI Assistant. I can help you design custom developer prompts, `.cursorrules`, or full **Agent Skills** — complete with a `SKILL.md`, `references/` folder, and `scripts/` for more in-depth skills. Attach mockups, code snippets, or describe your needs, and I'll generate the prompt or skill bundle for you."
      }
    ]);
  }, []);

  // Sync manual edits back to the artifact code
  useEffect(() => {
    if (artifact) {
      setArtifactCode(artifact.code);
      setArtifactLang(artifact.language);
      setArtifactTitle(artifact.title);
    } else {
      setArtifactCode("");
      setArtifactTitle("");
    }
  }, [artifact]);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isGenerating]);

  // Build a markdown string wrapping the artifact code in fences
  const getArtifactAsMarkdown = useCallback(() => {
    if (!artifactCode) return "";
    return `# ${artifactTitle || "Artifact"}\n\n\`\`\`${artifactLang}\n${artifactCode}\n\`\`\`\n`;
  }, [artifactCode, artifactTitle, artifactLang]);

  // Determine what to render inside the preview pane — if the content is
  // already markdown-like (headings, lists, paragraphs) render it directly.
  // Otherwise wrap it in a code block so it gets syntax-highlighted.
  const getPreviewContent = useCallback(() => {
    if (!artifactCode) return "";
    const looksLikeMarkdown = /^(#{1,6}\s|\*\*|\-\s|\d+\.\s|>\s)/m.test(artifactCode);
    if (artifactLang === "markdown" || artifactLang === "md" || looksLikeMarkdown) {
      return artifactCode;
    }
    // Wrap non-markdown content in a code block for highlighting
    return `\`\`\`${artifactLang}\n${artifactCode}\n\`\`\``;
  }, [artifactCode, artifactLang]);

  // Load a skill bundle into the artifact panel and select its entry file
  const loadSkillBundle = useCallback((files: SkillFile[]) => {
    setSkillFiles(files);
    const entry = files.find((f) => f.path.toUpperCase() === "SKILL.MD") || files[0];
    setActiveFilePath(entry.path);
    setArtifact({ title: entry.path, language: entry.language, code: entry.content });
  }, []);

  // Switch which file of the bundle is shown in the preview/editor
  const selectFile = useCallback((path: string) => {
    const file = skillFiles.find((f) => f.path === path);
    if (!file) return;
    setActiveFilePath(path);
    setArtifact({ title: file.path, language: file.language, code: file.content });
  }, [skillFiles]);

  // Persist editor edits back into the active file of the bundle
  const handleEditorChange = useCallback((value: string) => {
    const v = value || "";
    setArtifactCode(v);
    if (activeFilePath) {
      setSkillFiles((prev) =>
        prev.map((f) => (f.path === activeFilePath ? { ...f, content: v } : f))
      );
    }
  }, [activeFilePath]);

  // Group bundle files by their top-level folder for the tree sidebar
  const groupedFiles = useCallback(() => {
    const groups: Record<string, SkillFile[]> = {};
    for (const f of skillFiles) {
      const slash = f.path.indexOf("/");
      const dir = slash === -1 ? "" : f.path.slice(0, f.path.lastIndexOf("/"));
      (groups[dir] ||= []).push(f);
    }
    return groups;
  }, [skillFiles]);

  // Download the entire skill bundle as a .zip preserving the folder structure
  const handleDownloadZip = useCallback(async () => {
    if (skillFiles.length === 0) return;
    const zip = new JSZip();
    // Root folder named after the skill (derived from SKILL.md name or title)
    const skillMd = skillFiles.find((f) => f.path.toUpperCase() === "SKILL.MD");
    const nameMatch = skillMd?.content.match(/^name:\s*(.+)$/m);
    const root = (nameMatch?.[1] || artifactTitle || "skill")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, "-")
      .replace(/^-+|-+$/g, "") || "skill";
    for (const f of skillFiles) {
      zip.file(`${root}/${f.path}`, f.content);
    }
    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${root}.zip`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast({ title: "Skill Downloaded", description: `Saved ${root}.zip (${skillFiles.length} files).` });
  }, [skillFiles, artifactTitle, toast]);

  const closeArtifact = useCallback(() => {
    setArtifact(null);
    setSkillFiles([]);
    setActiveFilePath(null);
  }, []);

  if (!mounted) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[#070708] text-zinc-400">
        <div className="flex flex-col items-center gap-3">
          <Zap className="h-10 w-10 animate-pulse text-cyan-400" />
          <span className="text-sm font-semibold tracking-wider uppercase text-zinc-500">Loading AI Workspace...</span>
        </div>
      </div>
    );
  }

  // Regex to extract the first code block inside ``` fences
  const extractArtifact = (text: string): ArtifactItem | null => {
    const regex = /```(\w*)\n([\s\S]*?)```/;
    const match = text.match(regex);
    if (match) {
      const language = match[1] || "markdown";
      const code = match[2].trim();
      const defaultTitle = mode === "prompt" ? "Custom Prompt Artifact" : "Agent Skill Schema";
      return { title: defaultTitle, language, code };
    }
    return null;
  };

  // Convert uploaded image to base64
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid File Type",
        description: "Please select an image file.",
        variant: "destructive"
      });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setSelectedImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleTriggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSendMessage = async () => {
    if (!inputVal.trim() && !selectedImage) return;

    const userMsgId = Math.random().toString();
    const userMsgText = inputVal.trim();
    const attachedImage = selectedImage;

    const newMsg: MessageItem = {
      id: userMsgId,
      role: "user",
      content: userMsgText || "Analyze this design mockup.",
      image: attachedImage || undefined
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputVal("");
    setSelectedImage(null);
    setIsGenerating(true);

    try {
      // Build conversation history
      const formattedHistory = [
        { 
          role: "system", 
          content: mode === "prompt" ? PROMPT_CREATOR_SYSTEM : SKILL_CREATOR_SYSTEM 
        }
      ];

      messages.forEach((m) => {
        if (m.image) {
          formattedHistory.push({
            role: m.role,
            content: [
              { type: "text", text: m.content },
              { type: "image_url", image_url: { url: m.image } }
            ] as any
          });
        } else {
          formattedHistory.push({
            role: m.role,
            content: m.content
          });
        }
      });

      // Add the active user message
      if (attachedImage) {
        formattedHistory.push({
          role: "user",
          content: [
            { type: "text", text: userMsgText || "Analyze this design mockup and generate a prompt or schema based on it." },
            { type: "image_url", image_url: { url: attachedImage } }
          ] as any
        });
      } else {
        formattedHistory.push({
          role: "user",
          content: userMsgText
        });
      }

      // Check if image is present to toggle vision model
      const targetModel = attachedImage ? "glm-5v-turbo" : "glm-5.2";

      const response = await fetch("/api/glm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: targetModel,
          messages: formattedHistory,
          temperature: 0.7
        })
      });

      if (!response.ok) {
        throw new Error("Failed to fetch response from proxy route");
      }

      const data = await response.json();
      const assistantReply = data.choices[0]?.message?.content || "";

      // Append assistant reply
      setMessages((prev) => [
        ...prev,
        {
          id: Math.random().toString(),
          role: "assistant",
          content: assistantReply
        }
      ]);

      // In skill mode, first try to parse a multi-file skill bundle
      // (SKILL.md + references/ + scripts/). Fall back to single-block parsing.
      const bundle = mode === "skill" ? extractSkillBundle(assistantReply) : null;
      if (bundle && bundle.length > 0) {
        loadSkillBundle(bundle);
        toast({
          title: "Skill Bundle Created!",
          description: `${bundle.length} file${bundle.length > 1 ? "s" : ""} loaded into the skill workspace.`,
        });
      } else {
        // Parse and load Artifact on the right side if codeblock is found
        const extracted = extractArtifact(assistantReply);
        if (extracted) {
          setSkillFiles([]);
          setActiveFilePath(null);
          setArtifact({
            title: mode === "prompt" ? "Unified System Prompt" : "Agent Tool Schema",
            language: extracted.language,
            code: extracted.code
          });
          toast({
            title: "Artifact Extracted!",
            description: "Structured prompt / skill has been loaded in the right panel.",
          });
        }
      }

    } catch (err: any) {
      console.error(err);
      toast({
        title: "Generation Failed",
        description: err.message || "Failed to communicate with Z.AI proxy route.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };



  const handleCopyRaw = () => {
    if (!artifactCode) return;
    navigator.clipboard.writeText(artifactCode).then(() => {
      setCopied(true);
      toast({
        title: "Copied!",
        description: "Raw artifact content copied to clipboard.",
      });
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleCopyAsMarkdown = () => {
    const md = getArtifactAsMarkdown();
    if (!md) return;
    navigator.clipboard.writeText(md).then(() => {
      setCopiedMd(true);
      toast({
        title: "Copied as Markdown!",
        description: "Artifact with markdown fencing copied to clipboard.",
      });
      setTimeout(() => setCopiedMd(false), 2000);
    });
  };

  const handleDownloadArtifact = () => {
    if (!artifactCode) return;
    const blob = new Blob([artifactCode], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    
    // Choose appropriate file extension
    const ext = artifactLang === "json" ? ".json" : artifactLang === "yaml" ? ".yaml" : ".md";
    const filename = (artifactTitle.toLowerCase().replace(/\s+/g, "-") || "artifact") + ext;
    
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Downloaded",
      description: `Saved as ${filename}`,
    });
  };

  const handleDownloadAsMarkdown = () => {
    const md = getArtifactAsMarkdown();
    if (!md) return;
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const filename = (artifactTitle.toLowerCase().replace(/\s+/g, "-") || "artifact") + ".md";
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast({
      title: "Downloaded as Markdown",
      description: `Saved as ${filename}`,
    });
  };

  const handleQuickTemplate = (text: string) => {
    setInputVal(text);
  };

  return (
    <div className="relative flex h-screen w-screen flex-col overflow-hidden bg-[#060608] text-zinc-100 antialiased">
      {/* Background gradients */}
      <div className="pointer-events-none absolute inset-0 z-0 opacity-10">
        <div className="absolute top-0 left-1/3 h-[500px] w-[500px] rounded-full bg-cyan-500/25 blur-[120px]" />
        <div className="absolute bottom-0 right-1/3 h-[500px] w-[500px] rounded-full bg-violet-600/15 blur-[150px]" />
      </div>

      {/* Header */}
      <header className="relative z-10 flex h-14 w-full shrink-0 items-center justify-between border-b border-white/5 bg-[#070709]/80 px-6 backdrop-blur-md">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2.5">
            <Link href="/" className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500 text-[#070709] transition-transform hover:scale-105 active:scale-95 shadow-[0_0_15px_rgba(6,182,212,0.4)]">
              <Zap className="h-4 w-4 fill-current" />
            </Link>
            <div className="flex flex-col leading-none">
              <span className="text-xs font-black tracking-wider uppercase text-zinc-100 flex items-center gap-1.5">
                GSAP Lab <span className="rounded bg-cyan-950 px-1.5 py-0.5 text-[8px] font-semibold text-cyan-400 border border-cyan-850">AI Copilot</span>
              </span>
              <span className="text-[9px] text-zinc-500 mt-0.5">Prompt & Skill Creator</span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex items-center gap-2">
          <Link href="/" className="flex items-center gap-1 text-[11px] font-semibold text-zinc-400 hover:text-zinc-200 bg-white/5 border border-white/5 px-2.5 py-1 rounded-lg transition-colors">
            <ArrowLeft className="h-3 w-3" />
            Library
          </Link>
          <Link href="/playground" className="text-[11px] font-semibold text-[var(--accent-cyan)] hover:text-cyan-400 transition-colors px-2.5 py-1 hover:bg-cyan-95/20 rounded-lg">
            Playground
          </Link>
          <Link href="/motion" className="text-[11px] font-semibold text-[var(--accent-rose)] hover:text-rose-400 transition-colors px-2.5 py-1 hover:bg-rose-95/20 rounded-lg">
            Motion
          </Link>
          <Link href="/css" className="text-[11px] font-semibold text-[var(--accent-violet)] hover:text-violet-400 transition-colors px-2.5 py-1 hover:bg-violet-95/20 rounded-lg">
            CSS Effects
          </Link>
        </nav>
      </header>

      {/* Main split viewport */}
      <main className="relative z-10 flex flex-1 w-full overflow-hidden">
        <ResizablePanelGroup direction="horizontal">
          
          {/* Left panel: Multimodal Chat Interface */}
          <ResizablePanel defaultSize={50} minSize={30}>
            <div className="flex h-full flex-col bg-[#070709]">
              
              {/* Workspace Header */}
              <div className="flex h-10 w-full shrink-0 items-center justify-between border-b border-white/5 bg-[#09090c] px-4">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setMode("prompt")}
                    className={`flex h-full items-center gap-1.5 px-3 text-xs font-semibold uppercase tracking-wider transition-all border-b-2 cursor-pointer ${
                      mode === "prompt"
                        ? "border-cyan-500 text-cyan-400 font-bold bg-cyan-950/5"
                        : "border-transparent text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    <FileCode className="h-3.5 w-3.5" />
                    Prompt Creator
                  </button>
                  <button
                    onClick={() => setMode("skill")}
                    className={`flex h-full items-center gap-1.5 px-3 text-xs font-semibold uppercase tracking-wider transition-all border-b-2 cursor-pointer ${
                      mode === "skill"
                        ? "border-cyan-500 text-cyan-400 font-bold bg-cyan-950/5"
                        : "border-transparent text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    <Wrench className="h-3.5 w-3.5" />
                    Skill Creator
                  </button>
                </div>
                
                <span className="text-[9px] uppercase font-mono tracking-widest bg-zinc-950 border border-white/5 px-2 py-0.5 rounded text-zinc-500">
                  {selectedImage ? "Vision Mode" : "Reasoning Mode"}
                </span>
              </div>

              {/* Chat Conversation Scroll Area */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin select-text">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex gap-3 max-w-[85%] ${
                      m.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
                    }`}
                  >
                    {/* Icon indicator */}
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-xs font-black ${
                      m.role === "user"
                        ? "bg-zinc-900 border-white/10 text-zinc-400"
                        : "bg-cyan-950/30 border-cyan-500/20 text-cyan-400"
                    }`}>
                      {m.role === "user" ? "ME" : <Sparkles className="h-3.5 w-3.5" />}
                    </div>

                    {/* Speech box */}
                    <div className={`flex flex-col gap-2 rounded-2xl px-4 py-3 border text-xs leading-relaxed font-medium ${
                      m.role === "user"
                        ? "bg-zinc-900/60 border-white/5 text-zinc-200"
                        : "bg-zinc-950/40 border-cyan-500/5 text-zinc-300 shadow-[0_0_15px_rgba(6,182,212,0.02)]"
                    }`}>
                      {m.image && (
                        <div className="relative max-w-[200px] rounded-lg overflow-hidden border border-white/10 mb-2">
                          <img src={m.image} alt="Uploaded attachment" className="w-full h-auto object-cover" />
                        </div>
                      )}
                      
                      <div className="prose prose-invert max-w-none text-xs leading-relaxed text-zinc-300">
                        <ReactMarkdown>{m.content}</ReactMarkdown>
                      </div>
                    </div>
                  </div>
                ))}

                {isGenerating && (
                  <div className="flex gap-3 max-w-[80%] mr-auto animate-pulse">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-950/30 border border-cyan-500/25 text-cyan-400 animate-spin">
                      <Sparkles className="h-3.5 w-3.5" />
                    </div>
                    <div className="flex flex-col justify-center gap-1.5 p-3 rounded-2xl bg-zinc-950/40 border border-cyan-500/5 text-xs text-zinc-400 font-semibold font-mono">
                      <span>GLM reasoning about {mode} details...</span>
                    </div>
                  </div>
                )}
                
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input Console Container */}
              <div className="border-t border-white/5 bg-[#09090c]/40 p-4 space-y-3">
                {/* Suggestions Pills */}
                {messages.length <= 1 && (
                  <div className="flex flex-wrap gap-2 pb-1.5">
                    {mode === "prompt" ? (
                      <>
                        <button 
                          onClick={() => handleQuickTemplate("Create custom .cursorrules file instructions for GSAP ScrollTrigger timeline management.")}
                          className="bg-white/5 hover:bg-white/10 border border-white/5 rounded-full px-2.5 py-1 text-[10px] font-semibold text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                        >
                          GSAP Cursor rules
                        </button>
                        <button 
                          onClick={() => handleQuickTemplate("Synthesize an optimized system prompt for building custom Tailwind CSS gradients and animations.")}
                          className="bg-white/5 hover:bg-white/10 border border-white/5 rounded-full px-2.5 py-1 text-[10px] font-semibold text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                        >
                          Tailwind System Prompt
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => handleQuickTemplate("Create a GSAP ScrollTrigger skill with a SKILL.md plus references/ folder covering pinning, scrubbing, and timeline patterns in depth.")}
                          className="bg-white/5 hover:bg-white/10 border border-white/5 rounded-full px-2.5 py-1 text-[10px] font-semibold text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                        >
                          ScrollTrigger Skill + refs
                        </button>
                        <button
                          onClick={() => handleQuickTemplate("Build a web scraper agent skill with SKILL.md, a references/selectors.md guide, and a scripts/scrape.py helper script.")}
                          className="bg-white/5 hover:bg-white/10 border border-white/5 rounded-full px-2.5 py-1 text-[10px] font-semibold text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                        >
                          Scraper Skill + scripts
                        </button>
                      </>
                    )}
                  </div>
                )}

                {/* Input Panel */}
                <div className="relative flex flex-col gap-2 bg-zinc-950 border border-white/5 rounded-2xl p-2 focus-within:border-cyan-500/45 transition-colors">
                  {selectedImage && (
                    <div className="relative inline-flex items-center gap-2 bg-zinc-900 border border-white/10 px-2 py-1.5 rounded-xl self-start text-xs">
                      <div className="h-8 w-8 overflow-hidden rounded border border-white/5 bg-black">
                        <img src={selectedImage} alt="Thumbnail preview" className="w-full h-full object-cover" />
                      </div>
                      <span className="text-[10px] font-semibold text-zinc-400">Attached Mockup</span>
                      <button 
                        onClick={handleRemoveImage}
                        className="text-zinc-500 hover:text-zinc-200 cursor-pointer ml-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}

                  <textarea
                    value={inputVal}
                    onChange={(e) => setInputVal(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    placeholder={`Describe the ${mode === "prompt" ? "developer rules/prompts" : "tool skill specifications"} you want to synthesize...`}
                    disabled={isGenerating}
                    className="w-full min-h-[60px] bg-transparent text-xs text-zinc-300 placeholder-zinc-700 focus:outline-none resize-none leading-relaxed px-2 py-1 font-medium"
                  />

                  <div className="flex items-center justify-between border-t border-white/5 pt-2 px-1">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={handleTriggerFileInput}
                        disabled={isGenerating}
                        title="Upload layout mockup/screenshot"
                        className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-zinc-200 transition-colors border border-white/5 cursor-pointer disabled:opacity-50"
                      >
                        <ImageIcon className="h-4 w-4" />
                      </button>
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImageChange}
                        accept="image/*"
                        className="hidden"
                      />
                    </div>

                    <Button
                      onClick={handleSendMessage}
                      disabled={isGenerating || (!inputVal.trim() && !selectedImage)}
                      className="h-8 bg-cyan-500 text-zinc-955 hover:bg-cyan-400 font-extrabold text-xs px-4 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-[0_0_15px_rgba(6,182,212,0.25)] border-none"
                    >
                      <Send className="h-3 w-3 fill-current" />
                      Generate
                    </Button>
                  </div>
                </div>
              </div>

            </div>
          </ResizablePanel>

          {/* Resizable Splitter Handle */}
          <ResizableHandle className="w-1.5 bg-zinc-950 border-x border-white/5 hover:bg-cyan-500/20 active:bg-cyan-500/50 transition-colors" />

          {/* Right panel: Active Artifact Workspace */}
          <ResizablePanel defaultSize={50} minSize={30}>
            <div className="flex h-full flex-col bg-[#060608]">
              
              {/* Artifact Toolbar Header */}
              {artifactCode ? (
                <>
                  {/* Primary toolbar row */}
                  <div className="flex h-10 w-full shrink-0 items-center justify-between border-b border-white/5 bg-[#09090c] px-4">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-cyan-400" />
                      <input
                        type="text"
                        value={artifactTitle}
                        onChange={(e) => setArtifactTitle(e.target.value)}
                        className="bg-transparent text-xs font-bold text-zinc-200 border-none outline-none focus:text-white max-w-[200px]"
                      />
                      <span className="rounded bg-zinc-900 border border-white/5 px-1.5 py-0.5 text-[9px] font-mono font-semibold text-zinc-500 uppercase">{artifactLang}</span>
                      {skillFiles.length > 0 && (
                        <span className="rounded bg-cyan-950/40 border border-cyan-500/20 px-1.5 py-0.5 text-[9px] font-mono font-bold text-cyan-400 uppercase flex items-center gap-1">
                          <Folder className="h-2.5 w-2.5" />
                          Skill · {skillFiles.length} files
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {/* View Toggle */}
                      <div className="flex items-center bg-zinc-950 border border-white/5 rounded-lg overflow-hidden">
                        <button
                          onClick={() => setArtifactView("preview")}
                          className={`flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                            artifactView === "preview"
                              ? "bg-cyan-950/40 text-cyan-400 border-r border-cyan-500/20"
                              : "text-zinc-500 hover:text-zinc-300 border-r border-white/5"
                          }`}
                        >
                          <Eye className="h-3 w-3" />
                          Preview
                        </button>
                        <button
                          onClick={() => setArtifactView("code")}
                          className={`flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                            artifactView === "code"
                              ? "bg-cyan-950/40 text-cyan-400"
                              : "text-zinc-500 hover:text-zinc-300"
                          }`}
                        >
                          <Code2 className="h-3 w-3" />
                          Code
                        </button>
                      </div>

                      <div className="w-px h-5 bg-white/5 mx-0.5" />

                      {/* Copy Raw */}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleCopyRaw}
                        title="Copy raw content"
                        className="h-7 gap-1 rounded-lg border-white/5 bg-white/5 hover:bg-white/10 text-[10px] font-bold text-zinc-300"
                      >
                        {copied ? <Check className="h-3 w-3 text-cyan-400" /> : <Copy className="h-3 w-3" />}
                        Copy
                      </Button>

                      {/* Copy as Markdown */}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleCopyAsMarkdown}
                        title="Copy with markdown fences"
                        className="h-7 gap-1 rounded-lg border-white/5 bg-white/5 hover:bg-white/10 text-[10px] font-bold text-zinc-300"
                      >
                        {copiedMd ? <Check className="h-3 w-3 text-cyan-400" /> : <FileCode className="h-3 w-3" />}
                        .md
                      </Button>

                      {/* Download dropdown */}
                      <div className="relative group">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 gap-1 rounded-lg border-white/5 bg-white/5 hover:bg-white/10 text-[10px] font-bold text-zinc-300"
                        >
                          <Download className="h-3 w-3" />
                          Save
                        </Button>
                        <div className="absolute right-0 top-full mt-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-50">
                          <div className="bg-zinc-900 border border-white/10 rounded-xl shadow-2xl overflow-hidden min-w-[150px] py-1">
                            {skillFiles.length > 0 && (
                              <button
                                onClick={handleDownloadZip}
                                className="w-full flex items-center gap-2 px-3 py-2 text-[11px] font-bold text-cyan-300 hover:bg-cyan-950/30 hover:text-cyan-200 transition-colors cursor-pointer border-b border-white/5"
                              >
                                <FolderArchive className="h-3 w-3 text-cyan-400" />
                                Whole skill (.zip)
                              </button>
                            )}
                            <button
                              onClick={handleDownloadArtifact}
                              className="w-full flex items-center gap-2 px-3 py-2 text-[11px] font-semibold text-zinc-300 hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
                            >
                              <Code2 className="h-3 w-3 text-zinc-500" />
                              {skillFiles.length > 0 ? "This file" : "Raw"} ({artifactLang === "json" ? ".json" : artifactLang === "yaml" ? ".yaml" : "." + artifactLang})
                            </button>
                            <button
                              onClick={handleDownloadAsMarkdown}
                              className="w-full flex items-center gap-2 px-3 py-2 text-[11px] font-semibold text-zinc-300 hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
                            >
                              <FileText className="h-3 w-3 text-zinc-500" />
                              Markdown (.md)
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Close Artifact */}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={closeArtifact}
                        className="h-7 w-7 p-0 rounded-lg text-zinc-500 hover:text-zinc-200 hover:bg-white/5"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex h-10 w-full shrink-0 items-center border-b border-white/5 bg-[#09090c] px-4">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                    Artifact Workspace
                  </span>
                </div>
              )}

              {/* Artifact Core Content — File tree (skill mode) + Preview/Editor */}
              <div className="flex-1 relative overflow-hidden flex">
                {skillFiles.length > 0 && (
                  <aside className="w-[190px] shrink-0 h-full overflow-y-auto scrollbar-thin border-r border-white/5 bg-[#08080b] py-2">
                    <div className="px-3 pb-1.5 text-[9px] font-bold uppercase tracking-widest text-zinc-600">
                      Skill Files
                    </div>
                    {Object.entries(groupedFiles()).map(([dir, files]) => (
                      <div key={dir || "__root"} className="mb-1">
                        {dir && (
                          <div className="flex items-center gap-1 px-3 py-1 text-[10px] font-bold text-zinc-500">
                            <Folder className="h-3 w-3 text-amber-500/70" />
                            {dir}/
                          </div>
                        )}
                        {files.map((f) => {
                          const name = f.path.split("/").pop();
                          const isActive = f.path === activeFilePath;
                          return (
                            <button
                              key={f.path}
                              onClick={() => selectFile(f.path)}
                              title={f.path}
                              className={`w-full flex items-center gap-1.5 py-1 text-left text-[11px] font-medium transition-colors cursor-pointer truncate ${
                                dir ? "pl-7 pr-3" : "px-3"
                              } ${
                                isActive
                                  ? "bg-cyan-950/30 text-cyan-300 border-l-2 border-cyan-500"
                                  : "text-zinc-400 hover:text-zinc-200 hover:bg-white/5 border-l-2 border-transparent"
                              }`}
                            >
                              <FileIcon className="h-3 w-3 shrink-0 opacity-60" />
                              <span className="truncate">{name}</span>
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </aside>
                )}

                <div className="flex-1 relative overflow-hidden">
                {artifactCode ? (
                  artifactView === "preview" ? (
                    <div className="h-full overflow-y-auto scrollbar-thin">
                      <div className="artifact-preview p-6 md:p-8 max-w-none">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          components={{
                            h1: ({ children }) => <h1 className="text-2xl font-black text-zinc-100 mt-6 mb-4 pb-2 border-b border-white/5">{children}</h1>,
                            h2: ({ children }) => <h2 className="text-xl font-extrabold text-zinc-200 mt-6 mb-3">{children}</h2>,
                            h3: ({ children }) => <h3 className="text-base font-bold text-zinc-300 mt-4 mb-2">{children}</h3>,
                            h4: ({ children }) => <h4 className="text-sm font-bold text-zinc-400 mt-3 mb-1.5">{children}</h4>,
                            p: ({ children }) => <p className="text-sm text-zinc-300 leading-relaxed mb-3 font-medium">{children}</p>,
                            ul: ({ children }) => <ul className="list-disc list-inside text-sm text-zinc-300 space-y-1.5 mb-3 ml-2">{children}</ul>,
                            ol: ({ children }) => <ol className="list-decimal list-inside text-sm text-zinc-300 space-y-1.5 mb-3 ml-2">{children}</ol>,
                            li: ({ children }) => <li className="text-sm text-zinc-300 leading-relaxed">{children}</li>,
                            blockquote: ({ children }) => (
                              <blockquote className="border-l-2 border-cyan-500/40 pl-4 my-3 text-sm italic text-zinc-400 bg-cyan-950/5 py-2 rounded-r-lg">{children}</blockquote>
                            ),
                            strong: ({ children }) => <strong className="font-extrabold text-cyan-300">{children}</strong>,
                            em: ({ children }) => <em className="italic text-zinc-400">{children}</em>,
                            hr: () => <hr className="border-white/5 my-6" />,
                            table: ({ children }) => (
                              <div className="overflow-x-auto rounded-lg border border-white/5 mb-4">
                                <table className="w-full text-sm text-left">{children}</table>
                              </div>
                            ),
                            thead: ({ children }) => <thead className="bg-zinc-900/80 text-zinc-400 text-xs font-bold uppercase tracking-wider">{children}</thead>,
                            th: ({ children }) => <th className="px-3 py-2 border-b border-white/5">{children}</th>,
                            td: ({ children }) => <td className="px-3 py-2 text-zinc-300 border-b border-white/[.03]">{children}</td>,
                            a: ({ href, children }) => (
                              <a href={href} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 underline underline-offset-2 decoration-cyan-500/30">{children}</a>
                            ),
                            code: ({ className, children, ...props }) => {
                              const match = /language-(\w+)/.exec(className || "");
                              const codeString = String(children).replace(/\n$/, "");
                              
                              if (match) {
                                return (
                                  <div className="relative group/codeblock my-4 rounded-xl overflow-hidden border border-white/5 bg-[#0d0d12]">
                                    <div className="flex items-center justify-between px-4 py-2 bg-zinc-950 border-b border-white/5">
                                      <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-zinc-500">{match[1]}</span>
                                      <button
                                        onClick={() => {
                                          navigator.clipboard.writeText(codeString);
                                          toast({ title: "Copied!", description: "Code block copied." });
                                        }}
                                        className="opacity-0 group-hover/codeblock:opacity-100 transition-opacity flex items-center gap-1 text-[9px] font-semibold text-zinc-500 hover:text-zinc-200 cursor-pointer bg-white/5 rounded px-2 py-0.5"
                                      >
                                        <Copy className="h-2.5 w-2.5" />
                                        Copy
                                      </button>
                                    </div>
                                    <SyntaxHighlighter
                                      style={oneDark}
                                      language={match[1]}
                                      PreTag="div"
                                      customStyle={{
                                        margin: 0,
                                        padding: "16px",
                                        fontSize: "13px",
                                        background: "transparent",
                                        borderRadius: 0
                                      }}
                                      codeTagProps={{ style: { fontFamily: 'var(--font-mono, ui-monospace, monospace)' } }}
                                    >
                                      {codeString}
                                    </SyntaxHighlighter>
                                  </div>
                                );
                              }
                              // Inline code
                              return (
                                <code className="bg-zinc-800/80 text-cyan-300 text-[12px] font-mono px-1.5 py-0.5 rounded-md border border-white/5" {...props}>
                                  {children}
                                </code>
                              );
                            }
                          }}
                        >
                          {getPreviewContent()}
                        </ReactMarkdown>
                      </div>
                    </div>
                  ) : (
                    <Editor
                      height="100%"
                      language={artifactLang}
                      theme="vs-dark"
                      value={artifactCode}
                      onChange={(v) => handleEditorChange(v || "")}
                      options={{
                        minimap: { enabled: false },
                        fontSize: 13,
                        fontFamily: "var(--font-mono)",
                        lineNumbers: "on",
                        automaticLayout: true,
                        tabSize: 2,
                        padding: { top: 12 },
                        scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
                        cursorBlinking: "smooth",
                        wordWrap: "on"
                      }}
                    />
                  )
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center p-8 select-none">
                    <div className="flex flex-col items-center max-w-sm text-center gap-4 animate-in fade-in zoom-in duration-300">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-950/30 border border-cyan-500/15 text-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.15)]">
                        <Sparkles className="h-6 w-6 animate-pulse" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-sm font-bold text-zinc-200 uppercase tracking-wide leading-none">Interactive Artifact Panel</h3>
                        <p className="text-xs text-zinc-500 leading-relaxed pt-1.5 font-medium">
                          Synthesized system prompts, custom instructions, and skill schemas will generate here. You can edit, copy, or download files directly from the panel.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                </div>
              </div>

            </div>
          </ResizablePanel>

        </ResizablePanelGroup>
      </main>
    </div>
  );
}
