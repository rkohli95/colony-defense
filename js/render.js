// Warden's Watch: map drawing (canvas view, map art, figures, effects).
// ===================== DRAW =====================
const cv=$('cv'); let ctx=cv.getContext('2d');
let view={s:1,ox:0,oy:0,w:W,h:H,dpr:1,k:1,left:0,right:W,top:0,bot:H};
// The whole map is always on screen, never cropped and never scrolled. It is as large as the canvas allows and centred;
// what is left over at the sides (or above and below) shows the land around the map, see terrainLayer().
// view.left / right / top / bot = the visible area in world units, that land included. view.k = how much larger than the
// map its controls, prompts and cards are drawn, so they keep the size in px they would have on a map as wide as the screen.
const VIEW_UI = { s:0.82, max:2 };   // px per world unit that controls are designed for (a 393 px wide phone), and the most they grow
function resize(){
  const r=cv.getBoundingClientRect(), dpr=window.devicePixelRatio||1;
  cv.width=Math.round(r.width*dpr); cv.height=Math.round(r.height*dpr);
  const s=Math.max(0.01,Math.min(r.width/W, r.height/H)), ox=(r.width-W*s)/2, oy=(r.height-H*s)/2;
  view={s, ox, oy, w:r.width, h:r.height, dpr, k:Math.max(1,Math.min(VIEW_UI.max, Math.min(VIEW_UI.s,r.width/W)/s)),
    left:-ox/s, right:W+ox/s, top:-oy/s, bot:H+oy/s, cw:cv.clientWidth, ch:cv.clientHeight};
}
// The bar below can change height without a window resize: keep the map fitted to what is left.
function fitView(){ if(cv.clientWidth && (cv.clientWidth!==view.cw || cv.clientHeight!==view.ch)) resize(); }
function dim(a){ ctx.fillStyle=`rgba(0,0,0,${a})`; ctx.fillRect(view.left,view.top,view.right-view.left,view.bot-view.top); }   // darken everything on screen
cv.addEventListener('pointermove',ev=>{ if(S.aim) S.aimAt=toWorld(ev); if(S.placing||S.fortPlacing||S.moveMode) S.hover=toWorld(ev); });
cv.addEventListener('pointerleave',()=>{ S.hover=null; });
function toWorld(ev){ const r=cv.getBoundingClientRect(); return [(ev.clientX-r.left-view.ox)/view.s, (ev.clientY-r.top-view.oy)/view.s]; }
function circle(x,y,r){ ctx.beginPath(); ctx.arc(x,y,r,0,7); }

// ===================== MAP ART =====================
// Hand-drawn cartoon look: ink outlines, painted grass, a dirt road with grassy lips, bushy props,
// heroes standing on stone posts, chibi enemies, flying projectiles and comic hit words.
// Static layers (ground, road, props) are painted once per region into S.terrain; the rest is drawn per frame.
const MAP_INK = '#2a1a10';
const REGION_ART = {
  'Wildwood Grove':       { grass:'#6fa83c', light:'#93c652', dark:'#4f8030', road:'#d8b46c', roadDark:'#b08546', edge:'#5c3f1f', bits:'flowers' },
  'Frostpeak Pass':       { grass:'#cfe0ea', light:'#f2f8fb', dark:'#9fb8c8', road:'#9a9184', roadDark:'#776d61', edge:'#3e3832', bits:'snow' },
  'Shadowcursed Moor':    { grass:'#4f4566', light:'#6a5d85', dark:'#372e4a', road:'#86745f', roadDark:'#625343', edge:'#211812', bits:'mushrooms' },
  'Emberforge Undercity': { grass:'#5c3c31', light:'#7a5442', dark:'#3f2821', road:'#8e8174', roadDark:'#6c6055', edge:'#1d130f', bits:'embers', cobble:true },
  'Saltwind Coast':       { grass:'#e6d29a', light:'#f5e8bd', dark:'#c9b070', road:'#b98f5a', roadDark:'#94703f', edge:'#5c4020', bits:'shells', thicket:['#4f9a5a','#3f8050'] },
  'Sunscorch Dunes':      { grass:'#dba651', light:'#efc67a', dark:'#b98238', road:'#f0d79a', roadDark:'#c9a35c', edge:'#6a4218', bits:'ripples', thicket:['#8a9a3a','#6f8030'] },
  'Drowned Temple':       { grass:'#4a8a80', light:'#6cab9c', dark:'#2f6660', road:'#b9bfa8', roadDark:'#8c937e', edge:'#22342f', bits:'puddles', cobble:true },
  'Crystal Hollow':       { grass:'#3a4f86', light:'#5470b0', dark:'#283863', road:'#a9a3c2', roadDark:'#7f789c', edge:'#161c36', bits:'shards', thicket:['#3f6a8a','#325672'], shard:['#8fe3f0','#d49af5'] },
  'Stormspire Heights':   { grass:'#7489a0', light:'#9fb3c4', dark:'#536679', road:'#c9bb98', roadDark:'#9c8f70', edge:'#2b2f3a', bits:'snow', thicket:['#3d6a5a','#305548'] },
  'Obsidian Citadel':     { grass:'#4a3f55', light:'#62546e', dark:'#322a3c', road:'#8a8096', roadDark:'#665d72', edge:'#150f1c', bits:'embers', cobble:true, thicket:['#5a3550','#472a40'], shard:['#3a2f4a','#54406a'] },
};
// Colours of the remixed maps (REMIXES), laid over the region's REGION_ART. leaf = tree crowns, dark to light.
const REMIX_ART = {
  'Wildwood Grove':       { grass:'#b89a45', light:'#d8bd62', dark:'#8f7030', road:'#cfa56a', roadDark:'#a37740', leaf:['#a8481f','#d9742a','#f2b04a'], thicket:['#8a4a22','#a8602a'] },
  'Frostpeak Pass':       { grass:'#8fae78', light:'#dfeae2', dark:'#6d8f62', road:'#a48d72', roadDark:'#7d6850', edge:'#3a2f24' },
  'Shadowcursed Moor':    { grass:'#5c3440', light:'#7d4a55', dark:'#40222d', road:'#8f7a68', roadDark:'#695547', edge:'#22100f', thicket:['#4a3a2a','#5a4630'] },
  'Emberforge Undercity': { grass:'#4d4c52', light:'#68676e', dark:'#36353b', road:'#8f8a88', roadDark:'#6a6664', edge:'#17161a', thicket:['#4f4a3a','#403c30'] },
  'Saltwind Coast':       { grass:'#a3a68c', light:'#c3c6ac', dark:'#7f846c', road:'#8a7458', roadDark:'#69563e', edge:'#33291c' },
  'Sunscorch Dunes':      { grass:'#5f5a86', light:'#7f79a8', dark:'#454166', road:'#b59a90', roadDark:'#8c736c', edge:'#241d38', thicket:['#4f6a4a','#40583e'] },
  'Drowned Temple':       { grass:'#2f5f7a', light:'#4a819c', dark:'#1f455c', road:'#a9b4b0', roadDark:'#7c8886', edge:'#13242f', thicket:['#3f8a6a','#327055'] },
  'Crystal Hollow':       { grass:'#6e3f6a', light:'#935a8c', dark:'#4e2a4c', road:'#c2a9b4', roadDark:'#977e8a', edge:'#2a1228', shard:['#ffc46a','#ff8fb0'], thicket:['#7a4a5a','#643a4a'] },
  'Stormspire Heights':   { grass:'#94738c', light:'#c09aa8', dark:'#6d5470', road:'#d8b890', roadDark:'#a88a68', edge:'#33222f' },
  'Obsidian Citadel':     { grass:'#5a2f2c', light:'#784039', dark:'#3c1e1e', road:'#857a7a', roadDark:'#625858', edge:'#160a0a' },
};
const regionArt = r => ({...(REGION_ART[r.art||r.name]||REGION_ART['Wildwood Grove']), ...(r.remixed?REMIX_ART[r.art||r.name]:{})});   // art = whose colours a map of the story borrows
// Map figures per species (scale on the post, default weapon before a class is picked).
const SPECIES_FIG = { human:{ scale:1, weapon:'spear' }, elf:{ scale:1, weapon:'bow' }, dwarf:{ scale:0.9, weapon:'axe', beard:true }, halfling:{ scale:0.82, weapon:'sling' }, goblin:{ scale:0.94, weapon:'spear', tusk:true } };
const COMIC = { physical:['POW!','WHAM!','BONK!'], fire:['FWOOSH!','BOOM!'], cold:['CRACK!','FRZZT!'], lightning:['ZAP!','KZZT!'], radiant:['SMITE!','SHING!'] };

function inked(fill, lw=2){ ctx.fillStyle=fill; ctx.fill(); ctx.strokeStyle=MAP_INK; ctx.lineWidth=lw; ctx.stroke(); }
function ell(x,y,rx,ry,rot=0){ ctx.beginPath(); ctx.ellipse(x,y,rx,ry,rot,0,Math.PI*2); }

