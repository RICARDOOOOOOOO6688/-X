// 0～3 分选项，文字照搬自 scale.js 的 SCALE_LABELS。

export const SCALE_OPTIONS = Object.freeze([
  { value: 0, label: "完全没有" },
  { value: 1, label: "偶尔出现" },
  { value: 2, label: "经常出现" },
  { value: 3, label: "非常明显" },
]);

export const OPTION_VALUES = SCALE_OPTIONS.map((option) => option.value);
