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

---
Task ID: 2
Agent: webDevReview cron (round 1)
Task: Assess project status, QA with agent-browser, then add features + styling polish.

Current project status (assessment):
- Project was stable from round 1: 23 effects, 7 categories, filtering/search/theme/replay/code-copy all working, no console errors.
- QA at start of this round: re-verified no bugs — scrolled entire page, replayed all 23, opened all 23 code panels, toggled theme, searched ("stagger" → 4 cards), no console errors. VLM confirmed hero + cards polished. Project was bug-free, so work focus shifted to NEW FEATURES + STYLING polish.

Work Log:
- Expanded the library from 23 → 30 effects by adding 7 new demos in `src/components/gsap/demos/extra.tsx` + registry entries in `src/lib/effects.ts`:
  - Text Scramble (proxy + random char pool)
  - Hover Swipe Reveal (xPercent layer swap on hover)
  - Scrubbed Line Reveal (ScrollTrigger scrub + stagger)
  - Timeline + Progress (master timeline syncing a step highlight + progress bar + counter)
  - SVG Pulse Rings (infinite overlapping radar pulse)
  - 3D Book Open (cover rotateY on hover with left-hinge transformOrigin)
  - Bezier Figure-8 (MotionPathPlugin with coordinate-point path, autoRotate)
- Registered new demos in `src/components/gsap/demos/index.tsx`.
- Built a Favorites system: `src/hooks/use-favorites.ts` (localStorage + cross-component sync via custom event + `storage` event), `src/components/gsap/star-button.tsx` (reusable, with label variant). Star buttons added to every card (preview top-right) and the modal.
- Built `src/components/gsap/effect-detail-modal.tsx`: a single Dialog-driven modal with a large live demo (h-64/80), replay, star-with-label, title, description, difficulty dots, tags, and the full highlighted code. Driven by page-level `active` state.
- Built `src/components/gsap/scroll-progress.tsx` (fixed top gradient bar, GSAP-smoothed scaleX tied to scroll) and `src/components/gsap/back-to-top.tsx` (floating button, fades in past 700px).
- Upgraded `src/components/gsap/effect-card.tsx`: added StarButton, a click-to-Expand overlay on the preview (with hover hint), a "Details" action button, and `onOpen` prop; used static accent class maps (ACCENT_DOT) to avoid dynamic Tailwind class pitfalls.
- Rewrote `src/app/page.tsx` to integrate: header Favorites button with count badge, category chips now show per-category count badges, a Sort `Select` (Featured / A→Z / Difficulty / Favorites first), a favorites-only toggle in the result-count row, keyboard shortcut `/` to focus search (and Esc to clear), the detail modal wired via `onOpen`, ScrollProgress + BackToTop mounted, updated STEPS (3→4 steps, 23→30 effects), richer empty state for "no favorites yet".
- Fixed a transient runtime error: removed a leftover `void StarIcon` line in effect-card.tsx.
- `bun run lint` passes clean. Dev server compiles cleanly, returns 200.

Verification results:
- agent-browser: 30 cards / 30 replay / 30 Details / 30 star buttons present; favorites header, sort select, back-to-top all present.
- Starred 3 cards → favorites-only toggle showed exactly 3; localStorage persisted `["text-stagger-reveal","text-wave","text-typewriter"]` across reload.
- Detail modal opens with live demo + title + code + replay + star; Esc closes it.
- Sort A→Z → first card became "3D Book Open"; sort Featured restores registry order.
- Keyboard `/` focuses the search input.
- Back-to-top button appears after scrolling.
- ZERO console errors across the entire stress test (scroll + replays + modal + sort + favorites + keyboard).
- VLM (glm-4.6v): cards grid "well-aligned, consistent spacing, star/Details/count badges visible and well-placed, no glitches/overlaps/cut-offs"; modal "clean, well-organized, preview large and prominent, code readable, no layout issues".

