// 3歳と5歳の遊び。共通の部品（say、onTap、carry など）は game.js にある

const pick = (a) => a[rnd(0, a.length - 1)];
// 影や耳の形が似ていて、影だけでは見分けられない組
const LOOKALIKE = [['kuma', 'panda'], ['neko', 'buta'], ['ringo', 'mikan']];
const clash = (a, b) => LOOKALIKE.some((p) => p.includes(a) && p.includes(b));

/* ---------- 3歳 ---------- */

// かげあて：影と同じものを選ぶ
GAMES.kage = {
  rounds: 5,
  round(box, i, live) {
    const useFood = i === 1 || i === 3, bag = useFood ? FOODS : ANIMALS, art = useFood ? food : animal;
    const set = [];
    for (const k of mix(Object.keys(bag))) if (set.length < (i < 2 ? 3 : 4) && !set.some((s) => clash(s, k))) set.push(k);
    const ans = set[0];
    box.innerHTML = `<div class="shade">${art(ans)}</div><div class="opts n${set.length}"></div>`;
    say('この かげ、だあれ？'.replace('だあれ', useFood ? 'なあに' : 'だあれ'));
    return new Promise((done) => {
      let won = false;
      mix(set).forEach((k) => {
        const b = el('button', '', art(k)); b.setAttribute('aria-label', bag[k].n);
        onTap(b, async () => {
          if (won) return;
          if (k !== ans) { soft(); again(b, 'no'); say(`${bag[k].n}かな？ かたちを よく みてね`); return; }
          won = true; ding();
          const s = $('.shade', box); s.classList.add('lit', 'happy'); again(s.firstElementChild, 'hop');
          await say(`${bag[k].n}${useFood ? '' : 'さん'}でした！`); await wait(700); done();
        });
        $('.opts', box).append(b);
      });
    });
  },
};

// なかまわけ：見るところ（種類、色、形、大きさ）を変えながら、かごに分ける
const COLORS = { あか: '#e4572e', あお: '#2f7fb8', きいろ: '#f0b020' };
function sortSet(i) {
  const names = mix(Object.keys(SHAPES));
  if (i === 0) {
    return { q: 'どうぶつと たべものに わけてね', bins: [['どうぶつ', animal('usagi')], ['たべもの', food('ringo')]],
      items: [...mix(Object.keys(ANIMALS)).slice(0, 3).map((k) => [animal(k), ANIMALS[k].n, 0]), ...mix(Object.keys(FOODS)).slice(0, 3).map((k) => [food(k), FOODS[k].n, 1])] };
  }
  if (i === 1 || i === 4) {
    const cs = Object.keys(COLORS).slice(0, i === 1 ? 2 : 3), per = 6 / cs.length;
    return { q: 'おなじ いろに わけてね', bins: cs.map((c) => [c, svg(`<circle cx="50" cy="50" r="38" fill="${COLORS[c]}"/>`)]),
      items: cs.flatMap((c, b) => Array.from({ length: per }, (_, n) => [shape(names[(b * 2 + n) % 5], COLORS[c]), `${c}い ${SHAPES[names[(b * 2 + n) % 5]].n}`, b])) };
  }
  if (i === 2) {
    const two2 = ['maru', 'sankaku'];
    return { q: 'おなじ かたちに わけてね', bins: two2.map((k) => [SHAPES[k].n, svg(`<g fill="#8a5a31" stroke="#8a5a31" stroke-width="0">${SHAPES[k].p}</g>`)]),
      items: two2.flatMap((k, b) => Object.keys(COLORS).map((c) => [shape(k, COLORS[c]), SHAPES[k].n, b])) };
  }
  const fs = mix(Object.keys(FOODS)).slice(0, 3), dot = (r) => svg(`<circle cx="50" cy="50" r="${r}" fill="#8a5a31"/>`);
  return { q: 'おおきいのと ちいさいのに わけてね', bins: [['おおきい', dot(42)], ['ちいさい', dot(17)]],
    items: fs.flatMap((k) => [[food(k), `おおきい ${FOODS[k].n}`, 0], [`<div class="mini">${food(k)}</div>`, `ちいさい ${FOODS[k].n}`, 1]]) };
}
GAMES.wake = {
  rounds: 5,
  round(box, i, live) {
    const s = sortSet(i), bins = el('div', 'bins'), tray = el('div', 'tray six');
    box.append(bins, tray); say(s.q);
    return new Promise((done) => {
      let left = s.items.length, held = null;
      const baskets = s.bins.map(([name, pic]) => { const b = el('button', 'bin', `<span class="tag">${pic}<b>${name}</b></span><span class="in"></span>`); bins.append(b); return b; });
      const put = async (it, to) => {
        if (it.c.fixed) return;
        if (held) { held.p.classList.remove('held'); held = null; }
        if (to !== baskets[it.bin]) { soft(); again(to, 'no'); say(`${it.n}は どっちかな？`); return; }
        left--; const last = !left;
        await it.c.fly($('.in', to)); if (!live()) return done();
        it.p.classList.add('gone'); $('.in', to).append(el('i', '', it.art)); ding();
        await say(it.n);
        if (last) { bins.classList.add('happy'); await say('ぜんぶ わけられたね！'); await wait(500); done(); }
      };
      baskets.forEach((b) => onTap(b, () => { if (held) put(held, b); }));
      mix(s.items).forEach(([art, n, bin]) => {
        const it = { art, n, bin, p: el('button', 'p', art) }; it.p.setAttribute('aria-label', n); tray.append(it.p);
        it.c = carry(it.p, baskets, (near, dist, x, y) => {
          const over = baskets.find((b) => { const r = b.getBoundingClientRect(); return x > r.left - 15 && x < r.right + 15 && y > r.top - 15 && y < r.bottom + 25; });
          if (over) put(it, over);
        }, () => { if (held) held.p.classList.remove('held'); held = it; it.p.classList.add('held'); pop(); say(n); });
      });
    });
  },
};

