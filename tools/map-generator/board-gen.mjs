// Generates the example board SVGs + a standalone HTML page. Run: node board-gen.mjs <outdir>
import { writeFileSync } from "node:fs";
const OUT = process.argv[2];
const SIZE = 21, S3 = Math.sqrt(3);
const DIRS = [[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]];
const K = (q,r)=>`${q},${r}`;
const px = (q,r)=>[SIZE*S3*(q+r/2), SIZE*1.5*r];
const dist = (q,r)=>Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r));
const corners = (q,r)=>{const [cx,cy]=px(q,r);return [0,1,2,3,4,5].map(i=>{const a=(60*i-30)*Math.PI/180;return [cx+SIZE*Math.cos(a),cy+SIZE*Math.sin(a)];});};
const vk = p=>`${p[0].toFixed(1)},${p[1].toFixed(1)}`;
function ring(R){const out=[];let q=-R,r=R;for(let i=0;i<6;i++)for(let j=0;j<R;j++){out.push([q,r]);q+=DIRS[i][0];r+=DIRS[i][1];}return out;}
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const RES=[["Sh","Sheep","#f4f1e6","#333"],["Wh","Wheat","#e8c547","#333"],["Cl","Clay","#c4623a","#fff"],["St","Stone","#6b7280","#fff"],["Lu","Lumber","#2f6b3a","#fff"],["Ir","Iron","#3b6ea8","#fff"]];
const LEVEL={1:"#bfd88f",2:"#d8b27a",3:"#c9ccd3"};