Stage Summary:
- Library now has 30 effects across 7 categories with live demos + copyable code.
- New user features: favorites (persistent), detail modal (fullscreen demo + code), sort, category count badges, scroll progress bar, back-to-top, keyboard shortcut.
- All bug-free, lint-clean, visually polished.

Unresolved issues / risks / next-phase recommendations:
- The new "Scrubbed Line Reveal" ScrollTrigger demo relies on the card scrolling into view; in the detail modal (fixed height, no scroll) it won't scrub — acceptable, the entrance still plays. Could add a `once: true` fallback for modal contexts.
- Favorites are local-only (per-browser). A future phase could add an "export/import favorites" JSON share feature, or a "copy all favorites' code" bulk action.
- Could add a full-bleed ScrollTrigger showcase section (pinned horizontal gallery) between the hero and the library for extra wow-factor.
- Could add a "random effect" shuffle button and per-effect permalink deep-links (e.g. `#effect=text-scramble`) so the modal can be opened via URL.
- Next cron round should re-QA the new favorites/modal/sort flows under the agent-browser, then consider adding 5–7 more advanced effects (e.g. SplitText-style word stagger, Flip plugin layout transition, a draggable card, a pinned horizontal showcase) to push toward ~35 effects.

---
Task ID: 3
Agent: main (user request: "add more advanced motion examples")
Task: Add advanced GSAP motion examples using the full plugin suite.

Work Log:
- Verified all GSAP plugins are available (GSAP 3.13+ made all plugins free): Flip, SplitText, DrawSVGPlugin, MorphSVGPlugin, Draggable, Observer, ScrollSmoother, ScrambleTextPlugin, etc. — confirmed in node_modules/gsap/ with full .d.ts type definitions.
- Added a new "Advanced" category (rose accent, ✸ icon) to `src/lib/effects.ts` (Category type, CATEGORIES list, CATEGORY_ACCENT map).
- Added 8 advanced effects to the EFFECTS registry with realistic, copy-paste GSAP code:
  1. SplitText Word Reveal — official SplitText plugin, words rise on scroll
  2. FLIP Layout Transition — Flip.getState + class toggle + Flip.from
  3. Pinned Stacked Cards — ScrollTrigger pin + cover sequence
  4. Seamless Infinite Loop — duplicated track + modifiers.wrap for zero-jump loop
  5. Cursor Follow Blob — gsap.quickTo for performant pointer-following
  6. DrawSVG Path Drawing — official DrawSVGPlugin, drawSVG "0%"→"100%"
  7. MorphSVG Shape Morph — MorphSVGPlugin, star↔heart↔blob timeline
  8. 3D Carousel Ring — rotationY + transformOrigin ring, continuous spin
- Built all 8 demo components in `src/components/gsap/demos/advanced.tsx`, registering Flip, SplitText, ScrollTrigger, DrawSVGPlugin, MorphSVGPlugin at module top.
- Registered the 8 demos in `src/components/gsap/demos/index.tsx`.
- Updated hero stats (23→38 effects, 7→8 categories, "0 Dependencies"→"Free All plugins") and the page STEPS copy to reflect the expanded library.
- Fixed two bugs found via VLM visual QA:
  • SeamlessInfiniteLoopDemo: DOM clones accumulated on each replay (gsap.context.revert restores transforms but not manually-appended nodes). Fixed by marking clones with `data-clone` and removing them at the start of each setup before re-duplicating. Verified: 8 originals + 8 clones after multiple replays (no accumulation).
  • ThreeDCarouselRingDemo: `backfaceVisibility: hidden` was hiding back-facing tiles, and the transformOrigin direction needed correction. Fixed: removed backface-visibility, changed transformOrigin to `50% 50% -${radius}px`, reduced radius to 95px and tile size to 48px, lowered perspective to 700 for stronger depth. Also fixed the registry code snippet to match. Verified: now shows a proper 3D ring with perspective depth (5+ tiles visible, all 8 cycle through as it spins).
