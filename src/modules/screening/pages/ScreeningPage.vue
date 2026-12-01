<script setup>
import { computed, ref } from "vue";
import { QUESTIONS, TOTAL_QUESTIONS } from "../data/questions.js";
import { SCALE_OPTIONS } from "../data/options.js";
import { isComplete, scoreAnswers } from "../data/scoring.js";
import {
  DIMENSION_SCOPE,
  MEDICAL_ADVICE,
  SCREENING_DISCLAIMER,
} from "../data/interpretation.js";
import DisclaimerGate from "../../../shared/components/DisclaimerGate.vue";

const options = SCALE_OPTIONS;
const total = TOTAL_QUESTIONS;

const answers = ref(Array(total).fill(null));
const current = ref(0);
const phase = ref("quiz");
const accepted = ref(false);
const confirming = ref(false);
const error = ref("");
const result = ref(null);

const question = computed(() => QUESTIONS[current.value]);
const selected = computed(() => answers.value[current.value]);
const answeredCount = computed(
  () => answers.value.filter((value) => value !== null).length
);
const progress = computed(() => Math.round((answeredCount.value / total) * 100));
const isLast = computed(() => current.value === total - 1);
const missingIndex = computed(() => answers.value.findIndex((value) => value === null));

function choose(value) {
  answers.value[current.value] = value;
  error.value = "";
}

function prev() {
  confirming.value = false;
  error.value = "";
  if (current.value > 0) current.value -= 1;
}

function next() {
  error.value = "";
  if (answers.value[current.value] === null) {
    error.value = "请先选择一项再继续";
    return;
  }
  if (!isLast.value) {
    current.value += 1;
    return;
  }
  if (!isComplete(answers.value)) {
    if (missingIndex.value >= 0) current.value = missingIndex.value;
    error.value = "还有题目未作答，请完成后提交";
    return;
  }
  confirming.value = true;
}

function cancelConfirm() {
  confirming.value = false;
}