// おなじの どこ？：2枚ずつめくる。枚数は 4・6・8・12
GAMES.pair = {
  rounds: 4,
  round(box, i, live) {
    const n = [2, 3, 4, 6][i], [pc, lc] = [[2, 2], [2, 3], [2, 4], [3, 4]][i];
    const set = mix([...Object.keys(ANIMALS).map((k) => [animal(k), ANIMALS[k].n]), ...Object.keys(FOODS).map((k) => [food(k), FOODS[k].n])]).slice(0, n);
    const deck = el('div', 'deck'); box.append(deck);
    deck.style.cssText = `--pc:${pc};--pr:${(n * 2) / pc};--lc:${lc};--lr:${(n * 2) / lc}`;
    say(i ? 'おなじ えを みつけてね' : 'めくって、おなじ えを みつけてね');
    return new Promise((done) => {
      let open = [], left = n, busy = false;
      mix([...set, ...set]).forEach(([art, name]) => {
        const b = el('button', 'flip', `<span class="back">${svg('<path d="M50 50q-22-30 0-38q22 8 0 38q22-30 34-10q0 22-34 10q34 10 18 30q-22 4-18-30q-4 34-26 26q-10-20 26-26q-36 6-34-16q14-18 34 16z" fill="#fff6e2"/><circle cx="50" cy="50" r="9" fill="#f6bd34"/>')}</span><span class="front">${art}</span>`);
        b.setAttribute('aria-label', 'カード');
        onTap(b, async () => {
          if (busy || b.classList.contains('up')) return;
          b.classList.add('up'); b.setAttribute('aria-label', name); pop(); open.push([b, name]);
          const said = say(name);
          if (open.length < 2) return;
          const [[a, x], [c, y]] = open; open = []; busy = true;
          await Promise.race([said, wait(1500)]); if (!live()) return done();
          if (x === y) {
            [a, c].forEach((e) => { e.classList.add('happy'); again(e, 'hop'); }); ding(); busy = false;
            if (!--left) { busy = true; await say('ぜんぶ みつけた！'); await wait(500); done(); } else say('おなじ！');
          } else { await wait(500); [a, c].forEach((e) => { e.classList.remove('up'); e.setAttribute('aria-label', 'カード'); }); busy = false; }
        });
        deck.append(b);
      });
    });
  },
};

