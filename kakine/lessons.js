/* 神域：チュートリアルの問題。盤は [x,y]（左上が0,0）で書く。自分はA（天の側）
   ok(後の盤) が true なら正解。hint(後の盤) は不正解のときの説明。ans は「答えを見る」で指す手 */
"use strict";
if(typeof require!=="undefined"&&typeof window==="undefined")Object.assign(globalThis,require("./engine.js"));
const xy=(x,y)=>y*7+x;
/* 四角い部屋の壁。gaps に入れた [x,y,向き] はあけておく（向き 0=上 1=右 2=下 3=左） */
function room(x0,y0,x1,y1,gaps=[]){
  const w=[],skip=new Set(gaps.map(([x,y,d])=>norm(xy(x,y),d).join())),add=(x,y,d)=>{const e=norm(xy(x,y),d);if(!skip.has(e.join()))w.push(e);};
  for(let y=y0;y<=y1;y++){if(x0>0)add(x0,y,3);if(x1<6)add(x1,y,1);}
  for(let x=x0;x<=x1;x++){if(y0>0)add(x,y0,0);if(y1<6)add(x,y1,2);}
  return w;
}
function position(A,B,...walls){
  const g=newGame("A"),seen=new Set();g.phase="play";g.left=0;g.n=8;g.p={A:A.map(c=>xy(...c)),B:B.map(c=>xy(...c))};
  for(const e of walls.flat())if(!seen.has(e.join())){seen.add(e.join());g.w.push([...e,"B"]);}
  return g;
}
const allMoves=g=>g.p[g.turn].flatMap((c,i)=>Object.keys(reach(g,c)).flatMap(k=>sides(g,+k).map(d=>({i,to:+k,d}))));
/* 小さな盤だけで使う、最後までの読み切り。A の広さ − B の広さ */
function solve(g,memo=new Map()){
  const r=score(g);if(r.done)return r.A-r.B;
  const k=g.turn+g.p.A+"|"+g.p.B+"|"+g.w.map(w=>w[0]*2+w[1]).sort((a,b)=>a-b);if(memo.has(k))return memo.get(k);
  const m=g.turn==="A"?1:-1,v=m*Math.max(...allMoves(g).map(x=>m*solve(play(g,x),memo)));memo.set(k,v);return v;
}
function bestReply(g){
  const memo=new Map(),m=g.turn==="A"?1:-1;let top=null;
  for(const x of allMoves(g)){const n=play(g,x),v=m*solve(n,memo)+(n.over?.5:0);if(!top||v>top.v)top={v,x};}
  return top.x;
}
const zone=(g,c)=>areas(g).find(a=>a.cells.includes(c));
const enters=(g,cells)=>g.p.B.some(b=>Object.keys(reach(g,b)).some(c=>cells.includes(+c)));
const block=(x0,y0,x1,y1)=>{const r=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)r.push(xy(x,y));return r;};
const LESSONS=[
 {name:"動いて、壁を築く",text:"駒を選び、★のマスへ動かしてください。次に、駒のまわりの＋から壁の場所を選びます。",
  start:()=>position([[2,3]],[[5,1]]),mark:xy(3,4),ans:{i:0,to:xy(3,4),d:0},
  ok:g=>g.p.A[0]===xy(3,4),good:"これが1回の番です。縦と横に1歩ずつで、斜めのマスにも行けます。",hint:()=>"★のマスへ動いてから、壁を築いてください。"},
 {name:"囲んで神域にする",text:"左上の部屋は、あと1枚で閉じます。すき間をふさいで、9マスの神域を作ってください。",
  start:()=>position([[1,1],[1,5]],[[4,4]],room(0,0,2,2,[[2,2,2]])),ans:{i:0,to:xy(2,2),d:2},
  ok:g=>score(g).A===9,good:"中にいるのが自分の仲間だけになったので、部屋の全部があなたの神域です。",
  hint:()=>"まだすき間があいています。部屋の右下に注目してください。"},
 {name:"広い方を選ぶ",text:"左上の4マスと右上の12マス、どちらも今すぐ閉じられます。1つだけ選んでください。",
  start:()=>position([[2,1],[1,5]],[[3,3]],room(0,0,1,1,[[1,1,1]]),room(4,0,6,3,[[4,1,3]])),ans:{i:0,to:xy(4,1),d:3},
  ok:g=>score(g).A===12,good:"目の前の小さな囲いより、広い場所が先です。4マスの3倍も取れました。",
  hint:g=>score(g).A===4?"4マスは取れましたが、次の番に相手が12マスの部屋へ近づきます。広い方を先に取りましょう。":"壁を築く前に、自分の駒が部屋の中に入っている必要があります。"},
 {name:"相手を閉じ込める",text:"右上のすみに悪魔がいます。壁1枚で、狭い場所に閉じ込めてください。",
  start:()=>position([[4,1],[1,4]],[[6,0],[2,2]],[norm(xy(5,0),2),norm(xy(6,0),2)]),ans:{i:0,to:xy(5,0),d:1},
  ok:g=>{const z=zone(g,g.p.B[0]);return z.own==="B"&&z.cells.length<=2;},good:"端にいる駒は、逃げ道が少なくて閉じ込めやすいです。自分の駒を最初に置くときは、中央寄りが安全です。",
  hint:()=>"まだ逃げ道があります。相手が外へ出る通り道は1か所だけです。"},
 {name:"駒で道をふさぐ",text:"左上の部屋には入口が2つ、同じマスにあります。壁1枚では足りません。次の番に相手を入れないでください。",
  start:()=>position([[2,0]],[[3,3]],room(0,0,2,2,[[2,2,1],[2,2,2]])),ans:{i:0,to:xy(2,2),d:2},
  ok:g=>!enters(g,block(0,0,2,2))&&g.p.A[0]===xy(2,2)&&allMoves({...g,turn:"A"}).some(m=>score(play({...g,turn:"A",over:""},m)).A===9),
  good:"駒は通り抜けられないので、立つだけで壁の代わりになります。次の番に残りの入口をふさげば、9マスの完成です。",
  hint:g=>enters(g,block(0,0,2,2))?"もう1つの入口から、次の番に入られてしまいます。":"相手は防げましたが、9マス全部は取れなくなりました。壁は入口に築きます。"},
 {name:"先に動かない",text:"右下の4マスでにらみ合い。ここは先に動いた方が損をします。左上の部屋をうまく使ってください。",
  start:()=>position([[4,5],[0,0]],[[4,4]],room(0,0,1,1),room(3,4,4,5)),toEnd:true,ans:{i:1,to:xy(0,0),d:1},
  ok:g=>score(g).A===7,good:"安全な部屋に壁を築けば、番をやり過ごせます。相手が先に動くしかなくなり、右下で3マス取れました。",
  hint:g=>{const r=score(g);return"最後まで進めて、あなた"+r.A+"マス、相手"+r.B+"マス。まず左上の駒で、部屋の広さを減らさずに壁を築いてみてください。";}}];
if(typeof module!=="undefined")module.exports={LESSONS,allMoves,bestReply,solve,xy};
