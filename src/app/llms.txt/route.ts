import { NextResponse } from "next/server"
import { EFFECTS } from "@/lib/effects"

export async function GET() {
  let content = `# GSAP Effects Library

This is a live library of copy-pasteable, premium GSAP animations designed for modern web apps. It features effects in Text, Hover, ScrollTrigger, SVG, 3D, MotionPath, and Advanced categories.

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
