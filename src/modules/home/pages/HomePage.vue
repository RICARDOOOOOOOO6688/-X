<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import { publicPlugins } from "../../../core/plugin-registry";
import SpaceBackground from "../../../shared/components/SpaceBackground.vue";

const navNodes = publicPlugins.map((plugin, index, list) => ({
  ...plugin,
  x: 14 + (index * 68) / Math.max(1, list.length - 1),
  y: index % 2 === 0 ? 40 : 62,
}));

const linePoints = [{ x: 4, y: 66 }, ...navNodes, { x: 96, y: 34 }]
  .map((node) => `${node.x},${node.y}`)
  .join(" ");

const moduleCards = publicPlugins.filter((plugin) => plugin.id !== "home");

const stats = [
  {
    value: 2000,
    display: "2000",
    suffix: "万",
    label: "估计患儿数量",
  },
  {
    value: 6.4,
    decimals: 1,
    display: "6.4",
    suffix: "%",
    label: "儿童患病率",
  },
  {
    value: 10,
    display: "10",
    suffix: "%",
    label: "家长就诊率",
  },
];

const turns = [
  {
    title: "看不懂",
    body: "「活泼」和「多动」之间并没有一条清晰的线。家长怕误判，也怕被说成「就是惯坏了」。",
  },
  {
    title: "不知道去哪看",
    body: "基层资源不均，专业筛查工具门槛高。挂号这一步，就已经劝退了很多家庭。",
  },
  {
    title: "来不及",
    body: "等到确信需要就医时，干预的黄金期往往已经过去，而这段时间不会重来。",
  },
].map((turn, index) => ({ ...turn, no: String(index + 1).padStart(2, "0") }));

const statsEl = ref(null);
let observer = null;

function formatValue(el, value) {
  const decimals = Number(el.dataset.decimals || 0);
  return value.toFixed(decimals);
}

function animateCount(el) {
  const target = Number(el.dataset.count);
  const startedAt = performance.now();
  const duration = 1400;
  const step = (now) => {
    const progress = Math.min(1, (now - startedAt) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = formatValue(el, target * eased);
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

onMounted(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion || !("IntersectionObserver" in window) || !statsEl.value) return;

  statsEl.value
    .querySelectorAll("[data-count]")
    .forEach((el) => { el.textContent = formatValue(el, 0); });

  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.querySelectorAll("[data-count]").forEach(animateCount);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.35 }
  );
  observer.observe(statsEl.value);
});

onBeforeUnmount(() => {
  if (observer) observer.disconnect();
});
</script>

<template>
  <div class="home">
    <div class="curtain" aria-hidden="true"></div>

    <SpaceBackground />

    <header class="con-nav">
      <RouterLink class="con-brand" to="/">
        <span class="brand-dot"></span>
        <span class="brand-text">智护童心</span>
      </RouterLink>

      <nav class="con-field" aria-label="主导航">
        <svg class="con-lines" viewBox="0 0 100 100" preserveAspectRatio="none">
          <polyline :points="linePoints" />
        </svg>
        <RouterLink
          v-for="node in navNodes"
          :key="node.id"
          :to="node.route"
          class="con-node"
          :style="{ left: `${node.x}%`, top: `${node.y}%` }"
        >
          <span class="con-dot"></span>
          <span class="con-name">{{ node.name }}</span>
          <span class="con-panel">
            <strong>{{ node.name }}</strong>
            <span class="con-go">进入 →</span>
          </span>
        </RouterLink>
      </nav>
    </header>

    <section class="masthead" data-scene-anchor>
      <h1>
        <span class="line line-1">每一次跑神，</span>
        <span class="line line-2">都在等一个看懂他的人。</span>
      </h1>
      <p class="lede">
        面向家长的 ADHD 科普、初筛辅助与就医准备工具。<br />
        先看见，再理解，最后知道该往哪里走。
      </p>
      <div class="masthead-actions">
        <RouterLink class="btn btn-sand" to="/screening">开始初筛</RouterLink>
        <RouterLink class="btn btn-ghost" to="/education">先看看科普</RouterLink>
      </div>
      <div class="scroll-cue"><span></span></div>
    </section>

    <section ref="statsEl" class="act stats" data-scene-anchor>
      <header class="act-head">
        <h2>数字背后，是很多没被看见的孩子。</h2>
      </header>
      <div class="stats-grid">
        <div v-for="item in stats" :key="item.label" class="stat">
          <p class="stat-value">
            <span v-if="item.prefix" class="stat-affix">{{ item.prefix }}</span>
            <span
              class="stat-number"
              :data-count="item.value"
              :data-decimals="item.decimals || 0"
            >{{ item.display }}</span>
            <span class="stat-affix">{{ item.suffix }}</span>
          </p>
          <p class="stat-label">{{ item.label }}</p>
        </div>
      </div>
    </section>

    <section class="act turns" data-scene-anchor>
      <header class="act-head">
        <h2>卡住家长的，往往不是不关心。</h2>
      </header>
      <div class="turn-stack">
        <article
          v-for="(turn, index) in turns"
          :key="turn.no"
          class="turn"
          :style="{ '--i': index }"
        >
          <span class="turn-index">{{ turn.no }}</span>
          <h3>{{ turn.title }}</h3>
          <p>{{ turn.body }}</p>
        </article>
      </div>
    </section>

    <section class="act modules" data-scene-anchor>
      <header class="act-head">
        <h2>识别、理解、行动，放进同一片天。</h2>
      </header>
      <div class="module-grid">
        <RouterLink
          v-for="card in moduleCards"
          :key="card.id"
          :to="card.route"
          class="module-card"
        >
          <h3>{{ card.name }}</h3>
          <span class="module-go">进入模块 →</span>
        </RouterLink>
      </div>
    </section>

    <section class="act ending" data-scene-anchor>
      <h2>从一次初筛开始。</h2>
      <RouterLink class="btn btn-sand" to="/screening">开始初筛</RouterLink>
      <p class="ending-note">
        数据引自项目立项资料，上线前需核对原始出处。本平台不提供医学诊断。
      </p>
    </section>
  </div>
