// 画面の入力と表示。判定は calc.js の diagnose に任せる
const LABELS = { low: '低い', ok: '適正', high: '高い', unknown: '基準未確認' };

const $ = (id) => document.getElementById(id);

for (const [key, crop] of Object.entries(CROPS)) {
  $('crop').add(new Option(crop.name, key));
}

function row(title, unit, verdict, range, advice) {
  const div = document.createElement('div');
  div.className = 'row';
  const head = document.createElement('p');
  head.innerHTML = `<span class="item"></span><span class="verdict ${verdict}"></span>`;
  head.querySelector('.item').textContent = title;
  head.querySelector('.verdict').textContent = LABELS[verdict];
  div.append(head);
  if (range || !advice) {
    const sub = document.createElement('p');
    sub.className = 'note';
    sub.textContent = range
      ? `適正の目安: ${range.min}〜${range.max}${unit}（出典: ${range.source}）`
      : 'この作物の基準値は、まだ確認できていません。';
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
    row('pH', '', r.ph, crop.ph, adviceFor(crop, 'ph', r.ph, ADVICE)),
    row('EC', ' mS/cm', r.ec, crop.ec, adviceFor(crop, 'ec', r.ec, ADVICE)),
  );
  const tail = document.createElement('p');
  tail.className = 'note';
  tail.textContent = '対応は方向だけを示しています。量は土の状態で変わるため、ここでは出していません。';
  out.append(tail);
});