/* ---------- 5歳 ---------- */

// みちあんない：矢印を先に全部ならべてから動かす（順番に考える練習）
const DIR = { u: [0, -1, 'うえ', 0], r: [1, 0, 'みぎ', 90], d: [0, 1, 'した', 180], l: [-1, 0, 'ひだり', 270] };
const arrow = (d) => svg(`<path transform="rotate(${DIR[d][3]} 50 50)" d="M50 14L84 52H64v34H36V52H16z" fill="currentColor" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/>`);
const MAXSTEP = 12;
// マスは y*n+x の番号。全部の果物を回る最短の手数を数える
function shortest(n, from, goals, walls) {
  const key = (p, m) => p * 8 + m, seen = new Set([key(from, 0)]), full = (1 << goals.length) - 1;
  let line = [[from, 0, '']];
  while (line.length) {
    const nextLine = [];
    for (const [p, m, path] of line) {
      if (m === full) return path;
      for (const d in DIR) {
        const x = p % n + DIR[d][0], y = Math.floor(p / n) + DIR[d][1], q = y * n + x;
        if (x < 0 || y < 0 || x >= n || y >= n || walls.includes(q)) continue;
        const g = goals.indexOf(q), m2 = g < 0 ? m : m | (1 << g);
        if (!seen.has(key(q, m2))) { seen.add(key(q, m2)); nextLine.push([q, m2, path + d]); }
      }
    }
    line = nextLine;
  }
  return null;
}
function makeLevel(i) {
  const [n, w, g, lo, hi, detour] = [[3, 2, 1, 2, 3, 0], [4, 4, 1, 4, 5, 0], [4, 5, 1, 5, 7, 1], [5, 8, 1, 6, 9, 1], [5, 7, 2, 7, 10, 0]][i];
  for (;;) {
    const c = mix(Array.from({ length: n * n }, (_, k) => k)), from = c[0], goals = c.slice(1, 1 + g), walls = c.slice(1 + g, 1 + g + w);
    const path = shortest(n, from, goals, walls);
    if (!path || path.length < lo || path.length > hi) continue;
    const straight = Math.abs(from % n - goals[0] % n) + Math.abs(Math.floor(from / n) - Math.floor(goals[0] / n));
    if (detour && path.length <= straight) continue; // まっすぐ行けず、回り道がいる配置だけ使う
    return { n, from, goals, walls, path };
  }
}
GAMES.michi = {
  rounds: 5,
  round(box, i, live) {
    const { n, from, goals, walls } = makeLevel(i), f = pick(Object.keys(FOODS));
    if (i === 0) guests = mix(Object.keys(ANIMALS));
    const k = guests[i], who = ANIMALS[k].n;
    const q = goals.length > 1 ? `${who}さんを、${FOODS[f].n} ふたつとも とりに つれていってね` : `${who}さんを ${FOODS[f].n}まで つれていってね`;
    box.innerHTML = `<div class="field" style="--n:${n}"></div><div class="panel"><div class="steps"></div><div class="pad">${Object.keys(DIR).map((d) => `<button class="k ${d}" data-d="${d}" aria-label="${DIR[d][2]}">${arrow(d)}</button>`).join('')}<button class="k undo" aria-label="ひとつ けす">けす</button></div><button class="go">しゅっぱつ</button></div>`;
    const field = $('.field', box), steps = $('.steps', box);
    for (let p = 0; p < n * n; p++) field.append(el('div', 'cell', walls.includes(p) ? svg(HIDES[0], '0 0 100 60') : ''));
    const at = (e, p) => { e.style.left = `${(p % n) * 100 / n}%`; e.style.top = `${Math.floor(p / n) * 100 / n}%`; };
    const fruits = goals.map((g) => { const e = el('div', 'thing', food(f)); at(e, g); field.append(e); return e; });
    const hero = el('div', 'thing hero', animal(k)); at(hero, from); field.append(hero);
    let plan = [], busy = false;
    const draw = (now = -1) => { steps.innerHTML = Array.from({ length: MAXSTEP }, (_, s) => `<i class="${s === now ? 'now' : ''}${plan[s] ? ' on' : ''}">${plan[s] ? arrow(plan[s]) : ''}</i>`).join(''); };
    draw(); say(q);
    box.querySelectorAll('[data-d]').forEach((b) => onTap(b, () => { if (busy) return; if (plan.length === MAXSTEP) { soft(); return; } plan.push(b.dataset.d); pop(); say(DIR[b.dataset.d][2]); draw(); }));
    onTap($('.undo', box), () => { if (busy || !plan.length) return; plan.pop(); soft(); draw(); });
    return new Promise((done) => {
      onTap($('.go', box), async () => {
        if (busy) return;
        if (!plan.length) { say('やじるしを ならべてね'); return; }
        busy = true; hush();
        let p = from, bump = false; const got = new Set();
        for (let s = 0; s < plan.length; s++) {
          draw(s);
          const [dx, dy] = DIR[plan[s]], x = p % n + dx, y = Math.floor(p / n) + dy, to = y * n + x;
          if (x < 0 || y < 0 || x >= n || y >= n || walls.includes(to)) { bump = true; soft(); again(hero, 'no'); break; }
          p = to; at(hero, p); tone([[440 + s * 40, 0, 0.12]]); await wait(480); if (!live()) return done();
          const g = goals.indexOf(p);
          if (g >= 0 && !got.has(g)) { got.add(g); fruits[g].classList.add('gone'); ding(); }
          if (got.size === goals.length) break;
        }
        if (got.size === goals.length) { hero.classList.add('happy'); again(hero, 'hop'); await say('とうちゃく！ やったね！'); await wait(500); return done(); }
        await say(bump ? 'あれ、とおれないよ。どこを なおそうかな？' : 'まだ とどいてないよ。つづきを ならべてね'); if (!live()) return done();
        at(hero, from); fruits.forEach((e) => e.classList.remove('gone')); draw(); busy = false; // 並べた矢印は残して、直せるようにする
      });
    });
  },
};

