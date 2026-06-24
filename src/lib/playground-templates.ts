export interface PlaygroundTemplate {
  id: string;
  name: string;
  description: string;
  html: string;
  css: string;
  js: string;
}

export const PLAYGROUND_TEMPLATES: PlaygroundTemplate[] = [
  {
    id: "scrolltrigger-horizontal",
    name: "ScrollTrigger Cards",
    description: "A gorgeous horizontal scrolling card showcase with parallax scroll animations.",
    html: `<div class="scroll-container">
  <section class="intro-panel">
    <div class="intro-content">
      <h1 class="glow-text">GSAP Playground</h1>
      <p class="subtitle">Scroll down (or swipe) to explore the horizontal reveal</p>
      <div class="scroll-indicator">
        <span>↓</span>
      </div>
    </div>
  </section>

  <div class="horizontal-wrapper">
    <div class="horizontal-scroll">
      <div class="card card-1">
        <div class="card-glow"></div>
        <div class="card-content">
          <span class="card-num">01</span>
          <h2>Fluid Motion</h2>
          <p>Harness the physics-defying speed of GSAP animations running at a buttery-smooth 60fps.</p>
        </div>
      </div>
      
      <div class="card card-2">
        <div class="card-glow"></div>
        <div class="card-content">
          <span class="card-num">02</span>
          <h2>ScrollTrigger</h2>
          <p>Create stunning scroll-driven interfaces with pixel-perfect scrub, snapping, and pinning.</p>
        </div>
      </div>
      
      <div class="card card-3">
        <div class="card-glow"></div>
        <div class="card-content">
          <span class="card-num">03</span>
          <h2>Timeline Magic</h2>
          <p>Chain animations together seamlessly. Control delays, overlaps, and ease functions effortlessly.</p>
        </div>
      </div>

      <div class="card card-4">
        <div class="card-glow"></div>
        <div class="card-content">
          <span class="card-num">04</span>
          <h2>Endless Labs</h2>
          <p>Build, test, and preview your custom animation primitives directly inside the editor.</p>
        </div>
      </div>
    </div>
  </div>

  <section class="outro-panel">
    <h2>Ready to Create?</h2>
    <p>Tweak the HTML, CSS, or JS in the editor above to build your own masterpiece.</p>
  </section>
</div>`,
    css: `* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  background-color: #0b0f19;
  color: #f3f4f6;
  font-family: system-ui, -apple-system, sans-serif;
  overflow-x: hidden;
}

.glow-text {
  font-size: 3.5rem;
  font-weight: 800;
  letter-spacing: -0.05em;
  background: linear-gradient(135deg, #00f2fe 0%, #4facfe 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  text-shadow: 0 0 40px rgba(0, 242, 254, 0.2);
  margin-bottom: 1rem;
}

.intro-panel, .outro-panel {
  height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  padding: 2rem;
  position: relative;
  background: radial-gradient(circle at center, #151d30 0%, #0b0f19 100%);
}

.subtitle {
  color: #9ca3af;
  font-size: 1.2rem;
}

.scroll-indicator {
  margin-top: 3rem;
  font-size: 1.5rem;
  color: #00f2fe;
  animation: bounce 2s infinite;
}

@keyframes bounce {
  0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
  40% { transform: translateY(-10px); }
  60% { transform: translateY(-5px); }
}

/* Horizontal section */
.horizontal-wrapper {
  overflow: hidden;
  background-color: #080b13;
}

.horizontal-scroll {
  display: flex;
  flex-wrap: nowrap;
  width: 400vw; /* 4 panels total */
  height: 100vh;
}

.card {
  width: 100vw;
  height: 100vh;
  flex-shrink: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  overflow: hidden;
}

.card-1 { background: radial-gradient(circle at bottom right, #111a2e, #080b13); }
.card-2 { background: radial-gradient(circle at bottom left, #1c152a, #080b13); }
.card-3 { background: radial-gradient(circle at top right, #0e2023, #080b13); }
.card-4 { background: radial-gradient(circle at top left, #1d1c13, #080b13); }

.card-content {
  max-width: 460px;
  padding: 3rem;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(16px);
  border-radius: 24px;
  position: relative;
  z-index: 10;
  box-shadow: 0 30px 60px rgba(0, 0, 0, 0.4);
}

.card-glow {
  position: absolute;
  width: 250px;
  height: 250px;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.15;
  z-index: 1;
}

.card-1 .card-glow { background: #00f2fe; top: 20%; left: 20%; }
.card-2 .card-glow { background: #bf5af2; bottom: 20%; right: 20%; }
.card-3 .card-glow { background: #30d158; top: 10%; right: 30%; }
.card-4 .card-glow { background: #ffd60a; bottom: 10%; left: 30%; }

.card-num {
  font-size: 1.2rem;
  font-weight: 700;
  color: #00f2fe;
  font-family: monospace;
  display: block;
  margin-bottom: 0.5rem;
}

.card h2 {
  font-size: 2.2rem;
  font-weight: 700;
  margin-bottom: 1rem;
  letter-spacing: -0.02em;
}

.card p {
  color: #9ca3af;
  line-height: 1.6;
}

.outro-panel h2 {
  font-size: 3rem;
  margin-bottom: 1rem;
  background: linear-gradient(135deg, #ffd60a 0%, #ff453a 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.outro-panel p {
  color: #9ca3af;
  max-width: 500px;
}`,
    js: `// Initialize ScrollTrigger horizontal scroll container pinning
const sections = gsap.utils.toArray(".card");

const scrollTween = gsap.to(".horizontal-scroll", {
  x: () => -(window.innerWidth * (sections.length - 1)),
  ease: "none",
  scrollTrigger: {
    trigger: ".horizontal-wrapper",
    pin: true,
    scrub: 1,
    start: "top top",
    end: () => "+=" + (window.innerWidth * (sections.length - 1)),
    invalidateOnRefresh: true
  }
});

// Animate contents of each card individually as they come into view
sections.forEach((section, index) => {
  const content = section.querySelector(".card-content");
  const glow = section.querySelector(".card-glow");
  
  // Card Entrance parallax
  gsap.fromTo(content, 
    { opacity: 0, y: 100, scale: 0.9, rotation: 2 },
    {
      opacity: 1,
      y: 0,
      scale: 1,
      rotation: 0,
      ease: "power2.out",
      scrollTrigger: {
        trigger: section,
        containerAnimation: scrollTween, // Bind to horizontal trigger
        start: "left 80%",
        end: "left 30%",
        scrub: true
      }
    }
  );
  
  // Ambient float loop for glows
  gsap.to(glow, {
    x: "random(-30, 30)",
    y: "random(-30, 30)",
    duration: "random(3, 5)",
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut"
  });
});

console.log("ScrollTrigger initialization complete. Total cards:", sections.length);`
  },
  {
    id: "cursor-trail",
    name: "Interactive Fluid Trail",
    description: "An elastic, high-performance cursor trailing animation with glowing particles.",
    html: `<div class="interactive-area">
  <!-- Glowing Cursor Follower Blob -->
  <div class="cursor-blob" id="blob"></div>
  <div class="cursor-dot" id="dot"></div>

  <div class="particles-container" id="particles"></div>

  <div class="content-overlay">
    <h1 class="interactive-title">Hover & Move</h1>
    <p>Move your mouse around. Hover over the buttons below to interact.</p>
    
    <div class="buttons-row">
      <button class="interactive-btn glow-cyan">Pulse Wave</button>
      <button class="interactive-btn glow-violet">Spark Dust</button>
      <button class="interactive-btn glow-rose">Invert Blob</button>
    </div>
  </div>
</div>`,
    css: `* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  background-color: #07090e;
  color: #fff;
  font-family: system-ui, -apple-system, sans-serif;
  overflow: hidden;
  height: 100vh;
}

.interactive-area {
  position: relative;
  width: 100vw;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  cursor: none; /* Hide default cursor */
}

/* Custom Cursor Elements */
.cursor-blob {
  position: fixed;
  top: 0;
  left: 0;
  width: 120px;
  height: 120px;
  background: radial-gradient(circle, rgba(0,242,254,0.4) 0%, rgba(94,92,230,0) 70%);
  border-radius: 50%;
  pointer-events: none;
  transform: translate(-50%, -50%);
  z-index: 1;
  filter: blur(10px);
}

.cursor-dot {
  position: fixed;
  top: 0;
  left: 0;
  width: 10px;
  height: 10px;
  background-color: #00f2fe;
  border-radius: 50%;
  pointer-events: none;
  transform: translate(-50%, -50%);
  z-index: 999;
  box-shadow: 0 0 10px #00f2fe, 0 0 20px #00f2fe;
}

.content-overlay {
  text-align: center;
  z-index: 10;
  pointer-events: auto;
}

.interactive-title {
  font-size: 4rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  background: linear-gradient(135deg, #00f2fe 0%, #bf5af2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin-bottom: 0.5rem;
}

.content-overlay p {
  color: #6b7280;
  font-size: 1.1rem;
  margin-bottom: 2.5rem;
}

.buttons-row {
  display: flex;
  gap: 1.5rem;
  justify-content: center;
}

.interactive-btn {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: #fff;
  padding: 0.8rem 1.8rem;
  font-size: 1rem;
  font-weight: 600;
  border-radius: 12px;
  cursor: none; /* Keep custom cursor */
  position: relative;
  overflow: hidden;
  transition: background 0.3s, border-color 0.3s;
}

.interactive-btn:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.2);
}

/* Glowing button hover indicators */
.glow-cyan:hover { box-shadow: 0 0 15px rgba(0, 242, 254, 0.2); }
.glow-violet:hover { box-shadow: 0 0 15px rgba(191, 90, 242, 0.2); }
.glow-rose:hover { box-shadow: 0 0 15px rgba(255, 69, 58, 0.2); }

/* Particle CSS */
.particle {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
  background: #00f2fe;
}

.particles-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 2;
}`,
    js: `const blob = document.getElementById("blob");
const dot = document.getElementById("dot");
const container = document.querySelector(".interactive-area");
const particlesContainer = document.getElementById("particles");

// Position variables
const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
const blobPos = { x: mouse.x, y: mouse.y };

// GSAP quickSetter for hardware-accelerated animations (zero style thrashing)
const setDotX = gsap.quickSetter(dot, "x", "px");
const setDotY = gsap.quickSetter(dot, "y", "px");

const setBlobX = gsap.quickSetter(blob, "x", "px");
const setBlobY = gsap.quickSetter(blob, "y", "px");

// Mouse Move event
window.addEventListener("pointermove", (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  
  // Instant follow for dot
  setDotX(mouse.x);
  setDotY(mouse.y);
});

// Elastic interpolation using GSAP ticker
gsap.ticker.add(() => {
  // Elastic spring follow math
  const dt = 1.0 - Math.pow(0.88, gsap.ticker.deltaRatio());
  blobPos.x += (mouse.x - blobPos.x) * dt;
  blobPos.y += (mouse.y - blobPos.y) * dt;
  
  setBlobX(blobPos.x);
  setBlobY(blobPos.y);
});

// Button interactive hooks
const buttons = document.querySelectorAll(".interactive-btn");

buttons.forEach(btn => {
  // Magnet hover effect using GSAP
  btn.addEventListener("pointermove", (e) => {
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width/2;
    const y = e.clientY - rect.top - rect.height/2;
    
    gsap.to(btn, {
      x: x * 0.35,
      y: y * 0.35,
      scale: 1.05,
      duration: 0.3,
      ease: "power2.out"
    });
    
    // Grow blob scale on button hover
    gsap.to(blob, {
      scale: 1.8,
      duration: 0.4
    });
  });

  btn.addEventListener("pointerleave", () => {
    gsap.to(btn, {
      x: 0,
      y: 0,
      scale: 1,
      duration: 0.5,
      ease: "elastic.out(1, 0.4)"
    });
    
    gsap.to(blob, {
      scale: 1,
      duration: 0.4
    });
  });
});

// Spawn Spark Dust function
function createSparkDust() {
  for(let i=0; i<15; i++) {
    const p = document.createElement("div");
    p.className = "particle";
    
    const size = gsap.utils.random(4, 10);
    p.style.width = size + "px";
    p.style.height = size + "px";
    p.style.left = mouse.x + "px";
    p.style.top = mouse.y + "px";
    
    // Choose color
    const colors = ["#00f2fe", "#bf5af2", "#ffd60a", "#ff453a"];
    p.style.backgroundColor = gsap.utils.random(colors);
    
    particlesContainer.appendChild(p);
    
    // Animate particle burst
    gsap.to(p, {
      x: "random(-100, 100)",
      y: "random(-100, 100)",
      scale: 0,
      opacity: 0,
      duration: gsap.utils.random(0.6, 1.2),
      ease: "power3.out",
      onComplete: () => p.remove()
    });
  }
}

// Button Click Triggers
buttons[0].addEventListener("click", () => {
  console.log("Pulse Wave Triggered");
  gsap.fromTo(blob, 
    { scale: 1, opacity: 0.9 },
    { scale: 5, opacity: 0, duration: 0.8, ease: "power2.out", onComplete: () => {
      gsap.set(blob, { scale: 1, opacity: 0.4 });
    }}
  );
});

buttons[1].addEventListener("click", () => {
  console.log("Spark Dust Generated");
  createSparkDust();
});

buttons[2].addEventListener("click", () => {
  console.log("Invert Color Mode");
  const isDark = document.body.style.backgroundColor === "rgb(255, 255, 255)";
  
  gsap.to("body", {
    backgroundColor: isDark ? "#07090e" : "#ffffff",
    duration: 0.8
  });
  
  gsap.to(".interactive-title", {
    filter: isDark ? "invert(0)" : "invert(1)",
    duration: 0.8
  });
});`
  },
  {
    id: "svg-timeline",
    name: "SVG Timeline Loop",
    description: "An interactive, controllable SVG timeline animation illustrating morphs and dash arrays.",
    html: `<div class="timeline-lab">
  <div class="controls-panel">
    <div class="controls-title">Timeline Controller</div>
    <div class="buttons-container">
      <button id="btn-play">Play</button>
      <button id="btn-pause">Pause</button>
      <button id="btn-reverse">Reverse</button>
      <button id="btn-restart">Restart</button>
    </div>
    
    <div class="timeline-slider-container">
      <span>Progress</span>
      <input type="range" id="timeline-scrubber" min="0" max="1" step="0.001" value="0">
    </div>
    
    <div class="status-indicator">
      Status: <span id="status-label">Active Loop</span>
    </div>
  </div>

  <div class="svg-stage">
    <svg width="400" height="400" viewBox="0 0 400 400">
      <defs>
        <linearGradient id="glow-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#00f2fe" />
          <stop offset="100%" stop-color="#bf5af2" />
        </linearGradient>
      </defs>
      
      <!-- Outer Orbit Circle -->
      <circle cx="200" cy="200" r="160" class="orbit-path" />
      
      <!-- Pulsing Core Geometric Shape -->
      <polygon points="200,130 260,240 140,240" id="morphing-poly" class="morph-shape" />

      <!-- Orbits -->
      <circle cx="200" cy="40" r="12" class="satellite sat-1" />
      <circle cx="200" cy="360" r="12" class="satellite sat-2" />
    </svg>
  </div>
</div>`,
    css: `* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  background-color: #0a0b10;
  color: #fff;
  font-family: system-ui, -apple-system, sans-serif;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
}

.timeline-lab {
  display: flex;
  flex-direction: row;
  gap: 3rem;
  align-items: center;
  max-width: 900px;
  width: 100%;
  padding: 2rem;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 24px;
  backdrop-filter: blur(20px);
}

@media (max-width: 768px) {
  .timeline-lab {
    flex-direction: column-reverse;
    gap: 2rem;
  }
}

/* Controller UI */
.controls-panel {
  flex: 1;
  background: rgba(0, 0, 0, 0.3);
  padding: 2rem;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.controls-title {
  font-size: 1.3rem;
  font-weight: 700;
  margin-bottom: 1.5rem;
  color: #00f2fe;
}

.buttons-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.8rem;
  margin-bottom: 1.5rem;
}

.controls-panel button {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #fff;
  padding: 0.6rem 1rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.controls-panel button:hover {
  background: #00f2fe;
  color: #000;
  border-color: #00f2fe;
  box-shadow: 0 0 10px rgba(0, 242, 254, 0.3);
}

.timeline-slider-container {
  margin-bottom: 1.5rem;
}

.timeline-slider-container span {
  display: block;
  font-size: 0.85rem;
  color: #9ca3af;
  margin-bottom: 0.5rem;
}

.timeline-slider-container input[type="range"] {
  width: 100%;
  accent-color: #00f2fe;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  height: 6px;
  outline: none;
}

.status-indicator {
  font-size: 0.85rem;
  color: #6b7280;
}

.status-indicator span {
  color: #bf5af2;
  font-weight: 600;
}

/* SVG Stage Styling */
.svg-stage {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
}

.orbit-path {
  fill: none;
  stroke: rgba(255, 255, 255, 0.05);
  stroke-width: 2;
  stroke-dasharray: 6 6;
}

.morph-shape {
  fill: url(#glow-gradient);
  transform-origin: 200px 200px;
  filter: drop-shadow(0 0 15px rgba(0, 242, 254, 0.4));
}

.satellite {
  fill: #00f2fe;
  transform-origin: 200px 200px;
  box-shadow: 0 0 10px #00f2fe;
}

.sat-2 {
  fill: #bf5af2;
}`,
    js: `// Target Poly path morphs
const POLY_TRIANGLE = "200,130 260,240 140,240";
const POLY_SQUARE = "150,150 250,150 250,250 150,250";
const POLY_HEXAGON = "200,110 270,160 270,240 200,290 130,240 130,160";

const poly = document.getElementById("morphing-poly");
const scrubber = document.getElementById("timeline-scrubber");
const statusLabel = document.getElementById("status-label");

// Create Timeline with Loop
const tl = gsap.timeline({
  repeat: -1,
  yoyo: true,
  onUpdate: () => {
    // Sync slider value to timeline progress
    scrubber.value = tl.progress();
  }
});

// Build our complex sequence
tl.to(poly, {
  attr: { points: POLY_SQUARE },
  rotation: 90,
  scale: 1.1,
  duration: 1.5,
  ease: "power2.inOut"
})
.to(".sat-1", {
  rotation: 180,
  duration: 1.5,
  ease: "power1.inOut"
}, "<") // Start at same time as poly morph
.to(".sat-2", {
  rotation: -180,
  duration: 1.5,
  ease: "power1.inOut"
}, "<")

.to(poly, {
  attr: { points: POLY_HEXAGON },
  rotation: 240,
  scale: 0.95,
  duration: 1.8,
  ease: "elastic.out(1, 0.6)"
})
.to(".sat-1", {
  rotation: 360,
  duration: 1.8,
  ease: "power2.inOut"
}, "<")
.to(".sat-2", {
  rotation: -360,
  duration: 1.8,
  ease: "power2.inOut"
}, "<");

// Bind scrubber slide controls
scrubber.addEventListener("input", (e) => {
  tl.pause();
  tl.progress(e.target.value);
  statusLabel.innerText = "Paused (Scrubbing)";
  statusLabel.style.color = "#ffd60a";
});

// Bind Control Panel Buttons
document.getElementById("btn-play").addEventListener("click", () => {
  tl.play();
  statusLabel.innerText = "Playing Loop";
  statusLabel.style.color = "#30d158";
});

document.getElementById("btn-pause").addEventListener("click", () => {
  tl.pause();
  statusLabel.innerText = "Paused";
  statusLabel.style.color = "#ffd60a";
});

document.getElementById("btn-reverse").addEventListener("click", () => {
  tl.reverse();
  statusLabel.innerText = "Reversing";
  statusLabel.style.color = "#ff453a";
});

document.getElementById("btn-restart").addEventListener("click", () => {
  tl.restart();
  statusLabel.innerText = "Playing Loop";
  statusLabel.style.color = "#30d158";
});

console.log("Timeline animations initialized successfully.");`
  }
];