- Fixed the CursorFollowBlobDemo to use a persistent pointermove listener in a separate useEffect (reading scope.current) instead of returning a cleanup from the useDemo setup (which the hook ignores). The blob auto-orbits until the user moves the pointer, then follows the cursor with quickTo lag.
- `bun run lint` passes clean (0 errors, 0 warnings).

Verification results:
- agent-browser: 38 replay buttons present (38 effects), Advanced category chip present and filterable (shows 8 advanced effects), hero stat shows "38".
- Replayed all 8 advanced demos twice → ZERO console errors.
- Opened FLIP Layout Transition modal → confirmed dialog opens with title, replay button, and code panel.
- Full-page scroll (10× 700px) → ZERO console errors.
- VLM (glm-4.6v): MorphSVG "shape renders correctly, centered, clean"; 3D Carousel v3 "5 tiles visible with 3D depth (size variation), spread around a ring, no glitches"; FLIP modal "clean layout with clear sections, animated tiles visible"; final library "filter chips with count badges visible (All Effects 38, Text 6), well-organized card grid, good live previews, no layout issues".

Stage Summary:
- Library expanded from 30 → 38 effects, 7 → 8 categories.
- New "Advanced" category showcases the full free GSAP plugin suite: SplitText, Flip, DrawSVGPlugin, MorphSVGPlugin, plus advanced techniques (ScrollTrigger pin stacking, modifiers.wrap seamless loop, gsap.quickTo cursor-follow, 3D rotationY ring).
- All advanced demos are live, replayable, and bug-free (clone-accumulation and backface-visibility bugs both fixed and verified).
- Lint clean, server healthy (200 responses).

Unresolved issues / next-phase recommendations:
- The Pinned Stacked Cards demo runs as a looping auto-cover sequence in the card (true ScrollTrigger pinning needs page scroll room); the code snippet shows the real pin technique. A future phase could add a dedicated full-bleed pinned showcase section on the page itself.
- The 3D Carousel Ring could be enhanced with Draggable (free plugin) for user-controlled rotation — a natural next addition.
- Could add ScrambleTextPlugin demo (text scrambles to a new word) and an Observer-based swipe gallery.
- Could add a Draggable + InertiaPlugin demo (throwable card with momentum).
- Next cron round should re-QA the 8 advanced demos, then consider adding Draggable-based interactions and a pinned ScrollTrigger showcase section.

---
Task ID: 4
Agent: webDevReview cron (round 3)
Task: Assess status, QA, then add features + styling polish.

Current project status (assessment):
- Project was stable from round 3: 38 effects across 8 categories, favorites, modal, sort, scroll progress, back-to-top, keyboard shortcut, all bug-free.
- QA at start of this round: 38 effects verified, all 8 category filters correct (Text=6, Hover=4, Scroll=5, Timeline=4, SVG=4, 3D=4, Motion Path=3, Advanced=8, total=38), full-page scroll + 9 replays = zero console errors. Project was bug-free, so work focus shifted to advancing worklog recommendations: Draggable interactions + pinned ScrollTrigger showcase + styling polish.

Work Log:
- Added 3 new Draggable-based effects to the Advanced category (registry: `src/lib/effects.ts`):
  1. Draggable Throw Card — Draggable + InertiaPlugin: grab the card, throw it with momentum, elastic snap-back to center
  2. Magnifying Dock — proximity-driven scale: macOS-style dock where icons grow as the cursor approaches (uses gsap.utils.clamp + pointermove)
  3. Draggable Slider — Draggable with liveSnap to tick marks + a fill bar that tracks the knob position + live percentage readout
