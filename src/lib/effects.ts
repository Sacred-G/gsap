export type Category =
  | "Text"
  | "Hover"
  | "Scroll"
  | "Timeline"
  | "SVG"
  | "3D"
  | "MotionPath"
  | "Advanced"
  | "WebGL";

export type Difficulty = "Easy" | "Medium" | "Hard";

export interface Effect {
  id: string;
  title: string;
  category: Category;
  difficulty: Difficulty;
  description: string;
  tags: string[];
  /** Badge highlighting recently added effects. */
  isNew?: boolean;
  /** Vanilla GSAP code a user would write to reproduce this effect. */
  code: string;
  framerCode?: string;
  cssCode?: string;
}

export const CATEGORIES: { id: Category | "All"; label: string; icon: string }[] = [
  { id: "All", label: "All Effects", icon: "✦" },
  { id: "Text", label: "Text", icon: "Aa" },
  { id: "Hover", label: "Hover & Interactive", icon: "◎" },
  { id: "Scroll", label: "ScrollTrigger", icon: "↕" },
  { id: "Timeline", label: "Timelines", icon: "▤" },
  { id: "SVG", label: "SVG & Vector", icon: "◈" },
  { id: "3D", label: "3D Transform", icon: "◇" },
  { id: "MotionPath", label: "Motion Path", icon: "〜" },
  { id: "Advanced", label: "Advanced", icon: "✸" },
  { id: "WebGL", label: "WebGL & 3D", icon: "⎔" },
];

export const CATEGORY_ACCENT: Record<Category, string> = {
  Text: "emerald",
  Hover: "amber",
  Scroll: "rose",
  Timeline: "violet",
  SVG: "emerald",
  "3D": "amber",
  MotionPath: "violet",
  Advanced: "rose",
  WebGL: "violet",
};