// ---- static terrain (painted once per region at 2x) ----
function paintTerrain(){   // F22 features: hills, shrines, thickets
  const R=rng(mapSeed()*53+11), bush=regionArt(S.region).thicket||['#2f5a2a','#3d6e34'];
  for(const f of S.region.terrain||[]){ ctx.save(); ctx.translate(f.x,f.y);
    if(f.kind==='hill'){ ell(0,4,f.r+3,f.r*0.8+3); ctx.fillStyle='rgba(0,0,0,.22)'; ctx.fill();
      ell(0,0,f.r,f.r*0.8); inked('rgba(255,240,200,.22)',2.2);
      ctx.strokeStyle='rgba(42,22,8,.35)'; ctx.lineWidth=1.4; ell(0,-f.r*0.12,f.r*0.62,f.r*0.46); ctx.stroke(); ell(0,-f.r*0.22,f.r*0.28,f.r*0.2); ctx.stroke(); }
    else if(f.kind==='shrine'){ circle(0,0,f.r); ctx.fillStyle='rgba(255,224,102,.16)'; ctx.fill();
      for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; ell(Math.cos(a)*f.r*0.85,Math.sin(a)*f.r*0.68,4,3); inked('#a8a090',1.2); }
      ctx.beginPath(); ctx.roundRect(-4,-14,8,16,3); inked('#d8d0bc',1.6); circle(0,-14,3); inked('#ffe066',1.2); }
    else if(f.kind==='thicket'){ for(let i=0;i<11;i++){ const a=R()*7, r=R()*f.r*0.7, x=Math.cos(a)*r, y=Math.sin(a)*r*0.8;
        circle(x,y,7+R()*6); inked(bush[i%2?0:1],1.6); }
      ctx.strokeStyle='rgba(20,30,15,.5)'; ctx.lineWidth=1.2; for(let i=0;i<6;i++){ const a=R()*7; ctx.beginPath(); ctx.moveTo(Math.cos(a)*4,Math.sin(a)*4); ctx.lineTo(Math.cos(a)*f.r*0.9,Math.sin(a)*f.r*0.7); ctx.stroke(); } }
    ctx.restore(); }
}
// The land around the map: the ground, road and props carry on past its edge, in shade, so it reads as out of bounds.
// `max` caps it for an odd window, such as a very flat one. Its width depends on the screen, so the layer remembers its margins and is painted again only when more is needed.
const RIM = { step:40, spare:10, max:1000, shade:0.05, bands:7, band:4, props:70 };   // margins grow in steps; darkness per band; props tried per map's worth of land
const rimNeed = v => Math.min(RIM.max,Math.ceil((Math.max(0,v)+RIM.spare)/RIM.step)*RIM.step);
function rimPath(o=0){ const {mx,my}=S.terrain||{mx:0,my:0}; ctx.beginPath(); ctx.rect(-mx,-my,W+2*mx,H+2*my); ctx.rect(-o,-o,W+2*o,H+2*o); }   // everything further than o outside the map (fill it 'evenodd')
// The road's two ends, carried on straight to the end of the painted land.
function roadEnds(len){
  const p=S.path.pts, out=([x1,y1],[x2,y2])=>{ const l=Math.hypot(x1-x2,y1-y2); return {x1,y1,x2:x1+(x1-x2)/l*len,y2:y1+(y1-y2)/l*len,len}; };
  return [out(p[0],p[1]), out(p[p.length-1],p[p.length-2])];
}
function terrainLayer(){
  const mx=Math.max(rimNeed(-view.left),S.terrain?.mx||0), my=Math.max(rimNeed(-view.top),S.terrain?.my||0);
  if(S.terrain && S.terrain.mx===mx && S.terrain.my===my) return S.terrain;
  const c=document.createElement('canvas'); c.width=(W+2*mx)*2; c.height=(H+2*my)*2; c.mx=mx; c.my=my; S.terrain=c;
  const main=ctx; ctx=c.getContext('2d'); ctx.scale(2,2); ctx.translate(mx,my);   // reuse the drawing helpers on the offscreen canvas
  const A=regionArt(S.region), R=rng(mapSeed()*7919+3), Q=rng(mapSeed()*6151+5);   // Q rolls the land around, so the map itself looks the same on every screen
  const ends=roadEnds(mx+my+60), onRoad=(x,y,pad)=>onPath(x,y,pad)||ends.some(s=>distToSeg(x,y,s)<pad);
  const inMap=()=>[R()*W,R()*H], inRim=()=>{ let x,y; do{ x=Q()*(W+2*mx)-mx; y=Q()*(H+2*my)-my; }while(x>0&&x<W&&y>0&&y<H); return [x,y]; };
  const rimSize=(W+2*mx)*(H+2*my)/(W*H)-1, lands=[[1,R,inMap],[rimSize,Q,inRim]];   // [size in maps, dice, a random point]
  const strokeRoad=()=>{ const p=S.path.pts, [a,b]=ends; ctx.beginPath(); ctx.moveTo(a.x2,a.y2); for(const q of p) ctx.lineTo(...q); ctx.lineTo(b.x2,b.y2); ctx.stroke(); };
  ctx.lineCap='round'; ctx.lineJoin='round';
  ctx.fillStyle=A.grass; ctx.fillRect(-mx,-my,W+2*mx,H+2*my);
  for(const [n,R,at] of lands) for(let i=0;i<240*n;i++){ ctx.globalAlpha=0.18+R()*0.2; ctx.fillStyle=R()<0.5?A.light:A.dark;
    ell(...at(),12+R()*34,8+R()*22,R()*3); ctx.fill(); }
  ctx.globalAlpha=1;
  for(const [n,R,at] of lands) for(let i=0;i<700*n;i++){ const [x,y]=at(), h=3+R()*3; ctx.strokeStyle=R()<0.6?A.dark:A.light; ctx.lineWidth=1.2;
    ctx.beginPath(); ctx.moveTo(x-2,y-h); ctx.lineTo(x,y); ctx.lineTo(x+2,y-h*0.9); ctx.stroke(); }
  for(const [n,R,at] of lands) for(let i=0;i<90*n;i++){ const [x,y]=at(); if(onRoad(x,y,26)) continue;
    if(A.bits==='flowers'){ ctx.fillStyle=['#fff6d8','#ffd84a','#ff9ab0'][i%3]; for(let k=0;k<4;k++){ circle(x+Math.cos(k*1.57)*1.6,y+Math.sin(k*1.57)*1.6,1.4); ctx.fill(); } ctx.fillStyle='#e0a020'; circle(x,y,0.9); ctx.fill(); }
    else if(A.bits==='snow'){ ctx.fillStyle='#ffffff'; ell(x,y,5+R()*8,2.5+R()*3); ctx.fill(); ctx.fillStyle='rgba(120,150,175,.35)'; ell(x+1,y+1.5,4+R()*6,1.2); ctx.fill(); }
    else if(A.bits==='mushrooms' && i%2){ ctx.fillStyle='#e8dcc8'; ctx.fillRect(x-0.8,y-1,1.6,3); ell(x,y-1.5,3,2); inked(i%4===1?'#b94a6a':'#7ac0b0',1); }
    else if(A.bits==='shells'){ if(i%3) continue; ctx.beginPath(); ctx.arc(x,y,3.4,Math.PI,0); ctx.closePath(); inked(['#f2b89a','#fff3e0'][i%2],1); }
    else if(A.bits==='ripples'){ ctx.strokeStyle='rgba(140,90,30,.4)'; ctx.lineWidth=1.6; const w=10+R()*12; ctx.beginPath(); ctx.moveTo(x-w,y); ctx.quadraticCurveTo(x,y-6,x+w,y); ctx.stroke(); }
    else if(A.bits==='puddles'){ if(i%2) continue; ctx.fillStyle='rgba(40,110,120,.55)'; ell(x,y,6+R()*9,3+R()*3); ctx.fill(); ctx.fillStyle='rgba(220,250,245,.4)'; ell(x-2,y-1,3,1); ctx.fill(); }
    else if(A.bits==='shards'){ if(i%2) continue; ctx.beginPath(); ctx.moveTo(x-2,y+2); ctx.lineTo(x,y-5); ctx.lineTo(x+2.4,y+2); ctx.closePath(); inked(A.shard[i%4?1:0],0.9); }
    else if(A.bits==='embers'){ ctx.strokeStyle='rgba(255,120,40,.55)'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(x,y);
      for(let k=0;k<3;k++) ctx.lineTo(x+(R()-0.5)*22,y+(R()-0.5)*14); ctx.stroke(); }
  }
  // road: shadow, ink edge, dirt, worn centre, speckles and pebbles (or cobbles), then grassy lips
  ctx.save(); ctx.translate(0,3); ctx.strokeStyle='rgba(0,0,0,0.25)'; ctx.lineWidth=56; strokeRoad(); ctx.restore();
  ctx.strokeStyle=A.edge; ctx.lineWidth=52; strokeRoad();
  ctx.strokeStyle=A.roadDark; ctx.lineWidth=48; strokeRoad();
  ctx.strokeStyle=A.road; ctx.lineWidth=40; strokeRoad();
  ctx.globalAlpha=0.35; ctx.strokeStyle=shade(A.road,0.25); ctx.lineWidth=20; strokeRoad(); ctx.globalAlpha=1;
  const along=function*(step){   // [x, y, direction, dice] every `step` along the road, then along its two ends
    for(let d=0; d<S.path.total; d+=step){ const [x,y]=posAt(d), [x2,y2]=posAt(Math.min(S.path.total,d+1)); yield [x,y,Math.atan2(y2-y,x2-x),R]; }
    for(const e of ends){ const a=Math.atan2(e.y2-e.y1,e.x2-e.x1); for(let d=step; d<e.len; d+=step) yield [e.x1+Math.cos(a)*d,e.y1+Math.sin(a)*d,a,Q]; } };
  for(const [x,y,a,R] of along(A.cobble?9:6)){ const nx=-Math.sin(a), ny=Math.cos(a);
    if(A.cobble){ for(let o=-16;o<=16;o+=8){ const j=(R()-0.5)*2, px=x+nx*(o+j), py=y+ny*(o+j);
        ctx.save(); ctx.translate(px,py); ctx.rotate(a); ctx.beginPath(); ctx.roundRect(-3.6,-3.4,7.2,6.8,2);
        ctx.fillStyle=shade(A.road,(R()-0.5)*0.25); ctx.fill(); ctx.strokeStyle=A.roadDark; ctx.lineWidth=1; ctx.stroke(); ctx.restore(); } continue; }
    for(let k=0;k<2;k++){ const o=(R()-0.5)*36; ctx.fillStyle=R()<0.5?A.roadDark:shade(A.road,0.3); ctx.globalAlpha=0.6;
      circle(x+nx*o,y+ny*o,0.8+R()*0.9); ctx.fill(); ctx.globalAlpha=1; }
    if(R()<0.12){ const o=(R()-0.5)*30; ell(x+nx*o,y+ny*o,1.8+R()*1.6,1.3+R()); inked(shade(A.road,-0.15),0.9); }
  }
  for(const [x,y,a,R] of along(5)) for(const sd of [-1,1]){
    const px=x-Math.sin(a)*sd*25, py=y+Math.cos(a)*sd*25;
    if(onRoad(px,py,23)) continue;
    ctx.fillStyle=A.grass; circle(px,py,3+R()*2.5); ctx.fill();
    ctx.fillStyle=A.light; circle(px-0.8,py-1,1.4); ctx.fill();
  }
  paintBlocks();
  paintTerrain();
  // extra bushes and stones (cosmetic only), then the region props, back to front
  const deco=[];
  if(S.region.scene!=='ring') for(let i=0;i<60 && deco.length<26;i++){ const x=R()*W, y=R()*H; if(onPath(x,y,44) || blockAt(x,y,12) || terrainAt(x,y,12)) continue; deco.push({x,y,s:0.45+R()*0.3,p:R()*6,bush:R()<0.6}); }
  const wild=[]; for(let i=0;i<RIM.props*rimSize;i++){ const [x,y]=inRim(), s=0.6+Q()*0.6; if(onRoad(x,y,46) || (x>-12*s&&x<W+12*s&&y>-8*s&&y<H+20*s)) continue; wild.push({x,y,s,p:Q()*6,bush:Q()<0.75}); }   // clear of the map, so nothing hides its edge
  deco.push(...wild.sort((a,b)=>a.y-b.y));
  for(const p of deco) drawProp(p.bush && S.region.prop!=='brazier'?S.region.prop:'stone',p,A);
  for(const p of [...S.props].sort((a,b)=>a.y-b.y)) drawProp(S.region.prop,p,A);
  yearGround();   // the ring, the east wall and the bridge of the story (year.js)
  const v=ctx.createRadialGradient(W/2,H/2,H*0.35,W/2,H/2,H*0.75); v.addColorStop(0,'rgba(0,0,0,0)'); v.addColorStop(1,'rgba(0,0,0,0.35)');
  ctx.fillStyle=v; ctx.fillRect(-mx,-my,W+2*mx,H+2*my);
  ctx.fillStyle=`rgba(12,8,16,${RIM.shade})`; for(let i=0;i<RIM.bands;i++){ rimPath(i*RIM.band); ctx.fill('evenodd'); }   // a soft step into the shade
  ctx=main;
  return c;
}

