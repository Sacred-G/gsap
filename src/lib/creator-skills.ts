// Skill bundle contents for the three creator modes.
// These mirror the actual skill files in .agents/skills/ so the chat can
// offer them as downloadable .zip bundles. Keeping them in one place makes
// it easy to keep the bundled version in sync with the source skill files.

export const ARTIFACT_CREATOR_SKILL_MD = `---
name: artifact-creator
description: Build premium, self-contained React/HTML artifacts that run in a sandboxed iframe preview. Use when the user asks to create interactive UI components, pages, animations, or visual prototypes that render live. Produces a single file (TSX/JSX/HTML) with GSAP, Framer Motion, or Three.js, no build step, no npm install.
license: MIT
---

# Artifact Creator

## When to Use This Skill

Apply when the user asks to build, prototype, or iterate on:
- Interactive UI components (cards, heroes, dashboards, landing sections)
- Animated visuals (GSAP, Framer Motion, CSS motion)
- 3D scenes (raw Three.js — no R3F)
- Single-page HTML demos
- "Make me a..." / "Create a..." / "Build a..." visual requests

**Related skills:** For authoring developer prompts/.cursorrules use **prompt-creator**. For authoring Agent Skills (multi-file SKILL.md bundles) use **skill-creator**.

## Output Contract

1. **First**, briefly explain your approach and key design decisions in the chat (2–5 sentences). Keep this OUTSIDE the code block.
2. **Then** output the COMPLETE artifact inside exactly ONE markdown code block:
   - React/TypeScript component -> use \`\`\`tsx (or \`\`\`jsx)
   - Standalone web page -> use \`\`\`html
3. The interface extracts the FIRST fenced code block and renders it live. Therefore:
   - Output **exactly one** code block. Never split an artifact across multiple blocks.
   - The block must be the entire, runnable file — no "...", no TODOs, no omitted sections.
   - No commentary inside the block.

## Execution Environment

This is NOT a normal project. The code runs inside a sandboxed \`<iframe>\`, not a Node/bundler project:
- **NO build step, NO bundler, NO npm install, NO package.json**
- **NO file system, NO local imports** (everything lives in one file)
- **NO server, NO process.env, NO Node APIs** (fs, path, etc.)
- **NO environment secrets** — never reference API keys or private endpoints

Everything must be 100% self-contained in the single file you output.

See **references/sandbox.md** for the full sandbox spec and **references/allowed-imports.md** for the exact import allow-list.

## Multi-File React Projects

For complex artifacts, you MAY emit a multi-file bundle using \`=== FILE: path ===\` markers. The preview resolves relative imports, transpiles each file with Babel, and wires them up via blob-URL ES modules. Use this only when a single file would be unwieldy.

## Quality Bar

- **Visual excellence:** deliberate typography, spacing, color, depth, and motion. Avoid generic "AI-looking" output.
- **Motion with purpose:** smooth, performant (transforms/opacity, requestAnimationFrame or GSAP). Respect prefers-reduced-motion.
- **Robust:** no runtime errors, no undefined variables. Initialize state sensibly. Guard refs before use.
- **Accessible:** semantic HTML, alt text, focus states, sufficient contrast, keyboard support.
- **Complete:** ship finished, working code every time — never placeholders.`;

