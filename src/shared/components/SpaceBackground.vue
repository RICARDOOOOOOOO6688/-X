<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import { art, parallax, ranges } from "../../config/scenes";
import "../../styles/space-background.css";

const root = ref(null);
const canvasRef = ref(null);

const TAU = Math.PI * 2;

const state = {
  s: 0,
  w: { star: 1, cloud: 0, dawn: 0, mountain: 0 },
  pointer: { tx: 0, ty: 0, x: 0, y: 0 },
  stars: [],
  width: 0,
  height: 0,
  dpr: 1,
};

const layers = {};
let anchors = [];
let ctx = null;
let raf = 0;
let lastTime = 0;
let reduced = false;
let finePointer = false;
let glowSprite = null;
let hazeCanvas = null;
let resizeTimer = 0;

function clamp01(value) {
  return Math.min(1, Math.max(0, value));
}

function smoothstep(a, b, value) {
  if (a === b) return value < a ? 0 : 1;
  const t = clamp01((value - a) / (b - a));
  return t * t * (3 - 2 * t);
}

function span(range, s) {
  return smoothstep(range[0], range[1], s);
}

function weight(range, s) {
  return span(range.in, s) * (1 - span(range.out, s));
}

function measure() {
  const nodes = Array.from(document.querySelectorAll("[data-scene-anchor]"));
  anchors = nodes.map((node) => node.getBoundingClientRect().top + window.scrollY);
  if (anchors.length < 2) anchors = [0, window.innerHeight * 4];
}

function sceneProgress() {
  if (!anchors.length) return 0;
  const y = window.scrollY + window.innerHeight * 0.4;
  if (y <= anchors[0]) return 0;
  for (let i = 0; i < anchors.length - 1; i += 1) {
    if (y < anchors[i + 1]) {
      return i + (y - anchors[i]) / Math.max(1, anchors[i + 1] - anchors[i]);
    }
  }
  return anchors.length - 1;
}

function resizeCanvas() {
  const canvas = canvasRef.value;
  if (!canvas) return;
  state.width = window.innerWidth;
  state.height = window.innerHeight;
  state.dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(state.width * state.dpr);
  canvas.height = Math.round(state.height * state.dpr);
  ctx = canvas.getContext("2d");
  ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  if (!glowSprite) buildGlowSprite();
  buildStars();
}

const STAR_TINTS = [
  { color: "#b6d0ff", weight: 0.28 },
  { color: "#e6efff", weight: 0.26 },
  { color: "#fff2d6", weight: 0.2 },
  { color: "#ffd39c", weight: 0.15 },
  { color: "#ffb489", weight: 0.11 },
];

function pickTint() {
  let roll = Math.random();
  for (let i = 0; i < STAR_TINTS.length; i += 1) {
    roll -= STAR_TINTS[i].weight;
    if (roll <= 0) return STAR_TINTS[i];
  }
  return STAR_TINTS[0];
}

function gaussian() {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function buildGlowSprite() {
  const size = 64;
  const sprite = document.createElement("canvas");
  sprite.width = size;
  sprite.height = size;
  const g = sprite.getContext("2d");
  const gradient = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, "rgba(238, 244, 255, 0.9)");
  gradient.addColorStop(0.35, "rgba(226, 236, 255, 0.26)");
  gradient.addColorStop(1, "rgba(210, 224, 255, 0)");
  g.fillStyle = gradient;
  g.fillRect(0, 0, size, size);
  glowSprite = sprite;
}

