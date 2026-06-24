import type { CssEffect } from "./csseffects"

export type CodeFormat =
  | "css"
  | "html"
  | "react"
  | "vue"
  | "svelte"
  | "astro"
  | "lit"
  | "qwik"
  | "solid"
  | "alpine"
  | "tailwind"
  | "module"
  | "file"

export const FORMATS: { key: CodeFormat; label: string; description: string; language: string }[] = [
  { key: "html", label: "HTML snippet", description: "Raw HTML structure", language: "html" },
  { key: "css", label: "CSS stylesheet", description: "Vanilla CSS declarations", language: "css" },
  { key: "react", label: "React Component", description: "JSX with inline style tag", language: "tsx" },
  { key: "vue", label: "Vue SFC", description: "Template & styles block", language: "html" },
  { key: "svelte", label: "Svelte Component", description: "Svelte markup and styles", language: "html" },
  { key: "astro", label: "Astro Component", description: "Astro markup & styled tags", language: "html" },
  { key: "solid", label: "SolidJS Component", description: "JSX with scoped style block", language: "tsx" },
  { key: "tailwind", label: "Tailwind wrapper", description: "HTML container with embedded style", language: "html" },
  { key: "module", label: "CSS Module", description: "React component with local style imports", language: "tsx" },
  { key: "file", label: "Standalone HTML page", description: "Complete self-contained HTML page", language: "html" },
]

function transformHtmlToReact(html: string): string {
  // Replace class="..." with className="..."
  let result = html.replace(/class=/g, "className=")
  
  // Convert inline event handler strings like onmousemove="..." to React onMouseMove
  result = result.replace(/onmousemove="([^"]+)"/g, (_, body) => {
    let code = body.replace(/this\.style\.setProperty/g, "e.currentTarget.style.setProperty")
    code = code.replace(/event\.offsetX/g, "e.nativeEvent.offsetX")
    code = code.replace(/event\.offsetY/g, "e.nativeEvent.offsetY")
    return `onMouseMove={(e) => { ${code} }}`
  })
  
  return result
}

export function generateCode(effect: CssEffect, format: CodeFormat): string {
  const reactHtml = transformHtmlToReact(effect.html)

  switch (format) {
    case "html":
      return effect.html

    case "css":
      return effect.css

    case "react":
      return `import React from 'react';

export default function ${effect.title.replace(/\s+/g, "")}() {
  return (
    <>
      <style>{\`
${effect.css.split("\n").map(l => "        " + l).join("\n")}
      \`}</style>
      ${reactHtml.split("\n").map(l => "      " + l).join("\n").trim()}
    </>
  );
}`

    case "vue":
      return `<template>
  ${effect.html.split("\n").map(l => "  " + l).join("\n").trim()}
</template>

<style scoped>
${effect.css}
</style>`

    case "svelte":
      return `${effect.html}

<style>
${effect.css}
</style>`

    case "astro":
      return `---
// Astro Component
---
${effect.html}

<style>
${effect.css}
</style>`

    case "solid":
      return `import { onMount } from "solid-js";

export default function ${effect.title.replace(/\s+/g, "")}() {
  return (
    <>
      <style>{\`
${effect.css.split("\n").map(l => "        " + l).join("\n")}
      \`}</style>
      ${reactHtml.split("\n").map(l => "      " + l).join("\n").trim()}
    </>
  );
}`

    case "tailwind":
      return `<!-- Embedded style wrapper for tailwind projects -->
<div className="relative">
  <style>{\`
${effect.css.split("\n").map(l => "    " + l).join("\n")}
  \`}</style>
  ${effect.html}
</div>`

    case "module":
      return `import React from 'react';
import styles from './styles.module.css';

export default function ${effect.title.replace(/\s+/g, "")}() {
  return (
    <div className={styles.wrapper}>
      ${reactHtml.replace(/className="fx-[^"]+"/g, `className={styles.animatedElement}`).split("\n").map(l => "      " + l).join("\n").trim()}
    </div>
  );
}`

    case "file":
      return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${effect.title}</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #070708;
      font-family: system-ui, -apple-system, sans-serif;
    }
    
${effect.css.split("\n").map(l => "    " + l).join("\n")}
  </style>
</head>
<body>
  ${effect.html}
</body>
</html>`

    default:
      // Fallback formats (lit, qwik, alpine etc.)
      return `<!-- ${format} snippet for ${effect.title} -->\n${effect.html}\n\n<!-- styles -->\n<style>\n${effect.css}\n</style>`
  }
}