</template>

<style scoped>
.home {
  position: relative;
  isolation: isolate;
  overflow-x: clip;
  background: var(--night-0);
  color: var(--text);
  font-family: Inter, "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif;
}

.curtain {
  position: fixed;
  inset: 0;
  z-index: 60;
  pointer-events: none;
  background: radial-gradient(120% 80% at 50% 100%, #16203a, #070c17 60%);
  box-shadow: 0 30px 90px rgba(0, 0, 0, 0.6);
  animation: curtain-lift 1.1s var(--ease-out) 0.45s both;
}.con-nav {
  position: sticky;
  top: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  gap: 32px;
  height: 168px;
  padding: 0 clamp(20px, 6vw, 72px);
  background: linear-gradient(180deg, rgba(8, 13, 24, 0.86), rgba(8, 13, 24, 0));
  animation: fade-in 1s ease-out 1.1s both;
}

.con-brand {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  color: var(--text);
  text-decoration: none;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 0.08em;
  white-space: nowrap;
}

.brand-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--sand);
  box-shadow: 0 0 14px rgba(233, 195, 154, 0.85), 0 0 34px rgba(233, 195, 154, 0.4);
}

.con-field {
  position: relative;
  flex: 1;
  height: 136px;
}

.con-lines {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.con-lines polyline {
  fill: none;
  stroke: rgba(255, 255, 255, 0.18);
  stroke-width: 1;
  vector-effect: non-scaling-stroke;
  stroke-linecap: round;
}

.con-node {
  position: absolute;
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 6px;
  transform: translate(-50%, -50%);
  color: var(--text-dim);
  text-decoration: none;
  transition: color 0.4s var(--ease-out);
}

.con-node::before {
  content: "";
  position: absolute;
  left: -60px;
  right: -60px;
  top: 100%;
  height: 26px;
}

.con-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: rgba(255, 245, 228, 0.85);
  box-shadow: 0 0 10px rgba(255, 245, 228, 0.5);
  transition: transform 0.4s var(--ease-out), box-shadow 0.4s var(--ease-out);
}

.con-name {
  font-size: 15px;
  letter-spacing: 0.1em;
  opacity: 0.72;
  transition: opacity 0.4s var(--ease-out);
}

.con-node:hover,
.con-node:focus-visible {
  color: var(--star);
}

.con-node:hover .con-dot,
.con-node:focus-visible .con-dot {
  transform: scale(1.9);
  box-shadow: 0 0 18px rgba(255, 245, 228, 0.95), 0 0 46px rgba(233, 195, 154, 0.55);
}

.con-node:hover .con-name,
.con-node:focus-visible .con-name {
  opacity: 1;
}

.con-node:focus-visible {
  outline: 1px solid rgba(233, 195, 154, 0.7);
  outline-offset: 6px;
  border-radius: 999px;
}

.con-panel {
  position: absolute;
  top: calc(100% + 18px);
  left: 50%;
  width: 200px;
  padding: 16px 20px 16px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 18px;
  background: rgba(14, 21, 38, 0.88);
  backdrop-filter: blur(16px);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
  opacity: 0;
  visibility: hidden;
  transform: translate(-50%, 6px);
  transition: opacity 0.35s var(--ease-out), transform 0.35s var(--ease-out),
    visibility 0.35s;
}

