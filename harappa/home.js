// 入口の画面と、全体のボタン
const cake = (n) => {
  const xs = Array.from({ length: n }, (_, i) => 50 + (i - (n - 1) / 2) * 15);
  return svg(xs.map((x) => `<path d="M${x} 24q-6 7 0 11q6-4 0-11z" fill="#d8452e"/><rect x="${x - 3}" y="35" width="6" height="19" rx="2" fill="#2f7fb8"/>`).join('') + '<rect x="12" y="52" width="76" height="40" rx="8" fill="#fff6e2"/><path d="M12 60q0-8 8-8h60q8 0 8 8v6q-6 9-12.600 0q-6.300 9-12.600 0q-6.300 9-12.600 0q-6.300 9-12.600 0q-6.300 9-12.600 0q-6.300 9-13 0z" fill="#d9577f"/>', '0 18 100 76');
};
const put = (x, y, s, d) => `<g transform="translate(${x} ${y}) scale(${s})">${d}</g>`;
const body1 = (k, c = SHAPES[k].c) => `<g fill="${c}" stroke="${c}" stroke-width="0">${SHAPES[k].p}</g>`;
const smile = (k) => body1(k) + face(9, SHAPES[k].y, SHAPES[k].y + 9);
const letter = (x, y, c, bg) => `<rect x="${x}" y="${y}" width="42" height="42" rx="9" fill="${bg}"/><text x="${x + 21}" y="${y + 31}" font-size="29" font-weight="700" text-anchor="middle" fill="#fff">${c}</text>`;
const MENU = [
  [2, [
    ['baa', 'いない<br>いない ばあ', put(15, -6, 0.7, ANIMALS.usagi.d()) + put(5, 46, 0.9, HIDES[0])],
    ['fit', 'かたはめ', put(0, 26, 0.58, smile('maru')) + put(46, 2, 0.52, smile('hoshi')) + put(54, 52, 0.46, smile('shikaku'))],
  ]],
  [3, [
    ['kage', 'かげあて', `<g style="filter:brightness(0);opacity:.75">${put(-4, 0, 0.62, ANIMALS.zou.d())}</g>` + put(42, 34, 0.62, ANIMALS.zou.d())],
    ['wake', 'なかま<wbr>わけ', put(2, 6, 0.34, body1('maru')) + put(14, 26, 0.3, body1('hoshi', '#e4572e')) + put(62, 6, 0.34, body1('shikaku')) + put(58, 28, 0.3, body1('hato', '#2f7fb8')) + '<path d="M0 54h46l-6 38H6z" fill="#c98f58"/><path d="M54 54h46l-6 38H60z" fill="#c98f58"/><circle cx="23" cy="73" r="9" fill="#e4572e"/><circle cx="77" cy="73" r="9" fill="#2f7fb8"/>'],
    ['pair', 'おなじの<wbr> どこ？', '<g transform="rotate(-7 30 50)"><rect x="4" y="16" width="44" height="62" rx="8" fill="#a9dbe0"/></g><g transform="rotate(7 70 50)"><rect x="52" y="16" width="44" height="62" rx="8" fill="#a9dbe0"/></g>' + put(6, 26, 0.4, FOODS.ichigo.d) + put(54, 26, 0.4, FOODS.ichigo.d)],
  ]],
  [4, [
    ['count', 'かぞえて<wbr> どうぞ', put(28, 0, 0.44, FOODS.ringo.d) + put(4, 38, 0.44, FOODS.ringo.d) + put(52, 38, 0.44, FOODS.ringo.d) + '<path d="M0 80h100q-6 18-26 18H26Q6 98 0 80z" fill="#8fbfd6"/>'],
    ['next', 'つぎは<wbr> なに？', put(0, 14, 0.38, FOODS.ichigo.d) + put(33, 14, 0.38, FOODS.banana.d) + put(66, 14, 0.38, FOODS.ichigo.d) + '<path d="M0 56h30v18H0z" fill="#e4572e"/><path d="M34 56h30v18H34z" fill="#f0b020"/><path d="M68 56h30v18H68z" fill="#4c9a4a"/>' + [8, 22, 42, 56, 76, 90].map((x) => `<circle cx="${x}" cy="76" r="5" fill="${INK}"/>`).join('')],
  ]],
  [5, [
    ['michi', 'みち<wbr>あんない', '<path d="M2 2h96v96H2z" fill="#a4d07c"/><path d="M34 2v96M66 2v96M2 34h96M2 66h96" stroke="#fff6e2" stroke-width="3"/>' + put(1, 64, 0.34, ANIMALS.usagi.d()) + put(67, 3, 0.3, FOODS.ringo.d) + '<path d="M18 58V18h34" fill="none" stroke="#d8452e" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 8l13 10-13 10z" fill="#d8452e" stroke="#d8452e" stroke-width="3" stroke-linejoin="round"/>'],
    ['tasu', 'あわせて<wbr> いくつ', put(0, 2, 0.36, FOODS.mikan.d) + put(64, 2, 0.36, FOODS.mikan.d) + '<path d="M50 10v22M39 21h22" stroke="#2f2b3a" stroke-width="7" stroke-linecap="round"/><text x="50" y="92" font-size="50" font-weight="700" text-anchor="middle" fill="#d8452e">2</text>'],
    ['moji', 'ことば<wbr>づくり', put(24, -4, 0.52, ANIMALS.neko.d()) + letter(5, 54, 'ね', '#2f7fb8') + letter(53, 54, 'こ', '#4c9a4a')],
  ]],
];
MENU.forEach(([age, games]) => {
  const a = el('div', 'age a' + age, `<div class="cake">${cake(age)}<span>${age}さい</span></div>`);
  games.forEach(([id, label, pic]) => {
    const b = el('button', 'pick', `<span class="pic">${svg(pic)}</span><b>${label}</b>`);
    b.dataset.g = id; b.onclick = () => { pop(); start(id); }; a.append(b);
  });
  $('#day').append(a);
});
[[NIGHT, '#dark'], [HOUSE, '#uchi']].forEach(([list, to]) => list.forEach(([id, label, note, pic]) => {
  const b = el('button', 'pick', `<span class="pic">${svg(pic())}</span><b>${label}</b><small>${note}</small>`);
  b.dataset.g = id; b.onclick = () => { pop(); start(id); }; $(to).append(b);
}));
const reg = el('button', 'pick reg', `<span class="pic">${svg('<rect x="6" y="26" width="88" height="60" rx="12" fill="#2f2b3a"/><path d="M34 26l6-12h20l6 12z" fill="#2f2b3a"/><circle cx="50" cy="56" r="21" fill="#fff6e2"/><circle cx="50" cy="56" r="13" fill="#4a9fdc"/><circle cx="81" cy="38" r="4" fill="#d8452e"/>')}</span><b>しゃしんと こえを いれる</b><small>おうちの ひとと いっしょに</small>`);
reg.onclick = openBook; $('#uchi').append(reg); loadUchi();