export const EFFECTS: Effect[] = [
  {
    id: "text-stagger-reveal",
    title: "Stagger Reveal",
    category: "Text",
    difficulty: "Easy",
    description: "Characters rise into place one after another with a soft power3 ease — the bread and butter of modern landing headlines.",
    tags: ["stagger", "from", "entrance"],
    code: `import gsap from "gsap";

// Wrap each character in a <span class="char">
const chars = document.querySelectorAll(".char");

gsap.from(chars, {
  y: 40,
  opacity: 0,
  duration: 0.8,
  ease: "power3.out",
  stagger: 0.05,
});`,
    framerCode: `import { motion } from "framer-motion";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const item = {
  hidden: { y: 40, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { duration: 0.8, ease: "easeOut" } }
};

export function StaggerReveal({ words }) {
  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex">
      {words.split("").map((c, i) => (
        <motion.span key={i} variants={item} style={{ display: "inline-block" }}>
          {c}
        </motion.span>
      ))}
    </motion.div>
  );
}`,
    cssCode: `/* HTML Structure:
<div class="stagger-container">
  <span style="--i: 1">G</span>
  <span style="--i: 2">S</span>
  <span style="--i: 3">A</span>
  <span style="--i: 4">P</span>
</div>
*/

.stagger-container span {
  display: inline-block;
  opacity: 0;
  transform: translateY(40px);
  animation: fadeUp 0.8s cubic-bezier(0.25, 1, 0.5, 1) forwards;
  animation-delay: calc(var(--i) * 0.05s);
}

@keyframes fadeUp {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}`,
  },
  {
    id: "text-wave",
    title: "Elastic Wave",
    category: "Text",
    difficulty: "Medium",
    description: "Characters spring up from below with an elastic ease, rippling outward from the center for a playful headline entrance.",
    tags: ["elastic", "stagger", "yPercent"],
    code: `import gsap from "gsap";

gsap.from(".char", {
  yPercent: 140,
  duration: 0.9,
  ease: "elastic.out(1, 0.5)",
  stagger: { each: 0.05, from: "center" },
});`,
  },
  {
    id: "text-typewriter",
    title: "Typewriter",
    category: "Text",
    difficulty: "Easy",
    description: "Text reveals one character at a time using a numeric proxy tween — no manual setTimeout chains required.",
    tags: ["proxy", "onUpdate", "text"],
    code: `import gsap from "gsap";

const target = document.querySelector(".typed");
const fullText = "Hello, GSAP World";
const proxy = { n: 0 };

gsap.to(proxy, {
  n: fullText.length,
  duration: 1.6,
  ease: "none",
  onUpdate: () => {
    target.textContent = fullText.slice(0, Math.round(proxy.n));
  },
});`,
  },
  {
    id: "text-gradient-slide",
    title: "Gradient Slide",
    category: "Text",
    difficulty: "Easy",
    description: "A multi-stop gradient glides across text infinitely by animating background-position — pure CSS vibe, GSAP-driven.",
    tags: ["backgroundPosition", "repeat", "yoyo"],
    code: `import gsap from "gsap";

// .gradient-text needs: background-size: 200% auto;
gsap.fromTo(
  ".gradient-text",
  { backgroundPosition: "0% 50%" },
  {
    backgroundPosition: "200% 50%",
    duration: 3,
    ease: "none",
    repeat: -1,
    yoyo: true,
  }
);`,
  },
  {
    id: "text-mask-reveal",
    title: "Mask Line Reveal",
    category: "Text",
    difficulty: "Medium",
    description: "Lines slide up from behind an overflow-hidden mask, staggered for a premium editorial reveal.",
    tags: ["mask", "yPercent", "stagger"],
    code: `import gsap from "gsap";

// Each line is wrapped: <div class="mask"><span class="mask-line">…</span></div>
// .mask { overflow: hidden; }
gsap.from(".mask-line", {
  yPercent: 120,
  duration: 1,
  ease: "power4.out",
  stagger: 0.12,
});`,
  },
  {
    id: "hover-magnetic",
    title: "Magnetic Button",
    category: "Hover",
    difficulty: "Medium",
    description: "The button is pulled toward the cursor while hovered, then snaps back elastically on leave — a signature interaction.",
    tags: ["mousemove", "elastic", "interactive"],
    code: `import gsap from "gsap";

const btn = document.querySelector(".magnetic");

btn.addEventListener("mousemove", (e) => {
  const r = btn.getBoundingClientRect();
  const x = e.clientX - r.left - r.width / 2;
  const y = e.clientY - r.top - r.height / 2;
  gsap.to(btn, {
    x: x * 0.4,
    y: y * 0.4,
    duration: 0.4,
    ease: "power3.out",
  });
});

btn.addEventListener("mouseleave", () => {
  gsap.to(btn, {
    x: 0,
    y: 0,
    duration: 0.6,
    ease: "elastic.out(1, 0.4)",
  });
});`,
    framerCode: `import { motion, useMotionValue, useSpring } from "framer-motion";

export function MagneticButton() {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const physics = { type: "spring", stiffness: 150, damping: 15, mass: 0.1 };
  const springX = useSpring(x, physics);
  const springY = useSpring(y, physics);

  const handleMouseMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const clientX = e.clientX - r.left - r.width / 2;
    const clientY = e.clientY - r.top - r.height / 2;
    x.set(clientX * 0.4);
    y.set(clientY * 0.4);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: springX, y: springY }}
    >
      Hover me
    </motion.button>
  );
}`,
  },
  {
    id: "hover-tilt-3d",
    title: "3D Tilt Card",
    category: "Hover",
    difficulty: "Medium",
    description: "A card tilts in 3D space toward the cursor using rotateX/rotateY, creating depth without any 3D library.",
    tags: ["3d", "rotateX", "perspective"],
    code: `import gsap from "gsap";

const card = document.querySelector(".tilt-card");
// Parent needs: perspective: 800px;

card.addEventListener("mousemove", (e) => {
  const r = card.getBoundingClientRect();
  const rx = ((e.clientY - r.top) / r.height - 0.5) * -20;
  const ry = ((e.clientX - r.left) / r.width - 0.5) * 20;
  gsap.to(card, {
    rotateX: rx,
    rotateY: ry,
    duration: 0.3,
    ease: "power2.out",
    transformPerspective: 800,
  });
});

card.addEventListener("mouseleave", () => {
  gsap.to(card, {
    rotateX: 0,
    rotateY: 0,
    duration: 0.6,
    ease: "power3.out",
  });
});`,
  },
  {
    id: "hover-scale-glow",
    title: "Scale & Glow",
    category: "Hover",
    difficulty: "Easy",
    description: "A card lifts, scales up subtly and emits a colored glow on hover — the quintessential product card interaction.",
    tags: ["scale", "boxShadow", "hover"],
    code: `import gsap from "gsap";

const el = document.querySelector(".glow");

el.addEventListener("mouseenter", () => {
  gsap.to(el, {
    scale: 1.06,
    boxShadow: "0 18px 50px -12px rgba(16,185,129,0.55)",
    duration: 0.4,
    ease: "power3.out",
  });
});

el.addEventListener("mouseleave", () => {
  gsap.to(el, {
    scale: 1,
    boxShadow: "0 0 0 rgba(16,185,129,0)",
    duration: 0.5,
    ease: "power3.out",
  });
});`,
  },
  {
    id: "scroll-fade-up",
    title: "Fade Up On Scroll",
    category: "Scroll",
    difficulty: "Easy",
    description: "An element fades and rises into view the moment it enters the viewport, reversing when scrolled back up.",
    tags: ["ScrollTrigger", "toggleActions", "fade"],
    code: `import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

gsap.from(".fade-up", {
  y: 60,
  opacity: 0,
  duration: 1,
  ease: "power3.out",
  scrollTrigger: {
    trigger: ".fade-up",
    start: "top 85%",
    toggleActions: "play none none reverse",
  },
});`,
    framerCode: `import { motion } from "framer-motion";

export function ScrollFadeUp() {
  return (
    <motion.div
      initial={{ y: 60, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: false, margin: "-15%" }}
      transition={{ duration: 1, ease: [0.25, 1, 0.5, 1] }}
    >
      Scroll reveals me
    </motion.div>
  );
}`,
    cssCode: `/* HTML:
<div class="scroll-container">
  <div class="fade-up reveal">Scroll reveals me</div>
</div>
*/

/* CSS using modern CSS scroll-driven animations */
@keyframes fade-in-up {
  from {
    opacity: 0;
    transform: translateY(60px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.fade-up.reveal {
  animation: fade-in-up 1s cubic-bezier(0.25, 1, 0.5, 1) both;
  /* Bind to viewport entry */
  animation-timeline: view();
  animation-range: entry 10% cover 30%;
}`,
  },
  {
    id: "scroll-parallax",
    title: "Parallax Layers",
    category: "Scroll",
    difficulty: "Medium",
    description: "Background layers drift at different speeds as the page scrolls, tied directly to scroll progress via scrub.",
    tags: ["ScrollTrigger", "scrub", "parallax"],
    code: `import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

gsap.to(".parallax-back", {
  yPercent: -20,
  ease: "none",
  scrollTrigger: {
    trigger: ".scene",
    start: "top bottom",
    end: "bottom top",
    scrub: true,
  },
});

gsap.to(".parallax-front", {
  yPercent: 25,
  ease: "none",
  scrollTrigger: {
    trigger: ".scene",
    start: "top bottom",
    end: "bottom top",
    scrub: true,
  },
});`,
  },
  {
    id: "scroll-counter",
    title: "Scroll Counter",
    category: "Scroll",
    difficulty: "Medium",
    description: "A number counts up from zero to its target the first time it scrolls into view — perfect for stats sections.",
    tags: ["ScrollTrigger", "snap", "counter"],
    code: `import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

const counter = { val: 0 };
const el = document.querySelector(".counter");

gsap.to(counter, {
  val: 12480,
  duration: 2,
  ease: "power2.out",
  scrollTrigger: { trigger: el, start: "top 80%" },
  onUpdate: () => {
    el.textContent = Math.round(counter.val).toLocaleString();
  },
});`,
  },
  {
    id: "scroll-horizontal",
    title: "Horizontal Pin Scroll",
    category: "Scroll",
    difficulty: "Hard",
    description: "Vertical scrolling is converted into a horizontal panel carousel by pinning the track and scrubbing its x position.",
    tags: ["ScrollTrigger", "pin", "horizontal"],
    code: `import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

const sections = gsap.utils.toArray(".panel");
const track = document.querySelector(".track");

gsap.to(sections, {
  xPercent: -100 * (sections.length - 1),
  ease: "none",
  scrollTrigger: {
    trigger: track,
    pin: true,
    scrub: 1,
    end: () => "+=" + track.offsetWidth,
  },
});`,
  },
  {
    id: "timeline-hero",
    title: "Hero Sequence",
    category: "Timeline",
    difficulty: "Medium",
    description: "A choreographed timeline strings eyebrow, title, description and CTA together with overlapping timing for a polished intro.",
    tags: ["timeline", "sequence", "overlap"],
    code: `import gsap from "gsap";

const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

tl.from(".hero-eyebrow", { y: 20, opacity: 0, duration: 0.6 })
  .from(".hero-title", { y: 40, opacity: 0, duration: 0.8 }, "-=0.3")
  .from(".hero-desc", { y: 20, opacity: 0, duration: 0.6 }, "-=0.4")
  .from(".hero-cta", { y: 20, opacity: 0, duration: 0.5 }, "-=0.3")
  .from(
    ".hero-badge",
    { scale: 0, duration: 0.5, ease: "back.out(2)" },
    "-=0.2"
  );`,
  },
  {
    id: "timeline-loader",
    title: "Loader Bar + Counter",
    category: "Timeline",
    difficulty: "Medium",
    description: "A progress bar fills while a counter ticks 0→100, then the loader wipes away to reveal content underneath.",
    tags: ["timeline", "snap", "wipe"],
    code: `import gsap from "gsap";

const tl = gsap.timeline();

tl.to(".bar", { scaleX: 1, duration: 1.4, ease: "power2.inOut" })
  .to(
    ".counter",
    { textContent: 100, duration: 1.4, snap: { textContent: 1 }, ease: "power2.inOut" },
    0
  )
  .to(".loader", { yPercent: -100, duration: 0.8, ease: "power3.inOut" })
  .from(".content", { opacity: 0, y: 30, duration: 0.6 });`,
  },
  {
    id: "svg-path-draw",
    title: "SVG Path Draw",
    category: "SVG",
    difficulty: "Easy",
    description: "An SVG path draws itself on screen using strokeDashoffset — the free, no-plugin alternative to DrawSVG.",
    tags: ["svg", "strokeDashoffset", "draw"],
    code: `import gsap from "gsap";

const path = document.querySelector(".path");
const len = path.getTotalLength();

gsap.set(path, {
  strokeDasharray: len,
  strokeDashoffset: len,
});

gsap.to(path, {
  strokeDashoffset: 0,
  duration: 2,
  ease: "power2.inOut",
});`,
  },
  {
    id: "svg-orbit",
    title: "Orbit System",
    category: "SVG",
    difficulty: "Medium",
    description: "Planets revolve around a pulsing core by rotating their containers at different speeds with offset transform origins.",
    tags: ["rotation", "transformOrigin", "loop"],
    code: `import gsap from "gsap";

// Each .planet is offset from center via transformOrigin
gsap.to(".planet", {
  rotation: 360,
  transformOrigin: "0px 90px",
  duration: 6,
  ease: "none",
  repeat: -1,
});

gsap.to(".core", {
  scale: 1.18,
  transformOrigin: "50% 50%",
  duration: 1.4,
  ease: "sine.inOut",
  yoyo: true,
  repeat: -1,
});`,
  },
  {
    id: "svg-blob-morph",
    title: "Blob Morph",
    category: "SVG",
    difficulty: "Medium",
    description: "An organic blob pulses by tweening border-radius and scale simultaneously — a lightweight morphing effect.",
    tags: ["borderRadius", "scale", "loop"],
    code: `import gsap from "gsap";

gsap.to(".blob", {
  borderRadius: "60% 40% 30% 70% / 60% 30% 70% 40%",
  scale: 1.1,
  rotation: 90,
  duration: 4,
  ease: "sine.inOut",
  yoyo: true,
  repeat: -1,
});`,
  },
  {
    id: "3d-flip-card",
    title: "3D Flip Card",
    category: "3D",
    difficulty: "Medium",
    description: "Click the card to flip it 180° on its Y axis, revealing the back face with a smooth eased rotation.",
    tags: ["rotateY", "click", "perspective"],
    code: `import gsap from "gsap";

const card = document.querySelector(".flip-card");
let flipped = false;

card.addEventListener("click", () => {
  flipped = !flipped;
  gsap.to(card, {
    rotateY: flipped ? 180 : 0,
    duration: 0.8,
    ease: "power2.inOut",
    transformOrigin: "50% 50%",
    transformPerspective: 900,
  });
});`,
  },
  {
    id: "3d-cube-rotate",
    title: "Spinning Cube",
    category: "3D",
    difficulty: "Hard",
    description: "A six-faced cube rotates continuously on two axes, built from pure CSS 3D transforms driven by GSAP.",
    tags: ["3d", "rotationX", "rotationY", "loop"],
    code: `import gsap from "gsap";

// .cube parent needs: transform-style: preserve-3d; perspective: 900px;
gsap.to(".cube", {
  rotationY: 360,
  duration: 8,
  ease: "none",
  repeat: -1,
});

gsap.to(".cube", {
  rotationX: 360,
  duration: 12,
  ease: "none",
  repeat: -1,
});`,
  },
  {
    id: "3d-layered-hover",
    title: "Layered Depth Hover",
    category: "3D",
    difficulty: "Medium",
    description: "Foreground and background layers translate at different rates on hover, faking parallax depth in a single card.",
    tags: ["parallax", "layers", "hover"],
    code: `import gsap from "gsap";

const scene = document.querySelector(".depth-scene");

scene.addEventListener("mousemove", (e) => {
  const r = scene.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;

  gsap.to(".layer-back", { x: x * -20, y: y * -20, duration: 0.5 });
  gsap.to(".layer-mid", { x: x * 20, y: y * 20, duration: 0.5 });
  gsap.to(".layer-front", { x: x * 45, y: y * 45, duration: 0.5 });
});

scene.addEventListener("mouseleave", () => {
  gsap.to([".layer-back", ".layer-mid", ".layer-front"], {
    x: 0, y: 0, duration: 0.6, ease: "power3.out",
  });
});`,
  },
  {
    id: "motionpath-flight",
    title: "Motion Path Flight",
    category: "MotionPath",
    difficulty: "Hard",
    description: "A marker flies along an SVG path, auto-rotating to follow the curve — powered by the free MotionPathPlugin.",
    tags: ["MotionPathPlugin", "autoRotate", "path"],
    code: `import gsap from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
gsap.registerPlugin(MotionPathPlugin);

gsap.to(".plane", {
  motionPath: {
    path: "#flightPath",
    align: "#flightPath",
    alignOrigin: [0.5, 0.5],
    autoRotate: true,
  },
  duration: 4,
  ease: "power1.inOut",
  repeat: -1,
});`,
  },
  {
    id: "motionpath-trail",
    title: "Comet Trail",
    category: "MotionPath",
    difficulty: "Hard",
    description: "Multiple particles stagger along the same path with decreasing opacity, leaving a glowing comet trail behind the leader.",
    tags: ["MotionPathPlugin", "stagger", "trail"],
    code: `import gsap from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
gsap.registerPlugin(MotionPathPlugin);

const dots = gsap.utils.toArray(".dot");

dots.forEach((dot, i) => {
  gsap.to(dot, {
    motionPath: {
      path: "#trailPath",
      align: "#trailPath",
      alignOrigin: [0.5, 0.5],
    },
    duration: 3,
    delay: i * 0.12,
    ease: "none",
    repeat: -1,
  });
});`,
  },
  {
    id: "entrance-elastic-bounce",
    title: "Elastic Bounce In",
    category: "Timeline",
    difficulty: "Easy",
    description: "A ball drops with a physical bounce while scaling in elastically — two tweens overlapped for a juicy entrance.",
    tags: ["bounce", "elastic", "entrance"],
    code: `import gsap from "gsap";

const tl = gsap.timeline();

tl.from(".ball", {
  y: -260,
  duration: 1.4,
  ease: "bounce.out",
});

tl.from(
  ".ball",
  { scale: 0, duration: 1.2, ease: "elastic.out(1, 0.5)" },
  0
);`,
  },
  {
    id: "text-scramble",
    title: "Text Scramble",
    category: "Text",
    difficulty: "Medium",
    description: "Characters cycle through random symbols before settling into the final word — a hacker-aesthetic reveal driven by a single proxy tween.",
    tags: ["scramble", "proxy", "onUpdate"],
    code: `import gsap from "gsap";

const el = document.querySelector(".scramble");
const final = "SCRAMBLE";
const pool = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#$%&*";
const proxy = { p: 0 };

gsap.to(proxy, {
  p: 1,
  duration: 1.4,
  ease: "power2.out",
  onUpdate: () => {
    const revealed = Math.floor(proxy.p * final.length);
    let out = "";
    for (let i = 0; i < final.length; i++) {
      out += i < revealed ? final[i] : pool[Math.floor(Math.random() * pool.length)];
    }
    el.textContent = out;
  },
});`,
  },
  {
    id: "hover-swipe-reveal",
    title: "Swipe Reveal",
    category: "Hover",
    difficulty: "Medium",
    description: "A colored panel slides across on hover to reveal hidden content, then swipes back on leave — great for CTAs and image captions.",
    tags: ["swipe", "xPercent", "hover"],
    code: `import gsap from "gsap";

const el = document.querySelector(".swipe-card");
const layer = el.querySelector(".swipe");

el.addEventListener("mouseenter", () => {
  gsap.to(layer, { xPercent: 100, duration: 0.5, ease: "power3.out" });
});

el.addEventListener("mouseleave", () => {
  gsap.to(layer, { xPercent: 0, duration: 0.5, ease: "power3.out" });
});`,
  },
  {
    id: "scroll-pinned-reveal",
    title: "Scrubbed Line Reveal",
    category: "Scroll",
    difficulty: "Medium",
    description: "Lines brighten and rise as you scroll, locked to scroll progress via scrub — the editorial technique used on long-form storytelling pages.",
    tags: ["ScrollTrigger", "scrub", "stagger"],
    code: `import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

gsap.from(".reveal-line", {
  opacity: 0.15,
  y: 24,
  ease: "none",
  stagger: 0.3,
  scrollTrigger: {
    trigger: ".story",
    start: "top 75%",
    end: "bottom 60%",
    scrub: true,
  },
});`,
  },
  {
    id: "timeline-progress",
    title: "Timeline + Progress",
    category: "Timeline",
    difficulty: "Medium",
    description: "A master timeline drives sequential step highlights while a synced progress bar fills — a self-documenting sequence you can scrub.",
    tags: ["timeline", "progress", "sync"],
    code: `import gsap from "gsap";

const tl = gsap.timeline();

tl.to(".step", {
  backgroundColor: "var(--accent-emerald)",
  color: "#000",
  duration: 0.5,
  stagger: 0.5,
  ease: "power2.out",
});

// Sync a progress bar to the timeline's full duration
tl.to(
  ".progress-bar",
  { scaleX: 1, duration: tl.duration(), ease: "none" },
  0
);`,
  },
  {
    id: "svg-pulse-rings",
    title: "Pulse Rings",
    category: "SVG",
    difficulty: "Easy",
    description: "Concentric rings scale outward and fade in an infinite overlapping loop — the classic radar / live-indicator pulse.",
    tags: ["pulse", "loop", "scale"],
    code: `import gsap from "gsap";

const tl = gsap.timeline({ repeat: -1 });

document.querySelectorAll(".ring").forEach((ring, i) => {
  tl.fromTo(
    ring,
    { scale: 0, opacity: 0.7 },
    { scale: 1, opacity: 0, duration: 1.8, ease: "power2.out" },
    i * 0.6
  );
});`,
  },
  {
    id: "3d-book-flip",
    title: "3D Book Open",
    category: "3D",
    difficulty: "Medium",
    description: "Hover the book and its cover swings open on a left hinge, revealing the page beneath — a tactile 3D interaction from pure CSS transforms.",
    tags: ["3d", "rotateY", "transformOrigin"],
    code: `import gsap from "gsap";

const book = document.querySelector(".book");
const cover = book.querySelector(".cover");

book.addEventListener("mouseenter", () => {
  gsap.to(cover, {
    rotateY: -160,
    duration: 0.7,
    ease: "power3.inOut",
    transformOrigin: "left center",
    transformPerspective: 1000,
  });
});

book.addEventListener("mouseleave", () => {
  gsap.to(cover, {
    rotateY: 0,
    duration: 0.7,
    ease: "power3.inOut",
    transformOrigin: "left center",
    transformPerspective: 1000,
  });
});`,
  },
  {
    id: "motionpath-bezier",
    title: "Bezier Figure-8",
    category: "MotionPath",
    difficulty: "Hard",
    description: "A marker traces a figure-8 defined purely by coordinate points — no SVG path needed — auto-rotating along the curve infinitely.",
    tags: ["MotionPathPlugin", "bezier", "autoRotate"],
    code: `import gsap from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
gsap.registerPlugin(MotionPathPlugin);

gsap.to(".dot", {
  motionPath: {
    path: [
      { x: 0, y: 0 },
      { x: 70, y: -45 },
      { x: 140, y: 0 },
      { x: 70, y: 45 },
      { x: 0, y: 0 },
    ],
    curviness: 2,
    autoRotate: true,
  },
  duration: 4,
  ease: "none",
  repeat: -1,
});`,
  },
  {
    id: "splittext-word-reveal",
    title: "SplitText Word Reveal",
    category: "Advanced",
    isNew: true,
    difficulty: "Medium",
    description: "The official SplitText plugin splits a headline into words, then each word rises and fades on scroll — the pro-grade text reveal with zero manual DOM surgery.",
    tags: ["SplitText", "words", "ScrollTrigger"],
    code: `import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(SplitText, ScrollTrigger);

const split = new SplitText(".headline", { type: "words" });

gsap.from(split.words, {
  yPercent: 120,
  opacity: 0,
  duration: 0.8,
  ease: "power3.out",
  stagger: 0.08,
  scrollTrigger: {
    trigger: ".headline",
    start: "top 80%",
  },
});`,
  },
  {
    id: "flip-layout-transition",
    title: "FLIP Layout Transition",
    category: "Advanced",
    isNew: true,
    difficulty: "Hard",
    description: "The Flip plugin captures the old position of elements, the DOM reflows to a new layout, then Flip.from() animates everything smoothly from old → new — the famous FLIP technique in one call.",
    tags: ["Flip", "layout", "transition"],
    code: `import gsap from "gsap";
import { Flip } from "gsap/Flip";
gsap.registerPlugin(Flip);

// 1. Capture the current state
const state = Flip.getState(".tile");

// 2. Change the layout (toggle a class, reorder DOM, etc.)
grid.classList.toggle("grid--compact");

// 3. Animate from the old state to the new one
Flip.from(state, {
  targets: ".tile",
  duration: 0.6,
  ease: "power2.inOut",
  absolute: true,
  stagger: 0.04,
});`,
  },
  {
    id: "pinned-stacked-cards",
    title: "Pinned Stacked Cards",
    category: "Advanced",
    isNew: true,
    difficulty: "Hard",
    description: "Full-screen cards pin and stack as you scroll — each new card slides up and covers the previous one while the one beneath scales down slightly. The signature scroll-storytelling technique.",
    tags: ["ScrollTrigger", "pin", "stack"],
    code: `import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

const cards = gsap.utils.toArray(".card");

cards.forEach((card, i) => {
  gsap.fromTo(
    card,
    { y: i === 0 ? 0 : window.innerHeight * 0.6 },
    {
      y: 0,
      ease: "none",
      scrollTrigger: {
        trigger: card,
        start: "top bottom",
        end: "top top",
        scrub: true,
        pin: i === 0,
        pinSpacing: false,
      },
    }
  );
});`,
  },
  {
    id: "seamless-infinite-loop",
    title: "Seamless Infinite Loop",
    category: "Advanced",
    isNew: true,
    difficulty: "Hard",
    description: "A track of items scrolls horizontally forever with no visible jump — duplicated content plus modifiers.wrap keep the position perfectly seamless at the loop boundary.",
    tags: ["modifiers", "wrap", "loop"],
    code: `import gsap from "gsap";

const track = document.querySelector(".loop-track");
const items = gsap.utils.toArray(".loop-item");

// Duplicate the items so the loop is seamless
items.forEach((item) => {
  track.appendChild(item.cloneNode(true));
});

const totalWidth = track.scrollWidth / 2;

gsap.to(track, {
  x: -totalWidth,
  duration: 18,
  ease: "none",
  repeat: -1,
  modifiers: {
    x: gsap.utils.unitize(
      (x) => gsap.utils.wrap(0, -totalWidth, parseFloat(x))
    ),
  },
});`,
  },
  {
    id: "cursor-follow-blob",
    title: "Cursor Follow Blob",
    category: "Advanced",
    isNew: true,
    difficulty: "Medium",
    description: "A soft blob trails the cursor with smooth lag using gsap.quickTo — the high-performance setter that creates a single reusable tween for continuous pointer-following.",
    tags: ["quickTo", "cursor", "interactive"],
    code: `import gsap from "gsap";

const blob = document.querySelector(".blob");

// quickTo returns an optimized setter function
const xTo = gsap.quickTo(blob, "x", { duration: 0.6, ease: "power3" });
const yTo = gsap.quickTo(blob, "y", { duration: 0.6, ease: "power3" });

window.addEventListener("pointermove", (e) => {
  xTo(e.clientX);
  yTo(e.clientY);
});

// Optional idle wiggle
gsap.to(blob, {
  scale: 1.15,
  duration: 0.8,
  ease: "sine.inOut",
  yoyo: true,
  repeat: -1,
});`,
  },
  {
    id: "drawsvg-path",
    title: "DrawSVG Path Drawing",
    category: "Advanced",
    isNew: true,
    difficulty: "Medium",
    description: "The official DrawSVGPlugin animates the stroke of any SVG path from 0% to 100% — no manual strokeDasharray math, with pixel-accurate length detection built in.",
    tags: ["DrawSVGPlugin", "stroke", "draw"],
    code: `import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
gsap.registerPlugin(DrawSVGPlugin);

gsap.fromTo(
  ".path",
  { drawSVG: "0%" },
  {
    drawSVG: "100%",
    duration: 2.4,
    ease: "power2.inOut",
    stagger: 0.2,
  }
);`,
  },
  {
    id: "morphsvg-shape",
    title: "MorphSVG Shape Morph",
    category: "Advanced",
    isNew: true,
    difficulty: "Medium",
    description: "The MorphSVGPlugin smoothly interpolates between any two SVG shapes — star to heart to blob — by matching points along the paths. No manual path data wrangling required.",
    tags: ["MorphSVGPlugin", "morph", "shape"],
    code: `import gsap from "gsap";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
gsap.registerPlugin(MorphSVGPlugin);

const tl = gsap.timeline({ repeat: -1, yoyo: true });

tl.to("#shape", {
  morphSVG: "#heart",
  duration: 1.4,
  ease: "power2.inOut",
})
  .to("#shape", {
    morphSVG: "#blob",
    duration: 1.4,
    ease: "power2.inOut",
  })
  .to("#shape", {
    morphSVG: "#star",
    duration: 1.4,
    ease: "power2.inOut",
  });`,
  },
  {
    id: "3d-carousel-ring",
    title: "3D Carousel Ring",
    category: "Advanced",
    isNew: true,
    difficulty: "Hard",
    description: "Items are arranged in a 3D ring using rotationZ + translateZ, then the whole ring rotates continuously. Drag-friendly and the foundation of coverflow-style galleries.",
    tags: ["3d", "rotationY", "ring"],
    code: `import gsap from "gsap";

const ring = document.querySelector(".ring");
const items = gsap.utils.toArray(".ring-item");
const step = 360 / items.length;
const radius = 220;

items.forEach((item, i) => {
  gsap.set(item, {
    rotationY: i * step,
    // Origin behind the tile swings it forward into a ring
    transformOrigin: \`50% 50% -\${radius}px\`,
  });
});

gsap.to(ring, {
  rotationY: "+=360",
  duration: 14,
  ease: "none",
  repeat: -1,
});`,
  },
  {
    id: "draggable-throw-card",
    title: "Draggable Throw Card",
    category: "Advanced",
    difficulty: "Medium",
    isNew: true,
    description: "Grab the card and throw it — InertiaPlugin carries the momentum and snaps it back to center with a bounce. The gold standard for tactile, physics-driven UI elements.",
    tags: ["Draggable", "InertiaPlugin", "throw"],
    code: `import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
gsap.registerPlugin(Draggable, InertiaPlugin);

Draggable.create(".throw-card", {
  type: "x,y",
  inertia: true,
  bounds: ".drag-area",
  edgeResistance: 0.65,
  throwResistance: 2000,
  onDragEnd: function () {
    // Snap back to center after the throw settles
    gsap.to(this.target, {
      x: 0,
      y: 0,
      duration: 0.8,
      ease: "elastic.out(1, 0.6)",
    });
  },
});`,
  },
  {
    id: "draggable-magnifying-dock",
    title: "Magnifying Dock",
    category: "Advanced",
    difficulty: "Hard",
    isNew: true,
    description: "A macOS-style dock where icons scale up based on cursor proximity — each icon grows as the pointer approaches and shrinks as it leaves, with smooth gsap.to transitions.",
    tags: ["Draggable", "proximity", "scale"],
    code: `import gsap from "gsap";

const icons = gsap.utils.toArray(".dock-item");
const dock = document.querySelector(".dock");

dock.addEventListener("pointermove", (e) => {
  icons.forEach((icon) => {
    const r = icon.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const dist = Math.abs(e.clientX - cx);
    const scale = gsap.utils.clamp(1, 1.8, 1.8 - dist / 120);
    gsap.to(icon, { scale, duration: 0.3, ease: "power2.out" });
  });
});

dock.addEventListener("pointerleave", () => {
  gsap.to(icons, { scale: 1, duration: 0.4, ease: "power3.out" });
});`,
  },
  {
    id: "draggable-slider-knob",
    title: "Draggable Slider",
    category: "Advanced",
    difficulty: "Medium",
    isNew: true,
    description: "A range slider knob you can drag along a track, with liveSnap to tick marks and a fill bar that tracks the knob position. The foundation of custom audio/video scrubbers.",
    tags: ["Draggable", "liveSnap", "slider"],
    code: `import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
gsap.registerPlugin(Draggable);

const track = document.querySelector(".track");
const knob = document.querySelector(".knob");
const fill = document.querySelector(".fill");

Draggable.create(knob, {
  type: "x",
  bounds: track,
  liveSnap: { x: (x) => Math.round(x / 20) * 20 },
  onDrag: function () {
    const pct = this.x / (track.offsetWidth - knob.offsetWidth);
    gsap.set(fill, { scaleX: pct });
  },
});`,
  },
  {
    id: "scrambletext-cycle",
    title: "ScrambleText Cycle",
    category: "Advanced",
    difficulty: "Medium",
    isNew: true,
    description: "The official ScrambleTextPlugin cycles random characters before settling on the target word, then repeats — perfect for hero headlines and terminal aesthetics.",
    tags: ["ScrambleTextPlugin", "repeat", "text"],
    code: `import gsap from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
gsap.registerPlugin(ScrambleTextPlugin);

const words = ["CREATE", "ANIMATE", "INSPIRE", "SHIP IT"];

const tl = gsap.timeline({ repeat: -1 });

words.forEach((word) => {
  tl.to(".scramble", {
    duration: 1.2,
    scrambleText: { text: word, chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ#", speed: 0.5 },
    ease: "none",
  }).to(".scramble", { duration: 1.4 });
});`,
  },
  {
    id: "observer-swipe-gallery",
    title: "Observer Swipe Gallery",
    category: "Advanced",
    difficulty: "Hard",
    isNew: true,
    description: "The Observer plugin captures drag/wheel/key gestures to drive a gallery — no actual scrolling, fully touch-friendly, with smooth tweening between slides on every gesture.",
    tags: ["Observer", "swipe", "gallery"],
    code: `import gsap from "gsap";
import { Observer } from "gsap/Observer";
gsap.registerPlugin(Observer);

const slides = gsap.utils.toArray(".slide");
let current = 0;

function goTo(index) {
  current = gsap.utils.clamp(0, slides.length - 1, index);
  gsap.to(slides, {
    xPercent: -100 * current,
    duration: 0.6,
    ease: "power3.inOut",
  });
}

Observer.create({
  target: ".gallery",
  type: "wheel,pointer,touch",
  preventDefault: true,
  onRight: () => goTo(current - 1),
  onLeft: () => goTo(current + 1),
  onUp: () => goTo(current + 1),
  onDown: () => goTo(current - 1),
});`,
  },
  {
    id: "clip-path-reveal",
    title: "Clip-Path Image Reveal",
    category: "Scroll",
    difficulty: "Medium",
    isNew: true,
    description: "An image wipes into view using an animated clip-path inset, scrubbed to scroll progress. A modern alternative to opacity fades for editorial image reveals.",
    tags: ["clipPath", "ScrollTrigger", "scrub"],
    code: `import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

gsap.fromTo(
  ".reveal-img",
  { clipPath: "inset(100% 0% 0% 0%)" },
  {
    clipPath: "inset(0% 0% 0% 0%)",
    duration: 1,
    ease: "power2.out",
    scrollTrigger: {
      trigger: ".reveal-img",
      start: "top 80%",
      end: "top 30%",
      scrub: true,
    },
  }
);`,
  },
  {
    id: "text-split-chars-3d",
    title: "3D Char Tumble",
    category: "Text",
    difficulty: "Hard",
    isNew: true,
    description: "SplitText splits a headline into individual characters, then each char tumbles in 3D space — rotating on X and Y axes with a stagger for a cinematic title sequence.",
    tags: ["SplitText", "chars", "3d"],
    code: `import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
gsap.registerPlugin(SplitText);

const split = new SplitText(".headline", { type: "chars" });

gsap.from(split.chars, {
  rotationX: -90,
  rotationY: 45,
  z: -200,
  opacity: 0,
  duration: 1,
  ease: "power3.out",
  stagger: { each: 0.04, from: "start" },
  transformPerspective: 800,
});`,
  },
  {
    id: "customease-bounce",
    title: "CustomEase Curve",
    category: "Advanced",
    difficulty: "Medium",
    isNew: true,
    description: "CustomEase lets you define any easing curve from an SVG-style path — here a custom springy bounce with a subtle overshoot that no built-in ease can match.",
    tags: ["CustomEase", "easing", "spring"],
    code: `import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
gsap.registerPlugin(CustomEase);

// "M0,0 C0.4,0 0.2,1 0.6,1.1 0.8,1.15 1,1 1,1"
CustomEase.create("springy", "M0,0 C0.4,0 0.2,1 0.6,1.1 0.8,1.15 1,1 1,1");

gsap.to(".ball", {
  y: 0,
  duration: 1.2,
  ease: "springy",
  repeat: -1,
  yoyo: true,
});`,
  },
  {
    id: "draggable-snap-carousel",
    title: "Draggable Snap Carousel",
    category: "Advanced",
    difficulty: "Hard",
    isNew: true,
    description: "A horizontally draggable carousel that snaps to each card center with InertiaPlugin momentum — the foundation of modern image galleries and product sliders.",
    tags: ["Draggable", "snap", "carousel"],
    code: `import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
gsap.registerPlugin(Draggable, InertiaPlugin);

const track = document.querySelector(".carousel-track");
const cards = gsap.utils.toArray(".carousel-card");

// Snap points = center of each card
const snapPoints = cards.map(
  (c) => c.offsetLeft + c.offsetWidth / 2 - window.innerWidth / 2
);

Draggable.create(track, {
  type: "x",
  inertia: true,
  edgeResistance: 0.65,
  bounds: { minX: -track.scrollWidth + window.innerWidth, maxX: 0 },
  snap: { x: (x) => gsap.utils.snap(snapPoints, x) },
});`,
  },
  {
    id: "textplugin-typewriter",
    title: "TextPlugin Typewriter",
    category: "Text",
    difficulty: "Easy",
    isNew: true,
    description: "The official TextPlugin types text character-by-character with a blinking caret — cleaner than manual proxy tweens and supports HTML and nested elements.",
    tags: ["TextPlugin", "typewriter", "text"],
    code: `import gsap from "gsap";
import { TextPlugin } from "gsap/TextPlugin";
gsap.registerPlugin(TextPlugin);

const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.5 });

tl.to(".typed", {
  text: "Type. Delete. Repeat.",
  duration: 2,
  ease: "none",
})
  .to(".caret", { opacity: 0, duration: 0.4, repeat: 3, yoyo: true })
  .to(".typed", { text: "", duration: 1, ease: "none" });`,
  },
  {
    id: "customwiggle-shake",
    title: "CustomWiggle Shake",
    category: "Advanced",
    difficulty: "Medium",
    isNew: true,
    description: "CustomWiggle generates organic, non-repeating wiggle patterns — here a smooth random shake that's perfect for error states, notifications, and playful feedback.",
    tags: ["CustomWiggle", "wiggle", "shake"],
    code: `import gsap from "gsap";
import { CustomWiggle } from "gsap/CustomWiggle";
import { CustomEase } from "gsap/CustomEase";
gsap.registerPlugin(CustomWiggle, CustomEase);

// type: "random" | "uniform" | "smooth", wiggles: count
CustomWiggle.create("shake", { wiggles: 8, type: "random" });

gsap.to(".box", {
  rotation: "shake",
  duration: 0.6,
  ease: "power2.inOut",
  repeat: -1,
  repeatDelay: 1,
});`,
  },
  {
    id: "scrollsmoother-parallax",
    title: "ScrollSmoother Parallax",
    category: "Scroll",
    difficulty: "Hard",
    isNew: true,
    description: "ScrollSmoother wraps the page in a buttery-smooth scroll container with built-in parallax effects via data-speed attributes — the premium scroll experience used on award-winning sites.",
    tags: ["ScrollSmoother", "smooth", "parallax"],
    code: `import gsap from "gsap";
import { ScrollSmoother } from "gsap/ScrollSmoother";
gsap.registerPlugin(ScrollSmoother);

const smoother = ScrollSmoother.create({
  wrapper: "#smooth-wrapper",
  content: "#smooth-content",
  smooth: 1.2,
  effects: true,
});

// Elements with data-speed animate at different rates:
// <div data-speed="0.5">slow parallax</div>
// <div data-speed="2">fast parallax</div>

// Jump to a section smoothly
smoother.scrollTo("#section-3", true);`,
  },
  {
    id: "text-blur-stagger",
    title: "Blur Stagger Reveal",
    category: "Text",
    difficulty: "Medium",
    description: "Characters shift up and fade into place while their CSS blur filter smooths out, producing a premium typography transition.",
    tags: ["stagger", "blur", "entrance"],
    code: `import gsap from "gsap";

// Wrap each character in a <span class="char">...</span>
gsap.from(".char", {
  opacity: 0,
  filter: "blur(12px)",
  y: 24,
  duration: 1,
  ease: "power3.out",
  stagger: 0.04,
});`,
  },
  {
    id: "hover-spotlight-card",
    title: "Interactive Spotlight Card",
    category: "Hover",
    difficulty: "Medium",
    description: "An overlay gradient follows the cursor coordinates within the card container, dynamically lighting up card borders.",
    tags: ["mousemove", "custom-properties", "spotlight"],
    code: `import gsap from "gsap";

const card = document.querySelector(".spotlight-card");

card.addEventListener("mousemove", (e) => {
  const r = card.getBoundingClientRect();
  const x = e.clientX - r.left;
  const y = e.clientY - r.top;
  gsap.to(card, {
    "--x": \`\${x}px\`,
    "--y": \`\${y}px\`,
    duration: 0.3,
    ease: "power2.out",
  });
});`,
  },
  {
    id: "scroll-text-highlight",
    title: "Scroll Highlight Text",
    category: "Scroll",
    difficulty: "Medium",
    description: "As you scroll down, words in a paragraph transition from dim to bright, tracking the reader's progression dynamically.",
    tags: ["ScrollTrigger", "scrub", "stagger"],
    code: `import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

// Wrap each word in a <span class="word">...</span>
gsap.to(".word", {
  opacity: 1,
  color: "var(--foreground)",
  stagger: 0.1,
  scrollTrigger: {
    trigger: ".paragraph",
    start: "top 75%",
    end: "bottom 45%",
    scrub: true,
  },
});`,
  },
  {
    id: "svg-text-path",
    title: "SVG Text Path",
    category: "SVG",
    difficulty: "Medium",
    description: "Moves text seamlessly along a curved bezier path inside an SVG, creating a winding text ribbon loop.",
    tags: ["svg", "textPath", "loop"],
    code: `import gsap from "gsap";

// Animate startOffset of the <textPath> element
gsap.to("#text-path", {
  attr: { startOffset: "100%" },
  duration: 6,
  ease: "none",
  repeat: -1,
});`,
  },
  {
    id: "3d-folding-panel",
    title: "3D Folding Panel",
    category: "3D",
    difficulty: "Hard",
    description: "Splits a card into vertical segments that fold in 3D perspective space on hover, revealing depth like window blinds.",
    tags: ["3d", "rotateY", "stagger"],
    code: `import gsap from "gsap";

const panels = document.querySelectorAll(".panel");

// Parent container has: perspective: 1200px;
document.querySelector(".wrapper").addEventListener("mouseenter", () => {
  gsap.to(panels, {
    rotateY: -35,
    stagger: 0.05,
    duration: 0.8,
    ease: "power2.out",
  });
});

document.querySelector(".wrapper").addEventListener("mouseleave", () => {
  gsap.to(panels, {
    rotateY: 0,
    stagger: 0.05,
    duration: 0.8,
    ease: "power3.out",
  });
});`,
  },
  {
    id: "motionpath-scroll-draw",
    title: "Scroll Draw Motion Path",
    category: "MotionPath",
    difficulty: "Hard",
    description: "A dot rides along an SVG path while drawing the path behind it dynamically, mapped to the scroll position of the viewport.",
    tags: ["MotionPathPlugin", "ScrollTrigger", "draw"],
    code: `import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

const path = document.querySelector(".scroll-path");
const len = path.getTotalLength();
gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });

const tl = gsap.timeline({
  scrollTrigger: {
    trigger: ".scroll-section",
    start: "top 70%",
    end: "bottom 30%",
    scrub: true,
  },
});

tl.to(path, { strokeDashoffset: 0, ease: "none" })
  .to(".dot-follower", {
    motionPath: { path: path, align: path, alignOrigin: [0.5, 0.5] },
    ease: "none",
  }, 0);`,
  },
  {
    id: "advanced-magnetic-grid",
    title: "Magnetic Proximity Grid",
    category: "Advanced",
    difficulty: "Hard",
    description: "A coordinate-grid of crosshairs or points that dynamically rotate and scale to track pointer coordinates based on mathematical distance proximity.",
    tags: ["mousemove", "proximity", "grid"],
    code: `import gsap from "gsap";

const items = document.querySelectorAll(".grid-item");

window.addEventListener("pointermove", (e) => {
  items.forEach((item) => {
    const r = item.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    // Rotate towards cursor, scale based on proximity (under 180px)
    const angle = Math.atan2(dy, dx) * (180 / Math.PI);
    const force = Math.max(0, 1 - dist / 180);
    
    gsap.to(item, {
      rotation: angle,
      scale: 1 + force * 0.45,
      duration: 0.3,
      ease: "power2.out",
    });
  });
});`,
  },
  {
    id: "advanced-marquee-speed",
    title: "Interactive Speed Marquee",
    category: "Advanced",
    difficulty: "Medium",
    description: "An infinite horizontal sliding ticker text that shifts velocity and reverses direction dynamically in sync with the user's scroll speed.",
    tags: ["ScrollTrigger", "marquee", "velocity"],
    code: `import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

const track = document.querySelector(".marquee-track");
const loop = gsap.to(track, {
  xPercent: -50,
  duration: 10,
  ease: "none",
  repeat: -1,
});

ScrollTrigger.create({
  trigger: document.body,
  start: "top top",
  end: "bottom bottom",
  onUpdate: (self) => {
    // scale animation speed based on current scroll velocity
    const speed = gsap.utils.clamp(0.5, 6, Math.abs(self.getVelocity()) * 0.005);
    gsap.to(loop, {
      timeScale: speed,
      duration: 0.4,
      overwrite: "auto",
    });
  },
});`,
  },
  {
    id: "3d-layered-glass-stack",
    title: "3D Stack Layer Spread",
    category: "3D",
    difficulty: "Hard",
    description: "Hovering the deck causes layered translucent cards to expand outward along the Z-axis in 3D space, tilting interactively with cursor coordinates.",
    tags: ["3d", "perspective", "translateZ"],
    code: `import gsap from "gsap";

const stack = document.querySelector(".glass-stack");
const layers = document.querySelectorAll(".stack-layer");

stack.addEventListener("mousemove", (e) => {
  const r = stack.getBoundingClientRect();
  const rx = ((e.clientY - r.top) / r.height - 0.5) * -25;
  const ry = ((e.clientX - r.left) / r.width - 0.5) * 25;

  gsap.to(stack, {
    rotateX: rx,
    rotateY: ry,
    duration: 0.4,
    ease: "power2.out",
  });

  layers.forEach((layer, i) => {
    gsap.to(layer, {
      z: (i + 1) * 35,
      x: ry * (i + 1) * 0.8,
      y: -rx * (i + 1) * 0.8,
      duration: 0.4,
      ease: "power2.out",
    });
  });
});

stack.addEventListener("mouseleave", () => {
  gsap.to(stack, { rotateX: 0, rotateY: 0, duration: 0.6, ease: "power3.out" });
  gsap.to(layers, { z: 0, x: 0, y: 0, duration: 0.6, ease: "power3.out" });
});`,
  },
  {
    id: "background-floating-orbs",
    title: "Floating Glass Orbs",
    category: "Hover",
    difficulty: "Medium",
    description: "Large, colorful blur blobs float organically via random sine tweens and drift elastically based on mouse movement coordinates.",
    tags: ["mousemove", "sine", "parallax"],
    code: `import gsap from "gsap";

const orbs = document.querySelectorAll(".bg-orb");

// Slow random organic drift
orbs.forEach((orb) => {
  gsap.to(orb, {
    x: "random(-50, 50)",
    y: "random(-50, 50)",
    duration: "random(8, 12)",
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut",
  });
});

// React subtly to mouse pointer parallax
window.addEventListener("pointermove", (e) => {
  const xp = e.clientX / window.innerWidth - 0.5;
  const yp = e.clientY / window.innerHeight - 0.5;
  gsap.to(orbs, {
    xPercent: xp * 40,
    yPercent: yp * 40,
    duration: 1.5,
    stagger: 0.08,
    ease: "power2.out",
  });
});`,
  },
  {
    id: "background-scroll-gradient",
    title: "Scroll Mesh Gradient",
    category: "Scroll",
    difficulty: "Medium",
    description: "Mesh gradient background colors, angles, and scale animate dynamically in response to page scrolling depth.",
    tags: ["ScrollTrigger", "background", "scrub"],
    code: `import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

const bg = document.querySelector(".mesh-gradient-bg");

gsap.to(bg, {
  background: "linear-gradient(220deg, var(--accent-rose), var(--accent-violet) 50%, var(--accent-emerald))",
  scale: 1.15,
  scrollTrigger: {
    trigger: document.body,
    start: "top top",
    end: "bottom bottom",
    scrub: true,
  },
});`,
  },
  {
    id: "background-constellation",
    title: "Ticker Constellation Web",
    category: "Advanced",
    difficulty: "Hard",
    description: "Particles drift in a canvas and link with webs when close, driven with optimal rendering performance using GSAP's optimized ticker loop.",
    tags: ["ticker", "canvas", "particles"],
    code: `import gsap from "gsap";

const canvas = document.querySelector("#constellation");
const ctx = canvas.getContext("2d");
const particles = []; // { x, y, vx, vy, r }

// Populate initial nodes
for (let i = 0; i < 35; i++) {
  particles.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    vx: (Math.random() - 0.5) * 0.8,
    vy: (Math.random() - 0.5) * 0.8,
    r: Math.random() * 2 + 1,
  });
}

function update() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "rgba(16,185,129,0.7)";
  ctx.strokeStyle = "rgba(16,185,129,0.12)";
  
  particles.forEach((p, i) => {
    p.x += p.vx;
    p.y += p.vy;
    
    // Boundary bounce
    if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
    if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
    
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    
    // Connect close neighbors
    for (let j = i + 1; j < particles.length; j++) {
      const p2 = particles[j];
      const dx = p.x - p2.x;
      const dy = p.y - p2.y;
      const d = Math.sqrt(dx*dx + dy*dy);
      if (d < 45) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
    }
  });
}

// Bind canvas frame updates to the GSAP Ticker
gsap.ticker.add(update);

// Cleanup on destroy
// gsap.ticker.remove(update);`,
  },
  {
    id: "hover-spark-burst",
    title: "Spark Burst Button",
    category: "Hover",
    difficulty: "Medium",
    description: "Clicking the button spawns a burst of gravity-defying vector particles shooting outward from mouse coordinates, fading and scaling to zero.",
    tags: ["click", "particles", "physics"],
    code: `import gsap from "gsap";

const btn = document.querySelector(".spark-btn");

btn.addEventListener("click", (e) => {
  const r = btn.getBoundingClientRect();
  const px = e.clientX - r.left;
  const py = e.clientY - r.top;

  for (let i = 0; i < 12; i++) {
    const spark = document.createElement("div");
    spark.className = "spark-particle";
    btn.appendChild(spark);

    const angle = Math.random() * Math.PI * 2;
    const dist = 30 + Math.random() * 50;

    gsap.set(spark, {
      x: px,
      y: py,
      scale: Math.random() * 0.7 + 0.3,
      backgroundColor: \`hsl(\${Math.random() * 360}, 85%, 65%)\`,
    });

    gsap.to(spark, {
      x: px + Math.cos(angle) * dist,
      y: py + Math.sin(angle) * dist + 20, // gravity drop
      opacity: 0,
      scale: 0,
      duration: 0.6 + Math.random() * 0.4,
      ease: "power2.out",
      onComplete: () => spark.remove(),
    });
  }
});`,
  },
  {
    id: "svg-morph-button",
    title: "Liquid Morph Button",
    category: "SVG",
    difficulty: "Medium",
    description: "A button whose SVG background path pulses organically and morphs smoothly into a capsule shape on hover, bouncing elastically.",
    tags: ["MorphSVGPlugin", "hover", "elastic"],
    code: `import gsap from "gsap";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
gsap.registerPlugin(MorphSVGPlugin);

const btn = document.querySelector(".morph-btn");
const path = btn.querySelector(".morph-path");

// Morph background shape to capsule on hover
btn.addEventListener("mouseenter", () => {
  gsap.to(path, {
    morphSVG: "#capsule-shape",
    duration: 0.8,
    ease: "elastic.out(1, 0.65)",
  });
});

btn.addEventListener("mouseleave", () => {
  gsap.to(path, {
    morphSVG: "#blob-shape",
    duration: 0.8,
    ease: "elastic.out(1, 0.65)",
  });
});`,
  },
  {
    id: "scroll-line-connect",
    title: "Scroll Connecting Path",
    category: "Scroll",
    difficulty: "Hard",
    description: "A vertical trace line draws itself downward to link content nodes as you scroll, highlighting each node sequentially.",
    tags: ["ScrollTrigger", "scrub", "timeline"],
    code: `import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

const tl = gsap.timeline({
  scrollTrigger: {
    trigger: ".timeline-section",
    start: "top 60%",
    end: "bottom 40%",
    scrub: true,
  },
});

// Draw connecting line downward
tl.to(".connect-line", { scaleY: 1, ease: "none" })
  // Highlight node bubbles sequentially
  .to(".connect-node-1", { backgroundColor: "var(--accent-emerald)", scale: 1.25, duration: 0.2 }, 0.2)
  .to(".connect-node-2", { backgroundColor: "var(--accent-emerald)", scale: 1.25, duration: 0.2 }, 0.5)
  .to(".connect-node-3", { backgroundColor: "var(--accent-emerald)", scale: 1.25, duration: 0.2 }, 0.8);`,
  },
  {
    id: "svg-water-displacement",
    title: "SVG Water Ripple",
    category: "SVG",
    difficulty: "Hard",
    description: "An SVG turbulence and displacement filter creates organic, refractive liquid water ripples across a card surface, reacting dynamically to cursor move splashes.",
    tags: ["feTurbulence", "feDisplacementMap", "svg-filter"],
    code: `import gsap from "gsap";

const card = document.querySelector(".water-card");
const turb = document.querySelector("#water-turbulence");
const map = document.querySelector("#water-map");

// Infinite slow background wave movement
const tl = gsap.timeline({ repeat: -1, yoyo: true });
tl.to(turb, {
  attr: { baseFrequency: "0.02 0.07" },
  duration: 6,
  ease: "sine.inOut",
}).to(turb, {
  attr: { baseFrequency: "0.07 0.02" },
  duration: 6,
  ease: "sine.inOut",
});

// Interactive ripple splash on mouse move
card.addEventListener("pointermove", () => {
  gsap.to(map, {
    attr: { scale: 35 },
    duration: 0.2,
    ease: "power2.out",
    onComplete: () => {
      gsap.to(map, {
        attr: { scale: 12 },
        duration: 0.8,
        ease: "power3.out",
      });
    },
  });
});`,
  },
  {
    id: "webgl-particle-globe",
    title: "Particle Globe",
    category: "WebGL",
    difficulty: "Hard",
    description: "A 3D particle sphere rotating in WebGL space. Hovering speeds up rotation and warps particles magnetically. Clicking releases a radial wave ripple.",
    tags: ["three.js", "particles", "hover", "click", "webgl"],
    code: `import gsap from "gsap";
import * as THREE from "three";

// Infinite slow base rotation
gsap.to(points.rotation, {
  y: "+=6.28",
  repeat: -1,
  duration: 40,
  ease: "none"
});

// Interactive hover acceleration & warp
const hoverTl = gsap.to(motionObj, {
  warpStrength: 0.45,
  rotationSpeed: 0.6,
  duration: 0.5,
  paused: true,
  ease: "power2.out",
});

// Click radial wave ripple
gsap.fromTo(motionObj,
  { rippleRadius: 0.0, rippleStrength: 0.8 },
  {
    rippleRadius: 4.5,
    rippleStrength: 0.0,
    duration: 1.2,
    ease: "power2.out",
  }
);`,
  },
  {
    id: "webgl-camera-path",
    title: "Spline Flight",
    category: "WebGL",
    difficulty: "Hard",
    description: "A camera flies along an S-shaped spline path in WebGL space. The flight progress maps directly to page scroll using ScrollTrigger.",
    tags: ["three.js", "scrolltrigger", "camera-path", "webgl"],
    code: `import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";

gsap.registerPlugin(ScrollTrigger);

const animObj = { progress: 0 };

ScrollTrigger.create({
  trigger: ".webgl-container",
  start: "top bottom",
  end: "bottom top",
  scrub: 1.5,
  animation: gsap.to(animObj, {
    progress: 1,
    ease: "none",
  }),
  onUpdate: (self) => {
    const p = self.progress;
    // Position camera along 3D CatmullRom spline curve
    const pos = curve.getPointAt(p);
    camera.position.copy(pos);

    // Look slightly ahead on the curve to simulate active steering
    const lookTarget = curve.getPointAt(Math.min(p + 0.08, 1));
    camera.lookAt(lookTarget);
  }
});`,
  },
  {
    id: "webgl-shader-displacement",
    title: "Liquid Mesh Plane",
    category: "WebGL",
    difficulty: "Medium",
    description: "A plane mesh deforms to create waves under the cursor, using GSAP to animate wave amplitude, speed, and proximity strength.",
    tags: ["three.js", "displacement", "hover", "mesh", "webgl"],
    code: `import gsap from "gsap";
import * as THREE from "three";

// Hover changes base wave amplitude and triggers mouse proximity distortion
const animObj = {
  amplitude: 0.08,
  frequency: 3.5,
  speed: 1.2,
  mouseStrength: 0.0,
};

const hoverTl = gsap.to(animObj, {
  amplitude: 0.22,
  frequency: 6.0,
  speed: 3.0,
  mouseStrength: 0.6,
  duration: 0.6,
  paused: true,
  ease: "power2.out",
});`,
  },
  {
    id: "webgl-geometry-explode",
    title: "Geometry Explode",
    category: "WebGL",
    difficulty: "Hard",
    description: "Scroll trigger deforms a 3D wireframe mesh, pushing its vertices outward along normal coordinates.",
    tags: ["three.js", "scrolltrigger", "vertices", "explode", "webgl"],
    code: `import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";

gsap.registerPlugin(ScrollTrigger);

const animObj = { explode: 0.0 };

ScrollTrigger.create({
  trigger: ".webgl-container",
  start: "top bottom",
  end: "bottom top",
  scrub: 1.2,
  animation: gsap.fromTo(animObj,
    { explode: 0.0 },
    { explode: 1.5, ease: "none" }
  ),
  onUpdate: (self) => {
    const explodeStrength = animObj.explode;
    const posArray = geometry.attributes.position.array;
    
    for (let i = 0; i < count; i++) {
      const nx = normals[i * 3];
      const ny = normals[i * 3 + 1];
      const nz = normals[i * 3 + 2];

      posArray[i * 3] = originalPositions[i * 3] + nx * explodeStrength;
      posArray[i * 3 + 1] = originalPositions[i * 3 + 1] + ny * explodeStrength;
      posArray[i * 3 + 2] = originalPositions[i * 3 + 2] + nz * explodeStrength;
    }
    geometry.attributes.position.needsUpdate = true;
  }
});`,
  },
  {
    id: "webgl-liquid-sphere",
    title: "Liquid Sphere",
    category: "WebGL",
    difficulty: "Medium",
    description: "A sphere mesh mutates into a spiked fluid blob on hover, and performs an elastic spring jiggle when clicked.",
    tags: ["three.js", "elastic", "hover", "click", "morph", "webgl"],
    code: `import gsap from "gsap";
import * as THREE from "three";

// Morph standard sphere to liquid spikes on hover, and elastic jiggle on click
const animObj = {
  amplitude: 0.0,
  frequency: 2.0,
  speed: 1.0,
};

const hoverTl = gsap.to(animObj, {
  amplitude: 0.22,
  frequency: 5.0,
  speed: 2.5,
  duration: 0.5,
  paused: true,
  ease: "power2.out",
});

// Click elastic bounce deforming shape coordinates
const clickHandler = () => {
  gsap.fromTo(animObj,
    { amplitude: 0.45, frequency: 9.0 },
    {
      amplitude: 0.22,
      frequency: 5.0,
      duration: 1.0,
      ease: "elastic.out(1, 0.3)",
    }
  );
};`,
  },
];