// Props: bushy tree clusters, boulders, dead trees, stones; braziers are baked here and their flame is animated live.
function drawProp(kind,p,A){
  const {x,y,s}=p;
  ctx.fillStyle='rgba(0,0,0,0.25)'; ell(x+3*s,y+9*s,15*s,6*s); ctx.fill();
  if(kind==='tree'){
    const blobs=[[-7,-2,9],[7,-1,9],[0,-9,10],[0,2,9]].map(([bx,by,r])=>[x+bx*s,y+by*s,r*s]);
    ctx.fillStyle='#5a3a1e'; ctx.fillRect(x-2.5*s,y+2*s,5*s,8*s); ctx.strokeStyle=MAP_INK; ctx.lineWidth=1.6; ctx.strokeRect(x-2.5*s,y+2*s,5*s,8*s);
    ctx.fillStyle=MAP_INK; for(const [bx,by,r] of blobs){ circle(bx,by,r+1.8); ctx.fill(); }
    const [l0,l1,l2]=A.leaf||['#3f7a2c','#5f9e3a','#8cc455'];
    ctx.fillStyle=l0; for(const [bx,by,r] of blobs){ circle(bx,by,r); ctx.fill(); }
    ctx.fillStyle=l1; for(const [bx,by,r] of blobs){ circle(bx-r*0.2,by-r*0.25,r*0.72); ctx.fill(); }
    ctx.fillStyle=l2; for(const [bx,by,r] of blobs){ circle(bx-r*0.35,by-r*0.45,r*0.32); ctx.fill(); }
  } else if(kind==='rock' || kind==='stone'){
    const k=kind==='stone'?0.7:1;
    ctx.beginPath(); ctx.moveTo(x-12*s*k,y+5*s); ctx.lineTo(x-9*s*k,y-6*s*k); ctx.lineTo(x-1*s,y-11*s*k); ctx.lineTo(x+9*s*k,y-6*s*k); ctx.lineTo(x+12*s*k,y+5*s); ctx.closePath();
    inked(kind==='rock'?'#8a98a6':'#9a8f80',1.8);
    ctx.fillStyle=kind==='rock'?'#c3ced8':'#c2b7a6'; ctx.beginPath(); ctx.moveTo(x-8*s*k,y-5*s*k); ctx.lineTo(x-1*s,y-10*s*k); ctx.lineTo(x+3*s*k,y-6*s*k); ctx.lineTo(x-4*s*k,y-1*s); ctx.closePath(); ctx.fill();
    if(kind==='rock'){ ctx.fillStyle='#fff'; ell(x+1*s,y-10*s,6*s,2.4*s); ctx.fill(); }
  } else if(kind==='deadtree'){
    const br=[[-11,-14],[9,-17],[-4,-22],[13,-8]];
    for(const [w,col] of [[5,MAP_INK],[2.8,'#5e4b6e']]){ ctx.strokeStyle=col; ctx.lineWidth=w*s; ctx.beginPath();
      ctx.moveTo(x,y+8*s); ctx.quadraticCurveTo(x+2*s,y-4*s,x,y-12*s);
      for(const [bx,by] of br){ ctx.moveTo(x,y-4*s+by*0.2*s); ctx.quadraticCurveTo(x+bx*0.5*s,y+by*0.6*s,x+bx*s,y+by*s); } ctx.stroke(); }
  } else if(kind==='brazier'){
    ctx.beginPath(); ctx.moveTo(x-9*s,y-3*s); ctx.lineTo(x+9*s,y-3*s); ctx.lineTo(x+6*s,y+6*s); ctx.lineTo(x-6*s,y+6*s); ctx.closePath(); inked('#4a3a32',1.8);
    ell(x,y-3*s,9*s,3*s); inked('#2a1a14',1.6);
  } else if(kind==='palm'){
    ctx.lineWidth=6*s; ctx.strokeStyle=MAP_INK; ctx.beginPath(); ctx.moveTo(x-2*s,y+8*s); ctx.quadraticCurveTo(x-3*s,y-4*s,x+3*s,y-13*s); ctx.stroke();
    ctx.lineWidth=3.2*s; ctx.strokeStyle='#a8743c'; ctx.stroke();
    for(const [dx,dy] of [[-15,-9],[16,-10],[-12,-21],[13,-22],[1,-4]]){ const ax=x+3*s, ay=y-14*s, bx=ax+dx*s, by=ay+(dy+14)*s*0.9;
      ctx.beginPath(); ctx.moveTo(ax,ay); ctx.quadraticCurveTo(ax+dx*0.45*s,by-11*s,bx,by); ctx.quadraticCurveTo(ax+dx*0.45*s,by-3*s,ax,ay); ctx.closePath(); inked(dy<-15?'#6fb04a':'#4f8f3a',1.4); }
    circle(x+1.5*s,y-12*s,2.2*s); inked('#7a4a22',1); circle(x+5*s,y-11.5*s,2.2*s); inked('#7a4a22',1);
  } else if(kind==='cactus'){
    const arm=()=>{ ctx.beginPath(); ctx.moveTo(x,y+8*s); ctx.lineTo(x,y-14*s); ctx.moveTo(x,y); ctx.lineTo(x-9*s,y); ctx.lineTo(x-9*s,y-7*s); ctx.moveTo(x,y-4*s); ctx.lineTo(x+9*s,y-4*s); ctx.lineTo(x+9*s,y-12*s); ctx.stroke(); };
    ctx.strokeStyle=MAP_INK; ctx.lineWidth=9*s; arm(); ctx.strokeStyle='#5f9444'; ctx.lineWidth=6*s; arm(); ctx.strokeStyle='#86ba5e'; ctx.lineWidth=1.8*s; arm();
    circle(x,y-17*s,2.4*s); inked('#f07a9a',1);
  } else if(kind==='column'){
    const h=(p.p%2<1?20:11)*s;   // some stand, some are broken
    ctx.beginPath(); ctx.roundRect(x-9*s,y+3*s,18*s,6*s,1.5); inked('#a8b3a0',1.8);
    ctx.fillStyle='#d5dbc8'; ctx.beginPath(); ctx.moveTo(x-6*s,y+3*s); ctx.lineTo(x-6*s,y-h); ctx.lineTo(x+1*s,y-h+(p.p%2<1?0:4*s)); ctx.lineTo(x+6*s,y-h); ctx.lineTo(x+6*s,y+3*s); ctx.closePath(); inked('#d5dbc8',1.8);
    ctx.strokeStyle='rgba(60,80,70,.45)'; ctx.lineWidth=1.2; for(const o of [-2,2]){ ctx.beginPath(); ctx.moveTo(x+o*s,y+2*s); ctx.lineTo(x+o*s,y-h+4*s); ctx.stroke(); }
    if(p.p%2<1){ ctx.beginPath(); ctx.roundRect(x-9*s,y-h-5*s,18*s,6*s,1.5); inked('#bcc6b2',1.8); }
    ctx.fillStyle='#5f9a5a'; ell(x-5*s,y+3*s,4*s,2*s); ctx.fill();
  } else if(kind==='crystal' || kind==='obsidian'){
    const c=A.shard||['#8fe3f0','#d49af5'];
    for(const [ox,w,h,k] of [[-7,5,13,1],[7,5,15,1],[0,6,23,0]]){ const bx=x+ox*s, by=y+7*s, tx=bx+ox*0.35*s;
      ctx.beginPath(); ctx.moveTo(bx-w*s,by); ctx.lineTo(tx-w*0.7*s,by-h*0.7*s); ctx.lineTo(tx,by-h*s); ctx.lineTo(tx+w*0.7*s,by-h*0.7*s); ctx.lineTo(bx+w*s,by); ctx.closePath(); inked(c[k],1.7);
      ctx.fillStyle=kind==='crystal'?'rgba(255,255,255,.55)':'rgba(190,150,230,.45)'; ctx.beginPath(); ctx.moveTo(bx-w*0.5*s,by-2*s); ctx.lineTo(tx-w*0.4*s,by-h*0.68*s); ctx.lineTo(tx,by-h*0.9*s); ctx.lineTo(bx-w*0.05*s,by-2*s); ctx.closePath(); ctx.fill(); }
  } else if(kind==='pine'){
    ctx.fillStyle='#5a3a1e'; ctx.fillRect(x-2*s,y+3*s,4*s,7*s); ctx.strokeStyle=MAP_INK; ctx.lineWidth=1.4; ctx.strokeRect(x-2*s,y+3*s,4*s,7*s);
    for(const [w,b,t] of [[12,5,-7],[10,-2,-14],[7,-9,-21]]){ ctx.beginPath(); ctx.moveTo(x-w*s,y+b*s); ctx.lineTo(x,y+t*s); ctx.lineTo(x+w*s,y+b*s); ctx.quadraticCurveTo(x,y+(b+4)*s,x-w*s,y+b*s); ctx.closePath(); inked('#3d6a5a',1.6);
      ctx.fillStyle='rgba(240,248,255,.75)'; ctx.beginPath(); ctx.moveTo(x-w*0.35*s,y+(t+(b-t)*0.4)*s); ctx.lineTo(x,y+t*s); ctx.lineTo(x+w*0.35*s,y+(t+(b-t)*0.4)*s); ctx.closePath(); ctx.fill(); }
  }
}
function drawBrazierFlames(){
  if(S.region.prop!=='brazier') return;
  for(const p of S.props){ const f=0.6+0.4*Math.abs(Math.sin(S.time*5+p.p)), x=p.x, y=p.y-3*p.s, s=p.s;
    ctx.globalAlpha=0.22*f; ctx.fillStyle='#ff8a3a'; circle(x,y,24*s); ctx.fill(); ctx.globalAlpha=1;
    ctx.beginPath(); ctx.moveTo(x-6*s,y); ctx.quadraticCurveTo(x-7*s,y-9*s*f,x,y-16*s*f); ctx.quadraticCurveTo(x+7*s,y-9*s*f,x+6*s,y); ctx.closePath(); inked('#ff8a2a',1.4);
    ctx.fillStyle='#ffe06a'; ctx.beginPath(); ctx.moveTo(x-3*s,y); ctx.quadraticCurveTo(x,y-11*s*f,x+3*s,y); ctx.fill(); }
}

