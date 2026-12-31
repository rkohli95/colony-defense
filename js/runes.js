// Warden's Watch: rune stones. A stone stands beside the road and copies the magic of the hero nearest to it (numbers and rules: RUNE in data.js).
// Loaded after render.js; S.runes = the stones of this region: { x, y, rx, ry (the road beside it), pick (class chosen by a tap, or null), cd, hot (glow, s) }.
// Only x, y and pick are saved. S.runeDrag = { f, x, y, spot } while a stone is held.
// ===================== RUNE STONES =====================
const runeMax = () => S.towers.length;   // Ravi's rule: one for each hero
const newRune = (x,y,pick=null) => { const [rx,ry]=posAt(pathD(x,y)); return {x,y,rx,ry,pick,cd:0,hot:0}; };
// Why a stone can't stand at (x,y), or ''.
function runeBad(x,y,self){
  if(x<14 || x>W-14 || y<38 || y>H-14 || onPath(x,y,RUNE.near[0]) || blockAt(x,y,6) || thicketAt(x,y,4)) return 'Rune Stones need open ground';
  if(!onPath(x,y,RUNE.near[1])) return 'Too far away: place it beside the road';
  if(S.towers.some(t=>dist(t.x,t.y,x,y)<28)) return 'A hero stands there';
  return S.runes.some(f=>f!==self && dist(f.x,f.y,x,y)<RUNE.gap) ? 'Too close to another Rune Stone' : '';
}
function runeSpot(x,y,self){   // the nearest good ground to a finger
  for(let r=0;r<=36;r+=4) for(let i=0;i<(r?16:1);i++){ const a=i/8*Math.PI, p=[x+Math.cos(a)*r,y+Math.sin(a)*r]; if(!runeBad(...p,self)) return p; }
  return null;
}
// Which hero wakes which stone: the closest pair first, one hero per stone. `at(t)` = where a hero counts as standing (a held one: where it would land).
function runeLinks(list=S.runes, at=t=>[t.x,t.y]){
  const out=new Map(), used=new Set(), near=[];
  for(const f of list) for(const t of S.towers){ const d=dist(f.x,f.y,...at(t)); if(d<=RUNE.link) near.push([d,f,t]); }
  near.sort((a,b)=>a[0]-b[0]); for(const [,f,t] of near) if(!out.has(f) && !used.has(t)){ out.set(f,t); used.add(t); }
  return out;
}
const runeKinds = t => { const own=t.who&&YEAR_ALL[t.who]?.cls, c=t.cls.length?t.cls:['fighter']; return c.includes(own)?[own,...c.filter(k=>k!==own)]:c; };   // what a stone can be beside this hero, their own first
const runeKind = (f,t) => { const K=runeKinds(t); return K.includes(f.pick)?f.pick:K[0]; };
const runeName = k => yearCtx()?THRUM[k]:CLASSES[k].name;
const runeSays = (f,t) => t?`{${DTYPES[CLASSES[runeKind(f,t)].dtype].icon}} ${t.look.name}'s ${runeName(runeKind(f,t))}: this stone ${RUNE.does[runeKind(f,t)]}.`:'This stone sleeps. It wakes with a hero close by.';

function tryRune(x,y){ if(!runesOpen()) return;
  const at=runeSpot(x,y); if(!at) return msg(runeBad(x,y));
  if(S.runes.length>=runeMax()) return msg(`One Rune Stone for each hero. Drag one to move it.`);
  const c=fortCost('rune'); if(S.gold<c) return msg(`Need ${c}{coin} for a Rune Stone`);
  payPiece('rune'); const f=newRune(...at); S.runes.push(f); f.hot=.6; emit('rune',{f}); msg(runeSays(f,runeLinks().get(f))); saveGame(); return true;
}
on('rune',({f})=>{ sfx('place'); burst(f.x,f.y,'#c98b4a',10); });
function runeAt(x,y){   // the stone under a tap, unless a hero is closer
  const f=S.state==='play' && S.runes.find(f=>dist(f.x,f.y-14,x,y)<24); return f && !S.towers.some(t=>dist(t.x,t.y-8,x,y)<dist(f.x,f.y-14,x,y)) ? f : null; }
