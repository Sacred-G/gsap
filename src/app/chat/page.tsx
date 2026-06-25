"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  Pen,
  Play,
  RefreshCw,
  GitCompare,
  Brain,
  ChevronDown,
  Square,
  RotateCcw,
  Edit3,
  PanelLeft,
  PanelLeftClose,
  Share2,
  Loader2,
  MessageSquarePlus,
  Cpu,
  Gauge,
  X,
  Terminal,
  Box,
  Rocket,
  Bookmark,
  BookmarkCheck,
  Tag,
  Wand2,
  Package,
} from "lucide-react";
import Editor, { DiffEditor } from "@monaco-editor/react";
import JSZip from "jszip";
import { FolderArchive, File as FileIcon, Folder } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@/components/ui/resizable";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useChatPersistence } from "@/hooks/use-chat-persistence";
import { useSnippets } from "@/hooks/use-snippets";
import { ConversationsSidebar } from "@/components/chat/conversations-sidebar";
import { UserMenu } from "@/components/chat/user-menu";
import {
  ARTIFACT_CREATOR_SYSTEM,
  PROMPT_CREATOR_SYSTEM,
  SKILL_CREATOR_SYSTEM,
} from "@/lib/prompts";
import type {
  MessageItem,
  ArtifactItem,
  ArtifactVersion,
  SkillFile,
  ChatMode,
} from "@/lib/chat-types";
import { MODEL_OPTIONS, DEFAULT_MODEL } from "@/lib/chat-types";
import { estimateTokens } from "@/lib/tokens";
import {
  codesandboxUrl,
  buildStackBlitzForm,
  buildJsFiddleForm,
  buildVercelFiles,
  exportSlug,
} from "@/lib/export-targets";
import {
  ARTIFACT_CREATOR_SKILL_MD,
  ARTIFACT_SANDBOX_REF,
  ARTIFACT_IMPORTS_REF,
  PROMPT_CREATOR_SKILL_MD,
  PROMPT_PATTERNS_REF,
  SKILL_CREATOR_SKILL_MD,
  SKILL_STRUCTURE_REF,
  SKILL_EXAMPLES_REF,
} from "@/lib/creator-skills";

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

const toMonacoLang = (lang: string): string => {
  switch ((lang || "").toLowerCase()) {
    case "tsx":
    case "ts": return "typescript";
    case "jsx":
    case "js":
    case "mjs": return "javascript";
    case "py": return "python";
    case "sh":
    case "bash": return "shell";
    case "yml": return "yaml";
    case "md": return "markdown";
    default: return lang || "plaintext";
  }
};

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
    const fenced = content.match(/^```[\w-]*\n([\s\S]*?)\n```$/);
    if (fenced) content = fenced[1];
    if (path) files.push({ path, language: langFromPath(path), content });
  }
  return files.length > 0 ? files : null;
};

// Determine whether a skill bundle is actually a multi-file React/JS project
// (runnable as a whole) vs. a markdown skill bundle (not runnable as code).
const isReactProjectBundle = (files: SkillFile[]): boolean =>
  files.length > 0 && files.some((f) => /\.(tsx|jsx)$/.test(f.path));

// Pick the entry file for a multi-file React project.
const pickEntryPath = (files: SkillFile[]): string => {
  const paths = files.map((f) => f.path);
  const candidates = [
    "App.tsx", "App.jsx", "src/App.tsx", "src/App.jsx",
    "index.tsx", "index.jsx", "src/index.tsx", "src/index.jsx",
    "main.tsx", "main.jsx", "src/main.tsx", "src/main.jsx",
  ];
  for (const c of candidates) {
    const found = paths.find((p) => p === c || p === "/" + c || p.endsWith("/" + c));
    if (found) return found;
  }
  const firstTsx = paths.find((p) => /\.tsx$/.test(p));
  if (firstTsx) return firstTsx;
  const firstJsx = paths.find((p) => /\.jsx$/.test(p));
  if (firstJsx) return firstJsx;
  const firstJs = paths.find((p) => /\.(ts|js)$/.test(p));
  return firstJs || paths[0];
};

