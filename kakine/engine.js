/* かきね日和：ルールとコンピューター。画面・Worker・テストの3か所から読み込む */
"use strict";
const N=7,CELLS=N*N,MAXP=4,FAR=99;
/* 向き 0=上 1=右 2=下 3=左 */
const STEP=[-N,1,N,-1],BACK=[2,3,0,1];
const other=s=>s==="A"?"B":"A";
const clone=g=>JSON.parse(JSON.stringify(g));
const EDGE=(()=>{const b=new Uint8Array(CELLS);for(let c=0;c<CELLS;c++)b[c]=(c<N?1:0)|(c%N===N-1?2:0)|(c>=CELLS-N?4:0)|(c%N===0?8:0);return b;})();
/* g.w は [マス, 向き(1か2), 植えた側]。右どなり・下どなりとの間だけで表す */
const norm=(c,d)=>d===0?[c-N,2]:d===3?[c-1,1]:[c,d];
function wallMap(g){const w=EDGE.slice();for(const [c,d] of g.w){w[c]|=1<<d;w[c+STEP[d]]|=1<<BACK[d];}return w;}
function newGame(first="A",ready=false){
  return{v:"kakine1",phase:"put",turn:first,first,ready,left:1,p:ready?{A:[9,39],B:[19,29]}:{A:[],B:[]},w:[],last:null,n:0,over:""};
}
const taken=g=>new Set([...g.p.A,...g.p.B]);
/* 置く順番は 1・2・2・2・1。先手も後手も4匹になったら、先手から動く */
function put(g,c){
  if(g.phase!=="put"||g.over||!(c>=0&&c<CELLS)||taken(g).has(c))return null;
  g=clone(g);const s=g.turn,o=other(s);
  g.p[s].push(c);g.n++;g.last={side:s,put:c};g.left--;
  if(g.p.A.length===MAXP&&g.p.B.length===MAXP){g.phase="play";g.turn=g.first;g.left=0;}
  else if(g.left===0||g.p[s].length===MAXP){g.turn=o;g.left=Math.min(2,MAXP-g.p[o].length);}
  return g;
}
/* c にいるコマが2歩以内で行けるマス。動かないのもよい。{マス:通り道} */
function reach(g,c,w=wallMap(g)){
  const occ=taken(g),out={[c]:[c]};let edge=[c];
  for(let k=0;k<2;k++){const next=[];for(const a of edge)for(let d=0;d<4;d++){if(w[a]>>d&1)continue;const b=a+STEP[d];if(occ.has(b)||b in out)continue;out[b]=[...out[a],b];next.push(b);}edge=next;}
  return out;
}
const sides=(g,c,w=wallMap(g))=>[0,1,2,3].filter(d=>!(w[c]>>d&1));
function areas(g){
  const w=wallMap(g),id=new Int8Array(CELLS).fill(-1),list=[];
  for(let s=0;s<CELLS;s++){
    if(id[s]>=0)continue;const cells=[s];id[s]=list.length;
    for(let i=0;i<cells.length;i++)for(let d=0;d<4;d++)if(!(w[cells[i]]>>d&1)){const b=cells[i]+STEP[d];if(id[b]<0){id[b]=list.length;cells.push(b);}}
    const a=g.p.A.some(c=>id[c]===list.length),b=g.p.B.some(c=>id[c]===list.length);
    list.push({cells,own:a&&b?"both":a?"A":b?"B":""});
  }
  return list;
}
function score(g){
  const r={A:0,B:0,maxA:0,maxB:0,own:Array(CELLS).fill(""),done:true};
  for(const a of areas(g)){
    if(a.own==="both"){r.done=false;continue;}
    if(!a.own)continue;
    r[a.own]+=a.cells.length;r["max"+a.own]=Math.max(r["max"+a.own],a.cells.length);for(const c of a.cells)r.own[c]=a.own;
  }
  return r;
}
const winner=r=>r.A!==r.B?(r.A>r.B?"A":"B"):r.maxA!==r.maxB?(r.maxA>r.maxB?"A":"B"):"draw";
/* m={i:何匹目, to:行き先, d:垣根の向き}。できない手なら null */
function play(g,m){
  if(g.phase!=="play"||g.over)return null;
  const s=g.turn,from=g.p[s][m.i];if(from===undefined)return null;
  const way=reach(g,from)[m.to];if(!way||!sides(g,m.to).includes(m.d))return null;
  g=clone(g);g.p[s][m.i]=m.to;const e=norm(m.to,m.d);g.w.push([...e,s]);g.n++;
  g.last={side:s,i:m.i,way,wall:g.w.length-1};g.turn=other(s);
  const r=score(g);if(r.done)g.over=winner(r);
  return g;
}
/* ===== コンピューター ===== */
const Q=new Uint8Array(CELLS),DA=new Uint8Array(CELLS),DB=new Uint8Array(CELLS);
function flood(w,P,from,D){
  D.fill(FAR);let n=0;for(let i=from;i<from+4;i++){D[P[i]]=0;Q[n++]=P[i];}
  for(let i=0;i<n;i++){const c=Q[i],k=D[c]+1,b=w[c];
    if(!(b&1)&&D[c-N]===FAR){D[c-N]=k;Q[n++]=c-N;}if(!(b&2)&&D[c+1]===FAR){D[c+1]=k;Q[n++]=c+1;}
    if(!(b&4)&&D[c+N]===FAR){D[c+N]=k;Q[n++]=c+N;}if(!(b&8)&&D[c-1]===FAR){D[c-1]=k;Q[n++]=c-1;}}
}
/* A から見た点。決まった土地は1マス10点、まだの土地は近さで見積もる。mover は次に動く側(+1=A) */
let ended=false;
function rate(w,P,mover){
  flood(w,P,0,DA);flood(w,P,4,DB);let firm=0,soft=0,open=0;
  for(let c=0;c<CELLS;c++){
    const a=DA[c],b=DB[c];
    if(a===FAR){if(b!==FAR)firm--;continue;}if(b===FAR){firm++;continue;}
    open++;const d=((b+1)>>1)-((a+1)>>1);
    soft+=d>0?6+Math.min(d,3):d<0?-6-Math.min(-d,3):a<b?2:a>b?-2:0;
  }
  ended=open===0;
  if(ended)return firm===0?0:(firm>0?5000:-5000)+firm*10;
  return firm*10+soft+mover*4;
}
function gen(w,P,mover){
  const list=[],base=mover>0?0:4,occ=new Uint8Array(CELLS);for(let i=0;i<8;i++)occ[P[i]]=1;
  for(let i=base;i<base+4;i++){
    const c=P[i],cs=[c];let from=0;
    for(let k=0;k<2;k++){const end=cs.length;for(let j=from;j<end;j++)for(let d=0;d<4;d++){if(w[cs[j]]>>d&1)continue;const b=cs[j]+STEP[d];if(!occ[b]&&!cs.includes(b))cs.push(b);}from=end;}
    for(const to of cs)for(let d=0;d<4;d++)if(!(w[to]>>d&1))list.push({i,from:c,to,d,v:0});
  }
  return list;
}
function doMove(w,P,m){P[m.i]=m.to;w[m.to]|=1<<m.d;w[m.to+STEP[m.d]]|=1<<BACK[m.d];}
function undo(w,P,m){P[m.i]=m.from;w[m.to]&=~(1<<m.d);w[m.to+STEP[m.d]]&=~(1<<BACK[m.d]);}
let stopAt=0,nodes=0;const TIMEOUT={};
function sorted(w,P,mover){
  const ms=gen(w,P,mover);
  for(const m of ms){doMove(w,P,m);m.v=mover*rate(w,P,-mover);m.end=ended;undo(w,P,m);}
  if((nodes+=ms.length)&&Date.now()>stopAt)throw TIMEOUT;
  return ms.sort((a,b)=>b.v-a.v);
}
function search(w,P,mover,depth,al,be){
  const ms=sorted(w,P,mover);let top=-1e9;
  /* 奥の読みでは見込みのある手だけに絞る */
  const wide=depth===1?1:depth===2?28:18;
  for(const m of ms.slice(0,wide)){
    let v=m.v;
    if(depth>1&&!m.end){doMove(w,P,m);try{v=-search(w,P,-mover,depth-1,-be,-al);}finally{undo(w,P,m);}}
    if(v>top)top=v;if(v>al)al=v;if(al>=be)break;
  }
  return top;
}
/* level 0=やさしい 1=ふつう 2=つよい */
function think(g,level,ms=1200){
  const w=wallMap(g),P=Uint8Array.from([...g.p.A,...g.p.B]),mover=g.turn==="A"?1:-1;
  stopAt=Infinity;let ms1=sorted(w,P,mover);
  const pack=m=>({i:m.i%4,to:m.to,d:m.d});
  if(level===0){for(const m of ms1)m.v+=Math.random()*26;ms1.sort((a,b)=>b.v-a.v);return pack(ms1[0]);}
  stopAt=Date.now()+ms;let best=ms1[0];
  for(const m of ms1)m.v+=Math.random();
  for(let depth=2;depth<=(level===1?2:8);depth++){
    try{
      let al=-1e9,top=null;const cand=ms1.slice(0,depth===2?150:40);
      for(const m of cand){let v=m.v;if(!m.end){doMove(w,P,m);try{v=-search(w,P,-mover,depth-1,-1e9,-al);}finally{undo(w,P,m);}}m.s=v;if(v>al){al=v;top=m;}}
      best=top;ms1=cand.sort((a,b)=>b.s-a.s);if(al>4000||al<-4000)break;
    }catch(e){if(e!==TIMEOUT)throw e;break;}
  }
  return pack(best);
}
function thinkPut(g,level){
  const s=g.turn,occ=taken(g),free=[...Array(CELLS).keys()].filter(c=>!occ.has(c)),mid=c=>Math.abs(c%N-3)+Math.abs(Math.floor(c/N)-3);
  let top=null;
  for(const c of free){
    const n=put(g,c),A=n.p.A,B=n.p.B;let v=-Math.abs(mid(c)-2)*3;
    if(A.length&&B.length){const pad=a=>[0,1,2,3].map(i=>a[i%a.length]);v+=(s==="A"?1:-1)*rate(EDGE,Uint8Array.from([...pad(A),...pad(B)]),0);}
    v+=Math.random()*(level===0?40:8);if(!top||v>top.v)top={v,c};
  }
  return top.c;
}
if(typeof module!=="undefined")module.exports={N,CELLS,newGame,put,play,reach,sides,areas,score,winner,think,thinkPut,other,wallMap,norm};
else if(typeof document==="undefined")onmessage=e=>{const{g,level,id}=e.data;postMessage({id,m:g.phase==="put"?thinkPut(g,level):think(g,level)});};