function tapRune(f){   // turn it to the next class its hero knows
  const t=runeLinks().get(f), K=t?runeKinds(t):[];
  if(K.length>1 && !S.waveActive){ f.pick=K[(K.indexOf(runeKind(f,t))+1)%K.length]; f.hot=.6; sfx('place'); burst(f.x,f.y-19,CLASSES[f.pick].color,12); saveGame(); }
  msg(runeSays(f,t));
}
function grabRune(f){ if(S.waveActive){ msg('Rune Stones move between waves'); return false; } cancelMode(true); S.selected=null; S.runeDrag={f,x:f.x,y:f.y,spot:null}; return true; }
function runeTo(x,y){ const D=S.runeDrag; D.x=Math.max(8,Math.min(W-8,x)); D.y=Math.max(16,Math.min(H-8,y)); D.spot=runeSpot(D.x,D.y,D.f); }
function dropRune(){ const D=S.runeDrag; S.runeDrag=null; if(!D || S.paused) return; if(!D.spot) return msg('It stays where it was'); Object.assign(D.f,newRune(...D.spot,D.f.pick),{hot:.6}); emit('rune',{f:D.f}); msg(runeSays(D.f,runeLinks().get(D.f))); saveGame(); }

function updateRunes(dt){
  for(const f of S.runes) f.hot=Math.max(0,f.hot-dt);
  if(!S.runes.length || !S.waveActive || S.stand) return;   // nothing helps the one who holds the bridge
  const links=runeLinks();
  for(const f of S.runes){ if((f.cd-=dt)>0) continue; const t=links.get(f); f.cd=t && !(t.downT>0) && !(t.stunT>0) && runePulse(f,t)?RUNE.every:.1; }
}
function runePulse(f,t){
  const L=S.enemies.filter(e=>!e.dead && dist(e.x,e.y,f.rx,f.ry)<=RUNE.r).sort((a,b)=>b.d/b.len-a.d/a.len); if(!L.length) return false;
  const st=towerStats(t), k=runeKind(f,t), n=dps(st)*RUNE.share[k]*RUNE.known[Math.min(5,Math.max(1,t.cls.length))]*RUNE.party[Math.min(4,S.towers.length)], blow=(e,x=n)=>hit(e,x,{src:t,pierce:st.pierce},CLASSES[k].dtype); f.hot=.45;
  if(k==='fighter'){ blow(L[0]); if(!L[0].dead) stopFoe(t,L[0],RUNE.stun); S.fx.push({k:'ring',x:L[0].x,y:L[0].y,r:16,c:'#ffe0b0',t:.25,m:.25}); }
  else if(k==='wizard'){ L.forEach(e=>blow(e)); burst(f.rx,f.ry,CLASSES.wizard.color,8); }
  else if(k==='druid') for(const e of L){ if(!(e.slowT>0 && e.slowF<RUNE.slow)){ e.slowF=RUNE.slow; e.slowT=1.5; e.slowBy=t; } blow(e); }   // never weakens a hero's own frost
  else if(k==='sorcerer'){ let a=[f.x,f.y-22]; for(const e of L.slice(0,RUNE.leaps)){ S.fx.push({k:'shot',x1:a[0],y1:a[1],x2:e.x,y2:e.y,c:CLASSES.sorcerer.color,d:'lightning',t:.18,m:.18,w:2}); a=[e.x,e.y]; blow(e); } }
  else for(const e of L){ if(!(e.markT>0 && e.mark>RUNE.mark)){ e.mark=RUNE.mark; e.markBy=t; e.markT=2; } blow(e); }
  return true;
}