// ---- heroes: a stone post with the hero standing on it, facing the last target ----
// o.bare: no post, class bands or level plaque (tavern patrons); o.weapon overrides the held item; o.kick sets the attack pose
// o.size replaces the species scale; o.marks keeps the rank aura and crowns on a bare figure (the player's heroes in the tavern)
function drawHero(t, sel, o={}){
  const L=t.look, F=figOf(t), rank=Math.min(ASCENSION.length-1,t.rank|0), metal=RANK_METAL[rank], SF=SPECIES_FIG[t.sp]||SPECIES_FIG.human, multi=t.cls.length>1;
  const extra=joined(t), legend=t.cls.length>3;   // Champions carry a second weapon, Legends also what rises behind them (REGALIA)
  const size=(o.size||SF.scale)*(o.bare?1:legend?1.12:extra.length?1.05:1), marks=!o.bare||o.marks;
  const x=t.x, y=t.y, f=t.face||1, kick=o.kick??Math.max(0,Math.min(1,1-(S.time-(t.fireAt??-9))/0.2));   // 0..1: 1 as the attack lands
  ctx.save(); ctx.translate(x,y); ctx.scale(1.3,1.3); ctx.translate(-x,-y);   // map figures are drawn 1.3x for readability
  const aura=(ay,rx,ry)=>{ const rk=t.rank|0; if(!rk) return;   // ascension aura: wider and brighter with each rank
    const pulse=reducedMotion()?0:Math.sin(S.time*3+x)*0.06;
    ctx.save(); ctx.globalAlpha=0.16+rk*0.07+pulse; ctx.fillStyle=ASCENSION[rk].color; ell(x,ay,rx+rk*2.5,ry+rk); ctx.fill(); ctx.restore(); };
  if(o.bare){ ctx.fillStyle='rgba(0,0,0,0.3)'; ell(x+1,y+3,12*size,4*size); ctx.fill(); if(marks) aura(y+3,13,4.5); }
  else {
  ctx.fillStyle='rgba(0,0,0,0.3)'; ell(x+2,y+12,19,6.5); ctx.fill();
  aura(y+6,19,7.5);
  if(sel){ ctx.strokeStyle='#ffd27a'; ctx.lineWidth=2.5; ell(x,y+6,22+Math.sin(S.time*6),10); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(x-16,y+3); ctx.lineTo(x-16,y+8); ctx.ellipse(x,y+8,16,6.5,0,Math.PI,0,true); ctx.lineTo(x+16,y+3); ctx.closePath(); inked('#857a6a',2);
  ell(x,y+3,16,6.5); inked(multi?'#e7c25a':'#b9ad98',2);
  ctx.strokeStyle='rgba(0,0,0,0.2)'; ctx.lineWidth=1; for(const a of [0.5,1.6,2.6]){ ctx.beginPath(); ctx.moveTo(x+Math.cos(a)*16,y+8+Math.sin(a)*6.5); ctx.lineTo(x+Math.cos(a)*16,y+3+Math.sin(a)*6.5); ctx.stroke(); }
  t.cls.forEach((c,i)=>{ const n=t.cls.length, a0=0.25+i*(Math.PI-0.5)/n, a1=0.25+(i+1)*(Math.PI-0.5)/n;
    ctx.strokeStyle=CLASSES[c].color; ctx.lineWidth=3; ctx.beginPath(); ctx.ellipse(x,y+8.5,15,5.8,0,a0,a1); ctx.stroke(); });
  }

  if(marks && (t.rank|0)===ASCENSION.length-1){   // the transformation: a ring of light behind the head
    const hy=y+3-size*21, R=12.5*size; ctx.save(); ctx.fillStyle='#fff3b0'; ctx.globalAlpha=reducedMotion()?0.45:0.4+Math.sin(S.time*4)*0.12; circle(x,hy,R); ctx.fill(); ctx.globalAlpha=1;
    circle(x,hy,R); ctx.strokeStyle=MAP_INK; ctx.lineWidth=3.6; ctx.stroke(); ctx.strokeStyle=ASCENSION[t.rank].color; ctx.lineWidth=1.9; ctx.stroke(); ctx.restore(); }
  ctx.save(); ctx.translate(x,y+3); ctx.scale(size*f,size); ctx.translate(0,-kick*1.6);
  const skin=L.skin, hair=L.hair, tunic=F?.tunic||'#8a6a46', own=F?speciesGear(t):null, W=own?.fig;   // W = the species' own make of the gear (js/species-gear.js)
  figSp=own?t.sp:'';
  if(legend && !o.weapon){ for(const k of extra.slice(1).reverse()) REGALIA[k].fig(metal); figNimbus(metal,t.cls); }
  else if(F?.back && !o.weapon && !(extra.length&&F.arm==='twin')) F.back(rank,metal);   // not at the tavern table, where there is no room
  if(W && !o.weapon) W.back?.(rank,metal);
  if(L.style==='long'){ ctx.beginPath(); ctx.ellipse(0,-20,8.5,10,0,0,Math.PI*2); inked(hair,1.8); }
  // legs, cloak body, tunic front, belt
  ctx.fillStyle=MAP_INK; ctx.fillRect(-4.5,-4,3.5,4); ctx.fillRect(1,-4,3.5,4);
  ctx.beginPath(); ctx.moveTo(-8,-2); ctx.quadraticCurveTo(-9.5,-12,-5,-15); ctx.lineTo(5,-15); ctx.quadraticCurveTo(9.5,-12,8,-2); ctx.closePath(); inked(L.cloak,1.8);
  ctx.beginPath(); ctx.moveTo(-4,-2); ctx.lineTo(-3.5,-14); ctx.lineTo(3.5,-14); ctx.lineTo(4,-2); ctx.closePath(); inked(own?alloyed(t.sp,tunic):tunic,1.4);
  ctx.fillStyle='#5a3a1e'; ctx.fillRect(-4,-8,8,1.8); ctx.fillStyle='#e7c25a'; ctx.fillRect(-1,-8.2,2,2.2);
  // weapon arm (in front), head, face
  if(F && rank) pd('M-4,-2.4 H4','',1.6,metal);   // hem
  W?.body?.(rank,metal);
  if(F && (extra.length||rank>=F.plate[1]||W?.always)) both(()=>{ const c=alloyed(figSp,extra.length?REGALIA[extra[0]].plate:rank>=F.plate[1]?F.plate[0]:W.always); if(W?.plate) W.plate(rank,c,metal); else { ell(6,-13.6,4+rank*0.25,3); inked(c,1.3); } if(rank>1){ ell(6,-14,1.5,1.2); ctx.fillStyle=metal; ctx.fill(); } });   // shoulders
  if(t.cls.length>2) for(const i of [-2,-1,0,1,2]) dot(i*3.1,-14+Math.abs(i)*0.5,2.4,i%2?'#efe8da':'#fffdf6',1);   // Champions and Legends: a fur mantle
  if(extra.length && !o.weapon){ const k=REGALIA[extra[0]].off; ctx.save(); ctx.translate(-9,-9); ctx.rotate(-0.3); ctx.scale(-0.92,0.92); FIG_ARM[k](rank,metal,k==='orb'?kick:undefined); ctx.restore(); dot(-8.6,-9.6,2.1,skin,1.1); }
  W?.neck?.(rank,metal);
  drawWeapon(o.weapon||SF.weapon, kick, skin, o.weapon?null:F, rank, own?.grip);
  if(SPECIES_ART[t.sp]?.ear==='pointy'){ ctx.beginPath(); ctx.moveTo(-5,-21); ctx.lineTo(-11.5,-25); ctx.lineTo(-5.5,-18); ctx.closePath(); inked(skin,1.4);
    ctx.beginPath(); ctx.moveTo(5,-21); ctx.lineTo(11.5,-25); ctx.lineTo(5.5,-18); ctx.closePath(); inked(skin,1.4); }
  else if(SPECIES_ART[t.sp]?.ear==='goblin') both(()=>pd('M5.4,-22.6 Q12,-27.4 19,-25 Q14.6,-18.6 5.6,-17Z',skin,1.4));
  else if(SPECIES_ART[t.sp]?.ear==='round'){ circle(-7,-19.5,2.6); inked(skin,1.3); circle(7,-19.5,2.6); inked(skin,1.3); }
  circle(0,-20,7.2); inked(skin,1.8);
  ctx.fillStyle='rgba(0,0,0,0.13)'; ctx.beginPath(); ctx.arc(0,-20,6.2,-0.9,1.9); ctx.fill();
  if(L.style!=='bald' && F?.cover!=='all'){ ctx.beginPath(); ctx.arc(0,-21,7.6,Math.PI*1.02,Math.PI*1.98); ctx.quadraticCurveTo(3,-23.5,-1,-22.2); ctx.quadraticCurveTo(-5,-24,-7.6,-20.5); ctx.closePath(); inked(hair,1.6); }
  if(L.style==='braids'){ for(const s of [-1,1]){ ell(s*7,-14.5,1.8,3.2); inked(hair,1.2); } }
  ctx.fillStyle=MAP_INK; ell(1.2,-19.5,1.1,1.5); ctx.fill(); ell(4.6,-19.5,1.1,1.5); ctx.fill();
  if(SF.tusk) for(const s of [0,1]) pd(`M${1+s*3.4},-15.4 L${1.7+s*3.4},-18.2 L${2.5+s*3.4},-15.4Z`,'#fff3d6',.8);
  if(SF.beard){ ctx.beginPath(); ctx.moveTo(-5.5,-18); ctx.quadraticCurveTo(-4,-9,2.5,-9.5); ctx.quadraticCurveTo(7.5,-11,6.8,-17.5); ctx.quadraticCurveTo(2,-15,-5.5,-18); ctx.closePath(); inked(hair,1.4); }
  else { ctx.strokeStyle=MAP_INK; ctx.lineWidth=1; ctx.beginPath(); ctx.arc(3,-16.5,1.8,0.3,Math.PI-0.3); ctx.stroke(); }
  if(F){ const [hx,hy,ha=0]=own?.hat||[1,1]; ctx.save(); ctx.translate(0,-20); ctx.rotate(ha*Math.PI/180); ctx.scale(hx,hy); ctx.translate(0,20); F.hat(rank,metal,L.cloak); ctx.restore(); W?.head?.(rank,metal); }
  figSp='';
  ctx.restore();
  if(!o.bare){ const k=view.k||1; ctx.save(); ctx.translate(x,Math.min(y+11+7*k,y+(view.bot-t.y)/1.3-8*k)); ctx.scale(k,k); drawLevel(t); ctx.restore(); }   // keeps its size in px on small maps, and stays above the bottom edge
  if(!o.bare && settings.icons && t.cls.length){   // damage-type badges, so damage type never depends on colour alone
    const ds=[...new Set(t.cls.map(c=>CLASSES[c].dtype))]; ctx.font='8px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ds.forEach((d,i)=>{ const bx=x+17, by=y-2-i*11; circle(bx,by,5.6); inked('#f0dcae',1.1); drawIc(DTYPES[d].icon,bx,by,8.5); });
    ctx.textBaseline='alphabetic'; }
  if(!o.bare && hasBadge(t,'pennant')){   // renown badge: a pennant on a pole behind the shoulder
    const px=x-13*f; ctx.strokeStyle=MAP_INK; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(px,y+4); ctx.lineTo(px,y-30); ctx.stroke();
    const wv=Math.sin(S.time*5)*1.5; ctx.beginPath(); ctx.moveTo(px,y-30); ctx.lineTo(px-11*f,y-26+wv); ctx.lineTo(px,y-22); ctx.closePath();
    inked(hasBadge(t,'crown')?'#ffd84a':(t.cls[0]?CLASSES[t.cls[0]].color:'#c0392b'),1.4); }
  if(marks && hasBadge(t,'crown')){ const cy=y-(F?.top||34)*size-4;   // Legend: a small gold crown above the head
    ctx.beginPath(); ctx.moveTo(x-6,cy+4); ctx.lineTo(x-6,cy-2); ctx.lineTo(x-3,cy+1); ctx.lineTo(x,cy-4); ctx.lineTo(x+3,cy+1); ctx.lineTo(x+6,cy-2); ctx.lineTo(x+6,cy+4); ctx.closePath(); inked('#ffd84a',1.4); }
  ctx.restore();
}
function drawLevel(t){   // the level on a small plaque around (0,0), after one star per Ascension rank, in the rank colour
  const rk=t.rank|0, col=rk?rankOf(t).color:'#ffd84a', n=String(t.level);
  ctx.font='900 12.5px Arial,Helvetica,sans-serif'; const tw=ctx.measureText(n).width, w=Math.max(16,tw+8+rk*5.6), x0=-w/2;
  ctx.beginPath(); ctx.roundRect(x0,-7,w,14,4.5); ctx.fillStyle='#2a1608'; ctx.fill(); ctx.strokeStyle=MAP_INK; ctx.lineWidth=3; ctx.stroke(); ctx.strokeStyle=col; ctx.lineWidth=1.3; ctx.stroke();
  for(let i=0;i<rk;i++) star5(x0+5.8+i*5.6,0.2,3.1,col);
  ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle='#fff'; ctx.fillText(n,rk?x0+w-4-tw/2:0,0.9); ctx.textBaseline='alphabetic';
}
function star5(x,y,r,fill){ ctx.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, rr=i%2?r*0.45:r; ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr); } ctx.closePath(); inked(fill,1.1); }
function drawWeapon(w, kick, skin, F, rank, grip){   // F = the class look whose weapon this is (FIG); w = a plain item by name
  ctx.save(); ctx.translate(8,-10); ctx.rotate(0.22+kick*0.7);   // tips forward on attack
  const stick=(len,col)=>{ ctx.beginPath(); ctx.roundRect(-1.2,-len,2.4,len+4,1); inked(col,1.2); };
  if(F&&grip) ctx.scale(...grip);
  if(F) FIG_ARM[F.arm](rank, RANK_METAL[rank], F.blade||(F.arm==='orb'?kick:undefined));
  else if(w==='bow'){ ctx.strokeStyle=MAP_INK; ctx.lineWidth=2.6; ctx.beginPath(); ctx.arc(-3,-8,9,-1.1,1.1); ctx.stroke(); ctx.strokeStyle='#a0703a'; ctx.lineWidth=1.4; ctx.stroke();
    ctx.strokeStyle='#f1e6cf'; ctx.lineWidth=0.7; ctx.beginPath(); ctx.moveTo(-3+9*Math.cos(-1.1),-8+9*Math.sin(-1.1)); ctx.lineTo(-3+9*Math.cos(1.1),-8+9*Math.sin(1.1)); ctx.stroke(); }
  else if(w==='axe'){ stick(14,'#7a5230'); ctx.beginPath(); ctx.moveTo(0,-14); ctx.quadraticCurveTo(7,-16,6,-9); ctx.quadraticCurveTo(3,-11,0,-10); ctx.closePath(); inked('#cfd6de',1.2); }
  else if(w==='mug'){ ctx.rotate(-0.22-kick*1.05); ctx.beginPath(); ctx.arc(3.2,-5,2.6,-1.4,1.4); ctx.strokeStyle=MAP_INK; ctx.lineWidth=2.4; ctx.stroke(); ctx.strokeStyle='#c9a36a'; ctx.lineWidth=1.1; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-3.2,-9,6.4,8.5,1.2); inked('#b98a4e',1.2); ctx.fillStyle='#7a5230'; ctx.fillRect(-3.2,-3.4,6.4,1.2);
    ell(0,-9.2,3.9,1.9); inked('#fff6dc',1); circle(-1.6,-10.4,1.3); inked('#fff6dc',0.8); }   // tavern ale
  else if(w==='sling'){ ctx.strokeStyle=MAP_INK; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,-8); ctx.stroke(); circle(0,-9,2); inked('#8a6a46',1); }
  else { stick(18,'#7a5230'); ctx.beginPath(); ctx.moveTo(-2,-14); ctx.lineTo(0,-20); ctx.lineTo(2,-14); ctx.closePath(); inked('#cfd6de',1.1); }   // spear
  ctx.restore();
  circle(8,-10,2.2); inked(skin,1.1);
}
// ---- enemies: chibi walkers, facing their direction of travel ----
function drawEnemy(e){
  const r=e.r, boss=e.role==='boss';   // the figure itself is in foes.js
  if(e.lx!==undefined && Math.abs(e.x-e.lx)>0.05) e.face=e.x<e.lx?-1:1; e.lx=e.x;
  const bob=Math.abs(Math.sin(e.d*0.22))*r*0.18, step=Math.sin(e.d*0.22);
  ctx.fillStyle='rgba(0,0,0,0.3)'; ell(e.x,e.y+r*0.55,r*0.9,r*0.32); ctx.fill();
  if(e.slowT>0){ ell(e.x,e.y+r*0.5,r*1.05,r*0.4); ctx.fillStyle='rgba(140,220,255,0.55)'; ctx.fill(); }
  if(e.rootT>0){ ctx.strokeStyle='#3f8f32'; ctx.lineWidth=2.2; for(const o of [-0.7,0,0.7]){ ctx.beginPath(); ctx.moveTo(e.x+o*r,e.y+r*0.6);
    ctx.quadraticCurveTo(e.x+o*r+4,e.y,e.x+o*r-2,e.y-r*0.4); ctx.stroke(); } }
  ctx.save(); ctx.translate(e.x,e.y+r*0.45-bob); ctx.scale(1.2*(e.face||1),1.2);
  ctx.scale(r/10,r/10); drawFoe(boss?bossLook():G.faction, e.role, e.color, step, boss);
  ctx.restore();
  if(e.slowT>0){ ctx.fillStyle='#e8fbff'; for(const o of [-0.6,0.7]){ const cx=e.x+o*r, cy=e.y-r*0.6; ctx.beginPath(); ctx.moveTo(cx,cy-3); ctx.lineTo(cx+1.6,cy); ctx.lineTo(cx,cy+3); ctx.lineTo(cx-1.6,cy); ctx.closePath(); ctx.fill(); } }
  if(e.hp<e.maxHp){ const w=Math.max(16,r*2), y=e.y+r*(0.45-foeTall(e.role))-7, fr=Math.max(0,e.hp/e.maxHp);
    ctx.fillStyle=MAP_INK; ctx.fillRect(e.x-w/2-1,y-1,w+2,5); ctx.fillStyle='#5a1010'; ctx.fillRect(e.x-w/2,y,w,3);
    ctx.fillStyle=fr>0.5?'#7ddc3a':fr>0.25?'#f0c030':'#e8503a'; ctx.fillRect(e.x-w/2,y,w*fr,3); }
}

