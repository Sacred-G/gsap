# Annotated Example Skills

## Example 1: Minimal Skill (SKILL.md only)

When the skill is simple enough to fit in one file:

```
my-skill/
└── SKILL.md
```

**SKILL.md:**
```markdown
---
name: commit-message
description: Use when writing git commit messages. Enforces conventional commits format with type, scope, and descriptive body.
license: MIT
---

# Commit Message Writer

## When to Use
Apply when the user asks to write a commit message, or when staging changes and preparing to commit.

## Format
\`\`\`
<type>(<scope>): <description>

<body>

<footer>
\`\`\`

## Types
- `feat`: new feature
- `fix`: bug fix
- `docs`: documentation only
- `refactor`: code change that neither fixes a bug nor adds a feature
- `test`: adding tests
- `chore`: build/tooling changes

## Rules
- Description: imperative mood, lowercase, no period, ≤72 chars
- Body: explain WHAT and WHY, not HOW
- Footer: reference issues with `Closes #123`
```

## Example 2: Skill with References

```
gsap-scrolltrigger/
├── SKILL.md
└── references/
    ├── pinning.md
    ├── scrub.md
    └── common-bugs.md
```

**SKILL.md:**
```markdown
---
name: gsap-scrolltrigger
description: Use when the user asks to create scroll-triggered animations with GSAP — pinning, scrubbing, snap points, parallax, or scroll-linked timelines. Covers trigger configuration and common pin bugs.
license: MIT
---

# GSAP ScrollTrigger

## When to Use
Apply when building scroll-driven animations with GSAP's ScrollTrigger plugin.

## Core Pattern
\`\`\`js
gsap.to(".box", {
  scrollTrigger: { trigger: ".section", start: "top center", end: "bottom top", scrub: 1 },
  x: 300,
});
\`\`\`

## Sub-Topics
- **Pinning:** see references/pinning.md
- **Scrubbing:** see references/scrub.md
- **Common bugs:** see references/common-bugs.md
```

## Example 3: Skill with Scripts

```
project-scaffold/
├── SKILL.md
├── references/
│   └── conventions.md
└── scripts/
    ├── init.sh
    └── validate.py
```

**scripts/init.sh:**
```bash
#!/usr/bin/env bash
# Initialize a new project with the standard structure.
set -euo pipefail

mkdir -p src/{components,hooks,lib,styles}
touch src/{index.ts,App.tsx}
echo '{"name":"new-project","scripts":{"dev":"vite"}}' > package.json
echo "✅ Project scaffolded"
```

## Anti-Patterns

### ❌ Bloated SKILL.md
If SKILL.md is 500+ lines, move detail to reference files. The entry point should be scannable in under 2 minutes.

### ❌ Vague description
> `description: A skill for helping with code.`

This tells the agent nothing about when to use it. Be specific:
> `description: Use when reviewing TypeScript code for type safety, null handling, and exhaustive switch statements.`

### ❌ Redundant references
Don't repeat SKILL.md content in a reference file. Reference files should add NEW depth, not restate the basics.

### ❌ No "When NOT to Use"
Without boundaries, agents invoke skills too eagerly. Add a "When NOT to Use" section:
```markdown
## When NOT to Use
- For CSS-only animations (use the css-animations skill instead)
- For Framer Motion (use the framer-motion skill)
```