function buildStars() {
  const { width, height } = state;
  const withArt = Boolean(art.nebula);
  const small = width < 900;
  const fieldCount = small ? (withArt ? 120 : 140) : (withArt ? 250 : 280);
  const clusterCount = small ? 3 : 4;
  const stars = [];

  const makeStar = (x, y, tier, bright, dim = 1) => {
    const tint = pickTint();
    const size = tier === 0 ? 0.55 + Math.random() * 0.5 : tier === 1 ? 0.9 + Math.random() * 0.7 : 1.2 + Math.random() * 1.2;
    stars.push({
      x,
      y,
      tier,
      tint,
      r: (bright ? size * 1.3 : size) * (dim < 1 ? 0.9 : 1),
      base: ((bright ? 0.78 : tier === 0 ? 0.34 : tier === 1 ? 0.56 : 0.82) + Math.random() * 0.18) * dim,
      phase: Math.random() * TAU,
      speed: 0.35 + Math.random() * 1.1,
      flare: dim === 1 && bright && tier === 2 && Math.random() < 0.5,
    });
  };

  for (let i = 0; i < fieldCount; i += 1) {
    const tier = Math.random() < 0.45 ? 0 : Math.random() < 0.6 ? 1 : 2;
    makeStar(Math.random() * width, Math.random() * height * 0.96, tier, Math.random() < 0.2);
  }

  state.clusters = [];
  for (let c = 0; c < clusterCount; c += 1) {
    const cx = (0.12 + Math.random() * 0.76) * width;
    const cy = (0.05 + Math.random() * 0.48) * height;
    const radius = Math.min(width, height) * (0.1 + Math.random() * 0.12);
    state.clusters.push({ x: cx, y: cy, r: radius * 1.7 });
    const members = small ? 26 + Math.floor(Math.random() * 18) : 42 + Math.floor(Math.random() * 28);
    for (let i = 0; i < members; i += 1) {
      const angle = Math.random() * TAU;
      const dist = Math.abs(gaussian()) * radius * 0.62;
      const x = cx + Math.cos(angle) * dist;
      const y = cy + Math.sin(angle) * dist;
      if (x < -4 || x > width + 4 || y < -4 || y > height + 4) continue;
      makeStar(x, y, dist < radius * 0.34 ? 2 : 1, Math.random() < 0.14, 0.46);
    }
  }

  state.stars = stars.sort((a, b) => a.tier - b.tier);
  buildHaze();
}

function buildHaze() {
  const { width, height, dpr } = state;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));
  const g = canvas.getContext("2d");
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (let i = 0; i < state.clusters.length; i += 1) {
    const cluster = state.clusters[i];
    const gradient = g.createRadialGradient(cluster.x, cluster.y, 0, cluster.x, cluster.y, cluster.r);
    gradient.addColorStop(0, "rgba(176, 194, 255, 0.08)");
    gradient.addColorStop(0.45, "rgba(148, 168, 234, 0.04)");
    gradient.addColorStop(1, "rgba(120, 140, 210, 0)");
    g.fillStyle = gradient;
    g.beginPath();
    g.arc(cluster.x, cluster.y, cluster.r, 0, TAU);
    g.fill();
  }
  hazeCanvas = canvas;
}

function drawStars(now) {
  if (!ctx || state.w.star < 0.01) return;
  const { width, height, pointer } = state;
  ctx.clearRect(0, 0, width, height);

  if (hazeCanvas) {
    ctx.globalAlpha = 0.9;
    ctx.drawImage(hazeCanvas, 0, 0, width, height);
    ctx.globalAlpha = 1;
  }

  const t = now / 1000;
  const offsets = [parallax.starFar, parallax.starMid, parallax.starNear];
  const artDim = art.nebula ? 0.88 : 1;

  for (let i = 0; i < state.stars.length; i += 1) {
    const star = state.stars[i];
    const off = offsets[star.tier];
    const x = star.x + pointer.x * off;
    const y = star.y + pointer.y * off * 0.6;
    if (x < -10 || x > width + 10 || y < -10 || y > height + 10) continue;

    const wave = Math.sin(t * star.speed + star.phase);
    const twinkle = reduced ? 1 : 0.34 + 0.66 * Math.pow(0.5 + 0.5 * wave, 1.7);
    const alpha = star.base * twinkle * artDim;

    if (star.tier === 2 && glowSprite) {
      const glow = star.r * 12;
      ctx.globalAlpha = Math.min(1, alpha * 0.95);
      ctx.drawImage(glowSprite, x - glow / 2, y - glow / 2, glow, glow);
    }

    ctx.globalAlpha = Math.min(1, alpha);
    ctx.fillStyle = star.tint.color;
    ctx.beginPath();
    ctx.arc(x, y, star.r, 0, TAU);
    ctx.fill();

    if (star.flare && !reduced && twinkle > 0.9) {
      const arm = star.r * (0.9 + twinkle * 1.0);
      ctx.globalAlpha = Math.min(1, alpha * 0.34);
      ctx.fillRect(x - arm, y - 0.5, arm * 2, 1);
      ctx.fillRect(x - 0.5, y - arm, 1, arm * 2);
    }
  }

  ctx.globalAlpha = 1;
}

