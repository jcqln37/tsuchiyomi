// 実行: node tests/test.js
const assert = require('node:assert');
const { CROPS, ADVICE } = require('../js/data.js');
const { diagnose, adviceFor } = require('../js/calc.js');

// [作物, pH, EC, 期待するpH判定, 期待するEC判定]（手で判定した値）
const cases = [
  ['blueberry', 4.0, 0.2, 'low', 'unknown'],
  ['blueberry', 4.5, 0.2, 'ok', 'unknown'],
  ['blueberry', 5.5, 0.2, 'high', 'unknown'],
  ['grape', 6.0, 0.05, 'low', 'unknown'],
  ['grape', 6.8, 0.3, 'ok', 'unknown'],
  ['grape', 7.3, 0.8, 'high', 'unknown'],
  ['strawberry', 5.0, 0.1, 'low', 'low'],
  ['strawberry', 6.0, 0.3, 'ok', 'ok'],
  ['strawberry', 7.0, 0.8, 'high', 'high'],
  ['strawberry', 5.5, 0.5, 'ok', 'ok'],
  // 境界値: 適正域の両端は適正、すぐ外は低い・高い（EC はイチゴだけ判定）
  ['blueberry', 4.3, 0.2, 'ok', 'unknown'],
  ['blueberry', 4.8, 0.2, 'ok', 'unknown'],
  ['blueberry', 4.29, 0.2, 'low', 'unknown'],
  ['blueberry', 4.81, 0.2, 'high', 'unknown'],
  ['grape', 6.5, 0.1, 'ok', 'unknown'],
  ['grape', 7.0, 0.5, 'ok', 'unknown'],
  ['grape', 6.49, 0.09, 'low', 'unknown'],
  ['grape', 7.01, 0.51, 'high', 'unknown'],
  ['strawberry', 6.5, 0.2, 'ok', 'ok'],
  ['strawberry', 5.49, 0.19, 'low', 'low'],
  ['strawberry', 6.51, 0.51, 'high', 'high'],
];
for (const [c, ph, ec, wph, wec] of cases) {
  const r = diagnose(CROPS[c], ph, ec);
  assert.deepStrictEqual([r.ph, r.ec], [wph, wec], `${c} pH${ph} EC${ec}`);
}
for (const [ph, ec] of [['', '0.2'], ['abc', '0.2'], ['15', '0.2'], ['6', '-1']]) {
  assert.strictEqual(diagnose(CROPS.grape, ph, ec).errors.length, 1, `入力 ${ph}/${ec}`);
}
// 作物が見つからないときは例外でなく理由を返す
assert.strictEqual(diagnose(CROPS.nothing, '6', '0.2').errors.length, 1, '未定義の作物');
for (const c of Object.values(CROPS)) {
  for (const r of [c.ph, c.ec]) if (r) assert.ok(r.source, `${c.name} の出典がない`);
}

// 対応の方向: すべての作物・判定に文がある
for (const [key, c] of Object.entries(CROPS)) {
  for (const item of ['ph', 'ec']) {
    const verdicts = c[item] ? ['low', 'ok', 'high'] : ['unknown'];
    for (const v of verdicts) assert.ok(adviceFor(c, item, v, ADVICE), `${key} ${item} ${v} の文がない`);
  }
}
// ブルーベリー: pH の文は作物専用（石灰をすすめる共通文に落ちない）。石灰資材をすすめる言い回しがない
for (const v of ['low', 'ok', 'high']) {
  const a = adviceFor(CROPS.blueberry, 'ph', v, ADVICE);
  assert.strictEqual(a, CROPS.blueberry.advice.ph[v], `ブルーベリー pH ${v} が共通文になっている`);
  assert.ok(!/苦土石灰|石灰資材で/.test(a.text), `ブルーベリー pH ${v} で石灰をすすめている`);
}
assert.ok(/石灰は使わない/.test(CROPS.blueberry.advice.ph.low.text), 'ブルーベリー pH 低いで石灰を止めていない');
// イチゴの EC が高いときは、測り方が未確認の「1.5 mS/cm」を出さない
assert.ok(!/1\.5/.test(adviceFor(CROPS.strawberry, 'ec', 'high', ADVICE).text), 'イチゴ EC 高いで 1.5 を出している');
console.log('OK');
