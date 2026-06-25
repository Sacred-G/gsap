# Sandbox Specification

## React Path (`tsx` / `jsx`)

The file is transpiled in-browser by **Babel Standalone** (presets: `react` with the AUTOMATIC jsx runtime + `typescript`), then executed as a native ES module.

Consequences:
- Write modern **React 19**. You do NOT need `import React from 'react'` just to use JSX (automatic runtime), though importing hooks is fine: `import { useState, useRef, useEffect } from "react"`.
- The component MUST be the **default export** and should render standalone:
  ```tsx
  export default function App() { ... }
  ```
- TypeScript is allowed (types, interfaces, generics) and will be stripped.

## HTML Path (`html`)

Output a full or partial HTML document. The following are **preloaded as globals** — just use them, do NOT add `<script src>` tags for them:
- **Tailwind CSS** (Play CDN) — utility classes work directly with NO config
- **window.gsap** with ScrollTrigger, ScrollToPlugin, MotionPathPlugin, TextPlugin, EasePack

You MAY add `<script src>` tags for OTHER libraries from a public CDN if genuinely needed.

## GSAP Usage

Always register plugins before use:
```js
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);
```

Run tweens inside `useEffect`/`useLayoutEffect` and clean them up:
```jsx
useEffect(() => {
  const ctx = gsap.context(() => { gsap.to(".box", { x: 100 }); }, rootRef);
  return () => ctx.revert();
}, []);
```

## Three.js Usage

Import the raw library only (no R3F): `import * as THREE from "three"`. Create the renderer, scene, camera, and animation loop manually, append the canvas to a ref'd container, and dispose geometries/materials/renderer on unmount. Size the renderer to its container and handle resize.

## Styling

- **Tailwind CSS** is available globally via the Play CDN — utility classes work directly with NO config and NO build.
- Inline styles and a single `<style>` tag also work.
- The iframe body is dark by default; design accordingly or set your own background.
- Be fully responsive (mobile-first); the preview is resizable.

## Assets

No local/bundled assets. Use:
- Inline SVG
- CSS gradients
- `data:` URIs
- Emoji
- lucide-react icons
- PUBLIC https image URLs only

Never reference a local file path.
