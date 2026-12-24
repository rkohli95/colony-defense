// Warden's Watch: the player's own heroes in the scenes: what they have earned, how it looks, and the scene where they answer the foe.
// Loaded after scene.js; story.js (campfire, openings) and ui.js use it too.
// ===================== HERO MOMENTS =====================
// t.was = { lv, rank, cls, abil, pot }: the hero as the player last saw them step forward. grown(t) is what they have earned since; it
// picks who takes the stage in the muster and what they say (RALLY, FIRESIDE). Saved with the hero, moved on by seenHero().
const heroMark = t => ({ lv:t.level, rank:t.rank|0, cls:t.cls.length, abil:[...t.abil], pot:{...(t.pot||{})} });
const seenHero = t => { t.was=heroMark(t); };
on('place',({t})=>{ t.was={ ...heroMark(t), isNew:true }; });
function cleanWas(d,t){   // from a save; one from before this scene starts from the hero as it is
  if(!d || typeof d!=='object') return heroMark(t);
  return { lv:num(d.lv,1,MAX_LEVEL,1)|0, rank:num(d.rank,0,ASCENSION.length-1,0)|0, cls:num(d.cls,0,9,0)|0, abil:(Array.isArray(d.abil)?d.abil:[]).filter(k=>ABILITIES[k]),
    pot:Object.fromEntries(Object.entries(d.pot&&typeof d.pot==='object'?d.pot:{}).filter(([r])=>POTENTIAL[r]).map(([r,n])=>[r,num(n,0,9,0)|0])), ...(d.isNew?{isNew:true}:{}) };
}
const routesOf = t => Object.entries(t.pot||{}).filter(([r,n])=>n>0 && POTENTIAL[r]).map(([r,n])=>({ r, n, was:t.was?.pot?.[r]|0, ...POTENTIAL[r], full:n>=POTENTIAL[r].nodes.length }));
function grown(t){
  const w=t.was||heroMark(t);
  return { isNew:!!w.isNew, rank:(t.rank|0)>w.rank, cls:t.cls.length>w.cls && t.cls.length===1, fused:t.cls.length>Math.max(1,w.cls), abil:t.abil.filter(k=>!w.abil.includes(k)),
    pot:routesOf(t).filter(R=>R.n>R.was), lv:t.level>w.lv?w.lv:0 };
}
// What a hero has to show, biggest first: { k, icon, text, w (weight), now: earned since they were last seen }.
function heroNews(t){
  const g=grown(t), L=[], add=(k,icon,text,w)=>L.push({k,icon,text,w,now:true});
  if(g.rank) add('rank','sigil',`Rose to ${rankOf(t).name}`,100);
  if(g.fused) add('fused','rings',`Now a ${className(t.cls)}`,90);
  if(g.cls) add('cls','star',`Became a ${className(t.cls)}`,70);
  const at=(S.regionIdx+REGIONS.length-1)%REGIONS.length, boss=G.side?null:(t.deeds||[]).filter(d=>d.k==='boss'&&d.r===at&&!d.burn).at(-1);
  if(boss) add('boss','skull',`Felled ${boss.x}`,60);
  for(const R of g.pot) add('pot',R.icon,R.full?`Mastered ${R.name}`:`${R.name} ${R.n} of ${R.nodes.length}`,R.full?55:12*(R.n-R.was));
  for(const k of g.abil) add('abil','book',`Learned ${ABILITIES[k].name}`,40);
  if(g.lv) add('lv','swords',`Level ${g.lv} to ${t.level}`,Math.min(45,4*(t.level-g.lv)));
  if(g.isNew) add('isNew','flag','New to the road',10);
  return L.sort((a,b)=>b.w-a.w);
}
function heroOwned(t){   // and what they already had, to fill the card
  const g=grown(t); return [...t.abil.filter(k=>!g.abil.includes(k)).map(k=>({icon:'book',text:ABILITIES[k].name})), ...routesOf(t).filter(R=>R.n<=R.was).sort((a,b)=>b.n-a.n).map(R=>({icon:R.icon,text:`${R.name} ${R.n} of ${R.nodes.length}`}))];
}
const heroRole = t => [`${(t.rank|0)?rankOf(t).name+' ':''}${(t.kin||[]).filter(k=>k!==t.sp&&SPECIES[k]).map(k=>SPECIES[k].name+'-').join('')}${towerName(t)}`, t.level?`Lv ${t.level}`:''].filter(Boolean).join(' · ');
const newsScore = t => heroNews(t).reduce((a,x)=>a+x.w,0);

