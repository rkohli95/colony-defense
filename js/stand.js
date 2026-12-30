// Warden's Watch: the last stand on the bridge of Dawnmere (end of Book One of "The Thousandth Year"). Loaded after chat.js.
// ===================== THE LAST STAND =====================
// After wave 6 one hero stays on the bridge (bridgeBreaks() in year.js). This fight can't be won and can't be lost (Ravi: it should feel like a true loss).
// The only number that counts is how many are still to cross. It falls while the hero stands, whatever the hero is worth, and the foes never stop coming:
// each is measured against the hero's own strength, light at first and far too much at the end. They stop in front of the hero and strike.
// Once the hero is beaten to the ground and the crossing stops until you tap Get up. From then on their health is the share of the people still to cross,
// whoever strikes them and however often (Ravi). When the last one is over it is gone: the hero gives out, the film begins, and you let go.
//   S.stand = { T, p, spawnT, blowT, down, up, said, boss, end }, not saved: a reload starts the stand again
const STAND = {
  secs:62,                          // to get everybody over, without the time on the ground
  knee:.3,                          // share of the way at which the hero goes down
  auto:5, wait:2.6,                 // seconds on the ground if nobody taps, and after giving out
  gap:[.55,.22], pace:3.2, most:40,  // seconds between foes at the start and the end, how fast they run, how many at once
  tough:[.9,6], boss:900,          // a foe's HP in seconds of the hero's damage
  slots:15, reach:62, blow:.55, y:540,
};
const lerpAt = ([a,b],u) => a+(b-a)*u;
const yearPeople = () => { const s=S.stand; return !G.year.hold ? BRIDGE.people : s ? s.end ? 0 : Math.max(1,Math.round(BRIDGE.people*(1-s.p))) : S.state==='play' ? BRIDGE.people : 0; };
const standHero = () => yearHold() ? S.towers[0] : null;
function standPost(){ const t=standHero(); if(!t || S.state!=='play') return; t.x=240; t.y=STAND.y; t.face=1; S.moveMode=false; if(S.drag) S.drag=null; }   // in the mouth of the bridge, where no hero may stand otherwise
on('wave',()=>{ if(!yearHold()) return; S.stand={ T:0, p:0, spawnT:0, blowT:0, down:0, up:false, said:0, boss:false, end:0 }; S.queue=[]; S.nextQueue=null; });
const standHealth = s => Math.min(1,Math.max(0,s.up ? 1-s.p : 1-s.p/STAND.knee));   // share of the hero's health: gone at the fall, and after it the share of the people still to cross
function standSpawn(s,t){
  const boss=!s.boss && s.p>.5; if(boss) s.boss=true; const role=boss?'boss':['swarm','grunt','scout','grunt','swarm','tank'][Math.floor(S.crand()*(s.p>.3?6:5))];
  const e=spawn({ role, n:S.wave, traits:[] }); e.hp=e.maxHp=Math.max(1,dps(towerStats(t))*(boss?STAND.boss:lerpAt(STAND.tough,s.p)*(role==='tank'?2.2:role==='swarm'?.6:1)));
  e.speed*=STAND.pace*(role==='tank'||boss?1.5:1); e.reward=0; e.atkT=undefined; if(boss) e.phases=null;
}
function standFoe(e,dt){   // true once a foe has reached the hero: it takes a place in the half circle, and stays
  const s=S.stand; if(e.slot===undefined){ const [x,y]=[e.x,e.y]; if(e.d<S.path.total-420 && !e.from || Math.hypot(x-240,y-STAND.y)>STAND.reach+34) return false;
    const taken=new Set(S.enemies.filter(o=>!o.dead).map(o=>o.slot)); if(e.role==='boss') e.slot=-1; else { e.slot=[...Array(99).keys()].find(i=>!taken.has(i)); } }
  const i=e.slot, row=Math.floor(i/5), a=i<0?-Math.PI/2:Math.PI*(1.06+.88*((i%5)*2%5+(row%2)*.5)/4.5), r=i<0?58:STAND.reach-14+row*24, x=240+Math.cos(a)*r*1.25, y=STAND.y+Math.sin(a)*r, k=Math.min(1,dt*3);
  if(e.rootT>0) e.rootT-=dt; if(e.stunT>0) e.stunT-=dt; if(e.slowT>0) e.slowT-=dt; if(e.markT>0) e.markT-=dt;
  e.x+=(x-e.x)*k; e.y+=(y-e.y)*k; e.d+=dt*8; return true;
}
function standUp(){ const s=S.stand, t=standHero(); if(!s?.down || !t) return; s.down=0; s.up=true; t.downT=0; t.hurt=heroHp(t)*(1-standHealth(s)); sfx('stand'); shake('power'); burst(t.x,t.y-14,'#ffd27a',18);
  S.fx.push({k:'ring',x:t.x,y:t.y,r:90,c:'#ffd27a',t:.5,m:.5}); for(const e of S.enemies) if(e.slot!==undefined && e.role!=='boss'){ e.x+=(e.x-t.x)*.55; e.y-=26; } }   // they are thrown back a step
