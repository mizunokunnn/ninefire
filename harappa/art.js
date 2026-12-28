// 絵はすべてここで描く（外部の画像は使わない）
const INK = '#2f2b3a';
const svg = (body, box = '0 0 100 100', cls = '') => `<svg viewBox="${box}" class="${cls}" aria-hidden="true">${body}</svg>`;
const two = (f) => f(-1) + f(1); // 左右対称の部品

// 目と口。.happy が付くと、にっこり顔に変わる
const face = (dx = 11, y = 54, mouth = 66) =>
  `<g class="calm">${two((s) => `<circle cx="${50 + s * dx}" cy="${y}" r="3.6" fill="${INK}"/>`)}</g>` +
  `<g class="joy" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round">${two((s) => `<path d="M${50 + s * dx - 4.5} ${y + 1.5}q4.5-6 9 0"/>`)}</g>` +
  (mouth ? `<path class="calm" d="M46 ${mouth}q4 4 8 0" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><path class="joy" d="M43 ${mouth - 2}h14q-1 10-7 10t-7-10z" fill="#c8443c"/>` : '');
const cheeks = (y = 63) => two((s) => `<circle cx="${50 + s * 19}" cy="${y}" r="4.5" fill="#ee8a78" opacity=".55"/>`);
const head = (c, rx = 29, ry = 26) => `<ellipse cx="50" cy="56" rx="${rx}" ry="${ry}" fill="${c}"/>`;
const body = (c) => `<path d="M24 100q2-24 26-24t26 24z" fill="${c}"/>`;

