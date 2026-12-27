"use strict";
/* 面影：ルールとコンピューターの思考。札は 0〜23。色＝番号÷3の余り（0赤 1黄 2緑）、数＝1〜8。
   並び順は数の小さい順、同じ数なら 赤→黄→緑 なので、札の番号順と同じになる */
const VER="omokage1",MASKS=24,SIZE=5,OPEN=5;
const fam=m=>m%3,num=m=>Math.floor(m/3)+1,other=s=>s==="A"?"B":"A";
const PAIRS=[];for(let i=0;i<SIZE;i++)for(let j=i+1;j<SIZE;j++)PAIRS.push([i,j]);
const sum=(h,a,b)=>{let t=0;for(let i=a;i<b;i++)t+=num(h[i]);return t;};
const gaps=(h,f)=>{let b=0;for(let i=0;i<SIZE-1;i++)if(f(h[i],h[i+1]))b|=1<<i;return b;};
const each=(h,f)=>{let b=0;for(let i=0;i<SIZE;i++)if(f(h[i]))b|=1<<i;return b;};
const famCount=h=>{const c=[0,0,0];for(const m of h)c[fam(m)]++;return c;};
/* 質問カード。arg＝聞く人が選ぶもの、out＝答えの形、both＝聞いた人も同じ問いに答える */
const ASKS=[
 {k:"count",arg:"fam",out:"num",f:(h,a)=>famCount(h)[a]},
 {k:"famsum",arg:"fam",out:"num",both:true,f:(h,a)=>{let t=0;for(const m of h)if(fam(m)===a)t+=num(m);return t;}},
 {k:"find",arg:"num",out:"pos",f:(h,a)=>each(h,m=>num(m)===a+1)},
 {k:"spread",out:"num",f:h=>num(h[4])-num(h[0])},
 {k:"right",out:"num",f:h=>sum(h,2,5)},
 {k:"left",out:"num",f:h=>sum(h,0,3)},
 {k:"total",out:"num",both:true,f:h=>sum(h,0,5)},
 {k:"center",out:"num",both:true,f:h=>num(h[2])},
 {k:"twins",out:"gap",f:h=>gaps(h,(a,b)=>num(a)===num(b))},
 {k:"kin",out:"gap",f:h=>gaps(h,(a,b)=>fam(a)===fam(b))},
 {k:"steps",out:"gap",f:h=>gaps(h,(a,b)=>num(b)-num(a)===1)},
 {k:"odd",out:"num",f:h=>{let t=0;for(const m of h)t+=num(m)&1;return t;}},
 {k:"face",arg:"pos",out:"fam",f:(h,a)=>1<<fam(h[a])},
 {k:"scale",arg:"pair",out:"num",f:(h,a)=>num(h[PAIRS[a][1]])-num(h[PAIRS[a][0]])},
 {k:"most",out:"fam",f:h=>{const c=famCount(h),t=Math.max(...c);return c.reduce((b,x,i)=>x===t?b|1<<i:b,0);}},
 {k:"low",out:"num",f:h=>{let t=0;for(const m of h)if(num(m)<=4)t++;return t;}},
 {k:"widest",out:"gap",f:h=>{let t=0;for(let i=0;i<4;i++)t=Math.max(t,num(h[i+1])-num(h[i]));return gaps(h,(a,b)=>num(b)-num(a)===t);}}];
