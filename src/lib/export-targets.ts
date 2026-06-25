// Build payloads for "Export to..." targets from an artifact or multi-file bundle.

export interface ExportFile {
  path: string;
  content: string;
}

export interface ArtifactExportInput {
  title: string;
  language: string;
  code: string;
  files?: ExportFile[] | null; // multi-file bundle (React project or skill)
}

const slug = (s: string) =>
  (s || "artifact")
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "") || "artifact";

// Build a self-contained static index.html that reproduces the live preview.
// Used by JSFiddle (html field) and Vercel (single-file static deploy).
export function buildStandaloneHtml(input: ArtifactExportInput): string {
  const isHtml = input.language === "html" || input.title.endsWith(".html");
  if (isHtml) {
    return `<!DOCTYPE html>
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
</head>
<body class="bg-zinc-950 text-white min-h-screen">
${input.code}
<script>try{gsap.registerPlugin(ScrollTrigger,ScrollToPlugin,MotionPathPlugin,TextPlugin,EasePack);}catch(e){}</script>
</body>
</html>`;
  }

  // React path — single file or multi-file bundle
  const files = input.files && input.files.length > 0
    ? Object.fromEntries(input.files.map((f) => [f.path, f.content]))
    : { "/App.tsx": input.code };

  // Pick entry
  const entryCandidates = [
    "/App.tsx", "/App.jsx", "/src/App.tsx", "/src/App.jsx",
    "/index.tsx", "/index.jsx", "/src/index.tsx", "/src/index.jsx",
    "/main.tsx", "/main.jsx", "/src/main.tsx", "/src/main.jsx",
  ];
  let entryPath = entryCandidates.find((p) => files[p]);
  if (!entryPath) {
    const firstTsx = Object.keys(files).find((p) => /\.tsx$/.test(p));
    entryPath = firstTsx || Object.keys(files).find((p) => /\.(t|j)sx?$/.test(p)) || "/App.tsx";
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<script src="https://cdn.tailwindcss.com"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/babel-standalone/7.23.5/babel.min.js"></script>
</head>
<body class="bg-zinc-950 text-white min-h-screen w-full">
<div id="root" class="w-full min-h-screen flex flex-col"></div>
<script>
const __FILES = ${JSON.stringify(files)};
const __ENTRY = ${JSON.stringify(entryPath)};
const __EXTERNALS = {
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
};
async function build() {
  const transpiled = {};
  for (const [path, code] of Object.entries(__FILES)) {
    transpiled[path] = Babel.transform(code, { filename: path, presets: ['react','typescript'] }).code;
  }
  function resolveImport(from, spec) {
    if (!spec.startsWith('.')) return spec;
    const baseDir = from.includes('/') ? from.slice(0, from.lastIndexOf('/')) : '';
    let target = spec.startsWith('/') ? spec.slice(1) : (baseDir ? baseDir + '/' + spec : spec);
    target = target.replace(/\\/\\.\\//g,'/').replace(/\\/[^/]+\\/\\.\\.\\//g,'/');
    for (const cand of [target, target+'.ts', target+'.tsx', target+'.js', target+'.jsx', target+'/index.ts', target+'/index.tsx', target+'/index.js', target+'/index.jsx']) {
      if (transpiled[cand] !== undefined) return '/@' + cand;
    }
    return spec;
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
  const importmap = { imports: { ...__EXTERNALS } };
  for (const [path, url] of Object.entries(blobUrls)) importmap.imports['/@' + path] = url;
  const im = document.createElement('script');
  im.type = 'importmap';
  im.textContent = JSON.stringify(importmap);
  document.head.appendChild(im);
  const entryCanonical = '/@' + __ENTRY;
  const mod = document.createElement('script');
  mod.type = 'module';
  mod.textContent = "import React from 'react'; import { createRoot } from 'react-dom/client'; import App from '" + entryCanonical + "'; const AppC = App && (App.default || App); if (!AppC) throw new Error('No default export at entry'); const root = createRoot(document.getElementById('root')); root.render(React.createElement(AppC));";
  document.head.appendChild(mod);
}
window.addEventListener('error', (e) => {
  const r = document.getElementById('root');
  if (r) r.innerHTML = '<div style="font-family:monospace;color:#fca5a5;padding:24px"><b>Runtime error</b><pre>' + (e.error ? e.error.message : e.message) + '</pre></div>';
});
build().catch(err => {
  const r = document.getElementById('root');
  if (r) r.innerHTML = '<div style="font-family:monospace;color:#fca5a5;padding:24px"><b>Build failed</b><pre>' + (err.message || err) + '</pre></div>';
});
</script>
</body>
</html>`;
}

// CodeSandbox: define API takes a JSON of files.
export function buildCodeSandboxPayload(input: ArtifactExportInput) {
  const files: Record<string, { content: string; isBinary?: boolean }> = {};
  if (input.files && input.files.length > 0) {
    for (const f of input.files) {
      files[f.path.replace(/^\/+/, "")] = { content: f.content };
    }
  } else {
    const isHtml = input.language === "html" || input.title.endsWith(".html");
    if (isHtml) {
      files["index.html"] = { content: buildStandaloneHtml(input) };
    } else {
      files["index.html"] = { content: buildStandaloneHtml(input) };
    }
  }
  return {
    files,
    title: input.title,
    description: "Exported from GSAP Lab",
    template: "static",
    tags: ["gsap", "react"],
  };
}

export function codesandboxUrl(input: ArtifactExportInput): string {
  const payload = buildCodeSandboxPayload(input);
  const json = JSON.stringify(payload);
  return `https://codesandbox.io/api/v1/sandboxes/define?json=${encodeURIComponent(json)}`;
}

// StackBlitz: POST form to https://stackblitz.com/run
export function buildStackBlitzForm(input: ArtifactExportInput): { url: string; fields: Record<string, string> } {
  const html = buildStandaloneHtml(input);
  return {
    url: "https://stackblitz.com/run",
    fields: {
      "project[title]": input.title,
      "project[description]": "Exported from GSAP Lab",
      "project[files][index.html]": html,
      "project[dependencies]": "",
      "project[template]": "javascript",
    },
  };
}

// JSFiddle: POST form to https://jsfiddle.net/api/post/library/pure/
export function buildJsFiddleForm(input: ArtifactExportInput): { url: string; fields: Record<string, string> } {
  const isHtml = input.language === "html" || input.title.endsWith(".html");
  const html = buildStandaloneHtml(input);
  // For JSFiddle, split into html/js/css panels if it's the standalone HTML.
  // Simplest: put everything in the html panel.
  void isHtml;
  return {
    url: "https://jsfiddle.net/api/post/library/pure/",
    fields: {
      html,
      js: "",
      css: "",
      title: input.title,
      description: "Exported from GSAP Lab",
    },
  };
}

// Vercel deploy files: a single static index.html
export function buildVercelFiles(input: ArtifactExportInput): { path: string; content: string }[] {
  return [{ path: "index.html", content: buildStandaloneHtml(input) }];
}

export { slug as exportSlug };