// A foe as a small picture (data URL) for the DOM: the wave strip and the scout report. Bigger foes look bigger.
const UNIT_PX = { swarm:25, scout:31, grunt:32, tank:37, boss:37 }, unitImgs = {};   // height in a 40 px box
function unitImg(role){
  const look=role==='boss'?bossLook():G.faction, key=look+role; if(unitImgs[key]) return unitImgs[key];
  const N=160, sheet=document.createElement('canvas'), c=document.createElement('canvas'), keep=ctx; sheet.width=sheet.height=N*2; c.width=c.height=N;
  ctx=sheet.getContext('2d',{willReadFrequently:true}); ctx.translate(N,N*1.75); ctx.scale(4.8,4.8);
  try{ drawFoe(look,role,unitDef(role).color,0,role==='boss'); } finally { ctx=keep; }
  const px=sheet.getContext('2d').getImageData(0,0,N*2,N*2).data; let l=N*2, r=0, t=N*2, b=0;   // trim to the figure, then fit the box; low, wide foes sit higher, clear of the count
  for(let y=0;y<N*2;y+=2) for(let x=0;x<N*2;x+=2) if(px[(y*N*2+x)*4+3]>90){ l=Math.min(l,x); r=Math.max(r,x+2); t=Math.min(t,y); b=Math.max(b,y+2); }
  const k=Math.min((UNIT_PX[role]||32)*4/(b-t),(N-4)/(r-l)), w=(r-l)*k, h=(b-t)*k; c.getContext('2d').drawImage(sheet,l,t,r-l,b-t,(N-w)/2,N-4-h-Math.max(0,120-h)*0.45,w,h);
  return unitImgs[key]=c.toDataURL();
}
function drawWings(e){   // flapping wings behind a flyer
  const r=e.r, f=Math.sin(S.time*14+e.d)*0.35;
  for(const s of [-1,1]){ ctx.save(); ctx.translate(e.x+s*r*0.5,e.y-r*0.3); ctx.rotate(s*(0.5+f));
    ell(s*r*0.7,-r*0.3,r*0.8,r*0.38); inked('#f4f0e6',1.2); ctx.restore(); }
}
// A wounded hero's HP bar, under its level. A fallen hero lies on its side while a ring counts down to standing up.
function drawHeroHp(t){
  if(!(t.hurt>0)) return; const fr=Math.max(0,1-t.hurt/heroHp(t)), big=!!S.stand, w=big?64:34, h=big?8:4, x=t.x-w/2, y=t.y+16.5+18.2*view.k+(big?2:0);   // on the bridge it is the story, so it is large
  ctx.fillStyle=MAP_INK; ctx.fillRect(x-1.5,y-1.5,w+3,h+3); ctx.fillStyle='#5a1010'; ctx.fillRect(x,y,w,h);
  ctx.fillStyle=S.time-(t.hurtAt??-9)<0.12?'#ffffff':fr>0.5?'#5fc3f0':fr>0.25?'#f0c030':'#e8503a'; ctx.fillRect(x,y,w*fr,h);
}
function drawFallen(t){
  ctx.save(); ctx.globalAlpha=0.6; ctx.translate(t.x+14*(t.face||1),t.y+6); ctx.rotate(-Math.PI/2*(t.face||1)); ctx.translate(-t.x,-t.y);
  drawHero(t,false,{bare:true,kick:0}); ctx.restore();
}
function drawDownRing(t){
  if(S.stand?.end) return; const k=1-t.downT/HERO_HP.down, y=t.y-22;
  circle(t.x,y,11); inked('rgba(12,10,7,0.85)',1.5); ctx.strokeStyle='#bff0a0'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(t.x,y,9,-Math.PI/2,-Math.PI/2+Math.PI*2*k); ctx.stroke();
  drawIc('stun',t.x,y,12);
}
function drawTraitMarks(e){
  if(e.warn){ const k=0.5+0.5*Math.sin(S.time*18), x=e.x+e.r*1.4+8, y=e.y-e.r*0.9;
    ctx.beginPath(); ctx.moveTo(x,y-14); ctx.lineTo(x+11,y+6); ctx.lineTo(x-11,y+6); ctx.closePath(); inked(k>0.5?'#ffd23a':'#ff7a2a',2);
    ctx.font='900 13px "Arial Black",Impact,sans-serif'; ctx.textAlign='center'; ctx.fillStyle=MAP_INK; ctx.fillText('!',x,y+4); }
  if(e.dashT>0){ ctx.strokeStyle='rgba(255,255,255,.7)'; ctx.lineWidth=2; for(const o of [-6,0,6]){ ctx.beginPath(); ctx.moveTo(e.x-(e.face||1)*(e.r+4),e.y+o); ctx.lineTo(e.x-(e.face||1)*(e.r+16),e.y+o); ctx.stroke(); } }
  if(e.shield>0){ const a=0.25+0.5*e.shield/e.maxShield; circle(e.x,e.y+e.r*(0.45-foeTall(e.role)*0.48),e.r*Math.max(1.5,foeTall(e.role)*0.56));
    ctx.fillStyle=`rgba(120,190,255,${a*0.35})`; ctx.fill(); ctx.strokeStyle=`rgba(150,210,255,${a})`; ctx.lineWidth=2; ctx.stroke(); }
  if(e.name){ ctx.font='bold 11px Georgia,serif'; ctx.textAlign='center'; fillRich(`{flag} ${e.name}`,keepX(e.x,richW(`{flag} ${e.name}`)),e.y+e.r*(0.45-foeTall(e.role))-12,'#ffd27a',3); }
  const icons=(e.traits||[]).filter(k=>k==='healer'||k==='split'||k==='raider');
  if(icons.length){ ctx.font='bold 10px sans-serif'; ctx.textAlign='center';
    icons.forEach((k,i)=>{ drawIc(TRAITS[k].icon, e.x+e.r+5, e.y-e.r*1.2+i*11-3, 10); }); }
}

