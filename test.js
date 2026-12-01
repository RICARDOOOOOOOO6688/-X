import assert from "node:assert";
import fs from "node:fs";
import vm from "node:vm";
import {
  GROUP_COUNTS,
  QUESTIONS,
  SCALE_GROUPS,
  TOTAL_QUESTIONS,
} from "./src/modules/screening/data/questions.js";
import { SCALE_OPTIONS } from "./src/modules/screening/data/options.js";
import {
  UNVERIFIED_CUTOFFS,
  isComplete,
  scoreAnswers,
} from "./src/modules/screening/data/scoring.js";

// 以 CommonJS 方式加载原始 scale.js（项目为 ESM，不能直接 require）
function loadLegacyScale() {
  const code = fs.readFileSync(new URL("./scale.js", import.meta.url), "utf8");
  const moduleObj = { exports: {} };
  const context = vm.createContext({ module: moduleObj, exports: moduleObj.exports });
  vm.runInContext(code, context);
  return moduleObj.exports;
}

const legacy = loadLegacyScale();

assert.strictEqual(TOTAL_QUESTIONS, 26, "量表应为 26 题");
assert.deepStrictEqual(GROUP_COUNTS, [9, 9, 8], "分组应为 9/9/8");
assert.deepStrictEqual(
  SCALE_GROUPS.map((group) => group.key),
  [...legacy.SNAP_GROUPS.map((group) => group.key)],
  "维度顺序需与原始一致"
);
assert.deepStrictEqual(
  QUESTIONS.map((question) => question.text),
  [...legacy.SCALE.map((question) => question.text)],
  "题目文字与顺序必须与原始 scale.js 完全一致"
);
assert.deepStrictEqual(
  SCALE_OPTIONS.map((option) => option.label),
  [...legacy.SCALE_LABELS],
  "选项文字需与原始一致"
);
assert.deepStrictEqual(
  SCALE_OPTIONS.map((option) => option.value),
  [0, 1, 2, 3],
  "选项取值应为 0-3"
);

const buildMixed = (seed) =>
  Array.from({ length: 26 }, (_, index) => (index * seed + 1) % 4);

const cases = [
  new Array(26).fill(0),
  new Array(26).fill(1),
  new Array(26).fill(2),
  new Array(26).fill(3),
  (() => {
    const answers = new Array(26).fill(0);
    for (let index = 0; index < 15; index += 1) answers[index] = 1;
    return answers;
  })(),
  (() => {
    const answers = new Array(26).fill(0);
    for (let index = 18; index < 26; index += 1) answers[index] = 3;
    return answers;
  })(),
  buildMixed(3),
  buildMixed(7),
];

for (const answers of cases) {
  const original = legacy.scoreAnswers(answers);
  const next = scoreAnswers(answers);

  assert.strictEqual(next.answered, original.answered);
  assert.strictEqual(next.groups.length, original.groups.length);
  next.groups.forEach((group, index) => {
    const source = original.groups[index];
    assert.strictEqual(group.key, source.key);
    assert.strictEqual(group.count, source.count);
    assert.strictEqual(group.sum, source.sum);
    assert.strictEqual(group.mean, source.mean);
    assert.strictEqual(group.flagged, source.flagged);
  });

  assert.strictEqual(
    Object.prototype.hasOwnProperty.call(next, "level"),
    false,
    "重构后不得输出风险等级"
  );
  next.groups.forEach((group) => {
    assert.strictEqual(Object.prototype.hasOwnProperty.call(group, "level"), false);
  });
}

// 原始规则仍可复现（仅用于对照，重构后不再输出该字段）
assert.strictEqual(legacy.scoreAnswers(new Array(26).fill(2)).level, "high");
assert.strictEqual(
  scoreAnswers(new Array(26).fill(2)).level,
  undefined,
  "风险等级不得被意外启用"
);

assert.strictEqual(isComplete(new Array(26).fill(0)), true);
assert.strictEqual(isComplete([1, 2, 3]), false);
assert.strictEqual(isComplete(new Array(25).fill(0)), false);
assert.strictEqual(isComplete([9, ...new Array(25).fill(0)]), false);

assert.throws(() => scoreAnswers([1, 2, 3]));
assert.throws(() => scoreAnswers(new Array(26).fill(4)));
assert.throws(() => scoreAnswers(new Array(26).fill(-1)));
assert.throws(() => scoreAnswers(new Array(26).fill("x")));

assert.deepStrictEqual({ ...UNVERIFIED_CUTOFFS }, { high: 1.67, mid: 1.0 });

console.log(
  "screening 自检通过：26 题、9/9/8 分组、选项与计分与原 scale.js 一致，风险等级未启用"
);
