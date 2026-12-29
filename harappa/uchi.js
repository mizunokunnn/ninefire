// うちの はらっぱ：家族の写真と声、家にある物で遊ぶ。
// 写真と声は、この端末のブラウザの中（IndexedDB）にだけ保存し、どこにも送らない

/* ---------- 保存 ---------- */
let uchi = []; // {id, kind: 'hito' | 'mono', name, img: データURL, snd: ArrayBuffer | null}
const shelfDb = (mode, fn) => new Promise((ok, ng) => {
  const q = indexedDB.open('harappa-uchi', 1);
  q.onupgradeneeded = () => q.result.createObjectStore('items', { keyPath: 'id' });
  q.onerror = () => ng(q.error);
  q.onsuccess = () => { const t = q.result.transaction('items', mode), r = fn(t.objectStore('items')); t.oncomplete = () => { q.result.close(); ok(r.result); }; t.onerror = t.onabort = () => { q.result.close(); ng(t.error); }; };
});
const loadUchi = async () => { try { uchi = await shelfDb('readonly', (s) => s.getAll()); } catch { uchi = []; } };
const plain = (s) => s.replace(/[<>&"'`]/g, '').trim().slice(0, 10); // 名前は画面の部品に混ぜるので、記号を落とす
const photo = (x) => `<span class="photo" style="background-image:url(${x.img})"></span>`;
const asCard = (x) => ({ n: x.name, art: photo(x), snd: x.snd, real: true });
const drawnAnimals = () => mix(Object.keys(ANIMALS)).map((k) => ({ n: ANIMALS[k].n, art: animal(k), k }));
const drawnFoods = () => mix(Object.keys(FOODS)).map((k) => ({ n: FOODS[k].n, art: food(k), k }));
const people = () => mix(uchi.filter((x) => x.kind === 'hito')).map(asCard);
// 家族を先に選び、足りない分は動物で埋める。写真がなくても遊べる
const cast = (n) => mix([...people(), ...drawnAnimals()].slice(0, n));

/* ---------- どアップたんけん：家の物のどアップを見て、本物を探しに行く ---------- */
GAMES.zoom = {
  rounds: 4,
  round(box, i, live) {
    if (i === 0) guests = [...mix(uchi.filter((x) => x.kind === 'mono')).map(asCard), ...drawnFoods()].slice(0, 4);
    const it = guests[i], from = [7, 9, 11, 13][i], t0 = performance.now(), len = 40000;
    box.innerHTML = `<div class="lens"><div class="big">${it.art}</div></div><button class="go">わかった！</button>`;
    const big = $('.big', box), go = $('.go', box);
    // 真ん中寄りの、絵がありそうな所を拡大する
    big.style.transformOrigin = `${rnd(34, 66)}% ${rnd(38, 68)}%`;
    say('これ、なーんだ？ すこしずつ ひろがるよ');
    return new Promise((done) => {
      let open = false;
      const t = setInterval(() => {
        if (!live()) { clearInterval(t); return done(); }
        const k = Math.min(1, (performance.now() - t0) / len); if (!open) big.style.transform = `scale(${1 + (from - 1) * Math.pow(1 - k, 2)})`;
      }, 60);
      onTap(go, async () => {
        if (go.disabled) return;
        go.disabled = true;
        if (!open) {
          open = true; clearInterval(t); big.style.transition = 'transform .6s'; big.style.transform = 'none'; ding();
          await say(it.real ? `${it.n}でした！ ほんものを さがして もってきて！` : `${it.n}でした！`); if (!live()) return done();
          if (it.real) { go.textContent = 'もってきた！'; go.disabled = false; return; }
        } else { fanfare(); await say('たんけん だいせいこう！'); }
        await wait(700); done();
      });
    });
  },
};

/* ---------- まぜまぜ だれだ：横に切った写真を重ねて、だれとだれが混ざっているか当てる ---------- */
GAMES.maze = {
  rounds: 5,
  round(box, i, live) {
    const bands = [2, 2, 3, 3, 4][i], pool = cast([4, 5, 5, 6, 6][i]), used = mix(pool).slice(0, bands), sel = new Set();
    box.innerHTML = `<div class="strips" style="--b:${bands}">${used.map((x, n) => `<div class="strip"><div style="--n:${n}">${x.art}</div></div>`).join('')}</div><div class="faces"></div><button class="go">これだ！</button>`;
    say(`${bands}つに きれてるよ。だれと だれが まざってる？`);
    return new Promise((done) => {
      let busy = false;
      const bs = mix(pool).map((x) => {
        const b = el('button', 'face', `${x.art}<small>${x.n}</small>`);
        onTap(b, () => { if (busy) return; if (sel.has(x)) sel.delete(x); else if (sel.size < bands) sel.add(x); else { soft(); say(`${bands}つ えらんであるよ`); return; } b.classList.toggle('on', sel.has(x)); pop(); if (sel.has(x)) say(x.n); });
        $('.faces', box).append(b); return [x, b];
      });
      onTap($('.go', box), async () => {
        if (busy) return;
        if (sel.size < bands) { say(`${bands}つ えらんでね`); return; }
        busy = true; const hit = used.filter((x) => sel.has(x)).length;
        if (hit === bands) { ding(); box.classList.add('happy'); for (let n = 0; n < bands; n++) { again($('.strips', box).children[n], 'hop'); await Promise.race([say(used[n].n), wait(1200)]); if (!live()) return done(); } await say('ぜんぶ あたり！'); await wait(500); return done(); }
        soft(); again($('.strips', box), 'no'); await say(hit ? `${hit}つは あってるよ。どれかな？` : 'ぜんぶ ちがうよ！'); if (!live()) return done();
        if (!hit) { sel.clear(); bs.forEach(([, b]) => b.classList.remove('on')); }
        busy = false;
      });
    });
  },
};

/* ---------- こえどろぼう：高く、低く、逆さまにした声を聞いて、だれの声か当てる ---------- */
// 録音がないときに使う鳴き声。[はじまり秒, 長さ, はじめの高さ, おわりの高さ, ふるえ]
const CRIES = { neko: [[0, 0.75, 520, 880, 0], [0.5, 0.5, 860, 430, 0]], hiyoko: [[0, 0.1, 2300, 3100, 0], [0.22, 0.1, 2300, 3100, 0], [0.44, 0.1, 2300, 3100, 0]], zou: [[0, 0.9, 240, 720, 26], [0.7, 0.6, 700, 420, 26]], kaeru: [[0, 0.35, 190, 170, 34], [0.5, 0.45, 200, 160, 34]], inu: [[0, 0.17, 480, 210, 0], [0.32, 0.2, 500, 200, 0]] };
function cryBuffer(k) {
  const rate = ac.sampleRate, buf = ac.createBuffer(1, rate * 1.4, rate), d = buf.getChannelData(0);
  CRIES[k].forEach(([at, len, a, b, buzz]) => { let ph = 0; const n = Math.floor(len * rate); for (let s = 0; s < n; s++) { const p = s / n; ph += (a + (b - a) * p) / rate; d[Math.floor(at * rate) + s] += (2 * Math.abs(2 * (ph % 1) - 1) - 1) * Math.sin(Math.PI * p) * (buzz ? 0.6 + 0.4 * Math.sin(p * len * buzz * 6.283) : 1) * 0.45; } });
  return buf;
}
async function voiceBuffer(x) {
  if (!x.snd) return cryBuffer(x.k);
  const raw = await ac.decodeAudioData(x.snd.slice(0)), d = raw.getChannelData(0);
  let peak = 0; for (const v of d) peak = Math.max(peak, Math.abs(v));
  // 前後の無音を切り、小さい声は大きくする
  let a = 0, z = d.length - 1; while (a < z && Math.abs(d[a]) < peak * 0.08) a++; while (z > a && Math.abs(d[z]) < peak * 0.08) z--;
  const out = ac.createBuffer(1, Math.max(1, z - a + 1), raw.sampleRate), o = out.getChannelData(0), gain = peak ? 0.8 / peak : 1;
  for (let s = 0; s < o.length; s++) o[s] = d[a + s] * gain;
  return out;
}
const TWIST = [['たかい こえに', 1.65, 0], ['ひくーい こえに', 0.6, 0], ['さかさまに', 1, 1], ['さかさまで たかく', 1.5, 1], ['さかさまで ひくく', 0.7, 1]];
function playVoice(buf, speed = 1, back = 0) {
  if (!sound || !ac) return wait(300);
  const b = ac.createBuffer(1, buf.length, buf.sampleRate), d = b.getChannelData(0); d.set(buf.getChannelData(0)); if (back) d.reverse();
  return new Promise((ok) => { const s = ac.createBufferSource(); s.buffer = b; s.playbackRate.value = speed; s.connect(ac.destination); s.onended = ok; s.start(); setTimeout(ok, (b.duration / speed) * 1000 + 400); });
}
GAMES.koe = {
  rounds: 5,
  async round(box, i, live) {
    const mine = people().filter((x) => x.snd), pool = mine.length >= 2 ? mine : drawnAnimals().filter((x) => CRIES[x.k]);
    const opts = pool.slice(0, i < 2 ? 3 : 4), ans = pick(opts), [how, speed, back] = TWIST[i], look = { c: Object.values(HUES)[i], eyes: EYES[i % 4], top: TOPS[i % 4], mouth: 'まんまる' };
    box.innerHTML = `<button class="thief" aria-label="もういちど きく">${mon(look)}<b>もういちど</b></button><div class="faces"></div>`;
    let buf = null, busy = true;
    try { wake(); buf = await voiceBuffer(ans); } catch { buf = null; }
    if (!live()) return;
    if (!buf) { await say('こえを だせなかったよ。つぎへ いくね'); return; }
    const thief = $('.thief', box), play = async () => { if (busy) return; busy = true; again(thief, 'hop'); await playVoice(buf, speed, back); busy = false; };
    onTap(thief, play);
    const intro = say(sound ? `おばけが こえを ${how} しちゃった。だれの こえ？` : 'おとを つかう あそびだよ。いりぐちの みぎうえで おとを だしてね').then(() => { busy = false; if (live()) return play(); });
    await new Promise((done) => {
      let over = false;
      mix(opts).forEach((x) => {
        const b = el('button', 'face', `${x.art}<small>${x.n}</small>`);
        onTap(b, async () => {
          if (over || busy) return;
          if (x !== ans) { soft(); again(b, 'no'); busy = true; await say(`${x.n}かな？ もういちど きいて`); busy = false; if (live() && !over) play(); return; }
          over = busy = true; ding(); b.classList.add('on', 'happy'); $('b', thief).textContent = 'とりかえした！'; await wait(500); await playVoice(buf); if (!live()) return done();
          await say(`${x.n}の こえでした！`); await wait(600); done();
        });
        $('.faces', box).append(b);
      });
      intro.then(() => { if (!live()) done(); });
    });
  },
};

/* ---------- 登録の画面（おうちの人が使う） ---------- */
const book = $('#book');
let draft = null, recorder = null;
function closeBook() { stopRec(); draft = null; book.hidden = true; $('#home').hidden = false; }
function stopRec() { if (recorder) { const r = recorder; recorder = null; try { r.stop(); } catch {} } }
function openBook() { $('#home').hidden = true; book.hidden = false; drawBook(); }
function drawBook(note = '') {
  draft = null; stopRec();
  book.innerHTML = '<header><button class="soft" data-x="close">もどる</button><h2>うちの しゃしんと こえ</h2></header><p class="tip">写真と声は、この端末の中にだけ保存します。ほかの人には見えず、どこにも送りません。</p><p class="tip note"></p><div class="items"></div>';
  $('.note', book).textContent = note; $('[data-x=close]', book).onclick = closeBook;
  const list = $('.items', book);
  [['hito', 'かぞくを たす', '顔の写真と声。4人以上いると、もっと面白くなります'], ['mono', 'ものを たす', 'おもちゃ、くつ、コップなど。どアップたんけんで使います']].forEach(([kind, t, d]) => {
    const l = el('label', 'add', `<b>＋ ${t}</b><small>${d}</small><input type="file" accept="image/*">`);
    $('input', l).onchange = (e) => { const f = e.target.files[0]; if (f) edit(kind, f); }; list.append(l);
  });
  uchi.forEach((x) => {
    const c = el('div', 'item', `${photo(x)}<b></b><small>${x.kind === 'hito' ? (x.snd ? 'こえ あり' : 'こえ なし') : 'もの'}</small><div class="row2"></div>`); $('b', c).textContent = x.name;
    const act = (t, fn) => { const b = el('button', 'soft', t); b.onclick = () => fn(b); $('.row2', c).append(b); };
    if (x.kind === 'hito') act(x.snd ? 'こえを とりなおす' : 'こえを とる', (b) => record(b, x));
    if (x.snd) act('きく', async () => { try { wake(); playVoice(await voiceBuffer(x)); } catch { drawBook('この声は再生できませんでした。取り直してください。'); } });
    act('けす', async (b) => { // 1回目は確かめるだけ
      if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'ほんとうに けす'; b.classList.add('danger'); return; }
      try { await shelfDb('readwrite', (s) => s.delete(x.id)); await loadUchi(); drawBook(`${x.name}を消しました。`); } catch { drawBook('消せませんでした。もう一度試してください。'); }
    });
    list.append(c);
  });
}
// 写真を正方形に合わせる。指で動かし、つまみで大きさを変える
async function edit(kind, file) {
  const url = URL.createObjectURL(file), im = new Image();
  try { im.src = url; await im.decode(); } catch { URL.revokeObjectURL(url); drawBook('この写真は開けませんでした。別の写真を選んでください。'); return; }
  const size = 480, d = draft = { x: 0, y: 0, z: 1 };
  book.innerHTML = `<header><button class="soft" data-x="back">やめる</button><h2>${kind === 'hito' ? 'かおを わくに あわせる' : 'ものを まんなかに'}</h2></header><div class="trim"><canvas width="${size}" height="${size}"></canvas>${kind === 'hito' ? '<i></i>' : ''}</div><label class="field2">おおきさ<input type="range" min="1" max="4" step="0.02" value="1"></label><label class="field2">なまえ<input type="text" maxlength="10" placeholder="${kind === 'hito' ? 'ひらがなで（例：ばあば）' : 'ひらがなで（例：くつ）'}" autocomplete="off"></label><p class="tip note"></p><button class="go">ほぞん</button>`;
  const cv = $('canvas', book), g = cv.getContext('2d'), base = size / Math.min(im.width, im.height);
  const draw = () => {
    const s = base * d.z, w = im.width * s, h = im.height * s, mx = (w - size) / 2, my = (h - size) / 2;
    d.x = Math.max(-mx, Math.min(mx, d.x)); d.y = Math.max(-my, Math.min(my, d.y)); // 余白が出ない範囲で動かす
    g.drawImage(im, (size - w) / 2 + d.x, (size - h) / 2 + d.y, w, h);
  };
  let p = null;
  cv.onpointerdown = (e) => { cv.setPointerCapture(e.pointerId); p = [e.clientX, e.clientY]; };
  cv.onpointermove = (e) => { if (!p) return; const k = size / cv.clientWidth; d.x += (e.clientX - p[0]) * k; d.y += (e.clientY - p[1]) * k; p = [e.clientX, e.clientY]; draw(); };
  cv.onpointerup = cv.onpointercancel = () => { p = null; };
  $('[type=range]', book).oninput = (e) => { const z = +e.target.value; d.x *= z / d.z; d.y *= z / d.z; d.z = z; draw(); };
  draw();
  const bye = (note) => { URL.revokeObjectURL(url); drawBook(note); };
  $('[data-x=back]', book).onclick = () => bye();
  $('.go', book).onclick = async (e) => {
    const name = plain($('[type=text]', book).value);
    if (!name) { $('.note', book).textContent = 'なまえを入れてください。'; $('[type=text]', book).focus(); return; }
    e.target.disabled = true;
    const x = { id: Date.now() + '-' + Math.random().toString(36).slice(2, 7), kind, name, img: cv.toDataURL('image/jpeg', 0.85), snd: null };
    try { await shelfDb('readwrite', (s) => s.put(x)); navigator.storage?.persist?.().catch(() => {}); await loadUchi(); bye(kind === 'hito' ? `${name}を入れました。「こえを とる」で声も入れられます。` : `${name}を入れました。`); } catch { e.target.disabled = false; $('.note', book).textContent = '保存できませんでした。プライベートブラウズでは保存できないことがあります。'; }
  };
}
async function record(b, x) {
  if (recorder) { stopRec(); return; }
  let mic;
  try { mic = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) {
    drawBook(e && e.name === 'NotAllowedError' && isSecureContext && self === top ? 'マイクが許可されていません。Safariの設定で、このページのマイクを許可してください。' : 'ここでは録音できません。公開したページをSafariで開くと録音できます。'); return;
  }
  const off = () => mic.getTracks().forEach((t) => t.stop());
  if (book.hidden || !b.isConnected) { off(); return; }
  try {
    const r = recorder = new MediaRecorder(mic), parts = [];
    r.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
    r.onstop = async () => {
      off(); if (recorder === r) recorder = null;
      if (!b.isConnected) return; // 途中で画面を離れたら捨てる
      try {
        const snd = await new Blob(parts, { type: r.mimeType }).arrayBuffer(); wake(); await ac.decodeAudioData(snd.slice(0)); // 再生できる録音だけ保存する
        await shelfDb('readwrite', (s) => s.put({ ...x, snd })); await loadUchi(); drawBook(`${x.name}の声を入れました。`);
      } catch { drawBook('声を保存できませんでした。もう一度試してください。'); }
    };
    r.start(); b.textContent = '● おはなし してね（3びょう）'; b.classList.add('danger'); setTimeout(() => { if (recorder === r) { recorder = null; r.stop(); } }, 3200);
  } catch { off(); recorder = null; drawBook('この端末では録音できませんでした。'); }
}

/* ---------- 入口に出す名前と絵 ---------- */
const faceCut = (k, y, h, id) => `<clipPath id="${id}"><rect x="0" y="${y}" width="100" height="${h}"/></clipPath><g clip-path="url(#${id})">${ANIMALS[k].d()}</g>`;
const HOUSE = [
  ['zoom', 'どアップ<wbr> たんけん', 'ほんものを さがしに いこう', () => `<clipPath id="lz"><circle cx="44" cy="42" r="34"/></clipPath><circle cx="44" cy="42" r="34" fill="#fff"/><g clip-path="url(#lz)">${at2(-60, -50, 2.2, FOODS.ichigo.d)}</g><circle cx="44" cy="42" r="35" fill="none" stroke="#2f2b3a" stroke-width="6"/><path d="M69 68l21 23" stroke="#2f2b3a" stroke-width="11" stroke-linecap="round"/>`],
  ['maze', 'まぜまぜ<wbr> だれだ', 'かおが まざっちゃった', () => at2(6, 0, 0.88, faceCut('usagi', 0, 45, 'mz1') + `<g transform="translate(0 5)">${faceCut('kaeru', 45, 17, 'mz2')}</g><g transform="translate(0 10)">${faceCut('neko', 62, 38, 'mz3')}</g>`)],
  ['koe', 'こえ<wbr>どろぼう', 'へんな こえ、だれの？', () => at2(2, 14, 0.78, inner(mon({ c: HUES.みどり, eyes: 3, mouth: 'まんまる', top: 'ぼうし' }))) + '<path d="M80 40q8 12 0 24M88 32q14 20 0 40" fill="none" stroke="#d8452e" stroke-width="5" stroke-linecap="round"/>'],
];
