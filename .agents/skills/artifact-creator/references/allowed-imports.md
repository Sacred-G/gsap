# Allowed Imports

You may ONLY import from this exact allow-list. Importing anything else throws "Failed to resolve module specifier" and the preview fails.

## Bare specifiers (resolve via importmap)

| Specifier | Source |
|-----------|--------|
| `react` | esm.sh/react@19.0.0 |
| `react/jsx-runtime` | esm.sh/react@19.0.0/jsx-runtime |
| `react/jsx-dev-runtime` | esm.sh/react@19.0.0/jsx-dev-runtime |
| `react-dom` | esm.sh/react-dom@19.0.0?external=react |
| `react-dom/client` | esm.sh/react-dom@19.0.0/client?external=react |
| `framer-motion` | esm.sh/framer-motion@11.11.17?external=react,react-dom |
| `three` | esm.sh/three@0.160.0 |
| `gsap` | esm.sh/gsap@3.12.5 |
| `gsap/` | esm.sh/gsap@3.12.5/ (any submodule) |
| `gsap/all` | esm.sh/gsap@3.12.5/all |
| `gsap/ScrollTrigger` | esm.sh/gsap@3.12.5/ScrollTrigger |
| `gsap/ScrollToPlugin` | esm.sh/gsap@3.12.5/ScrollToPlugin |
| `gsap/MotionPathPlugin` | esm.sh/gsap@3.12.5/MotionPathPlugin |
| `gsap/TextPlugin` | esm.sh/gsap@3.12.5/TextPlugin |
| `gsap/Draggable` | esm.sh/gsap@3.12.5/Draggable |
| `gsap/Flip` | esm.sh/gsap@3.12.5/Flip |
| `gsap/Observer` | esm.sh/gsap@3.12.5/Observer |
| `lucide-react` | esm.sh/lucide-react@0.300.0?external=react |

## Common mistakes that WILL break the preview

- ✗ `@react-three/fiber`, `@react-three/drei` — NOT available, use raw three.js
- ✗ `d3`, `chart.js`, `recharts`, `victory` — NOT available, draw with SVG/canvas by hand
- ✗ `lodash`, `date-fns`, `axios`, `zod`, `clsx` — NOT available, write the helper inline
- ✗ `shadcn/ui`, `@radix-ui/*`, `@mui/*`, `antd` — NOT available, build the component yourself
- ✗ `next/image`, `next/link`, `next/*` — NOT available, use plain `<img>`, `<a>`
- ✗ Any CSS/SCSS file import — use Tailwind classes, inline styles, or a `<style>` tag

If you need functionality from an unavailable library, **IMPLEMENT IT YOURSELF** using only the allowed libs and the platform (DOM, Canvas, SVG, Web APIs).