function build(cfg){
  const land=new Map();
  const add=(q,r,level,island)=>land.set(K(q,r),{q,r,level,island});
  const rand0=rng(cfg.seed);
  const R=cfg.mainR;
  for(let q=-R;q<=R;q++)for(let r=-R;r<=R;r++){if(dist(q,r)<=R)add(q,r,1,"main");}
  const r4=ring(R+1),r5=ring(R+2);const i4=r4.findIndex(h=>h[0]===R+1&&h[1]===0);
  const sh=(arr,skip)=>{const o=arr.map((_,i)=>i).filter(i=>i!==skip);for(let i=o.length-1;i>0;i--){const j=Math.floor(rand0()*(i+1));[o[i],o[j]]=[o[j],o[i]];}return o;};
  const keep4=new Set([i4,...sh(r4,i4).slice(0,cfg.ring4-1)]);
  keep4.forEach(i=>add(r4[i][0],r4[i][1],1,"main"));
  const i5=r5.findIndex(h=>h[0]===R+2&&h[1]===0);
  const nbrs=[[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]];
  const ok5=r5.map((h,i)=>({h,i})).filter(x=>x.i!==i5&&nbrs.some(d=>land.has(K(x.h[0]+d[0],x.h[1]+d[1]))));
  for(let i=ok5.length-1;i>0;i--){const j=Math.floor(rand0()*(i+1));[ok5[i],ok5[j]]=[ok5[j],ok5[i]];}
  if(cfg.ring5>0){add(r5[i5][0],r5[i5][1],1,"main");ok5.slice(0,cfg.ring5-1).forEach(x=>add(x.h[0],x.h[1],1,"main"));}
  // a few bays: drop some isolated-ish ring-R hexes later if they would not cut the coast hex
  // elevation = gaussian blobs + noise
  const blobs=[{x:0,y:0,a:1,w:2.6}];
  for(let i=0;i<cfg.satellites;i++){const ang=rand0()*Math.PI*2,rad=2.2+rand0()*(cfg.blobR-2.6);blobs.push({x:Math.cos(ang)*rad*SIZE*S3,y:Math.sin(ang)*rad*SIZE*1.5,a:0.7+rand0()*0.35,w:1.7+rand0()*1.0});}
  const valleys=[];for(let i=0;i<cfg.valleys;i++){const ang=rand0()*Math.PI*2,rad=1+rand0()*(cfg.blobR-1.5);valleys.push({x:Math.cos(ang)*rad*SIZE*S3,y:Math.sin(ang)*rad*SIZE*1.5,a:0.5,w:1.8});}
  const mainHexes=[...land.values()].filter(h=>h.island==="main");
  for(const h of mainHexes){const [x,y]=px(h.q,h.r);let e=0;
    for(const b of blobs){const d=Math.hypot(x-b.x,y-b.y)/(SIZE*S3);e+=b.a*Math.exp(-(d*d)/(2*b.w*b.w));}
    for(const v of valleys){const d=Math.hypot(x-v.x,y-v.y)/(SIZE*S3);e-=v.a*Math.exp(-(d*d)/(2*v.w*v.w));}
    e+=rand0()*0.22-dist(h.q,h.r)*0.03;h.elev=e;}
  const sorted=[...mainHexes].sort((a,b)=>b.elev-a.elev);
  sorted.forEach((h,i)=>{const f=i/sorted.length;h.level=f<cfg.peakShare?3:f<cfg.peakShare+cfg.highShare?2:1;});
  // raider start: lowest-lying non-peak main hex close to the middle; it yields nothing
  const rh=[...mainHexes].filter(h=>dist(h.q,h.r)<=2&&h.level!==3).sort((a,b)=>a.elev-b.elev)[0];rh.raider=true;
  const bridgesGap=[];
  if(cfg.hug){
    const mains=[...land.values()].filter(h=>h.island==="main");
    const dm=(q,r)=>{let b=99;for(const m of mains){const d=Math.max(Math.abs(q-m.q),Math.abs(r-m.r),Math.abs(q+r-m.q-m.r));if(d<b)b=d;}return b;};
    for(let q=-16;q<=16;q++)for(let r=-16;r<=16;r++){if(land.has(K(q,r)))continue;const d=dm(q,r);
      if(d>=2&&d<=1+cfg.hug.width){const a=ang(q,r);if(a>=cfg.hug.a0&&a<=cfg.hug.a1){add(q,r,1,"E");land.get(K(q,r)).elev=-0.2;}}}
    const cands=[];
    for(const m of mains)for(const d of DIRS){const c=[m.q+d[0],m.r+d[1]],h=[m.q+2*d[0],m.r+2*d[1]];
      if(!land.has(K(...c))&&land.get(K(...h))?.island==="E")cands.push({m:[m.q,m.r],h,a:ang(...c)});}
    cands.sort((x,y)=>x.a-y.a);
    const n=Math.min(cfg.hug.bridges,cands.length);
    for(let i=0;i<n;i++)bridgesGap.push(cands[Math.round((i+0.5)*cands.length/n-0.5)]);
  }
  for(const isl of cfg.islands)for(const [q,r] of isl.hexes)add(q,r,1,isl.id),land.get(K(q,r)).elev=-0.2;
  // highland patches on the islands (level 2): blobs inside each island, top share becomes highland
  const isle=(id)=>[...land.values()].filter(h=>h.island===id);
  const patch=(hexes,share,nBlobs)=>{if(!hexes.length)return;const seeds=[];for(let i=0;i<nBlobs;i++)seeds.push(hexes[Math.floor(rand0()*hexes.length)]);
    hexes.forEach(h=>{const [x,y]=px(h.q,h.r);let e=0;for(const sd of seeds){const [sx,sy]=px(sd.q,sd.r);const d=Math.hypot(x-sx,y-sy)/(SIZE*S3);e=Math.max(e,Math.exp(-(d*d)/(2*1.1*1.1)));}h.e2=e+rand0()*0.15;});
    [...hexes].sort((a,b)=>b.e2-a.e2).slice(0,Math.max(1,Math.round(hexes.length*share))).forEach(h=>h.level=2);};
  patch(isle("E"),0.30,3);patch(isle("A"),0.35,2);
  for(const id of ["s1","s3"])patch(isle(id),0.34,1);
  // resources balanced
  const rand=rng(cfg.seed+99);const keys=[...land.keys()].filter(k=>!land.get(k).raider);let bag=[];
  while(bag.length<keys.length)bag.push(...[0,1,2,3,4,5]);bag=bag.slice(0,keys.length);
  for(let i=bag.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];}
  keys.forEach((k,i)=>land.get(k).res=bag[i]);
  // ---- number tokens (balanced by simulated annealing) ----
  const PIPS={2:1,3:2,4:3,5:4,6:5,8:5,9:4,10:3,11:2,12:1};
  const HL=[...land.values()].filter(h=>!h.raider);
  const mixFor=(n)=>{const W={2:1,3:2,4:2,5:2,6:2,8:2,9:2,10:2,11:2,12:1};const out={};let used=0;for(const k in W){out[k]=Math.floor(n*W[k]/18);used+=out[k];}
    const order=[3,11,4,10,5,9,2,12,6,8];let i=0;while(used<n){out[order[i%order.length]]++;used++;i++;}return out;};
  const numbersMix=cfg.numbers||mixFor(HL.length);
  let tokens=[];for(const [n,c] of Object.entries(numbersMix))for(let i=0;i<c;i++)tokens.push(+n);
  if(tokens.length!==HL.length)throw new Error(`token count ${tokens.length} != yielding hexes ${HL.length}`);
  const rn=rng(cfg.seed+7);
  for(let i=tokens.length-1;i>0;i--){const j=Math.floor(rn()*(i+1));[tokens[i],tokens[j]]=[tokens[j],tokens[i]];}
  HL.forEach((h,i)=>h.num=tokens[i]);
  const hidx=new Map(HL.map((h,i)=>[K(h.q,h.r),i]));
  const adjL=HL.map(h=>DIRS.map(d=>hidx.get(K(h.q+d[0],h.r+d[1]))).filter(x=>x!==undefined));
  const vmap=new Map();HL.forEach((h,i)=>{for(const p of corners(h.q,h.r)){const k=vk(p);if(!vmap.has(k))vmap.set(k,[]);vmap.get(k).push(i);}});
  const verts=[...vmap.values()].filter(l=>l.length>=2);
  const isHot=n=>n===6||n===8;
  const mainIdx=HL.map((h,i)=>h.island==="main"?i:-1).filter(i=>i>=0);
  const secOf=HL.map(h=>{const [x,y]=px(h.q,h.r);return Math.floor(((Math.atan2(y,x)*180/Math.PI+180)/60))%6;});
  const varOf=a=>{const m=a.reduce((x,y)=>x+y,0)/a.length;return a.reduce((x,y)=>x+(y-m)*(y-m),0);};
  const measure=()=>{
    let hot=0,same=0,sameRes=0;
    HL.forEach((h,i)=>{for(const j of adjL[i])if(j>i){if(isHot(h.num)&&isHot(HL[j].num))hot++;if(h.num===HL[j].num)same++;if(h.res===HL[j].res)sameRes++;}});
    const rp=[0,0,0,0,0,0],rpm=[0,0,0,0,0,0];HL.forEach(h=>rp[h.res]+=PIPS[h.num]);mainIdx.forEach(i=>rpm[HL[i].res]+=PIPS[HL[i].num]);
    const sec=[0,0,0,0,0,0];mainIdx.forEach(i=>sec[secOf[i]]+=PIPS[HL[i].num]);
    let vpen=0,clump=0,vmax=0;
    for(const l of verts){let sm=0;for(const i of l)sm+=PIPS[HL[i].num];if(sm>vmax)vmax=sm;if(sm>12)vpen+=(sm-12)*(sm-12);if(l.length===3&&HL[l[0]].res===HL[l[1]].res&&HL[l[1]].res===HL[l[2]].res)clump++;}
    return {hot,same,sameRes,rp,rpm,sec,vpen,clump,vmax};
  };
  const costOf=m=>1000*m.hot+300*m.same+4*m.sameRes+30*varOf(m.rp)+60*varOf(m.rpm)+120*m.vpen+40*m.clump+4*varOf(m.sec);
  let cur=costOf(measure());const iters=cfg.annealIters||160000;
  for(let it=0;it<iters;it++){
    const T=40*Math.pow(0.01/40*40,it/iters)+0.3;const a=Math.floor(rn()*HL.length),b=Math.floor(rn()*HL.length);if(a===b)continue;
    const resMove=rn()<0.3;
    if(resMove){if(HL[a].res===HL[b].res)continue;[HL[a].res,HL[b].res]=[HL[b].res,HL[a].res];}
    else{if(HL[a].num===HL[b].num)continue;[HL[a].num,HL[b].num]=[HL[b].num,HL[a].num];}
    const c=costOf(measure());
    if(c<=cur||rn()<Math.exp((cur-c)/T))cur=c;else{if(resMove)[HL[a].res,HL[b].res]=[HL[b].res,HL[a].res];else[HL[a].num,HL[b].num]=[HL[b].num,HL[a].num];}
  }
  const finalM=measure();finalM.cost=cur;
  var NUMSTATS=finalM;NUMSTATS.mix=numbersMix;
  // ---- harbours (ports) ----
  const EDGE_DIRS=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];
  const bridgeSea=new Set(bridgesGap.map(g=>K((g.m[0]+g.h[0])/2,(g.m[1]+g.h[1])/2)));
  const usedSea=new Set(),usedVert=new Set();const PORTS=[];
  for(const [id,plan] of Object.entries(cfg.ports)){
    const hs=[...land.values()].filter(h=>h.island===id);
    let cx=0,cy=0;for(const h of hs){const [x,y]=px(h.q,h.r);cx+=x;cy+=y;}cx/=hs.length;cy/=hs.length;
    const ref=id==="E"?[0,0]:[cx,cy];
    const edges=[];
    for(const h of hs){const c=corners(h.q,h.r);for(let i=0;i<6;i++){const d=EDGE_DIRS[i];const sq=h.q+d[0],sr=h.r+d[1];if(land.has(K(sq,sr)))continue;
      const around=DIRS.map(e=>land.get(K(sq+e[0],sr+e[1]))).filter(Boolean);if(around.some(x=>x.island!==id))continue;
      if(bridgeSea.has(K(sq,sr)))continue;
      const a=c[i],b=c[(i+1)%6];const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];
      edges.push({land:[h.q,h.r],dir:i,sea:[sq,sr],va:vk(a),vb:vk(b),ang:Math.atan2(mid[1]-ref[1],mid[0]-ref[0])});}}
    edges.sort((a,b)=>a.ang-b.ang);
    const chosen=[];
    for(let k=0;k<plan.n;k++){const target=Math.floor((k+0.5)*edges.length/plan.n);let got=null;
      for(let off=0;off<edges.length&&!got;off++)for(const sgn of [1,-1]){const e=edges[((target+sgn*off)%edges.length+edges.length)%edges.length];
        if(usedSea.has(K(...e.sea))||usedVert.has(e.va)||usedVert.has(e.vb))continue;got=e;break;}
      if(!got)throw new Error(`could not place port ${k+1} of ${plan.n} on island ${id}`);
      usedSea.add(K(...got.sea));usedVert.add(got.va);usedVert.add(got.vb);chosen.push(got);}
    chosen.sort((a,b)=>a.ang-b.ang);
    let si=0;
    chosen.forEach((e,k)=>{const spec=Math.floor((k+1)*plan.res.length/plan.n)>Math.floor(k*plan.res.length/plan.n);
      PORTS.push({island:id,land:e.land,dir:e.dir,sea:e.sea,va:e.va,vb:e.vb,ratio:spec?2:3,resource:spec?plan.res[si++]:null});});
  }
  // vertex graph + elevation
  const vcount=new Map(),adj=new Map(),vel=new Map();
  for(const h of land.values()){const c=corners(h.q,h.r);for(let i=0;i<6;i++){const a=vk(c[i]),b=vk(c[(i+1)%6]);vcount.set(a,(vcount.get(a)||0)+1);vel.set(a,(vel.get(a)||0)+(h.elev??0));
    if(!adj.has(a))adj.set(a,new Set());if(!adj.has(b))adj.set(b,new Set());adj.get(a).add(b);adj.get(b).add(a);}}
  for(const [v,c] of vcount)vel.set(v,vel.get(v)/c);
  const vcoord=v=>v.split(",").map(Number);
  // river sources: highest vertices among peaks, spaced apart
  const cand=[...vcount.keys()].filter(v=>vcount.get(v)===3).sort((a,b)=>vel.get(b)-vel.get(a));
  const starts=[];for(const v of cand){const p=vcoord(v);if(starts.every(w=>{const q=vcoord(w);return Math.hypot(p[0]-q[0],p[1]-q[1])>cfg.riverSpacing;}))starts.push(v);if(starts.length>=cfg.rivers)break;}
  // river edges: only interior (land|land) hex borders
  const ek=(a,b)=>a<b?a+"|"+b:b+"|"+a;
  const emap=new Map();
  for(const h of land.values()){const c=corners(h.q,h.r);for(let i=0;i<6;i++){const k=ek(vk(c[i]),vk(c[(i+1)%6]));if(!emap.has(k))emap.set(k,[]);emap.get(k).push({q:h.q,r:h.r,dir:i});}}
  const iadj=new Map();
  for(const [k,hs] of emap){if(hs.length!==2)continue;const [a,b]=k.split("|");if(!iadj.has(a))iadj.set(a,new Set());if(!iadj.has(b))iadj.set(b,new Set());iadj.get(a).add(b);iadj.get(b).add(a);}
  const allStarts=[...vcount.keys()].filter(v=>vcount.get(v)===3&&iadj.has(v)).sort((a,b)=>vel.get(b)-vel.get(a));
  const rivers=[];const usedV=new Set();
  const walk=start=>{const path=[start];const seen=new Set(path);let cur=start;
    for(let step=0;step<90;step++){
      if(vcount.get(cur)<3&&step>0)return path;
      let nb=null,bs=1e9;
      for(const n of iadj.get(cur)||[]){if(seen.has(n)||usedV.has(n))continue;const sc=vel.get(n)+rand()*0.12-0.015*Math.hypot(...vcoord(n))/SIZE;if(sc<bs){bs=sc;nb=n;}}
      if(!nb)return null;path.push(nb);seen.add(nb);cur=nb;}
    return null;};
  for(const v of allStarts){if(rivers.length>=cfg.rivers)break;
    const p=vcoord(v);if(!rivers.every(r=>{const q=vcoord(r.path[0]);return Math.hypot(p[0]-q[0],p[1]-q[1])>cfg.riverSpacing;}))continue;
    if(usedV.has(v))continue;
    const path=walk(v);if(!path||path.length<6)continue;
    path.forEach(x=>usedV.add(x));
    const edges=[];for(let i=0;i<path.length-1;i++){const hs=emap.get(ek(path[i],path[i+1]));edges.push({a:{q:hs[0].q,r:hs[0].r},b:{q:hs[1].q,r:hs[1].r},dir:hs[0].dir});}
    rivers.push({path,edges});}
  if(rivers.length<cfg.rivers)throw new Error("only placed "+rivers.length+" rivers");
  return {land,rivers,bridgesGap,NUMSTATS,PORTS};
}