// ---- regalia: a hero's upgrades drawn around their bust ----
// Each class fills the air with its own power (CLASS_AURA); rank lifts a column of light; bought Potential nodes light up as an arc of
// pips over the head, one stretch per route. A POTENTIAL route may name an `aura` too: the one a hero has gone furthest in shows from its second node.
// AURAS draw with p = { x, y (middle of the bust), h, T, n (how many bits), col }. Pure functions of T, like every scene.
const AURAS = {
  embers:(g,p)=>{ for(let i=0;i<p.n;i++){ const f=(hash(i+3)+p.T*(0.28+hash(i+9)*0.3))%1, x=p.x+(hash(i+40)-0.5)*p.h*1.15+Math.sin(p.T*2+i)*p.h*0.03; g.globalAlpha=Math.sin(f*Math.PI)*0.95; g.fillStyle=['#ff7a2a','#ffb04a','#ffe27a'][i%3]; circleOn(g,x,p.y+p.h*(0.5-f*1.1),p.h*(0.008+hash(i+70)*0.012)*(1.3-f)); } },
  snow:(g,p)=>{ g.lineCap='round'; for(let i=0;i<p.n;i++){ const f=(hash(i+5)+p.T*(0.12+hash(i+11)*0.12))%1, x=p.x+(hash(i+44)-0.5)*p.h*1.2+Math.sin(p.T*1.3+i*2)*p.h*0.05, y=p.y-p.h*(0.6-f*1.1), r=p.h*(0.012+hash(i+71)*0.013); g.globalAlpha=Math.sin(f*Math.PI)*0.95;
    if(i%4===0){ g.fillStyle='#7ccf5a'; g.beginPath(); g.ellipse(x,y,r*1.7,r*0.8,p.T*1.5+i,0,7); g.fill(); } else { g.strokeStyle='#e4f8ff'; g.lineWidth=Math.max(1,r*0.35); g.beginPath(); for(let k=0;k<3;k++){ const a=k*Math.PI/3+p.T*0.6+i; g.moveTo(x-Math.cos(a)*r,y-Math.sin(a)*r); g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r); } g.stroke(); } } },
  bolts:(g,p)=>{ g.lineCap=g.lineJoin='round'; const n=Math.max(2,Math.round(p.n/6)); for(let i=0;i<n;i++){ const s=i%2?1:-1, beat=Math.floor(p.T*3.2+i*0.37), life=1-((p.T*3.2+i*0.37)%1), y0=p.y-p.h*(0.42-hash(beat+i*7)*0.3), pts=[]; if(hash(beat*3+i)<0.25) continue;
      for(let k=0;k<6;k++) pts.push([p.x+s*p.h*(0.38+k*0.028+(hash(beat*9+k+i*5)-0.5)*0.1),y0+k*p.h*0.085]); g.globalAlpha=life; for(const [c,w] of [['#a34dff',0.02],['#f4e4ff',0.007]]){ g.strokeStyle=c; g.lineWidth=p.h*w; g.beginPath(); pts.forEach(q=>g.lineTo(...q)); g.stroke(); } } },
  motes:(g,p)=>{ for(let i=0;i<p.n;i++){ const f=(hash(i+6)+p.T*(0.1+hash(i+12)*0.12))%1, x=p.x+(hash(i+46)-0.5)*p.h*1.15, y=p.y+p.h*(0.45-f*1.05), r=p.h*(0.014+hash(i+73)*0.02)*(0.75+0.25*Math.sin(p.T*4+i)); g.globalAlpha=Math.sin(f*Math.PI)*0.9; g.fillStyle=i%3?'#ffe27a':'#fffbe0'; star4On(g,x,y,r); } },
  wind:(g,p)=>{ g.lineCap='round'; for(let i=0;i<p.n*0.6;i++){ const f=(hash(i+15)+p.T*(0.4+hash(i+19)*0.4))%1, y=p.y+(hash(i+49)-0.5)*p.h*0.95, x=p.x+(f-0.5)*p.h*1.5, l=p.h*0.14; g.globalAlpha=Math.sin(f*Math.PI)*0.7; g.strokeStyle='#dff4ff'; g.lineWidth=p.h*0.007; g.beginPath(); g.moveTo(x-l,y); g.quadraticCurveTo(x,y-p.h*0.03,x+l*0.4,y); g.stroke(); } },
  leaves:(g,p)=>{ for(let i=0;i<p.n*0.7;i++){ const f=(hash(i+16)+p.T*(0.14+hash(i+21)*0.12))%1, x=p.x+(hash(i+51)-0.5)*p.h*1.2+Math.sin(p.T*1.4+i*2)*p.h*0.07, y=p.y-p.h*(0.55-f*1.05), r=p.h*0.018; g.globalAlpha=Math.sin(f*Math.PI); g.fillStyle=['#7ccf5a','#b6d85a','#5fae4a'][i%3]; g.beginPath(); g.ellipse(x,y,r*1.6,r*0.7,p.T*1.5+i,0,7); g.fill(); } },
  stone:(g,p)=>{ for(let i=0;i<p.n*0.6;i++){ const a=hash(i+17)*6.28+p.T*0.25, x=p.x+Math.cos(a)*p.h*(0.47+hash(i+52)*0.1), y=p.y+p.h*(0.28-hash(i+53)*0.35)+Math.sin(p.T*1.5+i)*p.h*0.015, r=p.h*(0.01+hash(i+54)*0.014); g.globalAlpha=0.95; g.fillStyle=i%2?'#a59a88':'#c9bda6'; g.strokeStyle='#1a0f07'; g.lineWidth=p.h*0.006; g.beginPath(); for(let k=0;k<5;k++){ const b=k*1.256+i; g.lineTo(x+Math.cos(b)*r*(k%2?1:1.35),y+Math.sin(b)*r); } g.closePath(); g.fill(); g.stroke(); } },
  steel:(g,p)=>{ g.lineCap='round'; for(let i=0;i<p.n;i++){ const f=(hash(i+7)+p.T*(0.5+hash(i+13)*0.5))%1, s=i%2?1:-1, a=-0.5-hash(i+47)*1.1, d=p.h*(0.06+f*0.34), x=p.x+s*(p.h*0.3+Math.cos(a)*d), y=p.y+p.h*0.26+Math.sin(a)*d+f*f*p.h*0.12, l=p.h*0.035*(1-f); g.globalAlpha=(1-f)*0.95; g.strokeStyle=i%3?'#ffe9b0':'#ffffff'; g.lineWidth=p.h*0.008; g.beginPath(); g.moveTo(x,y); g.lineTo(x+s*Math.cos(a)*l,y+Math.sin(a)*l); g.stroke(); }
    const q=(p.T%2.6)/0.5; if(q<1){ g.globalAlpha=Math.sin(q*Math.PI); g.fillStyle='#fff'; for(const s of [-1,1]) star4On(g,p.x+s*p.h*0.27,p.y+p.h*0.3,p.h*0.07*Math.sin(q*Math.PI)); } },
};
AURAS.sparks=AURAS.steel;
function star4On(g,x,y,r){ g.beginPath(); g.moveTo(x,y-r); for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-1]]) g.quadraticCurveTo(x,y,x+a*r,y+b*r); g.fill(); }
function regaliaBack(g,t,x,foot,h,T,on=1,arc=true){
  const y=foot-h*0.57, rk=Math.min(ASCENSION.length-1,t.rank|0), L=arc?routesOf(t):[]; g.save();
  if(rk){ const c=ASCENSION[rk].color, bw=h*(0.3+rk*0.07); g.globalCompositeOperation='lighter';
    const b=g.createLinearGradient(x-bw,0,x+bw,0); b.addColorStop(0,c+'00'); b.addColorStop(0.5,c); b.addColorStop(1,c+'00'); g.fillStyle=b; g.globalAlpha=on*(0.14+rk*0.07+Math.sin(T*2.2)*0.03); g.fillRect(x-bw,0,bw*2,foot);
    g.globalCompositeOperation='source-over'; }
  if(L.length){ const R=h*0.5, a0=-Math.PI*1.06, span=Math.PI*1.12, gap=0.09, one=(span-gap*(L.length-1))/L.length; g.lineCap='round';
    L.forEach((o,i)=>{ const m=o.nodes.length, st=one/m, s0=a0+i*(one+gap);
      for(let k=0;k<m;k++){ const lit=k<o.n, p=clamp01(on*(m+2)-k), A=s0+st*(k+0.16), B=s0+st*(k+0.84); g.beginPath(); g.arc(x,y,R,A,B); g.globalAlpha=on*0.85; g.strokeStyle='#1a0f07'; g.lineWidth=h*0.034; g.stroke();
        g.globalAlpha=lit?p:on*0.3; g.strokeStyle=lit?o.color:'#8a7a5c'; g.lineWidth=h*0.019; g.stroke(); }
      const a=s0+one/2, im=icImg(o.icon), s=h*(o.full?0.15:0.115), ix=x+Math.cos(a)*(R+h*0.075), iy=y+Math.sin(a)*(R+h*0.075); g.globalAlpha=on;
      if(o.full){ g.fillStyle=o.color; g.globalAlpha=on*(0.4+0.15*Math.sin(T*3+i)); circleOn(g,ix,iy,s*0.75); g.globalAlpha=on; }
      if(im.complete && im.naturalWidth) g.drawImage(im,ix-s/2,iy-s/2,s,s); }); }
  g.restore();
}
function regaliaFront(g,t,x,foot,h,T,on=1){
  const ks=[...new Set([...(t.cls||[]).map(k=>CLASS_AURA[k]), ...routesOf(t).filter(R=>R.n>1).sort((a,b)=>b.n-a.n).slice(0,1).map(R=>R.aura)])].filter(k=>AURAS[k]); if(!ks.length || on<=0) return;
  const n=Math.round((10+(t.rank|0)*4+(t.level||1)*0.5)/Math.sqrt(ks.length)); g.save(); g.beginPath(); g.rect(x-h,0,h*2,foot); g.clip();
  for(const k of ks) AURAS[k](g,{ x, y:foot-h*0.5, h, T, n:Math.round(n*on) });
  g.restore();
}
// A hero's bust with everything they have earned, standing behind the ridge at `foot`. up = 0..1, how far they have risen. arc = false leaves out the Potential pips, where there is no room.
function drawChampion(g,t,x,foot,h,T,up=1,arc=true){
  const b=heroBust(t,h), on=clamp01(up); regaliaBack(g,t,x,foot,h,T,on,arc); if(b){ const bw=h*b.width/b.height; g.drawImage(b,x-bw/2,foot-h*up,bw,h); } regaliaFront(g,t,x,foot,h,T,on);
}

