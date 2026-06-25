"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import {
  Zap,
  Play,
  RotateCcw,
  Share2,
  Terminal,
  Trash2,
  ChevronDown,
  ChevronUp,
  Code2,
  Sparkles,
  ArrowLeft,
  Settings,
  RefreshCw,
  Copy,
  Check,
  Undo2,
  Redo2,
  Bookmark
} from "lucide-react";
import Editor from "@monaco-editor/react";
import { 
  ResizablePanelGroup, 
  ResizablePanel, 
  ResizableHandle 
} from "@/components/ui/resizable";
import { PLAYGROUND_TEMPLATES, type PlaygroundTemplate } from "@/lib/playground-templates";
import { useToast } from "@/hooks/use-toast";
import { useSnippets } from "@/hooks/use-snippets";
import { Button } from "@/components/ui/button";

interface ConsoleLogItem {
  type: "log" | "error" | "warn" | "system";
  text: string;
  timestamp: string;
}

export default function PlaygroundPage() {
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);
  
  // Code editor states
  const [htmlCode, setHtmlCode] = useState("");
  const [cssCode, setCssCode] = useState("");
  const [jsCode, setJsCode] = useState("");
  
  // App UI states
  const [activeTab, setActiveTab] = useState<"html" | "css" | "js" | "ai" | "snippets">("js");
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [autoRun, setAutoRun] = useState(true);
  const [isConsoleOpen, setIsConsoleOpen] = useState(true);
  const [logs, setLogs] = useState<ConsoleLogItem[]>([]);
  const [copied, setCopied] = useState(false);
  const [compilerTick, setCompilerTick] = useState(0);

  // AI Code Refiner states
  const [aiRefinerText, setAiRefinerText] = useState("");
  const [aiReplyText, setAiReplyText] = useState("");
  const [proposedHtml, setProposedHtml] = useState("");
  const [proposedCss, setProposedCss] = useState("");
  const [proposedJs, setProposedJs] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGeneratingComments, setIsGeneratingComments] = useState(false);

  // GSAP Scrubber states
  const [gsapPlayhead, setGsapPlayhead] = useState({
    time: 0,
    duration: 0,
    progress: 0,
    paused: true
  });
  const [scrubberSpeed, setScrubberSpeed] = useState(1);

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const terminalEndRef = useRef<HTMLDivElement>(null);
  const htmlEditorRef = useRef<any>(null);
  const cssEditorRef = useRef<any>(null);
  const jsEditorRef = useRef<any>(null);

  // Snippet library
  const snippetsApi = useSnippets();
  const [snippetViewId, setSnippetViewId] = useState<string | null>(null);
  const viewedSnippet = snippetsApi.snippets.find((s) => s.id === snippetViewId) || null;

  const systemPrompt = `You are an expert Frontend Developer and GSAP Animation specialist. 
Your task is to modify the provided code (HTML, CSS, and JS) based on the user's instructions.
You must return a valid JSON object matching this schema:
{
  "html": "the complete updated HTML string",
  "css": "the complete updated CSS string",
  "js": "the complete updated JS string",
  "explanation": "a concise summary of changes and additions made (max 3 sentences)"
}
Always return the COMPLETE file content for html, css, and js, not just the diffs, so they can be dropped directly into the editors.
Ensure the JS code integrates GSAP smoothly and registers plugins properly.`;

  const handleRefactor = async () => {
    if (!aiRefinerText.trim()) return;
    setIsGenerating(true);
    setAiReplyText("");
    try {
      const userPrompt = `
CURRENT PLAYGROUND CODE:
---
HTML:
${htmlCode}

CSS:
${cssCode}

JS:
${jsCode}

---
USER REQUEST FOR CHANGES:
${aiRefinerText}
`;

      const res = await fetch("/api/glm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt }
          ],
          response_format: { type: "json_object" },
          temperature: 0.5
        })
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.details || errBody.error || `Proxy returned ${res.status}`);
      }
      
      const data = await res.json();
      const raw = data.choices?.[0]?.message?.content;
      if (!raw) throw new Error("No content in model response");
      const content = JSON.parse(raw);
      
      setProposedHtml(content.html || "");
      setProposedCss(content.css || "");
      setProposedJs(content.js || "");
      setAiReplyText(content.explanation || "Code successfully refactored.");
      
      toast({
        title: "Code Refactored!",
        description: "Review suggestions in the panel below and apply them.",
      });
    } catch (e: any) {
      console.error(e);
      toast({
        title: "Refactoring Failed",
        description: e.message || "GLM could not parse the code or failed. Check API configuration.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const updateCodeWithUndo = (type: "html" | "css" | "js", newValue: string) => {
    const editor = 
      type === "html" ? htmlEditorRef.current :
      type === "css" ? cssEditorRef.current :
      type === "js" ? jsEditorRef.current : null;
    
    if (editor) {
      const model = editor.getModel();
      if (model) {
        editor.pushUndoStop();
        editor.executeEdits("playground", [
          {
            range: model.getFullModelRange(),
            text: newValue,
            forceMoveMarkers: true
          }
        ]);
        editor.pushUndoStop();
      }
    } else {
      if (type === "html") setHtmlCode(newValue);
      if (type === "css") setCssCode(newValue);
      if (type === "js") setJsCode(newValue);
    }
  };

  const handleUndo = () => {
    const activeEditor = 
      activeTab === "html" ? htmlEditorRef.current :
      activeTab === "css" ? cssEditorRef.current :
      activeTab === "js" ? jsEditorRef.current : null;
    if (activeEditor) {
      activeEditor.trigger("keyboard", "undo", null);
      activeEditor.focus();
    }
  };

  const handleRedo = () => {
    const activeEditor = 
      activeTab === "html" ? htmlEditorRef.current :
      activeTab === "css" ? cssEditorRef.current :
      activeTab === "js" ? jsEditorRef.current : null;
    if (activeEditor) {
      activeEditor.trigger("keyboard", "redo", null);
      activeEditor.focus();
    }
  };

  const handleGenerateComments = async () => {
    setIsGenerating(true);
    setIsGeneratingComments(true);
    setAiReplyText("");
    try {
      const systemPromptForComments = `You are an expert Frontend Developer and technical writer.
Your task is to analyze the provided code (HTML, CSS, and JS) and add comprehensive, detailed inline comments explaining the architecture, layout decisions, and especially the GSAP animation timeline, trigger configurations, and plugin properties.
Keep the existing code functionality exactly identical, but enrich it with highly readable, educational comments.

You must return a valid JSON object matching this schema:
{
  "html": "the complete updated HTML string with comments",
  "css": "the complete updated CSS string with comments",
  "js": "the complete updated JS string with comments",
  "explanation": "a concise summary of the commented code and key areas explained (max 3 sentences)"
}
Always return the COMPLETE file content for html, css, and js, not just the diffs, so they can be dropped directly into the editors.`;

      const userPrompt = `
CURRENT PLAYGROUND CODE:
---
HTML:
${htmlCode}

CSS:
${cssCode}

JS:
${jsCode}
`;

      const res = await fetch("/api/glm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            { role: "system", content: systemPromptForComments },
            { role: "user", content: userPrompt }
          ],
          response_format: { type: "json_object" },
          temperature: 0.3
        })
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.details || errBody.error || `Proxy returned ${res.status}`);
      }
      
      const data = await res.json();
      const raw = data.choices?.[0]?.message?.content;
      if (!raw) throw new Error("No content in model response");
      const content = JSON.parse(raw);
      
      setProposedHtml(content.html || "");
      setProposedCss(content.css || "");
      setProposedJs(content.js || "");
      setAiReplyText(content.explanation || "Detailed comments successfully generated.");
      
      toast({
        title: "Comments Generated!",
        description: "Review suggestions below and apply them to your code.",
      });
    } catch (e: any) {
      console.error(e);
      toast({
        title: "Generation Failed",
        description: e.message || "GLM failed to document the code.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
      setIsGeneratingComments(false);
    }
  };

  const applyChange = (type: "html" | "css" | "js" | "all") => {
    if (type === "html" || type === "all") {
      updateCodeWithUndo("html", proposedHtml);
    }
    if (type === "css" || type === "all") {
      updateCodeWithUndo("css", proposedCss);
    }
    if (type === "js" || type === "all") {
      updateCodeWithUndo("js", proposedJs);
    }
    
    toast({
      title: "Changes Applied",
      description: `Successfully applied suggested ${type === "all" ? "HTML, CSS, and JS" : type.toUpperCase()} code changes.`,
    });

    if (type === "all") {
      setProposedHtml("");
      setProposedCss("");
      setProposedJs("");
      setAiReplyText("");
      setAiRefinerText("");
    } else {
      if (type === "html") setProposedHtml("");
      if (type === "css") setProposedCss("");
      if (type === "js") setProposedJs("");
    }
    
    setCompilerTick((prev) => prev + 1);
  };

  // 1. Safe base64 conversion helpers for URL sharing (handles UTF-8)
  const encodeSketch = (html: string, css: string, js: string): string => {
    const data = JSON.stringify({ html, css, js });
    return btoa(encodeURIComponent(data).replace(/%([0-9A-F]{2})/g, (_, p1) => {
      return String.fromCharCode(parseInt(p1, 16));
    }));
  };

  const decodeSketch = (base64: string): { html: string; css: string; js: string } | null => {
    try {
      const decoded = decodeURIComponent(atob(base64).split('').map((c) => {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      return JSON.parse(decoded);
    } catch (e) {
      console.error("Failed to decode shareable URL data", e);
      return null;
    }
  };

  // Mount effect
  useEffect(() => {
    setMounted(true);
    
    // Load initial code
    let loadedFromHash = false;
    if (typeof window !== "undefined" && window.location.hash) {
      const match = window.location.hash.match(/^#sketch=(.+)$/);
      if (match && match[1]) {
        const restored = decodeSketch(match[1]);
        if (restored) {
          setHtmlCode(restored.html);
          setCssCode(restored.css);
          setJsCode(restored.js);
          loadedFromHash = true;
          setSelectedTemplateId("custom");
          toast({
            title: "Sketch Restored",
            description: "Restored code configuration from shareable link.",
          });
        }
      }
    }

    if (!loadedFromHash) {
      // Check local storage
      const savedHtml = localStorage.getItem("pg_html");
      const savedCss = localStorage.getItem("pg_css");
      const savedJs = localStorage.getItem("pg_js");
      
      if (savedHtml || savedCss || savedJs) {
        setHtmlCode(savedHtml || "");
        setCssCode(savedCss || "");
        setJsCode(savedJs || "");
        setSelectedTemplateId("custom");
      } else {
        // Load default template (ScrollTrigger cards)
        const def = PLAYGROUND_TEMPLATES[0];
        setHtmlCode(def.html);
        setCssCode(def.css);
        setJsCode(def.js);
        setSelectedTemplateId(def.id);
      }
    }
  }, []);

  const postIframeCommand = useCallback((command: { type: string; [key: string]: any }) => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      iframeRef.current.contentWindow.postMessage(command, "*");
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

  // Listen for GSAP ticks from preview
  useEffect(() => {
    const handleIframeMessage = (e: MessageEvent) => {
      if (e.data && e.data.type === "GSAP_TICK") {
        setGsapPlayhead({
          time: e.data.time,
          duration: e.data.duration,
          progress: e.data.progress,
          paused: e.data.paused
        });
      }
    };
    window.addEventListener("message", handleIframeMessage);
    return () => window.removeEventListener("message", handleIframeMessage);
  }, []);

  // Save to LocalStorage on edit
  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem("pg_html", htmlCode);
    localStorage.setItem("pg_css", cssCode);
    localStorage.setItem("pg_js", jsCode);
  }, [htmlCode, cssCode, jsCode, mounted]);

  // Listen for logs sent from preview iframe
  useEffect(() => {
    const handleIframeMessage = (e: MessageEvent) => {
      if (e.data && e.data.type === "CONSOLE_LOG") {
        const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        setLogs((prev) => [
          ...prev, 
          {
            type: e.data.logType as any,
            text: e.data.text,
            timestamp
          }
        ].slice(-150)); // Cap logs at 150 items
      }
    };

    window.addEventListener("message", handleIframeMessage);
    return () => window.removeEventListener("message", handleIframeMessage);
  }, []);

  // Scroll to bottom of terminal
  useEffect(() => {
    if (isConsoleOpen && terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [logs, isConsoleOpen]);

  // Iframe compilation trigger
  const runCode = () => {
    if (!iframeRef.current) return;
    
    // Clear console before reload but put a header
    setLogs([
      {
        type: "system",
        text: `System: Compiling project and launching preview environment...`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      }
    ]);

    const compiledSource = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    /* User CSS Style */
    ${cssCode}
  </style>
  
  <!-- GSAP CDN CDN libraries -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollToPlugin.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/MotionPathPlugin.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/TextPlugin.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/EasePack.min.js"></script>
</head>
<body>

  <!-- User HTML Template Markup -->
  ${htmlCode}

  <!-- Console Log Override Bridge -->
  <script>
    (function() {
      const _log = console.log;
      const _error = console.error;
      const _warn = console.warn;
      
      function formatArg(arg) {
        if (arg === null) return 'null';
        if (arg === undefined) return 'undefined';
        if (typeof arg === 'object') {
          try { return JSON.stringify(arg); } catch(e) { return '[Object]'; }
        }
        return String(arg);
      }
      
      function sendToParent(type, args) {
        const text = args.map(formatArg).join(' ');
        window.parent.postMessage({
          type: 'CONSOLE_LOG',
          logType: type,
          text: text
        }, '*');
      }

      console.log = function(...args) {
        _log.apply(console, args);
        sendToParent('log', args);
      };
      console.error = function(...args) {
        _error.apply(console, args);
        sendToParent('error', args);
      };
      console.warn = function(...args) {
        _warn.apply(console, args);
        sendToParent('warn', args);
      };

      window.onerror = function(message, source, lineno, colno, error) {
        sendToParent('error', [message + (lineno ? ' (Line ' + lineno + ')' : '')]);
        return false;
      };
    })();
  </script>

  <!-- GSAP Plugins Autoregister -->
  <script>
    try {
      gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, MotionPathPlugin, TextPlugin, EasePack);
    } catch (e) {
      console.error("Plugin registration error: " + e.message);
    }
  </script>

  <!-- GSAP Global Scrubber Bridge -->
  <script>
    window.addEventListener("message", (e) => {
      if (!window.gsap) return;
      const cmd = e.data;
      if (cmd.type === "GSAP_PLAY") {
        gsap.globalTimeline.play();
      } else if (cmd.type === "GSAP_PAUSE") {
        gsap.globalTimeline.pause();
      } else if (cmd.type === "GSAP_SEEK") {
        gsap.globalTimeline.progress(cmd.progress);
      } else if (cmd.type === "GSAP_SPEED") {
        gsap.globalTimeline.timeScale(cmd.speed);
      } else if (cmd.type === "GSAP_RESTART") {
        gsap.globalTimeline.restart();
      }
    });

    if (window.gsap) {
      gsap.ticker.add(() => {
        const duration = gsap.globalTimeline.duration();
        const time = gsap.globalTimeline.time();
        const progress = gsap.globalTimeline.progress();
        const paused = gsap.globalTimeline.paused();
        
        window.parent.postMessage({
          type: "GSAP_TICK",
          duration,
          time,
          progress,
          paused
        }, "*");
      });
    }
  </script>

  <!-- User JavaScript Code -->
  <script>
    document.addEventListener("DOMContentLoaded", () => {
      try {
        ${jsCode}
      } catch (err) {
        console.error("Runtime Exception: " + err.message);
      }
    });
  </script>
</body>
</html>
    `;

    iframeRef.current.srcdoc = compiledSource;
  };

  // Compile Debouncer for Auto-Run Mode
  useEffect(() => {
    if (!mounted || !autoRun) return;
    
    const handler = setTimeout(() => {
      runCode();
    }, 1200); // 1.2s delay for compilation debounce

    return () => clearTimeout(handler);
  }, [htmlCode, cssCode, jsCode, autoRun, compilerTick, mounted]);

  // Layout refresh on tab switch to prevent squished editor dimensions
  useEffect(() => {
    const activeEditor = 
      activeTab === "html" ? htmlEditorRef.current :
      activeTab === "css" ? cssEditorRef.current :
      activeTab === "js" ? jsEditorRef.current : null;
    if (activeEditor) {
      setTimeout(() => {
        activeEditor.layout();
        activeEditor.focus();
      }, 50);
    }
  }, [activeTab]);

  // Load a starter template
  const handleLoadTemplate = (id: string) => {
    const temp = PLAYGROUND_TEMPLATES.find((t) => t.id === id);
    if (!temp) return;
    
    updateCodeWithUndo("html", temp.html);
    updateCodeWithUndo("css", temp.css);
    updateCodeWithUndo("js", temp.js);
    setSelectedTemplateId(temp.id);
    
    toast({
      title: "Template Loaded",
      description: `Loaded starting code for: "${temp.name}"`,
    });
    
    // Increment ticker to force run compiler
    setCompilerTick((prev) => prev + 1);
  };

  // Share sketch (copy base64 url)
  const handleShare = () => {
    if (typeof window === "undefined") return;
    const base64 = encodeSketch(htmlCode, cssCode, jsCode);
    const shareUrl = `${window.location.origin}${window.location.pathname}#sketch=${base64}`;
    
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopied(true);
      toast({
        title: "URL Copied!",
        description: "Compressed shareable link copied to clipboard. Share it with anyone!",
      });
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // Reset to default
  const handleReset = () => {
    if (confirm("Are you sure you want to clear your current changes?")) {
      const def = PLAYGROUND_TEMPLATES[0];
      updateCodeWithUndo("html", def.html);
      updateCodeWithUndo("css", def.css);
      updateCodeWithUndo("js", def.js);
      setSelectedTemplateId(def.id);
      setLogs([]);
      setCompilerTick((prev) => prev + 1);
      
      // Clear hash if any
      window.history.replaceState(null, "", window.location.pathname);
      toast({
        title: "Sketch Reseted",
        description: "Restored starting ScrollTrigger template.",
      });
    }
  };

  if (!mounted) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[#070708] text-zinc-400">
        <div className="flex flex-col items-center gap-3">
          <Zap className="h-10 w-10 animate-pulse text-cyan-400" />
          <span className="text-sm font-semibold tracking-wider uppercase">Loading Playground environment...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-screen w-screen flex-col overflow-hidden bg-[#060608] text-zinc-100 antialiased">
      {/* Background gradients */}
      <div className="pointer-events-none absolute inset-0 z-0 opacity-15">
        <div className="absolute top-0 left-1/4 h-[500px] w-[500px] rounded-full bg-cyan-500/20 blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 h-[500px] w-[500px] rounded-full bg-violet-600/10 blur-[150px]" />
      </div>

      {/* Navigation Header */}
      <header className="relative z-10 flex h-14 w-full shrink-0 items-center justify-between border-b border-white/5 bg-[#070709]/80 px-6 backdrop-blur-md">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2.5">
            <Link href="/" className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500 text-[#070709] transition-transform hover:scale-105 active:scale-95 shadow-[0_0_15px_rgba(6,182,212,0.4)]">
              <Zap className="h-4 w-4 fill-current" />
            </Link>
            <div className="flex flex-col leading-none">
              <span className="text-xs font-black tracking-wider uppercase text-zinc-100 flex items-center gap-1.5">
                GSAP Lab <span className="rounded bg-cyan-950 px-1 py-0.5 text-[8px] font-semibold text-cyan-400 border border-cyan-850">Playground</span>
              </span>
              <span className="text-[9px] text-zinc-500 mt-0.5">Live code environment</span>
            </div>
          </div>

          {/* Quick template selector */}
          <div className="relative flex items-center gap-2 bg-zinc-950 border border-white/5 px-2.5 py-1 rounded-lg">
            <Sparkles className="h-3 w-3 text-cyan-400" />
            <select
              value={selectedTemplateId}
              onChange={(e) => handleLoadTemplate(e.target.value)}
              className="bg-transparent text-xs font-medium text-zinc-400 focus:outline-none pr-1.5 cursor-pointer"
            >
              <option value="custom" disabled>Select starter...</option>
              {PLAYGROUND_TEMPLATES.map((t) => (
                <option key={t.id} value={t.id} className="bg-[#0b0c10] text-zinc-300">
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Global Toolbar Controls */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 rounded-lg bg-zinc-950 border border-white/5 px-2 py-0.5">
            <span className="text-[10px] text-zinc-500 font-semibold px-1">Auto-run</span>
            <button
              onClick={() => setAutoRun(!autoRun)}
              className={`relative h-5 w-9 rounded-full transition-colors ${autoRun ? "bg-cyan-500" : "bg-zinc-800"}`}
            >
              <span className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${autoRun ? "translate-x-4" : "translate-x-0"}`} />
            </button>
          </div>

          <Button
            size="sm"
            onClick={runCode}
            className="h-8 gap-1.5 rounded-lg bg-cyan-500 text-zinc-950 hover:bg-cyan-400 font-bold text-xs shadow-[0_0_15px_rgba(6,182,212,0.2)] transition-all hover:scale-[1.02]"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            Run Code
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={handleShare}
            className="h-8 gap-1.5 rounded-lg border-white/5 bg-white/5 hover:bg-white/10 text-xs font-medium text-zinc-300 hover:text-white"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-cyan-400" /> : <Share2 className="h-3.5 w-3.5" />}
            Share
          </Button>

          <Button
            size="sm"
            variant="ghost"
            onClick={handleReset}
            title="Reset Editor"
            className="h-8 w-8 p-0 rounded-lg text-zinc-500 hover:text-zinc-200 hover:bg-white/5"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>

          <div className="h-4 w-px bg-white/5 mx-1" />

          {/* Navigation Links */}
          <nav className="flex items-center gap-2">
            <Link href="/" className="flex items-center gap-1 text-[11px] font-semibold text-zinc-400 hover:text-zinc-200 bg-white/5 border border-white/5 px-2.5 py-1 rounded-lg transition-colors">
              <ArrowLeft className="h-3 w-3" />
              Library
            </Link>
            <Link href="/chat" className="text-[11px] font-semibold text-cyan-400 hover:text-cyan-300 transition-colors px-2.5 py-1 hover:bg-cyan-950/20 rounded-lg flex items-center gap-1">
              <Sparkles className="h-3 w-3 animate-pulse" />
              AI Copilot
            </Link>
            <Link href="/showcase" className="text-[11px] font-semibold text-[var(--accent-emerald)] hover:text-emerald-400 transition-colors px-2.5 py-1 hover:bg-emerald-950/20 rounded-lg">
              Showcase
            </Link>
            <Link href="/motion" className="text-[11px] font-semibold text-[var(--accent-rose)] hover:text-rose-400 transition-colors px-2.5 py-1 hover:bg-rose-950/20 rounded-lg">
              Motion
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Resizable Workspace */}
      <main className="relative z-10 flex flex-1 w-full overflow-hidden">
        <ResizablePanelGroup direction="horizontal">
          
          {/* Left panel: Code Editors */}
          <ResizablePanel defaultSize={50} minSize={30}>
            <div className="flex h-full flex-col bg-[#070709]">
              
              {/* Tab Header Controls */}
              <div className="flex h-10 w-full shrink-0 justify-between border-b border-white/5 bg-[#09090c] px-4">
                <div className="flex items-center gap-1">
                  {(["html", "css", "js", "ai", "snippets"] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`relative flex h-full items-center gap-1.5 px-4 text-xs font-semibold uppercase tracking-wider transition-all border-b-2 cursor-pointer ${
                        activeTab === tab 
                          ? "border-cyan-500 text-cyan-400 bg-cyan-950/10 font-bold" 
                          : "border-transparent text-zinc-500 hover:text-zinc-300"
                      }`}
                    >
                      {tab === "ai" ? (
                        <Sparkles className={`h-3.5 w-3.5 ${activeTab === tab ? "text-cyan-400" : "text-zinc-650"}`} />
                      ) : tab === "snippets" ? (
                        <Bookmark className={`h-3.5 w-3.5 ${activeTab === tab ? "text-cyan-400" : "text-zinc-500"}`} />
                      ) : (
                        <Code2 className={`h-3.5 w-3.5 ${activeTab === tab ? "text-cyan-400" : "text-zinc-655"}`} />
                      )}
                      {tab === "ai" ? "AI Helper" : tab === "snippets" ? `Snippets${snippetsApi.snippets.length ? ` (${snippetsApi.snippets.length})` : ""}` : tab}
                    </button>
                  ))}
                </div>
                
                <div className="flex items-center gap-2 text-zinc-650">
                  {activeTab !== "ai" && (
                    <div className="flex items-center gap-1 border-r border-white/5 pr-2 mr-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={handleUndo}
                        title="Undo (Ctrl+Z / ⌘Z)"
                        className="h-7 w-7 p-0 rounded-md text-zinc-400 hover:text-zinc-200 hover:bg-white/5 cursor-pointer"
                      >
                        <Undo2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={handleRedo}
                        title="Redo (Ctrl+Y / ⌘⇧Z)"
                        className="h-7 w-7 p-0 rounded-md text-zinc-400 hover:text-zinc-200 hover:bg-white/5 cursor-pointer"
                      >
                        <Redo2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  )}
                  <span className="text-[10px] uppercase font-mono tracking-widest bg-zinc-950 border border-white/5 px-2 py-0.5 rounded text-zinc-500">
                    Monaco Core
                  </span>
                </div>
              </div>

              {/* Editor Workspace container */}
              <div className="relative flex-1 overflow-hidden">
                <div className={activeTab === "html" ? "h-full w-full animate-in fade-in duration-150" : "hidden"}>
                  <Editor
                    height="100%"
                    language="html"
                    theme="vs-dark"
                    value={htmlCode}
                    onMount={(editor) => { htmlEditorRef.current = editor; }}
                    onChange={(v) => { setHtmlCode(v || ""); setSelectedTemplateId("custom"); }}
                    options={{
                      minimap: { enabled: false },
                      fontSize: 13,
                      fontFamily: "var(--font-mono)",
                      lineNumbers: "on",
                      automaticLayout: true,
                      tabSize: 2,
                      padding: { top: 12 },
                      scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
                      cursorBlinking: "smooth"
                    }}
                  />
                </div>
                <div className={activeTab === "css" ? "h-full w-full animate-in fade-in duration-150" : "hidden"}>
                  <Editor
                    height="100%"
                    language="css"
                    theme="vs-dark"
                    value={cssCode}
                    onMount={(editor) => { cssEditorRef.current = editor; }}
                    onChange={(v) => { setCssCode(v || ""); setSelectedTemplateId("custom"); }}
                    options={{
                      minimap: { enabled: false },
                      fontSize: 13,
                      fontFamily: "var(--font-mono)",
                      lineNumbers: "on",
                      automaticLayout: true,
                      tabSize: 2,
                      padding: { top: 12 },
                      scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
                      cursorBlinking: "smooth"
                     }}
                   />
                </div>
                <div className={activeTab === "js" ? "h-full w-full animate-in fade-in duration-150" : "hidden"}>
                  <Editor
                    height="100%"
                    language="javascript"
                    theme="vs-dark"
                    value={jsCode}
                    onMount={(editor) => { jsEditorRef.current = editor; }}
                    onChange={(v) => { setJsCode(v || ""); setSelectedTemplateId("custom"); }}
                    options={{
                      minimap: { enabled: false },
                      fontSize: 13,
                      fontFamily: "var(--font-mono)",
                      lineNumbers: "on",
                      automaticLayout: true,
                      tabSize: 2,
                      padding: { top: 12 },
                      scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
                      cursorBlinking: "smooth"
                    }}
                  />
                </div>
                {activeTab === "ai" && (
                  <div className="flex h-full flex-col p-6 overflow-y-auto space-y-5 select-text bg-[#07070b]">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-cyan-400 animate-pulse" />
                      <span className="text-xs font-black uppercase tracking-wider text-zinc-300">AI Code Copilot</span>
                    </div>

                    <p className="text-xs text-zinc-500 leading-relaxed max-w-xl">
                      Enter modification instructions below. The GLM model will analyze your current HTML, CSS, and JS scripts, write improvements, and propose changes for you to review and apply.
                    </p>

                    <div className="flex flex-col gap-2">
                      <textarea
                        value={aiRefinerText}
                        onChange={(e) => setAiRefinerText(e.target.value)}
                        placeholder="e.g. Center the cards container vertically, change card border to hover neon green, or make particle movement speed slower..."
                        disabled={isGenerating}
                        className="w-full min-h-[100px] bg-zinc-950 border border-white/5 rounded-2xl px-4 py-3 text-xs text-zinc-300 placeholder-zinc-750 focus:outline-none focus:border-cyan-500/50 resize-none leading-relaxed font-medium border-border/80"
                      />
                      
                      <Button
                        onClick={handleRefactor}
                        disabled={isGenerating || !aiRefinerText.trim()}
                        className="h-10 bg-cyan-500 text-zinc-955 hover:bg-cyan-400 font-extrabold text-xs rounded-xl self-end flex items-center gap-1.5 cursor-pointer shadow-[0_0_15px_rgba(6,182,212,0.2)]"
                      >
                        {isGenerating && !isGeneratingComments && <span className="h-3.5 w-3.5 border-2 border-zinc-955 border-t-transparent rounded-full animate-spin shrink-0" />}
                        {isGenerating && !isGeneratingComments ? "Refactoring Scripts..." : "Request Refactor via GLM"}
                      </Button>
                    </div>

                    {/* Quick AI Tools Section */}
                    <div className="space-y-3 pt-4 border-t border-white/5">
                      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">Quick AI Tools</span>
                      <div className="grid grid-cols-1 gap-3">
                        <button
                          onClick={handleGenerateComments}
                          disabled={isGenerating}
                          className="flex items-center justify-between rounded-xl border border-cyan-950/20 bg-cyan-950/5 hover:bg-cyan-950/15 p-4 text-left transition-all hover:scale-[1.005] active:scale-[0.995] disabled:opacity-50 disabled:pointer-events-none cursor-pointer border-dashed border-cyan-500/10 hover:border-cyan-500/20 group animate-in fade-in duration-300"
                        >
                          <div className="flex flex-col gap-1">
                            <span className="text-xs font-bold text-cyan-400 flex items-center gap-1.5 group-hover:text-cyan-300 transition-colors">
                              <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                              Generate Detailed Comments
                            </span>
                            <span className="text-[10px] text-zinc-500 leading-normal max-w-md">
                              Adds comprehensive, educational inline comments explaining GSAP tweens, trigger options, selectors, HTML hierarchy, and CSS structure.
                            </span>
                          </div>
                          {isGeneratingComments ? (
                            <span className="h-4 w-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin shrink-0 ml-2" />
                          ) : (
                            <Code2 className="h-4 w-4 text-cyan-500/40 group-hover:text-cyan-400/70 transition-colors shrink-0 ml-2" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Proposal Results Section */}
                    {aiReplyText && (
                      <div className="space-y-4 pt-4 border-t border-white/5 animate-in fade-in duration-300">
                        <div className="rounded-2xl border border-white/5 bg-zinc-905/30 p-4">
                          <span className="text-[10px] font-bold text-zinc-505 uppercase tracking-widest">AI Explanation</span>
                          <p className="text-xs text-zinc-300 mt-1.5 leading-relaxed font-medium">
                            {aiReplyText}
                          </p>
                        </div>

                        {/* Proposal Review Cards */}
                        <div className="space-y-3">
                          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">Proposed Code Suggestions</span>
                          
                          {proposedHtml && proposedHtml !== htmlCode && (
                            <div className="flex items-center justify-between rounded-xl border border-emerald-950/20 bg-emerald-950/5 p-3 text-xs">
                              <span className="font-semibold text-emerald-400">HTML script enhancements available</span>
                              <Button
                                onClick={() => applyChange("html")}
                                className="h-7 bg-emerald-500 hover:bg-emerald-400 text-zinc-955 text-[10px] font-bold px-3 rounded-lg cursor-pointer border-none"
                              >
                                Apply HTML
                              </Button>
                            </div>
                          )}

                          {proposedCss && proposedCss !== cssCode && (
                            <div className="flex items-center justify-between rounded-xl border border-violet-950/20 bg-violet-950/5 p-3 text-xs">
                              <span className="font-semibold text-violet-400">CSS styling enhancements available</span>
                              <Button
                                onClick={() => applyChange("css")}
                                className="h-7 bg-violet-500 hover:bg-violet-400 text-zinc-955 text-[10px] font-bold px-3 rounded-lg cursor-pointer border-none"
                              >
                                Apply CSS
                              </Button>
                            </div>
                          )}

                          {proposedJs && proposedJs !== jsCode && (
                            <div className="flex items-center justify-between rounded-xl border border-amber-950/20 bg-amber-950/5 p-3 text-xs">
                              <span className="font-semibold text-amber-400">JavaScript timeline adjustments available</span>
                              <Button
                                onClick={() => applyChange("js")}
                                className="h-7 bg-amber-500 hover:bg-amber-400 text-zinc-955 text-[10px] font-bold px-3 rounded-lg cursor-pointer border-none"
                              >
                                Apply JS
                              </Button>
                            </div>
                          )}

                          <div className="pt-2">
                            <Button
                              onClick={() => applyChange("all")}
                              className="w-full h-10 bg-zinc-900 border border-white/10 text-zinc-100 hover:bg-zinc-850 hover:text-white text-xs font-bold rounded-xl cursor-pointer"
                            >
                              Apply All Changes
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Snippets library panel */}
                {activeTab === "snippets" && (
                  <div className="h-full w-full flex animate-in fade-in duration-150">
                    <div className="w-[260px] shrink-0 h-full overflow-y-auto scrollbar-thin border-r border-white/5 bg-[#08080b] py-2">
                      <div className="px-3 pb-1.5 flex items-center justify-between">
                        <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-600">
                          {snippetsApi.authed ? "Saved Snippets" : "Local Snippets"}
                        </span>
                        <span className="text-[9px] font-mono text-zinc-600">{snippetsApi.snippets.length}</span>
                      </div>
                      {snippetsApi.loading ? (
                        <div className="px-3 py-4 text-[11px] text-zinc-600">Loading…</div>
                      ) : snippetsApi.snippets.length === 0 ? (
                        <div className="px-3 py-6 text-center">
                          <Bookmark className="h-5 w-5 mx-auto mb-1.5 text-zinc-700" />
                          <p className="text-[11px] text-zinc-600">No snippets yet</p>
                          <p className="text-[10px] text-zinc-700 mt-1">
            Save code from the chat with the bookmark button.
                          </p>
                        </div>
                      ) : (
                        snippetsApi.snippets.map((s) => (
                          <button
                            key={s.id}
                            onClick={() => setSnippetViewId(s.id)}
                            className={`w-full text-left px-3 py-2 border-b border-white/[.03] transition-colors cursor-pointer ${
                              snippetViewId === s.id
                                ? "bg-cyan-950/30 border-l-2 border-l-cyan-500"
                                : "hover:bg-white/5 border-l-2 border-l-transparent"
                            }`}
                          >
                            <div className="text-[11px] font-semibold text-zinc-200 truncate">{s.title}</div>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className="text-[9px] font-mono text-cyan-400 uppercase">{s.language}</span>
                              {s.tags && (
                                <span className="text-[9px] text-zinc-600 truncate">{s.tags}</span>
                              )}
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                    <div className="flex-1 flex flex-col overflow-hidden">
                      {viewedSnippet ? (
                        <>
                          <div className="flex items-center justify-between px-3 py-2 border-b border-white/5 bg-[#09090c] shrink-0">
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-zinc-200 truncate">{viewedSnippet.title}</div>
                              <div className="text-[9px] text-zinc-500 font-mono">
                                {viewedSnippet.language} · {viewedSnippet.source} · {new Date(viewedSnippet.updatedAt).toLocaleDateString()}
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  navigator.clipboard.writeText(viewedSnippet.code);
                                  toast({ title: "Copied!", description: "Snippet copied to clipboard." });
                                }}
                                className="h-7 gap-1 text-[10px] font-bold border-white/5 bg-white/5"
                              >
                                <Copy className="h-3 w-3" /> Copy
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => {
                                  setJsCode((prev) => prev + (prev && !prev.endsWith("\n") ? "\n\n" : "") + viewedSnippet.code);
                                  setActiveTab("js");
                                  toast({ title: "Inserted into JS", description: "Appended to the JS editor." });
                                }}
                                className="h-7 gap-1 text-[10px] font-extrabold bg-cyan-500 text-zinc-950 hover:bg-cyan-400"
                              >
                                <ArrowLeft className="h-3 w-3 rotate-180" /> Insert into JS
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  if (confirm(`Delete "${viewedSnippet.title}"?`)) {
                                    snippetsApi.deleteSnippet(viewedSnippet.id);
                                    setSnippetViewId(null);
                                  }
                                }}
                                className="h-7 w-7 p-0 text-zinc-500 hover:text-rose-400"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </div>
                          <div className="flex-1">
                            <Editor
                              height="100%"
                              language={(() => {
                                const l = viewedSnippet.language.toLowerCase();
                                if (l === "tsx" || l === "ts") return "typescript";
                                if (l === "jsx" || l === "js" || l === "mjs") return "javascript";
                                if (l === "html") return "html";
                                if (l === "css") return "css";
                                if (l === "json") return "json";
                                if (l === "yaml" || l === "yml") return "yaml";
                                if (l === "md" || l === "markdown") return "markdown";
                                if (l === "py") return "python";
                                if (l === "sh" || l === "bash") return "shell";
                                return "plaintext";
                              })()}
                              theme="vs-dark"
                              value={viewedSnippet.code}
                              options={{
                                readOnly: true,
                                minimap: { enabled: false },
                                fontSize: 13,
                                automaticLayout: true,
                                scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
                              }}
                            />
                          </div>
                        </>
                      ) : (
                        <div className="flex h-full items-center justify-center text-center p-6">
                          <div className="max-w-xs">
                            <Bookmark className="h-8 w-8 mx-auto mb-2 text-zinc-700" />
                            <h3 className="text-sm font-bold text-zinc-300">Snippet library</h3>
                            <p className="text-xs text-zinc-600 mt-1.5 leading-relaxed">
                              Save reusable code chunks from the chat (bookmark button on any code block or the artifact Save menu) and insert them here into your playground.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </ResizablePanel>

          {/* Resizable Divider Handle */}
          <ResizableHandle className="w-1.5 bg-zinc-950 border-x border-white/5 hover:bg-cyan-500/20 active:bg-cyan-500/50 transition-colors" />

          {/* Right panel: Preview Area & Console Drawer */}
          <ResizablePanel defaultSize={50} minSize={30}>
            <ResizablePanelGroup direction="vertical">
              
              {/* Top sub-panel: Interactive Iframe Preview */}
              <ResizablePanel defaultSize={70} minSize={20}>
                <div className="relative flex h-full flex-col bg-[#0b0c10]">
                  
                  {/* Status header for Preview */}
                  <div className="flex h-10 w-full shrink-0 items-center justify-between border-b border-white/5 bg-[#09090c] px-4 text-xs font-medium text-zinc-400">
                    <span className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_#10b981]" />
                      Live View Screen
                    </span>
                    <button
                      onClick={runCode}
                      className="flex items-center gap-1 rounded bg-white/5 px-2 py-0.5 text-[10px] text-zinc-300 border border-white/5 hover:bg-white/10 transition-colors"
                    >
                      <RefreshCw className="h-2.5 w-2.5" />
                      Hard Refresh
                    </button>
                  </div>
                  
                  {/* Compilation canvas */}
                  <div className="flex-1 bg-white relative flex flex-col overflow-hidden">
                    <div className="flex-1 relative">
                      <iframe
                        ref={iframeRef}
                        title="Preview Frame"
                        sandbox="allow-scripts allow-modals"
                        className="h-full w-full border-none bg-white"
                      />
                    </div>
                    
                    {/* GSDevTools Timeline Scrubber Overlay */}
                    <div className="flex h-12 w-full items-center justify-between border-t border-white/5 bg-[#09090c]/90 px-4 gap-4 backdrop-blur-md shrink-0">
                      {/* Playback Controls */}
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={togglePlayPause}
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white transition-all cursor-pointer border border-white/5"
                          title={gsapPlayhead.paused ? "Play" : "Pause"}
                        >
                          {gsapPlayhead.paused ? (
                            <Play className="h-3.5 w-3.5 fill-current text-zinc-300" />
                          ) : (
                            <span className="flex gap-0.5">
                              <span className="h-3 w-1 bg-zinc-300 rounded" />
                              <span className="h-3 w-1 bg-zinc-300 rounded" />
                            </span>
                          )}
                        </button>
                        
                        <button
                          onClick={handleRestart}
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white transition-all cursor-pointer border border-white/5"
                          title="Restart Timeline"
                        >
                          <RefreshCw className="h-3.5 w-3.5 text-zinc-300" />
                        </button>
                      </div>

                      {/* Slider Progress Scrubber */}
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
                          className="flex-1 h-1 bg-zinc-850 rounded-lg appearance-none cursor-pointer accent-cyan-500 outline-none focus:accent-cyan-400"
                        />
                        
                        <span className="text-[10px] font-mono text-zinc-500 select-none">
                          {gsapPlayhead.duration.toFixed(1)}s
                        </span>
                      </div>

                      {/* Speed Controls */}
                      <div className="flex items-center gap-1.5">
                        <span className="text-[9px] font-bold text-zinc-600 uppercase tracking-widest font-mono select-none">Speed:</span>
                        <select
                          value={scrubberSpeed}
                          onChange={(e) => handleSpeedChange(parseFloat(e.target.value))}
                          className="bg-[#0b0c10] text-[10px] font-mono font-bold text-cyan-400 border border-white/5 px-2 py-1 rounded-lg cursor-pointer focus:outline-none"
                        >
                          <option value="0.25">0.25x</option>
                          <option value="0.5">0.5x</option>
                          <option value="1">1.0x</option>
                          <option value="1.5">1.5x</option>
                          <option value="2">2.0x</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </ResizablePanel>

              {/* Console Handle */}
              <ResizableHandle className="h-1.5 bg-zinc-950 border-y border-white/5 hover:bg-cyan-500/20 active:bg-cyan-500/50 transition-colors" />

              {/* Bottom sub-panel: Live Console Logs */}
              <ResizablePanel 
                defaultSize={30} 
                minSize={10} 
                collapsible={true}
                onCollapse={() => setIsConsoleOpen(false)}
                onExpand={() => setIsConsoleOpen(true)}
              >
                <div className="flex h-full flex-col bg-[#08080c] border-t border-white/5">
                  
                  {/* Terminal Header */}
                  <div className="flex h-9 w-full shrink-0 items-center justify-between bg-[#0a0a0f] px-4 border-b border-white/5">
                    <div className="flex items-center gap-2">
                      <Terminal className="h-3.5 w-3.5 text-cyan-400" />
                      <span className="text-xs font-bold tracking-wider uppercase text-zinc-300">Console Logs</span>
                      {logs.length > 0 && (
                        <span className="rounded-full bg-cyan-950 border border-cyan-850 px-2 py-0.5 text-[9px] font-bold text-cyan-400">
                          {logs.filter(l => l.type !== "system").length}
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setLogs([])}
                        title="Clear terminal output"
                        className="rounded p-1 text-zinc-500 hover:bg-white/5 hover:text-zinc-300 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setIsConsoleOpen(!isConsoleOpen)}
                        className="rounded p-1 text-zinc-500 hover:bg-white/5 hover:text-zinc-300 transition-colors"
                      >
                        {isConsoleOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>

                  {/* Terminal Shell Body */}
                  <div className="flex-1 overflow-y-auto p-4 font-mono text-[11px] leading-relaxed select-text bg-[#07070b]">
                    {logs.length === 0 ? (
                      <div className="flex h-full items-center justify-center text-zinc-600 italic">
                        No console logs. Run scripts or use console.log() in your code.
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {logs.map((log, idx) => (
                          <div 
                            key={idx} 
                            className={`flex items-start gap-3 border-b border-white/[0.02] pb-1 font-mono ${
                              log.type === "error" 
                                ? "text-red-400 bg-red-950/10 px-1 border-l-2 border-l-red-500" 
                                : log.type === "warn" 
                                ? "text-yellow-400 bg-yellow-950/10 px-1 border-l-2 border-l-yellow-500" 
                                : log.type === "system"
                                ? "text-cyan-400 italic bg-cyan-950/10 px-1"
                                : "text-zinc-300"
                            }`}
                          >
                            <span className="text-[10px] text-zinc-600 select-none shrink-0 font-medium mt-0.5">
                              [{log.timestamp}]
                            </span>
                            <span className="whitespace-pre-wrap break-all flex-1 font-mono">
                              {log.text}
                            </span>
                          </div>
                        ))}
                        <div ref={terminalEndRef} />
                      </div>
                    )}
                  </div>
                </div>
              </ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
        </ResizablePanelGroup>
      </main>
    </div>
  );
}