function render(cfg,title){
  const {land,rivers,bridgesGap,NUMSTATS,PORTS}=build(cfg);
  const W=cfg.view[2],H=cfg.view[3],X0=cfg.view[0],Y0=cfg.view[1];
  let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${X0} ${Y0} ${W} ${H}" role="img" aria-label="${title}" font-family="system-ui,Segoe UI,Helvetica,Arial,sans-serif">`;
  s+=`<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="#cfe6f3"/>`;
  // sea grid
  for(let q=-20;q<=20;q++)for(let r=-16;r<=16;r++){const [x,y]=px(q,r);if(x<X0+SIZE||x>X0+W-SIZE||y<Y0+SIZE||y>Y0+H-SIZE)continue;if(land.has(K(q,r)))continue;
    s+=`<polygon points="${corners(q,r).map(p=>p[0].toFixed(1)+","+p[1].toFixed(1)).join(" ")}" fill="#d9ecf7" stroke="#b9d7e8" stroke-width="0.8"/>`;}
  // land hexes
  for(const h of land.values()){
    const c=corners(h.q,h.r).map(p=>p[0].toFixed(1)+","+p[1].toFixed(1)).join(" ");
    s+=`<polygon points="${c}" fill="${h.raider?"#ead9a4":LEVEL[h.level]}" stroke="#6f7b5c" stroke-width="1"/>`;
    if(h.level===3){const [x,y]=px(h.q,h.r);s+=`<polygon points="${x-9},${y-6} ${x},${y-17} ${x+9},${y-6}" fill="#fff" opacity="0.55"/>`;}
    if(h.raider){const [x,y]=px(h.q,h.r);s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="12" fill="#3b2a20" opacity="0.9"/><text x="${x.toFixed(1)}" y="${(y+6).toFixed(1)}" font-size="16" text-anchor="middle">🥷</text><text x="${x.toFixed(1)}" y="${(y+21).toFixed(1)}" font-size="7" font-weight="700" text-anchor="middle" fill="#5a4630">no yield</text>`;continue;}
    const [x,y]=px(h.q,h.r);const R=RES[h.res];const hot=h.num===6||h.num===8;
    s+=`<circle cx="${x.toFixed(1)}" cy="${(y-8).toFixed(1)}" r="7" fill="${R[2]}" stroke="#444" stroke-width="0.7"/><text x="${x.toFixed(1)}" y="${(y-5.2).toFixed(1)}" font-size="7.5" font-weight="600" text-anchor="middle" fill="${R[3]}">${R[0]}</text>`;
    s+=`<circle cx="${x.toFixed(1)}" cy="${(y+8).toFixed(1)}" r="9" fill="#f7edcf" stroke="#7a6a3a" stroke-width="0.9"/><text x="${x.toFixed(1)}" y="${(y+11.6).toFixed(1)}" font-size="${h.num>=10?9.5:11}" font-weight="700" text-anchor="middle" fill="${hot?"#c0262d":"#2b2b2b"}">${h.num}</text>`;
  }
  // coast outline (thicker): draw edges where neighbour not land
  for(const h of land.values()){const c=corners(h.q,h.r);for(let i=0;i<6;i++){
    const d=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]][i]; // edge i between corner i and i+1 faces this direction
    if(!land.has(K(h.q+d[0],h.r+d[1]))){const a=c[i],b=c[(i+1)%6];s+=`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="#4a6b52" stroke-width="2.2" stroke-linecap="round"/>`;}}}
  // rivers + bridge spots
  const bridgeMarks=[];
  rivers.forEach(({path})=>{
    const pts=path.map(v=>v);
    s+=`<polyline points="${pts.join(" ")}" fill="none" stroke="#2b86c5" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
    for(let i=2;i<path.length-1;i+=3){const a=path[i].split(",").map(Number),b=path[i+1].split(",").map(Number);bridgeMarks.push([(a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI]);}
  });
  for(const [x,y,ang] of bridgeMarks)s+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(ang+90).toFixed(1)})"><rect x="-9" y="-3" width="18" height="6" rx="1" fill="#8a5a2b" stroke="#4a2f14" stroke-width="1"/><line x1="-4" y1="-3" x2="-4" y2="3" stroke="#4a2f14"/><line x1="0" y1="-3" x2="0" y2="3" stroke="#4a2f14"/><line x1="4" y1="-3" x2="4" y2="3" stroke="#4a2f14"/></g>`;
  // bridges across the 1-hex channel
  for(const g of bridgesGap){const [bx0,by0]=px(...g.m),[bx1,by1]=px(...g.h);
    s+=`<line x1="${bx0.toFixed(1)}" y1="${by0.toFixed(1)}" x2="${bx1.toFixed(1)}" y2="${by1.toFixed(1)}" stroke="#4a2f14" stroke-width="13" stroke-linecap="round"/><line x1="${bx0.toFixed(1)}" y1="${by0.toFixed(1)}" x2="${bx1.toFixed(1)}" y2="${by1.toFixed(1)}" stroke="#a9733a" stroke-width="9" stroke-linecap="round"/><line x1="${bx0.toFixed(1)}" y1="${by0.toFixed(1)}" x2="${bx1.toFixed(1)}" y2="${by1.toFixed(1)}" stroke="#4a2f14" stroke-width="9" stroke-dasharray="1.5 5"/>`;}
  // harbours
  for(const p of PORTS){const [x,y]=px(...p.sea);const A=p.va.split(",").map(Number),B=p.vb.split(",").map(Number);
    s+=`<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${A[0]}" y2="${A[1]}" stroke="#6b4a2b" stroke-width="2.4" stroke-linecap="round"/><line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${B[0]}" y2="${B[1]}" stroke="#6b4a2b" stroke-width="2.4" stroke-linecap="round"/>`;
    if(p.resource){const R=RES.find(r=>r[1].toLowerCase()===p.resource);s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="11.5" fill="${R[2]}" stroke="#2f4a5c" stroke-width="1.4"/><text x="${x.toFixed(1)}" y="${(y-0.5).toFixed(1)}" font-size="8.5" font-weight="700" text-anchor="middle" fill="${R[3]}">2:1</text><text x="${x.toFixed(1)}" y="${(y+8).toFixed(1)}" font-size="7" font-weight="700" text-anchor="middle" fill="${R[3]}">${R[0]}</text>`;}
    else s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="11.5" fill="#fff" stroke="#2f4a5c" stroke-width="1.4"/><text x="${x.toFixed(1)}" y="${(y+3.2).toFixed(1)}" font-size="9.5" font-weight="700" text-anchor="middle" fill="#2f4a5c">3:1</text>`;}
  // boat routes
  const mainLand=[...land.values()].filter(h=>h.island==="main");
  for(const isl of cfg.islands){if(isl.id==="near"||isl.noBoat)continue;
    const target=isl.hexes.map(([q,r])=>({q,r,p:px(q,r)}));let best=null,bd=1e9;
    for(const m of mainLand){const mp=px(m.q,m.r);for(const t of target){const d=Math.hypot(mp[0]-t.p[0],mp[1]-t.p[1]);if(d<bd){bd=d;best=[mp,t.p];}}}
    const [a,b]=best;const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L;
    const x1=a[0]+ux*SIZE*1.1,y1=a[1]+uy*SIZE*1.1,x2=b[0]-ux*SIZE*1.1,y2=b[1]-uy*SIZE*1.1;
    s+=`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#1f4e79" stroke-width="2" stroke-dasharray="7 6" opacity="0.75"/>`;
    s+=`<text x="${((x1+x2)/2).toFixed(1)}" y="${((y1+y2)/2+5).toFixed(1)}" font-size="16" text-anchor="middle">⛵</text>`;
  }
  // labels
  for(const l of cfg.labels){const [x,y]=px(l.q,l.r);s+=`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${l.size||12}" font-weight="700" text-anchor="middle" fill="#143a52" stroke="#e8f4fb" stroke-width="3.2" paint-order="stroke">${l.text.map((t,i)=>`<tspan x="${x.toFixed(1)}" dy="${i?l.size*1.15||14:0}">${t}</tspan>`).join("")}</text>`;}
  { const E=[...land.values()].filter(h=>h.island==="E");if(E.length){let cx=0,cy=0;for(const h of E){const [x,y]=px(h.q,h.r);cx+=x;cy+=y;}cx/=E.length;cy/=E.length;const L=Math.hypot(cx,cy);const lx=cx+cx/L*SIZE*S3*2.6,ly=cy+cy/L*SIZE*S3*2.6;
    s+=`<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" font-size="12" font-weight="700" text-anchor="middle" fill="#143a52" stroke="#e8f4fb" stroke-width="3.2" paint-order="stroke"><tspan x="${lx.toFixed(1)}" dy="0">Near island and island B</tspan><tspan x="${lx.toFixed(1)}" dy="14">(1-hex channel, bridge anywhere)</tspan></text>`;}}
  // sea monster cove
  const [mx,my]=px(cfg.cove[0],cfg.cove[1]);
  s+=`<circle cx="${mx.toFixed(1)}" cy="${(my-1).toFixed(1)}" r="13" fill="#2d1b4e" opacity="0.88"/><text x="${mx.toFixed(1)}" y="${(my+6).toFixed(1)}" font-size="17" text-anchor="middle">🐙</text>`;
  s+=`</svg>`;
  const counts={};const isl={};for(const h of land.values()){const k=h.island==="main"?`main-${h.level}`:"other";counts[k]=(counts[k]||0)+1;isl[h.island]=(isl[h.island]||0)+1;}
  const total=land.size, main=[1,2,3].reduce((a,l)=>a+(counts[`main-${l}`]||0),0);
  const data={hexes:[...land.values()].map(h=>({q:h.q,r:h.r,level:h.level,island:h.island,resource:h.raider?null:RES[h.res][1].toLowerCase(),number:h.raider?null:h.num,raiderStart:!!h.raider})).sort((a,b)=>a.r-b.r||a.q-b.q),seaBridgeSpots:bridgesGap.map(g=>({from:{q:g.m[0],r:g.m[1]},to:{q:g.h[0],r:g.h[1]}})),monsterCove:{q:cfg.cove[0],r:cfg.cove[1]},ports:PORTS.map(p=>({island:p.island,land:{q:p.land[0],r:p.land[1]},sea:{q:p.sea[0],r:p.sea[1]},edge:p.dir,ratio:p.ratio,resource:p.resource})),rivers:rivers.map(r=>({polyline:r.path.map(v=>v.split(',').map(Number)),edges:r.edges})),riversNote:'polylines along hex edges in drawing units (hex size 21, pointy-top, x = 21*sqrt(3)*(q+r/2), y = 31.5*r)'};
  return {svg:s,data,stats:{total,main,L1:counts["main-1"],L2:counts["main-2"],L3:counts["main-3"],rivers:rivers.length,riverEdges:rivers.reduce((a,r)=>a+r.edges.length,0),bridges:bridgeMarks.length,gapBridges:bridgesGap.length,islands:isl,numbers:NUMSTATS,ports:PORTS.reduce((a,p)=>{a[p.island]=(a[p.island]||0)+1;return a;},{}),portTotals:{generic:PORTS.filter(p=>!p.resource).length,specific:PORTS.filter(p=>p.resource).length},islandHighland:[...land.values()].filter(h=>h.island!=="main"&&h.level===2).length}};
}

function disk(cq,cr,rad,drop=[]){const out=[];for(let q=cq-rad;q<=cq+rad;q++)for(let r=cr-rad;r<=cr+rad;r++){const dq=q-cq,dr=r-cr;if(Math.max(Math.abs(dq),Math.abs(dr),Math.abs(dq+dr))<=rad&&!drop.some(x=>x[0]===q&&x[1]===r))out.push([q,r]);}return out;}
const ang=(q,r)=>{const [x,y]=px(q,r);return Math.atan2(y,x)*180/Math.PI;};
function crescent(a0,a1,inner=7,outer=8,trim=3){const out=[];for(let q=-12;q<=12;q++)for(let r=-12;r<=12;r++){const d=dist(q,r);const a=ang(q,r);
  if(d===inner&&a>=a0&&a<=a1)out.push([q,r]);else if(d===outer&&a>=a0+trim&&a<=a1-trim)out.push([q,r]);}return out;}
const tri=(q,r)=>[[q,r],[q+1,r],[q,r+1]];
const aC=[-4,-7];
const aHexes=disk(aC[0],aC[1],2,[[aC[0]-2,aC[1]+2],[aC[0]+2,aC[1]-2]]);
const SMALL_PORTS={s1:{n:3,res:["sheep","clay"]},s2:{n:3,res:["wheat"]},s3:{n:3,res:["stone","lumber"]},s4:{n:3,res:["iron"]}};
const ISLANDS=[{id:"A",hexes:aHexes},{id:"s1",hexes:tri(-9,3)},{id:"s2",hexes:tri(2,-9)},{id:"s3",hexes:tri(7,-7)},{id:"s4",hexes:tri(-8,8)}];
const base={ seed:31, mainR:3, blobR:4.2, satellites:4, valleys:2, peakShare:0.14, highShare:0.30, rivers:4, riverSpacing:100,
  islands:ISLANDS, cove:aC, view:[-470,-360,940,740],
  labels:[{q:1,r:-8,text:["Far island A","(monster cove)"],size:12},{q:-9,r:6,text:["Small island"],size:11},{q:4,r:-10,text:["Small island"],size:11},{q:9,r:-8,text:["Small island"],size:11},{q:-8,r:11,text:["Small island"],size:11}]};
const VARIANTS=[
  {slug:"6-8",name:"Map 1: Archipelago (6 to 8 players)",players:{min:6,max:8},cfg:{...base,ring4:13,ring5:0,hug:{a0:-22,a1:80,width:2,bridges:4},
    ports:{main:{n:10,res:["sheep","wheat","clay","stone"]},E:{n:8,res:["lumber","iron","clay","stone"]},A:{n:8,res:["sheep","wheat","lumber","iron"]},...SMALL_PORTS}}},
  {slug:"9-10",name:"Map 1: Archipelago (9 to 10 players)",players:{min:9,max:10},cfg:{...base,ring4:24,ring5:11,hug:{a0:-22,a1:74,width:2,bridges:4},
    ports:{main:{n:14,res:["sheep","wheat","clay","stone"]},E:{n:8,res:["lumber","iron","clay","stone"]},A:{n:8,res:["sheep","wheat","lumber","iron"]},...SMALL_PORTS}}},
];
const ISL_NAMES={main:'Main island',E:'Near island and island B',A:'Far island A',s1:'Small island 1',s2:'Small island 2',s3:'Small island 3',s4:'Small island 4'};
const all={};
for(const v of VARIANTS){
  const a=render(v.cfg,`Example board for ${v.players.min} to ${v.players.max} players`);
  writeFileSync(`${OUT}/board-${v.slug}-players.svg`,a.svg);
  const mapDef={id:`map-1-${v.slug}`,family:'map-1',name:v.name,players:v.players,landHexes:a.data.hexes.length,coordinates:'axial (q, r), pointy-top hexes',levels:'1 lowland, 2 highland, 3 peak',islands:ISL_NAMES,...a.data};
  writeFileSync(`${OUT}/map-1-${v.slug}.json`,JSON.stringify(mapDef));
  writeFileSync(`${OUT}/stats-${v.slug}.json`,JSON.stringify(a.stats,null,1));
  all[v.slug]=a.stats;
}
console.log(JSON.stringify(all));