.con-panel strong {
  display: block;
  font-size: 15px;
  letter-spacing: 0.08em;
  color: var(--star);
}


.con-go {
  font-size: 11.5px;
  letter-spacing: 0.12em;
  color: var(--sand);
}

.con-node:hover .con-panel,
.con-node:focus-visible .con-panel {
  opacity: 1;
  visibility: visible;
  transform: translate(-50%, 0);
}

.masthead {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100dvh;
  padding: 120px clamp(20px, 6vw, 72px) 96px;
  text-align: center;
}


.masthead h1 {
  margin: 0;
  font-size: clamp(38px, 6.4vw, 82px);
  font-weight: 600;
  line-height: 1.28;
  letter-spacing: -0.02em;
}

.line {
  display: block;
  background: linear-gradient(
    100deg,
    #e9f0ff 0%,
    #f6e7c9 16%,
    #e9c39a 32%,
    #d7c4ef 50%,
    #aebdf0 68%,
    #f6e7c9 84%,
    #e9f0ff 100%
  );
  background-size: 200% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation:
    rise 1.15s var(--ease-out) both,
    title-flow 16s linear infinite,
    title-twinkle 6s ease-in-out infinite;
  will-change: background-position, filter;
}

.line-1 {
  animation-delay: 1.15s;
}

.line-2 {
  animation-delay: 1.32s;
}

.lede {
  max-width: 640px;
  margin: 30px 0 0;
  font-size: clamp(14px, 1.5vw, 16px);
  line-height: 2;
  color: var(--text-dim);
  animation: rise 1.1s var(--ease-out) 1.5s both;
}

.masthead-actions {
  display: flex;
  gap: 14px;
  margin-top: 38px;
  animation: rise 1.1s var(--ease-out) 1.65s both;
}


.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 14px 30px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-decoration: none;
  transition: transform 0.35s var(--ease-out), box-shadow 0.35s var(--ease-out),
    background 0.35s var(--ease-out), border-color 0.35s var(--ease-out);
}

.btn-sand {
  color: #241a10;
  background: linear-gradient(118deg, #f3d7b3, var(--sand-deep));
  box-shadow: 0 14px 36px rgba(221, 176, 131, 0.22);
}

.btn-sand:hover {
  transform: translateY(-2px);
  box-shadow: 0 20px 46px rgba(221, 176, 131, 0.34);
}

.btn-ghost {
  color: var(--text);
  border: 1px solid rgba(255, 255, 255, 0.22);
}

.btn-ghost:hover {
  transform: translateY(-2px);
  border-color: rgba(255, 255, 255, 0.42);
  background: rgba(255, 255, 255, 0.06);
}

.scroll-cue {
  position: absolute;
  bottom: 26px;
  left: 50%;
  width: 1px;
  height: 68px;
  overflow: hidden;
  background: linear-gradient(180deg, transparent, rgba(255, 255, 255, 0.28));
}

.scroll-cue span {
  position: absolute;
  left: -1px;
  top: -24px;
  width: 3px;
  height: 24px;
  border-radius: 2px;
  background: var(--sand);
  animation: cue 2.6s ease-in-out 2.4s infinite;
}

.act {
  position: relative;
  z-index: 2;
  max-width: 1120px;
  margin: 0 auto;
  padding: 17vh clamp(20px, 6vw, 72px);
}

.act-head {
  max-width: 820px;
  margin-bottom: 64px;
}


.act-head h2 {
  margin: 0;
  font-size: clamp(28px, 3.6vw, 48px);
  font-weight: 600;
  line-height: 1.4;
  letter-spacing: -0.01em;
  text-wrap: balance;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 40px;
}

.stat {
  padding-top: 22px;
  border-top: 1px solid var(--hairline);
}

.stat-value {
  display: flex;
  align-items: baseline;
  gap: 0;
  margin: 0;
  font-size: clamp(52px, 7.2vw, 104px);
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.05em;
  color: var(--sand);
  font-variant-numeric: tabular-nums;
}

.stat-affix {
  margin: 0 3px;
  font-size: 0.32em;
  letter-spacing: 0.02em;
  color: var(--violet);
}

.stat-label {
  margin: 26px 0 0;
  font-size: 15px;
  letter-spacing: 0.1em;
}



.turn-stack {
  display: flex;
  flex-direction: column;
}

.turn {
  position: sticky;
  top: calc(14vh + var(--i) * 30px);
  margin-bottom: 96px;
  padding: clamp(28px, 4vw, 52px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 30px;
  background: linear-gradient(158deg, rgba(30, 41, 70, 0.94), rgba(13, 20, 36, 0.94));
  backdrop-filter: blur(18px);
  box-shadow: 0 34px 80px rgba(0, 0, 0, 0.38);
}

.turn-index {
  display: inline-block;
  margin-bottom: 26px;
  font-size: 12px;
  letter-spacing: 0.28em;
  color: var(--sand);
}

.turn h3 {
  margin: 0 0 16px;
  font-size: clamp(26px, 3vw, 40px);
  font-weight: 600;
}

.turn p {
  max-width: 640px;
  margin: 0;
  font-size: 14.5px;
  line-height: 2;
  color: var(--text-dim);
}

.module-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
}

.module-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 150px;
  padding: 34px 28px 28px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.035);
  color: inherit;
  text-decoration: none;
  transition: transform 0.45s var(--ease-out), border-color 0.45s,
    box-shadow 0.45s, background 0.45s;
}