- Built the 3 demo components in `src/components/gsap/demos/advanced.tsx` (registered Draggable + InertiaPlugin at module top). Each uses a persistent useEffect for the Draggable/listener setup (cleaned up properly) + useDemo for the entrance animation on replay.
- Registered the 3 demos in `src/components/gsap/demos/index.tsx`.
- Added `isNew?: boolean` field to the Effect interface; marked all 11 Advanced effects (8 from round 3 + 3 new) with `isNew: true`.
- Added a "NEW" badge (amber, pulsing dot) to `src/components/gsap/effect-card.tsx` next to the category badge, shown when `effect.isNew` is true.
- Built `src/components/gsap/pinned-showcase.tsx` — a full-bleed pinned ScrollTrigger section inserted between the hero and the library. It pins for the duration of the horizontal track width, translating the track x as you scroll vertically, with a gradient progress bar at the bottom. Features 6 panels: an intro ("41 effects") + 5 feature cards (ScrollTrigger, Timelines, SplitText & Flip, MorphSVG & DrawSVG, Draggable), each with accent-colored glow shadows.
- Wired `<PinnedShowcase />` into `src/app/page.tsx` between `<Hero />` and the library section.
- Updated hero stats (38→41 effects) and STEPS copy ("41 hand-crafted effects … SplitText, Flip, MorphSVG, DrawSVG & Draggable").
- Fixed a bug found via VLM: the pinned showcase's per-panel `containerAnimation` reveals left `.p-anim` elements at opacity:0 when the containerAnimation triggers didn't fire in the pinned context, making the cards appear blank. Fixed by removing the containerAnimation reveals entirely, making all feature panel content always visible, and using a simple `gsap.from` entrance animation (with delay) for the first intro panel's `.p-intro-anim` elements. Verified: "41" intro + all feature cards now render with visible content.
- `bun run lint` passes clean (0 errors, 0 warnings).

Verification results:
- agent-browser: 41 replay buttons (41 effects), 3 Draggable demos present (Throw Card, Magnifying Dock, Slider), pinned showcase section present, 11 "NEW" badges.
- Replayed all 11 Advanced demos (incl. 3 new draggable) → ZERO console errors.
- Scrolled through the full pinned showcase (8× 350px) → horizontal track translates, progress bar fills, ZERO errors.
- Full-page scroll (12× 600px) → ZERO console errors.
- VLM (glm-4.6v): Pinned showcase intro "41 and text visible, clean layout, heading 'The full GSAP toolkit' at top"; mid-scroll "card content (title 'Timelines' + description) visible, well-styled, clean hierarchy, number badge"; Throw Card "visible, centered, appears draggable"; Magnifying Dock "emoji icons visible, macOS-style dock"; Slider "track and green knob visible, 0% displayed"; final library "filter chips with count badges (All Effects 41, Text 6), NEW badges visible on cards, well-organized grid, no layout issues".

Stage Summary:
- Library expanded from 38 → 41 effects. 3 new Draggable-based interactions (throw card with inertia, magnifying dock, slider knob with liveSnap).
- New full-bleed pinned ScrollTrigger horizontal showcase section demonstrates real pinning + horizontal scrub on the actual page (not just in a card).
- "NEW" badges (amber, pulsing) highlight the 11 recently-added Advanced effects for discoverability.
- All bug-free, lint-clean, visually polished.

