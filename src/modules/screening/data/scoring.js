// 分维度均分计算。纯函数，不涉及风险等级与阈值解释。
import { QUESTIONS, SCALE_GROUPS } from "./questions.js";

// 待核实阈值：按任务要求仅保存，不参与任何计算或结果展示。
export const UNVERIFIED_CUTOFFS = Object.freeze({ high: 1.67, mid: 1.0 });

function isValidAnswer(value) {
  return typeof value === "number" && value >= 0 && value <= 3;
}

export function isComplete(answers) {
  return (
    Array.isArray(answers) &&
    answers.length === QUESTIONS.length &&
    answers.every(isValidAnswer)
  );
}

export function scoreAnswers(answers) {
  if (!Array.isArray(answers) || answers.length !== QUESTIONS.length) {
    throw new Error(`答案数量不正确，应为 ${QUESTIONS.length} 题`);
  }
  if (!answers.every(isValidAnswer)) {
    throw new Error("答案取值范围应为 0-3");
  }

  let offset = 0;
  const groups = SCALE_GROUPS.map((group) => {
    const slice = answers.slice(offset, offset + group.items.length);
    offset += group.items.length;
    const sum = slice.reduce((total, value) => total + value, 0);
    const mean = Math.round((sum / slice.length) * 100) / 100;
    const flagged = slice.filter((value) => value >= 2).length;
    return {
      key: group.key,
      title: group.title,
      count: slice.length,
      sum,
      mean,
      flagged,
    };
  });

  return { groups, answered: answers.length, total: QUESTIONS.length };
}