function applyLayers(now) {
  const { pointer, w, s } = state;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const set = (el, x, y, opacity) => {
    if (!el) return;
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    el.style.opacity = opacity.toFixed(3);
  };

  const cloudMax = art.cloudLeft ? (state.width < 900 ? 0.6 : 0.78) : 1;
  const dawnMax = art.atmosphere ? 0.92 : 0.95;
  const ridgeMax = art.ridgeFar ? 0.96 : 1;
  const mistLowMax = art.mist ? 0.5 : 0.85;
  const mistHighMax = art.mist ? 0.34 : 0.6;
  const sunMax = art.atmosphere ? 0.45 : 1;

  set(layers.nebula, pointer.x * parallax.nebula, pointer.y * parallax.nebula * 0.6, w.star);

  if (layers.canvas) layers.canvas.style.opacity = w.star.toFixed(3);

  const cloudEntry = span(ranges.cloud.in, s);
  const cloudExit = span([1.55, 2.65], s);
  const cloudRise = (1 - cloudEntry) * vh * 0.12 - cloudExit * 1.55 * vh;
  const cloudScale = 0.94 + 0.06 * cloudEntry + 0.22 * cloudExit;
  set(
    layers.cloudLeft,
    (-0.58 + 0.42 * cloudEntry) * vw + pointer.x * parallax.cloud,
    cloudRise + pointer.y * parallax.cloud * 0.5,
    w.cloud * cloudMax
  );
  layers.cloudLeft.style.transform += ` scale(${cloudScale.toFixed(3)})`;
  set(
    layers.cloudRight,
    (0.58 - 0.42 * cloudEntry) * vw - pointer.x * parallax.cloud * 0.85,
    cloudRise + pointer.y * parallax.cloud * 0.45,
    w.cloud * cloudMax * 0.9
  );
  layers.cloudRight.style.transform += ` scale(${(cloudScale * 0.96).toFixed(3)})`;

  const dawnEntry = span(ranges.dawn.in, s);
  set(
    layers.atmosphere,
    pointer.x * parallax.dawn,
    (1 - dawnEntry) * vh * 0.16 + pointer.y * parallax.dawn * 0.6,
    w.dawn * dawnMax
  );
  set(
    layers.sun,
    pointer.x * parallax.dawn * 0.35,
    (1 - span([1.9, 2.75], s)) * 26,
    span([1.9, 2.75], s) * sunMax
  );

  set(
    layers.ridgeFar,
    pointer.x * parallax.ridgeFar,
    (1 - span([2.0, 2.7], s)) * vh * 0.12 + pointer.y * parallax.ridgeFar * 0.6,
    w.mountain * ridgeMax
  );
  set(
    layers.ridgeMid,
    pointer.x * parallax.ridgeMid,
    (1 - span([2.15, 2.85], s)) * vh * 0.12 + pointer.y * parallax.ridgeMid * 0.6,
    w.mountain * ridgeMax
  );
  set(
    layers.ridgeNear,
    pointer.x * parallax.ridgeNear,
    (1 - span([2.3, 3.0], s)) * vh * 0.12 + pointer.y * parallax.ridgeNear * 0.6,
    w.mountain * ridgeMax
  );

  const drift = Math.sin(now / 11000) * 28;
  set(
    layers.mistHigh,
    drift + pointer.x * parallax.mist * 0.7,
    pointer.y * parallax.mist * 0.4,
    w.mountain * mistHighMax
  );
  set(
    layers.mistLow,
    -drift * 0.7 + pointer.x * parallax.mist,
    pointer.y * parallax.mist * 0.35,
    w.mountain * mistLowMax
  );
}

function frame(now) {
  const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
  lastTime = now;

  if (!reduced) {
    const ease = 1 - Math.exp(-dt / 0.15);
    state.pointer.x += (state.pointer.tx - state.pointer.x) * ease;
    state.pointer.y += (state.pointer.ty - state.pointer.y) * ease;
  }

  state.w = {
    star: weight(ranges.star, state.s),
    cloud: weight(ranges.cloud, state.s),
    dawn: weight(ranges.dawn, state.s),
    mountain: weight(ranges.mountain, state.s),
  };

  drawStars(now);
  applyLayers(now);
  raf = requestAnimationFrame(frame);
}

