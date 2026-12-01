<script setup>
import { ref } from "vue";

defineProps({
  title: { type: String, default: "免责声明" },
});

const emit = defineEmits(["accept"]);
const checked = ref(false);

function accept() {
  if (!checked.value) return;
  emit("accept");
}
</script>

<template>
  <div class="gate" role="dialog" aria-modal="true" :aria-label="title">
    <div class="gate-card">
      <header class="gate-head">
        <h2>{{ title }}</h2>
        <p>请先阅读以下内容，确认理解后勾选同意再进入。</p>
      </header>

      <div class="gate-body" tabindex="0">
        <slot />
      </div>

      <footer class="gate-foot">
        <label class="gate-check">
          <input v-model="checked" type="checkbox" />
          <span>我已阅读并同意上述免责声明</span>
        </label>
        <button type="button" class="gate-btn" :disabled="!checked" @click="accept">
          进入
        </button>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.gate {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgba(10, 17, 32, 0.74);
  backdrop-filter: blur(6px);
}

.gate-card {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 560px;
  max-height: min(86vh, 720px);
  overflow: hidden;
  border-radius: 20px;
  background: #fff;
  box-shadow: 0 30px 80px rgba(4, 8, 18, 0.5);
}

.gate-head {
  padding: 24px 26px 14px;
  border-bottom: 1px solid #eef1f7;
}

.gate-head h2 {
  margin: 0 0 6px;
  color: #1d2a46;
  font-size: 20px;
}

.gate-head p {
  margin: 0;
  color: #7c869c;
  font-size: 13px;
}

.gate-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 18px 26px;
  color: #33405c;
  font-size: 14.5px;
  line-height: 1.9;
}

.gate-body :deep(p) {
  margin: 0 0 12px;
}

.gate-body :deep(ul) {
  margin: 0 0 12px;
  padding-left: 1.2em;
}

.gate-body :deep(li) {
  margin: 4px 0;
}

.gate-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 14px 26px 20px;
  border-top: 1px solid #eef1f7;
}

.gate-check {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  color: #33405c;
  font-size: 14px;
  cursor: pointer;
}

.gate-check input {
  width: 17px;
  height: 17px;
  accent-color: #5365bb;
  cursor: pointer;
}

.gate-btn {
  padding: 11px 30px;
  border: 0;
  border-radius: 999px;
  background: linear-gradient(120deg, #7c8bd6, #5365bb);
  color: #fff;
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s, opacity 0.2s;
}

.gate-btn:disabled {
  opacity: 0.45;
  cursor: default;
}

.gate-btn:hover:not(:disabled) {
  transform: translateY(-1px);
}

@media (max-width: 560px) {
  .gate-foot {
    flex-direction: column;
    align-items: stretch;
  }

  .gate-btn {
    width: 100%;
  }
}
</style>