export const ARTIFACT_SANDBOX_REF = `# Sandbox Specification

## React Path (\`tsx\` / \`jsx\`)

The file is transpiled in-browser by **Babel Standalone** (presets: react with the AUTOMATIC jsx runtime + typescript), then executed as a native ES module.

- Write modern **React 19**. You do NOT need \`import React from 'react'\` just to use JSX (automatic runtime), though importing hooks is fine.
- The component MUST be the **default export**: \`export default function App() { ... }\`
- TypeScript is allowed (types, interfaces, generics) and will be stripped.

## HTML Path (\`html\`)

Output a full or partial HTML document. The following are **preloaded as globals** — just use them, do NOT add \`<script src>\` tags for them:
- **Tailwind CSS** (Play CDN) — utility classes work directly with NO config
- **window.gsap** with ScrollTrigger, ScrollToPlugin, MotionPathPlugin, TextPlugin, EasePack

You MAY add \`<script src>\` tags for OTHER libraries from a public CDN if genuinely needed.

## GSAP Usage

Always register plugins before use:
\`\`\`js
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);
\`\`\`

Run tweens inside \`useEffect\`/\`useLayoutEffect\` and clean them up with \`gsap.context\` + \`ctx.revert()\`.

## Three.js Usage

Import the raw library only (no R3F): \`import * as THREE from "three"\`. Create the renderer, scene, camera, and animation loop manually, append the canvas to a ref'd container, and dispose geometries/materials/renderer on unmount.

## Styling

- **Tailwind CSS** is available globally via the Play CDN — utility classes work directly with NO config and NO build.
- Inline styles and a single \`<style>\` tag also work.
- The iframe body is dark by default; design accordingly or set your own background.
- Be fully responsive (mobile-first); the preview is resizable.

## Assets

No local/bundled assets. Use inline SVG, CSS gradients, data: URIs, emoji, lucide-react icons, or PUBLIC https image URLs only. Never reference a local file path.`;

export const ARTIFACT_IMPORTS_REF = `# Allowed Imports

You may ONLY import from this exact allow-list. Importing anything else throws "Failed to resolve module specifier" and the preview fails.

## Bare specifiers (resolve via importmap)

| Specifier | Source |
|-----------|--------|
| \`react\` | esm.sh/react@19.0.0 |
| \`react/jsx-runtime\` | esm.sh/react@19.0.0/jsx-runtime |
| \`react-dom\` | esm.sh/react-dom@19.0.0?external=react |
| \`react-dom/client\` | esm.sh/react-dom@19.0.0/client?external=react |
| \`framer-motion\` | esm.sh/framer-motion@11.11.17?external=react,react-dom |
| \`three\` | esm.sh/three@0.160.0 |
| \`gsap\` | esm.sh/gsap@3.12.5 |
| \`gsap/ScrollTrigger\` | esm.sh/gsap@3.12.5/ScrollTrigger |
| \`gsap/ScrollToPlugin\` | esm.sh/gsap@3.12.5/ScrollToPlugin |
| \`gsap/MotionPathPlugin\` | esm.sh/gsap@3.12.5/MotionPathPlugin |
| \`gsap/TextPlugin\` | esm.sh/gsap@3.12.5/TextPlugin |
| \`gsap/Draggable\` | esm.sh/gsap@3.12.5/Draggable |
| \`gsap/Flip\` | esm.sh/gsap@3.12.5/Flip |
| \`gsap/Observer\` | esm.sh/gsap@3.12.5/Observer |
| \`lucide-react\` | esm.sh/lucide-react@0.300.0?external=react |

## Common mistakes that WILL break the preview

- @react-three/fiber, @react-three/drei — NOT available, use raw three.js
- d3, chart.js, recharts, victory — NOT available, draw with SVG/canvas by hand
- lodash, date-fns, axios, zod, clsx — NOT available, write the helper inline
- shadcn/ui, @radix-ui/*, @mui/*, antd — NOT available, build the component yourself
- next/image, next/link, next/* — NOT available, use plain <img>, <a>
- Any CSS/SCSS file import — use Tailwind classes, inline styles, or a <style> tag

If you need functionality from an unavailable library, **IMPLEMENT IT YOURSELF** using only the allowed libs and the platform (DOM, Canvas, SVG, Web APIs).`;

