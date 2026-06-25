# Skill Anatomy & Structure

## The SKILL.md Entry Point

SKILL.md is the only file an agent is guaranteed to read. It must:

1. **Frontmatter** — `name`, `description`, and optionally `license`
2. **When to Use** — trigger conditions (what user requests should activate this skill)
3. **Core Instructions** — the main guidance, concise and actionable
4. **When NOT to Use** — boundaries (optional but recommended)
5. **Related Skills** — cross-links to companion skills

### Frontmatter fields

| Field | Required | Purpose |
|-------|----------|---------|
| `name` | ✅ | Unique skill identifier (kebab-case) |
| `description` | ✅ | One sentence — the agent's trigger heuristic |
| `license` | optional | e.g. `MIT`, `Apache-2.0` |

### The description is critical

The `description` is the ONLY thing an agent sees when deciding whether to load the full skill. It must be:
- **Specific:** name the exact trigger conditions
- **Scannable:** one sentence, ≤200 chars
- **Action-oriented:** "Use when..." / "Apply when..."

**Good:**
> `Use when the user asks to create GSAP ScrollTrigger animations with pinning, scrubbing, or snap points. Covers trigger configuration, containerAnimation, and common pin bugs.`

**Bad:**
> `A skill about scroll animations.`

## Reference Files

Reference files live in `references/` and contain detailed material that an agent loads **on demand**. Each should be a self-contained topic.

### When to create a reference file

- The material is >50 lines and would bloat SKILL.md
- It's a deep-dive on a sub-topic (API details, edge cases, examples)
- The agent only needs it in specific situations (not every invocation)

### Naming reference files

Use descriptive, topic-focused names:
- ✅ `references/easing-curves.md`
- ✅ `references/react-cleanup-patterns.md`
- ✅ `references/common-bugs.md`
- ❌ `references/misc.md`
- ❌ `references/extra.md`

### Linking from SKILL.md

```markdown
For detailed easing usage, see **references/easing-curves.md**.
For React cleanup patterns, see **references/react-cleanup.md**.
```

## Scripts

Scripts live in `scripts/` and are runnable helpers. They should:
- Be self-contained (no external deps beyond what's documented)
- Include a shebang (`#!/usr/bin/env python3` or `#!/usr/bin/env bash`)
- Have a comment at the top explaining what they do
- Be executable (`chmod +x`)

### When to create a script

- A repetitive task the agent would otherwise do by hand (setup, validation, scaffolding)
- A computation that's easier in code than in prose
- A CI/check script the user can run

## Assets

Assets live in `assets/` and are templates or static files the skill uses. Examples:
- Component templates
- Configuration file templates
- Sample data files

## What NOT to Put in a Skill

- ❌ Secrets, API keys, or credentials
- ❌ Binary files (images, compiled binaries) — use URLs instead
- ❌ Duplicated content from SKILL.md in reference files — cross-link instead
- ❌ Long essays — skills are tools, not blog posts
