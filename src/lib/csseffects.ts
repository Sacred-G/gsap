// CSS Effect Library — catalog of effects.
// Each effect defines its own namespaced CSS (prefixed with `fx-`) plus an HTML
// snippet that uses those classes. The page injects all CSS strings into a
// single <style> tag so demos render natively, and each card renders its HTML
// via dangerouslySetInnerHTML.

export type EffectCategory =
  | "Buttons"
  | "Loaders"
  | "Cards"
  | "Text"
  | "Backgrounds"
  | "Hover"
  | "Borders"
  | "Forms"
  | "Misc";

export interface CssEffect {
  id: string;
  title: string;
  category: EffectCategory;
  description: string;
  tags: string[];
  html: string;
  css: string;
  /** Optional wrapper class for the demo stage (e.g. dark/aurora backgrounds) */
  stageClassName?: string;
}

export const CATEGORIES: EffectCategory[] = [
  "Buttons",
  "Loaders",
  "Cards",
  "Text",
  "Backgrounds",
  "Hover",
  "Borders",
  "Forms",
  "Misc",
];

export const CATEGORY_META: Record<
  EffectCategory,
  { icon: string; blurb: string; accent: string }
> = {
  Buttons: { icon: "▣", blurb: "Microinteractions for CTAs", accent: "from-violet-500 to-fuchsia-500" },
  Loaders: { icon: "◉", blurb: "Spinners & progress cues", accent: "from-emerald-500 to-teal-500" },
  Cards: { icon: "▦", blurb: "Surface & depth treatments", accent: "from-fuchsia-500 to-rose-500" },
  Text: { icon: "Aa", blurb: "Type that moves & glows", accent: "from-amber-500 to-orange-500" },
  Backgrounds: { icon: "▧", blurb: "Ambient animated surfaces", accent: "from-rose-500 to-pink-500" },
  Hover: { icon: "✦", blurb: "Cursor-driven feedback", accent: "from-teal-500 to-cyan-500" },
  Borders: { icon: "▯", blurb: "Edges that animate", accent: "from-purple-500 to-violet-500" },
  Forms: { icon: "☑", blurb: "Inputs & toggles", accent: "from-pink-500 to-rose-500" },
  Misc: { icon: "✺", blurb: "Utility animations", accent: "from-orange-500 to-amber-500" },
};