// ---- effects ----
function comicWord(x,y,word,col){   // throttled so the screen never floods
  if(S.time-(S.lastComic??-9)<0.35) return; S.lastComic=S.time;
  S.fx.push({k:'comic',x:x+(Math.random()-0.5)*10,y:y-10,s:word,c:col,rot:(Math.random()-0.5)*0.4,t:0.75,m:0.75});
}
// Centre x for a label of width w, moved in from the edge so none of it is cut off.
const keepX = (x,w) => Math.max(view.left+w/2+6,Math.min(view.right-w/2-6,x));
function drawFx(){
  for(const f of S.fx){
    const a=Math.max(0,f.t/f.m), p=1-a;
    if(f.k==='shot'){
      const dx=f.x2-f.x1, dy=f.y2-f.y1, ang=Math.atan2(dy,dx), px=f.x1+dx*Math.min(1,p*1.25), py=f.y1+dy*Math.min(1,p*1.25);
      if(f.d==='lightning'){ ctx.globalAlpha=a; const n=6; ctx.beginPath(); ctx.moveTo(f.x1,f.y1);
        for(let i=1;i<n;i++){ const q=i/n; ctx.lineTo(f.x1+dx*q+(Math.random()-0.5)*10,f.y1+dy*q+(Math.random()-0.5)*10); } ctx.lineTo(f.x2,f.y2);
        ctx.strokeStyle=f.c; ctx.lineWidth=f.w+3; ctx.stroke(); ctx.strokeStyle='#fff'; ctx.lineWidth=f.w*0.6; ctx.stroke(); ctx.globalAlpha=1; }
      else if(f.d==='radiant'){ ctx.globalAlpha=a; ctx.strokeStyle=f.c; ctx.lineWidth=f.w+3; ctx.beginPath(); ctx.moveTo(f.x1,f.y1); ctx.lineTo(f.x2,f.y2); ctx.stroke();
        ctx.strokeStyle='#fffbe0'; ctx.lineWidth=f.w*0.6; ctx.stroke(); ctx.globalAlpha=1; }
      else if(p<0.8){ ctx.save(); ctx.translate(px,py); ctx.rotate(ang);
        if(f.d==='fire'){ for(let i=3;i>0;i--){ ctx.globalAlpha=0.3; ctx.fillStyle='#ff9f40'; circle(-i*5,0,4-i*0.8); ctx.fill(); } ctx.globalAlpha=1; circle(0,0,4.5); inked('#ff8a2a',1.4); ctx.fillStyle='#ffe06a'; circle(0.8,-0.8,2); ctx.fill(); }
        else if(f.d==='cold'){ ctx.beginPath(); ctx.moveTo(6,0); ctx.lineTo(0,-2.6); ctx.lineTo(-7,0); ctx.lineTo(0,2.6); ctx.closePath(); inked('#bff0ff',1.2); }
        else { ctx.strokeStyle=MAP_INK; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(-9,0); ctx.lineTo(5,0); ctx.stroke(); ctx.strokeStyle='#e9d8b0'; ctx.lineWidth=1.2; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(7,0); ctx.lineTo(3,-2.4); ctx.lineTo(3,2.4); ctx.closePath(); inked('#cfd6de',1); ctx.fillStyle=f.c; ctx.fillRect(-10,-2,3,4); }
        ctx.restore(); }
    } else if(f.k==='ring'){   // splash: outlined explosion puffs
      const R=f.r*(0.55+p*0.5);
      ctx.globalAlpha=Math.min(1,a*1.6);
      for(let i=0;i<7;i++){ const an=i/7*Math.PI*2+f.x, rr=R*(0.55+0.15*(i%2)); circle(f.x+Math.cos(an)*rr*0.6,f.y+Math.sin(an)*rr*0.45,R*0.38); inked(i%2?f.c:shade(f.c,0.35),1.6); }
      ctx.fillStyle='#fff6c0'; circle(f.x,f.y,R*0.3*a); ctx.fill(); ctx.globalAlpha=1;
    } else if(f.k==='p'){ ctx.globalAlpha=a; circle(f.x,f.y,1+3*a); inked(f.c,1); ctx.globalAlpha=1; }
    else if(f.k==='line'){ ctx.globalAlpha=a; ctx.strokeStyle=f.c; ctx.lineWidth=f.w; ctx.beginPath(); ctx.moveTo(f.x1,f.y1); ctx.lineTo(f.x2,f.y2); ctx.stroke(); ctx.globalAlpha=1; }
  }
  for(const f of S.fx) if(f.k==='pillar'){   // light over a freshly merged hero, one band per class
    const a=Math.max(0,f.t/f.m), n=f.cs.length, w=(reducedMotion()?16:8+30*a*a)*2/n;
    ctx.save(); ctx.globalCompositeOperation='lighter';
    f.cs.forEach((c,i)=>{ const g=ctx.createLinearGradient(0,f.y-190,0,f.y+10); g.addColorStop(0,c+'00'); g.addColorStop(1,c);
      ctx.globalAlpha=Math.min(1,a*1.4)*0.75; ctx.fillStyle=g; ctx.fillRect(f.x+(i-n/2)*w,f.y-190,w,200); });
    ctx.restore(); }
  for(const f of S.fx) if(f.k==='d20') drawD20(f);
  for(const f of S.fx) if(f.k==='power'){ const a=Math.max(0,f.t/f.m);
    ctx.globalAlpha=a; circle(f.x,f.y,f.r*(1.05-0.1*a)); ctx.fillStyle=f.c+'40'; ctx.fill(); ctx.strokeStyle=f.c; ctx.lineWidth=3; ctx.stroke();
    if(f.kind==='flameStrike'){ ctx.beginPath(); ctx.moveTo(f.x-f.r*0.35,f.y); ctx.quadraticCurveTo(f.x,f.y-f.r*2.2*a,f.x+f.r*0.35,f.y); ctx.closePath(); inked('#ffb03a',2); }
    ctx.globalAlpha=1; }
  ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round';
  for(const f of S.fx){
    if(f.k!=='comic' && f.k!=='txt') continue;
    const a=Math.max(0,f.t/f.m), pop=f.k==='comic'&&!reducedMotion()?1+0.5*Math.max(0,(a-0.8)/0.2):1;
    ctx.save(); ctx.globalAlpha=Math.min(1,a*2);
    ctx.font=f.k==='comic'?'900 15px "Arial Black",Impact,sans-serif':'900 12px "Arial Black",Impact,sans-serif';
    const k=f.k==='comic'?1:view.k; ctx.translate(f.k==='comic'?f.x:keepX(f.x,richW(f.s)*k),f.y); ctx.rotate(f.rot||0); ctx.scale(pop*k,pop*k);
    if(f.k==='comic'){ const w=ctx.measureText(plain(f.s)).width/2+8; ctx.beginPath();
      for(let i=0;i<16;i++){ const an=i/16*Math.PI*2, rr=i%2?0.72:1; ctx.lineTo(Math.cos(an)*w*rr,Math.sin(an)*13*rr); } ctx.closePath(); inked(f.c,1.6); }
    fillRich(f.s,0,1,f.k==='comic'?'#fff':f.c,4);
    ctx.restore();
  }
  ctx.textBaseline='alphabetic';
}
function drawPowers(){
  if(S.aim && S.aimAt){ const p=powersNow()[S.aim], [x,y]=S.aimAt;
    ctx.setLineDash([6,5]); circle(x,y,p.r); ctx.fillStyle=p.color+'33'; ctx.fill(); ctx.strokeStyle=p.color; ctx.lineWidth=2.5; ctx.stroke(); ctx.setLineDash([]); }
  ctx.textAlign='center'; ctx.textBaseline='middle';
  if(S.noPowers) return ctx.textBaseline='alphabetic';
  Object.entries(powersNow()).forEach(([k,p],i)=>{ const [px,py]=powerSlot(i), x=0, y=0, cd=S.cd[k], ready=cd<=0, aiming=S.aim===k; ctx.save(); ctx.translate(px,py); ctx.scale(view.k,view.k);
    if(aiming){ circle(x,y,POWER_BTN_R+5); ctx.fillStyle='rgba(255,210,122,.35)'; ctx.fill(); }
    circle(x,y,POWER_BTN_R); inked(ready?'#4f3a22':'#2a2016',aiming?3:2.2);
    circle(x,y,POWER_BTN_R-4); ctx.strokeStyle=ready?p.color:'#5a4a38'; ctx.lineWidth=2.5; ctx.stroke();
    ctx.globalAlpha=ready?1:0.45; drawIc(p.icon,x,y,24); ctx.globalAlpha=1;
    if(!ready){ ctx.beginPath(); ctx.moveTo(x,y); ctx.arc(x,y,POWER_BTN_R-4,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,cd/powerCd(k))); ctx.closePath();
      ctx.fillStyle='rgba(0,0,0,.45)'; ctx.fill();
      ctx.font='900 12px "Arial Black",Impact,sans-serif'; ctx.strokeStyle=MAP_INK; ctx.lineWidth=3.5; ctx.strokeText(Math.ceil(cd),x,y+1); ctx.fillStyle='#fff3d6'; ctx.fillText(Math.ceil(cd),x,y+1); }
    ctx.restore(); });
  ctx.textBaseline='alphabetic';
}
const RESULT_Y = H*0.36, resultBottom = Rs => RESULT_Y+(-58+(Rs?.seal?172:150))*view.k;   // the cleared card, in world units
const RESULT_TEXT = 276;   // widest a line on the 300-wide card may be
const NEXT_DELAY = 1.2;   // real seconds (the card's clock runs at game speed) the big button waits after a clear, so a tap meant for the map can't march you on
function drawResult(Rs){   // star rating card after a region clear
  const y=RESULT_Y, a=Math.min(1,Rs.t*3);
  ctx.globalAlpha=a; dim(0.3); ctx.save(); ctx.translate(W/2,y); ctx.scale(view.k,view.k); ctx.translate(-W/2,-y);
  ctx.beginPath(); ctx.roundRect(W/2-150,y-68,300,Rs.seal?182:160,14); inked('#f0dcae',3);
  ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round';
  const side=Rs.heroic?'Heroic victory!':Rs.daily?'Daily quest cleared!':Rs.expedition?(Rs.last?'Expedition complete!':`Leg ${G.side.leg+1} cleared!`):'', title=side||S.region.name;
  if(!side){ ctx.font='bold 12px Georgia'; ctx.fillStyle='#8a3a12'; ctx.fillText('Region cleared!',W/2,y-52); }   // on its own line, so long region names fit
  fitFont(title,['900 {n}px Georgia',22],RESULT_TEXT); ctx.fillStyle='#5a2e12'; ctx.fillText(title,W/2,y-32);
  if(Rs.expedition){ drawIc('compass',W/2,y+12,44); ctx.font='bold 13px Georgia'; ctx.fillStyle='#6b4a2e';
    ctx.fillText(`${G.side.waves} waves · ${Object.values(G.side.boons).reduce((a,b)=>a+b,0)} boons · ${Math.max(0,S.lives)} lives`,W/2,y+52);
    fillRich(Rs.last?`Best ever: ${P.expedition.best} waves`:`Next: ${REGIONS[G.side.order[G.side.leg+1]].name} (+${EXPEDITION.legGold}{coin})`,W/2,y+74,'#6b4a2e'); }
  else if(Rs.heroic){ drawIc('medal',W/2,y+14,44); ctx.font='bold 13px Georgia'; ctx.fillStyle='#6b4a2e'; ctx.fillText('Laurel earned for this region',W/2,y+58); }
  else {
    for(let i=0;i<3;i++){ const on=i<Rs.shown, pop=on?Math.max(0,1-(Rs.t-0.35*(i+1)-0.3)*4):0;
      const sx=W/2+(i-1)*58, sy=y+12-(i===1?8:0), r=22*(1+pop*0.5);
      star5(sx,sy,r,on?'#ffd27a':'rgba(90,60,30,.25)'); }
    ctx.font='bold 13px Georgia'; ctx.fillStyle='#6b4a2e';
    fillRich(`${Math.max(0,S.lives)} lives left · best ${starText(Rs.best||0)}`,W/2,y+52,'#6b4a2e');
    if(Rs.daily){ const t=`{scroll} Streak: ${Rs.streak} day${Rs.streak===1?'':'s'} · come back tomorrow`; fitFont(t,['bold {n}px Georgia',12],RESULT_TEXT); fillRich(t,W/2,y+74,'#8a3a12'); ctx.fillStyle='#6b4a2e'; }
    if(Rs.seal){ const t=`${phaseName()} sealed! +${PHASE_SEAL} stars to spend at Camp`; fitFont(t,['bold {n}px Georgia',12],RESULT_TEXT); ctx.fillStyle='#8a3a12'; ctx.fillText(t,W/2,y+96); ctx.fillStyle='#6b4a2e'; }
    if(canHeroic()){ const t=`{swords} Heroic: ${HEROIC.lives} lives, enemies +${Math.round((HEROIC.hpMult-1)*100)}% HP, for a laurel`; fitFont(t,['italic {n}px Georgia',12],RESULT_TEXT); fillRich(t,W/2,y+74,'#6b4a2e'); }
  }
  ctx.restore(); ctx.textBaseline='alphabetic'; ctx.globalAlpha=1;
}
function drawD20(f){   // a natural 20 tumbles up and lands on a crit
  const a=Math.max(0,f.t/f.m), land=reducedMotion()?0:Math.max(0,(a-0.55)/0.45);   // 1 -> 0 while it tumbles, then rests
  ctx.save(); ctx.globalAlpha=Math.min(1,a*3); ctx.translate(f.x,f.y-(1-a)*14); ctx.rotate(land*land*5); ctx.scale(1+land*0.4,1+land*0.4);
  const r=11; ctx.beginPath(); for(let i=0;i<6;i++){ const an=Math.PI/6+i*Math.PI/3; ctx.lineTo(Math.cos(an)*r,Math.sin(an)*r); } ctx.closePath(); inked('#ffd27a',1.6);
  ctx.beginPath(); ctx.moveTo(0,-r*0.95); ctx.lineTo(-r*0.78,r*0.45); ctx.lineTo(r*0.78,r*0.45); ctx.closePath(); ctx.strokeStyle='rgba(42,26,16,.45)'; ctx.lineWidth=1; ctx.stroke();
  ctx.font='900 8.5px "Arial Black",Impact,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle=MAP_INK; ctx.fillText('20',0,2);
  ctx.restore();
}
function drawBanner(R){   // parchment ribbon for the region title
  const a=Math.min(1,S.banner), y=H/2-10, cx=W/2, maxW=(view.right-view.left)/view.k-24;
  ctx.globalAlpha=a; dim(0.35); ctx.save(); ctx.translate(cx,y); ctx.scale(view.k,view.k); ctx.translate(-cx,-y);
  for(const s of [-1,1]){ ctx.beginPath(); ctx.moveTo(cx+s*150,y-18); ctx.lineTo(cx+s*200,y-14); ctx.lineTo(cx+s*186,y+6); ctx.lineTo(cx+s*200,y+26); ctx.lineTo(cx+s*150,y+22); ctx.closePath(); inked('#b8925a',2.5); }
  ctx.beginPath(); ctx.moveTo(cx-165,y-26); ctx.quadraticCurveTo(cx,y-36,cx+165,y-26); ctx.lineTo(cx+165,y+18); ctx.quadraticCurveTo(cx,y+8,cx-165,y+18); ctx.closePath(); inked('#f0dcae',2.5);
  ctx.textAlign='center'; ctx.lineJoin='round'; fitFont(R.name,['900 {n}px Georgia',24],300);
  ctx.strokeStyle='#fff3d0'; ctx.lineWidth=4; ctx.strokeText(R.name,cx,y+2); ctx.fillStyle='#5a2e12'; ctx.fillText(R.name,cx,y+2);
  ctx.font='bold 14px Georgia';
  let ly=y+52; const line=(t,col)=>{ for(const l of richLines(t,maxW)){ fillRich(l,cx,ly,col,4); ly+=20; } ly+=2; };
  if(R.place) line(R.place,'#ffd27a');
  line(R.desc,'#fff3d0');
  if(R.hazard) line('{warn} '+R.hazard,'#ffb08a');
  line(`${G.side?(questOn()?'{scroll} Notice board':G.side.mode==='daily'?'{scroll} Daily quest':'{compass} Expedition'):yearBook()?`{${yearBook().icon}} ${phaseName()}, chapter ${S.regionIdx+1}`:'Phase '+G.phase} · vs. ${faction().name}`,'#ffd27a');
  const best=!G.side&&P.stars[regionKey()], lau=!G.side&&P.laurels[regionKey()];
  if(S.heroic||best) line(S.heroic?'{swords} Heroic challenge':`Best ${starText(best)}${lau?' {medal}':''}`,'#ffd27a');
  ctx.restore(); ctx.globalAlpha=1;
}

