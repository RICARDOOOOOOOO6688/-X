/* SNAP-IV 26 题（家长版）简化量表 + 评分规则
   评分：0 完全没有 / 1 偶尔 / 2 经常 / 3 非常明显
   分维度均分：≥1.67 高风险，≥1.0 需关注，<1.0 参考范围 */
var SNAP_GROUPS = [
  {
    key: 'inattention',
    title: '注意力不足',
    desc: '与专注、条理和任务完成有关的表现',
    items: [
      { t: '难以专注于细节，作业或活动中常出现粗心错误', e: '例：漏题、看错小数点' },
      { t: '难以持续专注于任务或游戏活动', e: '例：看书几分钟就换一本' },
      { t: '和他说话时，常常像没在听', e: '例：叫两三遍才有反应' },
      { t: '常常不能按要求完成作业或家务', e: '例：写到一半就跑开' },
      { t: '难以有条理地安排任务和活动', e: '例：书包、书桌长期杂乱' },
      { t: '回避或不愿意做需要持续用脑的事', e: '例：一提写作业就强烈抵触' },
      { t: '常常丢失学习或活动要用的东西', e: '例：反复丢橡皮、笔、水杯' },
      { t: '容易被外界刺激分心', e: '例：窗外有动静就抬头看' },
      { t: '日常活动中健忘', e: '例：忘记老师布置的作业' }
    ]
  },
  {
    key: 'hyperactivity',
    title: '多动 / 冲动',
    desc: '与活动量、等待和冲动控制有关的表现',
    items: [
      { t: '手脚不停动，坐着时扭来扭去', e: '例：吃饭时腿一直抖' },
      { t: '在需要坐好的场合离开座位', e: '例：上课时起身走动' },
      { t: '在不合适的场合跑动或攀爬', e: '例：商场、教室走廊' },
      { t: '难以安静地玩或参加休闲活动', e: '例：拼图坐不住五分钟' },
      { t: '总是动个不停，像装了马达', e: '例：一刻也停不下来' },
      { t: '话特别多', e: '例：一开口就停不下来' },
      { t: '问题没问完就抢着回答', e: '例：打断老师提问' },
      { t: '难以等待轮到自己', e: '例：排队、集体游戏时插队' },
      { t: '打断或打扰别人', e: '例：插话、打断大人交谈' }
    ]
  },
  {
    key: 'oppositional',
    title: '对立违抗',
    desc: '与规则、要求和情绪对抗有关的表现',
    items: [
      { t: '常常发脾气', e: '例：小事就爆发' },
      { t: '常常与大人争辩', e: '例：每件事都要辩几句' },
      { t: '常常主动违抗或拒绝服从要求', e: '例：明知该做却说「就不」' },
      { t: '常常故意惹恼别人', e: '例：故意逗弟弟妹妹' },
      { t: '常把自己的错误归咎于他人', e: '例：「都怪他先惹我」' },
      { t: '容易被别人惹恼', e: '例：一句玩笑就翻脸' },
      { t: '常表现出愤怒或怨恨', e: '例：记仇、说气话' },
      { t: '常常心存报复', e: '例：想「找机会还回去」' }
    ]
  }
];

var SCALE_LABELS = ['完全没有', '偶尔出现', '经常出现', '非常明显'];
var CUTOFF_HIGH = 1.67;
var CUTOFF_MID = 1.0;

var SCALE = [];
SNAP_GROUPS.forEach(function (g, gi) {
  g.offset = SCALE.length;
  g.items.forEach(function (it) {
    SCALE.push({ text: it.t, example: it.e, group: gi });
  });
});

function levelOf(mean) {
  if (mean >= CUTOFF_HIGH) return 'high';
  if (mean >= CUTOFF_MID) return 'mid';
  return 'low';
}

function scoreAnswers(answers) {
  if (!Array.isArray(answers) || answers.length !== SCALE.length) {
    throw new Error('答案数量不正确，应为 ' + SCALE.length + ' 题');
  }
  if (answers.some(function (a) { return !(a >= 0 && a <= 3); })) {
    throw new Error('答案取值范围应为 0-3');
  }
  var rank = { low: 0, mid: 1, high: 2 };
  var level = 'low';
  var groups = SNAP_GROUPS.map(function (g) {
    var slice = answers.slice(g.offset, g.offset + g.items.length);
    var sum = slice.reduce(function (a, b) { return a + b; }, 0);
    var mean = Math.round((sum / slice.length) * 100) / 100;
    var flagged = slice.filter(function (v) { return v >= 2; }).length;
    var lv = levelOf(mean);
    if (rank[lv] > rank[level]) level = lv;
    return {
      key: g.key,
      title: g.title,
      count: slice.length,
      sum: sum,
      mean: Math.round(mean * 100) / 100,
      flagged: flagged,
      level: lv
    };
  });
  return { groups: groups, level: level, answered: answers.length };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    SNAP_GROUPS: SNAP_GROUPS,
    SCALE: SCALE,
    SCALE_LABELS: SCALE_LABELS,
    CUTOFF_HIGH: CUTOFF_HIGH,
    CUTOFF_MID: CUTOFF_MID,
    scoreAnswers: scoreAnswers
  };
}