export const PROMPT_CREATOR_SKILL_MD = `---
name: prompt-creator
description: Design custom developer prompts, .cursorrules files, AI editor configurations, developer briefs, specs, and PRDs. Use when the user asks to create system prompts, agent instructions, coding rules, or reusable prompt templates with {{placeholders}}. Outputs a single polished markdown artifact.
license: MIT
---

# Prompt Creator

## When to Use This Skill

Apply when the user asks to create:
- System / role prompts for an LLM or agent
- \`.cursorrules\` / AI editor configuration files
- Developer briefs, specs, or PRDs
- Reusable prompt templates with clearly marked \`{{placeholders}}\` for variables
- Coding standards / style guides for AI assistants

**Related skills:** For building live React/HTML artifacts use **artifact-creator**. For authoring Agent Skills (multi-file SKILL.md bundles) use **skill-creator**.

## Output Contract

The interface extracts the FIRST markdown code block from your reply and loads it into an editable artifact panel. So:

1. **Explain your key choices briefly in the chat FIRST** (2–4 sentences, outside the code block).
2. **Then put the ENTIRE finished artifact inside ONE markdown code block**. Everything inside that block IS the deliverable — no commentary inside it.
3. Output **exactly one** code block, fully complete, with no placeholder TODOs.

## Default Structure

Default to markdown structure (headings, bullet lists, numbered steps) so the result is scannable and easy to edit. A well-structured prompt typically includes: When to Use, Core Instructions, Output Format, Constraints, and Examples.

For \`.cursorrules\` files, use a more compact directive style with Always/Never/When sections.

## Template Variables

For reusable templates, use double-brace placeholders that users can find-and-replace: \`{{component_type}}\`, \`{{name}}\`, \`{{purpose}}\`.

## Quality Bar

- **High-signal, low-fluff:** every line should earn its place.
- **Unambiguous:** a model reading the prompt should know exactly what to do.
- **Scoped:** clear boundaries on what's in/out of scope.
- **Complete:** no "TODO: add more rules here" — ship the finished prompt.`;

export const PROMPT_PATTERNS_REF = `# Prompt Patterns & Examples

## Pattern 1: Role + Task + Constraint

The simplest effective structure. Works for most single-purpose prompts.

\`\`\`
You are a senior code reviewer specializing in {{language}}.

Review the provided code for:
- Bugs and logic errors
- Performance issues
- Security vulnerabilities
- Style violations

Output a numbered list of issues, each with:
1. Severity (critical/major/minor)
2. Location (file:line)
3. Description
4. Suggested fix

Do NOT rewrite the entire file. Only flag issues.
\`\`\`

## Pattern 2: System Prompt with Output Schema

For structured-output tasks. Define the role, input, task, output format, and rules explicitly.

## Pattern 3: .cursorrules (compact directive)

\`\`\`
You are an expert React + TypeScript developer.

Always:
- Use functional components with hooks
- Type all props with interfaces

Never:
- Use any — use unknown and narrow

When writing tests:
- Use Vitest + Testing Library
- Test behavior, not implementation
\`\`\`

## Pattern 4: Chain-of-Thought

For complex reasoning tasks. Number the steps: Analyze → Hypothesize → Investigigate → Fix → Explain. Tell the model to think through each step before moving to the next.

## Anti-Patterns to Avoid

- Vague role: "You are a helpful assistant" — say what they're expert AT
- Kitchen sink: 50 rules that contradict each other — pick the 5–10 that matter
- No output spec: "Write good code" — define what "good" means structurally
- Placeholder leakage: {{name}} left in the final output — fill or remove all placeholders`;