function confirmSubmit() {
  result.value = scoreAnswers(answers.value);
  confirming.value = false;
  phase.value = "result";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function restart() {
  answers.value = Array(total).fill(null);
  current.value = 0;
  confirming.value = false;
  error.value = "";
  result.value = null;
  phase.value = "quiz";
}
</script>

<template>
  <DisclaimerGate
    v-if="!accepted"
    title="初筛辅助 · 免责声明"
    @accept="accepted = true"
  >
    <p>
      本模块使用 SNAP-IV 26 项（家长版）问卷，帮助家长初步整理对孩子的日常观察，
      <strong>不是医学诊断</strong>，也不能替代专业医生的评估。
    </p>
    <p><strong>请了解以下几点：</strong></p>
    <ul>
      <li>筛查结果不等于诊断，本平台不提供确诊结论。</li>
      <li>结果仅反映本次作答情况，不代表孩子的全部表现。</li>
      <li>不同孩子的表现差异较大，请结合多场景长期观察。</li>
      <li>如相关表现持续存在并影响学习、生活或人际交往，建议到正规医疗机构进一步评估。</li>
      <li>请依据孩子近期真实情况作答，不必刻意选择“更严重”或“更轻”的选项。</li>
      <li>原型阶段不收集真实儿童身份信息，作答仅用于生成当次结果。</li>
    </ul>
    <p>
      本平台当前未启用任何风险等级或阈值判定；结果页只展示各维度均分，供与医生沟通时参考。
    </p>
    <p><strong>关于量表：</strong></p>
    <p>
      量表版本、适用年龄、填写者与授权信息仍在核实中；核实完成前不会给出风险等级或诊断性结论。
    </p>
    <p><strong>紧急情况：</strong></p>
    <p>
      若孩子出现自伤、攻击、严重情绪或行为问题等紧急情况，请及时联系监护人或前往正规医疗机构，不要仅依赖本问卷。
    </p>
    <p>点击下方勾选并进入，即表示你已理解并同意以上说明。</p>
  </DisclaimerGate>

  <template v-else>
  <section class="module-heading">
    <div class="eyebrow">MODULE 01</div>
    <h1>初筛辅助</h1>
    <p>基于 SNAP-IV 26 项（家长版）的行为观察问卷，用于初步整理，不用于诊断。</p>
  </section>

  <div v-if="phase === 'quiz'" class="screen-wrap">
    <div class="screen-progress">
      <div class="screen-bar"><span :style="{ width: `${progress}%` }"></span></div>
      <p class="screen-progress-text">
        第 <strong>{{ current + 1 }}</strong> / {{ total }} 题
        <span>· 已完成 {{ answeredCount }} / {{ total }}</span>
      </p>
    </div>

    <transition name="screen-fade" mode="out-in">
      <article :key="current" class="screen-card">
        <p class="screen-index">第 {{ current + 1 }} 题</p>
        <h2 class="screen-question">{{ question.text }}</h2>
        <p v-if="question.example" class="screen-example">{{ question.example }}</p>

        <div class="screen-options" role="group" aria-label="选择符合程度">
          <button
            v-for="option in options"
            :key="option.value"
            type="button"
            class="screen-option"
            :class="{ selected: selected === option.value }"
            :aria-pressed="selected === option.value"
            @click="choose(option.value)"
          >
            <span class="screen-option-dot"></span>
            <span class="screen-option-label">{{ option.label }}</span>
            <span class="screen-option-value">{{ option.value }}</span>
          </button>
        </div>
      </article>
    </transition>

    <p v-if="error" class="screen-error">{{ error }}</p>

    <div v-if="!confirming" class="screen-actions">
      <button
        type="button"
        class="screen-btn"
        :disabled="current === 0"
        @click="prev"
      >
        上一题
      </button>
      <button type="button" class="screen-btn screen-btn-primary" @click="next">
        {{ isLast ? "提交问卷" : "下一题" }}
      </button>
    </div>

    <div v-else class="screen-confirm">
      <p>已作答 {{ answeredCount }} / {{ total }} 题，确认提交并查看结果吗？</p>
      <div class="screen-actions">
        <button type="button" class="screen-btn" @click="cancelConfirm">返回检查</button>
        <button type="button" class="screen-btn screen-btn-primary" @click="confirmSubmit">
          确认提交
        </button>
      </div>
    </div>

    <p class="screen-hint">筛查不等于诊断。请根据孩子近期的真实情况作答。</p>
  </div>

  <div v-else class="screen-result">
    <h2>作答结果</h2>
    <p class="screen-result-meta">作答完整性：{{ result.answered }} / {{ result.total }} 题</p>

    <div class="screen-dimensions">
      <div v-for="group in result.groups" :key="group.key" class="screen-dimension">
        <h3>{{ group.title }}</h3>
        <p class="screen-mean">{{ group.mean.toFixed(2) }}<span> / 3</span></p>
        <p class="screen-scope">{{ DIMENSION_SCOPE[group.key] }}</p>
      </div>
    </div>

    <div class="notice-box notice-warning screen-notice">{{ SCREENING_DISCLAIMER }}</div>
    <div class="notice-box notice-info screen-notice">{{ MEDICAL_ADVICE }}</div>

    <div class="screen-actions">
      <button type="button" class="screen-btn screen-btn-primary" @click="restart">
        重新作答
      </button>
      <RouterLink class="screen-btn" to="/education">了解相关知识</RouterLink>
    </div>
  </div>
  </template>
</template>

<style scoped>
.screen-wrap,
.screen-result {
  max-width: 760px;
  margin: 0 auto;
}

.screen-progress {
  margin-bottom: 22px;
}

.screen-bar {
  height: 8px;
  overflow: hidden;
  border-radius: 999px;
  background: #e6e9f1;
}

.screen-bar span {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #ddb083, #6878c7);
  transition: width 0.35s ease;
}

.screen-progress-text {
  margin: 10px 2px 0;
  color: #68748a;
  font-size: 13px;
}

.screen-progress-text strong {
  color: #1d2a46;
}

.screen-card {
  padding: clamp(22px, 4vw, 40px);
  border: 1px solid #e6e9f1;
  border-radius: 22px;
  background: #fff;
  box-shadow: 0 20px 50px rgba(35, 50, 90, 0.08);
}

.screen-index {
  margin: 0 0 10px;
  color: #7b88c8;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
}

.screen-question {
  margin: 0;
  color: #1d2a46;
  font-size: clamp(20px, 2.6vw, 26px);
  line-height: 1.6;
}

.screen-example {
  margin: 12px 0 0;
  color: #8993a6;
  font-size: 14px;
}

.screen-options {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 26px;
}

.screen-option {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 14px 18px;
  border: 1px solid #e2e6f0;
  border-radius: 14px;
  background: #fafbfe;
  color: #2c3648;
  font: inherit;
  font-size: 15px;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
}

.screen-option:hover {
  border-color: #c4cce2;
  background: #fff;
}

.screen-option.selected {
  border-color: #6878c7;
  background: #eef0ff;
  box-shadow: 0 8px 22px rgba(104, 120, 199, 0.16);
}

.screen-option-dot {
  width: 16px;
  height: 16px;
  flex: none;
  border: 2px solid #cfd6e8;
  border-radius: 50%;
  background: #fff;
  transition: border-color 0.2s, background 0.2s;
}

.screen-option.selected .screen-option-dot {
  border-color: #6878c7;
  background: #6878c7;
  box-shadow: inset 0 0 0 3px #eef0ff;
}

.screen-option-label {
  flex: 1;
}

.screen-option-value {
  color: #8b93a8;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}

.screen-error {
  margin: 16px 0 0;
  padding: 10px 14px;
  border: 1px solid #f5d9b8;
  border-radius: 10px;
  background: #fff7ec;
  color: #a15c1c;
  font-size: 14px;
}

.screen-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 24px;
}

.screen-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12px 24px;
  border: 1px solid #d8ddec;
  border-radius: 999px;
  background: #fff;
  color: #33405c;
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s, transform 0.2s;
}

