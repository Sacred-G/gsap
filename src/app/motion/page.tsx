import fs from "fs"
import path from "path"
import { registry } from "@/lib/registry"
import { MotionClientPage } from "./motion-client"

export default async function MotionPage() {
  const codeMap: Record<string, string> = {}

  registry.forEach((cat) => {
    cat.components.forEach((comp) => {
      // 1. Read main file
      try {
        const fullPath = path.join(process.cwd(), "src", comp.file)
        if (fs.existsSync(fullPath)) {
          codeMap[comp.file] = fs.readFileSync(fullPath, "utf8")
        }
      } catch (e) {
        console.error(`RSC read failed for main file: ${comp.file}`, e)
      }

      // 2. Read extraFiles if any
      comp.extraFiles?.forEach((file) => {
        try {
          const fullPath = path.join(process.cwd(), "src", file)
          if (fs.existsSync(fullPath)) {
            codeMap[file] = fs.readFileSync(fullPath, "utf8")
          }
        } catch (e) {
          console.error(`RSC read failed for extra file: ${file}`, e)
        }
      })

      // 3. Read variant examples
      comp.examples?.forEach((ex) => {
        try {
          const fullPath = path.join(process.cwd(), "src", ex.file)
          if (fs.existsSync(fullPath)) {
            codeMap[ex.file] = fs.readFileSync(fullPath, "utf8")
          }
        } catch (e) {
          console.error(`RSC read failed for example file: ${ex.file}`, e)
        }

        // Read preview if listed in variant
        if (ex.previewFile) {
          try {
            const fullPath = path.join(process.cwd(), "src", ex.previewFile)
            if (fs.existsSync(fullPath)) {
              codeMap[ex.previewFile] = fs.readFileSync(fullPath, "utf8")
            }
          } catch (e) {
            // ignore
          }
        }
      })

      // 4. Read default preview file
      const defaultPreviewFile = `components/previews/${cat.slug}/${comp.slug}.preview.tsx`
      try {
        const fullPath = path.join(process.cwd(), "src", defaultPreviewFile)
        if (fs.existsSync(fullPath)) {
          codeMap[defaultPreviewFile] = fs.readFileSync(fullPath, "utf8")
        }
      } catch (e) {
        // ignore
      }
    })
  })

  return <MotionClientPage codeMap={codeMap} />
}