export const EFFECTS: CssEffect[] = [
  // ───────────────────────── BUTTONS ─────────────────────────
  {
    id: "btn-gradient-slide",
    title: "Gradient Slide",
    category: "Buttons",
    description: "A gradient that slides from left to right on hover, with a soft lift.",
    tags: ["hover", "gradient", "cta"],
    html: `<button class="fx-btn-gradient-slide">Explore →</button>`,
    css: `.fx-btn-gradient-slide {
  position: relative;
  border: none;
  cursor: pointer;
  padding: 14px 36px;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.3px;
  color: #fff;
  border-radius: 12px;
  background: linear-gradient(120deg, #8b5cf6, #ec4899, #8b5cf6);
  background-size: 200% 100%;
  background-position: 0% 50%;
  box-shadow: 0 10px 25px -10px rgba(139, 92, 246, 0.6);
  transition: background-position 0.6s ease, transform 0.25s ease, box-shadow 0.25s ease;
}
.fx-btn-gradient-slide:hover {
  background-position: 100% 50%;
  transform: translateY(-2px);
  box-shadow: 0 18px 35px -12px rgba(236, 72, 153, 0.7);
}
.fx-btn-gradient-slide:active { transform: translateY(0); }`,
  },
  {
    id: "btn-neon-glow",
    title: "Neon Glow Pulse",
    category: "Buttons",
    description: "A neon outlined button with a continuously pulsing aura.",
    tags: ["neon", "pulse", "outline"],
    html: `<button class="fx-btn-neon-glow">Launch</button>`,
    css: `.fx-btn-neon-glow {
  position: relative;
  padding: 14px 34px;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: #22d3ee;
  background: transparent;
  border: 2px solid #22d3ee;
  border-radius: 8px;
  cursor: pointer;
  text-shadow: 0 0 8px rgba(34, 211, 238, 0.8);
  box-shadow:
    0 0 5px rgba(34, 211, 238, 0.6),
    inset 0 0 5px rgba(34, 211, 238, 0.3);
  animation: fx-neon-pulse 1.8s ease-in-out infinite;
}
.fx-btn-neon-glow:hover {
  color: #0a0a0a;
  background: #22d3ee;
  text-shadow: none;
}
@keyframes fx-neon-pulse {
  0%, 100% { box-shadow: 0 0 5px rgba(34,211,238,0.6), 0 0 12px rgba(34,211,238,0.4), inset 0 0 5px rgba(34,211,238,0.3); }
  50%      { box-shadow: 0 0 12px rgba(34,211,238,0.9), 0 0 28px rgba(34,211,238,0.6), inset 0 0 10px rgba(34,211,238,0.5); }
}`,
  },
  {
    id: "btn-3d-press",
    title: "3D Press",
    category: "Buttons",
    description: "Chunky 3D button that physically depresses on click.",
    tags: ["3d", "press", "skeuomorphic"],
    html: `<button class="fx-btn-3d-press">Save</button>`,
    css: `.fx-btn-3d-press {
  position: relative;
  border: none;
  cursor: pointer;
  padding: 14px 32px;
  font-size: 15px;
  font-weight: 700;
  color: #fff;
  background: #10b981;
  border-radius: 10px;
  box-shadow: 0 6px 0 #047857, 0 8px 14px rgba(0,0,0,0.25);
  transition: transform 0.08s ease, box-shadow 0.08s ease;
}
.fx-btn-3d-press:hover { background: #34d399; }
.fx-btn-3d-press:active {
  transform: translateY(6px);
  box-shadow: 0 0 0 #047857, 0 2px 6px rgba(0,0,0,0.25);
}`,
  },
  {
    id: "btn-liquid-fill",
    title: "Liquid Fill",
    category: "Buttons",
    description: "Color floods up from the bottom on hover like rising liquid.",
    tags: ["hover", "fill", "wave"],
    html: `<button class="fx-btn-liquid-fill"><span>Subscribe</span></button>`,
    css: `.fx-btn-liquid-fill {
  position: relative;
  overflow: hidden;
  padding: 14px 34px;
  font-size: 15px;
  font-weight: 600;
  color: #f43f5e;
  background: transparent;
  border: 2px solid #f43f5e;
  border-radius: 999px;
  cursor: pointer;
  isolation: isolate;
  transition: color 0.35s ease;
}
.fx-btn-liquid-fill::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background: #f43f5e;
  border-radius: 999px;
  transform: translateY(101%);
  transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
}
.fx-btn-liquid-fill:hover { color: #fff; }
.fx-btn-liquid-fill:hover::before { transform: translateY(0); }`,
  },
  {
    id: "btn-border-trace",
    title: "Border Trace",
    category: "Buttons",
    description: "A glowing line traces the perimeter on hover.",
    tags: ["hover", "outline", "animated"],
    html: `<button class="fx-btn-border-trace"><span>Continue</span></button>`,
    css: `.fx-btn-border-trace {
  position: relative;
  padding: 14px 34px;
  font-size: 15px;
  font-weight: 600;
  color: #fbbf24;
  background: rgba(251, 191, 36, 0.06);
  border: none;
  border-radius: 10px;
  cursor: pointer;
  overflow: hidden;
}
.fx-btn-border-trace::before,
.fx-btn-border-trace::after {
  content: "";
  position: absolute;
  background: #fbbf24;
}
.fx-btn-border-trace::before {
  top: 0; left: 0;
  width: 100%; height: 2px;
  transform: translateX(-100%);
  transition: transform 0.35s ease;
}
.fx-btn-border-trace::after {
  bottom: 0; right: 0;
  width: 100%; height: 2px;
  transform: translateX(100%);
  transition: transform 0.35s ease 0.2s;
}
.fx-btn-border-trace:hover::before,
.fx-btn-border-trace:hover::after { transform: translateX(0); }
.fx-btn-border-trace:hover { box-shadow: 0 0 18px rgba(251, 191, 36, 0.35); }`,
  },
  {
    id: "btn-shine-sweep",
    title: "Shine Sweep",
    category: "Buttons",
    description: "A diagonal light beam sweeps across on hover.",
    tags: ["hover", "shine", "glossy"],
    html: `<button class="fx-btn-shine-sweep">Get Started</button>`,
    css: `.fx-btn-shine-sweep {
  position: relative;
  overflow: hidden;
  padding: 14px 36px;
  font-size: 15px;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(135deg, #6366f1, #a855f7);
  border: none;
  border-radius: 10px;
  cursor: pointer;
  box-shadow: 0 8px 20px -8px rgba(168, 85, 247, 0.6);
}
.fx-btn-shine-sweep::before {
  content: "";
  position: absolute;
  top: 0; left: -120%;
  width: 60%; height: 100%;
  background: linear-gradient(120deg, transparent, rgba(255,255,255,0.55), transparent);
  transform: skewX(-25deg);
}
.fx-btn-shine-sweep:hover::before {
  animation: fx-shine 0.9s ease;
}
@keyframes fx-shine {
  100% { left: 120%; }
}`,
  },
  {
    id: "btn-skew-slide",
    title: "Skew Slide",
    category: "Buttons",
    description: "Bold skew with a translation that nudges on hover.",
    tags: ["hover", "skew"],
    html: `<button class="fx-btn-skew-slide">Read more</button>`,
    css: `.fx-btn-skew-slide {
  padding: 14px 34px;
  font-size: 15px;
  font-weight: 600;
  color: #fff;
  background: #111827;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transform: skew(-12deg);
  transition: background 0.25s ease, transform 0.25s ease;
}
.fx-btn-skew-slide:hover {
  background: #f97316;
  transform: skew(-12deg) translateX(4px);
}`,
  },

  // ───────────────────────── LOADERS ─────────────────────────
  {
    id: "loader-spinner",
    title: "Dual Ring Spinner",
    category: "Loaders",
    description: "Two counter-rotating rings for a refined loading cue.",
    tags: ["spinner", "rotate"],
    html: `<div class="fx-loader-spinner"><span></span></div>`,
    css: `.fx-loader-spinner {
  position: relative;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  border: 3px solid transparent;
  border-top-color: #8b5cf6;
  border-right-color: #8b5cf6;
  animation: fx-spin 1s linear infinite;
}
.fx-loader-spinner span {
  position: absolute;
  inset: 6px;
  border-radius: 50%;
  border: 3px solid transparent;
  border-bottom-color: #ec4899;
  border-left-color: #ec4899;
  animation: fx-spin 0.7s linear reverse infinite;
}
@keyframes fx-spin { to { transform: rotate(360deg); } }`,
  },
  {
    id: "loader-dots",
    title: "Bouncing Dots",
    category: "Loaders",
    description: "Three dots bob in sequence — a classic chat indicator.",
    tags: ["dots", "bounce"],
    html: `<div class="fx-loader-dots"><span></span><span></span><span></span></div>`,
    css: `.fx-loader-dots { display: inline-flex; gap: 8px; }
.fx-loader-dots span {
  width: 14px; height: 14px;
  border-radius: 50%;
  background: #10b981;
  animation: fx-dots 1.2s ease-in-out infinite;
}
.fx-loader-dots span:nth-child(2) { animation-delay: 0.2s; background: #14b8a6; }
.fx-loader-dots span:nth-child(3) { animation-delay: 0.4s; background: #06b6d4; }
@keyframes fx-dots {
  0%, 60%, 100% { transform: translateY(0); opacity: 0.6; }
  30%           { transform: translateY(-12px); opacity: 1; }
}`,
  },
  {
    id: "loader-pulse-ring",
    title: "Pulse Ring",
    category: "Loaders",
    description: "Expanding concentric rings, perfect for status indicators.",
    tags: ["pulse", "ring"],
    html: `<div class="fx-loader-pulse-ring"></div>`,
    css: `.fx-loader-pulse-ring {
  position: relative;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #f43f5e;
}
.fx-loader-pulse-ring::before,
.fx-loader-pulse-ring::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 2px solid #f43f5e;
  animation: fx-pulse-ring 1.6s ease-out infinite;
}
.fx-loader-pulse-ring::after { animation-delay: 0.8s; }
@keyframes fx-pulse-ring {
  0%   { transform: scale(1);   opacity: 0.8; }
  100% { transform: scale(3);   opacity: 0; }
}`,
  },
  {
    id: "loader-bars",
    title: "Equalizer Bars",
    category: "Loaders",
    description: "Audio-equalizer style bars for media contexts.",
    tags: ["bars", "audio"],
    html: `<div class="fx-loader-bars"><span></span><span></span><span></span><span></span><span></span></div>`,
    css: `.fx-loader-bars { display: inline-flex; gap: 5px; align-items: flex-end; height: 44px; }
.fx-loader-bars span {
  width: 7px;
  height: 100%;
  background: linear-gradient(180deg, #f59e0b, #ef4444);
  border-radius: 4px;
  animation: fx-bars 1s ease-in-out infinite;
}
.fx-loader-bars span:nth-child(2) { animation-delay: 0.15s; }
.fx-loader-bars span:nth-child(3) { animation-delay: 0.3s; }
.fx-loader-bars span:nth-child(4) { animation-delay: 0.45s; }
.fx-loader-bars span:nth-child(5) { animation-delay: 0.6s; }
@keyframes fx-bars {
  0%, 100% { transform: scaleY(0.3); }
  50%      { transform: scaleY(1); }
}`,
  },
  {
    id: "loader-orbit",
    title: "Orbit",
    category: "Loaders",
    description: "Satellites orbit a central star — great for syncing states.",
    tags: ["orbit", "space"],
    html: `<div class="fx-loader-orbit"><span></span><span></span><span></span></div>`,
    css: `.fx-loader-orbit {
  position: relative;
  width: 64px;
  height: 64px;
}
.fx-loader-orbit::before {
  content: "";
  position: absolute;
  inset: 24px;
  border-radius: 50%;
  background: #fde047;
  box-shadow: 0 0 14px rgba(253, 224, 71, 0.8);
}
.fx-loader-orbit span {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 2px dashed rgba(168, 85, 247, 0.4);
  animation: fx-orbit 2.4s linear infinite;
}
.fx-loader-orbit span::after {
  content: "";
  position: absolute;
  top: -6px;
  left: 50%;
  width: 12px; height: 12px;
  margin-left: -6px;
  border-radius: 50%;
  background: #a855f7;
}
.fx-loader-orbit span:nth-child(2) {
  inset: 12px;
  animation-duration: 1.6s;
  animation-direction: reverse;
  border-color: rgba(34, 211, 238, 0.4);
}
.fx-loader-orbit span:nth-child(2)::after { background: #22d3ee; }
@keyframes fx-orbit { to { transform: rotate(360deg); } }`,
  },
  {
    id: "loader-cube",
    title: "Folding Cube",
    category: "Loaders",
    description: "A cube that folds in on itself in 3D.",
    tags: ["3d", "cube", "fold"],
    html: `<div class="fx-loader-cube"><span></span><span></span><span></span><span></span></div>`,
    css: `.fx-loader-cube {
  width: 44px; height: 44px;
  transform: rotateZ(45deg);
  position: relative;
}
.fx-loader-cube span {
  display: block;
  position: absolute;
  width: 20px; height: 20px;
  background: #22d3ee;
  animation: fx-cube-fold 2.4s infinite linear;
}
.fx-loader-cube span:nth-child(1) { top: 0; left: 0; }
.fx-loader-cube span:nth-child(2) { top: 0; right: 0; animation-delay: 0.6s; background: #8b5cf6; }
.fx-loader-cube span:nth-child(3) { bottom: 0; left: 0; animation-delay: 1.2s; background: #ec4899; }
.fx-loader-cube span:nth-child(4) { bottom: 0; right: 0; animation-delay: 1.8s; background: #f59e0b; }
@keyframes fx-cube-fold {
  0%, 10%    { transform: perspective(120px) rotateX(-180deg); opacity: 0; }
  25%, 75%   { transform: perspective(120px) rotateX(0deg);    opacity: 1; }
  90%, 100%  { transform: perspective(120px) rotateY(180deg);  opacity: 0; }
}`,
  },

  // ───────────────────────── CARDS ─────────────────────────
  {
    id: "card-glass",
    title: "Glassmorphism",
    category: "Cards",
    description: "Frosted glass over a colorful backdrop with subtle border highlight.",
    tags: ["glass", "blur", "frosted"],
    stageClassName: "fx-stage-aurora",
    html: `<div class="fx-card-glass">
      <div class="fx-card-glass-badge">PRO</div>
      <h3>Aurora Plan</h3>
      <p>Frosted panel floating above an animated mesh gradient.</p>
      <button class="fx-card-glass-btn">Upgrade</button>
    </div>`,
    css: `.fx-stage-aurora {
  background:
    radial-gradient(circle at 20% 20%, rgba(139,92,246,0.7), transparent 45%),
    radial-gradient(circle at 80% 30%, rgba(236,72,153,0.7), transparent 45%),
    radial-gradient(circle at 50% 80%, rgba(34,211,238,0.6), transparent 50%),
    #0b1020;
}
.fx-card-glass {
  position: relative;
  width: 260px;
  padding: 24px;
  border-radius: 18px;
  color: #fff;
  background: rgba(255,255,255,0.08);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid rgba(255,255,255,0.18);
  box-shadow: 0 12px 40px rgba(0,0,0,0.35);
}
.fx-card-glass h3 { font-size: 20px; font-weight: 700; margin: 8px 0 6px; }
.fx-card-glass p { font-size: 13px; opacity: 0.85; margin: 0 0 16px; line-height: 1.5; }
.fx-card-glass-badge {
  display: inline-block;
  font-size: 10px; font-weight: 700; letter-spacing: 1px;
  padding: 4px 10px;
  color: #1a103a;
  background: linear-gradient(135deg, #fde047, #f59e0b);
  border-radius: 999px;
}
.fx-card-glass-btn {
  border: none;
  cursor: pointer;
  padding: 10px 18px;
  font-weight: 600;
  color: #1a103a;
  background: rgba(255,255,255,0.9);
  border-radius: 10px;
  transition: transform 0.2s ease, background 0.2s ease;
}
.fx-card-glass-btn:hover { transform: translateY(-2px); background: #fff; }`,
  },
  {
    id: "card-spotlight",
    title: "Spotlight Cursor",
    category: "Cards",
    description: "A radial spotlight follows the cursor across the card surface.",
    tags: ["hover", "cursor", "spotlight"],
    html: `<div class="fx-card-spotlight" onmousemove="this.style.setProperty('--mx', event.offsetX+'px'); this.style.setProperty('--my', event.offsetY+'px')">
      <h3>Hover me</h3>
      <p>Move your cursor — the glow follows.</p>
      <span class="fx-card-spotlight-cta">→</span>
    </div>`,
    css: `.fx-card-spotlight {
  position: relative;
  width: 260px;
  padding: 26px;
  border-radius: 16px;
  color: #e5e7eb;
  background: #0f172a;
  border: 1px solid rgba(255,255,255,0.08);
  overflow: hidden;
  cursor: pointer;
  transition: border-color 0.3s ease, transform 0.3s ease;
  --mx: 50%; --my: 50%;
}
.fx-card-spotlight::before {
  content: "";
  position: absolute;
  inset: 0;
  background: radial-gradient(180px circle at var(--mx) var(--my), rgba(168,85,247,0.25), transparent 60%);
  opacity: 0;
  transition: opacity 0.3s ease;
  pointer-events: none;
}
.fx-card-spotlight:hover { border-color: rgba(168,85,247,0.5); transform: translateY(-3px); }
.fx-card-spotlight:hover::before { opacity: 1; }
.fx-card-spotlight h3 { font-size: 18px; font-weight: 700; margin: 0 0 8px; color: #fff; position: relative; }
.fx-card-spotlight p { font-size: 13px; opacity: 0.7; margin: 0; position: relative; }
.fx-card-spotlight-cta {
  position: absolute;
  right: 22px; bottom: 22px;
  font-size: 20px;
  color: #a855f7;
  transition: transform 0.3s ease;
}
.fx-card-spotlight:hover .fx-card-spotlight-cta { transform: translateX(4px); }`,
  },
  {
    id: "card-flip",
    title: "Flip Card",
    category: "Cards",
    description: "3D flip revealing the back face on hover.",
    tags: ["3d", "flip", "hover"],
    html: `<div class="fx-card-flip">
      <div class="fx-card-flip-face fx-card-flip-front">
        <span class="fx-card-flip-icon">★</span>
        <p>Hover to flip</p>
      </div>
      <div class="fx-card-flip-face fx-card-flip-back">
        <p>Surprise! 🎉</p>
      </div>
    </div>`,
    css: `.fx-card-flip {
  width: 220px; height: 140px;
  perspective: 1000px;
  cursor: pointer;
}
.fx-card-flip-face {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border-radius: 14px;
  backface-visibility: hidden;
  transition: transform 0.7s cubic-bezier(0.4, 0.2, 0.2, 1);
}
.fx-card-flip-front {
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  color: #fff;
}
.fx-card-flip-back {
  background: linear-gradient(135deg, #10b981, #06b6d4);
  color: #fff;
  transform: rotateY(180deg);
}
.fx-card-flip:hover .fx-card-flip-front { transform: rotateY(-180deg); }
.fx-card-flip:hover .fx-card-flip-back  { transform: rotateY(0); }
.fx-card-flip-icon { font-size: 32px; }
.fx-card-flip-face p { margin: 0; font-weight: 600; font-size: 14px; }`,
  },
  {
    id: "card-neon-border",
    title: "Conic Neon Border",
    category: "Cards",
    description: "A gradient conic border that rotates around the card.",
    tags: ["border", "neon", "animated"],
    html: `<div class="fx-card-neon-border">
      <div class="fx-card-neon-inner">
        <h3>Live</h3>
        <p>Conic gradient halo rotating 360°.</p>
      </div>
    </div>`,
    css: `.fx-card-neon-border {
  position: relative;
  width: 240px;
  padding: 2px;
  border-radius: 16px;
  background: conic-gradient(from 0deg, #8b5cf6, #ec4899, #f59e0b, #22d3ee, #8b5cf6);
}
.fx-card-neon-border::before {
  content: "";
  position: absolute;
  inset: -100%;
  background: conic-gradient(from 0deg, transparent, #8b5cf6, #ec4899, #f59e0b, #22d3ee, transparent);
  animation: fx-neon-spin 4s linear infinite;
  z-index: -1;
}
.fx-card-neon-inner {
  position: relative;
  padding: 24px;
  border-radius: 14px;
  background: #0b1020;
  color: #fff;
  text-align: left;
}
.fx-card-neon-inner h3 { margin: 0 0 6px; font-size: 18px; font-weight: 700; }
.fx-card-neon-inner p { margin: 0; font-size: 13px; opacity: 0.7; }
@keyframes fx-neon-spin { to { transform: rotate(360deg); } }`,
  },

  // ───────────────────────── TEXT ─────────────────────────
  {
    id: "text-gradient",
    title: "Animated Gradient",
    category: "Text",
    description: "Text filled with a flowing multi-color gradient.",
    tags: ["gradient", "color"],
    stageClassName: "fx-stage-dark",
    html: `<h2 class="fx-text-gradient">Make it vivid</h2>`,
    css: `.fx-stage-dark { background: #0b1020; }
.fx-text-gradient {
  margin: 0;
  font-size: 40px;
  font-weight: 800;
  letter-spacing: -0.5px;
  background: linear-gradient(90deg, #8b5cf6, #ec4899, #f59e0b, #22d3ee, #8b5cf6);
  background-size: 300% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: fx-grad-flow 6s linear infinite;
}
@keyframes fx-grad-flow {
  to { background-position: 300% 50%; }
}`,
  },
  {
    id: "text-glitch",
    title: "Glitch",
    category: "Text",
    description: "Cyberpunk RGB-split glitch with continuous jitter.",
    tags: ["glitch", "rgb", "cyberpunk"],
    stageClassName: "fx-stage-dark",
    html: `<h2 class="fx-text-glitch" data-text="SYSTEM">SYSTEM</h2>`,
    css: `.fx-text-glitch {
  position: relative;
  margin: 0;
  font-size: 44px;
  font-weight: 800;
  color: #fff;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  letter-spacing: 4px;
}
.fx-text-glitch::before,
.fx-text-glitch::after {
  content: attr(data-text);
  position: absolute;
  inset: 0;
  background: #0b1020;
  overflow: hidden;
}
.fx-text-glitch::before {
  color: #22d3ee;
  animation: fx-glitch-1 2s infinite linear alternate-reverse;
  clip-path: polygon(0 0, 100% 0, 100% 33%, 0 33%);
}
.fx-text-glitch::after {
  color: #ec4899;
  animation: fx-glitch-2 1.4s infinite linear alternate-reverse;
  clip-path: polygon(0 67%, 100% 67%, 100% 100%, 0 100%);
}
@keyframes fx-glitch-1 {
  0%   { transform: translate(0); }
  20%  { transform: translate(-3px, 1px); }
  40%  { transform: translate(3px, -1px); }
  60%  { transform: translate(-2px, -1px); }
  80%  { transform: translate(2px, 1px); }
  100% { transform: translate(0); }
}
@keyframes fx-glitch-2 {
  0%, 100% { transform: translate(0); }
  50%      { transform: translate(4px, -2px); }
}`,
  },
  {
    id: "text-neon",
    title: "Neon Flicker",
    category: "Text",
    description: "Glowing neon sign with an organic flicker.",
    tags: ["neon", "glow", "flicker"],
    stageClassName: "fx-stage-dark",
    html: `<h2 class="fx-text-neon">OPEN</h2>`,
    css: `.fx-text-neon {
  margin: 0;
  font-size: 56px;
  font-weight: 800;
  color: #fff;
  text-transform: uppercase;
  letter-spacing: 6px;
  text-shadow:
    0 0 6px #fff,
    0 0 14px #fff,
    0 0 28px #ec4899,
    0 0 60px #ec4899,
    0 0 90px #ec4899;
  animation: fx-flicker 3.2s infinite alternate;
}
@keyframes fx-flicker {
  0%, 19%, 21%, 23%, 25%, 54%, 56%, 100% {
    text-shadow:
      0 0 6px #fff, 0 0 14px #fff,
      0 0 28px #ec4899, 0 0 60px #ec4899, 0 0 90px #ec4899;
    opacity: 1;
  }
  20%, 24%, 55% {
    text-shadow: none;
    opacity: 0.5;
  }
}`,
  },
  {
    id: "text-shimmer",
    title: "Shimmer",
    category: "Text",
    description: "A traveling highlight sweeps across the text — great for loading.",
    tags: ["shimmer", "loading"],
    stageClassName: "fx-stage-dark",
    html: `<h2 class="fx-text-shimmer">Loading experience</h2>`,
    css: `.fx-text-shimmer {
  margin: 0;
  font-size: 36px;
  font-weight: 800;
  letter-spacing: -0.5px;
  background: linear-gradient(90deg, #475569 0%, #475569 40%, #fff 50%, #475569 60%, #475569 100%);
  background-size: 200% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: fx-shimmer-text 2.2s linear infinite;
}
@keyframes fx-shimmer-text {
  to { background-position: -200% 50%; }
}`,
  },
  {
    id: "text-3d",
    title: "Layered 3D",
    category: "Text",
    description: "Stacked shadow layers create depth without transforms.",
    tags: ["3d", "depth"],
    html: `<h2 class="fx-text-3d">DEPTH</h2>`,
    css: `.fx-text-3d {
  margin: 0;
  font-size: 56px;
  font-weight: 900;
  letter-spacing: 2px;
  color: #fff;
  text-shadow:
    1px 1px 0 #cbd5e1,
    2px 2px 0 #cbd5e1,
    3px 3px 0 #cbd5e1,
    4px 4px 0 #94a3b8,
    5px 5px 0 #94a3b8,
    6px 6px 0 #64748b,
    7px 7px 0 #64748b,
    8px 8px 0 #475569,
    9px 9px 0 #334155,
    10px 10px 18px rgba(0,0,0,0.35);
}`,
  },

  // ───────────────────────── BACKGROUNDS ─────────────────────────
  {
    id: "bg-mesh",
    title: "Animated Mesh",
    category: "Backgrounds",
    description: "Soft drifting color blobs forming a mesh gradient.",
    tags: ["gradient", "mesh"],
    html: `<div class="fx-bg-mesh"></div>`,
    css: `.fx-bg-mesh {
  width: 100%; height: 100%;
  background:
    radial-gradient(at 20% 20%, #8b5cf6 0px, transparent 50%),
    radial-gradient(at 80% 10%, #ec4899 0px, transparent 50%),
    radial-gradient(at 60% 80%, #22d3ee 0px, transparent 50%),
    radial-gradient(at 10% 90%, #f59e0b 0px, transparent 50%),
    #0b1020;
  background-size: 200% 200%;
  animation: fx-mesh-shift 12s ease-in-out infinite;
}
@keyframes fx-mesh-shift {
  0%, 100% { background-position: 0% 0%, 100% 0%, 50% 100%, 0% 100%; }
  50%      { background-position: 30% 50%, 70% 30%, 30% 70%, 70% 70%; }
}`,
  },
  {
    id: "bg-grid",
    title: "Pulse Grid",
    category: "Backgrounds",
    description: "A perspective grid that pans forever.",
    tags: ["grid", "retro"],
    html: `<div class="fx-bg-grid"></div>`,
    css: `.fx-bg-grid {
  width: 100%; height: 100%;
  background:
    linear-gradient(rgba(34,211,238,0.18) 1px, transparent 1px) 0 0 / 40px 40px,
    linear-gradient(90deg, rgba(34,211,238,0.18) 1px, transparent 1px) 0 0 / 40px 40px,
    radial-gradient(ellipse at center, #0b1020 0%, #000 100%);
  animation: fx-grid-pan 8s linear infinite;
}
@keyframes fx-grid-pan {
  to { background-position: 40px 40px, 40px 40px, 0 0; }
}`,
  },
  {
    id: "bg-aurora",
    title: "Aurora Waves",
    category: "Backgrounds",
    description: "Smoothly morphing aurora ribbon across the sky.",
    tags: ["aurora", "ribbon"],
    html: `<div class="fx-bg-aurora"></div>`,
    css: `.fx-bg-aurora {
  width: 100%; height: 100%;
  background: #050816;
  position: relative;
  overflow: hidden;
}
.fx-bg-aurora::before,
.fx-bg-aurora::after {
  content: "";
  position: absolute;
  inset: -50%;
  background: conic-gradient(from 0deg, transparent, #10b981, transparent 30%, #22d3ee, transparent 60%, #a855f7, transparent);
  filter: blur(60px);
  opacity: 0.5;
  animation: fx-aurora-spin 14s linear infinite;
}
.fx-bg-aurora::after {
  animation-duration: 22s;
  animation-direction: reverse;
  opacity: 0.35;
}
@keyframes fx-aurora-spin { to { transform: rotate(360deg); } }`,
  },
  {
    id: "bg-orbs",
    title: "Floating Orbs",
    category: "Backgrounds",
    description: "Soft blurred orbs floating upward — great for hero sections.",
    tags: ["orbs", "floating"],
    html: `<div class="fx-bg-orbs">
      <span></span><span></span><span></span><span></span>
    </div>`,
    css: `.fx-bg-orbs {
  width: 100%; height: 100%;
  background: #0b1020;
  position: relative;
  overflow: hidden;
}
.fx-bg-orbs span {
  position: absolute;
  bottom: -80px;
  width: 120px; height: 120px;
  border-radius: 50%;
  filter: blur(8px);
  opacity: 0.7;
  animation: fx-orb-rise 10s ease-in infinite;
}
.fx-bg-orbs span:nth-child(1) { left: 10%; background: #8b5cf6; animation-delay: 0s; }
.fx-bg-orbs span:nth-child(2) { left: 35%; background: #ec4899; animation-delay: 2.5s; width: 80px; height: 80px; }
.fx-bg-orbs span:nth-child(3) { left: 60%; background: #22d3ee; animation-delay: 5s; }
.fx-bg-orbs span:nth-child(4) { left: 85%; background: #f59e0b; animation-delay: 7s; width: 60px; height: 60px; }
@keyframes fx-orb-rise {
  0%   { transform: translateY(0) scale(1); opacity: 0; }
  10%  { opacity: 0.7; }
  90%  { opacity: 0.5; }
  100% { transform: translateY(-400px) scale(0.5); opacity: 0; }
}`,
  },

  // ───────────────────────── HOVER ─────────────────────────
  {
    id: "hover-underline",
    title: "Sliding Underline",
    category: "Hover",
    description: "Underline that slides in from the left on hover.",
    tags: ["link", "underline"],
    html: `<a class="fx-hover-underline">Documentation</a>`,
    css: `.fx-hover-underline {
  position: relative;
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
  text-decoration: none;
  cursor: pointer;
  padding-bottom: 4px;
}
.fx-hover-underline::after {
  content: "";
  position: absolute;
  left: 0; bottom: 0;
  width: 100%; height: 2px;
  background: linear-gradient(90deg, #8b5cf6, #ec4899);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.35s ease;
}
.fx-hover-underline:hover { color: #8b5cf6; }
.fx-hover-underline:hover::after { transform: scaleX(1); }`,
  },
  {
    id: "hover-zoom-reveal",
    title: "Zoom Reveal",
    category: "Hover",
    description: "Image zooms while an overlay caption slides up.",
    tags: ["image", "zoom", "caption"],
    html: `<figure class="fx-hover-zoom">
      <img src="https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&q=60" alt="Chip" />
      <figcaption>
        <strong>Silicon</strong>
        <span>The future, miniaturized</span>
      </figcaption>
    </figure>`,
    css: `.fx-hover-zoom {
  position: relative;
  width: 280px; height: 180px;
  border-radius: 14px;
  overflow: hidden;
  margin: 0;
  cursor: pointer;
  box-shadow: 0 14px 30px -10px rgba(0,0,0,0.4);
}
.fx-hover-zoom img {
  width: 100%; height: 100%;
  object-fit: cover;
  transition: transform 0.7s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.fx-hover-zoom:hover img { transform: scale(1.12); }
.fx-hover-zoom figcaption {
  position: absolute;
  left: 0; right: 0; bottom: 0;
  padding: 16px;
  color: #fff;
  background: linear-gradient(transparent, rgba(0,0,0,0.8));
  transform: translateY(100%);
  transition: transform 0.4s ease;
  display: flex; flex-direction: column;
}
.fx-hover-zoom figcaption strong { font-size: 16px; }
.fx-hover-zoom figcaption span { font-size: 12px; opacity: 0.85; }
.fx-hover-zoom:hover figcaption { transform: translateY(0); }`,
  },
  {
    id: "hover-icon-bounce",
    title: "Icon Bounce",
    category: "Hover",
    description: "Icon springs up with a satisfying overshoot.",
    tags: ["icon", "bounce", "spring"],
    html: `<button class="fx-hover-icon-bounce">
      <span class="fx-hover-icon-bounce-icon">🔔</span>
      <span>Notifications</span>
    </button>`,
    css: `.fx-hover-icon-bounce {
  display: inline-flex; align-items: center; gap: 10px;
  padding: 12px 22px;
  font-size: 15px; font-weight: 600;
  color: #1f2937;
  background: #f3f4f6;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  cursor: pointer;
  transition: background 0.2s ease, box-shadow 0.2s ease;
}
.fx-hover-icon-bounce:hover { background: #fff; box-shadow: 0 8px 20px -8px rgba(0,0,0,0.15); }
.fx-hover-icon-bounce-icon {
  display: inline-block;
  font-size: 18px;
  transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.fx-hover-icon-bounce:hover .fx-hover-icon-bounce-icon { transform: translateY(-4px) rotate(-8deg); }`,
  },

  // ───────────────────────── BORDERS ─────────────────────────
  {
    id: "border-gradient",
    title: "Gradient Border",
    category: "Borders",
    description: "Animated gradient border using border-image.",
    tags: ["gradient", "border-image"],
    html: `<div class="fx-border-gradient">Hover-tint frame</div>`,
    css: `.fx-border-gradient {
  padding: 28px 36px;
  font-size: 16px; font-weight: 600;
  color: #1f2937;
  border: 3px solid;
  border-image: linear-gradient(120deg, #8b5cf6, #ec4899, #f59e0b, #22d3ee) 1;
  border-radius: 8px;
  background: #fff;
  animation: fx-border-hue 6s linear infinite;
}
@keyframes fx-border-hue {
  to { filter: hue-rotate(360deg); }
}`,
  },
  {
    id: "border-corners",
    title: "Corner Brackets",
    category: "Borders",
    description: "Sci-fi style corner brackets that close in on hover.",
    tags: ["corners", "sci-fi"],
    html: `<div class="fx-border-corners"><span>Scan target</span></div>`,
    css: `.fx-border-corners {
  position: relative;
  width: 200px; height: 120px;
  display: flex; align-items: center; justify-content: center;
  color: #22d3ee;
  font-family: ui-monospace, monospace;
  font-weight: 700;
  letter-spacing: 2px;
  background: rgba(34,211,238,0.04);
}
.fx-border-corners::before,
.fx-border-corners::after {
  content: "";
  position: absolute;
  width: 24px; height: 24px;
  border: 2px solid #22d3ee;
  transition: all 0.4s ease;
}
.fx-border-corners::before {
  top: 0; left: 0;
  border-right: none; border-bottom: none;
}
.fx-border-corners::after {
  bottom: 0; right: 0;
  border-left: none; border-top: none;
}
.fx-border-corners:hover::before,
.fx-border-corners:hover::after {
  width: 100%; height: 100%;
  box-shadow: 0 0 16px rgba(34,211,238,0.5);
}`,
  },

  // ───────────────────────── FORMS ─────────────────────────
  {
    id: "form-toggle",
    title: "Glow Toggle",
    category: "Forms",
    description: "iOS-style switch with a smooth glow on activate.",
    tags: ["toggle", "switch", "ios"],
    html: `<label class="fx-form-toggle">
      <input type="checkbox" checked>
      <span class="fx-form-toggle-slider"></span>
    </label>`,
    css: `.fx-form-toggle {
  position: relative;
  display: inline-block;
  width: 56px; height: 30px;
  cursor: pointer;
}
.fx-form-toggle input { opacity: 0; width: 0; height: 0; }
.fx-form-toggle-slider {
  position: absolute;
  inset: 0;
  background: #cbd5e1;
  border-radius: 999px;
  transition: background 0.3s ease, box-shadow 0.3s ease;
}
.fx-form-toggle-slider::before {
  content: "";
  position: absolute;
  height: 22px; width: 22px;
  left: 4px; top: 4px;
  background: #fff;
  border-radius: 50%;
  box-shadow: 0 2px 6px rgba(0,0,0,0.2);
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.fx-form-toggle input:checked + .fx-form-toggle-slider {
  background: #10b981;
  box-shadow: 0 0 14px rgba(16,185,129,0.6);
}
.fx-form-toggle input:checked + .fx-form-toggle-slider::before {
  transform: translateX(26px);
}`,
  },
  {
    id: "form-heart",
    title: "Heart Like",
    category: "Forms",
    description: "Checkbox styled as a beating heart on like.",
    tags: ["heart", "like", "checkbox"],
    html: `<label class="fx-form-heart">
      <input type="checkbox">
      <svg viewBox="0 0 24 24"><path d="M12 21s-7-4.5-9.5-9C.8 8.6 2.5 5 6 5c2 0 3.4 1.2 4 2.3C10.6 6.2 12 5 14 5c3.5 0 5.2 3.6 3.5 7-2.5 4.5-9.5 9-9.5 9z"/></svg>
    </label>`,
    css: `.fx-form-heart { display: inline-block; cursor: pointer; }
.fx-form-heart input { display: none; }
.fx-form-heart svg {
  width: 48px; height: 48px;
  fill: none;
  stroke: #94a3b8;
  stroke-width: 2;
  transition: all 0.3s ease;
}
.fx-form-heart input:checked + svg {
  fill: #ef4444;
  stroke: #ef4444;
  animation: fx-heart-beat 0.6s ease;
  filter: drop-shadow(0 0 10px rgba(239,68,68,0.6));
}
@keyframes fx-heart-beat {
  0%, 100% { transform: scale(1); }
  25%      { transform: scale(1.3); }
  50%      { transform: scale(0.95); }
  75%      { transform: scale(1.15); }
}`,
  },
  {
    id: "form-input-glow",
    title: "Floating Label Input",
    category: "Forms",
    description: "Underline input with floating label and glowing focus line.",
    tags: ["input", "focus", "floating-label"],
    html: `<div class="fx-form-input">
      <input type="text" placeholder=" " id="fx-name">
      <label for="fx-name">Your name</label>
      <span></span>
    </div>`,
    css: `.fx-form-input {
  position: relative;
  width: 240px;
}
.fx-form-input input {
  width: 100%;
  padding: 10px 4px;
  font-size: 15px;
  color: #1f2937;
  background: transparent;
  border: none;
  border-bottom: 1px solid #cbd5e1;
  outline: none;
}
.fx-form-input label {
  position: absolute;
  left: 4px; top: 10px;
  font-size: 15px;
  color: #94a3b8;
  pointer-events: none;
  transition: all 0.25s ease;
}
.fx-form-input span {
  position: absolute;
  left: 0; bottom: 0;
  width: 100%; height: 2px;
  background: linear-gradient(90deg, #8b5cf6, #ec4899);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.35s ease;
  box-shadow: 0 0 12px rgba(168,85,247,0.7);
}
.fx-form-input input:focus ~ span { transform: scaleX(1); }
.fx-form-input input:focus ~ label,
.fx-form-input input:not(:placeholder-shown) ~ label {
  top: -14px;
  font-size: 12px;
  color: #8b5cf6;
}`,
  },

  // ───────────────────────── MISC ─────────────────────────
  {
    id: "misc-progress",
    title: "Striped Progress",
    category: "Misc",
    description: "Animated candy-striped progress bar.",
    tags: ["progress", "striped"],
    html: `<div class="fx-misc-progress"><span style="width:68%"></span></div>`,
    css: `.fx-misc-progress {
  width: 260px;
  height: 18px;
  background: #e5e7eb;
  border-radius: 999px;
  overflow: hidden;
}
.fx-misc-progress span {
  display: block;
  height: 100%;
  border-radius: 999px;
  background-image:
    linear-gradient(45deg, rgba(255,255,255,0.25) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.25) 50%, rgba(255,255,255,0.25) 75%, transparent 75%, transparent),
    linear-gradient(90deg, #8b5cf6, #ec4899);
  background-size: 20px 20px, 100% 100%;
  animation: fx-progress-stripes 0.8s linear infinite;
}
@keyframes fx-progress-stripes {
  to { background-position: 20px 0, 0 0; }
}`,
  },
  {
    id: "misc-skeleton",
    title: "Skeleton Shimmer",
    category: "Misc",
    description: "Loading placeholder with shimmer sweep.",
    tags: ["skeleton", "loading"],
    html: `<div class="fx-misc-skeleton">
      <div class="fx-misc-skeleton-avatar"></div>
      <div class="fx-misc-skeleton-lines">
        <span></span><span></span><span></span>
      </div>
    </div>`,
    css: `.fx-misc-skeleton {
  display: flex; gap: 12px; align-items: center;
  width: 260px;
}
.fx-misc-skeleton-avatar {
  width: 48px; height: 48px;
  border-radius: 50%;
  flex-shrink: 0;
}
.fx-misc-skeleton-lines { flex: 1; display: flex; flex-direction: column; gap: 8px; }
.fx-misc-skeleton-lines span { height: 10px; border-radius: 4px; }
.fx-misc-skeleton-lines span:nth-child(1) { width: 90%; }
.fx-misc-skeleton-lines span:nth-child(2) { width: 70%; }
.fx-misc-skeleton-lines span:nth-child(3) { width: 40%; }
.fx-misc-skeleton-avatar,
.fx-misc-skeleton-lines span {
  background: linear-gradient(90deg, #e5e7eb 25%, #f3f4f6 50%, #e5e7eb 75%);
  background-size: 200% 100%;
  animation: fx-skeleton 1.4s ease-in-out infinite;
}
@keyframes fx-skeleton {
  to { background-position: -200% 0; }
}`,
  },
  {
    id: "misc-fab",
    title: "Pulse FAB",
    category: "Misc",
    description: "Floating action button with an attention-grabbing pulse ring.",
    tags: ["fab", "pulse", "cta"],
    html: `<button class="fx-misc-fab">+</button>`,
    css: `.fx-misc-fab {
  position: relative;
  width: 56px; height: 56px;
  border: none;
  border-radius: 50%;
  background: linear-gradient(135deg, #ec4899, #8b5cf6);
  color: #fff;
  font-size: 28px;
  font-weight: 300;
  cursor: pointer;
  box-shadow: 0 10px 24px -6px rgba(139,92,246,0.6);
  transition: transform 0.2s ease;
}
.fx-misc-fab::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: rgba(139,92,246,0.4);
  z-index: -1;
  animation: fx-fab-pulse 2s ease-out infinite;
}
.fx-misc-fab:hover { transform: rotate(90deg) scale(1.05); }
@keyframes fx-fab-pulse {
  0%   { transform: scale(1);   opacity: 0.7; }
  100% { transform: scale(1.8); opacity: 0; }
}`,
  },
  {
    id: "misc-tooltip",
    title: "Pure CSS Tooltip",
    category: "Misc",
    description: "Tooltip that fades & slides in without any JavaScript.",
    tags: ["tooltip", "css-only"],
    html: `<div class="fx-misc-tooltip-wrap">
      <button class="fx-misc-tooltip-btn">Hover</button>
      <span class="fx-misc-tooltip">I'm a pure CSS tooltip 👋</span>
    </div>`,
    css: `.fx-misc-tooltip-wrap {
  position: relative;
  display: inline-block;
}
.fx-misc-tooltip-btn {
  padding: 10px 22px;
  font-size: 14px; font-weight: 600;
  color: #fff;
  background: #1f2937;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}
.fx-misc-tooltip {
  position: absolute;
  bottom: calc(100% + 10px);
  left: 50%;
  transform: translateX(-50%) translateY(6px);
  padding: 8px 12px;
  font-size: 12px;
  color: #fff;
  background: #8b5cf6;
  border-radius: 6px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.fx-misc-tooltip::after {
  content: "";
  position: absolute;
  top: 100%; left: 50%;
  transform: translateX(-50%);
  border: 6px solid transparent;
  border-top-color: #8b5cf6;
}
.fx-misc-tooltip-wrap:hover .fx-misc-tooltip {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}`,
  },

  // ───────────────────── ADDITIONAL: BUTTONS ─────────────────────
  {
    id: "btn-ripple",
    title: "Ripple Click",
    category: "Buttons",
    description: "Material-style ripple emanating from the click point.",
    tags: ["ripple", "material", "click"],
    html: `<button class="fx-btn-ripple" onclick="this.classList.remove('fx-rippling'); void this.offsetWidth; this.classList.add('fx-rippling')">Click me</button>`,
    css: `.fx-btn-ripple {
      position: relative;
      overflow: hidden;
      padding: 14px 36px;
      font-size: 15px; font-weight: 600;
      color: #fff;
      background: #6366f1;
      border: none;
      border-radius: 10px;
      cursor: pointer;
    }
    .fx-btn-ripple::after {
      content: "";
      position: absolute;
      top: 50%; left: 50%;
      width: 6px; height: 6px;
      background: rgba(255,255,255,0.55);
      border-radius: 50%;
      transform: translate(-50%, -50%) scale(0);
      opacity: 0;
    }
    .fx-btn-ripple.fx-rippling::after {
      animation: fx-ripple-burst 0.7s ease-out;
    }
    @keyframes fx-ripple-burst {
      0%   { transform: translate(-50%, -50%) scale(0);   opacity: 0.7; }
      100% { transform: translate(-50%, -50%) scale(35);  opacity: 0;   }
    }`,
  },
  {
    id: "btn-icon-slide",
    title: "Icon Slide-In",
    category: "Buttons",
    description: "Arrow icon slides in from the right on hover.",
    tags: ["hover", "icon", "arrow"],
    html: `<button class="fx-btn-icon-slide">
      <span>Learn more</span>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
    </button>`,
    css: `.fx-btn-icon-slide {
      display: inline-flex; align-items: center; gap: 0;
      padding: 14px 30px;
      font-size: 15px; font-weight: 600;
      color: #fff;
      background: linear-gradient(135deg, #14b8a6, #06b6d4);
      border: none;
      border-radius: 999px;
      cursor: pointer;
      overflow: hidden;
      transition: gap 0.3s ease, box-shadow 0.3s ease;
      box-shadow: 0 8px 20px -8px rgba(20,184,166,0.6);
    }
    .fx-btn-icon-slide svg {
      width: 0; height: 18px;
      transition: width 0.3s ease, transform 0.3s ease;
    }
    .fx-btn-icon-slide:hover {
      gap: 10px;
      box-shadow: 0 12px 26px -8px rgba(6,182,212,0.7);
    }
    .fx-btn-icon-slide:hover svg {
      width: 18px;
      transform: translateX(3px);
    }`,
  },
  {
    id: "btn-morph",
    title: "Morph Pill",
    category: "Buttons",
    description: "Pill that morphs from outline to solid on hover.",
    tags: ["hover", "morph", "pill"],
    html: `<button class="fx-btn-morph">Get the app</button>`,
    css: `.fx-btn-morph {
      padding: 13px 28px;
      font-size: 15px; font-weight: 600;
      color: #ec4899;
      background: transparent;
      border: 2px solid #ec4899;
      border-radius: 8px;
      cursor: pointer;
      transition: border-radius 0.4s cubic-bezier(0.34,1.56,0.64,1), color 0.3s ease, background 0.3s ease, padding 0.4s ease;
    }
    .fx-btn-morph:hover {
      color: #fff;
      background: #ec4899;
      border-radius: 999px;
      padding: 13px 38px;
    }`,
  },

  // ───────────────────── ADDITIONAL: LOADERS ─────────────────────
  {
    id: "loader-clock",
    title: "Clock Wiper",
    category: "Loaders",
    description: "A circular wiper sweeping around like a clock hand.",
    tags: ["clock", "wiper", "circle"],
    html: `<div class="fx-loader-clock"></div>`,
    css: `.fx-loader-clock {
      position: relative;
      width: 52px; height: 52px;
      border-radius: 50%;
      background: conic-gradient(#8b5cf6 0deg, rgba(139,92,246,0.15) 0deg);
      mask: radial-gradient(circle at center, transparent 56%, #000 57%);
      -webkit-mask: radial-gradient(circle at center, transparent 56%, #000 57%);
      animation: fx-clock-wipe 1.4s linear infinite;
    }
    @keyframes fx-clock-wipe {
      0%   { background: conic-gradient(#8b5cf6 0deg,   rgba(139,92,246,0.15) 0deg);   }
      50%  { background: conic-gradient(#8b5cf6 180deg, rgba(139,92,246,0.15) 180deg); }
      100% { background: conic-gradient(#8b5cf6 360deg, rgba(139,92,246,0.15) 360deg); }
    }`,
  },
  {
    id: "loader-typewriter",
    title: "Typing Dots",
    category: "Loaders",
    description: "Word that types itself out and erases — perfect for AI UIs.",
    tags: ["typing", "text", "ai"],
    html: `<div class="fx-loader-typewriter">Thinking</div>`,
    css: `.fx-loader-typewriter {
      display: inline-block;
      padding: 8px 14px;
      font-family: ui-monospace, monospace;
      font-size: 15px; font-weight: 600;
      color: #fff;
      background: #0b1020;
      border-radius: 8px;
      border-right: 2px solid #8b5cf6;
      white-space: nowrap;
      overflow: hidden;
      width: 0;
      animation:
        fx-typewriter 2.4s steps(9) infinite,
        fx-caret 0.7s step-end infinite;
    }
    @keyframes fx-typewriter {
      0%, 90%, 100% { width: 0; }
      40%, 60%      { width: 9ch; }
    }
    @keyframes fx-caret {
      50% { border-color: transparent; }
    }`,
  },

  // ───────────────────── ADDITIONAL: TEXT ─────────────────────
  {
    id: "text-typewriter",
    title: "Typewriter",
    category: "Text",
    description: "Classic typewriter reveal with a blinking caret.",
    tags: ["typewriter", "reveal"],
    stageClassName: "fx-stage-dark",
    html: `<h2 class="fx-text-typewriter">hello, world.</h2>`,
    css: `.fx-stage-dark { background: #0b1020; }
    .fx-text-typewriter {
      margin: 0;
      font-size: 38px;
      font-weight: 700;
      font-family: ui-monospace, monospace;
      color: #22d3ee;
      overflow: hidden;
      white-space: nowrap;
      border-right: 3px solid #22d3ee;
      width: 13ch;
      animation:
        fx-tw-type 3s steps(13) infinite alternate,
        fx-tw-caret 0.7s step-end infinite;
    }
    @keyframes fx-tw-type {
      0%   { width: 0; }
      60%, 100% { width: 13ch; }
    }
    @keyframes fx-tw-caret {
      50% { border-color: transparent; }
    }`,
  },
  {
    id: "text-wave",
    title: "Wave Letters",
    category: "Text",
    description: "Each letter bobs in a wave — great for hero copy.",
    tags: ["wave", "letters", "bounce"],
    html: `<h2 class="fx-text-wave" aria-label="WONDERFUL">
      <span style="--i:0">W</span><span style="--i:1">O</span><span style="--i:2">N</span><span style="--i:3">D</span><span style="--i:4">E</span><span style="--i:5">R</span><span style="--i:6">F</span><span style="--i:7">U</span><span style="--i:8">L</span>
    </h2>`,
    css: `.fx-text-wave {
      margin: 0;
      font-size: 44px;
      font-weight: 800;
      letter-spacing: 1px;
      color: #8b5cf6;
    }
    .fx-text-wave span {
      display: inline-block;
      animation: fx-wave 1.6s ease-in-out infinite;
      animation-delay: calc(var(--i) * 0.1s);
    }
    @keyframes fx-wave {
      0%, 60%, 100% { transform: translateY(0); }
      30%           { transform: translateY(-16px); }
    }`,
  },
  {
    id: "text-rainbow",
    title: "Rainbow Cycle",
    category: "Text",
    description: "Each letter cycles through the rainbow continuously.",
    tags: ["rainbow", "color", "cycle"],
    html: `<h2 class="fx-text-rainbow" aria-label="DISCO">
      <span style="--i:0">D</span><span style="--i:1">I</span><span style="--i:2">S</span><span style="--i:3">C</span><span style="--i:4">O</span>
    </h2>`,
    css: `.fx-text-rainbow {
      margin: 0;
      font-size: 56px;
      font-weight: 900;
      letter-spacing: 4px;
    }
    .fx-text-rainbow span {
      display: inline-block;
      color: hsl(calc(var(--i) * 60deg) 80% 60%);
      animation: fx-rainbow 4s linear infinite;
      animation-delay: calc(var(--i) * -0.4s);
    }
    @keyframes fx-rainbow {
      to { filter: hue-rotate(360deg); }
    }`,
  },

  // ───────────────────── ADDITIONAL: HOVER ─────────────────────
  {
    id: "hover-card-tilt",
    title: "3D Tilt Card",
    category: "Hover",
    description: "Card tilts in 3D space tracking the cursor.",
    tags: ["3d", "tilt", "cursor"],
    html: `<div class="fx-hover-card-tilt">
      <div class="fx-hover-card-tild-inner">
        <h4>3D Tilt</h4>
        <p>Move your cursor over me</p>
      </div>
    </div>`,
    css: `.fx-hover-card-tilt {
      width: 220px; height: 140px;
      perspective: 800px;
    }
    .fx-hover-card-tilt .fx-hover-card-tild-inner,
    .fx-hover-card-tilt > div {
      width: 100%; height: 100%;
      display: flex; flex-direction: column;
      align-items: center; justify-content: center;
      gap: 6px;
      border-radius: 14px;
      background: linear-gradient(135deg, #a855f7, #ec4899);
      color: #fff;
      box-shadow: 0 18px 30px -10px rgba(168,85,247,0.5);
      transition: transform 0.15s ease-out;
      transform-style: preserve-3d;
      cursor: pointer;
    }
    .fx-hover-card-tilt .fx-hover-card-tild-inner h4,
    .fx-hover-card-tilt > div h4 { margin: 0; font-size: 18px; font-weight: 700; }
    .fx-hover-card-tilt .fx-hover-card-tild-inner p,
    .fx-hover-card-tilt > div p { margin: 0; font-size: 12px; opacity: 0.85; }
    .fx-hover-card-tilt:hover > div {
      transform: rotateX(15deg) rotateY(-15deg);
    }`,
  },
  {
    id: "hover-text-scramble",
    title: "Slide & Swap",
    category: "Hover",
    description: "Text slides up and is replaced with new copy on hover.",
    tags: ["text", "swap", "hover"],
    html: `<button class="fx-hover-text-swap">
      <span class="fx-hover-text-swap-default">Read</span>
      <span class="fx-hover-text-swap-hover">→ Enjoy</span>
    </button>`,
    css: `.fx-hover-text-swap {
      position: relative;
      overflow: hidden;
      padding: 12px 28px;
      font-size: 15px; font-weight: 600;
      color: #1f2937;
      background: #fbbf24;
      border: none;
      border-radius: 10px;
      cursor: pointer;
      height: 44px;
      display: inline-flex; align-items: center; justify-content: center;
    }
    .fx-hover-text-swap-default,
    .fx-hover-text-swap-hover {
      display: block;
      transition: transform 0.35s cubic-bezier(0.6, 0, 0.4, 1);
    }
    .fx-hover-text-swap-hover {
      position: absolute;
      left: 0; right: 0;
      top: 100%;
    }
    .fx-hover-text-swap:hover .fx-hover-text-swap-default {
      transform: translateY(-100%);
    }
    .fx-hover-text-swap:hover .fx-hover-text-swap-hover {
      transform: translateY(-100%);
    }`,
  },

  // ───────────────────── ADDITIONAL: MISC ─────────────────────
  {
    id: "misc-badge-pulse",
    title: "Notification Badge",
    category: "Misc",
    description: "A notification dot that pulses to draw the eye.",
    tags: ["badge", "notification", "pulse"],
    html: `<button class="fx-misc-badge">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>
      <span class="fx-misc-badge-dot">3</span>
    </button>`,
    css: `.fx-misc-badge {
      position: relative;
      width: 44px; height: 44px;
      display: inline-flex; align-items: center; justify-content: center;
      color: #1f2937;
      background: #f3f4f6;
      border: 1px solid #e5e7eb;
      border-radius: 12px;
      cursor: pointer;
    }
    .fx-misc-badge svg { width: 20px; height: 20px; }
    .fx-misc-badge-dot {
      position: absolute;
      top: -4px; right: -4px;
      min-width: 18px; height: 18px;
      padding: 0 4px;
      display: inline-flex; align-items: center; justify-content: center;
      font-size: 10px; font-weight: 700; color: #fff;
      background: #ef4444;
      border-radius: 999px;
      border: 2px solid #fff;
    }
    .fx-misc-badge-dot::before {
      content: "";
      position: absolute;
      inset: -2px;
      border-radius: 999px;
      background: #ef4444;
      z-index: -1;
      animation: fx-badge-pulse 1.6s ease-out infinite;
    }
    @keyframes fx-badge-pulse {
      0%   { transform: scale(1);   opacity: 0.7; }
      100% { transform: scale(2);   opacity: 0;   }
    }`,
  },
  {
    id: "misc-accordion",
    title: "Pure CSS Accordion",
    category: "Misc",
    description: "Expand/collapse using only <details> — no JavaScript.",
    tags: ["accordion", "details", "css-only"],
    html: `<details class="fx-misc-accordion">
      <summary>What is pure CSS?</summary>
      <div class="fx-misc-accordion-body">Effects that need zero JavaScript — just CSS rules.</div>
    </details>`,
    css: `.fx-misc-accordion {
      width: 260px;
      background: #0b1020;
      color: #e5e7eb;
      border-radius: 10px;
      overflow: hidden;
    }
    .fx-misc-accordion summary {
      padding: 12px 16px;
      font-size: 14px; font-weight: 600;
      cursor: pointer;
      list-style: none;
      display: flex; justify-content: space-between; align-items: center;
    }
    .fx-misc-accordion summary::-webkit-details-marker { display: none; }
    .fx-misc-accordion summary::after {
      content: "+";
      font-size: 18px;
      color: #8b5cf6;
      transition: transform 0.3s ease;
    }
    .fx-misc-accordion[open] summary::after { transform: rotate(45deg); }
    .fx-misc-accordion-body {
      padding: 0 16px;
      font-size: 13px;
      max-height: 0;
      overflow: hidden;
      transition: max-height 0.35s ease, padding 0.35s ease;
    }
    .fx-misc-accordion[open] .fx-misc-accordion-body {
      max-height: 100px;
      padding: 0 16px 14px;
    }`,
  },
  {
    id: "misc-breadcrumb",
    title: "Breadcrumb Arrows",
    category: "Misc",
    description: "Separators that animate between breadcrumb items.",
    tags: ["breadcrumb", "navigation"],
    html: `<nav class="fx-misc-breadcrumb">
      <a>Home</a>
      <a>Library</a>
      <a>Buttons</a>
      <span>Gradient</span>
    </nav>`,
    css: `.fx-misc-breadcrumb {
      display: inline-flex; align-items: center; gap: 4px;
      font-size: 14px;
    }
    .fx-misc-breadcrumb a,
    .fx-misc-breadcrumb span {
      padding: 6px 12px;
      border-radius: 6px;
      color: #6366f1;
      cursor: pointer;
      position: relative;
      transition: background 0.2s ease;
    }
    .fx-misc-breadcrumb a:hover { background: rgba(99,102,241,0.1); }
    .fx-misc-breadcrumb a + a,
    .fx-misc-breadcrumb a + span,
    .fx-misc-breadcrumb span + a {
      margin-left: 8px;
    }
    .fx-misc-breadcrumb a::before {
      content: "›";
      position: absolute;
      left: -10px;
      color: #94a3b8;
      transition: transform 0.2s ease;
    }
    .fx-misc-breadcrumb a:first-child::before { content: ""; }
    .fx-misc-breadcrumb a:hover::before { transform: translateX(-2px); color: #6366f1; }
    .fx-misc-breadcrumb span {
      color: #94a3b8;
      font-weight: 600;
    }`,
  },

  // ───────────────────── MORE: LOADERS ─────────────────────
  {
    id: "loader-infinity",
    title: "Infinity Loop",
    category: "Loaders",
    description: "A dot traces a figure-eight infinity symbol.",
    tags: ["infinity", "loop", "elegant"],
    html: `<div class="fx-loader-infinity"><span></span></div>`,
    css: `.fx-loader-infinity {
      position: relative;
      width: 80px; height: 40px;
    }
    .fx-loader-infinity span {
      position: absolute;
      top: 50%; left: 50%;
      width: 10px; height: 10px;
      margin: -5px 0 0 -5px;
      border-radius: 50%;
      background: #f43f5e;
      box-shadow: 0 0 12px rgba(244,63,94,0.7);
      offset-path: path("M 40,20 C 40,5 5,5 5,20 C 5,35 40,35 40,20 C 40,5 75,5 75,20 C 75,35 40,35 40,20 Z");
      animation: fx-infinity 2.2s linear infinite;
    }
    @keyframes fx-infinity {
      to { offset-distance: 100%; }
    }`,
  },
  {
    id: "loader-circle-fade",
    title: "Circle Fade",
    category: "Loaders",
    description: "Eight dots fade in sequence around a circle.",
    tags: ["circle", "fade", "spinner"],
    html: `<div class="fx-loader-circle-fade">
      <span></span><span></span><span></span><span></span>
      <span></span><span></span><span></span><span></span>
    </div>`,
    css: `.fx-loader-circle-fade {
      position: relative;
      width: 48px; height: 48px;
    }
    .fx-loader-circle-fade span {
      position: absolute;
      width: 100%; height: 100%;
      transform: rotate(calc(var(--i, 0) * 45deg));
    }
    .fx-loader-circle-fade span::after {
      content: "";
      position: absolute;
      top: 0; left: 50%;
      width: 6px; height: 6px;
      margin-left: -3px;
      border-radius: 50%;
      background: #8b5cf6;
      animation: fx-circle-fade 1s ease-in-out infinite;
    }
    .fx-loader-circle-fade span:nth-child(1) { --i: 0; }
    .fx-loader-circle-fade span:nth-child(2) { --i: 1; }
    .fx-loader-circle-fade span:nth-child(3) { --i: 2; }
    .fx-loader-circle-fade span:nth-child(4) { --i: 3; }
    .fx-loader-circle-fade span:nth-child(5) { --i: 4; }
    .fx-loader-circle-fade span:nth-child(6) { --i: 5; }
    .fx-loader-circle-fade span:nth-child(7) { --i: 6; }
    .fx-loader-circle-fade span:nth-child(8) { --i: 7; }
    .fx-loader-circle-fade span:nth-child(2)::after { animation-delay: 0.12s; }
    .fx-loader-circle-fade span:nth-child(3)::after { animation-delay: 0.24s; }
    .fx-loader-circle-fade span:nth-child(4)::after { animation-delay: 0.36s; }
    .fx-loader-circle-fade span:nth-child(5)::after { animation-delay: 0.48s; }
    .fx-loader-circle-fade span:nth-child(6)::after { animation-delay: 0.60s; }
    .fx-loader-circle-fade span:nth-child(7)::after { animation-delay: 0.72s; }
    .fx-loader-circle-fade span:nth-child(8)::after { animation-delay: 0.84s; }
    @keyframes fx-circle-fade {
      0%, 100% { opacity: 0.2; transform: scale(0.8); }
      50%      { opacity: 1;   transform: scale(1.2); }
    }`,
  },

  // ───────────────────── MORE: TEXT ─────────────────────
  {
    id: "text-fire",
    title: "Fire Glow",
    category: "Text",
    description: "Hot text with a flickering fire-tinted glow.",
    tags: ["fire", "glow", "warm"],
    stageClassName: "fx-stage-dark",
    html: `<h2 class="fx-text-fire">HOT</h2>`,
    css: `.fx-stage-dark { background: #0b1020; }
    .fx-text-fire {
      margin: 0;
      font-size: 64px;
      font-weight: 900;
      letter-spacing: 4px;
      color: #fff;
      text-shadow:
        0 -2px 4px #fff,
        0 -5px 8px #fde047,
        0 -10px 14px #fb923c,
        0 -18px 22px #ef4444,
        0 -25px 30px #b91c1c;
      animation: fx-fire-flicker 0.18s infinite alternate;
    }
    @keyframes fx-fire-flicker {
      0%   { filter: hue-rotate(0deg)   brightness(1);   }
      100% { filter: hue-rotate(-10deg) brightness(1.1); }
    }`,
  },
  {
    id: "text-stroke",
    title: "Outline Reveal",
    category: "Text",
    description: "Letter outlines draw themselves in like a signature.",
    tags: ["outline", "stroke", "draw"],
    stageClassName: "fx-stage-dark",
    html: `<h2 class="fx-text-stroke">DESIGN</h2>`,
    css: `.fx-stage-dark { background: #0b1020; }
    .fx-text-stroke {
      margin: 0;
      font-size: 56px;
      font-weight: 900;
      letter-spacing: 6px;
      color: transparent;
      -webkit-text-stroke: 2px #22d3ee;
      animation: fx-stroke-pulse 3s ease-in-out infinite;
    }
    @keyframes fx-stroke-pulse {
      0%, 100% { -webkit-text-stroke-color: #22d3ee; filter: drop-shadow(0 0 6px rgba(34,211,238,0.4)); }
      50%      { -webkit-text-stroke-color: #ec4899; filter: drop-shadow(0 0 12px rgba(236,72,153,0.6)); }
    }`,
  },

  // ───────────────────── MORE: BACKGROUNDS ─────────────────────
  {
    id: "bg-confetti",
    title: "Confetti Rain",
    category: "Backgrounds",
    description: "Continuous confetti rain — perfect for celebrations.",
    tags: ["confetti", "celebration", "rain"],
    html: `<div class="fx-bg-confetti">
      <span></span><span></span><span></span><span></span>
      <span></span><span></span><span></span><span></span>
    </div>`,
    css: `.fx-bg-confetti {
      width: 100%; height: 100%;
      background: #0b1020;
      position: relative;
      overflow: hidden;
    }
    .fx-bg-confetti span {
      position: absolute;
      top: -20px;
      width: 8px; height: 14px;
      border-radius: 2px;
      animation: fx-confetti-fall linear infinite;
    }
    .fx-bg-confetti span:nth-child(1) { left: 5%;  background: #ef4444; animation-duration: 3s;   animation-delay: 0s;   }
    .fx-bg-confetti span:nth-child(2) { left: 18%; background: #f59e0b; animation-duration: 4s;   animation-delay: 0.5s; transform: rotate(45deg); }
    .fx-bg-confetti span:nth-child(3) { left: 31%; background: #10b981; animation-duration: 3.5s; animation-delay: 1s;   }
    .fx-bg-confetti span:nth-child(4) { left: 44%; background: #06b6d4; animation-duration: 4.5s; animation-delay: 1.5s; transform: rotate(30deg); }
    .fx-bg-confetti span:nth-child(5) { left: 57%; background: #8b5cf6; animation-duration: 3.2s; animation-delay: 0.3s; }
    .fx-bg-confetti span:nth-child(6) { left: 70%; background: #ec4899; animation-duration: 3.8s; animation-delay: 0.8s; transform: rotate(60deg); }
    .fx-bg-confetti span:nth-child(7) { left: 83%; background: #fde047; animation-duration: 4.2s; animation-delay: 1.2s; }
    .fx-bg-confetti span:nth-child(8) { left: 93%; background: #14b8a6; animation-duration: 3.6s; animation-delay: 2s;   transform: rotate(20deg); }
    @keyframes fx-confetti-fall {
      0%   { transform: translateY(0)    rotate(0deg);   opacity: 1; }
      100% { transform: translateY(400px) rotate(720deg); opacity: 0.6; }
    }`,
  },
  {
    id: "bg-stars",
    title: "Twinkling Stars",
    category: "Backgrounds",
    description: "A starry night with subtle twinkle animation.",
    tags: ["stars", "night", "twinkle"],
    html: `<div class="fx-bg-stars">
      <span></span><span></span><span></span><span></span>
      <span></span><span></span><span></span><span></span>
      <span></span><span></span>
    </div>`,
    css: `.fx-bg-stars {
      width: 100%; height: 100%;
      background: radial-gradient(ellipse at bottom, #1e1b4b 0%, #050816 100%);
      position: relative;
      overflow: hidden;
    }
    .fx-bg-stars span {
      position: absolute;
      width: 2px; height: 2px;
      background: #fff;
      border-radius: 50%;
      box-shadow: 0 0 6px #fff;
      animation: fx-twinkle 3s ease-in-out infinite;
    }
    .fx-bg-stars span:nth-child(1)  { top: 10%; left: 8%;  animation-delay: 0s;   }
    .fx-bg-stars span:nth-child(2)  { top: 25%; left: 22%; animation-delay: 0.4s; width: 3px; height: 3px; }
    .fx-bg-stars span:nth-child(3)  { top: 15%; left: 38%; animation-delay: 0.8s; }
    .fx-bg-stars span:nth-child(4)  { top: 40%; left: 55%; animation-delay: 1.2s; }
    .fx-bg-stars span:nth-child(5)  { top: 60%; left: 12%; animation-delay: 1.6s; width: 3px; height: 3px; }
    .fx-bg-stars span:nth-child(6)  { top: 75%; left: 28%; animation-delay: 2s;   }
    .fx-bg-stars span:nth-child(7)  { top: 30%; left: 70%; animation-delay: 0.2s; }
    .fx-bg-stars span:nth-child(8)  { top: 50%; left: 85%; animation-delay: 0.6s; width: 3px; height: 3px; }
    .fx-bg-stars span:nth-child(9)  { top: 85%; left: 60%; animation-delay: 1s;   }
    .fx-bg-stars span:nth-child(10) { top: 20%; left: 92%; animation-delay: 1.4s; }
    @keyframes fx-twinkle {
      0%, 100% { opacity: 0.3; transform: scale(1); }
      50%      { opacity: 1;   transform: scale(1.5); }
    }`,
  },

  // ───────────────────── MORE: HOVER ─────────────────────
  {
    id: "hover-follow-cursor",
    title: "Cursor Magnet",
    category: "Hover",
    description: "Element gently follows the cursor like a magnetic pull.",
    tags: ["magnet", "cursor", "interactive"],
    html: `<div class="fx-hover-magnet" onmousemove="this.style.setProperty('--x', (event.offsetX-40)+'px'); this.style.setProperty('--y', (event.offsetY-40)+'px')"></div>`,
    css: `.fx-hover-magnet {
      width: 80px; height: 80px;
      border-radius: 50%;
      background: linear-gradient(135deg, #8b5cf6, #ec4899);
      transform: translate(0, 0);
      transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
      box-shadow: 0 10px 25px -8px rgba(139,92,246,0.6);
      cursor: pointer;
    }
    .fx-hover-magnet:hover {
      transform: translate(calc(var(--x, 0) * 0.3), calc(var(--y, 0) * 0.3));
    }`,
  },

  // ───────────────────── MORE: MISC ─────────────────────
  {
    id: "misc-switch",
    title: "Day / Night Switch",
    category: "Forms",
    description: "Playful toggle that morphs between sun and moon.",
    tags: ["switch", "day", "night"],
    html: `<label class="fx-misc-switch">
      <input type="checkbox">
      <span class="fx-misc-switch-track">
        <span class="fx-misc-switch-thumb"></span>
      </span>
    </label>`,
    css: `.fx-misc-switch {
      display: inline-flex;
      cursor: pointer;
    }
    .fx-misc-switch input { display: none; }
    .fx-misc-switch-track {
      width: 80px; height: 36px;
      border-radius: 999px;
      background: linear-gradient(180deg, #38bdf8 0%, #0ea5e9 100%);
      position: relative;
      transition: background 0.5s ease;
      box-shadow: inset 0 2px 6px rgba(0,0,0,0.15);
    }
    .fx-misc-switch-thumb {
      position: absolute;
      top: 4px; left: 4px;
      width: 28px; height: 28px;
      border-radius: 50%;
      background: radial-gradient(circle at 30% 30%, #fef3c7, #fbbf24);
      box-shadow: 0 0 12px rgba(251,191,36,0.8);
      transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.5s ease, box-shadow 0.5s ease;
    }
    .fx-misc-switch input:checked + .fx-misc-switch-track {
      background: linear-gradient(180deg, #1e1b4b 0%, #0f172a 100%);
    }
    .fx-misc-switch input:checked + .fx-misc-switch-track .fx-misc-switch-thumb {
      transform: translateX(44px);
      background: radial-gradient(circle at 70% 30%, #e5e7eb, #94a3b8);
      box-shadow: inset -5px -3px 0 0 #475569, 0 0 12px rgba(203,213,225,0.4);
    }`,
  },
  {
    id: "misc-counter",
    title: "Animated Counter",
    category: "Misc",
    description: "Number that rolls up using CSS @property (no JS).",
    tags: ["counter", "number", "rollup"],
    html: `<div class="fx-misc-counter">1,234</div>`,
    css: `@property --fx-counter {
      syntax: "<integer>";
      initial-value: 0;
      inherits: false;
    }
    .fx-misc-counter {
      font-size: 48px;
      font-weight: 900;
      font-variant-numeric: tabular-nums;
      background: linear-gradient(135deg, #8b5cf6, #ec4899);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      counter-reset: c var(--fx-counter);
      --fx-counter: 0;
      animation: fx-counter-roll 4s ease-out forwards infinite;
    }
    .fx-misc-counter::after {
      content: counter(c);
    }
    @keyframes fx-counter-roll {
      0%   { --fx-counter: 0; }
      100% { --fx-counter: 1234; }
    }`,
  },

  // ───────────────────── MORE: BUTTONS ─────────────────────
  {
    id: "btn-gooey",
    title: "Gooey Merge",
    category: "Buttons",
    description: "Two dots merge into one with an SVG gooey filter on hover.",
    tags: ["gooey", "svg", "filter", "merge"],
    html: `<button class="fx-btn-gooey">
      <span class="fx-btn-gooey-dot"></span>
      <span class="fx-btn-gooey-text">Submit</span>
      <span class="fx-btn-gooey-dot"></span>
    </button>`,
    css: `.fx-btn-gooey {
      position: relative;
      padding: 14px 32px;
      font-size: 15px;
      font-weight: 600;
      color: #fff;
      background: #6366f1;
      border: none;
      border-radius: 999px;
      cursor: pointer;
      overflow: hidden;
      transition: background 0.3s ease;
    }
    .fx-btn-gooey-text { position: relative; z-index: 1; }
    .fx-btn-gooey-dot {
      position: absolute;
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: #ec4899;
      top: 50%;
      transform: translateY(-50%);
      transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .fx-btn-gooey-dot:first-of-type { left: -20px; }
    .fx-btn-gooey-dot:last-of-type { right: -20px; }
    .fx-btn-gooey:hover {
      background: #4f46e5;
    }
    .fx-btn-gooey:hover .fx-btn-gooey-dot:first-of-type {
      left: calc(50% - 7px);
      transform: translateY(-50%) scale(1.5);
    }
    .fx-btn-gooey:hover .fx-btn-gooey-dot:last-of-type {
      right: calc(50% - 7px);
      transform: translateY(-50%) scale(1.5);
    }`,
  },
  {
    id: "btn-pull",
    title: "Pull String",
    category: "Buttons",
    description: "Animated dashed underline that pulls tight on hover.",
    tags: ["dashed", "underline", "minimal"],
    html: `<button class="fx-btn-pull">View profile</button>`,
    css: `.fx-btn-pull {
      position: relative;
      padding: 8px 2px;
      font-size: 16px;
      font-weight: 600;
      color: #1f2937;
      background: transparent;
      border: none;
      cursor: pointer;
    }
    .fx-btn-pull::after {
      content: "";
      position: absolute;
      left: 50%; right: 50%;
      bottom: 0;
      height: 2px;
      background: repeating-linear-gradient(
        90deg,
        #8b5cf6 0,
        #8b5cf6 4px,
        transparent 4px,
        transparent 7px
      );
      transition: left 0.35s ease, right 0.35s ease;
    }
    .fx-btn-pull:hover::after {
      left: 0; right: 0;
    }
    .fx-btn-pull:hover { color: #8b5cf6; }`,
  },

  // ───────────────────── MORE: LOADERS ─────────────────────
  {
    id: "loader-radar",
    title: "Radar Sweep",
    category: "Loaders",
    description: "A radar screen with a sweeping beam and blinking blips.",
    tags: ["radar", "sweep", "scan"],
    html: `<div class="fx-loader-radar">
      <span class="fx-loader-radar-blip" style="--bx:30%;--by:25%;--bd:0.4s"></span>
      <span class="fx-loader-radar-blip" style="--bx:65%;--by:55%;--bd:1.2s"></span>
      <span class="fx-loader-radar-blip" style="--bx:45%;--by:75%;--bd:2s"></span>
    </div>`,
    css: `.fx-loader-radar {
      position: relative;
      width: 90px;
      height: 90px;
      border-radius: 50%;
      background:
        radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 70%),
        repeating-conic-gradient(rgba(16,185,129,0.1) 0deg 30deg, transparent 30deg 60deg);
      border: 2px solid rgba(16,185,129,0.3);
      overflow: hidden;
    }
    .fx-loader-radar::before {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: 50%;
      background: conic-gradient(from 0deg, rgba(16,185,129,0.6), transparent 60deg);
      animation: fx-radar-sweep 2.5s linear infinite;
    }
    .fx-loader-radar-blip {
      position: absolute;
      width: 6px; height: 6px;
      left: var(--bx); top: var(--by);
      transform: translate(-50%, -50%);
      border-radius: 50%;
      background: #10b981;
      box-shadow: 0 0 8px #10b981;
      animation: fx-radar-blip var(--bd, 1s) ease-in-out infinite;
    }
    @keyframes fx-radar-sweep { to { transform: rotate(360deg); } }
    @keyframes fx-radar-blip {
      0%, 80% { opacity: 0.2; }
      40%     { opacity: 1; }
    }`,
  },

  // ───────────────────── MORE: TEXT ─────────────────────
  {
    id: "text-split",
    title: "Split Reveal",
    category: "Text",
    description: "Letters split apart and reform continuously.",
    tags: ["split", "letters", "kinetic"],
    stageClassName: "fx-stage-dark",
    html: `<h2 class="fx-text-split" aria-label="KINETIC">
      <span style="--i:0">K</span><span style="--i:1">I</span><span style="--i:2">N</span><span style="--i:3">E</span><span style="--i:4">T</span><span style="--i:5">I</span><span style="--i:6">C</span>
    </h2>`,
    css: `.fx-stage-dark { background: #0b1020; }
    .fx-text-split {
      margin: 0;
      font-size: 48px;
      font-weight: 900;
      letter-spacing: 2px;
      color: #fbbf24;
    }
    .fx-text-split span {
      display: inline-block;
      animation: fx-split 2.5s ease-in-out infinite;
      animation-delay: calc(var(--i) * 0.1s);
    }
    @keyframes fx-split {
      0%, 100% { transform: translateY(0) rotate(0); color: #fbbf24; }
      50%      { transform: translateY(-10px) rotate(8deg); color: #ec4899; }
    }`,
  },

  // ───────────────────── MORE: HOVER ─────────────────────
  {
    id: "hover-shine-card",
    title: "Shine Sweep Card",
    category: "Hover",
    description: "A gloss highlight sweeps diagonally across the card on hover.",
    tags: ["shine", "gloss", "card"],
    html: `<div class="fx-hover-shine-card">
      <div class="fx-hover-shine-card-inner">
        <span>Glossy</span>
      </div>
    </div>`,
    css: `.fx-hover-shine-card {
      position: relative;
      width: 200px;
      height: 120px;
      border-radius: 14px;
      overflow: hidden;
      cursor: pointer;
    }
    .fx-hover-shine-card-inner {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      color: #fff;
      font-weight: 700;
      font-size: 20px;
      box-shadow: 0 12px 30px -10px rgba(99,102,241,0.5);
    }
    .fx-hover-shine-card::before {
      content: "";
      position: absolute;
      top: 0;
      left: -150%;
      width: 80%;
      height: 100%;
      background: linear-gradient(
        120deg,
        transparent,
        rgba(255,255,255,0.4),
        transparent
      );
      transform: skewX(-25deg);
      transition: left 0.7s ease;
      z-index: 1;
      pointer-events: none;
    }
    .fx-hover-shine-card:hover::before {
      left: 150%;
    }`,
  },

  // ───────────────────── MORE: MISC ─────────────────────
  {
    id: "misc-tag",
    title: "Removable Tag",
    category: "Misc",
    description: "Pill tag with an X button that animates away on click.",
    tags: ["tag", "chip", "removable"],
    html: `<div class="fx-misc-tag">
      <span>react</span>
      <button type="button" aria-label="Remove tag">×</button>
    </div>`,
    css: `.fx-misc-tag {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 8px 6px 12px;
      font-size: 13px;
      font-weight: 500;
      color: #1f2937;
      background: linear-gradient(135deg, #ddd6fe, #fbcfe8);
      border-radius: 999px;
      transition: transform 0.2s ease;
    }
    .fx-misc-tag:hover {
      transform: translateY(-1px);
    }
    .fx-misc-tag button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      border: none;
      background: rgba(0,0,0,0.1);
      color: #1f2937;
      font-size: 14px;
      line-height: 1;
      cursor: pointer;
      transition: background 0.2s ease, transform 0.2s ease;
    }
    .fx-misc-tag button:hover {
      background: #ef4444;
      color: #fff;
      transform: rotate(90deg);
    }`,
  },

  // ───────────────────── MORE: CARDS ─────────────────────
  {
    id: "card-holographic",
    title: "Holographic Foil",
    category: "Cards",
    description: "Iridescent foil that shimmers as you move the cursor.",
    tags: ["holo", "iridescent", "shimmer"],
    html: `<div class="fx-card-holo" onmousemove="this.style.setProperty('--mx', event.offsetX+'px'); this.style.setProperty('--my', event.offsetY+'px')">
      <span class="fx-card-holo-label">PREMIUM</span>
      <strong>Holographic</strong>
    </div>`,
    css: `.fx-card-holo {
      position: relative;
      width: 220px;
      padding: 24px;
      border-radius: 16px;
      overflow: hidden;
      cursor: pointer;
      background: #0b1020;
      color: #fff;
      isolation: isolate;
      --mx: 50%;
      --my: 50%;
    }
    .fx-card-holo::before {
      content: "";
      position: absolute;
      inset: 0;
      background: radial-gradient(
        circle at var(--mx) var(--my),
        #ec4899,
        #8b5cf6,
        #22d3ee,
        #10b981,
        #f59e0b
      );
      filter: blur(20px);
      opacity: 0.7;
      transition: opacity 0.3s ease;
    }
    .fx-card-holo::after {
      content: "";
      position: absolute;
      inset: 1px;
      border-radius: 15px;
      background: linear-gradient(135deg, rgba(255,255,255,0.1), rgba(0,0,0,0.4));
      z-index: 0;
    }
    .fx-card-holo > * { position: relative; z-index: 1; }
    .fx-card-holo-label {
      display: inline-block;
      font-size: 10px; font-weight: 700;
      letter-spacing: 1.5px;
      padding: 3px 8px;
      border-radius: 4px;
      background: rgba(255,255,255,0.15);
      backdrop-filter: blur(4px);
    }
    .fx-card-holo strong {
      display: block;
      margin-top: 12px;
      font-size: 22px;
    }`,
  },

  // ───────────────────── MORE: LOADERS ─────────────────────
  {
    id: "loader-progress-circular",
    title: "Circular Progress",
    category: "Loaders",
    description: "Indeterminate circular progress with conic gradient.",
    tags: ["progress", "circular", "conic"],
    html: `<div class="fx-loader-progress-circular"><span>75%</span></div>`,
    css: `.fx-loader-progress-circular {
      position: relative;
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: conic-gradient(#8b5cf6 0deg, #ec4899 270deg, rgba(139,92,246,0.15) 270deg);
      display: flex;
      align-items: center;
      justify-content: center;
      animation: fx-circ-spin 2s linear infinite;
    }
    .fx-loader-progress-circular::before {
      content: "";
      position: absolute;
      inset: 6px;
      border-radius: 50%;
      background: var(--background, #0b1020);
    }
    .fx-loader-progress-circular span {
      position: relative;
      z-index: 1;
      font-size: 11px;
      font-weight: 700;
      color: #fff;
      font-variant-numeric: tabular-nums;
    }
    @keyframes fx-circ-spin {
      to { transform: rotate(360deg); }
    }`,
  },

  // ───────────────────── MORE: BORDERS ─────────────────────
  {
    id: "border-glow",
    title: "Glow Border",
    category: "Borders",
    description: "Animated gradient border with soft outer glow.",
    tags: ["glow", "gradient", "animated"],
    html: `<div class="fx-border-glow"><span>Hover the glow</span></div>`,
    css: `.fx-border-glow {
      position: relative;
      padding: 24px 32px;
      border-radius: 12px;
      background: #0b1020;
      color: #fff;
      font-weight: 600;
    }
    .fx-border-glow::before {
      content: "";
      position: absolute;
      inset: -2px;
      border-radius: 14px;
      background: linear-gradient(45deg, #8b5cf6, #ec4899, #f59e0b, #22d3ee, #8b5cf6);
      background-size: 300% 300%;
      z-index: -1;
      animation: fx-border-glow-flow 4s linear infinite;
      filter: blur(6px);
      opacity: 0.6;
    }
    .fx-border-glow::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: 12px;
      background: #0b1020;
      z-index: -1;
    }
    @keyframes fx-border-glow-flow {
      to { background-position: 300% 50%; }
    }`,
  },
  {
    id: "border-dashed-flow",
    title: "Marching Ants",
    category: "Borders",
    description: "Dashed border that flows continuously — used for selections.",
    tags: ["dashed", "selection", "animated"],
    html: `<div class="fx-border-dashed-flow">Selected area</div>`,
    css: `.fx-border-dashed-flow {
      padding: 28px 40px;
      border-radius: 8px;
      color: #1f2937;
      font-weight: 600;
      background:
        repeating-linear-gradient(90deg, #8b5cf6 0, #8b5cf6 6px, transparent 6px, transparent 12px) 0 0 / 100% 2px,
        repeating-linear-gradient(90deg, #8b5cf6 0, #8b5cf6 6px, transparent 6px, transparent 12px) 0 100% / 100% 2px,
        repeating-linear-gradient(0deg, #8b5cf6 0, #8b5cf6 6px, transparent 6px, transparent 12px) 0 0 / 2px 100%,
        repeating-linear-gradient(0deg, #8b5cf6 0, #8b5cf6 6px, transparent 6px, transparent 12px) 100% 0 / 2px 100%,
        #fff;
      animation: fx-marching-ants 0.6s linear infinite;
    }
    @keyframes fx-marching-ants {
      to {
        background-position:
          12px 0,
          -12px 100%,
          0 12px,
          100% -12px,
          0 0;
      }
    }`,
  },

  // ───────────────────── MORE: MISC ─────────────────────
  {
    id: "misc-keyboard-key",
    title: "Keyboard Key",
    category: "Misc",
    description: "Realistic 3D keyboard key that depresses on click.",
    tags: ["key", "3d", "keyboard"],
    html: `<button class="fx-misc-key"><span>⌘</span></button>`,
    css: `.fx-misc-key {
      position: relative;
      width: 56px;
      height: 56px;
      border: none;
      cursor: pointer;
      background: linear-gradient(180deg, #f1f5f9, #cbd5e1);
      border-radius: 10px;
      box-shadow:
        0 3px 0 #94a3b8,
        0 4px 6px rgba(0,0,0,0.15),
        inset 0 1px 0 rgba(255,255,255,0.8);
      font-size: 24px;
      font-weight: 600;
      color: #475569;
      transition: transform 0.06s ease, box-shadow 0.06s ease;
    }
    .fx-misc-key:hover {
      background: linear-gradient(180deg, #fff, #e2e8f0);
    }
    .fx-misc-key:active {
      transform: translateY(3px);
      box-shadow:
        0 0 0 #94a3b8,
        0 1px 2px rgba(0,0,0,0.15),
        inset 0 1px 0 rgba(255,255,255,0.4);
    }`,
  },
  {
    id: "misc-divider",
    title: "Animated Divider",
    category: "Misc",
    description: "Ornate divider with traveling shimmer.",
    tags: ["divider", "separator", "shimmer"],
    html: `<div class="fx-misc-divider"><span>✦</span></div>`,
    css: `.fx-misc-divider {
      position: relative;
      width: 240px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .fx-misc-divider::before,
    .fx-misc-divider::after {
      content: "";
      flex: 1;
      height: 1px;
      background: linear-gradient(90deg, transparent, #8b5cf6, transparent);
      background-size: 200% 100%;
      animation: fx-divider-shimmer 2.5s linear infinite;
    }
    .fx-misc-divider::after { animation-direction: reverse; }
    .fx-misc-divider span {
      padding: 0 12px;
      color: #8b5cf6;
      font-size: 14px;
      filter: drop-shadow(0 0 6px rgba(139,92,246,0.5));
    }
    @keyframes fx-divider-shimmer {
      0%   { background-position: 200% 50%; opacity: 0.3; }
      50%  { opacity: 1; }
      100% { background-position: -200% 50%; opacity: 0.3; }
    }`,
  },

  // ───────────────────── MORE: BUTTONS ─────────────────────
  {
    id: "btn-perspective",
    title: "Perspective Tilt",
    category: "Buttons",
    description: "Button that tilts in 3D toward the cursor with depth shadow.",
    tags: ["3d", "perspective", "cursor"],
    html: `<button class="fx-btn-perspective" onmousemove="this.style.setProperty('--rx', (40 - event.offsetY)*-0.3+'deg'); this.style.setProperty('--ry', (event.offsetX - 60)*0.3+'deg')" onmouseleave="this.style.setProperty('--rx','0deg'); this.style.setProperty('--ry','0deg')">Tilt</button>`,
    css: `.fx-btn-perspective {
      padding: 14px 36px;
      font-size: 15px;
      font-weight: 700;
      color: #fff;
      background: linear-gradient(135deg, #f97316, #ec4899);
      border: none;
      border-radius: 12px;
      cursor: pointer;
      transform: perspective(600px) rotateX(var(--rx, 0)) rotateY(var(--ry, 0));
      transition: transform 0.15s ease-out, box-shadow 0.15s ease;
      box-shadow: 0 8px 20px -8px rgba(249, 115, 22, 0.6);
      transform-style: preserve-3d;
    }
    .fx-btn-perspective:hover {
      box-shadow: 0 18px 35px -12px rgba(236, 72, 153, 0.7);
    }`,
  },

  // ───────────────────── MORE: LOADERS ─────────────────────
  {
    id: "loader-bouncing",
    title: "Bouncing Ball",
    category: "Loaders",
    description: "A ball bounces with a shadow that scales with the height.",
    tags: ["bounce", "ball", "shadow"],
    html: `<div class="fx-loader-bouncing">
      <div class="fx-loader-bouncing-ball"></div>
      <div class="fx-loader-bouncing-shadow"></div>
    </div>`,
    css: `.fx-loader-bouncing {
      position: relative;
      width: 60px;
      height: 60px;
    }
    .fx-loader-bouncing-ball {
      position: absolute;
      top: 0;
      left: 50%;
      width: 18px;
      height: 18px;
      margin-left: -9px;
      border-radius: 50%;
      background: linear-gradient(135deg, #8b5cf6, #ec4899);
      animation: fx-ball-bounce 0.9s cubic-bezier(0.5, 0.05, 1, 0.5) infinite alternate;
    }
    .fx-loader-bouncing-shadow {
      position: absolute;
      bottom: 0;
      left: 50%;
      width: 24px;
      height: 6px;
      margin-left: -12px;
      border-radius: 50%;
      background: rgba(139, 92, 246, 0.3);
      filter: blur(3px);
      animation: fx-ball-shadow 0.9s cubic-bezier(0.5, 0.05, 1, 0.5) infinite alternate;
    }
    @keyframes fx-ball-bounce {
      0%   { transform: translateY(0); }
      100% { transform: translateY(36px); }
    }
    @keyframes fx-ball-shadow {
      0%   { transform: scale(1.5); opacity: 0.3; }
      100% { transform: scale(0.6); opacity: 0.6; }
    }`,
  },

  // ───────────────────── MORE: TEXT ─────────────────────
  {
    id: "text-reveal-mask",
    title: "Mask Reveal",
    category: "Text",
    description: "Letters reveal through a clip-path that sweeps across.",
    tags: ["reveal", "mask", "clip"],
    stageClassName: "fx-stage-dark",
    html: `<h2 class="fx-text-reveal-mask" data-text="REVEAL">REVEAL</h2>`,
    css: `.fx-stage-dark { background: #0b1020; }
    .fx-text-reveal-mask {
      position: relative;
      margin: 0;
      font-size: 56px;
      font-weight: 900;
      letter-spacing: 4px;
      color: rgba(255,255,255,0.1);
    }
    .fx-text-reveal-mask::before {
      content: attr(data-text);
      position: absolute;
      inset: 0;
      color: #fff;
      background: linear-gradient(90deg, #8b5cf6, #ec4899, #f59e0b);
      -webkit-background-clip: text;
      background-clip: text;
      -webkit-text-fill-color: transparent;
      clip-path: inset(0 100% 0 0);
      animation: fx-mask-reveal 2.5s ease-in-out infinite;
    }
    @keyframes fx-mask-reveal {
      0%, 100% { clip-path: inset(0 100% 0 0); }
      50%      { clip-path: inset(0 0 0 0); }
    }`,
  },

  // ───────────────────── MORE: HOVER ─────────────────────
  {
    id: "hover-stuck",
    title: "Stuck Note",
    category: "Hover",
    description: "Card lifts off and tilts like a sticky note on hover.",
    tags: ["paper", "tilt", "skeuomorphic"],
    html: `<div class="fx-hover-stuck">
      <span class="fx-hover-stuck-pin"></span>
      <p>Stuck!</p>
    </div>`,
    css: `.fx-hover-stuck {
      position: relative;
      width: 160px;
      height: 120px;
      padding: 24px;
      background: #fde047;
      color: #1f2937;
      border-radius: 4px;
      cursor: pointer;
      transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease;
      box-shadow:
        0 1px 1px rgba(0,0,0,0.15),
        0 10px 20px -10px rgba(0,0,0,0.25);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 18px;
    }
    .fx-hover-stuck:hover {
      transform: translateY(-6px) rotate(-3deg);
      box-shadow:
        0 1px 1px rgba(0,0,0,0.15),
        0 25px 30px -10px rgba(0,0,0,0.3);
    }
    .fx-hover-stuck-pin {
      position: absolute;
      top: 8px;
      left: 50%;
      transform: translateX(-50%);
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: radial-gradient(circle at 30% 30%, #fca5a5, #dc2626);
      box-shadow: 0 2px 4px rgba(0,0,0,0.3);
    }`,
  },

  // ───────────────────── MORE: CARDS ─────────────────────
  {
    id: "card-stack-3d",
    title: "3D Card Stack",
    category: "Cards",
    description: "Stacked cards that fan out on hover with depth.",
    tags: ["3d", "stack", "depth"],
    html: `<div class="fx-card-stack">
      <div class="fx-card-stack-card fx-card-stack-back"></div>
      <div class="fx-card-stack-card fx-card-stack-mid"></div>
      <div class="fx-card-stack-card fx-card-stack-front">
        <strong>Hover</strong>
        <span>to fan out</span>
      </div>
    </div>`,
    css: `.fx-card-stack {
      position: relative;
      width: 200px;
      height: 130px;
      cursor: pointer;
    }
    .fx-card-stack-card {
      position: absolute;
      inset: 0;
      border-radius: 12px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
      backface-visibility: hidden;
    }
    .fx-card-stack-back {
      background: linear-gradient(135deg, #a855f7, #6366f1);
      transform: translateY(8px) scale(0.94);
      z-index: 1;
    }
    .fx-card-stack-mid {
      background: linear-gradient(135deg, #ec4899, #a855f7);
      transform: translateY(4px) scale(0.97);
      z-index: 2;
    }
    .fx-card-stack-front {
      background: linear-gradient(135deg, #f59e0b, #ec4899);
      color: #fff;
      z-index: 3;
      box-shadow: 0 12px 25px -10px rgba(236, 72, 153, 0.5);
    }
    .fx-card-stack-front strong {
      font-size: 18px;
      font-weight: 700;
    }
    .fx-card-stack-front span {
      font-size: 11px;
      opacity: 0.85;
    }
    .fx-card-stack:hover .fx-card-stack-back {
      transform: translateX(-60px) translateY(8px) rotate(-8deg);
    }
    .fx-card-stack:hover .fx-card-stack-mid {
      transform: translateX(0) translateY(4px) rotate(0);
    }
    .fx-card-stack:hover .fx-card-stack-front {
      transform: translateX(60px) rotate(8deg);
    }`,
  },

  // ───────────────────── MORE: LOADERS ─────────────────────
  {
    id: "loader-hexagon",
    title: "Hexagon Pulse",
    category: "Loaders",
    description: "Six hexagonal dots pulse in sequence using clip-path.",
    tags: ["hexagon", "pulse", "geometric"],
    html: `<div class="fx-loader-hexagon">
      <span></span><span></span><span></span>
      <span></span><span></span><span></span>
    </div>`,
    css: `.fx-loader-hexagon {
      display: inline-flex;
      gap: 8px;
    }
    .fx-loader-hexagon span {
      width: 16px;
      height: 18px;
      background: linear-gradient(180deg, #10b981, #06b6d4);
      clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
      animation: fx-hex-pulse 1.4s ease-in-out infinite;
    }
    .fx-loader-hexagon span:nth-child(2) { animation-delay: 0.15s; background: linear-gradient(180deg, #06b6d4, #8b5cf6); }
    .fx-loader-hexagon span:nth-child(3) { animation-delay: 0.3s; background: linear-gradient(180deg, #8b5cf6, #ec4899); }
    .fx-loader-hexagon span:nth-child(4) { animation-delay: 0.45s; background: linear-gradient(180deg, #ec4899, #f59e0b); }
    .fx-loader-hexagon span:nth-child(5) { animation-delay: 0.6s; background: linear-gradient(180deg, #f59e0b, #10b981); }
    .fx-loader-hexagon span:nth-child(6) { animation-delay: 0.75s; }
    @keyframes fx-hex-pulse {
      0%, 100% { transform: scale(0.7); opacity: 0.4; }
      50%      { transform: scale(1.1); opacity: 1; }
    }`,
  },

  // ───────────────────── MORE: FORMS ─────────────────────
  {
    id: "form-range-glow",
    title: "Glow Range Slider",
    category: "Forms",
    description: "Range slider with a glowing thumb and gradient track.",
    tags: ["slider", "range", "input"],
    html: `<input type="range" value="60" min="0" max="100" class="fx-form-range" />`,
    css: `.fx-form-range {
      -webkit-appearance: none;
      appearance: none;
      width: 240px;
      height: 6px;
      border-radius: 999px;
      background: linear-gradient(90deg, #8b5cf6, #ec4899, #f59e0b);
      outline: none;
      cursor: pointer;
    }
    .fx-form-range::-webkit-slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: #fff;
      border: 2px solid #ec4899;
      box-shadow: 0 0 0 4px rgba(236, 72, 153, 0.15), 0 0 16px rgba(236, 72, 153, 0.6);
      transition: transform 0.15s ease, box-shadow 0.15s ease;
    }
    .fx-form-range::-webkit-slider-thumb:hover {
      transform: scale(1.15);
      box-shadow: 0 0 0 6px rgba(236, 72, 153, 0.2), 0 0 24px rgba(236, 72, 153, 0.8);
    }
    .fx-form-range::-moz-range-thumb {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: #fff;
      border: 2px solid #ec4899;
      box-shadow: 0 0 16px rgba(236, 72, 153, 0.6);
      cursor: pointer;
    }`,
  },

  // ───────────────────── MORE: MISC ─────────────────────
  {
    id: "misc-qr-scanner",
    title: "QR Scanner Line",
    category: "Misc",
    description: "A scanning line that sweeps across like a QR reader.",
    tags: ["scanner", "qr", "scan"],
    stageClassName: "fx-stage-dark",
    html: `<div class="fx-misc-qr-scanner">
      <div class="fx-misc-qr-scanner-line"></div>
      <div class="fx-misc-qr-scanner-corners">
        <span></span><span></span><span></span><span></span>
      </div>
    </div>`,
    css: `.fx-stage-dark { background: #0b1020; }
    .fx-misc-qr-scanner {
      position: relative;
      width: 160px;
      height: 160px;
      overflow: hidden;
      border-radius: 8px;
    }
    .fx-misc-qr-scanner-line {
      position: absolute;
      left: 0;
      right: 0;
      height: 2px;
      background: linear-gradient(90deg, transparent, #10b981, #22d3ee, #10b981, transparent);
      box-shadow: 0 0 12px rgba(16, 185, 129, 0.8), 0 0 24px rgba(34, 211, 238, 0.5);
      animation: fx-qr-scan 2s ease-in-out infinite;
    }
    @keyframes fx-qr-scan {
      0%, 100% { top: 0; }
      50%      { top: calc(100% - 2px); }
    }
    .fx-misc-qr-scanner-corners span {
      position: absolute;
      width: 18px;
      height: 18px;
      border: 2px solid #10b981;
    }
    .fx-misc-qr-scanner-corners span:nth-child(1) {
      top: 0; left: 0;
      border-right: none; border-bottom: none;
    }
    .fx-misc-qr-scanner-corners span:nth-child(2) {
      top: 0; right: 0;
      border-left: none; border-bottom: none;
    }
    .fx-misc-qr-scanner-corners span:nth-child(3) {
      bottom: 0; left: 0;
      border-right: none; border-top: none;
    }
    .fx-misc-qr-scanner-corners span:nth-child(4) {
      bottom: 0; right: 0;
      border-left: none; border-top: none;
    }`,
  },

  // ───────────────────── MORE: BUTTONS ─────────────────────
  {
    id: "btn-gradient-border-hover",
    title: "Gradient Border Hover",
    category: "Buttons",
    description: "Border that morphs from solid to gradient on hover.",
    tags: ["border", "gradient", "hover"],
    html: `<button class="fx-btn-gradient-border-hover">Continue</button>`,
    css: `.fx-btn-gradient-border-hover {
      position: relative;
      padding: 13px 32px;
      font-size: 15px;
      font-weight: 600;
      color: #1f2937;
      background: #fff;
      border: 2px solid #1f2937;
      border-radius: 10px;
      cursor: pointer;
      isolation: isolate;
      transition: color 0.3s ease, border-color 0.3s ease;
    }
    .fx-btn-gradient-border-hover::before {
      content: "";
      position: absolute;
      inset: -2px;
      border-radius: 12px;
      background: linear-gradient(135deg, #8b5cf6, #ec4899, #f59e0b);
      background-size: 200% 200%;
      z-index: -1;
      opacity: 0;
      transition: opacity 0.3s ease;
      animation: fx-gbh-shift 3s linear infinite;
    }
    .fx-btn-gradient-border-hover::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: 8px;
      background: #fff;
      z-index: -1;
    }
    .fx-btn-gradient-border-hover:hover {
      color: #8b5cf6;
      border-color: transparent;
    }
    .fx-btn-gradient-border-hover:hover::before {
      opacity: 1;
    }
    @keyframes fx-gbh-shift {
      to { background-position: 200% 50%; }
    }`,
  },

  // ───────────────────── MORE: LOADERS ─────────────────────
  {
    id: "loader-battery",
    title: "Battery Charge",
    category: "Loaders",
    description: "A battery icon that fills up like it's charging.",
    tags: ["battery", "fill", "icon"],
    html: `<div class="fx-loader-battery">
      <div class="fx-loader-battery-body">
        <div class="fx-loader-battery-fill"></div>
      </div>
      <div class="fx-loader-battery-tip"></div>
    </div>`,
    css: `.fx-loader-battery {
      display: inline-flex;
      align-items: center;
      gap: 2px;
    }
    .fx-loader-battery-body {
      width: 44px;
      height: 22px;
      border: 2px solid #1f2937;
      border-radius: 4px;
      padding: 2px;
      position: relative;
      overflow: hidden;
      background: #fff;
    }
    .fx-loader-battery-fill {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #10b981, #34d399);
      border-radius: 2px;
      animation: fx-battery-charge 2s ease-in-out infinite;
    }
    .fx-loader-battery-tip {
      width: 3px;
      height: 10px;
      background: #1f2937;
      border-radius: 0 2px 2px 0;
    }
    @keyframes fx-battery-charge {
      0%   { width: 0%;   background: linear-gradient(90deg, #ef4444, #f87171); }
      50%  { width: 60%;  background: linear-gradient(90deg, #f59e0b, #fbbf24); }
      100% { width: 100%; background: linear-gradient(90deg, #10b981, #34d399); }
    }`,
  },

  // ───────────────────── MORE: TEXT ─────────────────────
  {
    id: "text-fade-cycle",
    title: "Fade Word Cycle",
    category: "Text",
    description: "Word that cycles through a list with smooth fade.",
    tags: ["fade", "cycle", "rotating"],
    stageClassName: "fx-stage-dark",
    html: `<h2 class="fx-text-fade-cycle">
      <span>I build</span>
      <span class="fx-text-fade-cycle-words">
        <span style="--i:0">interfaces</span>
        <span style="--i:1">experiences</span>
        <span style="--i:2">animations</span>
      </span>
    </h2>`,
    css: `.fx-stage-dark { background: #0b1020; }
    .fx-text-fade-cycle {
      margin: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      font-size: 36px;
      font-weight: 800;
      color: #94a3b8;
      text-align: center;
    }
    .fx-text-fade-cycle-words {
      position: relative;
      height: 1.2em;
      width: 100%;
      display: block;
    }
    .fx-text-fade-cycle-words span {
      position: absolute;
      top: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 100%;
      background: linear-gradient(90deg, #8b5cf6, #ec4899, #f59e0b);
      -webkit-background-clip: text;
      background-clip: text;
      -webkit-text-fill-color: transparent;
      opacity: 0;
      animation: fx-fade-cycle 6s linear infinite;
      animation-delay: calc(var(--i) * 2s);
    }
    @keyframes fx-fade-cycle {
      0%, 33%, 100% { opacity: 0; transform: translateX(-50%) translateY(15px); }
      8%, 25%       { opacity: 1; transform: translateX(-50%) translateY(0); }
    }`,
  },

  // ───────────────────── MORE: HOVER ─────────────────────
  {
    id: "hover-water",
    title: "Water Ripple",
    category: "Hover",
    description: "Ripple emanates from the click point on hover.",
    tags: ["water", "ripple", "click"],
    html: `<button class="fx-hover-water">Click me</button>`,
    css: `.fx-hover-water {
      position: relative;
      padding: 14px 36px;
      font-size: 15px;
      font-weight: 600;
      color: #fff;
      background: linear-gradient(135deg, #06b6d4, #0ea5e9);
      border: none;
      border-radius: 999px;
      cursor: pointer;
      overflow: hidden;
      isolation: isolate;
    }
    .fx-hover-water::before {
      content: "";
      position: absolute;
      top: 50%;
      left: 50%;
      width: 0;
      height: 0;
      background: rgba(255, 255, 255, 0.4);
      border-radius: 50%;
      transform: translate(-50%, -50%);
      transition: width 0.6s ease, height 0.6s ease;
      z-index: -1;
    }
    .fx-hover-water:hover::before {
      width: 250%;
      height: 600%;
    }
    .fx-hover-water:active::before {
      transition: 0s;
      width: 0;
      height: 0;
    }`,
  },

  // ───────────────────── MORE: BUTTONS ─────────────────────
  {
    id: "btn-jelly",
    title: "Jelly Bounce",
    category: "Buttons",
    description: "Button wobbles like jelly when clicked.",
    tags: ["jelly", "wobble", "spring"],
    html: `<button class="fx-btn-jelly">Wobble</button>`,
    css: `.fx-btn-jelly {
      padding: 14px 36px;
      font-size: 15px;
      font-weight: 700;
      color: #fff;
      background: linear-gradient(135deg, #f472b6, #ec4899);
      border: none;
      border-radius: 14px;
      cursor: pointer;
      transform-origin: 50% 80%;
      box-shadow: 0 8px 20px -8px rgba(236, 72, 153, 0.6);
    }
    .fx-btn-jelly:hover { background: linear-gradient(135deg, #f9a8d4, #f472b6); }
    .fx-btn-jelly:active {
      animation: fx-jelly-wobble 0.5s ease-out;
    }
    @keyframes fx-jelly-wobble {
      0%, 100% { transform: scale(1, 1); }
      30%      { transform: scale(1.25, 0.75); }
      50%      { transform: scale(0.85, 1.15); }
      70%      { transform: scale(1.1, 0.9); }
      85%      { transform: scale(0.95, 1.05); }
    }`,
  },

  // ───────────────────── MORE: LOADERS ─────────────────────
  {
    id: "loader-progress-bar",
    title: "Progress Bar",
    category: "Loaders",
    description: "Indeterminate progress bar with shimmer overlay.",
    tags: ["progress", "bar", "shimmer"],
    html: `<div class="fx-loader-progress-bar"><span></span></div>`,
    css: `.fx-loader-progress-bar {
      width: 220px;
      height: 6px;
      background: #e5e7eb;
      border-radius: 999px;
      overflow: hidden;
      position: relative;
    }
    .fx-loader-progress-bar span {
      position: absolute;
      top: 0;
      left: -40%;
      width: 40%;
      height: 100%;
      border-radius: 999px;
      background: linear-gradient(
        90deg,
        transparent,
        #8b5cf6,
        #ec4899,
        transparent
      );
      animation: fx-progress-slide 1.4s ease-in-out infinite;
    }
    @keyframes fx-progress-slide {
      0%   { left: -40%; }
      100% { left: 100%; }
    }`,
  },

  // ───────────────────── MORE: TEXT ─────────────────────
  {
    id: "text-marker",
    title: "Marker Highlight",
    category: "Text",
    description: "Highlight that draws across text like a marker pen.",
    tags: ["highlight", "marker", "draw"],
    html: `<h2 class="fx-text-marker"><span>important</span> idea</h2>`,
    css: `.fx-text-marker {
      margin: 0;
      font-size: 44px;
      font-weight: 800;
      color: #1f2937;
    }
    .fx-text-marker span {
      position: relative;
      display: inline-block;
      z-index: 1;
    }
    .fx-text-marker span::before {
      content: "";
      position: absolute;
      left: -4px;
      right: -4px;
      bottom: 4px;
      height: 18px;
      background: linear-gradient(90deg, #fde047, #fbbf24);
      z-index: -1;
      border-radius: 3px;
      transform: scaleX(0);
      transform-origin: left;
      animation: fx-marker-draw 2.5s ease-in-out infinite;
    }
    @keyframes fx-marker-draw {
      0%, 100% { transform: scaleX(0); transform-origin: left; }
      40%      { transform: scaleX(1); transform-origin: left; }
      60%      { transform: scaleX(1); transform-origin: right; }
      100%     { transform: scaleX(0); transform-origin: right; }
    }`,
  },

  // ───────────────────── MORE: MISC ─────────────────────
  {
    id: "misc-toggle-switch",
    title: "Minimal Toggle",
    category: "Forms",
    description: "Clean minimal toggle switch with smooth thumb slide.",
    tags: ["toggle", "switch", "minimal"],
    html: `<label class="fx-misc-toggle-switch">
      <input type="checkbox">
      <span class="fx-misc-toggle-track">
        <span class="fx-misc-toggle-thumb"></span>
      </span>
    </label>`,
    css: `.fx-misc-toggle-switch {
      display: inline-block;
      cursor: pointer;
    }
    .fx-misc-toggle-switch input { display: none; }
    .fx-misc-toggle-track {
      display: inline-block;
      width: 44px;
      height: 24px;
      border-radius: 999px;
      background: #d1d5db;
      position: relative;
      transition: background 0.25s ease;
    }
    .fx-misc-toggle-thumb {
      position: absolute;
      top: 2px;
      left: 2px;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: #fff;
      box-shadow: 0 1px 3px rgba(0,0,0,0.2);
      transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .fx-misc-toggle-switch input:checked + .fx-misc-toggle-track {
      background: #10b981;
    }
    .fx-misc-toggle-switch input:checked + .fx-misc-toggle-track .fx-misc-toggle-thumb {
      transform: translateX(20px);
    }`,
  },

  // ───────────────────── MORE: CARDS ─────────────────────
  {
    id: "card-pricing",
    title: "Pricing Card Hover",
    category: "Cards",
    description: "Pricing tier that lifts and glows on hover with CTA emphasis.",
    tags: ["pricing", "card", "lift"],
    html: `<div class="fx-card-pricing">
      <span class="fx-card-pricing-tag">PRO</span>
      <div class="fx-card-pricing-price">$9<span>/mo</span></div>
      <ul>
        <li>Unlimited projects</li>
        <li>Priority support</li>
        <li>Custom branding</li>
      </ul>
      <button>Choose Pro</button>
    </div>`,
    css: `.fx-card-pricing {
      width: 220px;
      padding: 24px;
      border-radius: 16px;
      background: #fff;
      border: 1px solid #e5e7eb;
      box-shadow: 0 4px 12px rgba(0,0,0,0.06);
      transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease;
      cursor: pointer;
      color: #1f2937;
    }
    .fx-card-pricing:hover {
      transform: translateY(-8px);
      box-shadow: 0 24px 40px -12px rgba(139, 92, 246, 0.25);
    }
    .fx-card-pricing-tag {
      display: inline-block;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 1px;
      padding: 3px 10px;
      border-radius: 999px;
      background: linear-gradient(135deg, #8b5cf6, #ec4899);
      color: #fff;
    }
    .fx-card-pricing-price {
      font-size: 40px;
      font-weight: 800;
      margin: 12px 0 16px;
      color: #111827;
    }
    .fx-card-pricing-price span {
      font-size: 14px;
      font-weight: 500;
      color: #6b7280;
    }
    .fx-card-pricing ul {
      list-style: none;
      padding: 0;
      margin: 0 0 20px;
      font-size: 13px;
      color: #4b5563;
    }
    .fx-card-pricing li {
      padding: 4px 0;
    }
    .fx-card-pricing li::before {
      content: "✓ ";
      color: #10b981;
      font-weight: 700;
    }
    .fx-card-pricing button {
      width: 100%;
      padding: 10px;
      border: none;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 600;
      color: #fff;
      background: #1f2937;
      cursor: pointer;
      transition: background 0.2s ease;
    }
    .fx-card-pricing:hover button {
      background: linear-gradient(135deg, #8b5cf6, #ec4899);
    }`,
  },

  // ───────────────────── MORE: TEXT ─────────────────────
  {
    id: "text-typing-rotator",
    title: "Typed Rotator",
    category: "Text",
    description: "Multiple words typed out and erased in sequence.",
    tags: ["typing", "rotator", "animated"],
    stageClassName: "fx-stage-dark",
    html: `<div class="fx-text-typing-rotator">
      <span class="fx-text-typing-rotator-text"></span><span class="fx-text-typing-rotator-cursor">|</span>
    </div>`,
    css: `.fx-stage-dark { background: #0b1020; }
    .fx-text-typing-rotator {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      font-size: 32px;
      font-weight: 700;
      color: #fff;
      font-family: ui-monospace, monospace;
    }
    .fx-text-typing-rotator-text {
      background: linear-gradient(90deg, #8b5cf6, #ec4899, #f59e0b);
      -webkit-background-clip: text;
      background-clip: text;
      -webkit-text-fill-color: transparent;
      animation: fx-typing-cycle 8s steps(1) infinite;
    }
    .fx-text-typing-rotator-cursor {
      color: #22d3ee;
      animation: fx-typing-caret 0.8s step-end infinite;
    }
    /* Cycles through 4 words */
    @keyframes fx-typing-cycle {
      0%   { width: 0ch; }
      /* "design" */
      4%   { width: 0ch; }
      20%  { width: 6ch; }
      25%  { width: 6ch; }
      /* erase */
      29%  { width: 0ch; }
      /* "code" */
      33%  { width: 0ch; }
      45%  { width: 4ch; }
      50%  { width: 4ch; }
      54%  { width: 0ch; }
      /* "ship" */
      58%  { width: 0ch; }
      70%  { width: 4ch; }
      75%  { width: 4ch; }
      79%  { width: 0ch; }
      /* "iterate" */
      83%  { width: 0ch; }
      95%  { width: 8ch; }
      100% { width: 0ch; }
    }
    /* Set the text via gradient-position trick — using overflow hidden */
    .fx-text-typing-rotator-text {
      display: inline-block;
      overflow: hidden;
      white-space: nowrap;
      vertical-align: bottom;
      width: 0;
      /* Visual content — fallback */
      position: relative;
    }
    .fx-text-typing-rotator-text::before {
      content: "design / code / ship / iterate";
      visibility: visible;
    }
    @keyframes fx-typing-caret {
      50% { opacity: 0; }
    }`,
  },

  // ───────────────────── MORE: HOVER ─────────────────────
  {
    id: "hover-button-stack",
    title: "Stack Reveal",
    category: "Hover",
    description: "Hover reveals stacked layers underneath like a paper stack.",
    tags: ["stack", "layers", "reveal"],
    html: `<div class="fx-hover-stack">
      <div class="fx-hover-stack-layer fx-hover-stack-back"></div>
      <div class="fx-hover-stack-layer fx-hover-stack-mid"></div>
      <div class="fx-hover-stack-front">Hover</div>
    </div>`,
    css: `.fx-hover-stack {
      position: relative;
      width: 200px;
      height: 120px;
      cursor: pointer;
    }
    .fx-hover-stack-layer,
    .fx-hover-stack-front {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 12px;
      font-weight: 700;
      color: #fff;
      transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .fx-hover-stack-back {
      background: #6366f1;
      transform: translate(8px, 8px);
      z-index: 1;
    }
    .fx-hover-stack-mid {
      background: #8b5cf6;
      transform: translate(4px, 4px);
      z-index: 2;
    }
    .fx-hover-stack-front {
      background: linear-gradient(135deg, #ec4899, #f59e0b);
      z-index: 3;
      box-shadow: 0 8px 20px -8px rgba(236, 72, 153, 0.5);
    }
    .fx-hover-stack:hover .fx-hover-stack-back {
      transform: translate(20px, 20px) rotate(-4deg);
    }
    .fx-hover-stack:hover .fx-hover-stack-mid {
      transform: translate(10px, 10px) rotate(-2deg);
    }
    .fx-hover-stack:hover .fx-hover-stack-front {
      transform: translate(0, 0) rotate(0);
    }`,
  },

  // ───────────────────── MORE: MISC ─────────────────────
  {
    id: "misc-avatar-stack",
    title: "Avatar Stack",
    category: "Misc",
    description: "Stacked avatars that fan out on hover with +N overflow.",
    tags: ["avatar", "stack", "users"],
    html: `<div class="fx-misc-avatar-stack">
      <span style="--i:0">A</span>
      <span style="--i:1">B</span>
      <span style="--i:2">C</span>
      <span style="--i:3">D</span>
      <span class="fx-misc-avatar-stack-more">+5</span>
    </div>`,
    css: `.fx-misc-avatar-stack {
      display: inline-flex;
      align-items: center;
      padding-left: 8px;
    }
    .fx-misc-avatar-stack span {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 13px;
      font-weight: 700;
      color: #fff;
      border: 2px solid #fff;
      margin-left: -10px;
      transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
      box-shadow: 0 2px 6px rgba(0,0,0,0.15);
    }
    .fx-misc-avatar-stack span:nth-child(1) { background: #8b5cf6; }
    .fx-misc-avatar-stack span:nth-child(2) { background: #ec4899; }
    .fx-misc-avatar-stack span:nth-child(3) { background: #f59e0b; }
    .fx-misc-avatar-stack span:nth-child(4) { background: #10b981; }
    .fx-misc-avatar-stack-more {
      background: #1f2937 !important;
      font-size: 11px;
    }
    .fx-misc-avatar-stack:hover span {
      transform: translateX(calc(var(--i) * 4px));
    }
    .fx-misc-avatar-stack:hover span:nth-child(5) {
      transform: translateX(20px);
    }`,
  },

  // ───────────────────── MORE: LOADERS ─────────────────────
  {
    id: "loader-book",
    title: "Book Flip",
    category: "Loaders",
    description: "A book whose pages flip continuously in 3D.",
    tags: ["book", "3d", "flip"],
    html: `<div class="fx-loader-book">
      <div class="fx-loader-book-page"></div>
      <div class="fx-loader-book-page"></div>
      <div class="fx-loader-book-page"></div>
      <div class="fx-loader-book-page"></div>
    </div>`,
    css: `.fx-loader-book {
      position: relative;
      width: 50px;
      height: 36px;
      perspective: 200px;
    }
    .fx-loader-book-page {
      position: absolute;
      inset: 0;
      background: linear-gradient(90deg, #8b5cf6, #ec4899);
      transform-origin: left center;
      transform-style: preserve-3d;
      animation: fx-book-flip 2s ease-in-out infinite;
      border-radius: 0 4px 4px 0;
    }
    .fx-loader-book-page:nth-child(2) { animation-delay: 0.25s; opacity: 0.85; }
    .fx-loader-book-page:nth-child(3) { animation-delay: 0.5s; opacity: 0.7; }
    .fx-loader-book-page:nth-child(4) { animation-delay: 0.75s; opacity: 0.55; }
    @keyframes fx-book-flip {
      0%, 100% { transform: rotateY(0deg); }
      50%      { transform: rotateY(-160deg); }
    }`,
  },

  // ───────────────────── MORE: TEXT ─────────────────────
  {
    id: "text-3d-cube",
    title: "3D Rotating Cube",
    category: "Text",
    description: "Letters orbit as if on the faces of a 3D cube.",
    tags: ["3d", "cube", "letters"],
    stageClassName: "fx-stage-dark",
    html: `<div class="fx-text-3d-cube-scene">
      <div class="fx-text-3d-cube">
        <span class="fx-text-3d-cube-face fx-text-3d-cube-front">CSS</span>
        <span class="fx-text-3d-cube-face fx-text-3d-cube-back">FX</span>
        <span class="fx-text-3d-cube-face fx-text-3d-cube-right">VIBES</span>
        <span class="fx-text-3d-cube-face fx-text-3d-cube-left">DESIGN</span>
      </div>
    </div>`,
    css: `.fx-stage-dark { background: #0b1020; }
    .fx-text-3d-cube-scene {
      width: 100px;
      height: 40px;
      perspective: 400px;
    }
    .fx-text-3d-cube {
      position: relative;
      width: 100%;
      height: 100%;
      transform-style: preserve-3d;
      animation: fx-cube-rotate 8s linear infinite;
    }
    .fx-text-3d-cube-face {
      position: absolute;
      width: 100px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      font-weight: 800;
      color: #fff;
      background: linear-gradient(135deg, #8b5cf6, #ec4899);
      border: 1px solid rgba(255,255,255,0.2);
    }
    .fx-text-3d-cube-front  { transform: translateZ(50px); }
    .fx-text-3d-cube-back   { transform: rotateY(180deg) translateZ(50px); }
    .fx-text-3d-cube-right  { transform: rotateY(90deg) translateZ(50px); }
    .fx-text-3d-cube-left   { transform: rotateY(-90deg) translateZ(50px); }
    @keyframes fx-cube-rotate {
      0%   { transform: rotateY(0deg) rotateX(-10deg); }
      100% { transform: rotateY(360deg) rotateX(-10deg); }
    }`,
  },

  // ───────────────────── MORE: CARDS ─────────────────────
  {
    id: "card-magnetic",
    title: "Magnetic Pull",
    category: "Cards",
    description: "Card gently follows the cursor like a magnet.",
    tags: ["magnetic", "cursor", "interactive"],
    html: `<div class="fx-card-magnetic" onmousemove="this.style.setProperty('--rx', (50 - event.offsetY)*0.4+'deg'); this.style.setProperty('--ry', (event.offsetX - 100)*0.4+'deg')" onmouseleave="this.style.setProperty('--rx','0deg'); this.style.setProperty('--ry','0deg')">
      <span class="fx-card-magnetic-label">HOVER</span>
      <strong>Magnetic</strong>
    </div>`,
    css: `.fx-card-magnetic {
      width: 200px;
      height: 130px;
      padding: 24px;
      border-radius: 16px;
      background: linear-gradient(135deg, #0b1020, #1e1b4b);
      color: #fff;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 6px;
      transform: perspective(800px) rotateX(var(--rx, 0)) rotateY(var(--ry, 0));
      transition: transform 0.2s ease-out;
      box-shadow: 0 18px 35px -12px rgba(139, 92, 246, 0.5);
      border: 1px solid rgba(139, 92, 246, 0.3);
      transform-style: preserve-3d;
    }
    .fx-card-magnetic-label {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 2px;
      color: #8b5cf6;
    }
    .fx-card-magnetic strong {
      font-size: 20px;
      background: linear-gradient(90deg, #8b5cf6, #ec4899);
      -webkit-background-clip: text;
      background-clip: text;
      -webkit-text-fill-color: transparent;
    }`,
  },

  // ───────────────────── MORE: MISC ─────────────────────
  {
    id: "misc-toggle-group",
    title: "Segmented Control",
    category: "Forms",
    description: "iOS-style segmented toggle with sliding indicator.",
    tags: ["segmented", "toggle", "ios"],
    html: `<div class="fx-misc-segmented">
      <input type="radio" name="seg" id="seg1" checked>
      <label for="seg1">Day</label>
      <input type="radio" name="seg" id="seg2">
      <label for="seg2">Week</label>
      <input type="radio" name="seg" id="seg3">
      <label for="seg3">Month</label>
      <span class="fx-misc-segmented-slider"></span>
    </div>`,
    css: `.fx-misc-segmented {
      position: relative;
      display: inline-flex;
      padding: 3px;
      background: #e5e7eb;
      border-radius: 8px;
    }
    .fx-misc-segmented input { display: none; }
    .fx-misc-segmented label {
      position: relative;
      z-index: 2;
      padding: 6px 14px;
      font-size: 13px;
      font-weight: 600;
      color: #6b7280;
      cursor: pointer;
      border-radius: 6px;
      transition: color 0.25s ease;
    }
    .fx-misc-segmented input:checked + label {
      color: #1f2937;
    }
    .fx-misc-segmented-slider {
      position: absolute;
      top: 3px;
      left: 3px;
      width: calc(33.33% - 2px);
      height: calc(100% - 6px);
      background: #fff;
      border-radius: 6px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.15);
      transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .fx-misc-segmented input:nth-of-type(2):checked ~ .fx-misc-segmented-slider {
      transform: translateX(100%);
    }
    .fx-misc-segmented input:nth-of-type(3):checked ~ .fx-misc-segmented-slider {
      transform: translateX(200%);
    }`,
  },

  // ───────────────────── MORE: BUTTONS ─────────────────────
  {
    id: "btn-arrow",
    title: "Arrow Slide",
    category: "Buttons",
    description: "Text slides left as an arrow slides in from the right.",
    tags: ["arrow", "slide", "hover"],
    html: `<button class="fx-btn-arrow">
      <span class="fx-btn-arrow-text">Get started</span>
      <span class="fx-btn-arrow-icon">→</span>
    </button>`,
    css: `.fx-btn-arrow {
      position: relative;
      overflow: hidden;
      padding: 14px 32px;
      font-size: 15px;
      font-weight: 600;
      color: #fff;
      background: #0f172a;
      border: 1px solid #22d3ee;
      border-radius: 10px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      isolation: isolate;
    }
    .fx-btn-arrow-text,
    .fx-btn-arrow-icon {
      transition: transform 0.35s cubic-bezier(0.6, 0, 0.4, 1);
    }
    .fx-btn-arrow-icon {
      position: absolute;
      right: -30px;
    }
    .fx-btn-arrow:hover .fx-btn-arrow-text {
      transform: translateX(-20px);
    }
    .fx-btn-arrow:hover .fx-btn-arrow-icon {
      transform: translateX(-44px);
    }`,
  },

  // ───────────────────── MORE: LOADERS ─────────────────────
  {
    id: "loader-circle-spin",
    title: "Multi-Ring Spin",
    category: "Loaders",
    description: "Three concentric rings spinning at different speeds.",
    tags: ["ring", "spin", "multi"],
    html: `<div class="fx-loader-circle-spin">
      <span class="fx-loader-circle-spin-ring"></span>
      <span class="fx-loader-circle-spin-ring"></span>
      <span class="fx-loader-circle-spin-ring"></span>
    </div>`,
    css: `.fx-loader-circle-spin {
      position: relative;
      width: 60px;
      height: 60px;
    }
    .fx-loader-circle-spin-ring {
      position: absolute;
      border-radius: 50%;
      border: 2px solid transparent;
      animation: fx-circle-spin 1.5s linear infinite;
    }
    .fx-loader-circle-spin-ring:nth-child(1) {
      inset: 0;
      border-top-color: #8b5cf6;
      border-right-color: #8b5cf6;
    }
    .fx-loader-circle-spin-ring:nth-child(2) {
      inset: 8px;
      border-top-color: #ec4899;
      border-left-color: #ec4899;
      animation-duration: 2s;
      animation-direction: reverse;
    }
    .fx-loader-circle-spin-ring:nth-child(3) {
      inset: 16px;
      border-top-color: #22d3ee;
      border-bottom-color: #22d3ee;
      animation-duration: 1s;
    }
    @keyframes fx-circle-spin {
      to { transform: rotate(360deg); }
    }`,
  },

  // ───────────────────── MORE: HOVER ─────────────────────
  {
    id: "hover-tile-3d",
    title: "3D Tile Flip",
    category: "Hover",
    description: "Tile flips in 3D revealing a different back face.",
    tags: ["3d", "flip", "tile"],
    html: `<div class="fx-hover-tile-3d">
      <div class="fx-hover-tile-3d-inner">
        <div class="fx-hover-tile-3d-front">Hover</div>
        <div class="fx-hover-tile-3d-back">Hi! 👋</div>
      </div>
    </div>`,
    css: `.fx-hover-tile-3d {
      width: 130px;
      height: 130px;
      perspective: 600px;
      cursor: pointer;
    }
    .fx-hover-tile-3d-inner {
      position: relative;
      width: 100%;
      height: 100%;
      transform-style: preserve-3d;
      transition: transform 0.7s cubic-bezier(0.4, 0.2, 0.2, 1);
    }
    .fx-hover-tile-3d:hover .fx-hover-tile-3d-inner {
      transform: rotateY(180deg);
    }
    .fx-hover-tile-3d-front,
    .fx-hover-tile-3d-back {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      color: #fff;
      border-radius: 12px;
      backface-visibility: hidden;
      font-size: 18px;
    }
    .fx-hover-tile-3d-front {
      background: linear-gradient(135deg, #8b5cf6, #ec4899);
    }
    .fx-hover-tile-3d-back {
      background: linear-gradient(135deg, #10b981, #06b6d4);
      transform: rotateY(180deg);
    }`,
  },

  // ───────────────────── MORE: TEXT ─────────────────────
  {
    id: "text-glow-pulse",
    title: "Glow Pulse",
    category: "Text",
    description: "Soft pulsing glow around a heading.",
    tags: ["glow", "pulse", "ambient"],
    stageClassName: "fx-stage-dark",
    html: `<h2 class="fx-text-glow-pulse">glow</h2>`,
    css: `.fx-stage-dark { background: #0b1020; }
    .fx-text-glow-pulse {
      margin: 0;
      font-size: 80px;
      font-weight: 900;
      letter-spacing: -2px;
      color: #fff;
      text-transform: lowercase;
      animation: fx-glow-pulse 2s ease-in-out infinite;
    }
    @keyframes fx-glow-pulse {
      0%, 100% {
        text-shadow:
          0 0 8px rgba(139, 92, 246, 0.6),
          0 0 16px rgba(139, 92, 246, 0.4),
          0 0 32px rgba(236, 72, 153, 0.3);
      }
      50% {
        text-shadow:
          0 0 16px rgba(139, 92, 246, 0.9),
          0 0 32px rgba(139, 92, 246, 0.7),
          0 0 64px rgba(236, 72, 153, 0.6),
          0 0 96px rgba(236, 72, 153, 0.4);
      }
    }`,
  },
];