.screen-btn:hover:not(:disabled) {
  border-color: #b9c2dc;
}

.screen-btn:disabled {
  opacity: 0.45;
  cursor: default;
}

.screen-btn-primary {
  border-color: transparent;
  background: linear-gradient(120deg, #7c8bd6, #5365bb);
  color: #fff;
}

.screen-btn-primary:hover:not(:disabled) {
  transform: translateY(-1px);
}

.screen-confirm {
  margin-top: 20px;
  padding: 18px 20px;
  border: 1px solid #e6e9f1;
  border-radius: 16px;
  background: #fafbfe;
}

.screen-confirm p {
  margin: 0;
  color: #33405c;
  font-size: 15px;
}

.screen-hint {
  margin: 22px 0 0;
  color: #8993a6;
  font-size: 12.5px;
  text-align: center;
}

.screen-result h2 {
  margin: 0 0 8px;
  color: #1d2a46;
  font-size: 26px;
}

.screen-result-meta {
  margin: 0 0 26px;
  color: #68748a;
  font-size: 14px;
}

.screen-dimensions {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.screen-dimension {
  padding: 22px 20px;
  border: 1px solid #e6e9f1;
  border-radius: 18px;
  background: linear-gradient(160deg, #ffffff, #f7f8fd);
}

.screen-dimension h3 {
  margin: 0 0 10px;
  color: #33405c;
  font-size: 15px;
}

.screen-mean {
  margin: 0;
  color: #5365bb;
  font-size: 40px;
  font-weight: 700;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.screen-mean span {
  color: #9aa3b8;
  font-size: 15px;
  font-weight: 500;
}

.screen-scope {
  margin: 12px 0 0;
  color: #7c869c;
  font-size: 13px;
  line-height: 1.7;
}

.screen-notice {
  margin-top: 18px;
}

.screen-fade-enter-active,
.screen-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.screen-fade-enter-from,
.screen-fade-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

@media (max-width: 640px) {
  .screen-dimensions {
    grid-template-columns: 1fr;
  }

  .screen-actions {
    justify-content: stretch;
  }

  .screen-btn {
    flex: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .screen-fade-enter-active,
  .screen-fade-leave-active {
    transition: none;
  }
}
</style>
