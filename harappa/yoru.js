// よるの はらっぱ：ふつうの知育アプリにはない、変わった遊び

/* ---------- おばけの絵 ---------- */
const HUES = { むらさき: '#9a78dd', みどり: '#5fc08a', ももいろ: '#ee7fa4', きいろ: '#f3c244', あか: '#e8583f', あお: '#4a9fdc' };
const EYES = [1, 2, 3, 5], MOUTHS = ['にっこり', 'ぎざぎざ', 'べろ', 'まんまる'], TOPS = ['つの', 'はな', 'ぼうし', 'アンテナ'], SKINS = ['なし', 'しましま', 'みずたま', 'ほし'];
const TOPART = {
  つの: '<path d="M26 32Q16 20 22 4q14 6 18 20zM74 32Q84 20 78 4q-14 6-18 20z" fill="#fff6e2"/>',
  はな: `<path d="M50 24V14" stroke="#5a9e47" stroke-width="4"/><g fill="#fff6e2">${[0, 72, 144, 216, 288].map((r) => `<circle cx="50" cy="1" r="5.500" transform="rotate(${r} 50 8)"/>`).join('')}</g><circle cx="50" cy="8" r="4.500" fill="#f6bd34"/>`,
  ぼうし: '<path d="M24 25h52v6H24z" fill="#15132e"/><path d="M34 3h32v24H34z" fill="#15132e"/><path d="M34 17h32v6H34z" fill="#d8452e"/>',
  アンテナ: '<path d="M38 26L28 8M62 26L72 8" stroke="#fff6e2" stroke-width="4" stroke-linecap="round"/><circle cx="27" cy="7" r="6" fill="#d8452e"/><circle cx="73" cy="7" r="6" fill="#d8452e"/>',
};
const MOUTHART = {
  にっこり: '<path d="M36 68q14 14 28 0" fill="none" stroke="#2f2b3a" stroke-width="4.500" stroke-linecap="round"/>',
  ぎざぎざ: '<path d="M31 67h38v13H31z" fill="#2f2b3a"/><path d="M31 67l4.750 8 4.750-8 4.750 8 4.750-8 4.750 8 4.750-8 4.750 8 4.750-8z" fill="#fff"/>',
  べろ: '<path d="M35 67h30" stroke="#2f2b3a" stroke-width="4.500" stroke-linecap="round"/><path d="M46 69h16v9q0 8-8 8t-8-8z" fill="#d8452e"/>',
  まんまる: '<ellipse cx="50" cy="74" rx="8" ry="9" fill="#2f2b3a"/>',
};
const GHOST = 'M12 96V54Q12 22 50 22T88 54V96q-9.500-11-19 0-9.500-11-19 0-9.500-11-19 0-9.500-11-19 0z';
let clipNo = 0;
function mon(m) {
  const n = m.eyes || 2, r = { 1: 13, 2: 9.5, 3: 8, 5: 6 }[n], gap = { 1: 0, 2: 25, 3: 20, 5: 14 }[n], id = 'g' + ++clipNo;
  const skin = { しましま: '<path d="M0 36h100M0 60h100M0 84h100" stroke="#0003" stroke-width="9"/>', みずたま: [[22, 40], [78, 40], [24, 72], [76, 72], [50, 32], [36, 90], [66, 90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#ffffff80"/>`).join(''), ほし: [[22, 42], [78, 42], [23, 76], [77, 76]].map(([x, y]) => `<path transform="translate(${x} ${y})" d="M0-8l2.400 5.200 5.600.6-4.200 3.800 1.200 5.600L0 4.400l-5 2.800 1.200-5.600-4.200-3.800 5.600-.6z" fill="#fff3b0"/>`).join('') }[m.skin] || '';
  const eyes = Array.from({ length: n }, (_, i) => { const x = 50 + (i - (n - 1) / 2) * gap; return m.sleep ? `<path d="M${x - 7} 50q7 6 14 0" fill="none" stroke="#2f2b3a" stroke-width="4" stroke-linecap="round"/>` : `<circle cx="${x}" cy="49" r="${r}" fill="#fff"/><circle cx="${x + 1}" cy="50" r="${r * 0.5}" fill="#2f2b3a"/>`; }).join('');
  return svg(`<g${m.flip ? ' transform="rotate(180 50 50)"' : ''}><clipPath id="${id}"><path d="${GHOST}"/></clipPath><path d="${GHOST}" fill="${m.c || HUES.むらさき}"/><g clip-path="url(#${id})">${skin}</g>${TOPART[m.top] || ''}${eyes}${MOUTHART[m.mouth || 'にっこり']}</g>`);
}

/* ---------- うそつきは だれだ：ひとりだけ うそをつく。りんごの箱を当てる ---------- */
// 世界は (りんごの場所 a, うそつき l)。話が全部つじつまの合う世界が1つだけになる問題を使う
function usoWorlds(n, says, known) {
  const out = [];
  for (let a = 0; a < n; a++) for (let l = 0; l < n; l++) {
    if (known !== null && l !== known) continue;
    if (says.every((s, i) => { const t = s.t === 'at' ? a === s.x : s.t === 'not' ? a !== s.x : l === s.x; return t !== (l === i); })) out.push([a, l]);
  }
  return out;
}
function makeUso(i) {
  const n = [2, 3, 3, 3, 4][i], accuse = i >= 3;
  for (;;) {
    const known = i < 2 ? rnd(0, n - 1) : null;
    const says = Array.from({ length: n }, (_, k) => {
      const t = accuse && Math.random() < 0.4 ? 'liar' : Math.random() < 0.55 ? 'at' : 'not';
      let x = rnd(0, n - 1); while (t === 'liar' && x === k) x = rnd(0, n - 1);
      return { t, x };
    });
    if (accuse && !says.some((s) => s.t === 'liar')) continue;
    const w = usoWorlds(n, says, known);
    if (w.length !== 1) continue;
    // 正直者がそのまま答えを言う問題は、うそつきが分かっている最初の問題だけにする
    if (i === 1 && says.some((s, k) => k !== known && s.t === 'at')) continue;
    return { n, says, known, a: w[0][0], l: w[0][1] };
  }
}
GAMES.uso = {
  rounds: 5,
  async round(box, i, live) {
    for (;;) {
      const lv = makeUso(i), ks = cast(lv.n), nm = (k) => ks[k].n; // 家族を登録してあれば、家族が うそをつく
      const intro = lv.known !== null ? `${nm(lv.known)}は うそつき。りんごは どの はこ？` : 'ひとりだけ うそつきが いるよ。りんごは どの はこ？';
      box.replaceChildren(); let busy = false; const heard = new Set();
      const ok = await new Promise((done) => {
        ks.forEach((k, n) => {
          const s = lv.says[n], words = s.t === 'liar' ? `${nm(s.x)}は うそつきだよ` : s.x === n ? (s.t === 'at' ? 'りんごは ここだよ' : 'ここには ないよ') : s.t === 'at' ? `${nm(s.x)}の はこだよ` : `${nm(s.x)}の はこには ないよ`;
          const sign = s.t === 'liar' ? '<i class="fib">うそ</i>' : `<i class="fr${s.t === 'not' ? ' x' : ''}">${food('ringo')}</i>`;
          const col = el('div', 'col', `<div class="talk" hidden><span class="who2">${ks[s.x].art}${sign}</span><b>${words}</b></div><button class="a" aria-label="${nm(n)}に きく">${k.art}${lv.known === n ? '<i class="fib">うそつき</i>' : ''}</button><button class="box" aria-label="${nm(n)}の はこ">${svg(HIDES[1], '0 0 100 62')}</button>`);
          onTap($('.a', col), () => { if (busy) return; heard.add(n); $('.talk', col).hidden = false; again($('.a', col), 'hop'); pop(); say(words, `${nm(n)}「${words}」`); });
          onTap($('.box', col), async () => {
            if (busy) return;
            if (heard.size < lv.n) { soft(); say('さきに みんなの はなしを きいてね'); return; }
            busy = true; const hit = n === lv.a;
            const f = el('div', 'inbox', food('ringo')); box.children[lv.a].append(f); again(f, 'hop');
            box.children[lv.l].classList.add('liar'); if (lv.known === null) $('.a', box.children[lv.l]).insertAdjacentHTML('beforeend', '<i class="fib">うそつき</i>');
            if (hit) { ding(); $('.a', col).classList.add('happy'); await say(`あたり！ うそつきは ${nm(lv.l)}でした！`); } else { soft(); again($('.box', col), 'no'); await say(`ざんねん。うそつきは ${nm(lv.l)}でした。もういちど！`); }
            await wait(1300); done(hit);
          });
          box.append(col);
        });
        say(intro);
      });
      if (!live() || ok) return;
    }
  },
};

/* ---------- へんしんマシン：順番を考えて機械をつなぎ、見本と同じおばけにする ---------- */
const MACHINES = {
  x2: ['ばいに ふえる', (s) => ({ ...s, n: s.n * 2 })],
  p1: ['ひとり ふえる', (s) => ({ ...s, n: s.n + 1 })],
  flip: ['さかさま', (s) => ({ ...s, flip: !s.flip })],
  red: ['あかく なる', (s) => ({ ...s, c: 'あか' })],
  blue: ['あおく なる', (s) => ({ ...s, c: 'あお' })],
  horn: ['つのが はえる', (s) => ({ ...s, top: 'つの' })],
};
const morph = (s, ops) => ops.reduce((a, o) => MACHINES[o][1](a), s);
const same = (a, b) => ['n', 'c', 'flip', 'top'].every((k) => a[k] === b[k]);
function makeMachine(i) {
  const slots = [1, 2, 2, 3, 3][i], spare = [1, 1, 2, 1, 2][i];
  for (;;) {
    const from = { n: i ? rnd(1, 3) : 1, c: 'むらさき', flip: false, top: '' }, tray = mix(Object.keys(MACHINES)).slice(0, slots + spare), use = tray.slice(0, slots);
    const goal = morph(from, use);
    if (goal.n > 8) continue;
    // 3問目からは、つなぐ順番を逆にすると結果が変わるものだけ
    if (i >= 2 && same(goal, morph(from, [...use].reverse()))) continue;
    if (i >= 3 && !(use.includes('x2') && use.includes('p1'))) continue;
    return { from, goal, slots, use, tray: mix(tray) };
  }
}
const crowd = (s) => `<div class="crowd c${s.n > 4 ? 4 : s.n > 1 ? 2 : 1}">${Array.from({ length: s.n }, () => mon({ c: HUES[s.c], flip: s.flip, top: s.top })).join('')}</div>`;
const gear = (o) => {
  const u = { n: 1, c: 'むらさき', flip: false, top: '' };
  return `<span class="gear">${o === 'x2' ? '<b>×2</b>' : o === 'p1' ? '<b>＋1</b>' : mon((({ c, flip, top }) => ({ c: HUES[c], flip, top }))(MACHINES[o][1](u)))}</span><small>${MACHINES[o][0]}</small>`;
};
GAMES.mashin = {
  rounds: 5,
  round(box, i, live) {
    const { from, goal, slots, tray } = makeMachine(i);
    box.innerHTML = `<div class="pair2"><div class="cage now">${crowd(from)}</div><div class="cage goal"><em>みほん</em>${crowd(goal)}</div></div><div class="line2"></div><div class="tray2"></div><button class="go">へんしん！</button>`;
    const now = $('.now', box), line = $('.line2', box), shelf = $('.tray2', box); let set = [], busy = false;
    const draw = (hot = -1) => {
      line.replaceChildren(...Array.from({ length: slots }, (_, n) => { const o = set[n], e = el(o ? 'button' : 'div', 'mc' + (o ? '' : ' none') + (n === hot ? ' hot' : ''), o ? gear(o) : String(n + 1)); if (o) onTap(e, () => { if (busy) return; set.splice(n, 1); soft(); draw(); }); return e; }));
      shelf.replaceChildren(...tray.map((o) => { const e = el('button', 'mc' + (set.includes(o) ? ' used' : ''), gear(o)); onTap(e, () => { if (busy || set.includes(o)) return; if (set.length === slots) { soft(); say('いっぱいだよ。いらない きかいを さわって はずしてね'); return; } set.push(o); pop(); say(MACHINES[o][0]); draw(); }); return e; }));
    };
    draw(); say(i < 2 ? 'きかいを つないで、みほんと おなじに してね' : 'じゅんばんも かんがえて、みほんと おなじに してね');
    return new Promise((done) => {
      onTap($('.go', box), async () => {
        if (busy) return;
        if (set.length < slots) { say('きかいを ぜんぶの ばしょに いれてね'); return; }
        busy = true; hush(); let s = from;
        for (let n = 0; n < slots; n++) { draw(n); s = morph(s, [set[n]]); await wait(350); if (!live()) return done(); now.innerHTML = crowd(s); again(now.firstElementChild, 'hop'); tone([[260 + n * 120, 0, 0.12], [520 + n * 160, 0.1, 0.2]], 'square', 0.05); await wait(900); if (!live()) return done(); }
        draw();
        if (same(s, goal)) { ding(); $('.goal', box).classList.add('win'); now.classList.add('win'); await say('だいせいこう！'); await wait(700); return done(); }
        soft(); again(now, 'no'); await say(s.n !== goal.n ? `${s.n}ひきに なっちゃった。みほんは ${goal.n}ひき` : 'へんなのに なっちゃった！ くらべて みよう'); await wait(600); if (!live()) return done();
        now.innerHTML = crowd(from); busy = false;
      });
    });
  },
};

/* ---------- ゆびツイスター：光った所を、はなさずに全部おさえる ---------- */
function fingerSpots(count, w, h, r) {
  for (let far = r * 3.2; ; far *= 0.97) { // 入りきらないときは、間を少しずつつめる
    const out = [];
    for (let t = 0; t < 400 && out.length < count; t++) { const p = [r * 1.2 + Math.random() * (w - r * 2.4), r * 1.2 + Math.random() * (h - r * 2.4)]; if (out.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) > Math.max(far, r * 2.1))) out.push(p); }
    if (out.length === count) return out;
  }
}
GAMES.yubi = {
  rounds: 5,
  round(box, i, live) {
    // iPhoneは5本までしか同時に読み取れない
    const small = Math.min(innerWidth, innerHeight) < 600, count = (small ? [2, 3, 4, 5, 5] : [3, 5, 7, 8, 10])[i];
    const w = box.clientWidth, h = box.clientHeight, r = Math.min(w, h) * (small ? 0.12 : 0.085), spots = fingerSpots(count, w, h, r), touch = new Map();
    const hue = Object.values(HUES); let shown = 0, full = 0;
    const es = [];
    const add = () => { const [x, y] = spots[shown], e = el('div', 'pad2', mon({ c: hue[shown % 6], eyes: EYES[shown % 4], mouth: 'まんまる' })); e.style.cssText = `left:${x - r}px;top:${y - r}px;width:${r * 2}px;height:${r * 2}px`; box.append(e); es.push(e); shown++; };
    add(); say(i ? `こんどは ${count}ほん！ みんなで おさえてね` : 'ひかった おばけを おさえて。ゆびを はなしちゃ だめ！');
    const read = (e) => { const b = box.getBoundingClientRect(); touch.set(e.pointerId, [e.clientX - b.left, e.clientY - b.top]); };
    box.addEventListener('pointerdown', (e) => { box.setPointerCapture?.(e.pointerId); read(e); });
    box.addEventListener('pointermove', (e) => { if (touch.has(e.pointerId)) read(e); });
    ['pointerup', 'pointercancel'].forEach((t) => box.addEventListener(t, (e) => touch.delete(e.pointerId)));
    return new Promise((done) => {
      let last = 0;
      const t = setInterval(() => {
        if (!live()) { clearInterval(t); return done(); }
        const on = spots.slice(0, shown).map(([x, y]) => [...touch.values()].some(([a, b]) => Math.hypot(a - x, b - y) < r * 1.35)), held = on.filter(Boolean).length;
        es.forEach((e, n) => e.classList.toggle('on', on[n]));
        if (held > last) tone([[300 + held * 70, 0, 0.18]]); else if (held < last && held < shown) soft();
        last = held;
        if (held < shown) { full = 0; return; }
        if (shown < count) { add(); $('#cap').textContent = `${shown} / ${count}`; return; }
        if (++full === 1) $('#cap').textContent = 'そのまま！ がまん！';
        if (full >= 15) { clearInterval(t); es.forEach((e) => again(e, 'hop')); ding(); say(`${count}ほん、おさえた！`).then(() => wait(500)).then(done); }
      }, 100);
    });
  },
};

/* ---------- おばけの にがおえ：見た人が言葉で伝え、見ていない人が作る ---------- */
const PARTS = { hue: ['いろ', ['むらさき', 'みどり', 'ももいろ', 'きいろ']], eyes: ['め', EYES], mouth: ['くち', MOUTHS], top: ['あたま', TOPS], skin: ['もよう', SKINS] };
const build = (m) => mon({ ...m, c: HUES[m.hue] });
GAMES.nigao = {
  rounds: 3,
  async round(box, i, live) {
    const keys = ['hue', 'eyes', 'mouth', 'top', 'skin'].slice(0, 3 + i), base = { hue: 'むらさき', eyes: 2, mouth: 'にっこり', top: '', skin: 'なし' };
    const it = { ...base }; keys.forEach((k) => { it[k] = pick(PARTS[k][1]); });
    const me = { ...base };
    const press = (html, text, cls = '') => new Promise((ok) => { box.className = 'fill nigao ' + cls; box.innerHTML = html; if (text) say(text); onTap($('.go', box), ok); });
    await press(`<div class="secret">${svg('<path d="M8 50Q50 10 92 50Q50 90 8 50z" fill="#fff6e2"/><circle cx="50" cy="50" r="17" fill="#2f2b3a"/><path d="M14 86L86 14" stroke="#d8452e" stroke-width="9" stroke-linecap="round"/>')}</div><p>みる ひとは ひとりだけ。<br>ほかの ひとは うしろを むいてね。</p><button class="go">みる</button>`, 'みるひとは ひとりだけ。ほかの ひとは うしろを むいてね'); if (!live()) return;
    await press(`<div class="poster">${build(it)}</div><button class="go">おぼえた</button>`, 'どんな おばけか、よく おぼえてね'); if (!live()) return;
    const making = press(`<div class="make"></div><div class="parts">${keys.map((k) => `<div class="prow"><b>${PARTS[k][0]}</b>${PARTS[k][1].map((v) => `<button data-k="${k}" data-v="${v}" aria-label="${v}">${build({ ...base, [k]: v })}</button>`).join('')}</div>`).join('')}</div><button class="go">できた！</button>`, 'みた ひとが、ことばだけで おしえてね。ゆびさしは だめ！', 'build');
    const draw = () => { $('.make', box).innerHTML = build(me); box.querySelectorAll('[data-k]').forEach((b) => b.classList.toggle('on', String(me[b.dataset.k]) === b.dataset.v)); };
    box.querySelectorAll('[data-k]').forEach((b) => onTap(b, () => { const k = b.dataset.k; me[k] = k === 'eyes' ? +b.dataset.v : b.dataset.v; pop(); draw(); }));
    draw(); await making; if (!live()) return;
    const hit = keys.filter((k) => me[k] === it[k]).length, all = hit === keys.length;
    const next = press(`<div class="versus"><div class="poster">${build(it)}</div><div class="poster mine">${build(me)}</div></div><div class="marks">${keys.map((k) => `<span class="${me[k] === it[k] ? 'yes' : ''}">${PARTS[k][0]}</span>`).join('')}</div><button class="go">つぎへ</button>`, all ? 'そっくり！ つたえるのが じょうず！' : `${keys.length}この うち ${hit}こ おなじ！`);
    if (all) { ding(); confetti(); } else pop();
    await next;
  },
};

/* ---------- ぴったり おこして：時計を見ずに、心の中で数える ---------- */
GAMES.pitari = {
  rounds: 4,
  async round(box, i, live) {
    const sec = [3, 5, 8, 10][i], slack = [0.9, 1.1, 1.5, 1.8][i], hue = pick(Object.values(HUES)), look = { c: hue, eyes: pick([1, 2, 3]), top: pick(TOPS) };
    for (;;) {
      box.innerHTML = `<div class="bed2">${mon({ ...look, sleep: true, mouth: 'まんまる' })}<i class="zz">Z</i></div><div class="scale"></div><button class="go">よーい どん</button>`;
      const go = $('.go', box), bed = $('.bed2', box), scale = $('.scale', box);
      scale.innerHTML = Array.from({ length: sec }, (_, n) => `<i>${n + 1}</i>`).join('');
      say(`ちょうど ${NUM[sec]}びょうで おこしてね`, `ちょうど ${sec}びょうで おこしてね`);
      await new Promise((ok) => onTap(go, ok)); if (!live()) return;
      hush(); $('#cap').textContent = 'こころの なかで かぞえてね'; go.textContent = 'おきて！'; bed.classList.add('sleeping');
      const t0 = performance.now(); tone([[660, 0, 0.12]]);
      // 最初の2秒だけ手がかりを出す
      [1, 2].forEach((n) => setTimeout(() => { if (live() && bed.isConnected && !go.disabled) { scale.children[n - 1].classList.add('on'); tone([[660, 0, 0.1]]); } }, n * 1000));
      await wait(500); if (!live()) return;
      await new Promise((ok) => onTap(go, ok)); if (!live()) return;
      const got = (performance.now() - t0) / 1000, off = got - sec, good = Math.abs(off) <= slack; go.disabled = true;
      bed.classList.remove('sleeping'); bed.innerHTML = mon({ ...look, mouth: good ? 'にっこり' : off < 0 ? 'ぎざぎざ' : 'べろ' }); again(bed.firstElementChild, good ? 'hop' : 'no');
      const span = Math.max(sec + 2, got); scale.className = 'scale result'; scale.innerHTML = `<i class="aim" style="left:${(sec - slack) / span * 100}%;width:${slack * 2 / span * 100}%"></i><i class="hit" style="left:${got / span * 100}%"></i>`;
      go.textContent = `${got.toFixed(1)} びょう`;
      if (good) { ding(); await say(Math.abs(off) < 0.3 ? 'すごい！ ほんとうに ぴったり！' : 'ぴったり！ よく ねた！'); await wait(1200); return; }
      soft(); await say(off < 0 ? 'はやい！ まだ ねむいよー' : 'おそい！ ねぼう しちゃった！'); await wait(1200); if (!live()) return;
    }
  },
};

/* ---------- めを つぶって：音だけで、真っ暗な画面から宝物を探す ---------- */
const hideAt = () => [0.12 + Math.random() * 0.76, 0.15 + Math.random() * 0.7];
GAMES.oto = {
  rounds: 3,
  round(box, i, live) {
    const f = pick(Object.keys(FOODS)); let [tx, ty] = hideAt(), vx = 0.0035, vy = 0.0028, at = null, stay = 0;
    box.innerHTML = '<div class="dark"></div>';
    const dark = $('.dark', box), start = [0.5, 0.5];
    while (Math.hypot(tx - start[0], ty - start[1]) < 0.25) [tx, ty] = hideAt();
    say(!sound ? 'おとを つかう あそびだよ。いりぐちの みぎうえで おとを だしてね' : i === 2 ? 'こんどは にげるよ！ めを つぶって おいかけて' : 'めを つぶって、ゆびで なぞってね。おとが たかい ほうに あるよ');
    const read = (e) => { const b = dark.getBoundingClientRect(); at = [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; };
    dark.addEventListener('pointerdown', (e) => { dark.setPointerCapture?.(e.pointerId); hush(); read(e); });
    dark.addEventListener('pointermove', (e) => { if (at) read(e); });
    ['pointerup', 'pointercancel'].forEach((t) => dark.addEventListener(t, () => { at = null; }));
    return new Promise((done) => {
      const beat = () => {
        if (!live()) return done();
        if (i === 2) { tx += vx; ty += vy; if (tx < 0.1 || tx > 0.9) vx = -vx; if (ty < 0.12 || ty > 0.88) vy = -vy; }
        if (!at) { stay = 0; setTimeout(beat, 120); return; }
        const b = dark.getBoundingClientRect(), d = Math.hypot((at[0] - tx) * b.width, (at[1] - ty) * b.height) / Math.min(b.width, b.height), near = d < [0.14, 0.11, 0.14][i];
        const k = Math.max(0, 1 - d); stay = near ? stay + 1 : 0;
        tone(near ? [[1175, 0, 0.09], [1568, 0.05, 0.1]] : [[160 * Math.pow(5, k), 0, 0.09]], near ? 'triangle' : 'sine', 0.2);
        if (stay >= 6) {
          const g = el('div', 'gem', food(f)); g.style.left = `${tx * 100}%`; g.style.top = `${ty * 100}%`; box.append(g); again(g.firstElementChild, 'hop'); dark.classList.add('found');
          fanfare(); say(`${FOODS[f].n}、みつけた！ めを あけて いいよ`).then(() => wait(1200)).then(done); return;
        }
        setTimeout(beat, near ? 110 : 130 + d * 420);
      };
      beat();
    });
  },
};

/* ---------- 入口に出す名前と絵 ---------- */
const inner = (s) => s.replace(/^<svg[^>]*>|<\/svg>$/g, '');
const tag = (x, y, t, c = '#d8452e') => `<rect x="${x}" y="${y}" width="36" height="20" rx="8" fill="${c}"/><text x="${x + 18}" y="${y + 15}" font-size="14" font-weight="700" text-anchor="middle" fill="#fff">${t}</text>`;
const at2 = (x, y, s, d) => `<g transform="translate(${x} ${y}) scale(${s})">${d}</g>`;
const NIGHT = [
  ['uso', 'うそつきは<wbr> だれだ', 'ひとりだけ うそを ついてる', () => at2(0, 26, 0.5, ANIMALS.neko.d()) + at2(50, 26, 0.5, ANIMALS.kuma.d()) + tag(6, 6, 'ほんと', '#4c9a4a').replace('font-size="14"', 'font-size="10.500"') + tag(58, 6, 'うそ')],
  ['mashin', 'へんしん<wbr>マシン', 'じゅんばんで けっかが かわる', () => at2(0, 30, 0.34, inner(mon({}))) + '<rect x="35" y="22" width="30" height="50" rx="7" fill="#f6bd34"/><text x="50" y="54" font-size="19" font-weight="700" text-anchor="middle" fill="#2f2b3a">×2</text>' + at2(67, 14, 0.33, inner(mon({ c: HUES.あか, top: 'つの' }))) + at2(67, 50, 0.33, inner(mon({ c: HUES.あか, top: 'つの' })))],
  ['yubi', 'ゆび<wbr>ツイスター', 'みんなの ゆびが いるよ', () => [[2, 4, 'むらさき'], [56, 0, 'きいろ'], [30, 36, 'ももいろ'], [66, 54, 'みどり'], [0, 62, 'あお']].map(([x, y, c], n) => at2(x, y, 0.34, inner(mon({ c: HUES[c], eyes: EYES[n % 4], mouth: 'まんまる' })))).join('')],
  ['nigao', 'おばけの<wbr> にがおえ', 'ことばだけで つたえて', () => '<rect x="14" y="4" width="72" height="90" rx="6" fill="#fff6e2"/>' + at2(21, 18, 0.58, inner(mon({ c: HUES.みどり, eyes: 3, mouth: 'ぎざぎざ', top: 'ぼうし', skin: 'しましま' }))) + '<circle cx="50" cy="7" r="4" fill="#d8452e"/>'],
  ['pitari', 'ぴったり<wbr> おこして', 'とけいは みちゃ だめ', () => at2(10, 14, 0.8, inner(mon({ c: HUES.あお, sleep: true, mouth: 'まんまる' }))) + '<text x="80" y="24" font-size="26" font-weight="700" fill="#fff6e2">Z</text>'],
  ['oto', 'めを<wbr> つぶって', 'おとだけで たからさがし', () => '<circle cx="50" cy="50" r="44" fill="#0b0a1c"/>' + at2(34, 34, 0.32, FOODS.ringo.d) + '<g fill="none" stroke="#f6bd34" stroke-width="3"><circle cx="50" cy="50" r="24" opacity=".8"/><circle cx="50" cy="50" r="33" opacity=".5"/><circle cx="50" cy="50" r="41" opacity=".25"/></g>'],
];