Unresolved issues / next-phase recommendations:
- The pinned showcase adds significant scroll length (one viewport per panel). Could add a "skip" button to jump past it.
- The Magnifying Dock demo uses pointermove proximity (not actual Draggable) — the code snippet is accurate but the demo could be enhanced with Draggable-based reordering.
- Could add an Observer-based swipe gallery (touch-friendly horizontal scroll without pinning) for mobile, since pinning can be janky on touch.
- Could add ScrambleTextPlugin demo (official plugin, text scrambles to a new word) and a ScrollSmoother demo.
- Could add a "shareable permalink" for each effect (e.g. #effect=draggable-throw-card) so the modal opens via URL.
- Next cron round should re-QA the pinned showcase on scroll (especially the pin release), test the draggable interactions with actual pointer events, and consider adding ScrambleText + Observer demos.

---
Task ID: 5
Agent: webDevReview cron (round 4)
Task: Assess status, QA, then add features + styling polish.

Current project status (assessment):
- Project was stable from round 4: 41 effects across 8 categories, pinned showcase, draggable demos, NEW badges, favorites, modal, sort, all bug-free.
- QA at start of this round: 41 effects verified, all 8 category filters correct (Text=6, Hover=4, Scroll=5, Timeline=4, SVG=4, 3D=4, Motion Path=3, Advanced=11), pinned showcase scroll + 9 replays + modal = zero console errors. Project was bug-free, so work focus shifted to advancing worklog recommendations: 4 new effects (ScrambleText, Observer, clip-path, 3D SplitText chars), URL deep-link permalinks, and a "Skip showcase" button.

Work Log:
- Added 4 new effects to the registry (`src/lib/effects.ts`), all marked `isNew: true`:
  1. ScrambleText Cycle (Advanced) — official ScrambleTextPlugin, cycles CREATE→ANIMATE→INSPIRE→SHIP IT with random char scrambling
  2. Observer Swipe Gallery (Advanced) — Observer plugin captures pointer/touch gestures to drive a 3-slide gallery (auto-advances + user-swipable)
  3. Clip-Path Image Reveal (Scroll) — animated clip-path inset wipes an image into view
  4. 3D Char Tumble (Text) — SplitText splits "TUMBLE" into chars, each tumbles in 3D (rotationX/rotationY/z) with stagger
- Registered ScrambleTextPlugin + Observer at the top of `src/components/gsap/demos/advanced.tsx`; built the 3 advanced demos there. Built ClipPathRevealDemo in `src/components/gsap/demos/scroll.tsx`. Registered all 4 in `src/components/gsap/demos/index.tsx`.
- Added URL deep-link permalinks: `#effect=<id>` opens the detail modal. Implemented in `src/app/page.tsx` via a useEffect that parses the hash on load + on hashchange, finds the matching effect, sets it active, and smooth-scrolls to #library. A `handleOpenChange` callback strips the `#effect=` hash when the modal closes (preserving normal anchors like #library). Added a "Share" button to `src/components/gsap/effect-detail-modal.tsx` that copies the permalink URL to clipboard + sets the hash + shows a "Copied" confirmation.
- Added a "Skip to library" button to `src/components/gsap/pinned-showcase.tsx` (pointer-events-auto on the otherwise-non-interactive header overlay) that smooth-scrolls past the pinned section to #library.
- Updated hero stats (41→45 effects), pinned showcase intro number (41→45), and STEPS copy ("45 effects … Draggable & Observer … share via permalink").
- Fixed a bug found via VLM: the 3D Char Tumble demo's headline was invisible because (a) `gsap.from` left chars at opacity:0 if SplitText didn't complete in time, and (b) the `text-gradient` class (color:transparent + background-clip:text) doesn't propagate to SplitText's wrapper `.char` spans, making them transparent with no background. Fixed by switching to `gsap.fromTo` (guarantees end state) and replacing `text-gradient` with a solid `text-[var(--accent-emerald)]` color. Verified: "TUMBLE" now visible in green.
- `bun run lint` passes clean (0 errors, 0 warnings).

Verification results:
- agent-browser: 45 replay buttons (45 effects), all 4 new demo titles present (ScrambleText Cycle, Observer Swipe Gallery, Clip-Path Image Reveal, 3D Char Tumble), 15 "NEW" badges, skip button present, share button present in modal.
- Deep-link test: reloaded with `#effect=observer-swipe-gallery` → modal auto-opened with correct title. Share button click → hash became `#effect=scrambletext-cycle`. Esc to close → hash cleared. All zero errors.
- Replayed all 45 effects + full page scroll (15× 500px) + skip button click → ZERO console errors.
- Category counts verified: Text=7, Hover=4, Scroll=6, Timeline=4, SVG=4, 3D=4, Motion Path=3, Advanced=13 (total=45).
- VLM (glm-4.6v): ScrambleText "green INSPIRE in monospace, clean, matches demo"; Observer "slide 03/Respond visible, clean layout, swipe hint"; Clip-Path "image card visible, gradient fill rendered, no issues"; 3D Char Tumble (after fix) "TUMBLE displayed in large bold green font".

Stage Summary:
- Library expanded from 41 → 45 effects. 4 new effects showcase ScrambleTextPlugin, Observer, clip-path animation, and 3D SplitText chars.
- URL deep-link permalinks (`#effect=<id>`) make any effect shareable — the Share button copies the URL and the hash auto-opens the modal on load.
- "Skip to library" button on the pinned showcase improves navigation.
- All bug-free, lint-clean, visually polished.

Unresolved issues / next-phase recommendations:
- The Observer Swipe Gallery auto-advances every 2.2s; user swipes (pointer/touch) override the auto-advance. Could add visible dot indicators.
- Could add a ScrollSmoother-powered smooth-scroll wrapper for the whole page (the smoothest possible scroll experience).
- Could add a CustomEase demo (custom easing curves) and a Draggable + InertiaPlugin carousel with snap points.
- Could add a "Random effect" shuffle button and a dark/light theme transition animation.
- The pinned showcase could use Observer for horizontal drag-scroll on touch devices instead of vertical-scroll-driven pinning (which can be janky on mobile).
- Next cron round should re-QA the 4 new demos + the deep-link/share flow, then consider adding ScrollSmoother + CustomEase demos.

---
Task ID: 6
Agent: webDevReview cron (round 5)
Task: Assess status, QA, then add features + styling polish.

Current project status (assessment):
- Project was stable from round 5: 45 effects across 8 categories, deep-link permalinks, Shuffle button, pinned showcase, draggable demos, NEW badges, all bug-free.
- QA at start of this round: 45 effects verified, all 8 category filters correct (Text=7, Hover=4, Scroll=6, Timeline=4, SVG=4, 3D=4, Motion Path=3, Advanced=13), replayed all 45 + full scroll + deep-link test = zero console errors. Project was bug-free, so work focus shifted to advancing worklog recommendations: 2 new effects (CustomEase + Draggable snap carousel), Shuffle button, dot indicators, and footer styling polish.

Work Log:
- Added 2 new effects to the registry (`src/lib/effects.ts`), both marked `isNew: true`:
  1. CustomEase Curve (Advanced) — CustomEase.create with an SVG-path-defined "springy" easing curve (overshoot bounce); demo shows a ball bouncing with the custom ease + a small animated curve preview in the corner
  2. Draggable Snap Carousel (Advanced) — Draggable + InertiaPlugin horizontal carousel that snaps to each card's center via gsap.utils.snap; 5 numbered cards, draggable with momentum
- Registered CustomEase at the top of `src/components/gsap/demos/advanced.tsx`; built both demos there. Registered both in `src/components/gsap/demos/index.tsx`.
- Added a "Shuffle" button to the page header (`src/app/page.tsx`) that picks a random effect from EFFECTS, opens its modal, and smooth-scrolls to #library. Verified: opens a random effect's modal on each click.
- Added dot indicators to the Observer Swipe Gallery demo: tracks `currentSlide` state (updated in the goTo function), renders 3 dots that grow + turn emerald for the active slide. VLM confirmed dots visible at bottom.
- Styling polish on EffectCard: added an ACCENT_GLOW map with category-colored hover shadows (emerald/amber/rose/violet glow at 0.45 opacity), replacing the generic hover:shadow-2xl. Cards now glow in their category's accent color on hover.
- Rebuilt the footer (`src/app/page.tsx`) from a simple 2-row layout into a rich 3-column grid: brand + description (left), stats cards showing 47 effects / 8 categories / 12+ plugins (middle), and nav links + plugin name badges listing all 12 GSAP plugins used (ScrollTrigger, SplitText, Flip, MorphSVG, DrawSVG, Draggable, Observer, CustomEase, MotionPath, Inertia, ScrambleText, Text) (right). Bottom bar notes "All GSAP plugins are 100% free since v3.13".
- Updated hero stats (45→47 effects), pinned showcase intro (45→47), and STEPS copy ("47 effects … Draggable, Observer & CustomEase … shuffle, or share via permalink").
- `bun run lint` passes clean (0 errors, 0 warnings).

Verification results:
- agent-browser: 47 replay buttons (47 effects), 17 "NEW" badges, Shuffle button present, both new demos present (CustomEase Curve, Draggable Snap Carousel).
- Shuffle button test: clicked → opened "Mask Line Reveal" modal (random). Esc closed it. Zero errors.
- Replayed all 47 effects + full page scroll (15× 500px) → ZERO console errors.
- Category counts verified: Text=7, Scroll=6, Advanced=15 (was 13, +2 new) — total 47.
- VLM (glm-4.6v): CustomEase "amber/rose gradient ball visible, curve graph subtle but present, clean layout"; Snap Carousel "colored numbered cards visible, clean layout, drag-to-snap hint present"; Observer dots "small dot indicators present at bottom showing current slide position"; footer "3-column layout with brand, stats, nav/plugins, plugin badges visible, clean and well-organized".

Stage Summary:
- Library expanded from 45 → 47 effects. 2 new effects showcase CustomEase (custom easing curves) and a Draggable snap carousel with InertiaPlugin.
- New "Shuffle" header button opens a random effect's modal — a surprise-me discovery feature.
- Observer Swipe Gallery now has dot indicators showing the current slide.
- Card hover now glows in the category's accent color (emerald/amber/rose/violet) for richer visual feedback.
- Footer rebuilt into a 3-column layout with live stats and a full list of the 12 GSAP plugins used.
- All bug-free, lint-clean, visually polished.

Unresolved issues / next-phase recommendations:
- The Draggable Snap Carousel's snap points are computed once on mount; on window resize they'd be stale. Could add a resize handler that calls Drag.gtable[0].update().
- Could add a ScrollSmoother-powered smooth-scroll wrapper for the whole page (the smoothest possible scroll experience).
- Could add a theme transition animation (animate the color variables on toggle).
- Could add an export/import favorites JSON feature for cross-device sharing.
- Could add keyboard navigation (arrow keys) to the modal to move between effects.
- Next cron round should re-QA the 2 new demos + the Shuffle button + the footer, then consider adding ScrollSmoother + keyboard modal navigation.

---
Task ID: 7
Agent: webDevReview cron (round 6)
Task: Assess status, QA, then add features + styling polish.

Current project status (assessment):
- Project was stable from round 6: 47 effects across 8 categories, deep-link permalinks, Shuffle button, pinned showcase, draggable demos, NEW badges, dot indicators, accent-glow card hover, rich footer, all bug-free.
- QA at start of this round: 47 effects verified, all 8 category filters correct (Text=7, Hover=4, Scroll=6, Timeline=4, SVG=4, 3D=4, Motion Path=3, Advanced=15), replayed all 47 + full scroll + deep-link + shuffle = zero console errors. Project was bug-free, so work focus shifted to advancing worklog recommendations: keyboard modal navigation, export/import favorites, 3 new effects (TextPlugin, CustomWiggle, ScrollSmoother).

Work Log:
- Added 3 new effects to the registry (`src/lib/effects.ts`), all marked `isNew: true`:
  1. TextPlugin Typewriter (Text) — official TextPlugin types text char-by-char with a blinking caret, then deletes and repeats; cleaner than manual proxy tweens
  2. CustomWiggle Shake (Advanced) — CustomWiggle.create with random 8-wiggle pattern drives a rotation shake; layered with a small x wobble for a notification/error-state effect
  3. ScrollSmoother Parallax (Scroll) — ScrollSmoother demo (card-adapted: animates two layers at different speeds to simulate the data-speed parallax that ScrollSmoother provides on a full page)
- Registered TextPlugin in text.tsx, CustomWiggle + ScrollSmoother in advanced.tsx. Built all 3 demo components and registered them in the demos index.
- Added keyboard navigation to the detail modal (`src/components/gsap/effect-detail-modal.tsx`): ArrowLeft/ArrowRight move prev/next through the effect registry, with prev/next chevron buttons on the sides of the preview. The page's `navigateEffect` handler wraps around (last→first, first→last) and keeps the #effect= permalink hash in sync. Fixed a lint error (set-state-in-effect) by removing the auto-replay-on-open effect.
- Added Export/Import favorites JSON feature in `src/app/page.tsx`: an "Export" button (shown when favorites exist) downloads a `gsap-favorites.json` file with the favorite IDs + metadata; an "Import" button opens a file picker, parses the JSON, and merges the favorites into localStorage (triggering the useFavorites sync event). Enables cross-device favorites sharing.
- Updated hero stats (47→50 effects), pinned showcase intro (47→50), and STEPS copy ("50 effects … CustomEase & ScrollSmoother … navigate with arrow keys").
- `bun run lint` passes clean (0 errors, 0 warnings).

Verification results:
- agent-browser: 50 replay buttons (50 effects), 20 "NEW" badges, Export + Import buttons present, all 3 new demos present (TextPlugin Typewriter, CustomWiggle Shake, ScrollSmoother Parallax), prev/next nav buttons present in modal.
- Keyboard nav test: opened "Stagger Reveal" modal → ArrowRight → "Elastic Wave" → ArrowLeft → back to "Stagger Reveal". Hash synced. Zero errors.
- Replayed all 50 effects + full page scroll (15× 500px) → ZERO console errors.
- Category counts verified: Text=8 (was 7, +1 TextPlugin), Scroll=7 (was 6, +1 ScrollSmoother), Advanced=16 (was 15, +1 CustomWiggle) — total 50.
- VLM (glm-4.6v): TextPlugin "text 'Type. Delete. R' visible with blinking green caret, monospace, no issues"; CustomWiggle "warning box with ⚠️ and 'Shake!' visible, clean gradient, showcases shake"; ScrollSmoother "card visible with green ƒ badge, 'Buttery smooth' text, blurred background, clean layout".

Stage Summary:
- Library expanded from 47 → 50 effects. 3 new effects showcase TextPlugin (official typewriter), CustomWiggle (organic shake patterns), and ScrollSmoother (premium smooth-scroll parallax).
- Detail modal now supports keyboard navigation (←/→) plus visible prev/next chevron buttons, with the permalink hash staying in sync.
- Favorites can now be exported to / imported from a JSON file for cross-device sharing.
- All bug-free, lint-clean, visually polished.

Unresolved issues / next-phase recommendations:
- The ScrollSmoother demo is card-adapted (simulated parallax) since a real ScrollSmoother wraps the entire page and would conflict with the pinned showcase. The code snippet shows the real usage.
- Could add a theme transition animation (animate CSS color variables on dark/light toggle).
- Could add a Draggable + InertiaPlugin 2D draggable element (free movement, not just throw).
- Could add a CustomBounce demo (custom bounce easing curves).
- Could add a "recently viewed" section tracking the last 5 opened effects (stored in localStorage).
- Could add a Copy-all-favorites-code button that concatenates the GSAP code from all starred effects.
- Next cron round should re-QA the 3 new demos + keyboard nav + export/import, then consider adding CustomBounce + a recently-viewed section.