// あわせて いくつ：たし算、10まであといくつ、のこりはいくつ
GAMES.tasu = {
  rounds: 5,
  round(box, i, live) {
    const f = pick(Object.keys(FOODS)), name = FOODS[f].n, one = `<span class="u">${food(f)}</span>`, gone = `<span class="u eaten">${food(f)}</span>`;
    let a, b, ans, q, sum, plates, hint;
    if (i < 3) {
      const total = rnd(...[[3, 5], [6, 8], [8, 10]][i]); a = rnd(Math.max(1, total - 5), Math.min(5, total - 1)); b = total - a; ans = total;
      if (i === 2 && Math.random() < 0.5) [a, b] = [b, a];
      q = `${KO[a]}と ${KO[b]}。あわせて いくつ？`; sum = `${a} ＋ ${b} ＝ ？`;
      plates = `<div class="plate">${one.repeat(a)}</div><div class="plate">${one.repeat(b)}</div>`; hint = '.u';
    } else if (i === 3) {
      a = rnd(4, 8); ans = 10 - a; q = `いま ${KO[a]}。あと いくつで じゅっこに なる？`; sum = `${a} ＋ ？ ＝ 10`;
      plates = `<div class="plate wide">${one.repeat(a)}${'<span class="u spot0"></span>'.repeat(ans)}</div>`; hint = '.spot0';
    } else {
      a = rnd(6, 9); b = rnd(2, 4); ans = a - b; q = `${KO[a]} あって、${KO[b]} たべたよ。のこりは いくつ？`; sum = `${a} − ${b} ＝ ？`;
      plates = `<div class="plate wide">${one.repeat(ans)}${gone.repeat(b)}</div>`; hint = '.u:not(.eaten)';
    }
    box.innerHTML = `<div class="plates">${plates}</div><button class="sum" aria-label="もういちど きく">${sum}</button><div class="nums"></div>`;
    say(`${name}が ${q}`, q); onTap($('.sum', box), () => { if (!busy) say(q); });
    let busy = false;
    const opts = new Set([ans]); while (opts.size < 4) { const v = ans + rnd(-3, 3); if (v > 0 && v <= 10) opts.add(v); }
    const count = async () => {
      const us = [...box.querySelectorAll(hint)];
      for (let c = 0; c < us.length; c++) { again(us[c], 'hop'); us[c].classList.add('mark'); await Promise.race([say(NUM[c + 1], String(c + 1)), wait(1100)]); if (!live()) return; }
      us.forEach((u) => u.classList.remove('mark'));
    };
    return new Promise((done) => {
      [...opts].sort((x, y) => x - y).forEach((v) => {
        const b2 = el('button', '', String(v));
        onTap(b2, async () => {
          if (busy) return; busy = true;
          if (v === ans) { $('.sum', box).textContent = sum.replace('？', v); ding(); b2.classList.add('right'); await say(`せいかい！ ${NUM[ans]}！`); await wait(700); return done(); }
          soft(); again(b2, 'no'); await say('いっしょに かぞえてみよう'); if (!live()) return done();
          await count(); if (!live()) return done(); $('#cap').textContent = q; busy = false;
        });
        $('.nums', box).append(b2);
      });
    });
  },
};