function start() {
  if (!raf) raf = requestAnimationFrame(frame);
}

function stop() {
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
  lastTime = 0;
}

function onScroll() {
  state.s = sceneProgress();
}

function onPointerMove(event) {
  state.pointer.tx = -((event.clientX / window.innerWidth) * 2 - 1);
  state.pointer.ty = -((event.clientY / window.innerHeight) * 2 - 1);
}

function onResize() {
  window.clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(() => {
    resizeCanvas();
    measure();
    state.s = sceneProgress();
  }, 160);
}

function onVisibility() {
  if (document.hidden) stop();
  else start();
}

function artStyle(key) {
  const src = art[key];
  return src ? { backgroundImage: `url(${src})` } : null;
}

onMounted(() => {
  const rootEl = root.value;
  if (!rootEl) return;

  layers.nebula = rootEl.querySelector(".sb-nebula");
  layers.canvas = canvasRef.value;
  layers.cloudLeft = rootEl.querySelector(".sb-cloud--l");
  layers.cloudRight = rootEl.querySelector(".sb-cloud--r");
  layers.atmosphere = rootEl.querySelector(".sb-atmosphere");
  layers.sun = rootEl.querySelector(".sb-sun");
  layers.ridgeFar = rootEl.querySelector(".sb-ridge--far");
  layers.ridgeMid = rootEl.querySelector(".sb-ridge--mid");
  layers.ridgeNear = rootEl.querySelector(".sb-ridge--near");
  layers.mistHigh = rootEl.querySelector(".sb-mist--high");
  layers.mistLow = rootEl.querySelector(".sb-mist--low");

  reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  resizeCanvas();
  measure();
  state.s = sceneProgress();

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  document.addEventListener("visibilitychange", onVisibility);
  if (finePointer && !reduced) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      measure();
      state.s = sceneProgress();
    });
  }

  start();
});

onBeforeUnmount(() => {
  stop();
  window.clearTimeout(resizeTimer);
  window.removeEventListener("scroll", onScroll);
  window.removeEventListener("resize", onResize);
  window.removeEventListener("pointermove", onPointerMove);
  document.removeEventListener("visibilitychange", onVisibility);
  ctx = null;
});
</script>

<template>
  <div ref="root" class="space-bg" aria-hidden="true">
    <div class="sb-base"></div>

    <div
      class="sb-nebula"
      :class="{ 'is-art': !!art.nebula }"
      :style="artStyle('nebula')"
    >
      <span class="sb-nebula-a"></span>
      <span class="sb-nebula-b"></span>
    </div>

    <canvas ref="canvasRef" class="sb-stars"></canvas>

    <div
      class="sb-cloud sb-cloud--l"
      :class="{ 'is-art': !!art.cloudLeft }"
      :style="artStyle('cloudLeft')"
    ></div>
    <div
      class="sb-cloud sb-cloud--r"
      :class="{ 'is-art': !!art.cloudRight }"
      :style="artStyle('cloudRight')"
    ></div>

    <div
      class="sb-atmosphere"
      :class="{ 'is-art': !!art.atmosphere }"
      :style="artStyle('atmosphere')"
    ></div>
    <div class="sb-sun"></div>

    <div
      class="sb-ridge sb-ridge--far"
      :class="{ 'is-art': !!art.ridgeFar }"
      :style="artStyle('ridgeFar')"
    ></div>
    <div
      class="sb-ridge sb-ridge--mid"
      :class="{ 'is-art': !!art.ridgeMid }"
      :style="artStyle('ridgeMid')"
    ></div>
    <div
      class="sb-ridge sb-ridge--near"
      :class="{ 'is-art': !!art.ridgeNear }"
      :style="artStyle('ridgeNear')"
    ></div>

    <div
      class="sb-mist sb-mist--high"
      :class="{ 'is-art': !!art.mist }"
      :style="artStyle('mist')"
    ></div>
    <div
      class="sb-mist sb-mist--low"
      :class="{ 'is-art': !!art.mist }"
      :style="artStyle('mist')"
    ></div>

    <div
      class="sb-grain"
      :class="{ 'is-art': !!art.grain }"
      :style="artStyle('grain')"
    ></div>
  </div>
</template>