.module-card:hover {
  transform: translateY(-6px);
  border-color: rgba(233, 195, 154, 0.38);
  background: rgba(255, 255, 255, 0.055);
  box-shadow: 0 26px 60px rgba(0, 0, 0, 0.35);
}


.module-card h3 {
  margin: 0;
  font-size: 30px;
  font-weight: 600;
}

.module-card p {
  margin: 0;
  font-size: 13px;
  line-height: 1.9;
  color: var(--text-dim);
}

.module-go {
  margin-top: auto;
  font-size: 12px;
  letter-spacing: 0.12em;
  color: var(--sand);
}

.ending {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-bottom: 22vh;
  text-align: center;
}

.ending h2 {
  margin: 0 0 38px;
  font-size: clamp(34px, 5vw, 64px);
  font-weight: 600;
  letter-spacing: -0.02em;
}


.ending-note {
  margin: 58px 0 0;
  font-size: 11.5px;
  line-height: 2;
  color: rgba(240, 245, 252, 0.78);
  text-shadow: 0 1px 3px rgba(6, 10, 18, 0.65), 0 0 14px rgba(6, 10, 18, 0.45);
}

@keyframes curtain-lift {
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(-101%);
  }
}@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(26px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes cue {
  0% {
    transform: translateY(0);
    opacity: 0;
  }
  30% {
    opacity: 1;
  }
  100% {
    transform: translateY(110px);
    opacity: 0;
  }
}

@keyframes title-flow {
  0% {
    background-position: 0% 50%;
  }
  100% {
    background-position: 200% 50%;
  }
}

@keyframes title-twinkle {
  0%,
  100% {
    filter: brightness(0.96) saturate(1);
  }
  50% {
    filter: brightness(1.12) saturate(1.12);
  }
}

@media (max-width: 899px) {
  .curtain {
    animation-duration: 0.85s;
  }

  .con-nav {
    height: auto;
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
    padding: 12px 16px 14px;
    background: rgba(7, 12, 23, 0.84);
    backdrop-filter: blur(16px);
  }

  .con-field {
    position: static;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    width: 100%;
    height: auto;
  }

  .con-lines,
  .con-panel {
    display: none;
  }

  .con-node {
    position: static;
    justify-content: center;
    gap: 10px;
    padding: 11px 12px;
    transform: none;
    border: 1px solid rgba(255, 255, 255, 0.13);
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.03);
  }

  .con-name {
    opacity: 0.86;
    font-size: 14px;
    letter-spacing: 0.08em;
  }

  .con-dot {
    width: 7px;
    height: 7px;
  }

  .masthead {
    min-height: 88dvh;
    padding: 64px 20px 88px;
  }

  .masthead h1 {
    font-size: clamp(26px, 8.2vw, 40px);
    line-height: 1.5;
  }

  .lede br {
    display: none;
  }

  .masthead-actions {
    flex-direction: column;
    width: 100%;
    max-width: 320px;
  }

  .btn {
    width: 100%;
  }

  .act {
    padding: 12vh 20px;
  }

  .act-head {
    margin-bottom: 40px;
  }

  .stats-grid,
  .module-grid {
    grid-template-columns: 1fr;
    gap: 34px;
  }

  .stat-value {
    font-size: clamp(58px, 18vw, 86px);
  }

  .turn {
    position: static;
    margin-bottom: 18px;
    border-radius: 24px;
    box-shadow: 0 18px 44px rgba(0, 0, 0, 0.32);
  }

  .ending {
    padding-bottom: 16vh;
  }

}

@media (prefers-reduced-motion: reduce) {
  .curtain {
    display: none;
  }

  .home *,
  .home *::before,
  .home *::after {
    animation: none !important;
    transition: none !important;
  }
}
</style>



