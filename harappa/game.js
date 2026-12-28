const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls = '', html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const mix = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

/* ---------- 音と声 ---------- */
let sound = true;
try { sound = localStorage.getItem('harappa-sound') !== '0'; } catch {}
let ac;
function wake() { // iPhoneは、指を離したときでないと音を始められない
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch {}
}
['pointerup', 'touchend', 'click', 'keydown'].forEach((t) => addEventListener(t, wake));
function tone(notes, type = 'triangle', vol = 0.16) {
  if (!sound || !ac || ac.state !== 'running') return;
  notes.forEach(([f, at, len]) => {
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + 0.02);
  });
}
const pop = () => tone([[420, 0, 0.09], [700, 0.05, 0.14]]);
const ding = () => tone([[784, 0, 0.3], [1047, 0.12, 0.45]]);
const soft = () => tone([[330, 0, 0.16], [294, 0.12, 0.2]], 'sine');
const fanfare = () => tone([[523, 0, 0.2], [659, 0.15, 0.2], [784, 0.3, 0.2], [1047, 0.45, 0.7]]);

const synth = window.speechSynthesis;
let voice = null;
const findVoice = () => { const v = synth ? synth.getVoices().filter((x) => /^ja/i.test(x.lang)) : []; voice = v.find((x) => /Kyoko|O-ren|Google/.test(x.name)) || v[0] || null; };
if (synth) { findVoice(); synth.addEventListener?.('voiceschanged', findVoice); }
// 画面の上にも同じ言葉を出す。声が出ない端末でも、読む時間だけ待って先へ進む
function say(text, show = text) {
  $('#cap').textContent = show;
  const least = 350 + text.length * 110;
  if (synth && !voice) findVoice(); // 声の一覧は遅れて届くことがある
  if (!sound || !synth || !voice) return wait(least);
  return new Promise((done) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP'; u.voice = voice; u.rate = 0.92; u.pitch = 1.15;
    u.onend = done; u.onerror = () => setTimeout(done, least);
    say.now = u; // 途中で片付けられて onend が来ないのを防ぐ
    synth.cancel(); synth.speak(u); setTimeout(done, least + 3000);
  });
}
const hush = () => { if (synth) synth.cancel(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });

/* ---------- 画面の切り替え ---------- */
const stage = $('#stage');
let turn = 0; // 画面が変わるたびに増える。古い遊びの続きが動かないようにする
let playing = null;
function goHome() { turn++; hush(); $('#play').hidden = true; $('#home').hidden = false; stage.replaceChildren(); }
async function start(name) {
  const me = ++turn; playing = name;
  document.querySelectorAll('.bit').forEach((b) => b.remove());
  const live = () => me === turn;
  $('#home').hidden = true; $('#play').hidden = false;
  const game = GAMES[name];
  $('#dots').innerHTML = '<i></i>'.repeat(game.rounds); $('#dots').hidden = false;
  for (let i = 0; i < game.rounds; i++) {
    const box = el('div', 'fill ' + name); stage.replaceChildren(box);
    await game.round(box, i, live);
    if (!live()) return;
    $('#dots').children[i].classList.add('on');
  }
  finish(live);
}
function finish(live) {
  const box = el('div', 'fill end', '<h2>できた！</h2><div class="pals happy"></div><nav><button class="go">もういっかい</button><button class="go alt">おしまい</button></nav>');
  mix(Object.keys(ANIMALS)).slice(0, 3).forEach((k) => $('.pals', box).append(el('div', '', animal(k))));
  const [again, end] = box.querySelectorAll('nav button');
  // 遊んでいた指がそのまま当たらないように、少し待ってから効かせる
  setTimeout(() => { again.onclick = () => start(playing); end.onclick = goHome; }, 700);
  stage.replaceChildren(box); fanfare(); confetti();
  wait(700).then(() => live() && say('できた！ すごいね！', ''));
}
function confetti() {
  for (let i = 0; i < 36; i++) {
    const b = el('i', 'bit');
    b.style.cssText = `left:${Math.random() * 100}vw;background:${['#d8452e', '#f6bd34', '#2f7fb8', '#fff6e2', '#d9577f'][i % 5]};--x:${rnd(-80, 80)}px;--r:${rnd(300, 900)}deg;animation-delay:${Math.random() * 0.9}s`;
    document.body.append(b); setTimeout(() => b.remove(), 3700);
  }
}
const again = (node, cls) => { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); };
// 指が触れた瞬間に動かす（2歳は押したまま離さないことがある）。キーボードでも押せる
function onTap(b, fn) {
  b.addEventListener('pointerdown', (e) => { if (e.button === 0) fn(e); });
  b.addEventListener('click', (e) => { if (e.detail === 0) fn(e); });
}

