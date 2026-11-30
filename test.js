var assert = require('node:assert');
var s = require('./scale.js');

assert.strictEqual(s.SCALE.length, 26, '量表应为 26 题');
assert.deepStrictEqual(s.SNAP_GROUPS.map(function (g) { return g.items.length; }), [9, 9, 8]);

var zero = new Array(26).fill(0);
var r = s.scoreAnswers(zero);
assert.strictEqual(r.level, 'low');
r.groups.forEach(function (g) { assert.strictEqual(g.mean, 0); assert.strictEqual(g.flagged, 0); });

var all2 = new Array(26).fill(2);
assert.strictEqual(s.scoreAnswers(all2).level, 'high');

var inatt = new Array(26).fill(0);
for (var i = 0; i < 15; i++) inatt[i] = 1;
var r15 = s.scoreAnswers(inatt);
assert.strictEqual(r15.groups[0].mean, 1.67);
assert.strictEqual(r15.level, 'high', '15/9 恰好达到 1.67 阈值 -> high');

for (var j = 0; j < 9; j++) inatt[j] = 1;
inatt[0] = 0; inatt[1] = 0;
assert.strictEqual(s.scoreAnswers(inatt).level, 'mid', '低分进入关注区间');

var oddHigh = new Array(26).fill(0);
for (var k = 18; k < 26; k++) oddHigh[k] = 3;
var ro = s.scoreAnswers(oddHigh);
assert.strictEqual(ro.groups[2].mean, 3);
assert.strictEqual(ro.groups[2].flagged, 8);
assert.strictEqual(ro.level, 'high', '仅一个维度高风险也应为 overall high');

assert.throws(function () { s.scoreAnswers([1, 2, 3]); });
assert.throws(function () { s.scoreAnswers(new Array(26).fill(4)); });

console.log('scale.js 自检通过');