// ---- moving heroes ----
// Ground a hero can't stand on, as a red wash: painted small once per hero and layout, then stretched over the map.
const BLOCKED_WASH='rgba(190,30,20,.42)';
let blockedC=null, blockedKey='';
function blockedLayer(self){
  const others=S.towers.filter(t=>t!==self && !(self && mergeAdds(self,t))), key=[S.region.name,S.map,self?.uid,self?.cls,...S.towers.map(t=>`${t.x|0},${t.y|0}`),'r',...S.runes.map(f=>`${f.x|0},${f.y|0}`)].join('|');
  if(key===blockedKey && blockedC) return blockedC; blockedKey=key;
  const q=5, c=blockedC||=document.createElement('canvas'); c.width=W/q; c.height=H/q; const g=c.getContext('2d'); g.fillStyle=BLOCKED_WASH;
  for(let y=q/2;y<H;y+=q) for(let x=q/2;x<W;x+=q)
    if(onPath(x,y,30) || blockAt(x,y,10) || thicketAt(x,y,6) || others.some(t=>dist(x,y,t.x,t.y)<32) || S.runes.some(f=>dist(x,y,f.x,f.y)<28)) g.fillRect((x/q)|0,(y/q)|0,1,1);
  return c;
}
function drawTag(x,y,text,hot){   // a small name plate on the map, kept on screen
  ctx.textAlign='center'; ctx.font='bold 12px Georgia'; const w=richW(text)+14, lx=keepX(x,w*view.k);
  ctx.save(); ctx.translate(lx,y); ctx.scale(view.k,view.k);
  ctx.beginPath(); ctx.roundRect(-w/2,-9,w,18,6); inked(hot?'#ffd27a':'rgba(12,10,7,.88)',1.5); fillRich(text,0,4,hot?'#2a1608':'#ffd27a'); ctx.restore();
}
// Where hero t would stand: its range from there, green if it may.
function drawStand(t,[x,y],ok){
  const st=towerStats({...t,x,y,skip:[t]}), col=ok?'150,240,150':'240,100,80';
  ctx.setLineDash([8,6]); ctx.lineWidth=2; circle(x,y,st.range); ctx.fillStyle=`rgba(${col},.10)`; ctx.fill(); ctx.strokeStyle=`rgba(${col},.85)`; ctx.stroke();
  if(st.auraR){ ctx.strokeStyle='rgba(255,224,102,.8)'; ctx.setLineDash([3,6]); circle(x,y,st.auraR); ctx.stroke(); }
  if(st.rally){ ctx.strokeStyle='rgba(240,190,110,.85)'; ctx.setLineDash([7,5]); circle(x,y,st.rallyR); ctx.stroke(); ctx.setLineDash([]); }
  ctx.setLineDash([]); ctx.lineWidth=3; ctx.strokeStyle=`rgb(${col})`; ell(x,y+8,21,9); ctx.stroke();
}
function drawStandTag(t,[x,y]){   // what the place gives: terrain and the change in damage
  const st=towerStats({...t,x,y,skip:[t]}), d=Math.round(dps(st)-dps(towerStats(t))), parts=[...st.terrain.map(k=>`${TERRAIN_KINDS[k].name} ${TERRAIN_KINDS[k].blurb}`), ...(d?[`${d>0?'+':''}${d} DPS`]:[])];
  if(parts.length) drawTag(x,y+34,parts.join(' · '),false);
}
// Keg throwers: the keg on a thrower's back and in the air, and the ground it will hit.
function drawKeg(x,y,a,s=1){
  ctx.save(); ctx.translate(x,y); ctx.rotate(a); ctx.scale(s,s); ctx.beginPath(); ctx.roundRect(-8,-10,16,20,5); inked('#a5622e',2); ctx.fillStyle='#e0a25a'; ctx.fillRect(-4,-8,3,16); ctx.fillStyle='#4a4650'; ctx.fillRect(-8,-6,16,3); ctx.fillRect(-8,4,16,3);
  ctx.strokeStyle=MAP_INK; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(0,-10); ctx.quadraticCurveTo(2,-16,6,-16); ctx.stroke();
  const f=3+(reducedMotion()?0:Math.sin(S.time*30)); ctx.fillStyle='#ffd24a'; circle(6,-16,f+1); ctx.fill(); ctx.fillStyle='#ff6a2a'; circle(6,-16,f*0.55); ctx.fill(); ctx.restore();
}
function kegMark(x,y,p,c='#e8502a'){ circle(x,y,TRAITS.keg.r); ctx.fillStyle=`rgba(230,80,40,${0.12+0.16*p})`; ctx.fill(); ctx.strokeStyle=c; ctx.lineWidth=3; ctx.setLineDash([10,7]); ctx.stroke(); ctx.setLineDash([]); }
const drawKegMarks = () => { for(const k of S.kegs) kegMark(k.x,k.y,reducedMotion()?0.5:0.5+0.5*Math.sin(S.time*14)); };
function drawKegs(){ for(const k of S.kegs){ const q=1-k.t/TRAITS.keg.fall; drawKeg(k.x0+(k.x-k.x0)*q,k.y0+(k.y-10-k.y0)*q-Math.sin(q*Math.PI)*90,q*9,1.25); } }
function drawDragUnder(D){   // the way from the old place, the range at the new one, and rings on every possible partner
  const {t,spot,over}=D;
  if(D.kind==='merge' && !over){ ctx.strokeStyle='#ffd27a'; ctx.lineWidth=2; ctx.setLineDash([5,5]); circle(t.x,t.y,fuseRange()); ctx.stroke(); ctx.setLineDash([]); }
  if(D.kind==='move' && !over){ const p=spot||[D.x,D.y];
    ctx.setLineDash([4,7]); ctx.lineWidth=2.5; ctx.strokeStyle='rgba(255,243,214,.8)'; ctx.beginPath(); ctx.moveTo(t.x,t.y+6); ctx.lineTo(p[0],p[1]+6); ctx.stroke(); ctx.setLineDash([]);
    drawStand(t,p,!!spot);
    if(S.nextQueue?.some(q=>q.traits.includes('keg')) && kegCrowd(...p,t).length){ kegMark(...p,1,'#ffc04a'); drawKeg(p[0]+TRAITS.keg.r*0.7,p[1]-TRAITS.keg.r*0.7,0.2,1.3); } }   // keg throwers are coming, and this is close to somebody
  for(const o of S.towers){ if(!mergeAdds(t,o) || !inReach(t,o)) continue; const ok=mergeFit(t,o), pulse=reducedMotion()?0:2*Math.sin(S.time*8);
    ctx.strokeStyle=ok?'#ffd27a':'#b8ab96'; ctx.lineWidth=o===over?5:3; if(!ok) ctx.setLineDash([4,4]); ell(o.x,o.y+8,27+pulse,13+pulse/2); ctx.stroke(); ctx.setLineDash([]); }
}
function drawDragOver(D){   // partner names, sparks to the one under the hero, and the held hero on top of everything
  const {t,over}=D, held={...t,x:D.x,y:D.y};
  if(over && mergeFit(t,over) && !reducedMotion()) for(let i=0;i<14;i++){ const q=(S.time*0.9+i/14)%1, a=i/14*Math.PI*2+S.time*2, r=46*(1-q);
    circle(over.x+Math.cos(a)*r,over.y-14+Math.sin(a)*r*0.8,1.5+2*q); inked(CLASSES[(i%2?t:over).cls[0]].color,1); }
  ctx.save(); ctx.globalAlpha=0.92; drawHero(held,true); ctx.restore();
  for(const o of S.towers) if(o!==over && mergeAdds(t,o) && inReach(t,o)) drawTag(o.x,o.y-56,mergeFit(t,o)?yearCtx()?chordTag(t,o):`{rings}${className(fusedCls(t,o))}`:`{lock}Lv${mergeLevel(t,o)}`,false);
  if(D.spot) drawStandTag(t,D.spot);
  if(over) drawTag(over.x,Math.min(over.y,D.y)-66,yearCtx()?mergeFit(t,over)?`Learn ${chordTag(t,over)}`:`${chordTag(t,over)} {lock}Lv${mergeLevel(t,over)}`:mergeFit(t,over)?`{rings}Release: ${className(fusedCls(t,over))}`:`{lock}${className(fusedCls(t,over))} needs Lv${mergeLevel(t,over)}`,mergeFit(t,over));
}