// ---- the muster: your heroes answer the foe ----
// Played after the last line of the arrival scene when anyone has something new to show. The one who has earned the most since the last
// map stands where the boss stood; the rest take their places round them. Tap a face to bring that hero forward, anywhere else to go on.
let muster=null, musterLast='';
function openMuster(){
  const T=S.towers; if(!settings.scenes || !T.length || mcWaiting()) return false;
  const score=new Map(T.map(t=>[t,newsScore(t)*(t.uid===musterLast?0.6:1)])), star=T.reduce((a,t)=>score.get(t)>score.get(a)?t:a); if(!score.get(star)) return false;   // nobody has changed: straight to the map
  if(scene){ scene.snd.forEach(s=>s.stop()); scene=null; $('scene').classList.add('hidden'); }
  const calm=reducedMotion(); musterLast=star.uid;
  muster={ S, calm, T:calm?MUSTER.end:0, at:MUSTER.rise, star, party:[...T], done:{}, snd:[], L:null };
  $('muTitle').innerHTML=`<div class="mgKick">${S.region.name}</div><div class="scPlace">The Watch stands</div>`;
  const px=Math.min($('wrap').clientHeight>640?56:46,Math.floor((Math.min($('wrap').clientWidth,620)-20)/T.length)-6);
  $('muRow').innerHTML=T.length>1?T.map((t,i)=>`<button data-i="${i}" style="width:${px}px;height:${px}px" aria-label="${esc(t.look.name)}">${portraitSVG(t)}${heroNews(t).some(n=>n.now)?'<i class="dotNew"></i>':''}</button>`).join(''):'';
  $('muRow').querySelectorAll('button').forEach(b=>b.onclick=ev=>{ ev.stopPropagation(); musterPick(muster.party[+b.dataset.i]); });
  for(const t of T){ heroBust(t,200); heroBust(t,100,MUSTER.dim); }   // start decoding now, so nobody is late
  document.activeElement?.blur?.(); musterCard(); $('muster').classList.remove('hidden'); S.paused=true; musterDraw(); return true;
}
function rallyLine(t){   // what the hero says as they step up: about the biggest thing that is new, else as their species would
  const k=heroNews(t)[0]?.k, L=k==='cls'?RALLY.cls[t.cls[0]]:k==='rank'&&t.rank===ASCENSION.length-1?RALLY.last:RALLY[k], own=L?.length?L:RALLY.any[t.sp]||RALLY.any.human;
  return own[Math.floor(hash((S.regionIdx+1)*7+S.towers.indexOf(t)*3+G.phase)*own.length)].replace(/\[second\]/g,t.with?.[0]||'the other one').replace(/\[boss\]/g,bossName());
}
function musterCard(){   // the words under the road, for the hero in front
  const m=muster, t=m.star, news=heroNews(t), all=[...news,...heroOwned(t)].slice(0,4), rc=rankOf(t).color;
  $('muName').innerHTML=`<b>${esc(t.look.name)}${isMC(t)?' <i>You</i>':''}</b><small style="color:${(t.rank|0)?rc:'#e8d3a0'}">${esc(heroRole(t))}</small>`;
  $('muNews').innerHTML=all.map(n=>`<span class="${n.now?'now':''}">${ic(n.icon)}${esc(n.text)}</span>`).join('');
  $('muSay').textContent=`“${rallyLine(t)}”`;
  $('muRow').querySelectorAll('button').forEach((b,i)=>{ b.classList.toggle('on',m.party[i]===t); b.setAttribute('aria-pressed',m.party[i]===t); }); m.fit='';
}
function musterPick(t){ const m=muster; if(!m || t===m.star) return; if(m.T<MUSTER.end) m.T=MUSTER.end; m.star=t; m.at=m.T; m.done.star=true; musterCard(); sfx('tick'); musterDraw(); }
function closeMuster(){
  const m=muster; if(!m) return; muster=null; $('muster').classList.add('hidden'); m.snd.forEach(s=>s.stop()); if(m.S!==S) return;
  for(const t of S.towers) seenHero(t);
  for(const t of S.start?.towers||[]){ const o=S.towers.find(o=>o.uid===t.uid); if(o) t.was=structuredClone(o.was); }   // a retry must not show it again
  S.paused=!$('modal').classList.contains('hidden'); saveGame(); if(!S.paused) pendingPick();
}
function musterTap(){ const m=muster; if(!m) return; if(m.T<MUSTER.end){ if(m.T>0.3){ m.snd.forEach(s=>s.stop()); m.snd=[]; m.T=MUSTER.end; m.at=Math.min(m.at,m.T-1); m.done.star=true; musterDraw(); } } else closeMuster(); }
$('muster').addEventListener('click',musterTap);
window.addEventListener('keydown',ev=>{ if(!muster || ev.key==='Tab') return; ev.stopImmediatePropagation(); if(ev.target.closest?.('#muRow') && [' ','Enter'].includes(ev.key)) return;
  if([' ','Enter','Escape'].includes(ev.key)){ ev.preventDefault(); if(!ev.repeat) musterTap(); } },true);