/* ---------- 遊び ---------- */
const NUM = ['ゼロ', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう', 'じゅう'];
const KO = ['ゼロこ', 'いっこ', 'にこ', 'さんこ', 'よんこ', 'ごこ', 'ろっこ', 'ななこ', 'はっこ', 'きゅうこ', 'じゅっこ'];
let guests = [];

const GAMES = {
  // 2歳：触ると動物が出てくる。まちがいはない
  baa: {
    rounds: 3,
    round(box, i, live) {
      if (i === 0) guests = mix(Object.keys(ANIMALS));
      const hides = mix(HIDES);
      say(i ? 'つぎは だれかな？' : 'だれが いるかな？ さわってみて');
      return new Promise((done) => {
        let last = 0, found = 0;
        guests.slice(i * 3, i * 3 + 3).forEach((k, n) => {
          const b = el('button', 'spot', `<div class="a">${animal(k)}</div><div class="f">${svg(hides[n], '0 0 100 60')}</div>`);
          b.setAttribute('aria-label', 'かくれている どうぶつ');
          onTap(b, () => {
            const a = ANIMALS[k]; last = Date.now(); pop();
            if (!b.classList.contains('out')) { b.classList.add('out', 'happy'); b.setAttribute('aria-label', a.n); found++; say(`ばあ！ ${a.n}さん`); } else { again($('.a', b), 'hop'); say(a.cry); }
          });
          box.append(b);
        });
        // 全員見つけても、さわって遊んでいる間は次へ行かない
        const t = setInterval(() => { if (!live()) { clearInterval(t); return done(); } if (found === 3 && Date.now() - last > 3500) { clearInterval(t); done(); } }, 200);
      });
    },
  },

  // 2歳：形を同じ穴へ運ぶ。近くで離せば入り、2回さわるだけでも入る
  fit: {
    rounds: 5,
    round(box, i, live) {
      const all = mix(Object.keys(SHAPES));
      const set = i === 0 ? ['maru', 'shikaku'] : i === 1 ? ['maru', 'shikaku', 'sankaku'] : all.slice(0, 3);
      const board = el('div', 'board'), tray = el('div', 'tray'), holes = {};
      box.append(board, tray);
      mix(set).forEach((k) => { const h = holes[k] = el('div', 'hole' + (i < 3 ? ' hint' : ''), hole(k)); h.style.setProperty('--c', SHAPES[k].c); board.append(h); });
      say('おなじ かたちに いれてね');
      return new Promise((done) => {
        let left = set.length;
        mix(set).forEach((k) => {
          const p = el('button', 'p', shape(k)), h = holes[k];
          p.setAttribute('aria-label', SHAPES[k].n);
          let id = null, x0, y0, moved = 0, taps = 0, fixed = false;
          const move = (dx, dy) => { p.style.transform = `translate(${dx}px,${dy}px)`; };
          const gap = (t) => { const a = p.getBoundingClientRect(), b = t.getBoundingClientRect(); return [b.x + b.width / 2 - a.x - a.width / 2, b.y + b.height / 2 - a.y - a.height / 2]; };
          const settle = () => {
            if (fixed) return; fixed = true;
            const m = new DOMMatrix(getComputedStyle(p).transform), [dx, dy] = gap(h);
            p.classList.remove('drag'); move(m.e + dx, m.f + dy); left--;
            setTimeout(() => {
              if (!live()) return done();
              p.classList.add('gone'); h.classList.add('happy'); h.innerHTML = shape(k); again(h, 'hop'); ding();
              const s = say(SHAPES[k].n + '！');
              if (!left) s.then(() => wait(700)).then(done);
            }, 300);
          };
          const tapped = () => {
            if (fixed) return;
            if (++taps > 1) return settle();
            pop(); say(SHAPES[k].n); again(p, 'hop'); again(h, 'call');
          };
          p.addEventListener('pointerdown', (e) => { if (id !== null || fixed || e.button) return; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; moved = 0; p.setPointerCapture(id); p.classList.add('drag'); });
          p.addEventListener('pointermove', (e) => { if (e.pointerId !== id || fixed) return; const dx = e.clientX - x0, dy = e.clientY - y0; moved = Math.max(moved, Math.hypot(dx, dy)); move(dx, dy); });
          const up = (e) => {
            if (e.pointerId !== id) return; id = null;
            if (fixed) return;
            p.classList.remove('drag');
            if (moved < 12) { move(0, 0); if (e.type === 'pointerup') tapped(); return; }
            const size = h.offsetWidth, near = Object.values(holes).map((t) => [Math.hypot(...gap(t)), t]).sort((a, b) => a[0] - b[0])[0];
            if (near[1] === h && near[0] < size * 0.85) return settle();
            move(0, 0);
            if (near[0] < size * 0.6 && !near[1].classList.contains('happy')) { soft(); say(`${SHAPES[k].n}は どこかな？`); again(h, 'call'); }
          };
          p.addEventListener('pointerup', up); p.addEventListener('pointercancel', up);
          p.addEventListener('click', (e) => { if (e.detail === 0) tapped(); });
          tray.append(p);
        });
      });
    },
  },

  // 4歳：言われた数だけ、お皿にのせて渡す
  count: {
    rounds: 5,
    round(box, i, live) {
      if (i === 0) guests = mix(Object.keys(ANIMALS));
      const who = ANIMALS[guests[i]], [f, other] = mix(Object.keys(FOODS));
      const n = rnd(...[[1, 3], [3, 4], [3, 5], [5, 6], [6, 8]][i]);
      const ask = `${FOODS[f].n}を ${KO[n]} ちょうだい`, shown = `${FOODS[f].n}を ${n}こ ちょうだい`;
      box.innerHTML = `<div class="who"><div class="a">${animal(guests[i])}</div><button class="bubble" aria-label="もういちど きく"><span class="want">${food(f)}<span>${n}</span></span>${i < 3 ? `<span class="pips">${'<i></i>'.repeat(n)}</span>` : ''}</button></div><div class="ten dish"></div><div class="ten crate"></div><button class="go">どうぞ</button>`;
      const dish = $('.dish', box), crate = $('.crate', box), go = $('.go', box);
      let on = [], busy = false;
      const stock = i < 2 ? Array(10).fill(f) : mix([...Array(9 - (i < 4 ? 1 : 0)).fill(f), ...Array(i < 4 ? 2 : 1).fill(other)]).slice(0, 10);
      const kinds = stock.map((k) => ({ k, on: false }));
      const draw = () => {
        dish.replaceChildren(...on.map((t) => t.b), ...Array.from({ length: 10 - on.length }, () => el('i')));
        kinds.forEach((t) => { if (!t.on) t.slot.replaceChildren(t.b); });
      };
      kinds.forEach((t) => {
        t.slot = el('span'); crate.append(t.slot);
        t.b = el('button', '', food(t.k)); t.b.setAttribute('aria-label', FOODS[t.k].n);
        onTap(t.b, () => {
          if (busy) return;
          t.on = !t.on; pop(); kinds.forEach((x) => x.b.classList.toggle('new', x === t));
          if (t.on) { on.push(t); say(NUM[on.length], String(on.length)); } else { on = on.filter((x) => x !== t); say(on.length ? NUM[on.length] : 'からっぽ', String(on.length)); }
          draw();
        });
      });
      draw(); say(ask, shown);
      onTap($('.bubble', box), () => { if (!busy) say(ask, shown); });
      return new Promise((done) => {
        go.onclick = async () => {
          if (busy) return; busy = true;
          const wrong = on.some((t) => t.k !== f);
          if (!wrong && on.length === n) {
            // いっしょに数え直してから食べる
            for (let c = 0; c < n; c++) { again(on[c].b, 'hop'); await Promise.race([say(NUM[c + 1], String(c + 1)), wait(1300)]); if (!live()) return done(); }
            $('.a', box).classList.add('happy'); again($('.a', box), 'hop'); ding();
            on.forEach((t) => { t.b.style.visibility = 'hidden'; });
            await say('ぴったり！ ありがとう！'); await wait(600); return done();
          }
          soft(); again($('.a', box), 'no');
          if (!on.length) await say(ask, shown);
          else if (wrong) await say(`${FOODS[f].n}だけ ほしいな`);
          else await say(`${KO[on.length]} あるね。${KO[n]} ほしいな`, `${on.length}こ あるね。${n}こ ほしいな`);
          busy = false;
        };
      });
    },
  },

  // 4歳：くり返しのきまりを見つける
  next: {
    rounds: 5,
    round(box, i, live) {
      const rule = [[0, 1], [0, 1], mix([[0, 0, 1], [0, 1, 1]])[0], [0, 1, 2], [0, 1, 2]][i];
      const useAnimals = i % 2 === 1, bag = useAnimals ? ANIMALS : FOODS, draw1 = useAnimals ? animal : food;
      const items = mix(Object.keys(bag)).slice(0, 3);
      const row = Array.from({ length: 6 }, (_, n) => items[rule[n % rule.length]]);
      const blank = i === 4 ? rnd(2, 4) : 5, ans = row[blank];
      const q = blank === 5 ? 'つぎは なに？' : 'ここは なに？';
      box.innerHTML = '<div class="rail"><div class="train"></div></div><div class="opts"></div>';
      const train = $('.train', box);
      train.append(el('div', 'engine', svg('<path d="M52 8h44v84H52z" fill="#2f7fb8"/><path d="M8 48h50v44H8z" fill="#3f95d0"/><path d="M46 4h54v10H46z" fill="#22597f"/><path d="M60 24h26v24H60z" fill="#fff6e2"/><path d="M16 24h18l-4 24H20z" fill="#22597f"/><path d="M8 76L0 96h20z" fill="#f6bd34"/><circle cx="12" cy="62" r="7" fill="#f6bd34"/><g fill="#2f2b3a" stroke="#e9dcc6" stroke-width="5"><circle cx="32" cy="104" r="14"/><circle cx="74" cy="104" r="14"/></g>', '0 0 100 120')));
      const cars = row.map((k, n) => { const c = el('div', 'car' + (n === blank ? ' q' : ''), `<div class="load">${n === blank ? '？' : draw1(k)}</div><div class="bed"></div>`); c.style.setProperty('--c', ['#e4572e', '#f0b020', '#4c9a4a'][n % 3]); train.append(c); return c; });
      let reading = 0;
      const read = async () => {
        const r = ++reading;
        for (let n = 0; n < 6; n++) {
          again(cars[n], 'say');
          await Promise.race([n === blank ? say(q) : say(bag[row[n]].n), wait(1600)]);
          if (!live() || r !== reading) return;
        }
        $('#cap').textContent = q;
      };
      onTap($('.rail', box), () => { if (!won) read(); });
      let won = false;
      read();
      return new Promise((done) => {
        mix(items).forEach((k) => {
          const b = el('button', '', draw1(k)); b.setAttribute('aria-label', bag[k].n);
          b.onclick = async () => {
            if (won) return;
            if (k !== ans) { soft(); again(b, 'no'); reading++; const r = reading; await say(`${bag[k].n}かな？ もういちど みてみよう`); if (live() && !won && r === reading) read(); return; }
            won = true; reading++; ding();
            const c = cars[blank]; c.classList.add('got'); $('.load', c).innerHTML = draw1(k); again(c, 'say'); train.classList.add('happy');
            await say(`${bag[k].n}！ せいかい！`); if (!live()) return done();
            tone([[880, 0, 0.35], [1109, 0, 0.35], [880, 0.45, 0.6], [1109, 0.45, 0.6]], 'triangle', 0.09); train.classList.add('off'); say('しゅっぱつ しんこう！');
            await wait(1700); done();
          };
          $('.opts', box).append(b);
        });
      });
    },
  },
};

/* ---------- 入口 ---------- */
const cake = (n) => {
  const xs = Array.from({ length: n }, (_, i) => 50 + (i - (n - 1) / 2) * 16);
  return svg(xs.map((x) => `<path d="M${x} 24q-6 7 0 11q6-4 0-11z" fill="#d8452e"/><rect x="${x - 3}" y="35" width="6" height="19" rx="2" fill="#2f7fb8"/>`).join('') + '<rect x="12" y="52" width="76" height="40" rx="8" fill="#fff6e2"/><path d="M12 60q0-8 8-8h60q8 0 8 8v6q-6 9-12.600 0q-6.300 9-12.600 0q-6.300 9-12.600 0q-6.300 9-12.600 0q-6.300 9-12.600 0q-6.300 9-13 0z" fill="#d9577f"/>', '0 18 100 76');
};
$('#c2').innerHTML = cake(2) + '2さい'; $('#c4').innerHTML = cake(4) + '4さい';
const put = (x, y, s, d) => `<g transform="translate(${x} ${y}) scale(${s})">${d}</g>`;
const ICONS = {
  baa: put(15, -6, 0.7, ANIMALS.usagi.d()) + put(5, 46, 0.9, HIDES[0]),
  fit: put(0, 26, 0.58, `<g fill="${SHAPES.maru.c}">${SHAPES.maru.p}</g>${face(9, 46, 55)}`) + put(46, 2, 0.52, `<g fill="${SHAPES.hoshi.c}" stroke="${SHAPES.hoshi.c}">${SHAPES.hoshi.p}</g>${face(9, 48, 57)}`) + put(54, 52, 0.46, `<g fill="${SHAPES.shikaku.c}">${SHAPES.shikaku.p}</g>${face(9, 46, 55)}`),
  count: put(28, 0, 0.44, FOODS.ringo.d) + put(4, 38, 0.44, FOODS.ringo.d) + put(52, 38, 0.44, FOODS.ringo.d) + '<path d="M0 80h100q-6 18-26 18H26Q6 98 0 80z" fill="#8fbfd6"/>',
  next: put(0, 4, 0.38, FOODS.ichigo.d) + put(33, 4, 0.38, FOODS.banana.d) + put(66, 4, 0.38, FOODS.ichigo.d) + '<path d="M0 46h30v18H0z" fill="#e4572e"/><path d="M34 46h30v18H34z" fill="#f0b020"/><path d="M68 46h30v18H68z" fill="#4c9a4a"/>' + [8, 22, 42, 56, 76, 90].map((x) => `<circle cx="${x}" cy="66" r="5" fill="${INK}"/>`).join(''),
};
document.querySelectorAll('.pick').forEach((b) => { const g = b.dataset.g; $('.pic', b).innerHTML = svg(ICONS[g], g === 'next' ? '-2 -8 104 90' : '0 0 100 100'); b.onclick = () => { pop(); start(g); }; });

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
['gesturestart', 'contextmenu', 'dragstart', 'selectstart', 'dblclick'].forEach((t) => document.addEventListener(t, (e) => e.preventDefault()));
document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
