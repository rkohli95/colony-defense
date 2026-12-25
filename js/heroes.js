// Warden's Watch: the player's own heroes in the scenes: what they have earned, how it looks, and the scene where they answer the foe.
// Loaded after scene.js; story.js (campfire, openings) and ui.js use it too.
// ===================== HERO MOMENTS =====================
// t.was = { lv, rank, cls, abil, pot }: the hero as the player last saw them step forward. grown(t) is what they have earned since; it
// picks who answers the villain on a new map and what they say (RALLY, FIRESIDE). Saved with the hero, moved on by seenHero().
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
function heroAura(g,t,x,foot,h,T,on=1){   // the power that fills the air round a hero h tall, standing at (x, foot)
  const ks=[...new Set([...(t.cls||[]).map(k=>CLASS_AURA[k]), ...routesOf(t).filter(R=>R.n>1).sort((a,b)=>b.n-a.n).slice(0,1).map(R=>R.aura)])].filter(k=>AURAS[k]); if(!ks.length || on<=0) return;
  const n=Math.round((10+(t.rank|0)*4+(t.level||1)*0.5)/Math.sqrt(ks.length)); g.save(); g.beginPath(); g.rect(x-h,0,h*2,foot); g.clip();
  for(const k of ks) AURAS[k](g,{ x, y:foot-h*0.5, h, T, n:Math.round(n*on) });
  g.restore();
}
function rallyLine(t){   // what the hero says as they step up: about the biggest thing that is new, else as their species would
  const k=heroNews(t)[0]?.k, L=k==='cls'?RALLY.cls[t.cls[0]]:k==='rank'&&t.rank===ASCENSION.length-1?RALLY.last:RALLY[k], own=L?.length?L:RALLY.any[t.sp]||RALLY.any.human;
  return own[Math.floor(hash((S.regionIdx+1)*7+S.towers.indexOf(t)*3+G.phase)*own.length)].replace(/\[second\]/g,t.with?.[0]||'the other one').replace(/\[boss\]/g,bossName());
}