export default function ChatPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);

  const persistence = useChatPersistence();
  const {
    authed,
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
  } = persistence;

  // App states
  const [mode, setMode] = useState<ChatMode>("artifact");
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [inputVal, setInputVal] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [openReasoning, setOpenReasoning] = useState<Record<string, boolean>>({});

  // Model / temperature
  const [currentModel, setCurrentModel] = useState<string>(DEFAULT_MODEL);
  const [temperature, setTemperature] = useState<number>(0.7);
  const [showSettings, setShowSettings] = useState(false);

  // Abort / regenerate / edit
  const abortRef = useRef<AbortController | null>(null);
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");

  // Sidebar
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Mobile pane toggle
  const [mobilePane, setMobilePane] = useState<"chat" | "artifact">("chat");

  // Artifact states
  const [artifact, setArtifact] = useState<ArtifactItem | null>(null);
  const [artifactTitle, setArtifactTitle] = useState("");
  const [artifactLang, setArtifactLang] = useState("markdown");
  const [artifactCode, setArtifactCode] = useState("");
  const [artifactView, setArtifactView] = useState<"preview" | "code" | "diff" | "run">("preview");
  const [artifactDbId, setArtifactDbId] = useState<string | null>(null);
  const [shareId, setShareId] = useState<string | null>(null);
  const [isPublic, setIsPublic] = useState(false);
  const [sharing, setSharing] = useState(false);
  const previewIframeRef = useRef<HTMLIFrameElement>(null);

  // Version History states
  const [versions, setVersions] = useState<ArtifactVersion[]>([]);
  const [activeVersionId, setActiveVersionId] = useState<string | null>(null);
  const [diffBaseId, setDiffBaseId] = useState<string | null>(null);
  const [editingVersionId, setEditingVersionId] = useState<string | null>(null);
  const [versionLabelDraft, setVersionLabelDraft] = useState("");

  // GSAP Scrubber states
  const [gsapPlayhead, setGsapPlayhead] = useState({
    time: 0,
    duration: 0,
    progress: 0,
    paused: true,
  });
  const [scrubberSpeed, setScrubberSpeed] = useState(1);

  // Console capture (Run view)
  const [consoleLogs, setConsoleLogs] = useState<Array<{ type: "log" | "warn" | "error" | "info" | "debug"; text: string; time: string }>>([]);
  const [consoleOpen, setConsoleOpen] = useState(true);

  // Multi-file skill bundle / React project bundle
  const [skillFiles, setSkillFiles] = useState<SkillFile[]>([]);
  const [activeFilePath, setActiveFilePath] = useState<string | null>(null);

  // Snippet save dialog
  const [showSnippetDialog, setShowSnippetDialog] = useState(false);
  const [snippetDraft, setSnippetDraft] = useState({ title: "", tags: "" });
  const snippetsApi = useSnippets();
  const [savedSnippetFor, setSavedSnippetFor] = useState<string | null>(null);

  // Vercel deploy dialog
  const [showVercelDialog, setShowVercelDialog] = useState(false);
  const [vercelToken, setVercelToken] = useState("");
  const [vercelProjectName, setVercelProjectName] = useState("");
  const [vercelDeploying, setVercelDeploying] = useState(false);
  const [vercelResult, setVercelResult] = useState<{ url?: string; error?: string } | null>(null);

  const [copied, setCopied] = useState(false);
  const [copiedMd, setCopiedMd] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Mount: parse URL params (?c, ?mode, ?prompt, ?autoSend) ---
  useEffect(() => {
    setMounted(true);

    const params = new URLSearchParams(window.location.search);
    const cId = params.get("c");
    const urlMode = params.get("mode");
    const urlPrompt = params.get("prompt");
    const urlAuto = params.get("autoSend");

    const initialMode: ChatMode =
      urlMode === "prompt" || urlMode === "skill" || urlMode === "artifact" ? urlMode : "artifact";
    setMode(initialMode);

    const getGreeting = (m: string) => {
      if (m === "artifact") {
        return "Hello! I am your Z.AI Artifact Creator. Describe the interactive UI component, layout, or animations you want to build, and I will write optimized React TSX/JSX or HTML code that you can preview and tweak live.";
      }
      if (m === "prompt") {
        return "Hello! I am your Z.AI Prompt Creator. I can help you design custom developer prompts, `.cursorrules`, or developer briefs. Describe your rules or needs and I will synthesize a clean prompt for you.";
      }
      return "Hello! I am your Z.AI Skill Creator. I can help you design Agent Skills complete with `SKILL.md`, `references/` guides, and helper `scripts/`. Describe what your agent needs to do and I will compile the files.";
    };

    if (cId) {
      // Loading a saved chat — defer greeting until chat loads
      setCurrentChatId(cId);
    } else {
      setMessages([{ id: "seed-greet", role: "assistant", content: getGreeting(initialMode) }]);
      if (urlPrompt) {
        const p = decodeURIComponent(urlPrompt);
        setInputVal(p);
        if (urlAuto === "true") {
          setTimeout(() => handleSendMessage(p, initialMode), 100);
        }
      }
    }
  }, []);

  // --- Load chat when currentChatId changes ---
  useEffect(() => {
    if (!currentChatId) return;
    (async () => {
      const loaded = await loadChat(currentChatId);
      if (!loaded) {
        toast({ title: "Chat not found", variant: "destructive" });
        return;
      }
      setMode(loaded.mode as ChatMode);
      setCurrentModel(loaded.model || DEFAULT_MODEL);
      setTemperature(loaded.temperature ?? 0.7);
      if (loaded.messages.length === 0) {
        const getGreeting = (m: string) =>
          m === "artifact"
            ? "Hello! I am your Z.AI Artifact Creator. Describe the interactive UI component, layout, or animations you want to build, and I will write optimized React TSX/JSX or HTML code that you can preview and tweak live."
            : m === "prompt"
            ? "Hello! I am your Z.AI Prompt Creator. I can help you design custom developer prompts, `.cursorrules`, or developer briefs."
            : "Hello! I am your Z.AI Skill Creator. Describe what your agent needs to do and I will compile the files.";
        setMessages([{ id: "seed-greet", role: "assistant", content: getGreeting(loaded.mode) }]);
      } else {
        setMessages(loaded.messages);
      }
      setArtifact(loaded.artifact);
      setVersions(loaded.versions);
      setSkillFiles(loaded.skillFiles);
      setActiveFilePath(loaded.skillFiles[0]?.path ?? null);
      if (loaded.artifact) {
        setActiveVersionId(loaded.versions[loaded.versions.length - 1]?.id ?? null);
      } else {
        setActiveVersionId(null);
      }
    })();
  }, [currentChatId]);

  // Sync artifact state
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

  const getArtifactAsMarkdown = useCallback(() => {
    if (!artifactCode) return "";
    return `# ${artifactTitle || "Artifact"}\n\n\`\`\`${artifactLang}\n${artifactCode}\n\`\`\`\n`;
  }, [artifactCode, artifactTitle, artifactLang]);

  const getPreviewContent = useCallback(() => {
    if (!artifactCode) return "";
    const looksLikeMarkdown = /^(#{1,6}\s|\*\*|\-\s|\d+\.\s|>\s)/m.test(artifactCode);
    if (artifactLang === "markdown" || artifactLang === "md" || looksLikeMarkdown) {
      return artifactCode;
    }
    return `\`\`\`${artifactLang}\n${artifactCode}\n\`\`\``;
  }, [artifactCode, artifactLang]);

  const loadSkillBundle = useCallback((files: SkillFile[]) => {
    setSkillFiles(files);
    const entry = files.find((f) => f.path.toUpperCase() === "SKILL.MD") || files[0];
    setActiveFilePath(entry.path);
    setArtifact({ title: entry.path, language: entry.language, code: entry.content });
  }, []);

  const selectFile = useCallback(
    (path: string) => {
      const file = skillFiles.find((f) => f.path === path);
      if (!file) return;
      setActiveFilePath(path);
      setArtifact({ title: file.path, language: file.language, code: file.content });
    },
    [skillFiles]
  );

  const handleEditorChange = useCallback((value: string) => {
    const v = value || "";
    setArtifactCode(v);
    if (activeFilePath) {
      setSkillFiles((prev) =>
        prev.map((f) => (f.path === activeFilePath ? { ...f, content: v } : f))
      );
    }
  }, [activeFilePath]);

  const handleEditorMount = useCallback((editor: any, monaco: any) => {
    monaco.languages.typescript.typescriptDefaults.setDiagnosticsOptions({
      noSemanticValidation: true,
      noSyntaxValidation: false,
    });
    monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({
      noSemanticValidation: true,
      noSyntaxValidation: false,
    });
  }, []);

  const pushNewVersion = useCallback(
    (title: string, language: string, code: string, files?: SkillFile[]) => {
      const versionId = Math.random().toString();
      const timestamp = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
      const newVersion: ArtifactVersion = { id: versionId, timestamp, title, language, code, files };
      setVersions((prev) => [...prev, newVersion]);
      setActiveVersionId(versionId);
    },
    []
  );

  const handleSelectVersion = (versionId: string) => {
    const ver = versions.find((v) => v.id === versionId);
    if (!ver) return;
    setActiveVersionId(versionId);
    setArtifact({ title: ver.title, language: ver.language, code: ver.code });
    if (ver.files) {
      setSkillFiles(ver.files);
      const entry = ver.files.find((f) => f.path === ver.title) || ver.files[0];
      setActiveFilePath(entry ? entry.path : null);
    } else {
      setSkillFiles([]);
      setActiveFilePath(null);
    }
  };

  const getOriginalCodeForDiff = () => {
    // Diff base = the version selected as "base" (diffBaseId), defaulting to
    // the version immediately before the active one. Lets you diff ANY two
    // non-adjacent versions, not just prev-vs-current.
    const compareIndex = versions.findIndex((v) => v.id === activeVersionId);
    let baseVer: ArtifactVersion | null = null;
    if (diffBaseId) {
      baseVer = versions.find((v) => v.id === diffBaseId) || null;
    } else if (compareIndex > 0) {
      baseVer = versions[compareIndex - 1];
    }
    if (!baseVer) return "";
    if (baseVer.files && activeFilePath) {
      const matchingFile = baseVer.files.find((f) => f.path === activeFilePath);
      return matchingFile ? matchingFile.content : "";
    }
    return baseVer.code;
  };

  const getDiffBaseVersion = (): ArtifactVersion | null => {
    if (diffBaseId) return versions.find((v) => v.id === diffBaseId) || null;
    const idx = versions.findIndex((v) => v.id === activeVersionId);
    return idx > 0 ? versions[idx - 1] : null;
  };

  const postIframeCommand = useCallback((command: { type: string; [key: string]: any }) => {
    if (previewIframeRef.current && previewIframeRef.current.contentWindow) {
      previewIframeRef.current.contentWindow.postMessage(command, "*");
    }
  }, []);

  const togglePlayPause = () => {
    postIframeCommand({ type: gsapPlayhead.paused ? "GSAP_PLAY" : "GSAP_PAUSE" });
  };
  const handleSeek = (progressPercent: number) => {
    postIframeCommand({ type: "GSAP_SEEK", progress: progressPercent / 100 });
  };
  const handleSpeedChange = (speed: number) => {
    setScrubberSpeed(speed);
    postIframeCommand({ type: "GSAP_SPEED", speed });
  };
  const handleRestart = () => {
    postIframeCommand({ type: "GSAP_RESTART" });
  };

  useEffect(() => {
    const handleIframeMessage = (e: MessageEvent) => {
      if (e.data && e.data.type === "GSAP_TICK") {
        setGsapPlayhead({
          time: e.data.time,
          duration: e.data.duration,
          progress: e.data.progress,
          paused: e.data.paused,
        });
      } else if (e.data && e.data.type === "CONSOLE_LOG") {
        const t = new Date().toLocaleTimeString([], { hour12: false });
        setConsoleLogs((prev) => [...prev.slice(-200), { type: e.data.level, text: e.data.text, time: t }]);
      }
    };
    window.addEventListener("message", handleIframeMessage);
    return () => window.removeEventListener("message", handleIframeMessage);
  }, []);

  const runCompiledCode = useCallback(() => {
    if (!previewIframeRef.current) return;

    // Reset console capture on every recompile
    setConsoleLogs([]);

    const isHtml = artifactLang === "html" || artifactTitle.endsWith(".html");
    const reactProjectFiles = isReactProjectBundle(skillFiles) ? skillFiles : null;

    // Console interceptor injected as the very first script so it captures
    // every console.* call, uncaught error, and unhandled rejection from the
    // generated code. Forwarded to the parent via postMessage.
    const consoleHook = `
<script>
(function(){
  function ser(args){
    return Array.prototype.map.call(args,function(a){
      try{
        if(typeof a==='string')return a;
        if(a instanceof Error)return a.stack||a.message;
        if(a&&a.nodeType)return '<'+(a.tagName||'node').toLowerCase()+'>';
        return JSON.stringify(a,function(k,v){ if(v&&typeof v==='object'&&v.nodeType)return '<'+(v.tagName||'node').toLowerCase()+'>'; if(typeof v==='function')return '[fn '+ (v.name||'anon') +']'; return v; },2);
      }catch(e){ return String(a); }
    }).join(' ');
  }
  ['log','warn','error','info','debug'].forEach(function(level){
    var orig=console[level] ? console[level].bind(console) : function(){};
    console[level]=function(){ var a=arguments; try{ parent.postMessage({type:'CONSOLE_LOG',level:level,text:ser(a)},'*'); }catch(e){} try{ orig.apply(console,a); }catch(e){} };
  });
  window.addEventListener('error',function(e){ try{ parent.postMessage({type:'CONSOLE_LOG',level:'error',text:((e.error&&e.error.stack)||(e.error&&e.error.message)||e.message||'Error')},'*'); }catch(x){} });
  window.addEventListener('unhandledrejection',function(e){ try{ parent.postMessage({type:'CONSOLE_LOG',level:'error',text:'Unhandled rejection: '+((e.reason&&e.reason.message)||e.reason||'')},'*'); }catch(x){} });
})();
</script>`;

    // GSAP timeline control + tick reporter (shared by both paths)
    const gsapBridge = `
window.addEventListener("message", (e) => {
  if (!window.gsap) return;
  const cmd = e.data;
  if (cmd.type === "GSAP_PLAY") gsap.globalTimeline.play();
  else if (cmd.type === "GSAP_PAUSE") gsap.globalTimeline.pause();
  else if (cmd.type === "GSAP_SEEK") gsap.globalTimeline.progress(cmd.progress);
  else if (cmd.type === "GSAP_SPEED") gsap.globalTimeline.timeScale(cmd.speed);
  else if (cmd.type === "GSAP_RESTART") gsap.globalTimeline.restart();
});
if (window.gsap) {
  gsap.ticker.add(() => {
    const duration = gsap.globalTimeline.duration();
    const time = gsap.globalTimeline.time();
    const progress = gsap.globalTimeline.progress();
    const paused = gsap.globalTimeline.paused();
    window.parent.postMessage({ type: "GSAP_TICK", duration, time, progress, paused }, "*");
  });
}`;

    let compiledDoc = "";

    if (isHtml) {
      compiledDoc = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollToPlugin.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/MotionPathPlugin.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/TextPlugin.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/EasePack.min.js"></script>
  ${consoleHook}
</head>
<body class="bg-zinc-950 text-white min-h-screen">
  ${artifactCode}
  <script>
    try {
      gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, MotionPathPlugin, TextPlugin, EasePack);
    } catch(e) {}
    ${gsapBridge}
  </script>
</body>
</html>
      `;
    } else if (reactProjectFiles) {
      // Multi-file React project: build a blob-URL module registry with a
      // dynamically-injected importmap (no static importmap in the srcdoc so
      // the runtime-injected one is the first/only importmap the browser sees).
      const filesObj: Record<string, string> = {};
      for (const f of reactProjectFiles) filesObj[f.path.replace(/^\/+/, "")] = f.content;
      const entry = pickEntryPath(reactProjectFiles).replace(/^\/+/, "");
      const externalsJson = JSON.stringify({
        "react": "https://esm.sh/react@19.0.0",
        "react/jsx-runtime": "https://esm.sh/react@19.0.0/jsx-runtime",
        "react/jsx-dev-runtime": "https://esm.sh/react@19.0.0/jsx-dev-runtime",
        "react-dom": "https://esm.sh/react-dom@19.0.0?external=react",
        "react-dom/client": "https://esm.sh/react-dom@19.0.0/client?external=react",
        "framer-motion": "https://esm.sh/framer-motion@11.11.17?external=react,react-dom",
        "three": "https://esm.sh/three@0.160.0",
        "gsap": "https://esm.sh/gsap@3.12.5",
        "gsap/": "https://esm.sh/gsap@3.12.5/",
        "gsap/all": "https://esm.sh/gsap@3.12.5/all",
        "gsap/ScrollTrigger": "https://esm.sh/gsap@3.12.5/ScrollTrigger",
        "gsap/ScrollToPlugin": "https://esm.sh/gsap@3.12.5/ScrollToPlugin",
        "gsap/MotionPathPlugin": "https://esm.sh/gsap@3.12.5/MotionPathPlugin",
        "gsap/TextPlugin": "https://esm.sh/gsap@3.12.5/TextPlugin",
        "gsap/Draggable": "https://esm.sh/gsap@3.12.5/Draggable",
        "gsap/Flip": "https://esm.sh/gsap@3.12.5/Flip",
        "gsap/Observer": "https://esm.sh/gsap@3.12.5/Observer",
        "lucide-react": "https://esm.sh/lucide-react@0.300.0?external=react",
      });
      compiledDoc = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/babel-standalone/7.23.5/babel.min.js"></script>
  ${consoleHook}
</head>
<body class="bg-zinc-950 text-white min-h-screen w-full">
  <div id="root" class="w-full min-h-screen flex flex-col"></div>
  <script>
    const __FILES = ${JSON.stringify(filesObj)};
    const __ENTRY = ${JSON.stringify(entry)};
    const __EXTERNALS = ${externalsJson};
    function resolveImport(from, spec) {
      if (!spec.startsWith('.')) return spec;
      const baseDir = from.includes('/') ? from.slice(0, from.lastIndexOf('/')) : '';
      let target = spec.startsWith('/') ? spec.slice(1) : (baseDir ? baseDir + '/' + spec : spec);
      target = target.replace(/\\/\\.\\//g,'/').replace(/\\/[^/]+\\/\\.\\.\\//g,'/');
      for (const cand of [target, target+'.ts', target+'.tsx', target+'.js', target+'.jsx', target+'.css', target+'/index.ts', target+'/index.tsx', target+'/index.js', target+'/index.jsx']) {
        if (Object.prototype.hasOwnProperty.call(__FILES, cand)) return '/@' + cand;
      }
      return spec;
    }
    function renderError(label, msg) {
      const r = document.getElementById('root');
      if (r) r.innerHTML = '<div class="p-6 rounded-2xl border border-red-900/30 bg-red-950/10 text-red-400 font-mono text-xs max-w-md w-full"><h4 class="font-bold text-sm mb-2 text-red-300">'+label+'</h4><pre class="whitespace-pre-wrap break-all">'+(String(msg).replace(/</g,'&lt;'))+'</pre></div>';
    }
    async function build() {
      const transpiled = {};
      for (const [path, code] of Object.entries(__FILES)) {
        try {
          transpiled[path] = Babel.transform(code, { filename: path, presets: [['react', { runtime: 'automatic' }], 'typescript'] }).code;
        } catch (e) {
          renderError('Transpile failed: ' + path, e.message);
          throw e;
        }
      }
      const rewritten = {};
      for (const [path, code] of Object.entries(transpiled)) {
        let out = code;
        out = out.replace(/(\\bfrom\\s*)(["'])([^"']+)\\2/g, (m, pre, q, s) => pre + q + resolveImport(path, s) + q);
        out = out.replace(/(\\bimport\\s*)(["'])([^"']+)\\2/g, (m, pre, q, s) => pre + q + resolveImport(path, s) + q);
        rewritten[path] = out;
      }
      const blobUrls = {};
      for (const [path, code] of Object.entries(rewritten)) {
        blobUrls[path] = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
      }
      const importmap = { imports: Object.assign({}, __EXTERNALS) };
      for (const [path, url] of Object.entries(blobUrls)) importmap.imports['/@' + path] = url;
      const im = document.createElement('script');
      im.type = 'importmap';
      im.textContent = JSON.stringify(importmap);
      document.head.appendChild(im);
      const entryCanonical = '/@' + __ENTRY;
      const mod = document.createElement('script');
      mod.type = 'module';
      mod.textContent = "import React from 'react'; import { createRoot } from 'react-dom/client'; import { gsap } from 'gsap'; window.gsap = gsap; import Entry from '" + entryCanonical + "'; const AppC = Entry && (Entry.default || Entry); if (!AppC) throw new Error('No default React component export found at entry: " + __ENTRY + "'); const rootEl = document.getElementById('root'); if (window.__reactRoot) window.__reactRoot.unmount(); const root = createRoot(rootEl); window.__reactRoot = root; root.render(React.createElement(AppC)); " + ${JSON.stringify(gsapBridge)} + ";";
      mod.onerror = (e) => renderError('Module load error', e.message || 'Failed to load entry module');
      document.head.appendChild(mod);
    }
    build().catch(err => { console.error(err); renderError('Build failed', err.message || err); });
  </script>
</body>
</html>
      `;
    } else {
      compiledDoc = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script src="https://cdn.tailwindcss.com"></script>
  <script type="importmap">
    {
      "imports": {
        "react": "https://esm.sh/react@19.0.0",
        "react/jsx-runtime": "https://esm.sh/react@19.0.0/jsx-runtime",
        "react/jsx-dev-runtime": "https://esm.sh/react@19.0.0/jsx-dev-runtime",
        "react-dom": "https://esm.sh/react-dom@19.0.0?external=react",
        "react-dom/client": "https://esm.sh/react-dom@19.0.0/client?external=react",
        "framer-motion": "https://esm.sh/framer-motion@11.11.17?external=react,react-dom",
        "three": "https://esm.sh/three@0.160.0",
        "gsap": "https://esm.sh/gsap@3.12.5",
        "gsap/": "https://esm.sh/gsap@3.12.5/",
        "gsap/all": "https://esm.sh/gsap@3.12.5/all",
        "gsap/ScrollTrigger": "https://esm.sh/gsap@3.12.5/ScrollTrigger",
        "gsap/ScrollToPlugin": "https://esm.sh/gsap@3.12.5/ScrollToPlugin",
        "gsap/MotionPathPlugin": "https://esm.sh/gsap@3.12.5/MotionPathPlugin",
        "gsap/TextPlugin": "https://esm.sh/gsap@3.12.5/TextPlugin",
        "gsap/Draggable": "https://esm.sh/gsap@3.12.5/Draggable",
        "gsap/Flip": "https://esm.sh/gsap@3.12.5/Flip",
        "gsap/Observer": "https://esm.sh/gsap@3.12.5/Observer",
        "lucide-react": "https://esm.sh/lucide-react@0.300.0?external=react"
      }
    }
  </script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/babel-standalone/7.23.5/babel.min.js"></script>
  ${consoleHook}
</head>
<body class="bg-zinc-950 text-white min-h-screen w-full">
  <div id="root" class="w-full min-h-screen flex flex-col"></div>
  <script type="module">
    import React from 'react';
    import { createRoot } from 'react-dom/client';
    // esm.sh serves a singleton per URL, so this is the SAME gsap instance the
    // component imports — exposing it on window lets the timeline scrubber
    // (play/pause/seek) drive the component's animations.
    import { gsap } from 'gsap';
    window.gsap = gsap;
    const rawCode = ${JSON.stringify(artifactCode)};
    async function mountComponent() {
      try {
        const transpiled = Babel.transform(rawCode, {
          filename: 'app.tsx',
          // Automatic runtime emits imports from "react/jsx-runtime" (mapped in
          // the importmap) instead of bare React.createElement, so components
          // render even when they don't "import React from 'react'".
          presets: [['react', { runtime: 'automatic' }], 'typescript']
        }).code;
        const blob = new Blob([transpiled], { type: 'application/javascript' });
        const url = URL.createObjectURL(blob);
        const module = await import(url);
        const App = module.default || Object.values(module).find(val => typeof val === 'function');
        if (!App) {
          throw new Error("No default export or React Component function found in the artifact code.");
        }
        const rootEl = document.getElementById('root');
        if (window.__reactRoot) {
          window.__reactRoot.unmount();
        }
        const root = createRoot(rootEl);
        window.__reactRoot = root;
        root.render(React.createElement(App));
        URL.revokeObjectURL(url);
        ${gsapBridge}
      } catch (err) {
        console.error("React Preview Exception:", err);
        document.getElementById('root').innerHTML = \`
          <div class="p-6 rounded-2xl border border-red-900/30 bg-red-950/10 text-red-400 font-mono text-xs max-w-md w-full">
            <h4 class="font-bold text-sm mb-2 text-red-300">Live Preview Compilation Failed</h4>
            <pre class="whitespace-pre-wrap break-all">\${err.message}</pre>
          </div>
        \`;
      }
    }
    mountComponent();
  </script>
</body>
</html>
      `;
    }

    previewIframeRef.current.srcdoc = compiledDoc;
  }, [artifactCode, artifactLang, artifactTitle, skillFiles]);

  useEffect(() => {
    if (!artifactCode) return;
    const handler = setTimeout(() => {
      runCompiledCode();
    }, 300);
    return () => clearTimeout(handler);
  }, [artifactCode, artifactView, runCompiledCode]);

  const groupedFiles = useCallback(() => {
    const groups: Record<string, SkillFile[]> = {};
    for (const f of skillFiles) {
      const slash = f.path.indexOf("/");
      const dir = slash === -1 ? "" : f.path.slice(0, f.path.lastIndexOf("/"));
      (groups[dir] ||= []).push(f);
    }
    return groups;
  }, [skillFiles]);

  const handleDownloadZip = useCallback(async () => {
    if (skillFiles.length === 0) return;
    const zip = new JSZip();
    const skillMd = skillFiles.find((f) => f.path.toUpperCase() === "SKILL.MD");
    const nameMatch = skillMd?.content.match(/^name:\s*(.+)$/m);
    const root =
      (nameMatch?.[1] || artifactTitle || "skill")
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

  // Download the built-in skill bundle for the current creator mode
  const handleDownloadCreatorSkill = useCallback(async () => {
    const skillFilesMap: Record<string, { files: { path: string; content: string }[]; name: string }> = {
      artifact: {
        name: "artifact-creator",
        files: [
          { path: "SKILL.md", content: ARTIFACT_CREATOR_SKILL_MD },
          { path: "references/sandbox.md", content: ARTIFACT_SANDBOX_REF },
          { path: "references/allowed-imports.md", content: ARTIFACT_IMPORTS_REF },
        ],
      },
      prompt: {
        name: "prompt-creator",
        files: [
          { path: "SKILL.md", content: PROMPT_CREATOR_SKILL_MD },
          { path: "references/patterns.md", content: PROMPT_PATTERNS_REF },
        ],
      },
      skill: {
        name: "skill-creator",
        files: [
          { path: "SKILL.md", content: SKILL_CREATOR_SKILL_MD },
          { path: "references/structure.md", content: SKILL_STRUCTURE_REF },
          { path: "references/examples.md", content: SKILL_EXAMPLES_REF },
        ],
      },
    };
    const bundle = skillFilesMap[mode] || skillFilesMap.artifact;
    const zip = new JSZip();
    for (const f of bundle.files) {
      zip.file(`${bundle.name}/${f.path}`, f.content);
    }
    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${bundle.name}.zip`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast({
      title: "Skill downloaded",
      description: `${bundle.name}.zip (${bundle.files.length} files) — install in .agents/skills/ or your MCP client.`,
    });
  }, [mode, toast]);

  const closeArtifact = useCallback(() => {
    setArtifact(null);
    setSkillFiles([]);
    setActiveFilePath(null);
    setArtifactView("preview");
    setVersions([]);
    setActiveVersionId(null);
    setArtifactDbId(null);
    setShareId(null);
    setIsPublic(false);
  }, []);

  if (!mounted) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[#070708] text-zinc-400">
        <div className="flex flex-col items-center gap-3">
          <Zap className="h-10 w-10 animate-pulse text-cyan-400" />
          <span className="text-sm font-semibold tracking-wider uppercase text-zinc-500">
            Loading AI Workspace...
          </span>
        </div>
      </div>
    );
  }

  const extractArtifact = (text: string): ArtifactItem | null => {
    const regex = /```(\w*)\r?\n([\s\S]*?)```/;
    const match = text.match(regex);
    if (match) {
      const language = match[1] || "markdown";
      const code = match[2].trim();
      const defaultTitle =
        mode === "prompt" ? "Custom Prompt Artifact" : mode === "skill" ? "Agent Skill Schema" : "Interactive Component";
      return { title: defaultTitle, language, code };
    }
    return null;
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast({ title: "Invalid File Type", description: "Please select an image file.", variant: "destructive" });
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => setSelectedImage(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleTriggerFileInput = () => fileInputRef.current?.click();
  const handleRemoveImage = () => {
    setSelectedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // --- Core: ensure we have a chatId, then send message ---
  const ensureChatId = async (): Promise<string | null> => {
    if (currentChatId) return currentChatId;
    const id = await createChat({ mode, model: currentModel, temperature });
    if (id) {
      setCurrentChatId(id);
      const url = new URL(window.location.href);
      url.searchParams.set("c", id);
      router.replace(url.pathname + url.search);
    }
    return id;
  };

  const handleStop = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
      setIsGenerating(false);
      toast({ title: "Stopped", description: "Generation aborted." });
    }
  };

  async function handleSendMessage(overrideVal?: any, overrideMode?: any, opts?: { regenerateFromIndex?: number }) {
    const textToSend = (typeof overrideVal === "string" ? overrideVal : inputVal).trim();
    if (!textToSend && !selectedImage) return;
    if (isGenerating) return;

    const userMsgId = Math.random().toString();
    const userMsgText = textToSend;
    const attachedImage = selectedImage;

    // For regenerate: we drop the last assistant message and reuse prior user message.
    let workingMessages = messages;
    if (opts?.regenerateFromIndex !== undefined) {
      workingMessages = messages.slice(0, opts.regenerateFromIndex);
      setMessages(workingMessages);
    }

    const newMsg: MessageItem = {
      id: userMsgId,
      role: "user",
      content: userMsgText || "Analyze this design mockup.",
      image: attachedImage || undefined,
      inputTokens: estimateTokens(userMsgText || "Analyze this design mockup."),
    };

    // Build the message list the UI sees
    const afterUser = [...workingMessages, newMsg];
    setMessages(afterUser);
    setInputVal("");
    setSelectedImage(null);
    setIsGenerating(true);
    setMobilePane("chat");

    // Acquire a chat id (lazily create one if needed)
    const chatId = await ensureChatId();

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const activeMode =
        overrideMode === "prompt" || overrideMode === "skill" || overrideMode === "artifact"
          ? overrideMode
          : mode;
      const systemPromptContent =
        activeMode === "prompt"
          ? PROMPT_CREATOR_SYSTEM
          : activeMode === "skill"
          ? SKILL_CREATOR_SYSTEM
          : ARTIFACT_CREATOR_SYSTEM;

      const formattedHistory: Array<{ role: string; content: any }> = [
        { role: "system", content: systemPromptContent },
      ];

      workingMessages.forEach((m) => {
        if (m.role === "assistant" && !m.content) return; // skip empty placeholders
        if (m.image) {
          formattedHistory.push({
            role: m.role,
            content: [
              { type: "text", text: m.content },
              { type: "image_url", image_url: { url: m.image } },
            ],
          });
        } else {
          formattedHistory.push({ role: m.role, content: m.content });
        }
      });

      if (attachedImage) {
        formattedHistory.push({
          role: "user",
          content: [
            {
              type: "text",
              text: userMsgText || "Analyze this design mockup and generate a prompt or schema based on it.",
            },
            { type: "image_url", image_url: { url: attachedImage } },
          ],
        });
      } else {
        formattedHistory.push({ role: "user", content: userMsgText });
      }

      const wantsVision = !!attachedImage;
      const targetModel = wantsVision
        ? MODEL_OPTIONS.find((m) => m.vision)?.id || currentModel
        : currentModel;

      const response = await fetch("/api/glm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: targetModel,
          messages: formattedHistory,
          temperature,
          stream: true,
        }),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        throw new Error("Failed to fetch response from proxy route");
      }

      const assistantMsgId = Math.random().toString();
      setMessages((prev) => [...prev, { id: assistantMsgId, role: "assistant", content: "" }]);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let fullContent = "";
      let fullReasoning = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let lineBreakIdx;
        while ((lineBreakIdx = buffer.indexOf("\n")) !== -1) {
          const line = buffer.slice(0, lineBreakIdx).trim();
          buffer = buffer.slice(lineBreakIdx + 1);
          if (line.startsWith("data:")) {
            const dataStr = line.slice(5).trim();
            if (dataStr === "[DONE]") continue;
            try {
              const json = JSON.parse(dataStr);
              const delta = json.choices?.[0]?.delta ?? {};
              const text = delta.content || "";
              const reasoningText = delta.reasoning_content || "";
              if (text) fullContent += text;
              if (reasoningText) fullReasoning += reasoningText;
              if (text || reasoningText) {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantMsgId
                      ? { ...m, content: fullContent, reasoning: fullReasoning, model: targetModel }
                      : m
                  )
                );
              }
            } catch {
              // ignore partial JSON
            }
          }
        }
      }

      const assistantReply = fullContent.trim();
      const outputTokens = estimateTokens(assistantReply);
      const finalAssistantMsg: MessageItem = {
        id: assistantMsgId,
        role: "assistant",
        content: assistantReply,
        reasoning: fullReasoning || undefined,
        model: targetModel,
        outputTokens,
        saved: false,
      };
      setMessages((prev) =>
        prev.map((m) => (m.id === assistantMsgId ? { ...m, outputTokens, saved: false } : m))
      );

      // Extract artifact / skill bundle / multi-file React project.
      // Skill mode → markdown skill bundle. Artifact mode → may also emit a
      // multi-file React project (=== FILE: path === markers with .tsx/.ts).
      const bundle =
        activeMode === "skill"
          ? extractSkillBundle(assistantReply)
          : activeMode === "artifact"
          ? extractSkillBundle(assistantReply)
          : null;
      // Only treat a bundle as a React project in artifact mode if it has
      // .tsx/.jsx files. In skill mode, always load the bundle as the skill.
      const isReactBundle =
        !!bundle && bundle.length > 0 && activeMode === "artifact" && isReactProjectBundle(bundle);
      let extractedArtifact: ArtifactItem | null = null;
      let extractedFiles: SkillFile[] | null = null;

      if (bundle && bundle.length > 0 && (activeMode === "skill" || isReactBundle)) {
        const entry = isReactBundle
          ? { path: pickEntryPath(bundle), language: "tsx", content: bundle.find((f) => f.path === pickEntryPath(bundle))?.content || bundle[0].content }
          : (bundle.find((f) => f.path.toUpperCase() === "SKILL.MD") || bundle[0]);
        setSkillFiles(bundle);
        setActiveFilePath(entry.path);
        extractedArtifact = { title: entry.path, language: entry.language, code: entry.content };
        extractedFiles = bundle;
        setArtifact(extractedArtifact);
        pushNewVersion(entry.path, entry.language, entry.content, bundle);
        toast({
          title: isReactBundle ? "Multi-file Project Created!" : "Skill Bundle Created!",
          description: `${bundle.length} file${bundle.length > 1 ? "s" : ""} loaded into the workspace.`,
        });
      } else {
        const extracted = extractArtifact(assistantReply);
        if (extracted) {
          setSkillFiles([]);
          setActiveFilePath(null);
          const title =
            activeMode === "prompt"
              ? "Unified System Prompt"
              : activeMode === "skill"
              ? "Agent Tool Schema"
              : "Interactive Component";
          extractedArtifact = { title, language: extracted.language, code: extracted.code };
          setArtifact(extractedArtifact);
          pushNewVersion(title, extracted.language, extracted.code);
          toast({
            title: "Artifact Extracted!",
            description: "Structured prompt / skill has been loaded in the right panel.",
          });
        }
      }

      // --- Persist to DB / localStorage ---
      if (chatId) {
        await saveChat(chatId, {
          messages: [
            { ...newMsg, saved: true } as NewMessagePayloadLike,
            {
              role: "assistant",
              content: assistantReply,
              reasoning: fullReasoning || undefined,
              model: targetModel,
              outputTokens,
            } as NewMessagePayloadLike,
          ] as any,
          artifact: extractedArtifact
            ? {
                title: extractedArtifact.title,
                language: extractedArtifact.language,
                code: extractedArtifact.code,
                skillFiles: extractedFiles ?? null,
              }
            : undefined,
          newVersion: !!extractedArtifact,
        });
        // mark saved
        setMessages((prev) =>
          prev.map((m) =>
            m.id === userMsgId || m.id === assistantMsgId ? { ...m, saved: true } : m
          )
        );
      }
    } catch (err: any) {
      if (err?.name === "AbortError") {
        // Already handled by handleStop
      } else {
        console.error(err);
        toast({
          title: "Generation Failed",
          description: err.message || "Failed to communicate with Z.AI proxy route.",
          variant: "destructive",
        });
      }
    } finally {
      abortRef.current = null;
      setIsGenerating(false);
    }
  }

  // Regenerate from a given assistant message index
  const handleRegenerate = (assistantMsgId: string) => {
    if (isGenerating) return;
    const idx = messages.findIndex((m) => m.id === assistantMsgId);
    if (idx < 1) return;
    // The user message is at idx - 1
    const userMsg = messages[idx - 1];
    if (userMsg.role !== "user") return;
    // Re-send from the user message, replacing everything from idx onward
    handleSendMessage(userMsg.content, mode, { regenerateFromIndex: idx });
  };

  // Edit a user message — replaces it + drops subsequent, then re-sends
  const handleStartEdit = (msg: MessageItem) => {
    setEditingMsgId(msg.id);
    setEditingText(msg.content);
  };
  const handleCancelEdit = () => {
    setEditingMsgId(null);
    setEditingText("");
  };
  const handleSaveEdit = () => {
    if (!editingMsgId) return;
    const idx = messages.findIndex((m) => m.id === editingMsgId);
    if (idx < 0) return;
    const newText = editingText.trim();
    if (!newText) {
      handleCancelEdit();
      return;
    }
    // Replace the user message content + drop everything after it, then re-send
    handleCancelEdit();
    handleSendMessage(newText, mode, { regenerateFromIndex: idx });
  };

  // --- New chat ---
  const handleNewChat = async () => {
    if (isGenerating) handleStop();
    setCurrentChatId(null);
    setMessages([]);
    setArtifact(null);
    setSkillFiles([]);
    setActiveFilePath(null);
    setVersions([]);
    setActiveVersionId(null);
    setArtifactDbId(null);
    setShareId(null);
    setIsPublic(false);
    setInputVal("");
    const getGreeting = (m: string) =>
      m === "artifact"
        ? "Hello! I am your Z.AI Artifact Creator. Describe the interactive UI component, layout, or animations you want to build, and I will write optimized React TSX/JSX or HTML code that you can preview and tweak live."
        : m === "prompt"
        ? "Hello! I am your Z.AI Prompt Creator. I can help you design custom developer prompts, `.cursorrules`, or developer briefs."
        : "Hello! I am your Z.AI Skill Creator. Describe what your agent needs to do and I will compile the files.";
    setMessages([{ id: "seed-greet", role: "assistant", content: getGreeting(mode) }]);
    router.replace("/chat");
    setMobilePane("chat");
  };

  const handleSelectChat = (id: string) => {
    if (isGenerating) handleStop();
    setCurrentChatId(id);
    const url = new URL(window.location.href);
    url.searchParams.set("c", id);
    url.searchParams.delete("prompt");
    url.searchParams.delete("autoSend");
    router.replace(url.pathname + url.search);
    setMobilePane("chat");
  };

  const handleDeleteChat = async (id: string) => {
    await deleteChat(id);
    if (id === currentChatId) {
      await handleNewChat();
    }
  };

  // --- Share artifact ---
  const handleToggleShare = async () => {
    if (!artifactDbId) {
      toast({ title: "Save first", description: "Generate an artifact to share it.", variant: "destructive" });
      return;
    }
    setSharing(true);
    const result = await togglePublic(artifactDbId, !isPublic);
    setSharing(false);
    if (result) {
      setIsPublic(!isPublic);
      if (result.shareId) {
        setShareId(result.shareId);
        const url = `${window.location.origin}/a/${result.shareId}`;
        navigator.clipboard.writeText(url).then(() => {
          toast({
            title: "Public link copied!",
            description: "Anyone with the link can view this artifact.",
          });
        });
      } else {
        toast({ title: "Artifact set to private" });
      }
    } else {
      toast({ title: "Sharing failed", description: "Sign in to share artifacts.", variant: "destructive" });
    }
  };

  const handleCopyRaw = () => {
    if (!artifactCode) return;
    navigator.clipboard.writeText(artifactCode).then(() => {
      setCopied(true);
      toast({ title: "Copied!", description: "Raw artifact content copied to clipboard." });
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleCopyAsMarkdown = () => {
    const md = getArtifactAsMarkdown();
    if (!md) return;
    navigator.clipboard.writeText(md).then(() => {
      setCopiedMd(true);
      toast({ title: "Copied as Markdown!", description: "Artifact with markdown fencing copied to clipboard." });
      setTimeout(() => setCopiedMd(false), 2000);
    });
  };

  const handleDownloadArtifact = () => {
    if (!artifactCode) return;
    const blob = new Blob([artifactCode], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const ext =
      artifactLang === "json"
        ? ".json"
        : artifactLang === "yaml"
        ? ".yaml"
        : artifactLang === "tsx" || artifactLang === "jsx" || artifactLang === "ts" || artifactLang === "js"
        ? `.${artifactLang}`
        : artifactLang === "html"
        ? ".html"
        : ".md";
    const filename = (artifactTitle.toLowerCase().replace(/\s+/g, "-") || "artifact") + ext;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast({ title: "Downloaded", description: `Saved as ${filename}` });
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
    toast({ title: "Downloaded as Markdown", description: `Saved as ${filename}` });
  };

  const handleQuickTemplate = (text: string) => setInputVal(text);

  // --- Export targets ---
  const exportInput = (): { title: string; language: string; code: string; files: SkillFile[] | null } | null => {
    if (!artifactCode) return null;
    return {
      title: artifactTitle || "artifact",
      language: artifactLang,
      code: artifactCode,
      files: skillFiles.length > 0 ? skillFiles.map((f) => ({ path: f.path, content: f.content, language: f.language })) : null,
    };
  };

  const handleExportCodeSandbox = () => {
    const input = exportInput();
    if (!input) return;
    const url = codesandboxUrl(input);
    window.open(url, "_blank", "noopener,noreferrer");
    toast({ title: "Opening CodeSandbox…", description: "A new sandbox is being provisioned." });
  };

  const postToForm = (url: string, fields: Record<string, string>) => {
    const form = document.createElement("form");
    form.method = "POST";
    form.action = url;
    form.target = "_blank";
    for (const [name, value] of Object.entries(fields)) {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = name;
      input.value = value;
      form.appendChild(input);
    }
    document.body.appendChild(form);
    form.submit();
    document.body.removeChild(form);
  };

  const handleExportStackBlitz = () => {
    const input = exportInput();
    if (!input) return;
    const { url, fields } = buildStackBlitzForm(input);
    postToForm(url, fields);
    toast({ title: "Opening StackBlitz…" });
  };

  const handleExportJsFiddle = () => {
    const input = exportInput();
    if (!input) return;
    const { url, fields } = buildJsFiddleForm(input);
    postToForm(url, fields);
    toast({ title: "Opening JSFiddle…" });
  };

  const handleOpenVercelDialog = () => {
    if (!artifactCode) return;
    setVercelProjectName(exportSlug(artifactTitle || "gsap-lab-artifact"));
    setVercelResult(null);
    const savedToken = typeof window !== "undefined" ? localStorage.getItem("gsap-lab:vercel-token") || "" : "";
    setVercelToken(savedToken);
    setShowVercelDialog(true);
  };

  const handleVercelDeploy = async () => {
    const input = exportInput();
    if (!input || !vercelToken.trim()) return;
    setVercelDeploying(true);
    setVercelResult(null);
    try {
      if (typeof window !== "undefined") {
        localStorage.setItem("gsap-lab:vercel-token", vercelToken.trim());
      }
      const files = buildVercelFiles(input);
      const res = await fetch("/api/vercel/deploy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: vercelToken.trim(), projectName: vercelProjectName, files }),
      });
      const data = await res.json();
      if (!res.ok) {
        setVercelResult({ error: data.details || data.error || "Deploy failed" });
      } else {
        setVercelResult({ url: data.url });
        toast({ title: "Deployed!", description: data.url });
      }
    } catch (err: any) {
      setVercelResult({ error: err.message });
    } finally {
      setVercelDeploying(false);
    }
  };

  // --- Snippet library ---
  const handleOpenSnippetDialog = () => {
    if (!artifactCode) return;
    setSnippetDraft({ title: artifactTitle || "Snippet", tags: artifactLang });
    setShowSnippetDialog(true);
  };
  const handleSaveSnippet = async () => {
    if (!artifactCode) return;
    const snip = await snippetsApi.addSnippet({
      title: snippetDraft.title.trim() || "Snippet",
      language: artifactLang,
      code: artifactCode,
      tags: snippetDraft.tags.trim(),
      source: "chat",
    });
    if (snip) {
      setSavedSnippetFor(snippetDraft.title);
      toast({ title: "Snippet saved!", description: "Find it in the Playground snippets library." });
      setShowSnippetDialog(false);
      setTimeout(() => setSavedSnippetFor(null), 1500);
    } else {
      toast({ title: "Save failed", variant: "destructive" });
    }
  };
  const handleSaveSnippetFromCode = async (code: string, lang: string, title: string) => {
    const snip = await snippetsApi.addSnippet({
      title: title.slice(0, 60) || "Code snippet",
      language: lang,
      code,
      tags: lang,
      source: "chat",
    });
    if (snip) {
      toast({ title: "Snippet saved!", description: "Find it in the Playground snippets library." });
    } else {
      toast({ title: "Save failed", variant: "destructive" });
    }
  };

  // --- Version labels ---
  const handleSaveVersionLabel = (versionId: string) => {
    setVersions((prev) =>
      prev.map((v) => (v.id === versionId ? { ...v, label: versionLabelDraft.trim() || undefined } : v))
    );
    setEditingVersionId(null);
    // Persist label via saveChat (best-effort; labels live in the version object)
    if (currentChatId && artifactDbId) {
      // The save endpoint upserts the latest artifact + appends a version; to
      // update an existing version's label we'd need a dedicated endpoint. For
      // now the label is persisted locally in the versions state and re-saved
      // when the chat is next saved with a new version. Acceptable for v1.
    }
  };
  const startEditVersionLabel = (v: ArtifactVersion) => {
    setEditingVersionId(v.id);
    setVersionLabelDraft(v.label || "");
  };

  const handleClearConsole = () => setConsoleLogs([]);

  const handleFixThis = () => {
    const errors = consoleLogs.filter((l) => l.type === "error");
    if (errors.length === 0 || !artifactCode) return;
    const errorText = errors.map((e, i) => `${i + 1}. ${e.text}`).join("\n");
    const prompt = `The live preview is throwing these errors:\n\n${errorText}\n\nHere is the current code:\n\n\`\`\`${artifactLang}\n${artifactCode}\n\`\`\`\n\nFix the errors and output the complete corrected component. Make sure it runs without any console errors.`;
    setMobilePane("chat");
    handleSendMessage(prompt, mode);
  };

  const currentModelOption = MODEL_OPTIONS.find((m) => m.id === currentModel) || MODEL_OPTIONS[0];

  return (
    <div className="relative flex h-screen w-screen flex-col overflow-hidden bg-[#060608] text-zinc-100 antialiased">
      {/* Background gradients */}
      <div className="pointer-events-none absolute inset-0 z-0 opacity-10">
        <div className="absolute top-0 left-1/3 h-[500px] w-[500px] rounded-full bg-cyan-500/25 blur-[120px]" />
        <div className="absolute bottom-0 right-1/3 h-[500px] w-[500px] rounded-full bg-violet-600/15 blur-[150px]" />
      </div>

      {/* Header */}
      <header className="relative z-10 flex h-14 w-full shrink-0 items-center justify-between border-b border-white/5 bg-[#070709]/80 px-3 sm:px-6 backdrop-blur-md">
        <div className="flex items-center gap-2 sm:gap-6">
          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500 text-[#070709] transition-transform hover:scale-105 active:scale-95 shadow-[0_0_15px_rgba(6,182,212,0.4)]"
            >
              <Zap className="h-4 w-4 fill-current" />
            </Link>
            <div className="flex flex-col leading-none">
              <span className="text-xs font-black tracking-wider uppercase text-zinc-100 flex items-center gap-1.5">
                GSAP Lab{" "}
                <span className="rounded bg-cyan-950 px-1.5 py-0.5 text-[8px] font-semibold text-cyan-400 border border-cyan-850">
                  AI Copilot
                </span>
              </span>
              <span className="text-[9px] text-zinc-500 mt-0.5 hidden sm:block">Prompt & Skill Creator</span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/"
            className="hidden sm:flex items-center gap-1 text-[11px] font-semibold text-zinc-400 hover:text-zinc-200 bg-white/5 border border-white/5 px-2.5 py-1 rounded-lg transition-colors"
          >
            <ArrowLeft className="h-3 w-3" />
            Library
          </Link>
          <Link
            href="/playground"
            className="hidden md:flex text-[11px] font-semibold text-[var(--accent-cyan)] hover:text-cyan-400 transition-colors px-2.5 py-1 hover:bg-cyan-95/20 rounded-lg"
          >
            Playground
          </Link>
          <Link
            href="/motion"
            className="hidden md:flex text-[11px] font-semibold text-[var(--accent-rose)] hover:text-rose-400 transition-colors px-2.5 py-1 hover:bg-rose-95/20 rounded-lg"
          >
            Motion
          </Link>
          <Link
            href="/css"
            className="hidden md:flex text-[11px] font-semibold text-[var(--accent-violet)] hover:text-violet-400 transition-colors px-2.5 py-1 hover:bg-violet-95/20 rounded-lg"
          >
            CSS Effects
          </Link>
          {/* Mobile pane toggle */}
          <div className="flex md:hidden items-center bg-zinc-950 border border-white/5 rounded-lg overflow-hidden">
            <button
              onClick={() => setMobilePane("chat")}
              className={`px-2 py-1 text-[10px] font-bold uppercase cursor-pointer ${
                mobilePane === "chat" ? "bg-cyan-950/40 text-cyan-400" : "text-zinc-500"
              }`}
            >
              Chat
            </button>
            <button
              onClick={() => setMobilePane("artifact")}
              className={`px-2 py-1 text-[10px] font-bold uppercase cursor-pointer ${
                mobilePane === "artifact" ? "bg-cyan-950/40 text-cyan-400" : "text-zinc-500"
              }`}
            >
              Artifact
            </button>
          </div>
          <UserMenu />
        </nav>
      </header>

      {/* Main split viewport: Sidebar | Chat | Artifact */}
      <main className="relative z-10 flex flex-1 w-full overflow-hidden">
        {/* Conversations sidebar — desktop (toggleable) */}
        {sidebarOpen && (
          <aside className="hidden md:block w-[230px] shrink-0 h-full border-r border-white/5">
            <ConversationsSidebar
              chats={chats}
              currentChatId={currentChatId}
              loading={loadingList}
              authed={authed}
              onSelect={handleSelectChat}
              onNew={handleNewChat}
              onRename={renameChat}
              onDelete={handleDeleteChat}
            />
          </aside>
        )}

        {/* Mobile sidebar drawer */}
        <div
          className={`md:hidden fixed inset-y-0 left-0 z-50 w-[260px] transition-transform duration-200 ${
            mobilePane === "chat" && !sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
          style={{ top: "3.5rem" }}
        >
          <ConversationsSidebar
            chats={chats}
            currentChatId={currentChatId}
            loading={loadingList}
            authed={authed}
            onSelect={handleSelectChat}
            onNew={handleNewChat}
            onRename={renameChat}
            onDelete={handleDeleteChat}
          />
        </div>

        <ResizablePanelGroup direction="horizontal" className="flex-1">
          {/* Left panel: Multimodal Chat Interface */}
          <ResizablePanel
            defaultSize={50}
            minSize={30}
            className={`${mobilePane === "chat" ? "block" : "hidden"} md:block`}
          >
            <div className="flex h-full flex-col bg-[#070709]">
              {/* Workspace Header */}
              <div className="flex h-10 w-full shrink-0 items-center justify-between border-b border-white/5 bg-[#09090c] px-3 sm:px-4">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setSidebarOpen((v) => !v)}
                    title={sidebarOpen ? "Hide chats" : "Show chats"}
                    className="hidden md:flex h-7 w-7 items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-200 hover:bg-white/5 cursor-pointer"
                  >
                    {sidebarOpen ? <PanelLeftClose className="h-3.5 w-3.5" /> : <PanelLeft className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    onClick={() => setSidebarOpen(true)}
                    className="md:hidden flex h-7 w-7 items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-200 hover:bg-white/5 cursor-pointer"
                    title="Show chats"
                  >
                    <PanelLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setMode("artifact")}
                    className={`flex h-full items-center gap-1.5 px-2 sm:px-3 text-xs font-semibold uppercase tracking-wider transition-all border-b-2 cursor-pointer ${
                      mode === "artifact"
                        ? "border-cyan-500 text-cyan-400 font-bold bg-cyan-950/5"
                        : "border-transparent text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Artifact</span>
                  </button>
                  <button
                    onClick={() => setMode("prompt")}
                    className={`flex h-full items-center gap-1.5 px-2 sm:px-3 text-xs font-semibold uppercase tracking-wider transition-all border-b-2 cursor-pointer ${
                      mode === "prompt"
                        ? "border-cyan-500 text-cyan-400 font-bold bg-cyan-950/5"
                        : "border-transparent text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    <FileCode className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Prompt</span>
                  </button>
                  <button
                    onClick={() => setMode("skill")}
                    className={`flex h-full items-center gap-1.5 px-2 sm:px-3 text-xs font-semibold uppercase tracking-wider transition-all border-b-2 cursor-pointer ${
                      mode === "skill"
                        ? "border-cyan-500 text-cyan-400 font-bold bg-cyan-950/5"
                        : "border-transparent text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    <Wrench className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Skill</span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={handleDownloadCreatorSkill}
                    title={`Download the ${mode} creator as an installable Agent Skill (.zip)`}
                    className="flex h-7 items-center gap-1 rounded-lg bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 border border-amber-500/20 px-2 text-[10px] font-bold transition-colors cursor-pointer"
                  >
                    <Package className="h-3 w-3" />
                    <span className="hidden sm:inline">Get Skill</span>
                  </button>
                  <button
                    onClick={handleNewChat}
                    title="New chat"
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-500 hover:text-cyan-400 hover:bg-cyan-500/10 cursor-pointer"
                  >
                    <MessageSquarePlus className="h-3.5 w-3.5" />
                  </button>
                  <span className="text-[9px] uppercase font-mono tracking-widest bg-zinc-950 border border-white/5 px-2 py-0.5 rounded text-zinc-500 hidden sm:inline">
                    {selectedImage ? "Vision" : isGenerating ? "Generating" : "Reasoning"}
                  </span>
                </div>
              </div>

              {/* Chat Conversation Scroll Area */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 scrollbar-thin select-text">
                {messages.map((m, idx) => {
                  const isLastAssistant =
                    m.role === "assistant" &&
                    idx === messages.length - 1 &&
                    !isGenerating &&
                    m.id !== "seed-greet" &&
                    !!m.content;
                  const canEdit = m.role === "user" && m.id !== "seed-greet" && !isGenerating;
                  const isEditing = editingMsgId === m.id;
                  return (
                    <div
                      key={m.id}
                      className={`group/msg flex gap-3 max-w-[90%] sm:max-w-[85%] ${
                        m.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
                      }`}
                    >
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-xs font-black ${
                          m.role === "user"
                            ? "bg-zinc-900 border-white/10 text-zinc-400"
                            : "bg-cyan-950/30 border-cyan-500/20 text-cyan-400"
                        }`}
                      >
                        {m.role === "user" ? "ME" : <Sparkles className="h-3.5 w-3.5" />}
                      </div>

                      <div
                        className={`flex flex-col gap-2 rounded-2xl px-3 sm:px-4 py-3 border text-xs leading-relaxed font-medium ${
                          m.role === "user"
                            ? "bg-zinc-900/60 border-white/5 text-zinc-200"
                            : "bg-zinc-950/40 border-cyan-500/5 text-zinc-300 shadow-[0_0_15px_rgba(6,182,212,0.02)]"
                        }`}
                      >
                        {m.image && (
                          <div className="relative max-w-[200px] rounded-lg overflow-hidden border border-white/10 mb-2">
                            <img src={m.image} alt="Uploaded attachment" className="w-full h-auto object-cover" />
                          </div>
                        )}

                        {m.role === "assistant" && m.reasoning &&
                          (() => {
                            const isThinking = !m.content;
                            const isOpen = openReasoning[m.id] ?? isThinking;
                            return (
                              <div className="rounded-xl border border-cyan-500/10 bg-cyan-950/10 overflow-hidden">
                                <button
                                  onClick={() =>
                                    setOpenReasoning((prev) => ({ ...prev, [m.id]: !isOpen }))
                                  }
                                  className="flex w-full items-center gap-2 px-3 py-2 text-[11px] font-semibold text-cyan-300/80 hover:text-cyan-200 transition-colors cursor-pointer"
                                >
                                  <Brain className={`h-3 w-3 shrink-0 ${isThinking ? "animate-pulse" : ""}`} />
                                  <span>{isThinking ? "Thinking…" : "Reasoning"}</span>
                                  <ChevronDown
                                    className={`h-3 w-3 ml-auto shrink-0 transition-transform ${isOpen ? "" : "-rotate-90"}`}
                                  />
                                </button>
                                {isOpen && (
                                  <div className="border-t border-cyan-500/10 px-3 py-2 max-h-64 overflow-y-auto text-[11px] leading-relaxed text-zinc-400 whitespace-pre-wrap font-mono">
                                    {m.reasoning}
                                  </div>
                                )}
                              </div>
                            );
                          })()}

                        {isEditing ? (
                          <div className="flex flex-col gap-2 min-w-[260px]">
                            <textarea
                              autoFocus
                              value={editingText}
                              onChange={(e) => setEditingText(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey) {
                                  e.preventDefault();
                                  handleSaveEdit();
                                }
                                if (e.key === "Escape") handleCancelEdit();
                              }}
                              className="bg-zinc-950 border border-cyan-500/40 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none resize-none min-h-[60px]"
                            />
                            <div className="flex items-center gap-1.5 justify-end">
                              <button
                                onClick={handleCancelEdit}
                                className="flex items-center gap-1 text-[10px] font-bold text-zinc-500 hover:text-zinc-300 px-2 py-1 rounded cursor-pointer"
                              >
                                <X className="h-3 w-3" /> Cancel
                              </button>
                              <button
                                onClick={handleSaveEdit}
                                className="flex items-center gap-1 text-[10px] font-bold text-cyan-400 hover:text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20 px-2 py-1 rounded cursor-pointer"
                              >
                                <Check className="h-3 w-3" /> Save & resend
                              </button>
                            </div>
                          </div>
                        ) : (
                          m.content && (
                            <div className="prose prose-invert max-w-none text-xs leading-relaxed text-zinc-300">
                              <ReactMarkdown>{m.content}</ReactMarkdown>
                            </div>
                          )
                        )}

                        {/* Token readout + message actions */}
                        {!isEditing && (m.inputTokens || m.outputTokens || isLastAssistant || canEdit) && (
                          <div className="flex items-center justify-between gap-2 mt-1">
                            <div className="flex items-center gap-2 text-[9px] font-mono text-zinc-600">
                              {m.model && (
                                <span className="bg-zinc-900/60 border border-white/5 px-1.5 py-0.5 rounded text-zinc-500">
                                  {m.model}
                                </span>
                              )}
                              {(m.inputTokens || m.outputTokens) && (
                                <span>
                                  {m.inputTokens ? `↑${m.inputTokens}` : ""}{" "}
                                  {m.outputTokens ? `↓${m.outputTokens}` : ""} tok
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-0.5 opacity-0 group-hover/msg:opacity-100 transition-opacity">
                              {canEdit && (
                                <button
                                  onClick={() => handleStartEdit(m)}
                                  title="Edit & resend"
                                  className="flex h-5 w-5 items-center justify-center rounded text-zinc-500 hover:text-zinc-200 hover:bg-white/5 cursor-pointer"
                                >
                                  <Edit3 className="h-3 w-3" />
                                </button>
                              )}
                              {isLastAssistant && (
                                <button
                                  onClick={() => handleRegenerate(m.id)}
                                  title="Regenerate response"
                                  className="flex h-5 w-5 items-center justify-center rounded text-zinc-500 hover:text-cyan-400 hover:bg-cyan-500/10 cursor-pointer"
                                >
                                  <RotateCcw className="h-3 w-3" />
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {isGenerating && (
                  <div className="flex gap-3 max-w-[80%] mr-auto">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-950/30 border border-cyan-500/25 text-cyan-400">
                      <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                    </div>
                    <div className="flex flex-col justify-center gap-1.5 p-3 rounded-2xl bg-zinc-950/40 border border-cyan-500/5 text-xs text-zinc-400 font-semibold font-mono">
                      <span>GLM reasoning about {mode} details...</span>
                    </div>
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>

              {/* Chat Input Console Container */}
              <div className="border-t border-white/5 bg-[#09090c]/40 p-3 sm:p-4 space-y-3">
                {/* Suggestions Pills */}
                {messages.length <= 1 && !isGenerating && (
                  <div className="flex flex-wrap gap-2 pb-1.5">
                    {mode === "artifact" ? (
                      <>
                        <button
                          onClick={() => handleQuickTemplate("Create a floating 3D particle sphere scene as a standalone HTML page using Three.js and Tailwind CSS.")}
                          className="bg-white/5 hover:bg-white/10 border border-white/5 rounded-full px-2.5 py-1 text-[10px] font-semibold text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                        >
                          3D Three.js Particles
                        </button>
                        <button
                          onClick={() => handleQuickTemplate("Create an interactive horizontal scrolling feature timeline as a standalone HTML page using GSAP ScrollTrigger.")}
                          className="bg-white/5 hover:bg-white/10 border border-white/5 rounded-full px-2.5 py-1 text-[10px] font-semibold text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                        >
                          GSAP Timeline Feature
                        </button>
                      </>
                    ) : mode === "prompt" ? (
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

                {/* Model picker + temperature + stop */}
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="flex items-center bg-zinc-950 border border-white/5 rounded-lg overflow-hidden">
                    <Cpu className="h-3 w-3 text-cyan-400 ml-2" />
                    <select
                      value={currentModel}
                      onChange={(e) => setCurrentModel(e.target.value)}
                      className="bg-transparent text-[10px] font-bold text-cyan-400 border-none focus:outline-none cursor-pointer pl-1.5 pr-2 py-1"
                    >
                      {MODEL_OPTIONS.map((m) => (
                        <option key={m.id} value={m.id} className="bg-[#0b0c10] text-zinc-300">
                          {m.label} — {m.description}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    onClick={() => setShowSettings((v) => !v)}
                    className={`flex items-center gap-1 bg-zinc-950 border border-white/5 rounded-lg px-2 py-1 text-[10px] font-bold transition-colors cursor-pointer ${
                      showSettings ? "text-cyan-400 border-cyan-500/30" : "text-zinc-400 hover:text-zinc-200"
                    }`}
                    title="Temperature"
                  >
                    <Gauge className="h-3 w-3" />
                    {temperature.toFixed(1)}
                  </button>

                  {isGenerating && (
                    <button
                      onClick={handleStop}
                      className="flex items-center gap-1 bg-rose-500/10 border border-rose-500/30 rounded-lg px-2 py-1 text-[10px] font-bold text-rose-400 hover:bg-rose-500/20 transition-colors cursor-pointer"
                    >
                      <Square className="h-2.5 w-2.5 fill-current" />
                      Stop
                    </button>
                  )}
                </div>

                {showSettings && (
                  <div className="flex items-center gap-3 bg-zinc-950 border border-cyan-500/20 rounded-lg px-3 py-2">
                    <Gauge className="h-3 w-3 text-cyan-400" />
                    <span className="text-[10px] font-bold text-zinc-400 uppercase">Temp</span>
                    <input
                      type="range"
                      min="0"
                      max="1.5"
                      step="0.1"
                      value={temperature}
                      onChange={(e) => setTemperature(parseFloat(e.target.value))}
                      className="flex-1 h-1 accent-cyan-500 cursor-pointer"
                    />
                    <span className="text-[10px] font-mono text-cyan-400 w-8 text-right">
                      {temperature.toFixed(1)}
                    </span>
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
                    placeholder={`Describe the ${
                      mode === "prompt"
                        ? "developer rules/prompts"
                        : mode === "skill"
                        ? "tool skill specifications"
                        : "interactive UI components or pages"
                    } you want to synthesize...`}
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
                      <span className="text-[9px] font-mono text-zinc-600 ml-1 hidden sm:inline">
                        {inputVal ? `~${estimateTokens(inputVal)} tok in` : ""}
                      </span>
                    </div>

                    {isGenerating ? (
                      <Button
                        onClick={handleStop}
                        className="h-8 bg-rose-500 text-white hover:bg-rose-400 font-extrabold text-xs px-4 rounded-xl flex items-center gap-1.5 cursor-pointer border-none"
                      >
                        <Square className="h-3 w-3 fill-current" />
                        Stop
                      </Button>
                    ) : (
                      <Button
                        onClick={() => handleSendMessage()}
                        disabled={!inputVal.trim() && !selectedImage}
                        className="h-8 bg-cyan-500 text-zinc-950 hover:bg-cyan-400 font-extrabold text-xs px-4 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-[0_0_15px_rgba(6,182,212,0.25)] border-none"
                      >
                        <Send className="h-3 w-3 fill-current" />
                        Generate
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </ResizablePanel>

          {/* Resizable Splitter Handle */}
          <ResizableHandle
            withHandle
            className={`hidden md:flex w-1.5 bg-zinc-950 border-x border-white/5 hover:bg-cyan-500/20 active:bg-cyan-500/50 transition-colors`}
          />

          {/* Right panel: Active Artifact Workspace */}
          <ResizablePanel
            defaultSize={50}
            minSize={30}
            className={`${mobilePane === "artifact" ? "block" : "hidden"} md:block`}
          >
            <div className="flex h-full flex-col bg-[#060608]">
              {/* Artifact Toolbar Header */}
              {artifactCode ? (
                <>
                  <div className="flex h-10 w-full shrink-0 items-center justify-between border-b border-white/5 bg-[#09090c] px-3 sm:px-4">
                    <div className="flex items-center gap-2 min-w-0 overflow-hidden mr-2">
                      <FileText className="h-4 w-4 text-cyan-400 shrink-0" />
                      <input
                        type="text"
                        value={artifactTitle}
                        onChange={(e) => setArtifactTitle(e.target.value)}
                        className="bg-transparent text-xs font-bold text-zinc-200 border-none outline-none focus:text-white min-w-0 flex-1 max-w-[150px] truncate"
                      />
                      <span className="rounded bg-zinc-900 border border-white/5 px-1.5 py-0.5 text-[9px] font-mono font-semibold text-zinc-500 uppercase shrink-0">
                        {artifactLang}
                      </span>
                      {skillFiles.length > 0 && (
                        <span className="rounded bg-cyan-950/40 border border-cyan-500/20 px-1.5 py-0.5 text-[9px] font-mono font-bold text-cyan-400 uppercase flex items-center gap-1 shrink-0">
                          <Folder className="h-2.5 w-2.5" />
                          {skillFiles.length}
                        </span>
                      )}
                      {versions.length > 1 && (
                        <div className="relative flex items-center gap-1.5 bg-zinc-950 border border-white/5 px-2 py-0.5 rounded-lg ml-1 shrink-0">
                          <span className="text-[9px] font-bold text-zinc-500 uppercase font-mono">Ver:</span>
                          <select
                            value={activeVersionId || ""}
                            onChange={(e) => handleSelectVersion(e.target.value)}
                            className="bg-transparent text-[10px] font-bold text-cyan-400 focus:outline-none cursor-pointer pr-1"
                          >
                            {versions.map((v, i) => (
                              <option key={v.id} value={v.id} className="bg-[#0b0c10] text-zinc-300">
                                v{i + 1}{v.label ? ` · ${v.label}` : ""} {i === versions.length - 1 ? " (Latest)" : ""} — {v.timestamp}
                              </option>
                            ))}
                          </select>
                          {editingVersionId === (activeVersionId) ? (
                            <input
                              autoFocus
                              value={versionLabelDraft}
                              onChange={(e) => setVersionLabelDraft(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") handleSaveVersionLabel(activeVersionId!);
                                if (e.key === "Escape") setEditingVersionId(null);
                              }}
                              onBlur={() => activeVersionId && handleSaveVersionLabel(activeVersionId)}
                              placeholder="label…"
                              className="bg-zinc-950 border border-cyan-500/40 rounded px-1 py-0.5 text-[9px] text-zinc-200 w-16 focus:outline-none"
                            />
                          ) : (
                            <button
                              onClick={() => activeVersionId && startEditVersionLabel(versions.find((v) => v.id === activeVersionId)!)}
                              title="Add version label"
                              className="flex h-4 w-4 items-center justify-center rounded text-zinc-600 hover:text-cyan-400 cursor-pointer"
                            >
                              <Tag className="h-2.5 w-2.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {/* View Toggle */}
                      {(() => {
                        const isRunnable =
                          artifactLang === "html" ||
                          artifactLang === "javascript" ||
                          artifactLang === "typescript" ||
                          artifactLang === "jsx" ||
                          artifactLang === "tsx" ||
                          artifactTitle.endsWith(".html") ||
                          artifactTitle.endsWith(".js") ||
                          artifactTitle.endsWith(".jsx") ||
                          artifactTitle.endsWith(".ts") ||
                          artifactTitle.endsWith(".tsx");
                        return (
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
                              <span className="hidden sm:inline">Preview</span>
                            </button>
                            <button
                              onClick={() => setArtifactView("code")}
                              className={`flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                                artifactView === "code"
                                  ? "bg-cyan-950/40 text-cyan-400 border-r border-cyan-500/20"
                                  : "text-zinc-500 hover:text-zinc-300 border-r border-white/5"
                              }`}
                            >
                              <Code2 className="h-3 w-3" />
                              <span className="hidden sm:inline">Code</span>
                            </button>
                            {versions.length > 1 && (
                              <button
                                onClick={() => setArtifactView("diff")}
                                className={`flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                                  artifactView === "diff"
                                    ? `bg-cyan-950/40 text-cyan-400 ${isRunnable ? "border-r border-cyan-500/20" : ""}`
                                    : `text-zinc-500 hover:text-zinc-300 ${isRunnable ? "border-r border-white/5" : ""}`
                                }`}
                              >
                                <GitCompare className="h-3 w-3" />
                                <span className="hidden sm:inline">Diff</span>
                              </button>
                            )}
                            {isRunnable && (
                              <button
                                onClick={() => setArtifactView("run")}
                                className={`flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                                  artifactView === "run"
                                    ? "bg-cyan-950/40 text-cyan-400"
                                    : "text-zinc-500 hover:text-zinc-300"
                                }`}
                              >
                                <Play className="h-3 w-3 fill-current" />
                                <span className="hidden sm:inline">Run</span>
                              </button>
                            )}
                          </div>
                        );
                      })()}

                      <div className="w-px h-5 bg-white/5 mx-0.5 hidden sm:block" />

                      {/* Share */}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleToggleShare}
                        disabled={sharing || !authed}
                        title={authed ? "Toggle public sharing" : "Sign in to share"}
                        className="h-7 gap-1 rounded-lg border-white/5 bg-white/5 hover:bg-white/10 text-[10px] font-bold text-zinc-300 disabled:opacity-40"
                      >
                        {sharing ? <Loader2 className="h-3 w-3 animate-spin" /> : <Share2 className="h-3 w-3" />}
                        <span className="hidden sm:inline">{isPublic ? "Public" : "Share"}</span>
                      </Button>

                      {/* Copy Raw */}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleCopyRaw}
                        title="Copy raw content"
                        className="h-7 gap-1 rounded-lg border-white/5 bg-white/5 hover:bg-white/10 text-[10px] font-bold text-zinc-300"
                      >
                        {copied ? <Check className="h-3 w-3 text-cyan-400" /> : <Copy className="h-3 w-3" />}
                        <span className="hidden sm:inline">Copy</span>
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

                      {/* Save / Export dropdown */}
                      <div className="relative group">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 gap-1 rounded-lg border-white/5 bg-white/5 hover:bg-white/10 text-[10px] font-bold text-zinc-300"
                        >
                          <Download className="h-3 w-3" />
                          <span className="hidden sm:inline">Save</span>
                        </Button>
                        <div className="absolute right-0 top-full mt-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-50">
                          <div className="bg-zinc-900 border border-white/10 rounded-xl shadow-2xl overflow-hidden min-w-[170px] py-1">
                            <button
                              onClick={handleOpenSnippetDialog}
                              className="w-full flex items-center gap-2 px-3 py-2 text-[11px] font-bold text-amber-300 hover:bg-amber-950/30 hover:text-amber-200 transition-colors cursor-pointer border-b border-white/5"
                            >
                              <Bookmark className="h-3 w-3 text-amber-400" />
                              Save to snippets
                            </button>
                            {skillFiles.length > 0 && (
                              <button
                                onClick={handleDownloadZip}
                                className="w-full flex items-center gap-2 px-3 py-2 text-[11px] font-bold text-cyan-300 hover:bg-cyan-950/30 hover:text-cyan-200 transition-colors cursor-pointer border-b border-white/5"
                              >
                                <FolderArchive className="h-3 w-3 text-cyan-400" />
                                Whole bundle (.zip)
                              </button>
                            )}
                            <button
                              onClick={handleDownloadArtifact}
                              className="w-full flex items-center gap-2 px-3 py-2 text-[11px] font-semibold text-zinc-300 hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
                            >
                              <Code2 className="h-3 w-3 text-zinc-500" />
                              {skillFiles.length > 0 ? "This file" : "Raw"} (
                              {artifactLang === "json" ? ".json" : artifactLang === "yaml" ? ".yaml" : "." + artifactLang})
                            </button>
                            <button
                              onClick={handleDownloadAsMarkdown}
                              className="w-full flex items-center gap-2 px-3 py-2 text-[11px] font-semibold text-zinc-300 hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
                            >
                              <FileText className="h-3 w-3 text-zinc-500" />
                              Markdown (.md)
                            </button>
                            <div className="border-t border-white/5 mt-1 pt-1">
                              <div className="px-3 pb-1 text-[9px] font-bold uppercase tracking-widest text-zinc-600">
                                Export to
                              </div>
                              <button
                                onClick={handleExportCodeSandbox}
                                className="w-full flex items-center gap-2 px-3 py-2 text-[11px] font-semibold text-zinc-300 hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
                              >
                                <Box className="h-3 w-3 text-cyan-400" />
                                CodeSandbox
                              </button>
                              <button
                                onClick={handleExportStackBlitz}
                                className="w-full flex items-center gap-2 px-3 py-2 text-[11px] font-semibold text-zinc-300 hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
                              >
                                <Box className="h-3 w-3 text-violet-400" />
                                StackBlitz
                              </button>
                              <button
                                onClick={handleExportJsFiddle}
                                className="w-full flex items-center gap-2 px-3 py-2 text-[11px] font-semibold text-zinc-300 hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
                              >
                                <Box className="h-3 w-3 text-amber-400" />
                                JSFiddle
                              </button>
                              <button
                                onClick={handleOpenVercelDialog}
                                className="w-full flex items-center gap-2 px-3 py-2 text-[11px] font-semibold text-zinc-300 hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
                              >
                                <Rocket className="h-3 w-3 text-zinc-300" />
                                Deploy to Vercel
                              </button>
                            </div>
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

              {/* Artifact Core Content */}
              <div className="flex-1 relative overflow-hidden flex">
                {skillFiles.length > 0 && (
                  <aside className="w-[180px] sm:w-[190px] shrink-0 h-full overflow-y-auto scrollbar-thin border-r border-white/5 bg-[#08080b] py-2">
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
                        <div className="artifact-preview p-4 sm:p-6 md:p-8 max-w-none">
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                              h1: ({ children }) => (
                                <h1 className="text-2xl font-black text-zinc-100 mt-6 mb-4 pb-2 border-b border-white/5">
                                  {children}
                                </h1>
                              ),
                              h2: ({ children }) => (
                                <h2 className="text-xl font-extrabold text-zinc-200 mt-6 mb-3">{children}</h2>
                              ),
                              h3: ({ children }) => (
                                <h3 className="text-base font-bold text-zinc-300 mt-4 mb-2">{children}</h3>
                              ),
                              h4: ({ children }) => (
                                <h4 className="text-sm font-bold text-zinc-400 mt-3 mb-1.5">{children}</h4>
                              ),
                              p: ({ children }) => (
                                <p className="text-sm text-zinc-300 leading-relaxed mb-3 font-medium">{children}</p>
                              ),
                              ul: ({ children }) => (
                                <ul className="list-disc list-inside text-sm text-zinc-300 space-y-1.5 mb-3 ml-2">
                                  {children}
                                </ul>
                              ),
                              ol: ({ children }) => (
                                <ol className="list-decimal list-inside text-sm text-zinc-300 space-y-1.5 mb-3 ml-2">
                                  {children}
                                </ol>
                              ),
                              li: ({ children }) => (
                                <li className="text-sm text-zinc-300 leading-relaxed">{children}</li>
                              ),
                              blockquote: ({ children }) => (
                                <blockquote className="border-l-2 border-cyan-500/40 pl-4 my-3 text-sm italic text-zinc-400 bg-cyan-950/5 py-2 rounded-r-lg">
                                  {children}
                                </blockquote>
                              ),
                              strong: ({ children }) => <strong className="font-extrabold text-cyan-300">{children}</strong>,
                              em: ({ children }) => <em className="italic text-zinc-400">{children}</em>,
                              hr: () => <hr className="border-white/5 my-6" />,
                              table: ({ children }) => (
                                <div className="overflow-x-auto rounded-lg border border-white/5 mb-4">
                                  <table className="w-full text-sm text-left">{children}</table>
                                </div>
                              ),
                              thead: ({ children }) => (
                                <thead className="bg-zinc-900/80 text-zinc-400 text-xs font-bold uppercase tracking-wider">
                                  {children}
                                </thead>
                              ),
                              th: ({ children }) => <th className="px-3 py-2 border-b border-white/5">{children}</th>,
                              td: ({ children }) => (
                                <td className="px-3 py-2 text-zinc-300 border-b border-white/[.03]">{children}</td>
                              ),
                              a: ({ href, children }) => (
                                <a
                                  href={href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-cyan-400 hover:text-cyan-300 underline underline-offset-2 decoration-cyan-500/30"
                                >
                                  {children}
                                </a>
                              ),
                              code: ({ className, children, ...props }) => {
                                const match = /language-(\w+)/.exec(className || "");
                                const codeString = String(children).replace(/\n$/, "");
                                if (match) {
                                  return (
                                    <div className="relative group/codeblock my-4 rounded-xl overflow-hidden border border-white/5 bg-[#0d0d12]">
                                      <div className="flex items-center justify-between px-4 py-2 bg-zinc-950 border-b border-white/5">
                                        <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-zinc-500">
                                          {match[1]}
                                        </span>
                                        <div className="flex items-center gap-1">
                                          <button
                                            onClick={() => handleSaveSnippetFromCode(codeString, match[1], `${match[1]} snippet`)}
                                            title="Save to snippet library"
                                            className="opacity-0 group-hover/codeblock:opacity-100 transition-opacity flex items-center gap-1 text-[9px] font-semibold text-amber-400 hover:text-amber-300 cursor-pointer bg-white/5 rounded px-2 py-0.5"
                                          >
                                            <Bookmark className="h-2.5 w-2.5" />
                                            Save
                                          </button>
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
                                          borderRadius: 0,
                                        }}
                                        codeTagProps={{
                                          style: { fontFamily: "var(--font-mono, ui-monospace, monospace)" },
                                        }}
                                      >
                                        {codeString}
                                      </SyntaxHighlighter>
                                    </div>
                                  );
                                }
                                return (
                                  <code
                                    className="bg-zinc-800/80 text-cyan-300 text-[12px] font-mono px-1.5 py-0.5 rounded-md border border-white/5"
                                    {...props}
                                  >
                                    {children}
                                  </code>
                                );
                              },
                            }}
                          >
                            {getPreviewContent()}
                          </ReactMarkdown>
                        </div>
                      </div>
                    ) : artifactView === "code" ? (
                      <Editor
                        height="100%"
                        language={toMonacoLang(artifactLang)}
                        path={
                          artifactTitle
                            ? artifactTitle.includes(".")
                              ? artifactTitle
                              : `file.${artifactLang === "tsx" || artifactLang === "jsx" ? artifactLang : "tsx"}`
                            : `file.tsx`
                        }
                        onMount={handleEditorMount}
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
                          wordWrap: "on",
                        }}
                      />
                    ) : artifactView === "diff" ? (
                      <div className="h-full w-full flex flex-col bg-[#0b0c10]">
                        <div className="flex items-center gap-2 px-3 py-1.5 border-b border-white/5 bg-[#09090c] text-[10px]">
                          <span className="font-bold uppercase tracking-widest text-zinc-500">Base:</span>
                          <select
                            value={diffBaseId || ""}
                            onChange={(e) => setDiffBaseId(e.target.value || null)}
                            className="bg-zinc-950 border border-white/5 rounded px-1.5 py-0.5 text-[10px] font-bold text-amber-400 focus:outline-none cursor-pointer"
                          >
                            <option value="" className="bg-[#0b0c10]">
                              (previous)
                            </option>
                            {versions.map((v, i) => (
                              <option key={v.id} value={v.id} className="bg-[#0b0c10] text-zinc-300">
                                v{i + 1}{v.label ? ` · ${v.label}` : ""} — {v.timestamp}
                              </option>
                            ))}
                          </select>
                          <GitCompare className="h-3 w-3 text-zinc-600 mx-1" />
                          <span className="font-bold uppercase tracking-widest text-zinc-500">Compare:</span>
                          <span className="text-cyan-400 font-bold">
                            v{Math.max(1, versions.findIndex((v) => v.id === activeVersionId) + 1)}
                            {versions.find((v) => v.id === activeVersionId)?.label
                              ? ` · ${versions.find((v) => v.id === activeVersionId)!.label}`
                              : ""}{" "}
                            (active)
                          </span>
                          {(() => {
                            const base = getDiffBaseVersion();
                            const compare = versions.find((v) => v.id === activeVersionId);
                            if (!base || !compare || base.id === compare.id) {
                              return (
                                <span className="ml-auto text-[9px] text-zinc-600 italic">
                                  Pick a different base to diff any two versions
                                </span>
                              );
                            }
                            return null;
                          })()}
                        </div>
                        <div className="flex-1">
                          <DiffEditor
                            height="100%"
                            language={toMonacoLang(artifactLang)}
                            originalModelPath={
                              artifactTitle ? `original-${artifactTitle}` : `original-file.${artifactLang}`
                            }
                            modifiedModelPath={
                              artifactTitle ? `modified-${artifactTitle}` : `modified-file.${artifactLang}`
                            }
                            theme="vs-dark"
                            original={getOriginalCodeForDiff()}
                            modified={artifactCode}
                            options={{
                              readOnly: true,
                              minimap: { enabled: false },
                              fontSize: 13,
                              fontFamily: "var(--font-mono)",
                              automaticLayout: true,
                              scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
                            }}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="h-full w-full flex flex-col bg-[#0b0c10]">
                        <div className="flex-1 relative">
                          <iframe
                            ref={previewIframeRef}
                            title="React Artifact Live View"
                            sandbox="allow-scripts allow-modals allow-same-origin"
                            className="h-full w-full border-none bg-[#070709]"
                          />
                        </div>
                        <div className="flex h-12 w-full items-center justify-between border-t border-white/5 bg-[#09090c]/90 px-4 gap-4 backdrop-blur-md shrink-0">
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={togglePlayPause}
                              className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white transition-all cursor-pointer border border-white/5"
                              title={gsapPlayhead.paused ? "Play" : "Pause"}
                            >
                              {gsapPlayhead.paused ? (
                                <Play className="h-3.5 w-3.5 fill-current" />
                              ) : (
                                <span className="flex gap-0.5">
                                  <span className="h-3 w-1 bg-current rounded" />
                                  <span className="h-3 w-1 bg-current rounded" />
                                </span>
                              )}
                            </button>
                            <button
                              onClick={handleRestart}
                              className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white transition-all cursor-pointer border border-white/5"
                              title="Restart Timeline"
                            >
                              <RefreshCw className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <div className="flex-1 flex items-center gap-3">
                            <span className="text-[10px] font-mono text-zinc-500 select-none">
                              {gsapPlayhead.time.toFixed(1)}s
                            </span>
                            <input
                              type="range"
                              min="0"
                              max="100"
                              step="0.1"
                              value={gsapPlayhead.progress * 100}
                              onChange={(e) => handleSeek(parseFloat(e.target.value))}
                              className="flex-1 h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-cyan-500 outline-none focus:accent-cyan-400"
                            />
                            <span className="text-[10px] font-mono text-zinc-500 select-none">
                              {gsapPlayhead.duration.toFixed(1)}s
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[9px] font-bold text-zinc-600 uppercase tracking-widest font-mono select-none hidden sm:inline">
                              Speed:
                            </span>
                            <select
                              value={scrubberSpeed}
                              onChange={(e) => handleSpeedChange(parseFloat(e.target.value))}
                              className="bg-zinc-950 text-[10px] font-mono font-bold text-cyan-400 border border-white/5 px-2 py-1 rounded-lg cursor-pointer focus:outline-none"
                            >
                              <option value="0.25">0.25x</option>
                              <option value="0.5">0.5x</option>
                              <option value="1">1.0x</option>
                              <option value="1.5">1.5x</option>
                              <option value="2">2.0x</option>
                            </select>
                          </div>
                        </div>
                        {/* Console panel — captures console.* + uncaught errors from the iframe */}
                        <div className="shrink-0 border-t border-white/5 bg-[#0a0a0d]">
                          <div className="flex items-center justify-between h-7 px-3 cursor-pointer select-none" onClick={() => setConsoleOpen((v) => !v)}>
                            <div className="flex items-center gap-1.5">
                              <Terminal className="h-3 w-3 text-cyan-400" />
                              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                                Console
                              </span>
                              {consoleLogs.length > 0 && (
                                <span className="text-[9px] font-mono font-bold text-zinc-500 bg-zinc-900 border border-white/5 rounded px-1.5 py-0.5">
                                  {consoleLogs.length}
                                </span>
                              )}
                              {consoleLogs.some((l) => l.type === "error") && (
                                <span className="text-[9px] font-bold text-rose-400">
                                  {consoleLogs.filter((l) => l.type === "error").length} err
                                </span>
                              )}
                              {consoleLogs.some((l) => l.type === "warn") && (
                                <span className="text-[9px] font-bold text-amber-400">
                                  {consoleLogs.filter((l) => l.type === "warn").length} warn
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5">
                              {consoleLogs.some((l) => l.type === "error") && artifactCode && (
                                <button
                                  onClick={(e) => { e.stopPropagation(); handleFixThis(); }}
                                  disabled={isGenerating}
                                  className="flex items-center gap-1 text-[9px] font-bold text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 rounded px-2 py-0.5 transition-colors cursor-pointer disabled:opacity-40"
                                  title="Send errors + code back to the AI to fix"
                                >
                                  <Wand2 className="h-2.5 w-2.5" />
                                  Fix this
                                </button>
                              )}
                              {consoleLogs.length > 0 && (
                                <button
                                  onClick={(e) => { e.stopPropagation(); handleClearConsole(); }}
                                  className="text-[9px] font-bold text-zinc-500 hover:text-zinc-200 cursor-pointer"
                                >
                                  Clear
                                </button>
                              )}
                              <ChevronDown className={`h-3 w-3 text-zinc-500 transition-transform ${consoleOpen ? "" : "-rotate-90"}`} />
                            </div>
                          </div>
                          {consoleOpen && (
                            <div className="max-h-[160px] overflow-y-auto scrollbar-thin px-3 pb-2 font-mono text-[11px] leading-relaxed">
                              {consoleLogs.length === 0 ? (
                                <div className="text-zinc-600 italic py-1.5">No console output. Logs, warnings, and errors from the preview appear here.</div>
                              ) : (
                                consoleLogs.map((l, i) => (
                                  <div
                                    key={i}
                                    className={`flex gap-2 py-0.5 border-b border-white/[.03] ${
                                      l.type === "error" ? "text-rose-300" : l.type === "warn" ? "text-amber-300" : "text-zinc-300"
                                    }`}
                                  >
                                    <span className="text-zinc-600 shrink-0 select-none">{l.time}</span>
                                    <span className="text-zinc-600 shrink-0 select-none uppercase text-[9px] mt-0.5 w-8">
                                      {l.type}
                                    </span>
                                    <span className="whitespace-pre-wrap break-all flex-1">{l.text}</span>
                                  </div>
                                ))
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center p-8 select-none">
                      <div className="flex flex-col items-center max-w-sm text-center gap-4 animate-in fade-in zoom-in duration-300">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-950/30 border border-cyan-500/15 text-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.15)]">
                          <Sparkles className="h-6 w-6 animate-pulse" />
                        </div>
                        <div className="space-y-1">
                          <h3 className="text-sm font-bold text-zinc-200 uppercase tracking-wide leading-none">
                            Interactive Artifact Panel
                          </h3>
                          <p className="text-xs text-zinc-500 leading-relaxed pt-1.5 font-medium">
                            Synthesized system prompts, custom instructions, and skill schemas will generate here.
                            You can edit, copy, share, or download files directly from the panel.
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

      {/* Snippet save dialog */}
      {showSnippetDialog && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setShowSnippetDialog(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#0b0c10] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400 border border-amber-500/20">
                <Bookmark className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-zinc-100">Save to snippet library</h3>
                <p className="text-[10px] text-zinc-500">Reusable chunks appear in /playground</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Title</label>
                <input
                  autoFocus
                  value={snippetDraft.title}
                  onChange={(e) => setSnippetDraft((d) => ({ ...d, title: e.target.value }))}
                  className="w-full bg-zinc-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-amber-500/40"
                  placeholder="e.g. GSAP stagger reveal"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Tags (comma-separated)</label>
                <input
                  value={snippetDraft.tags}
                  onChange={(e) => setSnippetDraft((d) => ({ ...d, tags: e.target.value }))}
                  className="w-full bg-zinc-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-amber-500/40"
                  placeholder="gsap, text, scroll"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-1">
                <Button size="sm" variant="ghost" onClick={() => setShowSnippetDialog(false)} className="text-[11px] font-bold text-zinc-400 hover:text-zinc-200">
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={handleSaveSnippet}
                  className="text-[11px] font-extrabold bg-amber-500 text-zinc-950 hover:bg-amber-400"
                >
                  {savedSnippetFor ? <BookmarkCheck className="h-3 w-3" /> : <Bookmark className="h-3 w-3" />}
                  Save snippet
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Vercel deploy dialog */}
      {showVercelDialog && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => !vercelDeploying && setShowVercelDialog(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0b0c10] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100 text-black border border-white/20">
                <Rocket className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-zinc-100">Deploy to Vercel</h3>
                <p className="text-[10px] text-zinc-500">Static single-file deployment of the current artifact</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  Vercel API Token{" "}
                  <a
                    href="https://vercel.com/account/tokens"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyan-400 hover:text-cyan-300 normal-case font-semibold ml-1"
                  >
                    (create one →)
                  </a>
                </label>
                <input
                  type="password"
                  value={vercelToken}
                  onChange={(e) => setVercelToken(e.target.value)}
                  className="w-full bg-zinc-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-cyan-500/40 font-mono"
                  placeholder="vercel_xxxxxxxxxxxx"
                />
                <p className="text-[9px] text-zinc-600">Stored only in your browser localStorage; sent per-request to our proxy.</p>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Project name</label>
                <input
                  value={vercelProjectName}
                  onChange={(e) => setVercelProjectName(e.target.value)}
                  className="w-full bg-zinc-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-cyan-500/40 font-mono"
                  placeholder="my-artifact"
                />
              </div>
              {vercelResult?.error && (
                <div className="rounded-lg border border-rose-500/30 bg-rose-950/20 px-3 py-2 text-[11px] text-rose-300 font-mono break-all">
                  {vercelResult.error}
                </div>
              )}
              {vercelResult?.url && (
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/20 px-3 py-2 text-[11px]">
                  <div className="font-bold text-emerald-300 mb-0.5">Deployed!</div>
                  <a
                    href={vercelResult.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyan-400 hover:text-cyan-300 break-all underline"
                  >
                    {vercelResult.url}
                  </a>
                </div>
              )}
              <div className="flex items-center justify-end gap-2 pt-1">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowVercelDialog(false)}
                  disabled={vercelDeploying}
                  className="text-[11px] font-bold text-zinc-400 hover:text-zinc-200"
                >
                  Close
                </Button>
                <Button
                  size="sm"
                  onClick={handleVercelDeploy}
                  disabled={vercelDeploying || !vercelToken.trim()}
                  className="text-[11px] font-extrabold bg-cyan-500 text-zinc-950 hover:bg-cyan-400"
                >
                  {vercelDeploying ? <Loader2 className="h-3 w-3 animate-spin" /> : <Rocket className="h-3 w-3" />}
                  Deploy
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Local helper type to keep the save payload readable
type NewMessagePayloadLike = {
  role: "user" | "assistant";
  content: string;
  reasoning?: string;
  image?: string;
  model?: string;
  inputTokens?: number;
  outputTokens?: number;
};
