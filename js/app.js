// 画面の入力と表示。判定は calc.js の diagnose に任せる
const LABELS = { low: '低い', ok: '適正', high: '高い', unknown: '基準未確認' };

const $ = (id) => document.getElementById(id);

for (const [key, crop] of Object.entries(CROPS)) {
  $('crop').add(new Option(crop.name, key));
}

// 比色表の目盛りの範囲。範囲の外の値は端に針を置き、矢印をつける
const SCALES = {
  ph: { min: 4, max: 8, ticks: [4, 5, 6, 7, 8] },
  ec: { min: 0, max: 1.5, ticks: [0, 0.5, 1, 1.5] },
};

const pos = (scale, v) => Math.min(100, Math.max(0, ((v - scale.min) / (scale.max - scale.min)) * 100));

// 目盛りは結果の文字と同じ内容を絵で示すだけなので、読み上げからは外す
function scaleBar(key, value, range) {
  const scale = SCALES[key];
  const wrap = document.createElement('div');
  wrap.className = 'scale';
  wrap.setAttribute('aria-hidden', 'true');
  const track = document.createElement('div');
  track.className = `track ${key}`;
  if (range) {
    const band = document.createElement('div');
    band.className = 'band';
    const a = pos(scale, range.min), b = pos(scale, range.max);
    band.style.left = `${a}%`;
    band.style.width = `${Math.max(b - a, 1)}%`;
    track.append(band);
  }
  const needle = document.createElement('div');
  needle.className = 'needle';
  if (value < scale.min || value > scale.max) needle.classList.add('out');
  needle.style.left = '0%';
  track.append(needle);
  requestAnimationFrame(() => requestAnimationFrame(() => { needle.style.left = `${pos(scale, value)}%`; }));
  const ticks = document.createElement('div');
  ticks.className = 'ticks';
  for (const t of scale.ticks) {
    const s = document.createElement('span');
    s.style.left = `${pos(scale, t)}%`;
    s.textContent = t;
    ticks.append(s);
  }
  wrap.append(track, ticks);
  return wrap;
}

// text は入力されたままの文字（5.0 を 5 にしない）
function row(key, title, unit, text, verdict, range, advice) {
  const value = Number(text);
  const div = document.createElement('div');
  div.className = 'row';
  const head = document.createElement('p');
  head.className = 'row-head';
  head.innerHTML = '<span class="reading"><span class="item"></span><span class="value"></span><span class="unit"></span></span><span class="verdict"></span>';
  head.querySelector('.item').textContent = title;
  head.querySelector('.value').textContent = text;
  head.querySelector('.unit').textContent = unit;
  const v = head.querySelector('.verdict');
  v.classList.add(verdict);
  v.textContent = LABELS[verdict];
  div.append(head, scaleBar(key, value, range));
  if (range || !advice) {
    const sub = document.createElement('p');
    sub.className = range ? 'range' : 'note';
    if (range) {
      sub.append('適正の目安: ');
      const b = document.createElement('strong');
      b.textContent = `${range.min}〜${range.max}${unit ? ' ' + unit : ''}`;
      const s = document.createElement('span');
      s.className = 'note';
      s.textContent = `（出典: ${range.source}）`;
      sub.append(b, s);
    } else {
      sub.textContent = 'この作物の基準値は、まだ確認できていません。';
    }
    div.append(sub);
  }
  if (advice) {
    const p = document.createElement('p');
    p.className = 'advice';
    p.textContent = advice.text;
    if (advice.source) {
      const s = document.createElement('span');
      s.className = 'note';
      s.textContent = `（出典: ${advice.source}）`;
      p.append(s);
    }
    div.append(p);
  }
  return div;
}

$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  const crop = CROPS[$('crop').value];
  const r = diagnose(crop, $('ph').value, $('ec').value);
  const out = $('result');
  out.replaceChildren();

  if (r.errors.length) {
    const ul = document.createElement('ul');
    ul.className = 'errors';
    for (const msg of r.errors) {
      const li = document.createElement('li');
      li.textContent = msg;
      ul.append(li);
    }
    out.append(ul);
    return;
  }

  const h = document.createElement('h2');
  h.textContent = `${crop.name}の判定`;
  out.append(
    h,
    row('ph', 'pH', '', $('ph').value.trim(), r.ph, crop.ph, adviceFor(crop, 'ph', r.ph, ADVICE)),
    row('ec', 'EC', 'mS/cm', $('ec').value.trim(), r.ec, crop.ec, adviceFor(crop, 'ec', r.ec, ADVICE)),
  );
  const tail = document.createElement('p');
  tail.className = 'note';
  tail.textContent = '対応は方向だけを示しています。量は土の状態で変わるため、ここでは出していません。';
  out.append(tail);
});