// ことばづくり：絵の名前になるように、ひらがなを並べる
const WORDS = [['いぬ', 'inu'], ['ねこ', 'neko'], ['くま', 'kuma'], ['ぞう', 'zou'], ['ぶた', 'buta'], ['かえる', 'kaeru'], ['うさぎ', 'usagi'], ['ひよこ', 'hiyoko'], ['りんご', 'ringo'], ['みかん', 'mikan'], ['いちご', 'ichigo'], ['ぶどう', 'budou']];
let words = [];
GAMES.moji = {
  rounds: 5,
  round(box, i, live) {
    if (i === 0) words = [...mix(WORDS.filter(([w]) => w.length === 2)).slice(0, 2), ...mix(WORDS.filter(([w]) => w.length === 3)).slice(0, 3)];
    const [w, k] = words[i], pic = ANIMALS[k] ? animal(k) : food(k);
    const extra = mix([...'あおきさたなはめもやらわしつとふ']).filter((c) => !w.includes(c)).slice(0, [1, 2, 2, 3, 5][i]);
    box.innerHTML = `<div class="shade lit">${pic}</div><div class="slots"></div><div class="kana"></div>`;
    const slots = $('.slots', box), kana = $('.kana', box);
    let put = [], busy = false;
    say('なまえを つくってね');
    return new Promise((done) => {
      const draw = () => { slots.replaceChildren(...[...w].map((_, n) => { const t = put[n], e = el(t ? 'button' : 'i', t ? 'tile' : '', t ? t.c : ''); if (t) onTap(e, () => { if (busy) return; put.splice(n, 1); t.b.classList.remove('gone'); soft(); draw(); }); return e; })); };
      const check = async () => {
        busy = true;
        const made = put.map((t) => t.c).join('');
        if (made === w) {
          for (let n = 0; n < w.length; n++) { again(slots.children[n], 'hop'); await Promise.race([say(w[n]), wait(900)]); if (!live()) return done(); }
          ding(); $('.shade', box).classList.add('happy'); again($('.shade', box).firstElementChild, 'hop');
          await say(`${w}！ よめたね！`); await wait(600); return done();
        }
        await Promise.race([say(made), wait(1500)]); soft(); again(slots, 'no'); await say('あれ？ なおしてみよう'); if (!live()) return done();
        // 合っている所までは残し、まちがえた所から戻す
        let ok = 0; while (put[ok].c === w[ok]) ok++;
        put.splice(ok).forEach((t) => t.b.classList.remove('gone')); draw(); busy = false;
      };
      mix([...w, ...extra]).forEach((c) => {
        const b = el('button', 'tile', c);
        onTap(b, () => { if (busy || b.classList.contains('gone')) return; put.push({ c, b }); b.classList.add('gone'); pop(); const s = say(c); draw(); if (put.length === w.length) { busy = true; Promise.race([s, wait(900)]).then(() => live() ? check() : done()); } });
        kana.append(b);
      });
      draw();
    });
  },
};
