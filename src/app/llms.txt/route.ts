import { NextResponse } from "next/server"
import { EFFECTS, CATEGORIES } from "@/lib/effects"

export async function GET() {
  const cats = CATEGORIES.filter((c) => c.id !== "All").map((c) => c.label)
  let content = `# GSAP Effects Library

This is a live library of ${EFFECTS.length} copy-pasteable, premium GSAP animations designed for modern web apps. It features effects across ${cats.length} categories: ${cats.join(", ")}.

`

  EFFECTS.forEach((eff) => {
    content += `## ${eff.title}\n\n`
    content += `- **ID**: \`${eff.id}\`\n`
    content += `- **Category**: ${eff.category}\n`
    content += `- **Difficulty**: ${eff.difficulty}\n`
    content += `- **Description**: ${eff.description}\n`
    content += `- **Tags**: ${eff.tags.map(t => `\`${t}\``).join(", ")}\n\n`
    content += `### Implementation Code\n\n`
    content += `#### GSAP\n\`\`\`javascript\n${eff.code}\n\`\`\`\n\n`
    if (eff.framerCode) {
      content += `#### Framer Motion\n\`\`\`javascript\n${eff.framerCode}\n\`\`\`\n\n`
    }
    if (eff.cssCode) {
      content += `#### CSS\n\`\`\`css\n${eff.cssCode}\n\`\`\`\n\n`
    }
    content += `***\n\n`
  })

  return new NextResponse(content.trim(), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  })
}