// 昼と夜の切り替え。前に見ていた方で開く
const turnTo = (to) => {
  document.body.classList.toggle('night', to === 'night'); document.body.classList.toggle('house', to === 'house');
  $('#day').hidden = to !== 'day'; $('#dark').hidden = to !== 'night'; $('#uchi').hidden = to !== 'house';
  document.querySelectorAll('#sky button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.sky === to));
  $('meta[name=theme-color]').content = { night: '#1c1a40', day: '#a9dbe0', house: '#f9cf8f' }[to];
  try { localStorage.setItem('harappa-sky', to); } catch {}
};
document.querySelectorAll('#sky button').forEach((b) => { b.onclick = () => { pop(); turnTo(b.dataset.sky); }; });
let sky = 'night'; try { sky = localStorage.getItem('harappa-sky') || sky; } catch {}
turnTo(['night', 'day', 'house'].includes(sky) ? sky : 'night');

const speaker = () => { $('#snd').innerHTML = svg(`<path d="M4 12h7l9-8v26l-9-8H4z" fill="${INK}"/>` + (sound ? `<path d="M24 11q5 6 0 12M28 7q9 10 0 20" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` : `<path d="M24 12l8 10M32 12l-8 10" stroke="#d8452e" stroke-width="3.500" stroke-linecap="round"/>`), '0 0 34 34'); $('#snd').setAttribute('aria-pressed', sound); };
$('#snd').onclick = () => { sound = !sound; try { localStorage.setItem('harappa-sound', sound ? '1' : '0'); } catch {} if (!sound) hush(); speaker(); pop(); };
speaker();

// 遊んでいる途中で出てしまわないように、もどるボタンは長押し
const hold = $('#hold'); let timer;
const release = () => { clearTimeout(timer); hold.classList.remove('on'); };
hold.addEventListener('pointerdown', (e) => { if (e.button) return; clearTimeout(timer); hold.classList.add('on'); timer = setTimeout(() => { release(); goHome(); }, 750); });
['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => hold.addEventListener(t, release));
hold.addEventListener('click', (e) => { if (e.detail === 0) goHome(); });

// 拡大、長押しメニュー、スクロールを止める
['gesturestart', 'contextmenu', 'dragstart', 'selectstart', 'dblclick'].forEach((t) => document.addEventListener(t, (e) => { if (!e.target.closest?.('input')) e.preventDefault(); }));
document.addEventListener('touchmove', (e) => { if (!e.target.closest('#book') || e.target.closest('canvas')) e.preventDefault(); }, { passive: false });