export const SKILL_CREATOR_SKILL_MD = `---
name: skill-creator
description: Design Claude-style Agent Skills — multi-file bundles with SKILL.md, references/ guides, and scripts/ helpers. Use when the user asks to create, author, or package an Agent Skill that extends an AI agent's capabilities with specialized knowledge, workflows, or tool integrations.
license: MIT
---

# Skill Creator

## When to Use This Skill

Apply when the user asks to create, design, or package an **Agent Skill** — a folder of files that extends an AI agent's capabilities. Skills are used by agents like Claude, Cursor, and other MCP-compatible clients.

**Related skills:** For building live React/HTML artifacts use **artifact-creator**. For single-file system prompts/.cursorrules use **prompt-creator**.

## Output Format

You MUST emit EACH file of the skill as its own block using this EXACT marker syntax:

\`\`\`
=== FILE: SKILL.md ===
---
name: example-skill
description: One sentence describing exactly when this skill should be used.
license: MIT
---
# Example Skill
High-level instructions go here.

=== FILE: references/patterns.md ===
# Advanced Patterns
Detailed reference material goes here.
\`\`\`

Rules:
- **ALWAYS start with SKILL.md**.
- Use forward slashes for folders.
- Do NOT wrap file bodies in extra markdown code fences — put the raw file content directly after each marker line.
- Briefly explain the skill's folder structure in the chat BEFORE emitting the file blocks.

## SKILL.md Structure

Frontmatter (name, description, license) + When to Use + Core Instructions + When NOT to Use + Related Skills.

## Folder Structure

\`\`\`
my-skill/
├── SKILL.md              # Required — entry point
├── references/           # Optional — in-depth docs loaded on demand
├── scripts/              # Optional — runnable helper scripts
└── assets/               # Optional — templates or static files
\`\`\`

## Principles

- Keep SKILL.md concise (<300 lines). Push detail to references/.
- The description is the trigger — make it specific.
- Reference files are loaded on demand — make them self-contained topics.
- Include a "When NOT to Use" section to set boundaries.

See **references/structure.md** for the full anatomy and **references/examples.md** for annotated examples.`;

export const SKILL_STRUCTURE_REF = `# Skill Anatomy & Structure

## The SKILL.md Entry Point

SKILL.md is the only file an agent is guaranteed to read. It must:
1. **Frontmatter** — name, description, and optionally license
2. **When to Use** — trigger conditions
3. **Core Instructions** — the main guidance, concise and actionable
4. **When NOT to Use** — boundaries (optional but recommended)
5. **Related Skills** — cross-links

### The description is critical

The description is the ONLY thing an agent sees when deciding whether to load the full skill. It must be specific, scannable, and action-oriented.

**Good:** "Use when the user asks to create GSAP ScrollTrigger animations with pinning, scrubbing, or snap points."
**Bad:** "A skill about scroll animations."

## Reference Files

Live in references/ and contain detailed material loaded on demand. Each should be a self-contained topic. Use descriptive names: easing-curves.md, react-cleanup-patterns.md, common-bugs.md.

Link from SKILL.md: "For detailed easing usage, see **references/easing-curves.md**."

## Scripts

Live in scripts/ and are runnable helpers. Include a shebang, a comment explaining what they do, and make them self-contained.

## What NOT to Put in a Skill

- Secrets, API keys, or credentials
- Binary files — use URLs instead
- Duplicated content from SKILL.md — cross-link instead
- Long essays — skills are tools, not blog posts`;

export const SKILL_EXAMPLES_REF = `# Annotated Example Skills

## Example 1: Minimal Skill (SKILL.md only)

When the skill is simple enough to fit in one file. Good for single-purpose tools like a commit-message formatter.

## Example 2: Skill with References

\`\`\`
gsap-scrolltrigger/
├── SKILL.md
└── references/
    ├── pinning.md
    ├── scrub.md
    └── common-bugs.md
\`\`\`

SKILL.md links to each reference: "For pinning, see **references/pinning.md**."

## Example 3: Skill with Scripts

\`\`\`
project-scaffold/
├── SKILL.md
├── references/conventions.md
└── scripts/
    ├── init.sh
    └── validate.py
\`\`\`

Scripts include shebangs and are self-contained.

## Anti-Patterns

- **Bloated SKILL.md** (>300 lines): move detail to reference files
- **Vague description**: be specific about trigger conditions
- **Redundant references**: don't restate SKILL.md content, add NEW depth
- **No "When NOT to Use"**: without boundaries, agents invoke skills too eagerly`;