function musterStep(dt){
  const m=muster; if(!m) return; if(m.S!==S){ muster=null; $('muster').classList.add('hidden'); return; }
  if(!m.calm){ m.T+=dt; if(!m.done.go){ m.done.go=true; m.snd.push(...sfx('stand')); }
    if(!m.done.star && m.T>=m.at){ m.done.star=true; m.snd.push(...sfx('fuseBoom'),...sfx('fuseChord')); } }
  musterDraw();
}
function musterDraw(){
  const m=muster, el=$('muster'), c=$('muCv'), w=el.clientWidth, h=el.clientHeight, dpr=Math.min(2,window.devicePixelRatio||1), keep=ctx; if(!w||!h) return;
  if(!m.L || m.L.w!==w || m.L.h!==h || m.L.dpr!==dpr){ c.width=Math.round(w*dpr); c.height=Math.round(h*dpr); m.L=sceneLayers(w,h,dpr,36); }
  const g=c.getContext('2d'), T=m.T, [hz,rd]=sceneRise(h), hy=h*hz, yR=h*rd, foot=hy+h*0.035, t=m.star, bh=Math.min(h*0.34,w*0.74), cols=t.cls.length?t.cls.map(k=>CLASSES[k].color):[SPECIES[t.sp].color], pan=easeOut(T/MUSTER.end);
  const up=m.calm?1:backOut(clamp01((T-m.at)/0.5)), lit=m.calm?1:clamp01((T-m.at)/0.5);
  g.setTransform(dpr,0,0,dpr,0,0); g.globalAlpha=1;
  const mirror=(im,x)=>{ g.save(); g.translate(w,0); g.scale(-1,1); g.drawImage(im,-x,0,w+72,h); g.restore(); };   // the same road, seen from your side
  mirror(m.L.back,36*(0.5+pan*0.7)); g.fillStyle='rgba(40,18,30,.3)'; g.fillRect(0,0,w,hy+30);
  g.save(); g.translate(w/2,foot-bh*0.57); g.globalCompositeOperation='lighter'; const R=Math.hypot(w,h)*0.62;
  const gr=cols.map(col=>{ const a=g.createRadialGradient(0,0,0,0,0,R); a.addColorStop(0,'#ffe9b0'); a.addColorStop(0.3,col); a.addColorStop(1,col+'00'); return a; });
  for(let i=0;i<16;i++){ const a=i/16*Math.PI*2-T*0.06, d=Math.PI/16*(i%2?0.7:0.4); g.globalAlpha=0.42*lit; g.fillStyle=gr[i%gr.length]; g.beginPath(); g.moveTo(0,0); g.arc(0,0,R*(0.3+0.7*easeOut(lit)),a-d,a+d); g.fill(); } g.restore();
  const side=m.party.filter(o=>o!==t).slice(0,4);   // the others, a step behind
  side.map((o,i)=>({o,i})).reverse().forEach(({o,i})=>{ const s=i%2?1:-1, far=i>1, k=bh*(far?0.5:0.64), r=m.calm?1:backOut(clamp01((T-0.25-i*0.1)/0.5)), b=heroBust(o,k,MUSTER.dim); if(!b) return; const bw=k*b.width/b.height; g.drawImage(b,w/2+s*Math.min(w*(far?0.43:0.31),bh*(far?0.86:0.62))-bw/2,foot-k*r,bw,k); });
  const br=m.calm?0:Math.sin(T*1.7)*0.006; drawChampion(g,t,w/2,foot,bh*(1+br),m.calm?2:T,up);
  mirror(m.L.front,72*pan);
  ctx=g; try{
    const n=m.party.length, k=Math.min(1.75,Math.max(1.2,h/440)), sp=Math.min(74,(w-40)/n);
    m.party.forEach((o,i)=>{ const p=m.calm?1:easeOut(clamp01((T-0.1-i*0.07)/1.1)), x=w/2+(i-(n-1)/2)*sp-(1-p)*w*0.9, on=o===t, hop=p<1?Math.abs(Math.sin(T*10+i))*4:on&&!m.calm?Math.abs(Math.sin(clamp01((T-m.at)/0.35)*Math.PI))*9:0;
      g.save(); g.translate(x,yR+4-hop); g.scale(k,k); drawHero({...o,x:0,y:0,face:1,fireAt:undefined},false,{bare:true,marks:true,kick:0}); g.restore();
      g.globalAlpha=p; g.font='bold 13px Georgia,serif'; g.textAlign='center'; g.lineWidth=4; g.lineJoin='round'; g.strokeStyle='#1a0f07'; g.fillStyle=(o.rank|0)?rankOf(o).color:'#fff3d6'; g.strokeText(`Lv ${o.level}`,x,yR+25); g.fillText(`Lv ${o.level}`,x,yR+25); g.globalAlpha=1; });
  } finally { ctx=keep; g.globalAlpha=1; }
  const q=T-m.at; if(!m.calm && q>=0 && q<0.35){ g.fillStyle=`rgba(255,246,216,${0.5*(1-q/0.35)})`; g.fillRect(0,0,w,h); }
  if(!m.calm && T<0.3){ g.fillStyle=`rgba(13,7,3,${1-T/0.3})`; g.fillRect(0,0,w,h); }
  const show=(id,at)=>{ const e=$(id), p=m.calm?1:clamp01((T-at)/0.3); e.style.opacity=p; e.style.transform=`translateY(${10*(1-easeOut(p))}px)`; }, a=Math.min(m.at,MUSTER.end);
  show('muTitle',0.2); show('muName',a+0.15); show('muNews',a+0.35); show('muSay',a+0.55); show('muRow',0.6); show('muTap',MUSTER.end);
  const low=$('muLow'), tap=$('muTap'); low.style.top=yR+Math.max(20,h*0.034)+6+'px'; const fit=[w,h,t.uid].join(); if(m.fit!==fit){ m.fit=fit; low.className=''; if(tap.offsetTop+tap.offsetHeight>low.clientHeight) low.className='tight'; }
}