const ANIMALS = {
  usagi: { n: 'うさぎ', cry: 'ぴょん ぴょん', d: () => body('#e8dccb') + two((s) => `<g transform="rotate(${s * 9} 50 56)"><ellipse cx="${50 + s * 12}" cy="22" rx="8" ry="20" fill="#f7efe3"/><ellipse cx="${50 + s * 12}" cy="24" rx="3.6" ry="13" fill="#efa79b"/></g>`) + head('#f7efe3') + cheeks() + face() },
  neko: { n: 'ねこ', cry: 'にゃあ にゃあ', d: () => body('#d98427') + two((s) => `<path d="M${50 + s * 27} 20l${-s * 21} 14 ${s * 21} 20z" fill="#ef9f3c" stroke="#ef9f3c" stroke-width="4" stroke-linejoin="round"/>`) + head('#ef9f3c') + '<path d="M50 30v11M41 31l2 8M59 31l-2 8" stroke="#b9651a" stroke-width="4" stroke-linecap="round"/>' + two((s) => `<path d="M${50 + s * 20} 63l${s * 15}-3M${50 + s * 20} 67l${s * 15} 2" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`) + '<path d="M47 60h6l-3 4z" fill="#a8432f"/>' + face(12, 53, 67) },
  kuma: { n: 'くま', cry: 'がおー', d: () => body('#77472b') + two((s) => `<circle cx="${50 + s * 22}" cy="34" r="10" fill="#96603c"/><circle cx="${50 + s * 22}" cy="34" r="5" fill="#d9a57c"/>`) + head('#96603c') + '<ellipse cx="50" cy="66" rx="13" ry="10" fill="#efd3b4"/><ellipse cx="50" cy="60" rx="4.5" ry="3" fill="#2f2b3a"/>' + face(13, 51, 67) },
  zou: { n: 'ぞう', cry: 'ぱおーん', d: () => body('#6e8fae') + two((s) => `<ellipse cx="${50 + s * 30}" cy="50" rx="17" ry="21" fill="#86a7c5"/><ellipse cx="${50 + s * 30}" cy="51" rx="10" ry="14" fill="#e9b6b1"/>`) + head('#9dbbd5', 25, 26) + cheeks(60) + face(12, 50, 0) + '<path d="M50 58v18q0 12 12 11" fill="none" stroke="#7898b8" stroke-width="11" stroke-linecap="round"/><path d="M46 66h8M46 73h8" stroke="#64849f" stroke-width="2" stroke-linecap="round"/>' },
  kaeru: { n: 'かえる', cry: 'けろけろ', d: () => body('#4b9242') + two((s) => `<circle cx="${50 + s * 16}" cy="33" r="12" fill="#6db95b"/><circle cx="${50 + s * 16}" cy="33" r="7.5" fill="#fff"/>`) + head('#6db95b', 31, 24) + cheeks(60) + `<g class="calm">${two((s) => `<circle cx="${50 + s * 16}" cy="33" r="4" fill="${INK}"/>`)}</g><g class="joy" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round">${two((s) => `<path d="M${50 + s * 16 - 4.5} 35q4.5-6 9 0"/>`)}</g><path class="calm" d="M34 61q16 12 32 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path class="joy" d="M34 59h32q-3 16-16 16t-16-16z" fill="#c8443c"/>` },
  hiyoko: { n: 'ひよこ', cry: 'ぴよ ぴよ', d: () => body('#efb92c') + '<path d="M50 34q-9-9-4-15M50 34q0-10 5-14" fill="none" stroke="#efb92c" stroke-width="5" stroke-linecap="round"/>' + two((s) => `<ellipse cx="${50 + s * 26}" cy="87" rx="6" ry="11" transform="rotate(${-s * 25} ${50 + s * 26} 87)" fill="#dca21b"/>`) + head('#fad350', 28, 27) + cheeks(62) + face(13, 53, 0) + '<path d="M41 61q9-8 18 0q-9 11-18 0z" fill="#ee7d31"/><path d="M41 61h18" stroke="#b9531a" stroke-width="2"/>' },
  buta: { n: 'ぶた', cry: 'ぶう ぶう', d: () => body('#e07f8d') + two((s) => `<path d="M${50 + s * 27} 25l${-s * 20} 9 ${s * 17} 17z" fill="#e88c99" stroke="#e88c99" stroke-width="5" stroke-linejoin="round"/>`) + head('#f6aeb6') + face(14, 50, 73) + '<ellipse cx="50" cy="61" rx="11.5" ry="8" fill="#e88c99"/><ellipse cx="46" cy="61" rx="2.2" ry="3.4" fill="#a44a5a"/><ellipse cx="54" cy="61" rx="2.2" ry="3.4" fill="#a44a5a"/>' },
  panda: { n: 'パンダ', cry: 'もぐもぐ', d: () => body('#33303c') + two((s) => `<circle cx="${50 + s * 22}" cy="33" r="10" fill="#33303c"/>`) + head('#fbf8f1') + two((s) => `<ellipse cx="${50 + s * 13}" cy="54" rx="8" ry="10" transform="rotate(${s * 28} ${50 + s * 13} 54)" fill="#33303c"/>`) + `<g class="calm">${two((s) => `<circle cx="${50 + s * 12}" cy="53" r="3.4" fill="#fff"/>`)}</g><g class="joy" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round">${two((s) => `<path d="M${50 + s * 12 - 4} 55q4-6 8 0"/>`)}</g><ellipse cx="50" cy="63" rx="4" ry="2.8" fill="${INK}"/><path class="calm" d="M45 68q5 4 10 0" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><path class="joy" d="M43 67h14q-1 10-7 10t-7-10z" fill="#c8443c"/>` },
  inu: { n: 'いぬ', cry: 'わん わん', d: () => body('#c49a6c') + head('#e9c89c') + '<path d="M50 30q20 0 24 20q-10 10-20 4q-6-10-4-24z" fill="#c08a55"/>' + two((s) => `<path transform="translate(50 0) scale(${s} 1)" d="M18 33q20-3 17 27q-10 7-14-9z" fill="#8a5a36"/>`) + '<ellipse cx="50" cy="65" rx="11" ry="9" fill="#fbf1e0"/><ellipse cx="50" cy="60" rx="4.8" ry="3.4" fill="#2f2b3a"/>' + face(12, 52, 67) },
};
const animal = (k) => svg(ANIMALS[k].d(), '0 0 100 100', 'animal');

