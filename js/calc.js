// 計算だけを書く。画面（DOM）には触れない。施用量は出さない

// 戻り値: 'low' | 'ok' | 'high' | 'unknown'（基準未確認）。適正域の両端は適正に含める
function judge(value, range) {
  if (!range) return 'unknown';
  if (value < range.min) return 'low';
  if (value > range.max) return 'high';
  return 'ok';
}

// 入力が使えないときは理由を返す。使えるときは null
function inputError(label, text, min, max) {
  const s = String(text).trim();
  if (s === '') return `${label}を入力してください`;
  const v = Number(s);
  if (!Number.isFinite(v)) return `${label}は数字で入力してください`;
  if (v < min) return `${label}は${min}以上で入力してください`;
  if (v > max) return `${label}は${max}以下で入力してください`;
  return null;
}

function diagnose(crop, phText, ecText) {
  if (!crop) return { errors: ['作物を選んでください'] };
  const errors = [
    inputError('pH', phText, 0, 14),
    inputError('EC（mS/cm）', ecText, 0, Infinity),
  ].filter(Boolean);
  if (errors.length) return { errors };
  return { errors, ph: judge(Number(phText), crop.ph), ec: judge(Number(ecText), crop.ec) };
}

// 判定に対する「対応の方向」。作物の advice を優先し、なければ共通文（common = data.js の ADVICE）
// 戻り値: { text, source } または null
function adviceFor(crop, item, verdict, common) {
  const own = crop.advice && crop.advice[item] && crop.advice[item][verdict];
  return own || (common[item] && common[item][verdict]) || null;
}
if (typeof module !== 'undefined') module.exports = { judge, inputError, diagnose, adviceFor };