// ---- how it looks ----
const drawRunes = (() => {
  const tint=k=>k==='fighter'?'#ffcfa0':CLASSES[k].color;   // steel is sand here: a red ring on the ground means a keg or falling rock
  const T=()=>reducedMotion()?0.6:S.time;
  const path=(...p)=>{ ctx.beginPath(); p.forEach((q,i)=>ctx[i?'lineTo':'moveTo'](...q)); };
  function ground(k,x,y,hot){   // what the class does to the road
    const c=k?tint(k):'#8a8496', r=RUNE.r, t=T(); ctx.save(); ell(x,y,r,r*.82); ctx.fillStyle=c; ctx.globalAlpha=k?.15+hot*.35:.07; ctx.fill(); ctx.globalAlpha=k?.9:.5; ctx.strokeStyle=c; ctx.lineWidth=2.4; ctx.setLineDash([9,7]); ctx.lineDashOffset=-t*12; ctx.stroke(); ctx.restore(); if(!k) return;
    for(let i=0;i<9;i++){ const a=i*2.4+.4, q=r*(.25+.062*(i*37%10)), px=x+Math.cos(a)*q, py=y+Math.sin(a)*q*.8;
      if(k==='wizard'){ const h=11+4*Math.sin(t*9+i*2); ctx.beginPath(); ctx.moveTo(px-6,py); ctx.quadraticCurveTo(px-7,py-h*.6,px+Math.sin(t*7+i)*2,py-h); ctx.quadraticCurveTo(px+7,py-h*.6,px+6,py); ctx.closePath(); inked('#ff8a2a',1.6); ell(px,py-3,2.6,4); ctx.fillStyle='#ffe48a'; ctx.fill(); }
      else if(k==='druid'){ path([px-5,py],[px-1,py-12-(i%3)*3],[px+4,py]); ctx.closePath(); inked('#c8f4ff',1.6); }
      else if(k==='sorcerer'){ if((i+Math.floor(t*8))%3) continue; path([px-8,py-5],[px-1,py-1],[px-3,py+3],[px+8,py+6]); ctx.strokeStyle='#5a2a8a'; ctx.lineWidth=4; ctx.stroke(); ctx.strokeStyle='#f0d8ff'; ctx.lineWidth=1.8; ctx.stroke(); }
      else if(k==='cleric'){ const u=(t*.5+i*.13)%1; ctx.save(); ctx.globalAlpha*=1-u; drawIc('sparkle',px,py-u*20,11); ctx.restore(); }
      else if(i<6){ path([px-4,py+2],[px+1,py-11],[px+5,py+2]); ctx.closePath(); inked('#d5dce4',1.6); } }
  }
  function cord([hx,hy],f,c){ ctx.save(); ctx.beginPath(); ctx.moveTo(hx,hy-12); ctx.quadraticCurveTo((hx+f.x)/2,Math.min(hy,f.y)-34,f.x,f.y-24); ctx.lineWidth=5; ctx.strokeStyle='rgba(30,14,40,.45)'; ctx.stroke(); ctx.lineWidth=2.6; ctx.strokeStyle=c; ctx.setLineDash([3,8]); ctx.lineDashOffset=-T()*26; ctx.stroke(); ctx.restore(); }
  function stone({x,y,hot},k,K){   // the split stone of the story (PROPS.rune, year-scenes.js): it hangs over a ring of light, with splinters round it
    const c=k?tint(k):'#8f9ad0', q=k&&!reducedMotion()?Math.sin(S.time*2+x)*1.4:0, rock=k?'#5c4f8c':'#4a4566'; ell(x,y+3,17,7); ctx.fillStyle='rgba(20,12,30,.4)'; ctx.fill();
    ctx.save(); ctx.globalAlpha*=k?.95:.45; ctx.strokeStyle=c; ctx.lineWidth=2; ell(x,y+3,17,6.5); ctx.stroke(); ctx.lineWidth=1.2; ell(x,y+3,12,4.4); ctx.stroke(); ctx.restore();
    y+=q; if(k){ ctx.save(); ctx.globalAlpha*=.32+hot*.5; circle(x,y-22,19+hot*8); ctx.fillStyle=c; ctx.fill(); ctx.restore(); }
    path([x-2,y-1],[x-11,y-13],[x-13,y-32],[x-5,y-47],[x,y-31]); ctx.closePath(); inked(rock,2.4); path([x+2,y-3],[x,y-31],[x+2,y-42],[x+11,y-35],[x+13,y-19],[x+8,y-8]); ctx.closePath(); inked(k?'#46396f':'#38344e',2.4);
    ctx.save(); ctx.globalAlpha*=k?1:.5; ctx.strokeStyle=c; ctx.lineWidth=k?2.6:1.6; path([x,y-3],[x-1,y-16],[x+1,y-31],[x-1,y-43]); ctx.stroke(); ctx.strokeStyle=k?'#fff6e4':c; ctx.lineWidth=1.3; path([x-6,y-39],[x-8,y-35],[x-5,y-33]); ctx.stroke(); path([x+7,y-34],[x+9,y-31],[x+6,y-29]); ctx.stroke(); if(!k){ path([x-8,y-24],[x-5,y-20],[x-8,y-16]); ctx.stroke(); path([x+5,y-24],[x+8,y-20],[x+5,y-15]); ctx.stroke(); } ctx.restore();
    for(const [dx,dy,r] of [[-18,-34,3.4],[18,-39,3],[-17,-15,2.4],[19,-15,2.6]]){ const v=k?Math.sin(T()*2.4+dx)*2:6; path([x+dx,y+dy-r*1.5+v],[x+dx+r,y+dy+v],[x+dx,y+dy+r*1.5+v],[x+dx-r,y+dy+v]); ctx.closePath(); inked(k?c:rock,1.5); }
    if(!k) return; circle(x,y-20,9.5); inked(c,2); drawIc(DTYPES[CLASSES[k].dtype].icon,x,y-20,15);
    if(K.length>1) K.forEach((q,i)=>{ circle(x+(i-(K.length-1)/2)*6,y-3,q===k?3.4:2.4); inked(tint(q),1.3); });   // what a tap can turn it to
  }
  return function(){
    const D=S.runeDrag, H=S.drag, buy=S.fortPlacing==='rune' && S.hover; if(!S.runes.length && !buy) return;
    let list=S.runes, ghost=null, bad=false;
    if(D || buy){ const [x,y]=D?[D.x,D.y]:S.hover, p=D?D.spot:runeSpot(x,y); ghost=p?newRune(...p,D?.f.pick):{x,y,hot:0}; bad=!p || (!D && S.runes.length>=runeMax()); list=list.filter(f=>f!==D?.f); }
    const at=t=>H && H.t===t && H.spot ? H.spot : [t.x,t.y], links=runeLinks(ghost&&!bad?[...list,ghost]:list,at);
    if(D){ ctx.save(); ctx.globalAlpha=.35; stone(D.f,null,[]); ctx.restore(); }
    const all=ghost?[...list,ghost]:list, wake=f=>{ const t=links.get(f); return t && !(t.downT>0) && !S.stand ? t : null; };
    for(const f of all){ if(f.rx===undefined) continue; const t=wake(f), k=t&&runeKind(f,t); ground(k,f.rx,f.ry,f.hot); if(t) cord(at(t),f,tint(k)); }
    if(ghost && bad){ circle(ghost.x,ghost.y,18); ctx.fillStyle='rgba(230,80,60,.25)'; ctx.fill(); ctx.strokeStyle='#e8502a'; ctx.lineWidth=2.5; ctx.stroke(); }
    for(const f of [...all].sort((a,b)=>a.y-b.y)){ const t=wake(f); ctx.save(); if(f===ghost) ctx.globalAlpha=bad?.4:.85; stone(f,t&&runeKind(f,t),t?runeKinds(t):[]); ctx.restore(); }
  };
})();
