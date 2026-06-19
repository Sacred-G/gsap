---
Task ID: 1
Agent: main (Z.ai Code)
Task: Create a GSAP effect library featuring complete online demonstrations and GSAP code.

Work Log:
- Explored the Next.js 16 project scaffold (shadcn/ui, Tailwind v4, next-themes installed).
- Installed `gsap@3.15.0` (free plugins: ScrollTrigger, MotionPathPlugin).
- Designed a custom warm dark-first palette (emerald / amber / rose / violet accents — no indigo/blue) in `src/app/globals.css` with `@theme` mappings, plus utilities: `.text-gradient`, `.bg-grid`, `.bg-mesh`, `.glass`, `.scrollbar-thin`, `.animate-marquee`, `.mask-fade-x`.
- Added a `ThemeProvider` (next-themes, default dark) in `src/components/theme-provider.tsx` and wired it into `src/app/layout.tsx`; updated metadata.
- Created `src/lib/effects.ts` — a registry of 23 effects across 7 categories (Text, Hover, Scroll, Timeline, SVG, 3D, MotionPath) with metadata (title, category, difficulty, description, tags) and realistic vanilla GSAP code strings.
- Built a lightweight custom JS syntax highlighter + copy button in `src/components/gsap/code-block.tsx` (tokenizes comments/strings/numbers/keywords/functions, no heavy dependency).
- Built 23 live demo components split across `src/components/gsap/demos/{text,hover,scroll,timeline,svg,threed,motionpath}.tsx`, each driven by a shared `useDemo(trigger, (root) => {...})` hook (`shared.tsx`) that runs GSAP inside a scoped `gsap.context` and `ctx.revert()`s on cleanup. Replays re-run on `trigger` increment. Hover demos attach persistent listeners; scroll demos use real `ScrollTrigger`; motion-path demos use `MotionPathPlugin`.
- Mapped demos in `src/components/gsap/demos/index.tsx`.
- Built `src/components/gsap/effect-card.tsx`: live preview (h-52/56), category badge, difficulty dots, title, description, tags, Replay + View-code toggle, collapsible `CodeBlock`.
- Built `src/components/gsap/hero.tsx`: GSAP-timeline entrance (badge → char-by-char headline → sub → CTAs → stats), gradient mesh background, marquee of GSAP features.
- Built `src/components/gsap/theme-toggle.tsx`.
- Rebuilt `src/app/page.tsx`: sticky glass header (logo, nav, GitHub, theme toggle), Hero, Library section with category chips + search + difficulty filter + result count + reset, responsive 1/2/3-col card grid, empty state, About/how-it-uses section with quick-start code, sticky `mt-auto` footer.
- Fixed all ESLint errors (refactored `useDemo` to pass `root` into the setup callback to satisfy `react-hooks/immutability`; removed render-time ref mutation; simplified theme toggle to avoid `set-state-in-effect`; removed unused vars). `bun run lint` passes clean.

Stage Summary:
- 23 live GSAP effects with copy-paste code, 7 categories, filtering + search + difficulty, light/dark theme, sticky footer, fully responsive.
- Verified with agent-browser: page renders (200), 23 replay buttons present, Text filter → 5 cards, search "parallax" → 2 cards, View-code panel renders code (226 chars) + copy button, replay + copy + theme toggle all work, no console errors after scrolling + 8 replays. VLM confirmed hero + cards are polished with no glitches/overlaps/cut-offs.
- Dev server (`bun run dev`) running on port 3000, compiles cleanly.

Unresolved issues / risks:
- ScrollTrigger demos inside cards animate on the card's own scroll into view (genuine). On very fast scroll the scrubbed horizontal demo is brief but correct.
- `react-syntax-highlighter` was available but intentionally replaced with a tiny custom tokenizer to keep the bundle small and rendering consistent across 23 cards.
- Next phase could add: a full-screen code modal, a "copy all" export, randomized favorites, and a dedicated full-bleed ScrollTrigger showcase page.