const ARGS={fam:3,num:8,pos:SIZE,pair:PAIRS.length},argCount=q=>ASKS[q].arg?ARGS[ASKS[q].arg]:1;
function shuffle(n){
  const a=[...Array(n).keys()],r=k=>{if(typeof crypto!=="undefined"&&crypto.getRandomValues)return crypto.getRandomValues(new Uint32Array(1))[0]%k;return Math.floor(Math.random()*k);};
  for(let i=n-1;i>0;i--){const j=r(i+1);[a[i],a[j]]=[a[j],a[i]];}
  return a;
}
const sorted=h=>[...h].sort((a,b)=>a-b);
function dealHands(){const d=shuffle(MASKS);return{A:sorted(d.slice(0,SIZE)),B:sorted(d.slice(SIZE,SIZE*2))};}
/* 場の状態。手の中身は入れない。log の1件は [聞いた側, 札, 選んだもの, 答え, 聞いた側の答え] か [側, "g", 予想, 当たり] */
function newGame(first){const p=shuffle(ASKS.length);return{v:VER,first,turn:first,n:0,open:p.slice(0,OPEN),pile:p.slice(OPEN),log:[],pend:null,hit:null,over:"",show:{}};}
const clone=g=>JSON.parse(JSON.stringify(g));
/* 手番の人：問う。答えは相手の端末が reply で出す */
function ask(g,slot,arg,hand){
  const n=clone(g),q=n.open[slot],a=ASKS[q];
  n.pend=[g.turn,q,arg,a.both?a.f(hand,arg):-1];
  n.pile.push(q);n.open[slot]=n.pile.shift();n.turn=other(g.turn);n.n++;return n;
}
function guess(g,cards){const n=clone(g);n.pend=[g.turn,"g",sorted(cards)];n.turn=other(g.turn);n.n++;return n;}
/* 先手が当てたあとの最後の1回を使わない */
function pass(g,hand){const n=clone(g);n.show[g.turn]=hand;n.over=n.hit;n.turn=other(g.turn);n.n++;return n;}
/* 問われた側：答えたあと、そのまま自分の番になる */
function reply(g,hand){
  const n=clone(g),[by,q,arg,own]=n.pend;n.pend=null;n.n++;
  if(q!=="g"){n.log.push([by,q,arg,ASKS[q].f(hand,arg),own]);return n;}
  const ok=arg.join()===hand.join();n.log.push([by,"g",arg,ok?1:0]);
  if(n.hit)n.over=ok?"draw":n.hit;
  else if(ok){if(by===n.first)n.hit=by;else n.over=by;}
  return n;
}
/* ===== 思考 ===== who から見て、相手の札としてありえる並び。own が無ければ自分の札は考えない */
function possible(g,who,own,skip){
  const foe=other(who),free=[...Array(MASKS).keys()].filter(m=>!own||!own.includes(m)),tests=[];
  for(const[by,q,arg,ans,self]of g.log){
    if(q==="g"){if(by===who&&!ans)tests.push(h=>h.join()!==arg.join());continue;}
    if(skip&&skip())continue;
    const f=ASKS[q].f;if(by===who)tests.push(h=>f(h,arg)===ans);else if(self>=0)tests.push(h=>f(h,arg)===self);
  }
  const out=[],n=free.length;
  for(let a=0;a<n-4;a++)for(let b=a+1;b<n-3;b++)for(let c=b+1;c<n-2;c++)for(let d=c+1;d<n-1;d++)for(let e=d+1;e<n;e++){
    const h=[free[a],free[b],free[c],free[d],free[e]];if(tests.every(t=>t(h)))out.push(h);
  }
  return out;
}
/* 補助：その答えになる数の組み合わせ。slot＝見る場所、famsum は選んだ色の数だけ。all なら他の答えとも合わせる */
const LOOK={left:()=>[0,1,2],right:()=>[2,3,4],total:()=>[0,1,2,3,4],spread:()=>[0,4],scale:a=>PAIRS[a]};
function combos(g,who,own,i,all){
  const e=g.log[i],k=e[1]==="g"?"":ASKS[e[1]].k,look=LOOK[k];
  if(!look&&k!=="famsum"||e[0]!==who&&e[4]<0)return null;
  const at=look&&look(e[2]),seen=new Map();
  for(const h of possible(all?g:{log:[e]},who,own)){const c=at?at.map(p=>num(h[p])):h.filter(m=>fam(m)===e[2]).map(num);seen.set(c.join(),c);}
  return{at,list:[...seen.values()].sort((a,b)=>a.length-b.length||a.join().localeCompare(b.join()))};
}
/* 聞いたあとに残る並びの数の見込み。小さいほど良い問い */
function remain(set,q,arg){const f=ASKS[q].f,c=new Map();for(const h of set){const k=f(h,arg);c.set(k,(c.get(k)||0)+1);}let t=0;for(const v of c.values())t+=v*v;return t/set.length;}
const pick=a=>a[Math.floor(Math.random()*a.length)];
/* level 0：思いつきで聞き、答えを時々忘れる。1：2枚だけ見比べる。2：全部見比べ、危ないときは勝負に出る */
function think(g,who,hand,level){
  let set=possible(g,who,hand,level===0?()=>Math.random()<.12:null);
  if(!set.length)set=possible(g,who,hand);
  if(g.hit)return{guess:pick(set)};
  let brave=1;
  if(level===2){brave=2;const seen=possible(g,other(who),null).length;if(seen<=12)brave=6;}
  if(set.length<=brave)return{guess:pick(set)};
  let slots=[0,1,2,3,4];
  if(level===0){const s=pick(slots);return{slot:s,arg:Math.floor(Math.random()*argCount(g.open[s]))};}
  if(level===1)slots=shuffle(OPEN).slice(0,2);
  const some=set.length>4000?set.filter((_,i)=>i%4===0):set;let top=null;
  for(const slot of slots)for(let arg=0;arg<argCount(g.open[slot]);arg++){
    const v=remain(some,g.open[slot],arg)*(ASKS[g.open[slot]].both?1.35:1)*(1+Math.random()*.04);
    if(!top||v<top.v)top={v,slot,arg};
  }
  return{slot:top.slot,arg:top.arg};
}
if(typeof module!=="undefined")module.exports={ASKS,PAIRS,MASKS,SIZE,fam,num,other,sorted,dealHands,newGame,ask,guess,pass,reply,possible,combos,remain,think,argCount};
else if(typeof document==="undefined")onmessage=e=>{const{g,who,hand,level,id}=e.data;postMessage({id,m:think(g,who,hand,level)});};