// Foes step out of the shade around the map and back into it, so none pops up on the open road.
const EDGE_FADE = 34;
const edgeFade = e => clamp01(Math.min(e.d+4,e.len-e.d+4)/EDGE_FADE);

function draw(){
  ctx.setTransform(1,0,0,1,0,0);
  ctx.clearRect(0,0,cv.width,cv.height);
  ctx.setTransform(view.dpr*view.s,0,0,view.dpr*view.s,view.dpr*view.ox,view.dpr*view.oy);
  ctx.save();
  if(S.shake>0){ const k=S.shakeAmp*Math.min(1,S.shake/0.15); ctx.translate((Math.random()-0.5)*2*k,(Math.random()-0.5)*2*k); }
  const R=S.region;
  const land=terrainLayer(); ctx.drawImage(land,-land.mx,-land.my,W+2*land.mx,H+2*land.my);
  ctx.lineCap='round'; ctx.lineJoin='round';
  drawBrazierFlames();

  // selection / multiclass helpers
  const sel=S.selected, D=S.drag, lifting=D&&D.kind==='move';
  if(lifting || S.placing || (S.moveMode&&sel)) { ctx.drawImage(blockedLayer(D?D.t:S.moveMode?sel:null),0,0,W,H); rimPath(); ctx.fillStyle=BLOCKED_WASH; ctx.fill('evenodd'); }
  if(D) drawDragUnder(D);
  else if(S.moveMode && sel && S.hover){ const p=snapSpot(...S.hover,sel); drawStand(sel,p||S.hover,!!p); }
  if(sel && !D){
    const st=towerStats(sel);
    ctx.strokeStyle='rgba(255,255,255,0.7)'; ctx.fillStyle='rgba(255,255,255,0.08)'; ctx.lineWidth=2; ctx.setLineDash([8,6]);
    circle(sel.x,sel.y,st.range); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
    if(st.auraR){ ctx.strokeStyle='rgba(255,224,102,0.7)'; ctx.setLineDash([3,6]); circle(sel.x,sel.y,st.auraR); ctx.stroke(); ctx.setLineDash([]); }
    if(st.rally){ ctx.strokeStyle='rgba(240,190,110,.85)'; ctx.setLineDash([7,5]); circle(sel.x,sel.y,st.rallyR); ctx.stroke(); ctx.setLineDash([]); }
  }

  if(S.placing && S.hover){   // ghost of the hero about to be posted: its range, green if the spot is legal
    const [hx,hy]=S.hover, ok=canStand(hx,hy), sp=SPECIES[G.build], here=terrainHere(hx,hy);
    const rr=sp.range*(S.region.rangeMult||1)*here.reduce((a,f)=>a*(TERRAIN_KINDS[f.kind].mul?.range||1),1);
    if(ok && here.length){ ctx.font='bold 11px Georgia'; ctx.textAlign='center';
      const t=here.map(f=>`${TERRAIN_KINDS[f.kind].name}: ${TERRAIN_KINDS[f.kind].blurb}`).join(' · '); fillRich(t,keepX(hx,richW(t)),hy-26,'#ffd27a',3); }
    ctx.setLineDash([8,6]); circle(hx,hy,rr); ctx.fillStyle=ok?'rgba(120,220,120,.10)':'rgba(230,80,60,.10)'; ctx.fill();
    ctx.strokeStyle=ok?'rgba(150,240,150,.8)':'rgba(240,100,80,.8)'; ctx.lineWidth=2; ctx.stroke(); ctx.setLineDash([]);
    if(sp.gift.rally){ ctx.strokeStyle='rgba(240,190,110,.85)'; ctx.setLineDash([7,5]); circle(hx,hy,GIFT.rallyR); ctx.stroke(); ctx.setLineDash([]); }
    ctx.globalAlpha=0.6; circle(hx,hy,14); inked(sp.color,2); ctx.globalAlpha=1; }

  // heroes and enemies share one back-to-front pass so overlaps read correctly
  drawBridgeFolk();
  drawStand();
  drawForts(); drawRunes();
  drawZones();
  drawHazards();
  drawKegMarks();
  const actors=[...S.towers.map(t=>({y:t.y+8,t})), ...S.enemies.map(e=>({y:e.y,e}))].sort((a,b)=>a.y-b.y);
  for(const a of actors){ if(a.t && a.t.downT>0){ drawFallen(a.t); continue; }
    if(a.t){ if(lifting && a.t===D.t){ ctx.save(); ctx.globalAlpha=0.35; drawHero(a.t,false); ctx.restore(); continue; }   // its old place, faint
      drawHero(a.t,a.t===sel); drawHeroHp(a.t);
      if(a.t.surgeT>0){ ctx.globalAlpha=0.5+Math.sin(S.time*14)*0.2; ctx.strokeStyle=CLASSES.fighter.color; ctx.lineWidth=3; ell(a.t.x,a.t.y+8,24,11); ctx.stroke(); ctx.globalAlpha=1; }
      if(a.t.cheerT>0) drawIc('flag',a.t.x+16,a.t.y-34+Math.sin(S.time*8)*2,12);
      if(a.t.stunT>0) drawIc('stun',a.t.x,a.t.y-46+Math.sin(S.time*6)*2,16);
      continue; }
    const e=a.e; ctx.globalAlpha=(hasTrait(e,'invisible')?0.35:1)*edgeFade(e);
    if(hasTrait(e,'flying')) drawWings(e);
    drawEnemy(e); if(hasTrait(e,'keg')) drawKeg(e.x-(e.face||1)*4,e.y-e.r*2.7,(e.face||1)*0.25+Math.sin(e.d*0.22)*0.1,1.15); drawTraitMarks(e); ctx.globalAlpha=1;
    if(e.stunT>0) drawIc('stun',e.x,e.y-e.r-9,13); else if(e.markT>0) drawIc('sparkle',e.x,e.y-e.r-9,10); }

  for(const t of S.towers) if(t.downT>0) drawDownRing(t);   // above every figure

  drawNews();
  if(D) drawDragOver(D);
  else if(S.moveMode && sel && S.hover){ const p=snapSpot(...S.hover,sel); if(p) drawStandTag(sel,p); }
  else if(S.state==='play'){ drawSkillBubbles(sel); drawHeroBadges(); }
  drawFx();
  drawKegs();
  drawPowers();
  drawTutorial(); drawLesson();
  const showResult=S.result && (S.state==='cleared'||S.state==='world'||S.state==='done');
  if(S.banner>0 && !showResult) drawBanner(R);
  if(showResult) drawResult(S.result);
  ctx.restore();
}

