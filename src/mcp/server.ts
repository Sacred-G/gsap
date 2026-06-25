#!/usr/bin/env bun
/**
 * MCP server for the GSAP Lab.
 *
 * Exposes the full effect library + system prompts as MCP tools so any
 * MCP-compatible agent (Claude, Cursor, etc.) can pull GSAP snippets,
 * search by category/tag, and get the prompt/skill creator system prompts.
 *
 * Run: bun run mcp:server
 * Or:  npx tsx src/mcp/server.ts
 *
 * Configure in an MCP client (e.g. Claude Desktop) with:
 * {
 *   "mcpServers": {
 *     "gsap-lab": {
 *       "command": "bun",
 *       "args": ["run", "mcp:server"]
 *     }
 *   }
 * }
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { EFFECTS, CATEGORIES, CATEGORY_ACCENT } from "@/lib/effects";
import {
  ARTIFACT_CREATOR_SYSTEM,
  PROMPT_CREATOR_SYSTEM,
  SKILL_CREATOR_SYSTEM,
} from "@/lib/prompts";

const server = new Server(
  { name: "gsap-lab", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

const VALID_CATEGORIES = CATEGORIES.filter((c) => c.id !== "All").map((c) => c.id);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "list_effects",
      description:
        "List all GSAP effects in the library with their metadata (id, title, category, difficulty, description, tags). Returns a compact overview — use get_effect to fetch the full code for a specific effect.",
      inputSchema: {
        type: "object",
        properties: {
          category: {
            type: "string",
            description: `Filter by category. One of: ${VALID_CATEGORIES.join(", ")}. Omit to list all.`,
          },
        },
      },
    },
    {
      name: "get_effect",
      description:
        "Get the full GSAP code for a specific effect by its ID. Also returns Framer Motion and CSS variants when available.",
      inputSchema: {
        type: "object",
        properties: {
          id: {
            type: "string",
            description: "The effect ID (e.g. 'stagger-reveal', 'flip-layout-transition'). Use list_effects to find IDs.",
          },
        },
        required: ["id"],
      },
    },
    {
      name: "search_effects",
      description:
        "Search effects by keyword, tag, or category. Returns matching effects with metadata + code snippets.",
      inputSchema: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "Search query — matched against title, description, and tags.",
          },
          category: {
            type: "string",
            description: `Optional category filter. One of: ${VALID_CATEGORIES.join(", ")}.`,
          },
          limit: {
            type: "number",
            description: "Max results (default 10). Use list_effects for the full catalog.",
          },
        },
        required: ["query"],
      },
    },
    {
      name: "get_categories",
      description: "List all effect categories with their accent colors and icon.",
      inputSchema: { type: "object", properties: {} },
    },
    {
      name: "get_prompt",
      description:
        "Get one of the system prompts used by the GSAP Lab AI Copilot: the artifact creator (React/HTML components), prompt creator (.cursorrules/system prompts), or skill creator (Agent Skills).",
      inputSchema: {
        type: "object",
        properties: {
          type: {
            type: "string",
            enum: ["artifact", "prompt", "skill"],
            description: "Which system prompt to retrieve.",
          },
        },
        required: ["type"],
      },
    },
    {
      name: "get_favorites",
      description:
        "Get the full code for all favorited/starred effects. Favorites are stored in localStorage on the client; this tool returns effects whose IDs are passed in.",
      inputSchema: {
        type: "object",
        properties: {
          ids: {
            type: "array",
            items: { type: "string" },
            description: "Array of effect IDs to fetch the full code for.",
          },
        },
        required: ["ids"],
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case "list_effects": {
      const category = (args as any)?.category as string | undefined;
      const filtered = category
        ? EFFECTS.filter((e) => e.category === category)
        : EFFECTS;
      const lines = filtered.map(
        (e) =>
          `• ${e.id} — ${e.title} [${e.category}/${e.difficulty}] ${e.description.slice(0, 80)}…  tags: ${e.tags.join(", ")}`
      );
      return {
        content: [
          {
            type: "text",
            text: `${filtered.length} effect${filtered.length !== 1 ? "s" : ""}:\n\n${lines.join("\n")}`,
          },
        ],
      };
    }

    case "get_effect": {
      const id = (args as any)?.id as string;
      const eff = EFFECTS.find((e) => e.id === id);
      if (!eff) {
        return {
          content: [{ type: "text", text: `Effect "${id}" not found. Use list_effects to see available IDs.` }],
          isError: true,
        };
      }
      let text = `# ${eff.title}\n\n**Category**: ${eff.category}  **Difficulty**: ${eff.difficulty}\n**Description**: ${eff.description}\n**Tags**: ${eff.tags.join(", ")}\n\n## GSAP Code\n\`\`\`javascript\n${eff.code}\n\`\`\``;
      if (eff.framerCode) {
        text += `\n\n## Framer Motion\n\`\`\`javascript\n${eff.framerCode}\n\`\`\``;
      }
      if (eff.cssCode) {
        text += `\n\n## CSS\n\`\`\`css\n${eff.cssCode}\n\`\`\``;
      }
      return { content: [{ type: "text", text }] };
    }

    case "search_effects": {
      const query = ((args as any)?.query as string || "").toLowerCase();
      const category = (args as any)?.category as string | undefined;
      const limit = (args as any)?.limit as number | undefined;
      let results = EFFECTS.filter((e) => {
        if (category && e.category !== category) return false;
        return (
          e.title.toLowerCase().includes(query) ||
          e.description.toLowerCase().includes(query) ||
          e.tags.some((t) => t.toLowerCase().includes(query))
        );
      });
      if (limit) results = results.slice(0, limit);
      const lines = results.map(
        (e) =>
          `• ${e.id} — ${e.title} [${e.category}] ${e.description.slice(0, 100)}\n  \`\`\`javascript\n${e.code.slice(0, 500)}${e.code.length > 500 ? "\n// …" : ""}\n\`\`\``
      );
      return {
        content: [
          {
            type: "text",
            text: results.length > 0
              ? `${results.length} match${results.length !== 1 ? "es" : ""}:\n\n${lines.join("\n\n")}`
              : `No effects matched "${query}".`,
          },
        ],
      };
    }

    case "get_categories": {
      const lines = CATEGORIES.filter((c) => c.id !== "All").map(
        (c) => `• ${c.id} — ${c.label} (icon: ${c.icon}, accent: ${CATEGORY_ACCENT[c.id as keyof typeof CATEGORY_ACCENT] || "zinc"})`
      );
      return { content: [{ type: "text", text: `Categories:\n\n${lines.join("\n")}` }] };
    }

    case "get_prompt": {
      const type = (args as any)?.type as string;
      const prompts: Record<string, string> = {
        artifact: ARTIFACT_CREATOR_SYSTEM,
        prompt: PROMPT_CREATOR_SYSTEM,
        skill: SKILL_CREATOR_SYSTEM,
      };
      const prompt = prompts[type];
      if (!prompt) {
        return {
          content: [{ type: "text", text: `Unknown prompt type "${type}". Use one of: artifact, prompt, skill.` }],
          isError: true,
        };
      }
      return { content: [{ type: "text", text: prompt }] };
    }

    case "get_favorites": {
      const ids = (args as any)?.ids as string[];
      if (!ids || ids.length === 0) {
        return { content: [{ type: "text", text: "No effect IDs provided." }] };
      }
      const found = EFFECTS.filter((e) => ids.includes(e.id));
      if (found.length === 0) {
        return { content: [{ type: "text", text: "None of the provided IDs were found." }] };
      }
      const lines = found.map(
        (e) => `// ═════ ${e.title} (${e.category}) ═════\n\`\`\`javascript\n${e.code}\n\`\`\``
      );
      return {
        content: [{ type: "text", text: `${found.length} effect${found.length !== 1 ? "s" : ""}:\n\n${lines.join("\n\n")}` }],
      };
    }

    default:
      return {
        content: [{ type: "text", text: `Unknown tool: ${name}` }],
        isError: true,
      };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("GSAP Lab MCP server running on stdio");
}

main().catch((err) => {
  console.error("MCP server error:", err);
  process.exit(1);
});