const leaf = '<path d="M52 24q4-16 22-14q-4 16-22 14z" fill="#5a9e47"/>';
const FOODS = {
  ringo: { n: 'りんご', d: `<path d="M50 28q-8-8-20-4Q12 32 14 56q4 30 24 34q6 1 12-3q6 4 12 3q20-4 24-34q2-24-16-32q-12-4-20 4z" fill="#dd4336"/><path d="M50 30q0-10 3-16" stroke="#6b4426" stroke-width="5" stroke-linecap="round" fill="none"/>${leaf}<path d="M27 40q-6 8-4 18" stroke="#f59a86" stroke-width="6" stroke-linecap="round" fill="none"/>` },
  banana: { n: 'バナナ', d: '<path d="M76 12q8 0 8 8q6 38-18 56q-22 16-48 8q-8-4-4-12q30 0 42-18q10-16 12-36q2-6 8-6z" fill="#f7cd3a"/><path d="M80 24q4 32-18 48q-18 12-40 9" fill="none" stroke="#dca51d" stroke-width="4" stroke-linecap="round"/><path d="M71 16q2-6 6-6t7 7M14 74q-3 5 1 8" stroke="#6b4426" stroke-width="6" stroke-linecap="round" fill="none"/>' },
  mikan: { n: 'みかん', d: `<ellipse cx="50" cy="56" rx="38" ry="33" fill="#f28a26"/><path d="M50 26l-9 7M50 26l9 7M50 26v10" stroke="#47803a" stroke-width="5" stroke-linecap="round"/>${leaf}<path d="M24 46q-5 7-3 15" stroke="#fcc27f" stroke-width="6" stroke-linecap="round" fill="none"/>` },
  ichigo: { n: 'いちご', d: '<path d="M50 92Q18 74 16 44q0-18 18-18h32q18 0 18 18q-2 30-34 48z" fill="#e23a52"/><path d="M50 32q-14 12-26 2q6-14 20-12q-2-8 6-14q8 6 6 14q14-2 20 12q-12 10-26-2z" fill="#4f9440"/><g fill="#ffe08a"><ellipse cx="34" cy="48" rx="2.4" ry="3.6"/><ellipse cx="50" cy="46" rx="2.4" ry="3.6"/><ellipse cx="66" cy="48" rx="2.4" ry="3.6"/><ellipse cx="41" cy="61" rx="2.4" ry="3.6"/><ellipse cx="59" cy="61" rx="2.4" ry="3.6"/><ellipse cx="50" cy="75" rx="2.4" ry="3.6"/></g>' },
  budou: { n: 'ぶどう', d: `<path d="M50 28V12" stroke="#6b4426" stroke-width="5" stroke-linecap="round"/>${leaf}<g fill="#7a4fa3"><circle cx="28" cy="38" r="13"/><circle cx="50" cy="36" r="13"/><circle cx="72" cy="38" r="13"/><circle cx="39" cy="57" r="13"/><circle cx="61" cy="57" r="13"/><circle cx="50" cy="77" r="13"/></g><g fill="#b18fd0"><circle cx="24" cy="34" r="3.4"/><circle cx="46" cy="32" r="3.4"/><circle cx="68" cy="34" r="3.4"/><circle cx="35" cy="53" r="3.4"/><circle cx="57" cy="53" r="3.4"/><circle cx="46" cy="73" r="3.4"/></g>` },
};
const food = (k) => svg(FOODS[k].d);

const SHAPES = {
  maru: { n: 'まる', c: '#e4572e', y: 46, p: '<circle cx="50" cy="50" r="41"/>' },
  shikaku: { n: 'しかく', c: '#2f7fb8', y: 46, p: '<rect x="12" y="12" width="76" height="76" rx="7"/>' },
  sankaku: { n: 'さんかく', c: '#4c9a4a', y: 58, p: '<path d="M50 12L91 85H9z" stroke-width="8" stroke-linejoin="round"/>' },
  hoshi: { n: 'ほし', c: '#f0b020', y: 48, p: '<path d="M50 9l12.500 26.500 29 3.800-21.300 20 5.400 28.700L50 74 24.400 88l5.400-28.700-21.300-20 29-3.800z" stroke-width="6" stroke-linejoin="round"/>' },
  hato: { n: 'ハート', c: '#d9577f', y: 44, p: '<path d="M50 89Q8 60 8 35Q9 13 29 13q14 0 21 14q7-14 21-14q20 0 21 22q0 25-42 54z"/>' },
};
const shape = (k) => svg(`<g fill="${SHAPES[k].c}" stroke="${SHAPES[k].c}" stroke-width="0">${SHAPES[k].p}</g>${face(9, SHAPES[k].y, SHAPES[k].y + 9)}`);
const hole = (k) => svg(`<g class="dent" stroke-width="0">${SHAPES[k].p}</g>`);

// かくれる場所
const HIDES = [
  '<path d="M6 60Q-4 40 14 33q0-20 20-18Q44 0 60 8q18-4 22 14q18 4 14 22q4 10-3 16z" fill="#3f8a4a"/><path d="M22 34q6-6 13-3M56 24q8-3 13 3M40 46q7-5 14 0M74 44q5-4 11-1" stroke="#64ad5c" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="30" cy="45" r="3.500" fill="#e4572e"/><circle cx="66" cy="38" r="3.500" fill="#e4572e"/>',
  '<path d="M10 16h80v44H10z" fill="#c8925a"/><path d="M10 16L2 30h40l8-14 8 14h40l-8-14z" fill="#dfae76"/><path d="M44 30h12v13H44z" fill="#efd9b4"/><path d="M66 52h14M66 47h14" stroke="#9b6a38" stroke-width="2.500"/>',
  '<path d="M12 18h76l-9 42H21z" fill="#c9553a"/><rect x="6" y="8" width="88" height="14" rx="4" fill="#dd6a4c"/><path d="M22 38q7-8 14 0t14 0 14 0 14 0" stroke="#f7cda9" stroke-width="4" fill="none" stroke-linecap="round"/>',
];