function standTick(dt){
  const s=S.stand; if(!s) return; const t=standHero(); if(!t || S.state!=='play'){ S.stand=null; return; } s.T+=dt;
  if((s.spawnT-=dt)<=0){ if(S.enemies.length<STAND.most) standSpawn(s,t); s.spawnT=lerpAt(STAND.gap,s.p); }
  if(s.down>0){ t.downT=Math.max(.3,s.down/STAND.auto*HERO_HP.down); if((s.down-=dt)<=0){ s.down=1; standUp(); } return; }
  if(s.end>0){ t.hurt=heroHp(t); t.downT=HERO_HP.down; if((s.end-=dt)<=0) standOver(); return; }
  s.p=Math.min(1,s.p+dt/STAND.secs); if(s.p>=.5 && S.wave<WAVES_PER_REGION) S.wave=WAVES_PER_REGION;
  const L=yearBook()?.ch[S.regionIdx].hold||[]; while(s.said<L.length && s.p>=L[s.said][0]){ const [,who,text]=L[s.said++]; (S.says||=[]).push({ t:.2, who, text }); }
  t.hurt=heroHp(t)*(1-standHealth(s));
  const near=S.enemies.filter(e=>e.slot!==undefined);
  if((s.blowT-=dt)<=0){ s.blowT=STAND.blow*(1.2-.5*s.p); const e=near[Math.floor(S.crand()*near.length)]; if(e){ t.hurtAt=S.time; S.fx.push({k:'shot',x1:e.x,y1:e.y-e.r,x2:t.x,y2:t.y-16,c:'#e8402a',d:'physical',t:.2,m:.2,w:2.5}); if(S.time-(s.heard||0)>.9){ s.heard=S.time; sfx('foeShot'); } } }
  if(!s.up && s.p>=STAND.knee){ s.down=STAND.auto; t.hurt=heroHp(t); t.downT=HERO_HP.down; t.surgeT=0; sfx('leak'); shake('leak'); burst(t.x,t.y-10,'#e8402a',14); comicWord(t.x,t.y-34,'DOWN!','#ff7a5a'); msg(`${t.look.name} is down, and everybody on the bridge has stopped.`); }
  else if(s.p>=1){ s.end=STAND.wait; t.downT=HERO_HP.down; t.surgeT=0; sfx('leak'); shake('leak'); burst(t.x,t.y-10,'#ffd27a',18); msg(''); }
}
function standOver(){   // the last one is on the way over. No stars, no fanfare: the film, and an empty bridge after it
  S.stand=null; S.enemies=[]; S.queue=[]; S.nextQueue=null; S.waveActive=false; S.wave=S.clearedThrough=WAVES_PER_REGION; mendAll(); emit('regionClear'); S.state='world'; regionCleared(); S.result=null; S.selected=null; S.towers=[]; msg(''); saveGame();
  if(talkDue()) openPanels();
}
function drawStand(){   // light under the hero who holds the bridge: it goes out as the strength does
  const t=standHero(); if(!t || S.state!=='play') return; const s=S.stand, a=s?.down?.12:.55*(1-.7*(s?.p||0)), g=ctx.createRadialGradient(t.x,t.y,4,t.x,t.y,86); g.addColorStop(0,`rgba(255,206,120,${a})`); g.addColorStop(1,'rgba(199,154,255,0)'); ctx.fillStyle=g; circle(t.x,t.y,86); ctx.fill();
}
