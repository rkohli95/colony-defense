// Warden's Watch: game state and simulation (heroes, combat, waves, save/profile, side modes, feedback, update loop).
// ===================== HELPERS =====================
const $ = id => document.getElementById(id);
const dist = (a,b,c,d) => Math.hypot(a-c, b-d);
const pick = a => a[Math.floor(Math.random()*a.length)];
// Game events: combat and UI code emit, feedback systems (sound, shake) subscribe. Add listeners with on().
const BUS = {};
const on = (k, f) => (BUS[k] ||= []).push(f);
const emit = (k, d={}) => { for(const f of BUS[k]||[]) f(d); };
const shuffle = a => { a=[...a]; for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
function rng(seed){ return () => { seed|=0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed);
  t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }

function buildPath(pts){
  const segs=[]; let total=0;
  for(let i=0;i<pts.length-1;i++){
    const [x1,y1]=pts[i],[x2,y2]=pts[i+1], len=Math.hypot(x2-x1,y2-y1);
    segs.push({x1,y1,x2,y2,len,start:total}); total+=len;
  }
  return {segs,total,pts};
}
function posAt(d){
  for(const s of S.path.segs){
    if(d<=s.start+s.len){ const t=(d-s.start)/s.len; return [s.x1+(s.x2-s.x1)*t, s.y1+(s.y2-s.y1)*t]; }
  }
  const s=S.path.segs[S.path.segs.length-1]; return [s.x2,s.y2];
}
function distToSeg(px,py,s){
  const dx=s.x2-s.x1, dy=s.y2-s.y1;
  let t=((px-s.x1)*dx+(py-s.y1)*dy)/(s.len*s.len); t=Math.max(0,Math.min(1,t));
  return Math.hypot(px-(s.x1+dx*t), py-(s.y1+dy*t));
}
const onPath = (x,y,pad) => S.path.segs.some(s=>distToSeg(x,y,s)<pad);
const hz = () => S.region.hazards||{};
// The block under (x,y), padded by `pad` (a hero's footprint), or null.
const terrainAt = (x,y,pad=0) => (S.region.terrain||[]).find(f=>dist(x,y,f.x,f.y)<f.r+pad)||null;
const terrainHere = (x,y) => (S.region.terrain||[]).filter(f=>dist(x,y,f.x,f.y)<f.r);   // features a hero at (x,y) stands in
const thicketAt = (x,y,pad=0) => (S.region.terrain||[]).find(f=>TERRAIN_KINDS[f.kind].block && dist(x,y,f.x,f.y)<f.r+pad)||null;
function sightBlocked(t,e){   // a thicket between hero and foe (segment-circle test)
  for(const f of S.region.terrain||[]){ if(!TERRAIN_KINDS[f.kind].sight) continue;
    const dx=e.x-t.x, dy=e.y-t.y, L=dx*dx+dy*dy||1, k=Math.max(0,Math.min(1,((f.x-t.x)*dx+(f.y-t.y)*dy)/L));
    if(dist(t.x+dx*k,t.y+dy*k,f.x,f.y)<f.r*0.8) return true; }
  return false;
}
const blockAt = (x,y,pad=0) => (hz().blocks||[]).find(b=>((x-b.x)/(b.rx+pad))**2+((y-b.y)/(b.ry+pad))**2<1)||null;
const inFog = e => (hz().fog||[]).some(f=>dist(e.x,e.y,f.x,f.y)<f.r);
// Can a hero with these stats target this enemy? Invisible foes and foes in fog need `sees`.
const canSee = (e,st) => st.sees || (e.lit && e.markT>0) || !(hasTrait(e,'invisible') || inFog(e));

// ===================== HEROES (TOWERS) =====================
function className(cls){
  if(!cls.length) return '';
  if(cls.length===1) return CLASSES[cls[0]].name;
  if(cls.length===2) return MULTICLASS_NAMES[cls.join('+')] || 'Multiclass';
  return cls.length===3 ? MULTI_3 : MULTI_4;
}
const towerName = t => `${SPECIES[t.sp].name}${t.cls.length?' '+className(t.cls):''}`;
const tColor = t => t.cls.length ? CLASSES[t.cls[0]].color : SPECIES[t.sp].color;

// Species sets base stats. Each class contributes its own DPS (species base x class muls);
// multiclass heroes average fire rate, sum class DPS, gain a synergy bonus, and keep every effect.
// Abilities then modify the result. Cleric auras from other heroes apply last.
// One modifier vocabulary for abilities and boons: add adds (from 0), mul multiplies an existing stat.
function applyMods(st, m){
  for(const [s,v] of Object.entries(m.add||{})) st[s]=(st[s]||0)+v;
  for(const [s,v] of Object.entries(m.mul||{})) if(st[s]) st[s]*=v;
}
// A class ability's damage and speed bonus counts for that class's share of the hero, so a hero with n classes gets 1/n of it.
// Without this every merge multiplied the whole hero by the newcomer's abilities (x3.7 damage with four classes).
function abilityFor(t, a){
  const n=t.cls.length; if(n<2 || !a.cls || !a.mul) return a;
  const mul={...a.mul}; for(const k of ['dmg','rate']) if(mul[k]) mul[k]=1+(mul[k]-1)/n;
  return {...a, mul};
}
const levelMul = lv => 1+0.3*(lv-1);   // damage by level
function towerStats(t, noAura){
  const sp=SPECIES[t.sp], cls=t.cls.map(k=>CLASSES[k]), list=cls.length?cls:[{}];
  const multi=cls.length>1, lvl=levelMul(t.level);
  const rate=sp.rate*list.reduce((a,c)=>a+(c.rateMul||1),0)/list.length;
  let dps=0; for(const c of list) dps+=sp.dmg*(c.dmgMul||1)/(sp.rate*(c.rateMul||1));
  const synergy=SYNERGY[cls.length]||1;
  const st={ rate, dmg:dps*rate*synergy*lvl,
    range:sp.range*(1+(yearOn()?YEAR_REACH.level:RANGE_PER_LEVEL)*(t.level-1))*(multi?1.1:1)*S.region.rangeMult*(mut().rangeMul||1)*(S.tale?.range||1),
    crit:sp.crit||0, pierce:sp.pierce||0, rallyR:GIFT.rallyR,
    hp:sp.hp*list.reduce((a,c)=>a+(c.hpMul||1),0)/list.length*(1+HERO_HP.perClass*(list.length-1))*(1+HERO_HP.perLevel*(t.level-1)) };
  applyMods(st,{add:sp.gift}); for(const k of t.kin||[]) applyMods(st,SPECIES[k].kin);
  for(const c of cls){
    if(c.slow)   st.slow=multi?0.45:c.slow;
    if(c.splash) st.splash=c.splash*(multi?1.2:1);
    if(c.chain)  st.chain=c.chain+(multi?1:0);
    if(c.aura){  st.auraR=c.aura.r; st.auraDmg=c.aura.dmg; }
  }
  for(const k of t.abil) applyMods(st,abilityFor(t,ABILITIES[k]));
  const pk=MULTICLASS_PERKS[perkOf(t)]; if(pk) applyMods(st,pk);
  let potSees=false;
  for(const nd of potNodes(t)){ applyMods(st,nd); if(nd.sees) potSees=true; }
  const asc=ASCENSION[t.rank|0]; if(asc?.mul) st.dmg*=asc.mul;
  st.terrain=terrainHere(t.x,t.y).map(f=>f.kind); for(const k of st.terrain) applyMods(st,TERRAIN_KINDS[k]);
  for(const [k,n] of Object.entries(G.side?.boons||{})){ const b=BOONS[k];   // expedition boons
    if((b.cls && !t.cls.includes(b.cls)) || (b.sp && b.sp!==t.sp)) continue;
    for(let i=0;i<n;i++) applyMods(st,b); }
  if(S.region.mods) applyMods(st,S.region.mods);
  if(yearOn() && st.range>YEAR_REACH.full) st.range=YEAR_REACH.full+(st.range-YEAR_REACH.full)*YEAR_REACH.past;
  if(t.who && G.year?.hold?.id===t.who) st.dmg*=G.year.hold.mul;   // the one who holds the bridge fights for all of them
  if(st.splash) st.splash=Math.min(SPLASH_MAX,st.splash)*S.region.splashMult;
  if(!noAura){
    let best=0, by=null, haste=0, cap=null, boost=0;
    for(const o of S.towers){ if(o===t || t.skip?.includes(o) || o.downT>0 || !(o.cls.includes('cleric') || rallies(o))) continue;
      const os=towerStats(o,true), d=dist(o.x,o.y,t.x,t.y);
      if(d<=os.auraR && os.auraDmg>best){ best=os.auraDmg; by=o; }
      if(d<=os.rallyR){ if(os.rally>haste){ haste=os.rally; cap=o; } boost=Math.max(boost,os.rallyDmg||0); } }
    if(best){ st.dmg*=1+best; st.blessed=best; st.blessedBy=by; }
    if(haste){ st.rate/=1+haste; st.dmg*=1+boost; st.rallied=haste; st.rallyGain=(1+haste)*(1+boost)-1; st.ralliedBy=cap; }
  }
  st.traitMul={...(sp.traitMul||{})}; for(const [k,m] of Object.entries(pk?.traitMul||{})) st.traitMul[k]=(st.traitMul[k]||1)*m;
  st.hidden=!!sp.hidden && !st.draws && !cls.some(c=>c.guard);
  st.sees=!!(sp.sees || potSees || pk?.sees || st.blessed || t.cls.includes('cleric') || t.abil.some(k=>ABILITIES[k].sees));
  return st;
}
const rallies = t => !!(SPECIES[t.sp].gift.rally || t.kin?.some(k=>SPECIES[k].kin.add.rally) || t.pot?.banner);   // has a rally of its own
const againP = st => st.crit && st.again ? Math.min(st.again, GIFT.againMax/st.crit) : 0;   // chance a crit strikes again
const upCost  = t => Math.round(t.baseCost*0.5*t.level*(1+TRAIN_LATE*Math.max(0,t.level-6))*(1-(SPECIES[t.sp].upDiscount||0))*(1-R('trainCost'))*lateCost(t));
// Ascension and Potential helpers. t.rank = index into ASCENSION, t.pot = {route: nodes bought}, t.ins = unspent Insight.
const rankOf = t => ASCENSION[Math.min(ASCENSION.length-1, t.rank|0)];
const levelCap = t => rankOf(t).cap;
const nextRank = t => ASCENSION[(t.rank|0)+1]||null;
const canAscend = t => t.level>=levelCap(t) && !!nextRank(t);
// Sigils a hero has cost: the sum it paid (t.sig), or today's prices for a hero that never recorded one.
const sigilsSpent = t => Number.isFinite(t.sig) ? t.sig : ASCENSION.slice(1,(t.rank|0)+1).reduce((a,r)=>a+r.sigils,0);
const potNodes = t => Object.entries(t.pot||{}).flatMap(([r,n])=>POTENTIAL[r]?POTENTIAL[r].nodes.slice(0,n):[]);
// The routes on a hero's board: its species' four, then any other it has nodes in (learned by a hero it merged with, or
// bought before 2026-12-24, when every species had the same four). Those stay open to the end.
const boardOf = t => { const own=SPECIES[t.sp].routes; return [...own, ...Object.keys(POTENTIAL).filter(r=>!own.includes(r) && t.pot?.[r]>0)]; };
const potOpen = t => (t.rank|0)+1;   // nodes per route the hero's rank allows
// A hero follows POTENTIAL_PATHS paths. The first node of any path is a taste, open to all; a second node commits to it. A hero from an older
// save may have gone further on more of them: the furthest two are followed, the rest keep what they have but grow no more (fromBefore()).
const begun = t => boardOf(t).filter(r=>t.pot?.[r]>1).sort((a,b)=>t.pot[b]-t.pot[a]);
const followed = t => begun(t).slice(0,POTENTIAL_PATHS), fromBefore = t => begun(t).slice(POTENTIAL_PATHS);
const pathShut = (t,r) => (t.pot?.[r]|0)>0 && !followed(t).includes(r) && begun(t).length>=POTENTIAL_PATHS;   // both paths are chosen, and this is not one of them
const canBuyNode = (t,r) => { const n=t.pot?.[r]|0; return n<potOpen(t) && n<POTENTIAL[r].nodes.length && !pathShut(t,r) && (t.ins|0)>=POTENTIAL_COST[n]; };
// What a path gives this hero now, in words: the first three things in PATH_SAYS its nodes change.
function pathNow(t,r,st=towerStats(t)){
  const sum={}, mul={}; for(const nd of POTENTIAL[r].nodes.slice(0,t.pot?.[r]|0)){ for(const [k,v] of Object.entries(nd.add||{})) sum[k]=(sum[k]||0)+v; for(const [k,v] of Object.entries(nd.mul||{})) mul[k]=(mul[k]||1)*v; }
  return PATH_SAYS.filter(([k])=>sum[k]||mul[k]).slice(0,3).map(([k,say])=>say(Math.round((k==='rate'?1/mul.rate-1:mul[k]?mul[k]-1:sum[k])*100),st)).join(', '); }
// Back to the first node of a path, for all the Insight spent past it. Free between waves, like ability swaps.
function leavePath(t,r){
  const n=t.pot?.[r]|0, no=w=>(msg(w),w); if(n<2) return no(`${t.look.name} does not follow that path`);
  if(S.waveActive) return no('Paths can change between waves');
  const back=POTENTIAL_COST.slice(1,n).reduce((a,c)=>a+c,0); t.pot={...t.pot, [r]:1}; t.ins=(t.ins|0)+back;
  emit('pathLeft',{t,r,back}); return true;
}
// What an answer at the fire is worth to a hero: a share of the next node on its way (INSIGHT.talk / talkAll).
function talkPay(t,share){ const L=followed(t).length?followed(t):boardOf(t), c=L.map(r=>t.pot?.[r]|0).filter(n=>n<POTENTIAL_COST.length).map(n=>POTENTIAL_COST[n]); return Math.ceil((c.length?Math.min(...c):POTENTIAL_COST.at(-1))*share); }
function gainInsight(t,n){ if(t && n) t.ins=(t.ins||0)+n; }
// In the Thousandth Year gold stands in for sigils you have not earned yet, so there is always something to put it into. Each one costs more than the last;
// how many a book has sold is counted on the heroes (t.bought), so a retry gives them back with everything else.
const SIGIL_PRICE = { base:300, step:100 };
const sigilsBought = () => S.towers.reduce((a,t)=>a+(t.bought|0),0);
const sigilsShort = t => { const nx=nextRank(t); return nx&&yearOn()?Math.max(0,nx.sigils-(G.sigils|0)):0; };
const sigilPrice = n => { let c=0; for(let i=0,b=sigilsBought();i<n;i++) c+=SIGIL_PRICE.base+SIGIL_PRICE.step*(b+i); return c; };
const ascGold = t => (nextRank(t)?.gold||0)+sigilPrice(sigilsShort(t));
// What the next rank asks for, in the order a player meets it: the sheet's checklist and the Ascend button read this.
const ascNeeds = t => { const nx=nextRank(t); return nx?[
  {k:'level',  icon:'star',  name:'Level',  have:t.level,      need:levelCap(t)},
  {k:'sigils', icon:'sigil', name:'Sigils', have:G.sigils|0,   need:nx.sigils-sigilsShort(t), short:sigilsShort(t)},
  {k:'gold',   icon:'coin',  name:'Gold',   have:Math.floor(S.gold), need:ascGold(t)}]:[]; };
// Side modes play by short flat rules (one merge price, no Ascension); a practice lesson teaches the campaign's own.
const questOn = () => G.side?.mode==='quest';   // a quest from the notice board (quests.js): a side mode with the campaign's own heroes and rules
const sideRules = () => !!G.side && !questOn();
const flatRules = () => sideRules() && G.side.mode!=='lesson';
const wavesHere = () => questOn() ? QUEST.waves : WAVES_PER_REGION;
const notHere = () => questOn() && (msg('Your heroes fight as they are here. Training waits at home.'), true);
const ascReady = t => !flatRules() && !!nextRank(t) && ascNeeds(t).every(n=>n.have>=n.need);
function buyNode(t,r){   // true, or the reason it can't (also shown in the message bar)
  const n=t.pot?.[r]||0, route=POTENTIAL[r], no=w=>(msg(w),w); if(!route || n>=route.nodes.length) return no('That route is complete');
  if(!boardOf(t).includes(r)) return no(`${route.name} is not on ${t.look.name}'s board`);
  if(n>=potOpen(t)) return no(`${t.look.name} must ascend to ${ASCENSION[n].name} to open this node`);
  if(pathShut(t,r)) return no(`${t.look.name} follows ${followed(t).map(k=>POTENTIAL[k].name).join(' and ')}. Leave one of them to follow ${route.name}.`);
  const c=POTENTIAL_COST[n]; if((t.ins||0)<c) return no(`Needs ${c}{orb} Insight (has ${t.ins|0}). Heroes earn Insight by fighting.`);
  t.ins-=c; t.pot={...(t.pot||{}), [r]:n+1}; emit('potential',{t, r, n:n+1});
  msg(`${t.look.name}: ${route.name} ${n+1} unlocked (${route.nodes[n].blurb}).`); saveGame(); return true;
}
function ascend(t){ if(notHere()) return false;
  const nx=nextRank(t); if(!nx) return false;
  if(flatRules()){ msg('Ascension is for campaign heroes'); return false; }
  if(t.level<levelCap(t)){ msg(`Train ${t.look.name} to Lv${levelCap(t)} first`); return false; }
  const miss=sigilsShort(t), cost=ascGold(t); if((G.sigils|0)<nx.sigils-miss){ msg(`Needs ${nx.sigils}{sigil} (you have ${G.sigils|0}). Clear regions to earn sigils.`); return false; }
  if(S.gold<cost){ msg(`Needs ${cost}{coin}`); return false; }
  const before=dps(towerStats(t));
  t.sig=sigilsSpent(t)+nx.sigils-miss; G.sigils-=nx.sigils-miss; if(miss) t.bought=(t.bought|0)+miss; S.gold-=cost; t.spent+=nx.gold; t.rank=(t.rank|0)+1;
  burst(t.x,t.y,nx.color,22); S.fx.push({k:'ring',x:t.x,y:t.y,r:56,c:nx.color,t:0.6,m:0.6});
  emit('ascend',{t, rank:nx, before, after:dps(towerStats(t))});   // the ascension scene plays from this (ui.js)
  msg(`${t.look.name} ascends to ${nx.name}! Level cap ${nx.cap}, +${Math.round((nx.mul-1)*100)}% damage, each path goes a step further.${nx.form?' '+nx.form:''}`);
  saveGame(); return true;
}
const partyCapAt = n => Math.min(PARTY.max, PARTY.base + Math.floor(n/PARTY.every));   // n = regions cleared, over every phase
const partyCap = () => yearCtx() ? 4+(G.year?.guest?1:0) : lessonOn() ? S.towers.length : G.side ? PARTY.side : partyCapAt((G.phase-1)*REGIONS.length + S.regionIdx);
const newSlot = (n=(G.phase-1)*REGIONS.length+S.regionIdx) => !yearOn() && n>0 && partyCapAt(n)>partyCapAt(n-1) ? partyCapAt(n) : 0;   // the party limit if it grew on reaching this region, else 0
const fortScale = () => 1 + (globalWave(Math.max(1,S.wave+(S.waveActive?0:1)))-1)/8;   // +1x per region of the campaign
const fortCost = k => freePiece(k) ? 0 : Math.round(FORTS[k].cost*(1+(fortScale()-1)*(FORTS[k].grow??1))*(S.tale?.forts||1));
const partyFull = () => S.towers.length >= partyCap();
const placeCost = sp => drillOn() ? 0 : Math.round(SPECIES[sp].cost*(1-R('placeCost')));
const mergeRule = n => flatRules() ? SIDE_MERGE : (yearOn()?YEAR_CHORDS:MERGE_RULES)[Math.max(2,Math.min(5,n))];   // n = classes after the merge
const mergeCount = (a,b) => yearCtx() ? a.cls.length+1 : fusedCls(a,b).length;   // classes a will have: a chord adds one at a time (year.js)
const mergeLevel = (a,b) => mergeRule(mergeCount(a,b)).level;   // both heroes need it
const fuseCost  = (a,b) => Math.round(mergeRule(mergeCount(a,b)).gold*(1-R('fuseCost')));
const fuseRange = () => FUSE_RANGE*(1+R('fuseRange'));
const powerCd   = k => +(powersNow()[k].cd*(1-R('powerCd'))).toFixed(1);
const sellVal = t => Math.round(t.spent*0.7);
// Tap target for a hero: the whole drawn figure (it stands ~50 above its base and is drawn 1.3x), not just the base.
// The nearest figure centre wins when two overlap. HERO_HIT is in world units; on small screens it grows so the
// target never drops under ~40 CSS px tall.
const HERO_HIT = { w:24, up:56, down:20 };
const towerAt = (x,y) => { const k=Math.max(1,18/(HERO_HIT.w*(view.s||1)));
  let best=null, bd=Infinity;
  for(const t of S.towers){ const dx=x-t.x, dy=y-t.y;
    if(Math.abs(dx)>HERO_HIT.w*k || dy<-HERO_HIT.up*k || dy>HERO_HIT.down*k) continue;
    const d=Math.hypot(dx,dy+16); if(d<bd){ bd=d; best=t; } }
  return best; };
const dps     = st => st.dmg/st.rate*(1+(st.crit||0)*(1+(st.critX||0)))/(1-(st.crit||0)*againP(st));
function fxText(st){ const fx=[];
  if(st.slow) fx.push(`slows ${Math.round((1-st.slow)*100)}%`); if(st.splash) fx.push('splash');
  if(st.chain) fx.push(`chains ×${st.chain}`); if(st.auraR) fx.push(`aura +${Math.round(st.auraDmg*100)}%`);
  if(st.crit) fx.push(`${Math.round(st.crit*100)}% crit`); if(st.pierce) fx.push(`pierce ${st.pierce}`);
  if(st.rally) fx.push(`rally +${Math.round(st.rally*100)}%`); if(st.far) fx.push(`up to +${Math.round(st.far*100)}% from afar`);
  if(st.stun) fx.push(`staggers ${+st.stun.toFixed(2)} s`); if(st.mark) fx.push(`marks +${Math.round(st.mark*100)}%`);
  return fx.join(', '); }

const newUid = () => Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const tierIdx = t => { let i=0; RENOWN.tiers.forEach((r,j)=>{ if((t.renown||0)>=r.at) i=j; }); return i; };
const renownTier = t => RENOWN.tiers[tierIdx(t)];
const hasBadge = (t,b) => RENOWN.tiers.slice(0,tierIdx(t)+1).some(r=>r.badge===b);
// Cloaks earned by play: renown tiers (per hero) and daily-quest streaks (whole profile). need = the lock tooltip.
const lockedCloaks = () => [...RENOWN.tiers.flatMap(r=>(r.cloak||[]).map(c=>({c, title:r.title, need:`${r.title} (${r.at} renown)`, open:t=>(t.renown||0)>=r.at}))),
  ...DAILY.cloaks.map(d=>({c:d.c, title:d.title, need:`a ${d.at}-day daily quest streak`, open:()=>(P.daily?.bestStreak||0)>=d.at}))];
const cloakOpen = (t,c) => LOOKS.cloak.includes(c) || lockedCloaks().some(o=>o.c===c && o.open(t));
function syncRoster(){   // copy every hero on the field into the Hall of Legends, keeping the best renown
  if(G.side) return;   // side-mode heroes are one-offs
  for(const t of S.towers){ if(!t.uid) continue; const o=P.roster[t.uid];
    P.roster[t.uid]={ name:t.look.name, sp:t.sp, cls:[...t.cls], look:{...t.look}, phase:Math.max(G.phase,o?.phase||0),
      renown:Math.max(t.renown||0,o?.renown||0) }; }
  const keep=Object.entries(P.roster).sort((a,b)=>b[1].renown-a[1].renown).slice(0,RENOWN.hallMax);
  P.roster=Object.fromEntries(keep); saveProfile();
}
function addRenown(t,n){
  if(!t || !n || G.side) return; const before=tierIdx(t); t.renown=(t.renown||0)+n;
  if(tierIdx(t)>before) emit('renown',{t, tier:renownTier(t)});
}

function newLook(sp){ return { name:pick(NAMES), skin:pick(LOOKS.skin.slice(0,5)), hair:pick(LOOKS.hair),
  cloak:pick(LOOKS.cloak), eyes:pick(LOOKS.eyes.slice(0,6)), style:sp==='dwarf'?'braids':pick(LOOKS.style) }; }

function tryPlace(x,y){
  if(cardShut(G.build)) return; const who=yearCtx()?yearFour()[G.build]:null;   // the story's hero of this species (year.js)
  const mc=mcWaiting()?G.mc:null; if(mc) G.build=mc.sp;   // your main character comes first; their cost is already paid (newCampaign)
  const sp=SPECIES[G.build];
  if(x<16||x>W-16||y<16||y>H-16) return;
  if(onPath(x,y,30)) return msg('Can\'t build on the road');
  const blk=blockAt(x,y,10); if(blk) return msg(`Can't build in ${HAZARD_KINDS[blk.kind].name}`);
  if(thicketAt(x,y,6)) return msg('Can\'t build in the thicket');
  if(S.towers.some(t=>dist(x,y,t.x,t.y)<32)) return msg('Too close to another hero');
  if(partyFull()) return msg(partyFullSays());
  const cost=placeCost(G.build);
  if(!mc && S.gold<cost) return msg(`Need ${cost}{coin} for a ${sp.name}`);
  if(!mc) S.gold-=cost;
  const t=newHero(G.build,x,y,{ cost, mc, who });
  S.towers.push(t);
  burst(x,y,sp.color,8); emit('place',{t});
  msg(who?`${t.look.name}${who.cls?` of ${who.land}`:''} takes the post. ${who.cls?`${THRUM[who.cls]}: `:''}${who.say}.`:`${t.look.name} the ${sp.name} joins. ${sp.trait}`);
  return true;
}

const newHero = (sp,x,y,{ cost=placeCost(sp), mc, who }={}) => ({ x,y,sp,target:'first',cls:[],abil:[],level:1,baseCost:cost,spent:cost,cd:0,shot:0,look:mc?{...mc.look}:who?yearLook(who.id):newLook(sp),
  uid:mc?mc.uid:newUid(), renown:0, rank:0, pot:{}, ins:0, ...(who?{ who:who.id, cls:who.cls?[who.cls]:[] }:{}) });

const unlocks = () => yearOn() ? YEAR_UNLOCKS : UNLOCKS;
// What a hero picks on reaching a level. One who began under the older levels may be a pick ahead: in the Thousandth Year it waits until the levels catch up.
const pickAt = (t,lv) => { const u=unlocks()[lv]; return u==='ability' && yearOn() && t.abil.length>=abilityUnlocks(lv) ? undefined : u; };
function train(t){ if(notHere()) return;
  if(t.level>=levelCap(t)) return canAscend(t) ? openSheet(t,'asc') : undefined;   // at the cap the Growth tab holds Ascend
  const c=upCost(t); if(S.gold<c) return msg(`Need ${c}{coin}`);
  S.gold-=c; t.spent+=c; t.level++; burst(t.x,t.y,'#ffd27a',10); emit('level',{t});
  const u=pickAt(t,t.level);
  if(u==='class' && !t.cls.length && !t.who) return chooseClass(t);
  if(u==='ability') return chooseAbility(t);
  describe(t);
}

// Multiclass: both heroes need a class and together they must add a new one.
const fusedCls = (a,b) => [...new Set([...a.cls,...b.cls])].sort();
const mergeAdds = (a,b) => a!==b && a.cls.length>0 && b.cls.length>0 && (yearCtx() ? chordsOpen() && chordGives(a,b).length>0 : fusedCls(a,b).length>Math.max(a.cls.length,b.cls.length));   // in the story a learns from b, so the order counts (year.js)
const mergeFit  = (a,b) => mergeAdds(a,b) && (drillOn() || Math.min(a.level,b.level)>=mergeLevel(a,b));   // classes and levels are right
// Between waves heroes move freely, so distance doesn't matter; during a wave the two must stand close.
const inReach   = (a,b) => drillOn() || !S.waveActive || dist(a.x,a.y,b.x,b.y)<=fuseRange();
const canFuse   = (a,b) => !questOn() && mergeFit(a,b) && inReach(a,b);
const mergeReady = () => S.towers.some(a=>S.towers.some(b=>mergeFit(a,b)));
// Pairs of classed heroes who could become one hero of two or more classes, nearest to ready first.
const mergePairs = () => S.towers.flatMap((a,i)=>S.towers.slice(i+1).filter(b=>mergeAdds(a,b)).map(b=>isMC(b)?[b,a]:[a,b]))
  .sort((p,q)=>mergeLevel(...p)-mergeLevel(...q) || Math.min(q[0].level,q[1].level)-Math.min(p[0].level,p[1].level));
// The hero to put sigils into: one who can ascend first, else the strongest.
const growthPick = () => [...S.towers].sort((a,b)=>ascReady(b)-ascReady(a) || canAscend(b)-canAscend(a) || dps(towerStats(b))-dps(towerStats(a)))[0]||null;
const newPage = cls => !lessonOn() && !P.codex[codexKey(cls)];   // practice never spoils a codex find
const partnersOf = t => S.towers.filter(o=>canFuse(t,o) && S.gold>=fuseCost(t,o));   // heroes t could merge with right now
function whyNoFuse(a,b){   // what stops these two from merging, as a sentence
  if(questOn()) return 'Chords wait until you are home';
  if(yearOn()){ const lv=mergeAdds(a,b)&&mergeLevel(a,b), low=[a,b].filter(t=>t.level<lv); return !chordsOpen()?'Only the egg teaches here: one thrum after each region.':!lv?`${a.look.name} already has everything ${b.look.name} can teach`:low.length?`This chord needs both at Lv${lv}: ${low.map(t=>`${t.look.name} is Lv${t.level}`).join(', ')}`:'Too far apart. During a wave, heroes must stand close to make a chord.'; }
  if(!a.cls.length||!b.cls.length) return `Both heroes need a class (Lv3) and Lv${mergeRule(2).level} to multiclass`;
  if(!mergeAdds(a,b)) return 'Multiclassing needs a new class';
  const lv=mergeLevel(a,b), low=[a,b].filter(t=>t.level<lv);
  if(low.length) return `${className(fusedCls(a,b))} needs both heroes at Lv${lv}: ${low.map(t=>`${t.look.name} is Lv${t.level}`).join(', ')}`;
  return 'Too far apart. During a wave, heroes must stand close to multiclass.';
}
// The merged hero keeps the higher rank and the better of each Potential route; Insight spent on the nodes that
// don't carry over comes back, on top of both heroes' unspent Insight. It follows two paths like anyone else: the furthest ones, unless the
// lead brings more from an older save. Every other path either had begun stays on the board at its first node, so the choice is open.
const potSpent = pot => Object.values(pot||{}).reduce((a,n)=>a+POTENTIAL_COST.slice(0,n).reduce((x,y)=>x+y,0),0);
function fusedHero(a,b){
  const pot=Object.fromEntries(Object.keys(POTENTIAL).map(r=>[r,Math.max(a.pot?.[r]|0,b.pot?.[r]|0)]).filter(([,n])=>n));
  const far=Object.keys(pot).filter(r=>pot[r]>1).sort((x,y)=>pot[y]-pot[x]||(a.pot?.[y]|0)-(a.pot?.[x]|0)), old=begun(a); for(const r of far) if(old.length>POTENTIAL_PATHS?!old.includes(r):far.indexOf(r)>=POTENTIAL_PATHS) pot[r]=1;
  const kin=[...new Set([...(a.kin||[]), b.sp, ...(b.kin||[])])].filter(k=>k!==a.sp);   // a leads and keeps its species; the others' gifts come along, weaker
  const cls=fusedCls(a,b), perk=perkOf(a)||perkOf(b)||(cls.length===2?cls.join('+'):null);
  return {...a, skip:[a,b], cls, perk, kin, abil:[...new Set([...a.abil,...b.abil])], level:Math.max(a.level,b.level),
    rank:Math.max(a.rank|0,b.rank|0), pot, ins:(a.ins|0)+(b.ins|0)+potSpent(a.pot)+potSpent(b.pot)-potSpent(pot)};
}

// a leads: it keeps its name, species and look. The merged hero stands at spot (a's own place by default).
function tryFuse(a,b,spot){
  if(yearCtx()) return doChord(a,b);
  if(isMC(b)) [a,b]=[b,a];   // the main character always keeps their name and look
  if(!canFuse(a,b)) return msg(whyNoFuse(a,b));
  const fc=fuseCost(a,b);
  if(S.gold<fc) return msg(`Multiclassing costs ${fc}{coin}`);
  S.gold-=fc;
  const h=fusedHero(a,b), from=[{...a},{...b}], before=dps(towerStats(a))+dps(towerStats(b)), fresh=newPage(h.cls);   // for the merge scene
  const sigs=[sigilsSpent(a),sigilsSpent(b)]; a.sig=(b.rank|0)>(a.rank|0)?sigs[1]:(a.rank|0)>(b.rank|0)?sigs[0]:Math.max(...sigs);
  if(!G.side) G.sigils=(G.sigils|0)+sigs[0]+sigs[1]-a.sig;   // the lower rank's sigils come back
  a.cls=h.cls; a.perk=h.perk; a.kin=h.kin; a.abil=h.abil; a.level=h.level; a.rank=h.rank; a.pot=h.pot; a.ins=h.ins; a.spent+=b.spent+fc; a.baseCost+=b.baseCost;
  mergeTally(a,b);
  a.charge={...(b.charge||{}), ...(a.charge||{})};   // the new class keeps the charge it brought
  addRenown(a, b.renown||0); if(b.uid) delete P.roster[b.uid];   // b's deeds join a's legend
  S.towers=S.towers.filter(t=>t!==b); S.selected=a;
  if(spot) [a.x,a.y]=spot;
  for(const k of a.cls) burst(a.x,a.y,CLASSES[k].color,14);
  S.fx.push({k:'ring',x:a.x,y:a.y,r:40,c:'#ffffff',t:0.4,m:0.4},{k:'pillar',x:a.x,y:a.y,cs:a.cls.map(k=>CLASSES[k].color),t:1.1,m:1.1});
  msg(`${a.look.name} is now a ${towerName(a)}! (${b.look.name} joined the party)`);
  emit('fuse',{t:a, from, before, after:dps(towerStats(a)), fresh});
}

// ===================== BATTLE STATS =====================
// Every hero keeps a tally of what it did (keys of BATTLE_STATS, plus kills): t.tally.w for the current wave, .r for the
// region. S.field is the same for spells and traps, which belong to no hero. Bookkeeping only: nothing in combat reads it.
const newTally = () => ({w:{}, r:{}});
function credit(h,k,n){ if(!(n>0)) return; const T=(h||S.field).tally||=newTally(); T.w[k]=(T.w[k]||0)+n; T.r[k]=(T.r[k]||0)+n; }
function mergeTally(a,b){ for(const s of ['w','r']) for(const [k,n] of Object.entries(b.tally?.[s]||{})) ((a.tally||=newTally())[s])[k]=(a.tally[s][k]||0)+n; }
const cleanTally = d => Object.fromEntries([...Object.keys(BATTLE_STATS),'kills'].map(k=>[k,num(d?.[k],0,1e300,0)]).filter(([,n])=>n));
function battleSummary(scope){   // scope 'w' (wave) or 'r' (region): the columns in play, their best and total, heroes by damage
  const rows=S.towers.map(t=>({t, v:t.tally?.[scope]||{}})).sort((a,b)=>(b.v.dmg||0)-(a.v.dmg||0)), field=S.field.tally?.[scope]||{};
  const cols=Object.keys(BATTLE_STATS).filter(k=>rows.some(r=>r.v[k]>0)), of=k=>rows.map(r=>r.v[k]||0);
  return { rows, field, cols, max:Object.fromEntries(cols.map(k=>[k,Math.max(...of(k))])), total:Object.fromEntries(cols.map(k=>[k,of(k).reduce((a,n)=>a+n,0)])) };
}
// ===================== COMBAT =====================
// The hero whose slow is on a foe gets the credit for the time it costs (see update()).
function slowBy(e,st){ e.slowF=st.slow; e.slowT=1.5; e.slowBy=st.src; }
function creditDamage(st,n,e){ credit(st.src,'dmg',n); if(st.blessedBy) credit(st.blessedBy,'aid',n*st.blessed/(1+st.blessed));
  if(st.ralliedBy) credit(st.ralliedBy,'aid',n*st.rallyGain/(1+st.rallyGain));
  if(e.markT>0 && e.markBy!==st.src) credit(e.markBy,'aid',n*e.mark/(1+e.mark)); }
function markBy(e,st){ if(!(e.markT>0) || st.mark>=e.mark){ e.mark=st.mark; e.markBy=st.src; e.markT=GIFT.markFor; } if(st.lit) e.lit=true; }
// A Dwarf's heavy blow: the target (or everyone within quake) stops for a moment, then can't be staggered again for a while.
const stopFoe = (t,e,s) => { if(e.stagT>0) return; e.stunT=s*(e.role==='boss'?GIFT.boss:1); e.stunBy=t; e.stagT=e.stunT+GIFT.rest; };
function stagger(t,st,x,y,target){
  for(const e of S.enemies){ if(e.dead || e.stagT>0 || !(e===target || (st.quake && dist(e.x,e.y,x,y)<=st.quake))) continue;
    stopFoe(t,e,st.stun); }
  if(st.quake) S.fx.push({k:'ring',x,y,r:st.quake,c:SPECIES.dwarf.color,t:0.35,m:0.35});
}
const isBig = e => e.role==='tank' || e.role==='boss' || hasTrait(e,'outrider');
function hit(e,dmg,st,dtype){
  if(e.dead) return;
  if(e.weak.includes(dtype)) dmg*=WEAK_MULT; else if(e.resist.includes(dtype)) dmg*=RESIST_MULT;
  if(e.markT>0) dmg*=1+e.mark;
  if(st.exploit && (e.slowT>0 || e.rootT>0 || e.stunT>0)) dmg*=1+st.exploit;
  if(st.big && isBig(e)) dmg*=1+st.big;
  if(st.mark) markBy(e,st);
  for(const k of e.traits||[]) if(k!=='shield') dmg*=(st.traitMul&&st.traitMul[k])||1;
  if(e.shield>0){   // shields soak damage first; some damage breaks them faster
    const brk=(TRAITS.shield.breakBy[dtype]||1)*((st.traitMul&&st.traitMul.shield)||1), soak=Math.min(e.shield,dmg*brk);
    creditDamage(st,soak,e); e.shield-=soak; dmg-=soak/brk; if(e.shield<=0) emit('shieldBreak',{e});
    if(dmg<=0){ if(st.slow) slowBy(e,st); return; }
  }
  const armor=Math.max(0,e.armor-(st.pierce||0)), dealt=Math.max(dmg*0.25, dmg-armor);
  creditDamage(st,Math.min(dealt,Math.max(0,e.hp)),e);   // overkill doesn't count
  e.hp-=dealt;
  if(st.finish && e.role!=='boss' && e.hp<e.maxHp*st.finish) e.hp=0;
  if(st.slow) slowBy(e,st);
  if(e.hp<=0){ e.dead=true; credit(st.src,'kills',1); S.gold+=e.reward; burst(e.x,e.y,e.color,10); emit('kill',{e, t:st.src});
    if(hasTrait(e,'split')) for(let i=0;i<TRAITS.split.splitInto;i++){   // children appear where it fell
      const c=spawn({role:'swarm', n:e.n}); c.d=Math.max(0,e.d-6-i*8); [c.x,c.y]=posAt(c.d); } }
}
function fire(t,st,target){
  const ck=t.cls.length?t.cls[t.shot++ % t.cls.length]:null;
  const col=ck?CLASSES[ck].color:SPECIES[t.sp].color, dtype=ck?CLASSES[ck].dtype:'physical';
  S.fx.push({k:'shot',x1:t.x,y1:t.y-14,x2:target.x,y2:target.y-target.r,c:col,d:dtype,t:0.16,m:0.16,w:t.cls.length>1?4:2.5});
  t.fireAt=S.time; t.face=target.x<t.x?-1:1; emit('shot',{dtype});
  let dmg=st.dmg;
  if(st.far) dmg*=1+st.far*Math.max(0,Math.min(1,(dist(t.x,t.y,target.x,target.y)/st.range-GIFT.near)/(1-GIFT.near)));
  if(st.opener && target.hp>=target.maxHp && !(target.shield<target.maxShield)) dmg*=1+st.opener;
  if(st.crit && S.crand()<st.crit){ dmg*=2+(st.critX||0); S.fx.push({k:'d20',x:target.x,y:target.y-16,t:0.8,m:0.8}); emit('crit');
    if(st.again && S.crand()<againP(st)){ t.cd=0.08; S.fx.push({k:'txt',x:t.x,y:t.y-46,s:'{clover}',c:'#c9f08a',t:0.6,m:0.6}); } }
  const tx=target.x, ty=target.y, side=SPREAD[t.cls.length]||1;
  st.src=t;   // kill credit for renown
  chargeSkills(t,ck,st);
  hit(target,dmg,st,dtype);
  if(st.stun && (t.blows=(t.blows||0)+1)>=GIFT.blows){ t.blows=0; stagger(t,st,tx,ty,target); }
  if(target.dead && Math.random()<0.5) comicWord(tx,ty,pick(COMIC[dtype]||COMIC.physical),col);
  if(st.splash){
    S.fx.push({k:'ring',x:tx,y:ty,r:st.splash,c:col,t:0.3,m:0.3});
    if(Math.random()<0.4) comicWord(tx,ty,'BOOM!',col);
    for(const o of S.enemies) if(o!==target && dist(o.x,o.y,tx,ty)<st.splash) hit(o,dmg*0.5*side,st,dtype);
  }
  if(st.chain){
    const seen=new Set([target]); let cx=tx, cy=ty;
    for(let i=0;i<st.chain;i++){
      let best=null, bd=85;
      for(const o of S.enemies){ if(o.dead||seen.has(o)||!canSee(o,st)) continue; const d=dist(o.x,o.y,cx,cy); if(d<bd){bd=d;best=o;} }
      if(!best) break;
      seen.add(best);
      S.fx.push({k:'shot',x1:cx,y1:cy,x2:best.x,y2:best.y,c:CLASSES.sorcerer.color,d:'lightning',t:0.15,m:0.15,w:1.5});
      cx=best.x; cy=best.y;
      hit(best,dmg*0.6*side,st,dtype);
    }
  }
}
// ===================== FOES FIGHT BACK =====================
// t.hurt = HP missing, t.downT = seconds until a fallen hero stands up. Neither is saved: a wave always starts with everyone fit.
const heroHp = t => towerStats(t,true).hp;
const leakCost = e => e.role==='boss' ? 5 : e.lives||1;   // lives lost when it reaches the exit
const foeStrikes = e => e.role==='boss' || hasTrait(e,'raider');
const foeDmg = e => FOE_ATTACK.dmg[e.role]*(1+FOE_ATTACK.perWave*(Math.min(sideRules()?Infinity:FOE_ATTACK.until,globalWave(e.n))-1));
const canStrike = (e,t) => !(t.downT>0) && dist(e.x,e.y,t.x,t.y)<=FOE_ATTACK.range[e.role] && !sightBlocked(t,e);
function healHero(t,n,by){ if(yearHold()) return; const got=Math.min(n,t.hurt||0); if(!(got>0)) return; t.hurt-=got; credit(by,'heal',got); }
function hurtHero(t,n){ if(yearHold()) return;   // on the bridge the wounds follow their own clock (stand.js)
  if(t.downT>0) return; const own=towerStats(t,true), max=own.hp; n*=1-(own.ward||0); const got=Math.min(n,max-(t.hurt||0));
  t.hurt=(t.hurt||0)+got; t.hurtAt=S.time; if(got>0){ (t.tally||=newTally()); credit(t,'taken',got); }
  if(t.hurt<max-1e-9) return;
  t.downT=HERO_HP.down; t.surgeT=0; if(S.aar) S.aar.downs=(S.aar.downs||0)+1; emit('heroDown',{t});
}
function foeAttack(e,dt){
  if(e.rootT>0 || e.stunT>0 || (e.atkT-=dt*(e.slowT>0?e.slowF:1))>0) return;
  const guard=t=>{ if(t.cls.some(k=>CLASSES[k].guard)) return 0; const st=towerStats(t,true); return st.draws?0:st.hidden?2:1; };   // who draws fire, then everyone, then the hidden
  const foes=S.towers.filter(t=>canStrike(e,t)).sort((a,b)=>guard(a)-guard(b)||dist(e.x,e.y,a.x,a.y)-dist(e.x,e.y,b.x,b.y)).slice(0,FOE_ATTACK.targets[e.role]||1);
  if(!foes.length){ e.atkT=0.2; return; }   // nobody in reach: look again soon
  e.atkT=FOE_ATTACK.every[e.role]; const n=foeDmg(e);
  for(const t of foes){ S.fx.push({k:'shot',x1:e.x,y1:e.y-e.r,x2:t.x,y2:t.y-16,c:'#e8402a',d:'physical',t:0.22,m:0.22,w:2.5}); hurtHero(t,n);
    const st=towerStats(t); if(st.thorns && !(t.downT>0) && !e.dead){ st.src=t; hit(e,st.dmg*st.thorns,st,'physical'); } }
  emit('foeShot',{e});
}
function updateHeroHealth(t,dt){   // false while the hero is down
  if(t.downT>0){ if((t.downT-=dt)>0) return false; t.downT=0; t.hurt=heroHp(t)*(1-HERO_HP.back); S.fx.push({k:'txt',x:t.x,y:t.y-46,s:'Back up!',c:'#bff0a0',t:1,m:1}); }
  if(t.cls.includes('cleric') && (t.healT=(t.healT??1)-dt)<=0){ t.healT=1; let r=0;   // once a second, everyone in the aura
    for(const o of S.towers) if(o.hurt>0 && !(o.downT>0)){ r||=towerStats(t,true).auraR; if(dist(o.x,o.y,t.x,t.y)<=r) healHero(o,heroHp(o)*HERO_HP.aura,t); } }
  return true;
}
// Keg throwers: they aim at a crowd of heroes, never at one who stands alone. S.kegs = the kegs in the air, { x, y, x0, y0, t, dmg }.
const kegsHere = () => yearOn() && !questOn();
const kegCount = gw => { const K=TRAITS.keg; return Math.max(1,(gw<K.full?K.few:K.n)-lossesHere()); };   // a first map to learn on, and one thrower less for each loss on the same map
const kegCrowd = (x,y,self) => S.towers.filter(o=>o!==self && !(o.downT>0) && dist(o.x,o.y,x,y)<=TRAITS.keg.r);   // who a keg at (x,y) would hit
function updateKegs(dt){
  const K=TRAITS.keg;
  for(const k of S.kegs) if((k.t-=dt)<=0){ const hit=kegCrowd(k.x,k.y);
    for(const t of hit){ hurtHero(t,k.dmg); if(t.downT>0){ if(S.aar) S.aar.kegs=(S.aar.kegs||0)+1; } else t.stunT=Math.max(t.stunT||0,K.stun); }
    S.fx.push({k:'ring',x:k.x,y:k.y,r:K.r,c:'#ff9a3a',t:0.6,m:0.6}); emit('keg',{x:k.x,y:k.y,hit}); }
  S.kegs=S.kegs.filter(k=>k.t>0);
  for(const e of S.enemies){ if(e.dead || !hasTrait(e,'keg') || e.rootT>0 || e.stunT>0 || (e.kegT=(e.kegT??K.first)-dt)>0) continue;
    let at=null, n=1; for(const t of S.towers){ if(t.downT>0 || dist(t.x,t.y,e.x,e.y)>K.range) continue; const c=kegCrowd(t.x,t.y).length; if(c>n){ n=c; at=t; } }
    if(!at){ e.kegT=0.4; continue; }   // nobody stands close to another: look again soon
    e.kegT=K.every; S.kegs.push({ x:at.x, y:at.y, x0:e.x, y0:e.y-e.r*2, t:K.fall, dmg:foeDmg(e)*K.dmg }); }
}
const mendAll = () => { for(const t of S.towers){ t.hurt=0; t.downT=0; } };

// ===================== CLASS SKILLS =====================
const skillsReady = t => t.cls.filter(k=>SKILLS[k] && (t.charge?.[k]||0)>=SKILLS[k].need);
function chargeSkills(t,ck,st){   // a multiclass hero's trades take turns: each attack charges the skill of the class that made it
  t.charge||={};
  if(!SKILLS[ck]) return; let n=1; if(st?.study){ t.learn=(t.learn||0)+st.study; const x=Math.floor(t.learn+1e-9); t.learn-=x; n+=x; }   // Humans learn faster
  addCharge(t,ck,n);
}
function addCharge(t,k,n){ const need=SKILLS[k].need, was=t.charge?.[k]||0; (t.charge||={})[k]=Math.min(need,was+n); if(was<need && was+n>=need) emit('skillReady',{t,k}); }
function skillBubbles(t){   // [{k, x, y, ready}] for every skill a hero has
  const ks=t.cls.filter(k=>SKILLS[k]);
  return ks.map((k,i)=>({k, x:t.x+(i-(ks.length-1)/2)*SKILL_BUBBLE.gap, y:t.y+SKILL_BUBBLE.dy, ready:(t.charge?.[k]||0)>=SKILLS[k].need}));
}
function skillTargets(t,st){   // visible enemies in range, best first by the hero's targeting priority
  const score=(TARGETING[t.target]||TARGETING.first).score;
  return S.enemies.filter(e=>!e.dead && dist(e.x,e.y,t.x,t.y)<=st.range && canSee(e,st) && !sightBlocked(t,e))
    .sort((a,b)=>score(b,t)-score(a,t));
}
function useSkill(t,k,auto){
  const sk=SKILLS[k], st=towerStats(t); if(!sk || S.state!=='play') return;
  if(t.downT>0) return msg(`${t.look.name} is down and can't use ${sk.name}`);
  if((t.charge?.[k]||0)<sk.need) return msg(`${sk.name} is charging (${t.charge?.[k]||0}/${sk.need} attacks)`);
  const foes=skillTargets(t,st); st.src=t;
  const col=CLASSES[k].color;
  if(k==='fighter'){ t.surgeT=sk.dur; burst(t.x,t.y,col,14); comicWord(t.x,t.y-30,'SURGE!',col); }
  else if(k==='wizard'){ const f=foes[0]; if(!f) return msg(`No enemy in range for ${sk.name}`);
    const fx=f.x, fy=f.y;
    S.fx.push({k:'shot',x1:t.x,y1:t.y-14,x2:fx,y2:fy,c:col,d:'fire',t:0.2,m:0.2,w:6});
    for(const e of [...S.enemies]) if(!e.dead && dist(e.x,e.y,fx,fy)<=sk.r) hit(e,st.dmg*sk.dmgMul,st,'fire');
    S.fx.push({k:'ring',x:fx,y:fy,r:sk.r,c:col,t:0.45,m:0.45}); burst(fx,fy,col,26); comicWord(fx,fy-10,'KABOOM!',col); }
  else if(k==='druid'){ const f=foes[0]; if(!f) return msg(`No enemy in range for ${sk.name}`);
    S.zones.push({x:f.x, y:f.y, r:sk.r, t:sk.dur, m:sk.dur, slow:sk.slow, tick:0, every:sk.tick, dmg:st.dmg*sk.dmgMul, st:{...st}, c:col});
    comicWord(f.x,f.y-10,'FREEZE!',col); }
  else if(k==='sorcerer'){ if(!foes.length) return msg(`No enemy in range for ${sk.name}`);
    let px=t.x, py=t.y-14;
    for(const e of foes.slice(0,sk.targets)){ S.fx.push({k:'shot',x1:px,y1:py,x2:e.x,y2:e.y,c:col,d:'lightning',t:0.25,m:0.25,w:3});
      px=e.x; py=e.y; hit(e,st.dmg*sk.dmgMul,st,'lightning'); }
    comicWord(t.x,t.y-34,'ZZZAP!',col); }
  else if(k==='cleric'){ const cap=S.heroic?HEROIC.lives:20;
    const hurt=S.towers.filter(o=>o.hurt>0);
    if(S.lives>=cap && !hurt.length) return msg(`Nobody is hurt and lives are full; ${sk.name} stays ready`);
    for(const o of hurt){ if(o.downT>0){ o.downT=0; o.hurt=heroHp(o)*(1-HERO_HP.back); } healHero(o,heroHp(o)*sk.heal,t); }
    const got=Math.min(sk.lives, cap-S.lives); S.lives+=got; credit(t,'lives',got);
    S.fx.push({k:'ring',x:t.x,y:t.y,r:90,c:col,t:0.6,m:0.6}); burst(t.x,t.y,col,20);
    if(got>0) S.fx.push({k:'txt',x:t.x,y:t.y-46,s:`+${got}{heart}`,c:'#ffe066',t:1.4,m:1.4}); }
  t.charge[k]=0; skillTwist(t,k,st,foes); emit('skill',{t,k,auto});
  if(st.encore) for(const o of S.towers) if(o!==t && !(o.downT>0) && dist(o.x,o.y,t.x,t.y)<=st.rallyR) for(const c of o.cls) if(SKILLS[c]) addCharge(o,c,st.encore);
  if(!auto) msg(`${t.look.name}: ${sk.name}!`);
}
const isAuto = t => t.auto ?? settings.autoSkills;   // a hero's own switch, else the setting
function autoSkills(t,dt){   // see AUTO_SKILL
  if(!S.waveActive || !isAuto(t)) return; const ks=skillsReady(t); if(!ks.length) return; const A=AUTO_SKILL, W=t.autoW||={}, st=towerStats(t), foes=skillTargets(t,st);
  for(const k of ks){ const sk=SKILLS[k]; let can=foes.length>0, now;
    if(k==='cleric'){ const lost=(S.heroic?HEROIC.lives:20)-S.lives; can=lost>0||S.towers.some(o=>o.hurt>0); now=lost>=A.lives||S.towers.some(o=>o.downT>0||o.hurt>=heroHp(o)*A.hurt); }
    else { const hit=sk.r&&can?S.enemies.filter(e=>!e.dead && dist(e.x,e.y,foes[0].x,foes[0].y)<=sk.r):foes; now=hit.length>=A.crowd||hit.some(isBig); }
    if(!can) continue; W[k]=(W[k]||0)+dt; if(now || W[k]>=A.wait){ W[k]=0; useSkill(t,k,true); } }
}
function skillTwist(t,k,st,foes){   // what the hero's species adds to any skill
  const w=SPECIES[t.sp].twist;
  if(w.cheer) for(const o of S.towers) if(o!==t && !(o.downT>0) && dist(o.x,o.y,t.x,t.y)<=st.rallyR){ o.cheerT=w.dur; o.cheer=w.cheer; }
  if(w.mark) for(const e of foes) if(!e.dead) markBy(e,{mark:(st.mark||0)+w.mark, src:t});
  if(w.stun){ for(const e of S.enemies) if(!e.dead && dist(e.x,e.y,t.x,t.y)<=w.r+e.r*0.5) stopFoe(t,e,w.stun); S.fx.push({k:'ring',x:t.x,y:t.y,r:w.r,c:'#c8743c',t:0.4,m:0.4}); }
  if(w.keep) t.charge[k]=Math.floor(SKILLS[k].need*w.keep);
}
function updateZones(dt){
  for(const z of S.zones){ z.t-=dt; z.tick-=dt; const tick=z.tick<=0; if(tick) z.tick=z.every;
    for(const e of S.enemies){ if(e.dead || dist(e.x,e.y,z.x,z.y)>z.r+e.r*0.5) continue;
      if(!(e.slowT>0 && e.slowF<z.slow)) e.slowBy=z.st.src;
      e.slowF=Math.min(e.slowT>0?e.slowF:1, z.slow); e.slowT=Math.max(e.slowT,0.3);
      if(tick) hit(e,z.dmg,z.st,'cold'); } }
  S.zones=S.zones.filter(z=>z.t>0);
}
function drawZones(){
  for(const z of S.zones){ const a=Math.min(1,z.t/0.6)*0.5;
    ctx.globalAlpha=a; ctx.fillStyle='#bfeaff'; circle(z.x,z.y,z.r); ctx.fill();
    ctx.globalAlpha=Math.min(1,a*1.6); ctx.strokeStyle='#5ad1ff'; ctx.lineWidth=2; ctx.setLineDash([6,5]); circle(z.x,z.y,z.r); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle='#ffffff'; for(let i=0;i<7;i++){ const an=i*0.9+S.time*0.8, rr=z.r*((i*37%10)/10);
      ctx.fillRect(z.x+Math.cos(an)*rr-1.2, z.y+Math.sin(an)*rr*0.8+((S.time*40+i*13)%14)-7, 2.4, 2.4); }
    ctx.globalAlpha=1; }
}
function drawSkillBubbles(sel){
  ctx.textAlign='center'; ctx.textBaseline='middle';
  for(const t of S.towers){ if(!t.cls.length) continue;
    if(t.downT>0) continue;
    for(const b of skillBubbles(t)){ if(!b.ready && t!==sel) continue;
      const sk=SKILLS[b.k], c=CLASSES[b.k].color, pulse=b.ready?1+Math.sin(S.time*6)*0.08:1, r=SKILL_BUBBLE.r*pulse, f=(t.charge?.[b.k]||0)/sk.need;
      ctx.globalAlpha=b.ready?1:0.75;
      circle(b.x,b.y,r); inked(b.ready?c:'rgba(12,10,7,0.8)',2);
      if(!b.ready){ ctx.strokeStyle=c; ctx.lineWidth=2.5; ctx.beginPath(); ctx.arc(b.x,b.y,r-2,-Math.PI/2,-Math.PI/2+Math.PI*2*f); ctx.stroke(); }
      drawIc(sk.icon,b.x,b.y,b.ready?15:12);
      ctx.globalAlpha=1; } }
  ctx.textBaseline='alphabetic';
}
// The mark closest to a tap, or null. The reach grows with view.k, so small maps stay easy to tap.
const nearestMark = (list,x,y,r) => list.map(b=>({...b, off:dist(x,y,b.x,b.y)})).filter(b=>b.off<=r*view.k).sort((a,b)=>a.off-b.off)[0]||null;
// Marks beside a hero that is ready to grow, shown between waves; a tap opens the matching screen.
function heroBadges(t){
  if(S.waveActive || S.state!=='play' || S.drag || S.moveMode || questOn()) return [];
  return [...(ascReady(t)?[{k:'asc',icon:'sigil'}]:[]), ...(partnersOf(t).length?[{k:'fuse',icon:'rings'}]:[])]
    .map((b,i)=>({...b, t, x:t.x+HERO_BADGE.dx, y:t.y+HERO_BADGE.dy-i*HERO_BADGE.gap}));
}
const badgeAt = (x,y) => nearestMark(S.towers.flatMap(heroBadges),x,y,HERO_BADGE.r+3);
function drawHeroBadges(){
  for(const t of S.towers) for(const b of heroBadges(t)){ const p=reducedMotion()?0.5:0.5+0.5*Math.sin(S.time*4);
    circle(b.x,b.y,HERO_BADGE.r+3+p*2); ctx.fillStyle='rgba(255,210,122,.4)'; ctx.fill();
    circle(b.x,b.y,HERO_BADGE.r); inked(b.k==='asc'?'#4a2f7a':'#8a3a12',2); drawIc(b.icon,b.x,b.y,14); }
}
const bubbleAt = (x,y) => nearestMark(S.towers.flatMap(t=>t.downT>0?[]:skillBubbles(t).filter(b=>b.ready).map(b=>({...b,t}))),x,y,SKILL_BUBBLE.r+6);

function burst(x,y,c,n){
  for(let i=0;i<n;i++){ const a=Math.random()*6.28, v=40+Math.random()*90;
    S.fx.push({k:'p',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,c,t:0.5,m:0.5}); }
}

// ===================== WAVES =====================
const faction = () => FACTIONS[G.faction];
function makeWave(n){
  const g=Math.min(globalWave(n),WAVE_SIZE_CAP), q=[], count=6+g*2;
  for(let i=0;i<count;i++){
    const r=S.rand(); let role='grunt';
    if(g>=2 && r<0.25) role='scout';
    if(g>=3 && r>0.85) role='tank';
    q.push(role);
  }
  if(g>=4) for(let i=0;i<g*2;i++) q.push('swarm');
  if(n===WAVES_PER_REGION){ q.push('boss'); if(mut().twinBoss) q.push('boss'); }
  const gw=globalWave(n);   // uncapped, for trait unlocks
  const w=q.map(role=>({ role, j:S.rand(), traits:Object.entries(TRAITS)
    .filter(([k,tr])=>tr.chance && gw>=tr.from && tr.roles.includes(role) && S.rand()<tr.chance).map(([k])=>k) }));
  const o=TRAITS.outrider; if(!G.side && gw>=o.from && o.waves.includes(n)) w.splice(w.length>>1,0,{ role:o.roles[0], j:0.5, traits:['outrider'] });   // in the thick of the wave
  const kg=TRAITS.keg; if(kegsHere() && gw>=kg.from) for(let i=1,n=kegCount(gw);i<=n;i++) w.splice(Math.floor(w.length*i/(n+1)),0,{ role:kg.roles[0], j:0.5, traits:['keg'] });
  return w;
}
// Side modes run their own flat curve (wave + offset) so the region they borrow doesn't change difficulty.
const globalWave = n => questOn() ? G.side.at+n : G.side ? n+(S.waveOffset||0) : ((curvePhase()-1)*REGIONS.length + S.regionIdx)*WAVES_PER_REGION + n;
function hpCurve(g){   // HP_CURVE at global wave g
  const C=HP_CURVE, i=C.findIndex(([w])=>g<=w); if(i<1) return i?C[C.length-1][1]:C[0][1];
  const [a,x]=C[i-1], [b,y]=C[i]; return x+(y-x)*(g-a)/(b-a);
}
const hpScale = n => (sideRules()?1:hpCurve(globalWave(n)))*(1+(sideRules()?SIDE_HP_PER_WAVE:HP_PER_WAVE)*(globalWave(n)-1))*(sideRules()?1:Math.pow(HP_GROWTH,globalWave(n)-1))*S.region.hpMult*(sideRules()?1:Math.pow(STRONGHOLD_HP,strongholdsBefore(curvePhase(),questOn()?Math.floor((globalWave(n)-1)/WAVES_PER_REGION):S.regionIdx)))*(S.heroic?HEROIC.hpMult:1)*(S.hpMul||1)*(mut().hpMul||1)*(S.tale?.hp||1)*(yearOn()?yearHp(n):1);
function spawn({role, n, traits=[], j=S.crand()}){   // j = speed jitter, rolled with the wave so seeded waves match   // n = the wave this enemy belongs to, so overlapping waves keep their own HP
  const b=unitDef(role), f=FACTIONS[role==='boss'?bossFoe():G.faction], hp=b.hp*hpScale(n);
  const [x,y]=posAt(0);
  const e={role,n,hp,maxHp:hp,speed:b.speed*(0.9+j*0.2)*(mut().speedMul||1),reward:b.reward*(sideRules()?1:KILL_GOLD)*(1+(mut().gold||0)),traits:[...traits],
    r:b.r,armor:b.armor||0,color:b.color,weak:b.weak||f.weak,resist:b.resist||f.resist,d:0,x,y,slowT:0,slowF:1,len:S.path.total};
  if(traits.includes('shield')) e.shield=e.maxShield=hp*TRAITS.shield.shield;
  if(traits.includes('flying')){ e.from=[x,y]; e.to=posAt(S.path.total); e.len=dist(x,y,...e.to); e.speed*=TRAITS.flying.speedMul; }
  if(traits.includes('outrider')){ const o=TRAITS.outrider; e.hp=e.maxHp=hp*o.hpMul; e.speed*=o.speedMul; e.r*=o.size; e.reward*=o.reward; e.lives=o.lives; e.name=f.outrider; }
  if(traits.includes('healer')) e.healT=TRAITS.healer.healEvery;
  if(foeStrikes(e)) e.atkT=0.8+j;   // so a pack doesn't fire as one
  if(b.phases) e.phases=b.phases.map(p=>({...p, done:false}));
  S.enemies.push(e);
  for(const k of traits) if(!P.seen[k]){ P.seen[k]=true; saveProfile(); emit('newTrait',{k}); }
  if(role==='boss') emit('boss');
  return e;
}
// Waves are rolled one ahead so the preview always matches what actually spawns.
const rollNext = () => S.wave<wavesHere() ? makeWave(S.wave+1) : null;
const canCallEarly = () => !lessonOn() && !S.stand && !(onBridge() && S.wave===BRIDGE.wave) && S.state==='play' && S.waveActive && S.wave+1<wavesHere();
// Counts only the latest wave's enemies (queued or alive), so chaining calls doesn't pay for the same enemies twice.
const earlyBonus = () => CALL_EARLY_BASE + CALL_EARLY_PER_ENEMY*(S.queue.filter(q=>q.n===S.wave).length + S.enemies.filter(e=>e.n===S.wave).length);
function startWave(){
  if(S.state!=='play' || S.wave>=wavesHere()) return;
  if(S.waveActive && !canCallEarly()) return;
  let bonus=0;
  if(S.waveActive){ bonus=earlyBonus(); S.gold+=bonus; for(const k in S.cd) S.cd[k]=Math.max(0,S.cd[k]-POWER_EARLY_CUT); }
  else { S.checkpoint=JSON.stringify(serialize()); S.spawnT=0; S.clearedThrough=S.wave; S.aar={leaks:[]}; for(const h of [...S.towers,S.field]) if(h.tally) h.tally.w={}; }   // resume restarts from here
  S.wave++;
  S.queue=S.queue.concat(S.nextQueue.map(q=>({...q, n:S.wave})));
  (S.sizes||={})[S.wave]=S.nextQueue.length;   // for the wave track
  S.nextQueue=rollNext(); S.waveActive=true;
  msg(bonus?`Wave ${S.wave} called early! +${bonus}{coin}`:`Wave ${S.wave}: the ${/^The .*s$/.test(faction().name)?faction().name.slice(4)+' advance':faction().name+(/men$|crowns$/.test(faction().name)?' advance':' advances')}`);
  if(bonus) S.fx.push({k:'txt',x:W/2,y:H*0.78,s:`+${bonus} gold, called early!`,c:'#ffd27a',t:1.2,m:1.2});
  emit('wave',{n:S.wave, early:bonus>0});
}
function castPower(k, x, y){
  const p=powersNow()[k]; if(!p || S.cd[k]>0 || S.state!=='play') return;
  S.cd[k]=powerCd(k); S.aim=null; S.aimAt=null; const pow=1+R('powerPow');
  for(const e of S.enemies){ if(e.dead || dist(e.x,e.y,x,y)>p.r+e.r*0.5) continue;
    if(p.root) e.rootT=Math.max(e.rootT||0, (e.role==='boss'?p.root/2:p.root)*pow);
    if(p.dmg) hit(e, p.dmg*pow*hpScale(Math.max(1,S.wave)), {pierce:99}, p.dtype); }
  S.fx.push({k:'power', x, y, r:p.r, c:p.color, kind:k, t:p.root?0.9:0.7, m:p.root?0.9:0.7});
  burst(x,y,p.color,p.dmg?24:14);
  comicWord(x,y-10,p.word||(p.dmg?'FWOOSH!':'SNARE!'),p.color);
  emit('power',{k});
  msg(`${p.name}! Ready again in ${powerCd(k)} s.`);
}
// The strip under the HUD: the next wave, or what is left of the final one. Same height in every state, so the map never jumps.
// waveInfo() groups a queue by role, boss first; `main` marks the roles that carry the main threat.
const fieldLeft = n => [...S.queue, ...S.enemies].filter(e=>!e.dead && (n===undefined || e.n===n));
const answer = s => s.replace('{powers}',Object.values(powersNow()).map(p=>`{${p.icon}}`).join(''));   // a hint, with the icons of your own powers
const waveShown = () => S.state!=='play' ? null : S.nextQueue ? {q:S.nextQueue, n:S.wave+1} : S.waveActive ? {q:fieldLeft(), n:S.wave, now:true} : null;
function waveInfo(q){
  const f=faction(), th=threatOf(q), by={};
  for(const {role,traits} of q){ const u=by[role]||={role, unit:unitDef(role), n:0, traits:{}}; u.n++; for(const k of traits||[]) if(TRAITS[k]) u.traits[k]=(u.traits[k]||0)+1; }
  const units=['boss',...Object.keys(f.units).filter(k=>k!=='boss')].filter(k=>by[k]).map(k=>by[k]);
  for(const u of units) u.main=!!th && (th.k==='boss'?u.role==='boss':th.k==='tank'?u.role==='tank':th.k==='rush'?u.role==='swarm':!!u.traits[th.k]);
  const boss=units[0]?.role==='boss'?units[0]:null;
  const name=!th?'':th.k==='boss'?(boss.n>1?`${boss.n} ${boss.unit.name}s`:boss.unit.name):`${th.n} ${th.n===1?THREAT_NAME[th.k].replace(/s$/,''):THREAT_NAME[th.k]}`;
  return {f, th, units, boss, name, icon:th&&(TRAITS[th.k]?.icon||THREAT_ICON[th.k]||'warn')};
}
function renderNext(){
  const w=waveShown(), el=$('next'), seers=seerNames(), key=S.state+seers+(newsIn(w?.q)[0]||'')+G.faction+G.mutator+(w?.now?w.q.map(e=>e.role+(e.traits||[])).sort().join():'');
  if(el._q===S.nextQueue && el._s===key) return; el._q=S.nextQueue; el._s=key;
  const on=!!(w&&w.q.length); el.classList.toggle('idle',!on); el.classList.toggle('tap',on);
  if(!on){   // never leave the strip blank: say what the region is waiting on
    el.classList.remove('boss');
    el.textContent=S.state==='play'?'Final wave in progress':S.state==='cleared'?`${S.region.name} cleared · march on when ready`
      :S.state==='world'?`${phaseName()} complete · onward when ready`:S.state==='lost'?'The line broke · try again':S.state==='done'?'Quest complete':''; return; }
  const {f,th,units,boss,name,icon}=waveInfo(w.q), mu=mut();
  el.classList.toggle('boss',!!boss);
  el.innerHTML=`<div class="tag">${w.now?'On the road':`Next · ${w.n}/${wavesHere()}`}<b>${boss?'BOSS':w.now?'Final wave':`Wave ${w.n}`}</b></div>
    <div class="foes">${units.map(u=>`<span class="foe${u.main?' main':''}" title="${u.unit.name}"><img src="${unitImg(u.role)}" alt="${u.unit.name}"><b>${u.role==='boss'&&u.n===1?'':u.n}</b>${
      Object.keys(u.traits).length?`<span class="tr">${Object.keys(u.traits).map(k=>ic(TRAITS[k].icon)).join('')}</span>`:''}</span>`).join('')}</div>
    <div class="side">${mu.name?`<span title="${esc(mu.name)}: ${esc(mu.blurb)}">${ic(mu.icon)}<span class="sr">${mu.name}</span></span>`:''}<span title="Scout the wave">${ic('spyglass')}</span></div>
    <div class="threat">${S.stand?`${ic('shield')}<b>They keep coming</b> · Hold until everybody is across`:th?`${ic(icon)}<b>${name}</b> · ${th.k==='invisible'&&seers?`${esc(seers)} can hit them`:rich(answer(THREAT_COUNTER[th.k]))}`:`<b>${f.name}</b> · ${f.weak.length?`weak to ${f.weak.map(dtText).join(', ')}`:f.blurb}`}</div>`;
}
// One segment per wave, filled by the share of its foes already gone.
function renderTrack(){
  const el=$('track'); const all=wavesHere(); if(el.children.length!==all+1){ el.innerHTML='<i><u></u></i>'.repeat(all)+ic('skull'); el._k=''; }
  const left={}; if(S.waveActive) for(const e of fieldLeft()) left[e.n]=(left[e.n]||0)+1;
  const fill=n=>n>S.wave?0:Math.round(100*(1-Math.min(1,(left[n]||0)/(S.sizes?.[n]||1))));
  const fills=Array.from({length:all},(_,i)=>fill(i+1)), key=fills+'|'+S.wave; if(el._k===key) return; el._k=key;
  fills.forEach((p,i)=>{ el.children[i].firstChild.style.width=p+'%'; el.children[i].classList.toggle('nx',i===S.wave); });
  el.title=`${S.wave} of ${all} waves`;
}

// ===================== STATE =====================
const G = { tale:null, year:null, mc:null, story:null, told:'', said:{}, spoke:'', heart:null, mutator:null, needMutator:false, sigils:0, phase:1, faction:'goblins', speed:1, build:'human', started:false, home:false, needFaction:false, saveNote:'' };   // persists across regions
let S = {};
// carry = {gold, towers} from the previous region (or the retry snapshot). Heroes keep their spot
// if it's legal on the new map, otherwise they're nudged to the nearest legal spot; Move repositions them.
// map = which set of roads (MAPS). Retry, Heroic and a loaded save pass their own, so a region under way never changes.
const mapFor = phase => G.side ? 0 : (phase-1)%MAPS.length;
const mapSeed = () => S.regionIdx+(S.map||0)*REGIONS.length;   // scenery is scattered differently on each map
function loadRegion(i, carry, map=mapFor(G.phase)){
  const r=mapAt(i)||regionMap(i,map);   // the story has its own maps (year.js)
  if(yearOn()){ if(G.phase<=3) G.faction=questOn()?G.side.foe:yearFoe(i); if(G.started) G.year.hold=null; }
  S={ regionIdx:i, map, region:r, path:buildPath(r.path), wave:0, lives:20, gold:carry?carry.gold:Math.round(START_GOLD*(1+R('startGold'))),
      towers:[], enemies:[], fx:[], queue:[], spawnT:0, autoT:0, waveActive:false,
      selected:null, moveMode:false, drag:null, placing:false, hover:null, state:'play', banner:3, time:0, paused:false,
      cd:Object.fromEntries(Object.keys(powersNow()).map(k=>[k,0])), aim:null, aimAt:null, zones:[], kegs:[], field:{}, forts:[], runes:[], bar:null, gift:false, fortPlacing:null, rand:Math.random, crand:rng((Math.random()*2147483647)|0) };   // rand rolls waves; crand is combat luck (crits, rockslides)
  S.props=r.scene==='ring'?[]:makeProps(mapSeed());
  S.tale=taleMods(); S.lives=Math.max(5,S.lives+S.tale.lives); S.breath=S.tale.breath;   // what story choices changed (story.js)
  if(Number.isFinite(carry?.sigils)) G.sigils=carry.sigils;   // Retry and Heroic restore the sigils of their snapshot
  for(const t of carry?carry.towers:[]){
    readyHero(t); delete t.skip;
    t.uid||=newUid(); t.renown=Math.max(t.renown||0, P.roster[t.uid]?.renown||0);   // a retry keeps renown from the lost attempt
    [t.x,t.y]=freeSpot(t.x,t.y); S.towers.push(t);
  }
  S.gift=newGift(); S.start={ gold:S.gold, sigils:G.sigils|0, towers:structuredClone(S.towers) };   // what Retry restores
  S.nextQueue=rollNext();
  msg(`${r.place?`${r.name}, ${r.place}`:r.name}: ${r.desc}${r.hazard?'{warn} '+r.hazard:''}${S.towers.length?` Your ${S.towers.length} hero${S.towers.length>1?"es march":" marches"} with you.`:''}`);
  saveGame();
}
// Clear a hero's per-region combat state. fireAt is a time on the old region's clock (S.time restarts at 0), so it must not carry over.
function readyHero(t){ t.cd=0; t.shot=0; t.surgeT=0; t.cheerT=0; t.stunT=0; t.hurt=0; t.downT=0; delete t.hurtAt; delete t.fireAt; delete t.tally; }
const canStand = (x,y,self) => x>=16 && x<=W-16 && y>=16 && y<=H-16 && !onPath(x,y,30) && !blockAt(x,y,10) && !thicketAt(x,y,6)
  && !S.towers.some(t=>t!==self && dist(x,y,t.x,t.y)<32) && !S.runes.some(f=>dist(x,y,f.x,f.y)<28);
// Where a hero let go at (x,y) would stand: there, or the nearest legal ground within DRAG.snap, or null.
function snapSpot(x,y,self){
  x=Math.max(16,Math.min(W-16,x)); y=Math.max(16,Math.min(H-16,y));
  if(canStand(x,y,self)) return [x,y];
  for(let r=4;r<=DRAG.snap;r+=4) for(let i=0;i<24;i++){ const a=i/24*Math.PI*2, nx=x+Math.cos(a)*r, ny=y+Math.sin(a)*r; if(canStand(nx,ny,self)) return [nx,ny]; }
  return null;
}
function freeSpot(x,y,self){
  if(canStand(x,y,self)) return [x,y];
  for(let r=8;r<600;r+=8) for(let a=0;a<16;a++){
    const nx=x+Math.cos(a/16*Math.PI*2)*r, ny=y+Math.sin(a/16*Math.PI*2)*r;
    if(canStand(nx,ny,self)) return [nx,ny];
  }
  return [x,y];
}
const carryOver = () => ({ gold:S.gold+Math.round(REGION_GOLD*(1+R('regionGold'))), towers:S.towers });
function makeProps(i){
  const R=rng(i*977+13), out=[];
  for(let n=0;n<400 && out.length<38;n++){
    const x=R()*W, y=R()*H;
    if(onPath(x,y,40) || blockAt(x,y,16) || terrainAt(x,y,14) || out.some(p=>dist(p.x,p.y,x,y)<26)) continue;
    out.push({x,y,s:0.7+R()*0.6,p:R()*6});
  }
  return out;
}
let msgUntil=0;   // with a hero selected, the message shows until then (ms), and the hero's plate comes back (renderPlate)
function msg(t){ msgUntil=performance.now()+Math.max(2500,t.length*45); const el=$('msg'); if(!el.firstElementChild) el.innerHTML='<span></span>'; setRich(el.firstElementChild,t); }   // one inline span: #msg is flex, so loose icons would split the text   // t may carry {icon} tokens

// ===================== SAVE =====================
// One run is kept in localStorage. Between waves the live state is saved; during a wave the snapshot taken
// when it started is saved instead, so resuming restarts that wave. Enemies and effects are never saved.
// To change the format: bump SAVE_VERSION and add MIGRATIONS[old] = data => data in the new shape.
const SAVE_KEY = 'wardens-watch:save:v1', SAVE_VERSION = 4, BACKUP_KEY = SAVE_KEY+':backup';
// The realm had 4 regions before save v3 / profile realm 10. Old progress is counted in regions cleared, so a run in
// old Phase 2, region 1 (its 5th region) continues at Phase 1, region 5 with the same difficulty and party cap.
const OLD_REALM = 4, REALM_V3 = 10;
const grownRealm = (phase, i) => { const n=(phase-1)*OLD_REALM+i; return [Math.floor(n/REALM_V3)+1, n%REALM_V3]; };
const TURNED = [{2:'x', 6:'x', 7:'y', 8:'y'}, {0:'y', 1:'x', 4:'x', 8:'y', 9:'y'}];
function turnedBy(map, i){   // how that road lies now against before v4: [mirrored left to right, top to bottom]
  const was=TURNED[map%2][i], both=!!MAPS[map].flip && regionMap(i,map%2).path[0][0]<0;   // its mirror image used to be left to right, now top to bottom
  return [(was==='x')!==both, (was==='y')!==both];
}
const MIGRATIONS = {
  // v2 adds Ascension: G.sigils, plus per-hero rank / pot / ins (hydrate defaults those). Runs already under way get
  // the sigils they would have earned for the regions and phases they have finished, so maxed heroes can ascend at once.
  1: d => { const g=d.G||{}, s=d.S||{}, phase=Math.max(1,g.phase|0);
    const done=(phase-1)*OLD_REALM + (s.regionIdx|0) + (s.state==='cleared'||s.state==='world'?1:0);
    return {...d, v:2, G:{...g, sigils:done*2 + (phase-1+(s.state==='world'?1:0))*3}}; },
  // v3 grows the realm from 4 to 10 regions. Runs past the old Phase 1 land on another map: heroes are nudged to legal
  // ground by hydrate, and forts (built for the old road) are paid back in full.
  2: d => { const g=d.G||{}, s=d.S||{}, old=Math.max(1,g.phase|0), [phase,regionIdx]=grownRealm(old, Math.min(OLD_REALM-1,Math.max(0,s.regionIdx|0)));
    const won=s.state==='cleared'||s.state==='world', moved=old>1, forts=Array.isArray(s.forts)?s.forts:[];
    return {...d, v:3, G:{...g, phase}, S:{...s, regionIdx, state:won?(regionIdx===REALM_V3-1?'world':'cleared'):s.state,
      forts:moved?[]:forts, gold:(+s.gold||0)+(moved?forts.reduce((a,f)=>a+(+f?.cost||0),0):0)}}; },
  // v4 turns the roads that came in from the right or the bottom. A region under way turns with its road: heroes and forts
  // keep their place beside it. TURNED = by road set (MAPS: first, remix), the axis each region was turned on.
  3: d => { const s=d.S||{}, m=num(s.map,0,MAPS.length-1,0)|0, [fx,fy]=turnedBy(m, num(s.regionIdx,0,REGIONS.length-1,0)|0);
    const at=p=>p && typeof p==='object' ? {...p, ...(fx&&Number.isFinite(p.x)?{x:W-p.x}:{}), ...(fy&&Number.isFinite(p.y)?{y:H-p.y}:{})} : p;
    const all=a=>Array.isArray(a)?a.map(at):a, party=o=>o && typeof o==='object' ? {...o, towers:all(o.towers)} : o;
    return {...d, v:4, S:{...s, towers:all(s.towers), forts:all(s.forts), start:party(s.start), afterClear:party(s.afterClear)}}; },
};
const STATES = ['play','lost','cleared','world'];
function serialize(){
  return { v:SAVE_VERSION, savedAt:Date.now(),
    G:{ phase:G.phase, faction:G.faction, speed:G.speed, build:G.build, needFaction:!!G.needFaction, sigils:G.sigils|0, mutator:G.mutator||null, needMutator:!!G.needMutator, tale:G.tale||null, year:keepNames(), mc:mcData(), story:G.story, told:G.told, said:G.said, losses:G.losses, warned:G.warned||{}, heart:G.heart },
    S:{ regionIdx:S.regionIdx, map:S.map, wave:S.wave, lives:S.lives, breath:S.breath|0, gold:Math.floor(S.gold), state:S.state,
        towers:S.towers.map(saveTower), field:cleanTally(S.field.tally?.r),
        forts:S.forts.map(f=>({k:f.k, x:f.x, y:f.y, d:f.d, cost:f.cost, uses:f.uses, hp:f.hp, maxHp:f.maxHp})), runes:S.runes.map(f=>({x:f.x, y:f.y, pick:f.pick})), gift:!!S.gift,
        start:{ gold:Math.floor(S.start.gold), sigils:S.start.sigils|0, towers:S.start.towers.map(saveTower) },   // what Retry restores
        heroic:!!S.heroic, afterClear:S.afterClear?{ gold:Math.floor(S.afterClear.gold), sigils:S.afterClear.sigils|0, towers:S.afterClear.towers.map(saveTower) }:null } };
}
const saveTower = t => ({ x:t.x, y:t.y, sp:t.sp, target:t.target, cls:[...t.cls], abil:[...t.abil], level:t.level,
  baseCost:t.baseCost, spent:t.spent, look:{...t.look}, uid:t.uid, ...(t.who?{who:t.who}:{}), renown:t.renown||0, charge:{...(t.charge||{})},
  rank:t.rank|0, sig:sigilsSpent(t), ...(t.bought?{bought:t.bought|0}:{}), pot:{...(t.pot||{})}, ins:t.ins|0, perk:t.perk||null, kin:[...(t.kin||[])], tally:cleanTally(t.tally?.r),
  deeds:(t.deeds||[]).map(d=>({...d})), downs:t.downs|0, met:t.met!==false, with:[...(t.with||[])], ...(t.souls?.length?{souls:t.souls.map(soulFrom)}:{}), ...(t.mark?{mark:t.mark}:{}), ...(t.two?{two:t.two}:{}), ...(typeof t.auto==='boolean'?{auto:t.auto}:{}) });   // tally: this region so far
function saveGame(){
  if(!G.started || G.side) return;   // side modes (daily quest, expedition) are never saved over the campaign
  try{ const next=S.waveActive && S.checkpoint ? S.checkpoint : JSON.stringify(serialize()), prev=localStorage.getItem(SAVE_KEY);
    if(prev && prev!==next) localStorage.setItem(BACKUP_KEY, prev);   // the last good save, in case this one is ever unreadable (F38)
    localStorage.setItem(SAVE_KEY, next); }
  catch(e){ /* storage full or blocked (private mode): play on without saving */ }
}
function clearSave(){ try{ localStorage.removeItem(SAVE_KEY); }catch(e){} }
// Two campaigns side by side: one from before the three books ('old') and one of the new story ('year'). SAVE_KEY holds the one
// being played, SHELF_KEY the other, in the same format. Only shelveRun() and swapRun() write the shelf.
const SHELF_KEY = 'wardens-watch:save:shelf';
const readKey = k => { try{ return localStorage.getItem(k); }catch(e){ return null; } };
function runInfo(raw){   // what the tavern says about a saved run, without loading it; null if there is none or it can't be read
  try{ const d=JSON.parse(raw), g=d.G, s=d.S, kind=g.tale==='year'?'year':'old', p=Math.max(1,g.phase|0), i=num(s.regionIdx,0,REGIONS.length-1,0)|0, book=kind==='year'&&p<=YEAR_IDS.length;
    const T=(Array.isArray(s.towers)?s.towers:[]).filter(t=>t&&SPECIES[t.sp]), t=T.find(t=>t.uid===g.mc?.uid)||T[0];
    return { kind, region:(book?yearMap(i,p):regionMap(i,num(s.map,0,MAPS.length-1,0)|0)).name, wave:num(s.wave,0,WAVES_PER_REGION,0)|0, phase:book?YEAR_BOOKS[YEAR_IDS[p-1]].title:`Phase ${p}`,
      face:t?{ sp:t.sp, cls:(Array.isArray(t.cls)?t.cls:[]).filter(k=>CLASSES[k]), look:{...newLook(t.sp),...t.look}, level:num(t.level,1,MAX_LEVEL,1)|0, rank:num(t.rank,0,ASCENSION.length-1,0)|0, kin:[] }:null }; }catch(e){ return null; }
}
const shelfRun = () => runInfo(readKey(SHELF_KEY));
function shelveRun(){   // a new story is about to begin: an older campaign goes on the shelf, the story run before (played or shelved) ends
  saveGame(); const raw=readKey(SAVE_KEY);
  try{ if(runInfo(raw)?.kind==='old'){ localStorage.removeItem(BACKUP_KEY);   // the spare copy was of this run, and makes room for the move
      try{ localStorage.setItem(SHELF_KEY,raw); }catch(e){ localStorage.removeItem(SAVE_KEY); localStorage.setItem(SHELF_KEY,raw); } }
    else if(shelfRun()?.kind==='year') localStorage.removeItem(SHELF_KEY); }catch(e){ console.warn('Run not shelved:',e); }
  clearSave();
}
function swapRun(){   // play the campaign on the shelf and put the one under way there. False, with nothing changed, if it can't be read
  if(G.side) return false; saveGame(); const other=readKey(SHELF_KEY), now=G.started?readKey(SAVE_KEY):null; if(!other || G.started&&!now) return false;
  const back=()=>{ G.started=false; if(now) hydrate(JSON.parse(now)); else loadRegion(0); return false; };
  if(G.started) syncRoster(); G.started=false;
  try{ hydrate(JSON.parse(other)); }catch(e){ console.warn('Shelf not read:',e); return back(); }
  try{ localStorage.removeItem(BACKUP_KEY); if(now) localStorage.setItem(SHELF_KEY,now); else localStorage.removeItem(SHELF_KEY); localStorage.setItem(SAVE_KEY,other); }
  catch(e){ try{ localStorage.setItem(SHELF_KEY,other); if(now) localStorage.setItem(SAVE_KEY,now); }catch(e2){} return back(); }
  G.saveNote=''; foeSprites.clear(); for(const k in unitImgs) if(k.startsWith('fallen')) delete unitImgs[k]; return true;
}
const num = (v, lo, hi, d) => Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d;
function hydrate(d){
  if(!d || typeof d!=='object' || !Number.isInteger(d.v)) throw new Error('not a save');
  while(d.v<SAVE_VERSION){ const m=MIGRATIONS[d.v]; if(!m) throw new Error(`no migration from v${d.v}`); d=m(d); }
  if(d.v!==SAVE_VERSION) throw new Error(`save is v${d.v}, game reads v${SAVE_VERSION}`);
  const g=d.G||{}, s=d.S||{};
  G.phase=num(g.phase,1,999,1)|0;
  G.faction=FACTIONS[g.faction]?g.faction:'goblins';
  G.speed=[1,2,3].includes(g.speed)?g.speed:1;
  G.build=SPECIES[g.build]?g.build:'human';
  G.needFaction=!!g.needFaction;
  G.mutator=MUTATORS[g.mutator]?g.mutator:null; G.tale=g.tale==='year'?'year':null; G.year=G.tale?cleanYear(g.year):null; G.needMutator=!!g.needMutator || (G.phase>=(G.tale?4:2) && !G.mutator);
  G.sigils=num(g.sigils,0,1e6,0)|0;
  G.mc=cleanMC(g.mc); G.story=cleanStory(g.story); G.said={}; for(const [k,n] of Object.entries(g.said||{}).slice(0,300)) if(/^[a-z]{1,14}$/i.test(k)&&n>0) G.said[k]=n|0; G.told=typeof g.told==='string'?g.told.slice(0,8):''; G.heart=cleanHeart(g.heart); G.losses=cleanLosses(g.losses); G.warned=cleanWarned(g.warned);
  // G.started is still false here, so this doesn't save. A save from before the remixed maps has no `map`: it finishes its
  // region on the first roads (map 0), with heroes and forts where they stood, and the next region uses its phase's map.
  loadRegion(num(s.regionIdx,0,REGIONS.length-1,0)|0, null, num(s.map,0,MAPS.length-1,0)|0);
  S.wave=num(s.wave,0,WAVES_PER_REGION,0)|0;
  S.lives=num(s.lives,0,999,20); S.breath=num(s.breath,0,3,S.breath)|0;
  S.gold=num(s.gold,0,1e9,S.gold);
  S.state=STATES.includes(s.state)?s.state:'play';
  const heroList = a => (Array.isArray(a)?a:[]).map(ibaraWas).filter(t=>t && SPECIES[t.sp]).map(t=>({
    x:num(t.x,16,W-16,W/2), y:num(t.y,16,H-16,H/2), sp:t.sp, target:TARGETING[t.target]?t.target:'first',
    cls:(Array.isArray(t.cls)?t.cls:[]).filter(k=>CLASSES[k]),
    abil:(Array.isArray(t.abil)?t.abil:[]).filter(k=>ABILITIES[k]), perk:MULTICLASS_PERKS[t.perk]?t.perk:null,
    kin:[...new Set((Array.isArray(t.kin)?t.kin:[]).filter(k=>Object.hasOwn(SPECIES,k) && k!==t.sp))],
    rank:num(t.rank,0,ASCENSION.length-1,0)|0, sig:num(t.sig,0,1e6,OLD_SIGILS[num(t.rank,0,ASCENSION.length-1,0)|0])|0, ...(num(t.bought,0,999,0)|0?{bought:num(t.bought,0,999,0)|0}:{}),
    level:num(t.level,1,ASCENSION[num(t.rank,0,ASCENSION.length-1,0)|0].cap,1)|0, baseCost:num(t.baseCost,1,1e6,SPECIES[t.sp].cost),
    spent:num(t.spent,0,1e9,SPECIES[t.sp].cost), cd:0, shot:0, tally:{w:{}, r:cleanTally(t.tally)},
    charge:Object.fromEntries(Object.entries(t.charge&&typeof t.charge==='object'?t.charge:{}).filter(([k])=>SKILLS[k])
      .map(([k,v])=>[k,num(v,0,SKILLS[k].need,0)|0])),
    uid:typeof t.uid==='string'&&t.uid?t.uid.slice(0,24):newUid(), renown:num(t.renown,0,1e9,0)|0, ins:num(t.ins,0,1e9,0)|0,
    pot:Object.fromEntries(Object.entries(t.pot&&typeof t.pot==='object'?t.pot:{}).filter(([r])=>POTENTIAL[r])
      .map(([r,n])=>[r,num(n,0,POTENTIAL[r].nodes.length,0)|0]).filter(([,n])=>n)),
    deeds:cleanDeeds(t.deeds), met:t.met!==false, downs:num(t.downs,0,1e6,0)|0, with:(Array.isArray(t.with)?t.with:[]).filter(n=>typeof n==='string').slice(0,4).map(n=>n.slice(0,16)),
    ...(Array.isArray(t.souls)&&t.souls.length?{souls:cleanSouls(t.souls)}:{}),
    ...(['aged','scales','gold'].includes(t.mark)?{mark:t.mark}:{}), ...(cleanTwo(t.two)?{two:cleanTwo(t.two)}:{}), ...(typeof t.auto==='boolean'?{auto:t.auto}:{}),
    ...(G.tale&&typeof t.who==='string'&&Object.hasOwn(YEAR_ALL,t.who)?{who:t.who}:{}), look:{...newLook(t.sp), ...(t.look&&typeof t.look==='object'?t.look:{})} }));
  S.towers=heroList(s.towers); S.field={tally:{w:{}, r:cleanTally(s.field)}};
  S.forts=(Array.isArray(s.forts)?s.forts:[]).filter(f=>f && FORTS[f.k] && Number.isFinite(f.d)).slice(0,FORT_MAX).map(f=>({k:f.k,
    d:num(f.d,0,S.path.total,0), x:num(f.x,0,W,0), y:num(f.y,0,H,0), cost:num(f.cost,0,1e9,0),
    ...(FORTS[f.k].uses?{uses:num(f.uses,0,FORTS[f.k].uses,0)|0}:{}), ...(FORTS[f.k].hp?{hp:num(f.hp,0,1e12,0), maxHp:num(f.maxHp,1,1e12,1)}:{})}));
  S.runes=[]; for(const f of Array.isArray(s.runes)?s.runes:[]) if(f && Number.isFinite(f.x) && Number.isFinite(f.y) && !runeBad(f.x,f.y)) S.runes.push(newRune(f.x,f.y,CLASSES[f.pick]?f.pick:null));
  findRunes(); S.gift=typeof s.gift==='boolean'?s.gift:newGift()&&!S.runes.length;
  for(const t of S.towers) if(!canStand(t.x,t.y,t)) [t.x,t.y]=freeSpot(t.x,t.y,t);   // saves from before hazards, or from another map (v3)
  const st=s.start&&typeof s.start==='object'?s.start:null;   // older saves have no retry snapshot: use the current heroes
  S.start={ gold:num(st?st.gold:S.gold,0,1e9,S.gold), sigils:num(st?.sigils,0,1e6,G.sigils)|0, towers:st?heroList(st.towers):structuredClone(S.towers) };
  S.heroic=!!s.heroic;
  const ac=s.afterClear&&typeof s.afterClear==='object'?s.afterClear:null;
  S.afterClear=ac?{ gold:num(ac.gold,0,1e9,0), sigils:num(ac.sigils,0,1e6,G.sigils)|0, towers:heroList(ac.towers) }:null;
  if(S.heroic && S.state==='play') S.lives=Math.min(S.lives,HEROIC.lives);
  if(!g.warned) G.warned=warnedBefore();
  adoptMC(); S.nextQueue=rollNext();
  msg(`${S.region.name}, wave ${S.wave}/${WAVES_PER_REGION}.`);
  G.started=true;
}
function loadSave(){   // true if a saved run was restored
  let raw=null;
  try{ raw=localStorage.getItem(SAVE_KEY); }catch(e){ return false; }
  if(!raw) return false;
  try{ hydrate(JSON.parse(raw)); return true; }
  catch(e){
    console.warn('Save ignored:', e);
    try{ const b=localStorage.getItem(BACKUP_KEY); if(b){ hydrate(JSON.parse(b)); G.saveNote='Your latest save couldn\'t be read, so the one before it was restored.'; return true; } }
    catch(e2){ console.warn('Backup ignored:', e2); }
    G.started=false; G.phase=1; G.faction='goblins'; G.needFaction=false; G.tale=null; G.year=null; G.mc=null; G.story=null; G.told=''; G.said={}; G.heart=null; G.losses=null; G.warned=null;
    G.saveNote="Your saved run couldn't be read, so a new one will start.";
    loadRegion(0); return false;
  }
}
// ===================== PROFILE (forever) =====================
// Kept apart from the run save: survives New campaign. Stars and laurels by "phase:region".
const PROFILE_KEY = 'wardens-watch:profile';
const P = (()=>{ const d={v:1, realm:REALM_V3, stars:{}, laurels:{}, seen:{}, codex:{}, tutorial:0, tips:{}, lessons:{}, roster:{}, research:{}, seals:{}, tales:{}, daily:{best:{}, streak:0, bestStreak:0, last:null}, expedition:{best:0, runs:0, wins:0}, stats:{since:null, regions:{}}, greet:cleanGreet(), news:NEWS_DATES.length};
  try{ const o=JSON.parse(localStorage.getItem(PROFILE_KEY)||'null');
    if(o && o.v===1 && o.realm!==REALM_V3){   // profile from the 4-region realm: move "phase:region" keys to the new realm
      const move=m=>Object.fromEntries(Object.entries(m||{}).map(([k,v])=>{ const q=/^(H?)(\d+):(\d+)$/.exec(k); return [q?q[1]+grownRealm(+q[2],+q[3]).join(':'):k, v]; }));
      o.stars=move(o.stars); o.laurels=move(o.laurels); if(o.stats?.regions) o.stats.regions=move(o.stats.regions);
      o.seals=Object.fromEntries(Object.keys(o.seals||{}).map(k=>['old'+k,2])); }   // still worth the 2 points they paid; the longer phases can be sealed anew
    if(o && o.v===1) return {...d, stars:{...(o.stars||{})}, laurels:{...(o.laurels||{})}, seen:{...(o.seen||{})}, codex:{...(o.codex||{})}, tips:o.tips&&typeof o.tips==='object'?{...o.tips}:{}, lessons:o.lessons&&typeof o.lessons==='object'?{...o.lessons}:{},
      roster:o.roster&&typeof o.roster==='object'?{...o.roster}:{},
      research:Object.fromEntries(Object.entries(o.research||{}).filter(([k,v])=>RESEARCH[k]&&Number.isInteger(v)&&v>0)
        .map(([k,v])=>[k,Math.min(v,RESEARCH[k].cost.length)])), seals:{...(o.seals||{})},
      tales:Object.fromEntries(Object.entries(o.tales&&typeof o.tales==='object'?o.tales:{}).filter(([k,v])=>taleOf(k)&&v&&typeof v==='object').map(([k,v])=>[k,{n:v.n|0, p:v.p&&typeof v.p==='object'?{...v.p}:{}, ...(typeof v.keep==='string'?{keep:v.keep.slice(0,60)}:{})}])),
      greet:cleanGreet(o.greet), news:cleanNews(o.news), expedition:{best:o.expedition?.best|0, runs:o.expedition?.runs|0, wins:o.expedition?.wins|0},
      stats:{since:typeof o.stats?.since==='string'?o.stats.since:null, regions:o.stats?.regions&&typeof o.stats.regions==='object'?{...o.stats.regions}:{}},
      daily:{best:{...(o.daily?.best||{})}, streak:o.daily?.streak|0, bestStreak:o.daily?.bestStreak|0, last:typeof o.daily?.last==='string'?o.daily.last:null}, tutorial:Number.isInteger(o.tutorial)?o.tutorial:999}; }catch(e){ console.warn('Profile not read:',e); try{ const raw=localStorage.getItem(PROFILE_KEY); if(raw) localStorage.setItem(PROFILE_KEY+':unread',raw); }catch(e2){} }   // profiles from before the tutorial = returning players
  return d; })();
const saveProfile = () => { try{ localStorage.setItem(PROFILE_KEY, JSON.stringify(P)); }catch(e){} };
const phaseKey = () => (yearOn()?'y':'')+G.phase;   // the maps of the story have stars of their own
const regionKey = () => `${phaseKey()}:${S.regionIdx}`;
// Local play stats (F34): kept in the profile, never sent anywhere. One entry per campaign region attempt key
// ("phase:region", "H" in front for a Heroic): tries, clears, losses by after-action cause, lives left, game seconds.
// Settings > Play stats exports them as JSON for playtests.
function playStat(won){
  if(G.side) return;
  const k=(S.heroic?'H':'')+regionKey(), r=(P.stats.regions[k]||={region:S.region.name, phase:G.phase, tries:0, clears:0, losses:{}, bestLives:0, lives:[], secs:[]});
  r.tries++; r.secs.push(Math.round(S.time)); if(r.secs.length>20) r.secs.shift();
  if(won){ r.clears++; r.bestLives=Math.max(r.bestLives,S.lives); r.lives.push(S.lives); if(r.lives.length>20) r.lives.shift(); }
  else { const c=aarSummary().cause||'unknown'; r.losses[c]=(r.losses[c]||0)+1; r.lostAt=(r.lostAt||[]).concat(S.wave).slice(-20); }
  P.stats.since||=new Date().toISOString().slice(0,10); saveProfile();
}
on('regionClear',()=>playStat(true));
on('lost',()=>playStat(false));
// Save code (F38): profile, both campaigns and settings in one copyable string ('WW1.' + base64 JSON). Restoring one keeps the
// replaced data under ':before-restore' keys, then reloads.
const SAVE_CODE_KEYS = () => ({ profile:PROFILE_KEY, save:SAVE_KEY, shelf:SHELF_KEY, settings:SETTINGS_KEY });
function saveCode(){
  const d={game:'wardens-watch', v:1, at:new Date().toISOString()};
  for(const [k,key] of Object.entries(SAVE_CODE_KEYS())){ try{ const v=localStorage.getItem(key); if(v) d[k]=JSON.parse(v); }catch(e){} }
  return 'WW1.'+btoa(unescape(encodeURIComponent(JSON.stringify(d))));
}
function readSaveCode(code){   // the decoded data, or an error string
  try{ const t=String(code||'').trim(); if(!t.startsWith('WW1.')) return 'That is not a Warden\'s Watch save code.';
    const d=JSON.parse(decodeURIComponent(escape(atob(t.slice(4)))));
    if(d.game!=='wardens-watch' || !d.profile || d.profile.v!==1) return 'That code is damaged or from another game.';
    return d; }catch(e){ return 'That code is damaged or incomplete.'; }
}
function restoreSaveCode(d){
  for(const [k,key] of Object.entries(SAVE_CODE_KEYS())){ try{ const old=localStorage.getItem(key);
    if(old) localStorage.setItem(key+':before-restore', old); if(d[k]) localStorage.setItem(key, JSON.stringify(d[k])); else localStorage.removeItem(key); }catch(e){} }
  location.reload();
}
function openSaveCode(){
  const code=saveCode();
  openModal(`<h2>${ic('scroll')}Save code</h2><div class="sub">Your profile, campaigns and settings in one code. Keep it somewhere safe, or paste it on another device.</div>
    <textarea id="codeOut" readonly style="width:100%;height:90px;font:10px monospace;background:#1a120a;color:#e8dcc0;border:1px solid #5a4028;border-radius:6px;word-break:break-all">${esc(code)}</textarea>
    <div class="row"><button id="codeCopy">Copy code</button></div>
    <div class="sub" style="margin-top:10px">Restore: paste a code. It replaces everything on this device (the old data is kept as a backup).</div>
    <textarea id="codeIn" placeholder="WW1...." style="width:100%;height:60px;font:10px monospace;background:#1a120a;color:#e8dcc0;border:1px solid #5a4028;border-radius:6px"></textarea>
    <div class="sub" id="codeTip" style="margin:4px 0 0"></div>
    <div class="row"><button id="codeRestore">Restore</button><button id="codeDone" class="pri">Done</button></div>`,'parch',{close:openSettings});
  $('codeCopy').onclick=()=>{ const t=$('codeOut'); t.select();
    (navigator.clipboard?.writeText(code)||Promise.reject()).then(()=>{ $('codeCopy').textContent='Copied'; },()=>{ try{ document.execCommand('copy'); $('codeCopy').textContent='Copied'; }catch(e){ $('codeCopy').textContent='Select and copy'; } }); };
  $('codeRestore').onclick=()=>{ const d=readSaveCode($('codeIn').value);
    if(typeof d==='string') return setRich($('codeTip'),d);
    const b=$('codeRestore'); if(!b.dataset.armed){ b.dataset.armed='1'; b.textContent='Tap again to replace';
      return setRich($('codeTip'),`Code from ${d.at?.slice(0,10)||'an unknown date'}: ${Object.keys(d.profile.stars||{}).length} regions starred${d.save&&d.shelf?', with two campaigns':d.save||d.shelf?', with a run in progress':''}.`); }
    restoreSaveCode(d); };
  $('codeDone').onclick=openSettings;
}
function exportStats(){
  const data={game:"Warden's Watch", exported:new Date().toISOString(), since:P.stats.since, regions:P.stats.regions,
    profile:{stars:totalStars(), seals:Object.keys(P.seals).length, codex:Object.keys(P.codex).length, research:P.research, expedition:P.expedition,
      daily:{streak:P.daily.streak, bestStreak:P.daily.bestStreak}}};
  const json=JSON.stringify(data,null,1);
  openModal(`<h2>${ic('chart')}Play stats</h2><div class="sub">Kept only on this device. Copy or download them to share with whoever is running your playtest.</div>
    <textarea id="statsJson" readonly style="width:100%;height:220px;font:11px monospace;background:#1a120a;color:#e8dcc0;border:1px solid #5a4028;border-radius:6px">${esc(json)}</textarea>
    <div class="row"><button id="statsCopy">Copy</button><button id="statsDl" class="pri">Download</button></div>`,'parch',{close:openSettings});
  $('statsDl').onclick=()=>{ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([json],{type:'application/json'})); a.download='wardens-watch-stats.json'; a.click(); };
  $('statsCopy').onclick=()=>{ const t=$('statsJson'); t.select();
    (navigator.clipboard?.writeText(json)||Promise.reject()).then(()=>{ $('statsCopy').textContent='Copied'; },()=>{ try{ document.execCommand('copy'); $('statsCopy').textContent='Copied'; }catch(e){ $('statsCopy').textContent='Select and copy'; } }); };
}
const starsFor = lives => (STAR_RULES.find(r=>lives>=r.lives)||{stars:0}).stars;
const totalStars = () => Object.values(P.stars).reduce((a,b)=>a+b,0) + Object.keys(P.laurels).length;
// Research: points = stars + laurels + phase seals; spent = sum of rank costs bought.
const researchPoints = () => totalStars() + Object.values(P.seals).reduce((a,v)=>a+(v===true?PHASE_SEAL:v|0),0);
const researchSpent = () => Object.entries(P.research).reduce((a,[k,n])=>a+RESEARCH[k].cost.slice(0,n).reduce((x,y)=>x+y,0),0);
const researchLeft = () => researchPoints()-researchSpent();
const starsToSpend = () => { const n=researchLeft(); return Object.entries(RESEARCH).some(([k,r])=>r.cost[P.research[k]|0]<=n) ? n : 0; };   // 0 while they buy nothing yet
function R(eff){ let v=0; for(const [k,n] of Object.entries(P.research)) if(RESEARCH[k]?.eff===eff) v+=RESEARCH[k].per*n;
  return Math.min(RESEARCH_CAP, v); }
const starText = n => `${n}/3{star}`;   // a rich string: render with rich() / setRich() / fillRich()
function regionCleared(){   // called once when the last wave of a region is beaten
  if(G.side) return SIDE[G.side.mode].clear();
  const k=regionKey();
  for(const t of S.towers){ addRenown(t, S.heroic?RENOWN.gain.laurel:RENOWN.gain.region); gainInsight(t, INSIGHT.region); }
  const sig=S.heroic?SIGIL_GAIN.laurel:SIGIL_GAIN.region+(S.region.stronghold?SIGIL_GAIN.stronghold:0);
  G.sigils=(G.sigils|0)+sig; emit('sigils',{n:sig});
  if(S.heroic){ P.laurels[k]=true; S.result={heroic:true, t:0, shown:0, stars:0}; emit('laurel'); }
  else {
    const n=starsFor(S.lives); P.stars[k]=Math.max(P.stars[k]||0,n);
    S.result={stars:n, t:0, shown:0, best:P.stars[k]};
    S.afterClear={ gold:S.gold, sigils:G.sigils|0, towers:structuredClone(S.towers.map(saveTower)) };
    if(S.regionIdx===REGIONS.length-1 && !P.seals[phaseKey()]){ P.seals[phaseKey()]=true; S.result.seal=true; }   // phase complete
  }
  syncRoster();
}
const canHeroic = () => !onBridge() && (S.state==='cleared'||S.state==='world') && !S.heroic && S.afterClear && !P.laurels[regionKey()];
const heroesFrom = list => list.map(t=>({...structuredClone(t), cd:0, shot:0}));
function startHeroic(){
  const ac=S.afterClear; loadRegion(S.regionIdx,{gold:ac.gold, sigils:ac.sigils, towers:heroesFrom(ac.towers)},S.map);
  S.heroic=true; S.lives=HEROIC.lives; S.afterClear=ac;
  msg(`Heroic challenge: ${HEROIC.lives} lives, enemies +${Math.round((HEROIC.hpMult-1)*100)}% HP. Win for a laurel.`);
  saveGame();
}
function endHeroic(){   // lost the challenge: back to the cleared region, nothing lost
  const ac=S.afterClear; loadRegion(S.regionIdx,{gold:ac.gold, sigils:ac.sigils, towers:heroesFrom(ac.towers)},S.map);
  S.afterClear=ac; S.wave=S.clearedThrough=WAVES_PER_REGION; S.nextQueue=null; S.banner=0;
  S.state=S.regionIdx<REGIONS.length-1?'cleared':'world';
  msg('You fall back to camp. The region stays cleared.');
  saveGame();
}

// ===================== SIDE MODES (daily quest, expedition) =====================
// A side mode borrows the map without touching the campaign: G.side = {mode, stash, ...}. While it is set, nothing is
// saved, no renown or stars are written, and leaving (🍺 or the end card) restores the campaign from its save.
// Each mode in SIDE has start(), clear() (last wave beaten) and retry().
function enterSide(mode, extra){
  if(!G.side){ if(G.started) saveGame(); G.side={mode, stash:{phase:G.phase, faction:G.faction, build:G.build, sigils:G.sigils|0, started:G.started}}; }
  Object.assign(G.side, extra||{}); leaveHome();
}
function leaveSide(){
  const st=G.side.stash; G.side=null;
  G.phase=st.phase; G.faction=st.faction; G.build=st.build; G.sigils=st.sigils; G.started=false;
  if(!(st.started && loadSave())){ G.phase=st.phase; loadRegion(0); }
  showHome();
}
function sideSetup(regionIdx, o){   // fresh region for a side mode; o = {gold, lives, hpMul, speedMul, waveOffset, seed, ...}
  G.phase=1; loadRegion(regionIdx, null, 0);
  Object.assign(S, { gold:o.gold, lives:o.lives||20, startLives:o.lives||20, hpMul:o.hpMul||1, speedMul:o.speedMul||1,
    waveOffset:o.waveOffset||0, onlySp:o.onlySp||null, noPowers:!!o.noPowers, banner:3, rand:o.seed!=null?rng(o.seed):Math.random, crand:o.seed!=null?rng(o.seed^0x5bd1e995):S.crand });
  if(o.onlySp) G.build=o.onlySp;
  S.nextQueue=rollNext(); S.start={gold:S.gold, towers:[]};
}
const SIDE = {
  daily: { start:()=>startDaily(), retry:()=>startDaily(true), clear:()=>dailyCleared() },
  expedition: { start:()=>startExpedition(), retry:()=>startExpedition(), clear:()=>expeditionLegCleared(),
    waveClear:n=>expeditionWaveClear(n), lost:()=>expeditionLost() },
};

// Expedition
function openExpedition(){
  const E=P.expedition;
  openModal(`<h2>${ic('compass')}Expedition</h2><div class="sub">A roguelite march, apart from your campaign</div>
    <div class="facts">
      <div class="fact">${ic('map')}<span>${EXPEDITION.legs} of the realm's ${REGIONS.length} regions, drawn at random, against a random foe.<small>A fresh party with ${EXPEDITION.gold} gold. Enemies toughen every wave.</small></span></div>
      <div class="fact">${ic('star')}<span>Clear a wave, <b>draft 1 of ${EXPEDITION.offer} boons</b>.<small>Boons last for the rest of the run.</small></span></div>
      <div class="fact">${ic('heart')}<span>Fall once and the expedition ends.</span></div>
    </div>
    <div class="stats3"><div class="stat"><b>${E.best}</b><small>Best waves</small></div><div class="stat"><b>${E.runs}</b><small>Runs</small></div><div class="stat"><b>${E.wins}</b><small>Completed</small></div></div>
    <div class="row"><button id="xGo" class="pri">${ic('play')}Set out</button></div>`,'parch',{close:true});
  $('xGo').onclick=()=>{ closeModal(); startExpedition(); };
}
function startExpedition(){
  const order=shuffle(REGIONS.map((r,i)=>i)).slice(0,EXPEDITION.legs);
  enterSide('expedition',{order, leg:0, boons:{}, waves:0, picks:0, lives:null, done:false});   // a retry resets the run in place
  G.faction=pick(Object.keys(FACTIONS)); P.expedition.runs++; saveProfile();
  expeditionLeg({gold:EXPEDITION.gold, towers:[]});
}
function expeditionLeg(carry){
  const X=G.side;
  sideSetup(X.order[X.leg],{ gold:carry.gold, lives:X.lives||20, waveOffset:X.leg*WAVES_PER_REGION, hpMul:Math.pow(EXPEDITION.legHp,X.leg) });
  S.startLives=20;
  for(const t of carry.towers){ readyHero(t); [t.x,t.y]=freeSpot(t.x,t.y); S.towers.push(t); }
  msg(`{compass} Leg ${X.leg+1}/${X.order.length}: ${S.region.name} vs. ${faction().name}.${S.region.hazard?'{warn} '+S.region.hazard:''}`);
  arrive();
}
function expeditionWaveClear(n){ const X=G.side; X.waves+=n; X.picks+=n;
  P.expedition.best=Math.max(P.expedition.best,X.waves); saveProfile();
  if(S.state==='done') msg(X.done?`{compass} Expedition complete! ${X.waves} waves cleared.`:`{compass} Leg ${X.leg+1} done. March on when ready.`);
  offerBoon(); }
function offerBoon(){
  const X=G.side; if(!X || X.picks<=0 || S.state==='lost') return;
  const ok=Object.keys(BOONS).filter(k=>(X.boons[k]||0)<BOONS[k].max), opts=shuffle(ok).slice(0,EXPEDITION.offer);
  let h=`<h2>${ic('star')}Draft a boon</h2><div class="sub">${X.waves} wave${X.waves===1?'':'s'} cleared · ${X.picks>1?`${X.picks} picks waiting`:'pick one'}</div>`;
  for(const k of opts){ const b=BOONS[k], n=X.boons[k]||0;
    h+=`<button class="opt" data-k="${k}"><b>${ic(b.icon)} ${b.name}${n?` (${n+1})`:''}</b><small>${b.blurb}</small></button>`; }
  openModal(h,'parch');
  $('card').querySelectorAll('.opt').forEach(btn=>btn.onclick=()=>{ const k=btn.dataset.k, b=BOONS[k];
    X.boons[k]=(X.boons[k]||0)+1; X.picks--;
    if(b.gold) S.gold+=b.gold; if(b.lives) S.lives+=b.lives;
    closeModal(); emit('boon',{k}); msg(`{${b.icon}} ${b.name}: ${b.blurb}`);
    if(X.picks>0) offerBoon(); else pendingPick(); });
}
function expeditionLegCleared(){
  const X=G.side, last=X.leg>=X.order.length-1;   // the wave-clear hook right after counts the wave and offers its boon
  if(last){ P.expedition.wins++; saveProfile(); }
  X.lives=S.lives; X.done=last;
  S.result={stars:0, t:0, shown:0, expedition:true, last};
}
function expeditionNext(){
  const X=G.side; X.leg++; X.lives=S.lives; S.result=null;
  expeditionLeg({gold:S.gold+EXPEDITION.legGold, towers:S.towers});
}
function expeditionLost(){
  P.expedition.best=Math.max(P.expedition.best,G.side.waves); saveProfile();
  msg(`{compass} The expedition ends after ${G.side.waves} waves (best ${P.expedition.best}). Try again?`);
}

// Daily quest. Dates are the player's local calendar day; the seed hashes the date string.
const today = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const dayNum = s => Math.round(Date.UTC(...s.split('-').map((v,i)=>i===1?v-1:+v))/864e5);
const hashStr = s => { let h=2166136261; for(const c of s) h=Math.imul(h^c.charCodeAt(0),16777619); return h>>>0; };
function dailySpec(date=today()){
  const R=rng(hashStr('daily:'+date)), pickR=a=>a[Math.floor(R()*a.length)];
  const region=Math.floor(R()*REGIONS.length), faction=pickR(Object.keys(FACTIONS)), twist=pickR(Object.keys(DAILY.twists));
  const sp=pickR(Object.keys(SPECIES));
  return { date, region, faction, twist, sp, seed:hashStr('waves:'+date) };
}
const dailyStreak = () => { const d=P.daily; return d.last && dayNum(today())-dayNum(d.last)<=DAILY.grace ? d.streak : 0; };
function openDaily(){
  const d=dailySpec(), tw=DAILY.twists[d.twist], best=P.daily.best[d.date]||0, streak=dailyStreak();
  const next=DAILY.cloaks.find(c=>(P.daily.bestStreak||0)<c.at);
  openModal(`<h2>${ic('scroll')}Daily quest</h2><div class="sub">${d.date} · the same quest for every warden today</div>
    <div class="facts">
      <div class="fact">${ic('map')}<span><b>${REGIONS[d.region].name}</b> vs. <b>${FACTIONS[d.faction].name}</b><small>${REGIONS[d.region].desc}${REGIONS[d.region].hazard?' '+rich('{warn} '+REGIONS[d.region].hazard):''}</small></span></div>
      <div class="fact">${ic('dice')}<span>Twist: <b>${tw.name}</b><small>${tw.blurb}${tw.oneSpecies?` Today: <b>${SPECIES[d.sp].name}</b>.`:''}</small></span></div>
      <div class="fact">${ic('coin')}<span>A fresh party with ${Math.round(DAILY.gold*(tw.goldMul||1))} gold<small>Your campaign is untouched.</small></span></div>
    </div>
    <div class="stats3"><div class="stat"><b>${best?rich(starText(best)):'–'}</b><small>Best today</small></div><div class="stat"><b>${streak}</b><small>Day streak</small></div>
      <div class="stat"><b>${next?next.at:'✓'}</b><small>${next?`${next.title} cloak`:'All cloaks'}</small></div></div>
    <div class="note">Missing one day keeps your streak.</div>
    <div class="row"><button id="dGo" class="pri">${ic('play')}Begin</button></div>`,'parch',{close:true});
  $('dGo').onclick=()=>{ closeModal(); startDaily(); };
}
function startDaily(again){   // again = a retry, which skips the arrival scene
  const d=dailySpec(G.side?.date), tw=DAILY.twists[d.twist];
  enterSide('daily',{date:d.date});
  G.faction=d.faction;
  sideSetup(d.region,{ gold:Math.round(DAILY.gold*(tw.goldMul||1)), lives:tw.lives, hpMul:tw.hpMul, speedMul:tw.speedMul,
    waveOffset:DAILY.waveOffset, seed:d.seed, onlySp:tw.oneSpecies?d.sp:null, noPowers:tw.noPowers });
  msg(`{scroll} Daily quest: ${S.region.name} vs. ${faction().name}. Twist: ${tw.name}. ${tw.blurb}`);
  if(!again) arrive();
}
function dailyCleared(){
  const d=P.daily, date=G.side.date, n=(DAILY.stars.find(r=>S.lives>=r.f*S.startLives)||{stars:1}).stars;
  d.best[date]=Math.max(d.best[date]||0,n);
  if(d.last!==date && date===today()){ d.streak=dailyStreak()+1; d.last=date; d.bestStreak=Math.max(d.bestStreak||0,d.streak);
    const c=DAILY.cloaks.find(c=>c.at===d.streak); if(c) msg(`{scroll} ${d.streak}-day streak! The ${c.title} cloak is yours on every hero's Sheet.`); }
  const keep=Object.keys(d.best).sort().slice(-30); d.best=Object.fromEntries(keep.map(k=>[k,d.best[k]]));   // last 30 days
  saveProfile();
  S.result={stars:n, t:0, shown:0, best:d.best[date], daily:true, streak:d.streak};
  if(!/streak!/.test($('msg').textContent)) msg(`{scroll} Daily quest cleared! Streak: ${d.streak} day${d.streak===1?'':'s'}.`);
}

// ===================== TUTORIAL =====================
function powerStep(){   // the first map of the new campaign: your own two powers, one per wave, while there are foes to use them on
  const st=POWER_STEPS[P.tips.powers|0]; if(!st || G.home || G.side || G.phase!==1 || S.regionIdx!==0 || S.state!=='play' || S.noPowers || !S.waveActive || S.wave<st.wave || S.cd[st.k]>0) return null;
  const e=S.enemies.filter(e=>!e.dead && e.x>30 && e.x<W-30 && e.y>80 && e.y<H-60).sort((a,b)=>b.d-a.d)[0]; if(!e) return null;
  return S.aim===st.k ? { text:st.aim, point:{map:[e.x,e.y]}, done:'power' } : { text:st.text, point:{power:Object.keys(POWERS).indexOf(st.k)}, done:'power' };
}
function tutStep(){   // the active step, or null
  if(yearOn()) return powerStep();
  if(P.tutorial>=TUTORIAL.length || G.home || G.side || G.phase!==1 || S.regionIdx!==0 || S.heroic || S.state!=='play') return null;
  let st=TUTORIAL[P.tutorial];
  while(st && st.skip && st.skip()){ P.tutorial++; saveProfile(); st=TUTORIAL[P.tutorial]; }
  if(!st || (st.ready && !st.ready())) return null;
  return st;
}
function tutAdvance(ev){
  if(yearOn()) return;
  const st=tutStep(); if(!st || st.done!==ev) return;
  P.tutorial++; saveProfile(); sfx('coin');
  if(P.tutorial>=TUTORIAL.length) msg('You know the basics, warden. The rest is yours to discover.');
}
for(const ev of new Set(TUTORIAL.map(s=>s.done))) on(ev, ()=>tutAdvance(ev));
// Cast in any order and at any time: a power the player has used needs no lesson.
on('power',({k})=>{ if(!yearOn() || G.side || G.phase!==1 || S.regionIdx!==0) return; const n=P.tips.powers|0; if(POWER_STEPS[n]?.k!==k) return;
  P.tips.powers=n+1; saveProfile(); sfx('coin'); if(n+1===POWER_STEPS.length) S.tip={ k:'powers', text:POWER_LEARNT, t:TIP_SECS }; });
function tutSkip(){ if(yearOn()){ P.tips.powers=POWER_STEPS.length; saveProfile(); return; } P.tutorial=999; saveProfile(); msg('Tutorial skipped. Barkeep\'s advice in the tavern has the basics.'); }
function showTip(k,d){
  const tp=TIPS[k]; if(P.tips[k] || G.side || G.home || S.tip || tutStep() || (tp.when && !tp.when(d||{}))) return;
  P.tips[k]=1; saveProfile(); S.tip={k, text:tp.text, t:TIP_SECS}; emit('tip',{k});
}
for(const [k,tp] of Object.entries(TIPS)) on(tp.on, d=>showTip(k,d));
// A new place in the party (newSlot): the strip says so until it is filled, tapped away or the first wave starts. Not a one-time tip,
// and not part of the story, so it also reaches players who skip the campfire or have Story scenes off.
const slotOpen = () => !G.side && !G.home && !S.heroic && S.state==='play' && !S.wave && !S.waveActive && !S.slotSeen && !partyFull() && newSlot()>0;
const stripTip = () => S.tip&&S.tip.t>0 ? S.tip : slotOpen() ? {text:`{flag} A new hero wants to join (${S.towers.length}/${partyCap()}): tap a hero card.`} : null;
function drawTutorial(){
  const tp=stripTip(), st=tutStep()||(tp?{text:tp.text, point:{}, tip:true}:null); if(!st) return;
  const pulse=0.5+0.5*Math.sin(S.time*5);
  let px=null, py=null;
  if(st.point.map) [px,py]=st.point.map;
  if(st.point.power!==undefined) [px,py]=powerSlot(st.point.power);
  if(px!==null){ ctx.strokeStyle='#ffd27a'; ctx.lineWidth=3; circle(px,py,24+pulse*6); ctx.stroke();
    const ay=py-40-pulse*8; ctx.beginPath(); ctx.moveTo(px,ay+14); ctx.lineTo(px-9,ay); ctx.lineTo(px-3,ay); ctx.lineTo(px-3,ay-12); ctx.lineTo(px+3,ay-12); ctx.lineTo(px+3,ay); ctx.lineTo(px+9,ay); ctx.closePath(); inked('#ffd27a',2); }
  const k=view.k, y0=tutY(), h=tutH(), L=view.left+12*k, Rr=view.right-12*k; ctx.beginPath(); ctx.roundRect(L,y0,Rr-L,h,8*k); inked('#f0dcae',2.5*k);
  ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle='#5a2e12';
  let fs=14; const plain=st.text.replace(/\{\w+\}/g,'');   // shrink long lines to fit the strip (icons ~1.2em each)
  do { ctx.font=`bold ${fs*k}px Georgia`; } while(fs>9 && ctx.measureText(plain).width+(st.text.match(/\{\w+\}/g)||[]).length*fs*k*1.2>Rr-L-44*k && fs--);
  fillRich(st.text,(L+Rr)/2-8*k,y0+h/2+1,'#5a2e12');
  drawIc('close',Rr-18*k,y0+h/2,16*k);
  ctx.textBaseline='alphabetic';
}
const tipShowing = () => !tutStep() && !!stripTip();

// ===================== SOUND & FEEDBACK =====================
// Every sound is synthesized with Web Audio, so there are no asset files. An entry is either one tone that
// sweeps f[0] -> f[1] over dur seconds, or a short tune (notes, one every step seconds). noise:true = filtered noise.
const SFX = {
  physical:  { wave:'triangle', f:[220,110],  dur:0.07, vol:0.10 },
  fire:      { noise:true,      f:[1200,250], dur:0.18, vol:0.16 },
  cold:      { wave:'sine',     f:[1500,950], dur:0.12, vol:0.07 },
  lightning: { wave:'sawtooth', f:[1800,300], dur:0.08, vol:0.05 },
  radiant:   { wave:'sine',     f:[880,1320], dur:0.15, vol:0.06 },
  foeShot:   { wave:'triangle', f:[150,80],   dur:0.09, vol:0.09 },
  kill:      { wave:'square',   f:[330,700],  dur:0.06, vol:0.04 },
  tear:      { noise:true,      f:[900,3400], dur:0.42, vol:0.2 },   // a page of the history book
  crit:      { wave:'triangle', f:[700,1400], dur:0.12, vol:0.10 },
  leak:      { wave:'sawtooth', f:[220,70],   dur:0.35, vol:0.14 },
  place:     { wave:'triangle', f:[300,480],  dur:0.09, vol:0.10 },
  coin:      { wave:'square',   notes:[988,1319],           step:0.06, dur:0.09, vol:0.05 },
  level:     { wave:'triangle', notes:[523,659,784],        step:0.07, dur:0.14, vol:0.10 },
  fuse:      { wave:'triangle', notes:[392,523,659,784,1047], step:0.06, dur:0.18, vol:0.10 },
  fuseRise:  { wave:'sawtooth', f:[90,720],   dur:1.5,  vol:0.07, swell:true },
  fuseWind:  { noise:true,      f:[250,2600], dur:1.5,  vol:0.16, swell:true },
  fuseHit:   { noise:true,      f:[1400,70],  dur:0.7,  vol:0.30 },
  fuseBoom:  { wave:'sine',     f:[170,38],   dur:0.6,  vol:0.32 },
  fuseChord: { wave:'triangle', notes:[262,392,523,659,784], step:0.02, dur:1.3, vol:0.05 },
  sigil:     { wave:'triangle', notes:[440,660],            step:0.05, dur:0.28, vol:0.12 },
  drums:     { wave:'sine',     notes:[82,82,110,82,82,110,82], step:0.28, dur:0.2, vol:0.26 },
  stand:     { wave:'triangle', notes:[262,392,523,784], step:0.1, dur:0.4, vol:0.09 },
  tick:      { wave:'square',   f:[900,1100], dur:0.03, vol:0.02 },
  wave:      { wave:'square',   notes:[196,262],            step:0.16, dur:0.22, vol:0.06 },
  boss:      { wave:'sawtooth', notes:[110,104,98],         step:0.2,  dur:0.32, vol:0.12 },
  clear:     { wave:'triangle', notes:[523,659,784],        step:0.09, dur:0.16, vol:0.09 },
  panelNight:{ noise:true, f:[620,420], dur:2.6, vol:0.035 }, panelLow:{ wave:'sine', f:[98,82], dur:2.8, vol:0.14 },   // a still night; something large, breathing
  panelWind:{ noise:true, f:[260,150], dur:3.2, vol:0.09 },   // the story panels (PANEL_TIME)
  panelFire:{ noise:true, f:[1100,420], dur:2.6, vol:0.07 },
  regionClear:{ wave:'triangle', notes:[523,659,784,1047],  step:0.11, dur:0.25, vol:0.10 },
  lost:      { wave:'triangle', notes:[392,330,262,196],    step:0.18, dur:0.3,  vol:0.10 },
  star:      { wave:'triangle', f:[880,1760], dur:0.2,  vol:0.11 },
  laurel:    { wave:'triangle', notes:[523,659,784,1047,1319], step:0.08, dur:0.22, vol:0.10 },
  entangle:  { noise:true,      f:[400,1400], dur:0.35, vol:0.14 },
  flameStrike:{ noise:true,     f:[2000,120], dur:0.6,  vol:0.22 },
};
const SFX_GAP = 0.05;         // the same sound plays at most once per 50 ms (shots are very frequent at 3x)
const SHAKE = { leak:[0.25,4], boss:[0.4,5], bossKill:[0.5,6], power:[0.3,4] };   // [seconds, pixels]
const SETTINGS_KEY = 'wardens-watch:settings';
// Player settings (device-wide, separate from the run save and the profile). motion: auto follows the OS setting.
const SETTINGS_DEFAULT = { muted:false, volume:0.8, music:true, battleSounds:false, motion:'auto', scenes:true, icons:true, bigText:false, autoWave:false, autoSkills:true };
const settings = (()=>{ try{ return {...SETTINGS_DEFAULT, ...JSON.parse(localStorage.getItem(SETTINGS_KEY)||'{}')}; }catch(e){ return {...SETTINGS_DEFAULT}; } })();
const saveSettings = () => { try{ localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); }catch(e){} applySettings(); };
const osReduced = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const reducedMotion = () => settings.motion==='reduce' || (settings.motion==='auto' && osReduced());
function applySettings(){
  document.body.classList.toggle('calm',reducedMotion());
  document.body.classList.toggle('bigText',!!settings.bigText);
  if(audio.out) audio.out.gain.value=settings.volume;
  if(typeof resize==='function') resize();
}
const audio = { ctx:null, out:null, noise:null, last:{} };
function audioUnlock(){   // browsers only allow audio after a user gesture
  if(!audio.ctx){
    const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return;
    audio.ctx=new AC(); audio.out=audio.ctx.createGain(); audio.out.gain.value=settings.volume; audio.out.connect(audio.ctx.destination);
    const n=audio.ctx.createBuffer(1,audio.ctx.sampleRate,audio.ctx.sampleRate), d=n.getChannelData(0);
    for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
    audio.noise=n;
  }
  if(audio.ctx.state!=='running') audio.ctx.resume();   // an iPhone also says 'interrupted', after a call or another app
}
function tone(sd, f0, f1, at){
  const c=audio.ctx, g=c.createGain(); let src, sweep;
  if(sd.noise){ src=c.createBufferSource(); src.buffer=audio.noise; sweep=c.createBiquadFilter(); sweep.type='bandpass'; sweep.Q.value=1.2;
    src.connect(sweep); sweep.connect(g); sweep=sweep.frequency; }
  else { src=c.createOscillator(); src.type=sd.wave; src.connect(g); sweep=src.frequency; }
  sweep.setValueAtTime(f0,at); sweep.exponentialRampToValueAtTime(Math.max(20,f1),at+sd.dur);
  g.gain.setValueAtTime(0.0001,at); g.gain.exponentialRampToValueAtTime(sd.vol,at+(sd.swell?sd.dur*0.92:0.01));   // swell: builds up instead of fading out
  g.gain.exponentialRampToValueAtTime(0.0001,at+sd.dur);
  g.connect(audio.out); src.start(at); src.stop(at+sd.dur+0.02);
  return src;
}
function sfx(k, dur, mul=1){   // dur overrides the table's length, mul shifts the pitch; returns the playing sources so a long sound can be cut
  const sd=dur?{...SFX[k],dur}:SFX[k]; if(!sd || settings.muted || !audio.ctx || audio.ctx.state!=='running') return [];
  const now=audio.ctx.currentTime; if(now-(audio.last[k]||-1)<SFX_GAP) return []; audio.last[k]=now;
  return sd.notes ? sd.notes.map((f,i)=>tone(sd,f*mul,f*mul,now+i*sd.step)) : [tone(sd,sd.f[0]*mul,sd.f[1]*mul,now)];
}
const battleSfx = (...a) => settings.battleSounds ? sfx(...a) : [];   // what a battle makes by itself: off unless asked for (Ravi). What you do, and what you must hear (a foe gets through, a boss, a hero down), goes through sfx()
function shake(kind){ if(reducedMotion()) return; const [t,amp]=SHAKE[kind]; if(!(S.shake>0) || amp>=S.shakeAmp){ S.shake=t; S.shakeAmp=amp; } }
on('shot', d=>battleSfx(d.dtype));
on('kill', d=>{ battleSfx('kill'); if(d.e.role==='boss') shake('bossKill'); });
on('crit', ()=>battleSfx('crit'));
on('leak', ()=>{ sfx('leak'); shake('leak'); });
on('wave', d=>sfx(d.early?'coin':'wave'));
on('boss', ()=>{ sfx('boss'); shake('boss'); });
on('newTrait', d=>{ if(!G.side && !S.stand && G.warned?.[newsKey(d.k)]) return; const tr=TRAITS[d.k]; msg(`New foe: {${tr.icon}} ${tr.name}. ${tr.blurb}`); sfx('boss');
  const stack=S.fx.filter(f=>f.newTrait).length;
  S.fx.push({k:'txt',newTrait:true,x:W/2,y:H*0.2+stack*20,s:`{${tr.icon}} New: ${tr.name}!`,c:'#ffd27a',t:2.5,m:2.5}); });
on('kill', d=>addRenown(d.t, d.e.role==='boss'?RENOWN.gain.boss:RENOWN.gain.kill));
// Ascension feedback: Insight per kill and per wave, the Fortune capstone's bounty, sounds.
on('kill', d=>{ if(!d.t) return; gainInsight(d.t, d.e.role==='boss'?INSIGHT.boss:INSIGHT.kill);
  const b=towerStats(d.t,true).bounty; if(b) S.gold+=b; });
for(const k of ['clear','regionClear']) on(k, ()=>{ for(const t of S.towers) gainInsight(t, INSIGHT.wave); });
// Upgrades climb a scale, so a run of them builds up: levels from the last cap to the next one, nodes along their route.
const UP_SCALE = [0,2,4,5,7,9,11,12], upPitch = i => 2**(UP_SCALE[Math.max(0,Math.min(UP_SCALE.length-1,i))]/12);
on('move', ()=>sfx('place'));
on('level', d=>{ if(!d.t) return sfx('level'); const lo=(d.t.rank|0)?ASCENSION[(d.t.rank|0)-1].cap:1;
  if(d.t.level>=levelCap(d.t)) sfx('laurel'); else sfx('level',0,upPitch(d.t.level-lo-1)); });
on('pathLeft', ()=>sfx('place'));
on('potential', d=>d.n>=POTENTIAL[d.r].nodes.length ? sfx('laurel') : sfx('level',0,upPitch(d.n)));
on('sigils', d=>msg(`+${d.n}{sigil} sigils (${G.sigils} in hand). Spend them in a hero's sheet to Ascend past its level cap.`));
on('lost', ()=>syncRoster());
on('skillReady', d=>{ if(isAuto(d.t)) return; sfx('star'); S.fx.push({k:'txt',x:d.t.x,y:d.t.y-74,s:`${SKILLS[d.k].name} ready!`,c:CLASSES[d.k].color,t:1.2,m:1.2}); });
on('skill', d=>{ battleSfx(d.k==='wizard'?'fire':d.k==='sorcerer'?'lightning':d.k==='cleric'?'laurel':'level'); if(d.k==='wizard') shake('power'); });
on('renown', d=>{ sfx('level'); burst(d.t.x,d.t.y,'#ffd84a',16);
  S.fx.push({k:'txt',x:d.t.x,y:d.t.y-46,s:`{medal} ${d.tier.title}!`,c:'#ffd84a',t:2,m:2});
  const extra=d.tier.cloak?' New cloak colours on the Sheet.':d.tier.badge?' A new badge marks them on the field.':'';
  msg(`{medal} ${d.t.look.name} is now ${d.tier.title} (${d.t.renown} renown).${extra}`); });
on('shieldBreak', d=>{ battleSfx('crit'); comicWord(d.e.x,d.e.y,'CRACK!','#8fd0ff'); });
for(const ev of ['fuse','chord']) on(ev, d=>{ const k=codexKey(d.t.cls); if(!k || !newPage(d.t.cls)) return;
  P.codex[k]=true; saveProfile(); S.gold+=CODEX_REWARD;
  S.fx.push({k:'txt',x:d.t.x,y:d.t.y-46,s:`{book} New codex page! +${CODEX_REWARD}{coin}`,c:'#ffd27a',t:2.2,m:2.2});
  msg(`{book} Codex: ${className(d.t.cls)} discovered! "${CODEX_LORE[k]}" +${CODEX_REWARD}{coin}`); });   // the merge scene plays its sounds
on('bossPhase', d=>{ sfx('boss'); shake('boss');
  S.fx.push({k:'txt',x:d.e.x,y:d.e.y-d.e.r*4.9,s:`"${d.ph.say}"`,c:'#ff9a6a',t:BOSS_WARN+0.6,m:BOSS_WARN+0.6});
  msg(`${bossName()}: "${d.ph.say}"`); });
on('bossAct', ()=>battleSfx('flameStrike'));
on('foeShot', ()=>battleSfx('foeShot'));
on('heroDown', d=>{ sfx('leak'); shake('leak'); burst(d.t.x,d.t.y-10,'#e8402a',14); comicWord(d.t.x,d.t.y-30,'DOWN!','#ff7a5a');
  msg(`${d.t.look.name} is knocked down and stands up in ${HERO_HP.down} s`); });
on('boon', ()=>sfx('laurel'));
on('rockslide', d=>{ battleSfx('flameStrike'); shake('power'); if(d.hit.length) msg(`${slideKind(hz().slides).say} ${d.hit.map(t=>t.look.name).join(', ')} stunned.`); });
on('keg', d=>{ battleSfx('flameStrike'); shake('power'); burst(d.x,d.y,'#ff8a2a',22); burst(d.x,d.y,'#5a4a44',12); comicWord(d.x,d.y-20,'BOOM!','#ffb04a'); if(d.hit.length>1) msg(`{keg} A keg hit ${d.hit.map(t=>t.look.name).join(', ')}. Between waves, drag them apart.`); });
on('power', d=>{ sfx(d.k); if(d.k==='flameStrike') shake('power'); });
for(const k of ['place','clear','regionClear','lost','laurel']) on(k, ()=>{ if(!(k==='regionClear' && yearHold()) && !(music.win && k!=='place')) sfx(k); });   // no fanfare on the bridge, nor over the chord when a boss falls (js/music.js)
on('star', d=>{ audio.last.star=-1; sfx('star'); });
for(const ev of ['pointerdown','pointerup','touchend','click','keydown']) window.addEventListener(ev, audioUnlock, true);   // a finger going down may not count as a tap on an iPhone; lifting it does
$('bMute').onclick=()=>openSettings();

// Picks that were open when the game was closed: class at Lv3, abilities at their unlock levels.
// Every ability a hero could learn, in table order: those of its species, its kin's and its classes that it doesn't have.
const abilitySrc = k => ABILITIES[k].sp||ABILITIES[k].cls;
const abilityPool = t => Object.keys(ABILITIES).filter(k=>!t.abil.includes(k) && [t.sp,...(t.kin||[]),...t.cls].includes(abilitySrc(k)));
// The cards of one pick, ABILITY_CARDS at most and never random (F25): half from the hero's species, half from its classes, and
// either half fills up from the other when it runs short. A merged hero gets one card per species and class in turn, starting with
// those it has learned least from. A swap leaves a place for the ability it replaces, whose own species or class comes first.
function abilityOffer(t, swap){
  const pool=abilityPool(t), from=swap&&abilitySrc(swap), known=k=>k===from?-1:t.abil.filter(a=>abilitySrc(a)===k).length;
  const deal=ks=>{ const L=ks.map(k=>({n:known(k), cards:pool.filter(a=>abilitySrc(a)===k)})).sort((a,b)=>a.n-b.n);
    return [0,1,2,3].flatMap(i=>L.map(g=>g.cards[i]).filter(Boolean)); };
  const sp=deal([t.sp,...(t.kin||[])]), cl=deal(t.cls), size=ABILITY_CARDS-(swap?1:0), half=ABILITY_CARDS/2;
  const a=Math.min(sp.length, Math.max(half-(swap&&ABILITIES[swap].sp?1:0), size-cl.length));
  const cards=cl.slice(0,size-a), must=cl.find(k=>ABILITIES[k].shown);
  if(must && cards.length && !cards.includes(must)) cards[cards.length-1]=must;
  return [...sp.slice(0,a), ...cards];
}
const canRespec = t => !S.waveActive && abilityPool(t).length>0;   // free swaps between waves
const abilityUnlocks = lv => Object.entries(unlocks()).filter(([l,u])=>u==='ability' && +l<=lv).length;
function pendingPick(){
  if(S.state!=='play' && S.state!=='cleared' && S.state!=='world') return;
  for(const t of S.towers){
    if(t.level>=3 && !t.cls.length && !t.who) return chooseClass(t);
    if(t.abil.length<abilityUnlocks(t.level) && abilityPool(t).length) return chooseAbility(t);
  }
}
function resumePending(){
  if(G.needFaction) chooseFaction(()=>{ G.needFaction=false; S.banner=3; S.arrive=!S.wave; saveGame(); resumePending(); }, ()=>{ closeModal(); showHome(); });   // back: wait in the tavern, Continue asks again
  else if(G.needMutator && !G.side && G.phase>=2) chooseMutator(()=>{ G.needMutator=false; S.arrive=!S.wave; saveGame(); resumePending(); });
  else if(S.arrive) arrive();   // a new map: meet the foe first
  else pendingPick();
}

// ===================== AFTER-ACTION REPORT =====================
// Leaks are recorded from the 'leak' event; damage per hero is in the battle stats; S.aar resets when a wave starts from a quiet field.
on('leak',({e})=>{ if(!S.aar) S.aar={leaks:[]};
  S.aar.leaks.push({role:e.role, traits:[...(e.traits||[])], fogged:!!e.fogged && !hasTrait(e,'invisible'), lives:leakCost(e)}); });
const aarCause = l => l.traits.includes('outrider') ? 'outrider' : l.fogged ? 'fog' : ['invisible','flying','healer','split','shield'].find(k=>l.traits.includes(k)) || (l.role==='boss'?'boss':l.role==='tank'?'tank':'rush');
function aarSummary(){
  const a=S.aar||{leaks:[]}, groups={}, causes={};
  for(const l of a.leaks){ const k=[l.role,...l.traits].join('+'); (groups[k]||={role:l.role, traits:l.traits, n:0}).n++;
    const c=aarCause(l); causes[c]=(causes[c]||0)+l.lives; }
  const top=Object.entries(causes).sort((x,y)=>y[1]-x[1])[0];
  return { groups:Object.values(groups).sort((x,y)=>y.n-x.n), cause:top?.[0]||null, lives:a.leaks.reduce((x,l)=>x+l.lives,0),
    fogged:a.leaks.filter(l=>l.fogged).length };
}
const unitName = (role,n) => { const u=unitDef(role); return n>1 && !/s$/.test(u.name) ? u.name+'s' : u.name; };
function aarLine(){   // one line for the message bar after a wave that cost lives
  const r=aarSummary(); if(!r.lives) return '';
  const g=r.groups[0], what=`${g.n} ${unitName(g.role,g.n)}${g.traits.length?' ('+g.traits.map(k=>TRAITS[k].name.toLowerCase()).join(', ')+')':''}`;
  return `${r.lives} ${r.lives>1?'lives':'life'} lost, mostly ${what}${r.cause==='fog'?' through the fog':''}. ${answer(AAR_TIPS[r.cause])}`;
}
const aarTip = () => { const r=aarSummary(); return r.cause?answer(AAR_TIPS[r.cause]):''; };
function openReport(){
  const r=aarSummary();
  const rows=r.groups.slice(0,5).map(g=>`<div class="li"><b>${g.n} ${unitName(g.role,g.n)}</b><span>${g.traits.map(k=>`${ic(TRAITS[k].icon)} ${TRAITS[k].name}`).join(' · ')||'&nbsp;'}</span></div>`).join('');
  openModal(`<h2>${ic('scroll')}After-action report</h2><div class="sub">Wave ${S.wave} of ${S.region.name}. The line fell.</div>
    <div class="sec">Got through</div>${rows||'<div class="li dim">Nothing recorded</div>'}
    ${S.aar?.downs?`<div class="li"><b>${ic('stun')} ${S.aar.downs} knockdown${S.aar.downs>1?'s':''}</b><span>${AAR_TIPS[S.aar.kegs*2>=S.aar.downs?'keg':'raider']}</span></div>`:''}
    ${r.fogged?`<div class="li"><b>${ic('eye')} ${r.fogged} slipped through the fog</b><span>unseen by heroes without true sight</span></div>`:''}
    <div class="sec">Carried the wave</div>${battleTable('w',3)}
    ${r.cause?`<div class="sec">Try this</div><div class="li"><span>${rich(answer(AAR_TIPS[r.cause]))}</span></div>`:''}
    <div class="row"><button id="aarStats">${ic('chart')}Battle stats</button><button id="aarRetry" class="pri">${ic('play')}${S.heroic?'Leave Heroic':'Retry region'}</button></div>`, '', {close:true});
  $('aarStats').onclick=()=>openBattle('w',openReport);
  $('aarRetry').onclick=()=>{ closeModal(); $('bWave').click(); };
}

// ===================== FORTIFICATIONS =====================
// A fort sits on the road at path distance d. fortEffects() runs for every walking enemy each tick (flyers skip it)
// and returns the enemy's speed after caltrops and barricades; spike pits hit each foe once.
function tryFort(x,y){
  const k=S.fortPlacing, f=FORTS[k]; if(!f) return; if(f.beside) return tryRune(x,y);
  if(!onPath(x,y,22)) return msg(`${f.name}: place it on the road`);
  if(S.forts.length>=FORT_MAX) return msg(`The road holds ${FORT_MAX} fortifications at most`);
  const d=pathD(x,y), [px,py]=posAt(d);
  if(S.forts.some(o=>Math.abs(o.d-d)<26)) return msg('Too close to another fortification');
  const c=fortCost(k); if(S.gold<c) return msg(`Need ${c}{coin} for a ${f.name}`);
  payPiece(k);
  const fo={k, x:px, y:py, d, cost:c};
  if(f.uses) fo.uses=f.uses;
  if(f.hp) fo.hp=fo.maxHp=f.hp*hpScale(Math.max(1,S.wave+(S.waveActive?0:1)));
  S.forts.push(fo); burst(px,py,'#c98b4a',10); emit('fort',{f:fo});
  msg(`${f.name} built for ${c}{coin}. ${f.blurb} It lasts this region.`);
  saveGame(); return true;
}
function pathD(x,y){   // path distance of the road point nearest (x,y)
  let best=Infinity, bd=0;
  for(const sg of S.path.segs){ const dx=sg.x2-sg.x1, dy=sg.y2-sg.y1;
    const t=Math.max(0,Math.min(1,((x-sg.x1)*dx+(y-sg.y1)*dy)/(sg.len*sg.len))), dd=Math.hypot(x-(sg.x1+dx*t),y-(sg.y1+dy*t));
    if(dd<best){ best=dd; bd=sg.start+sg.len*t; } }
  return bd;
}
function fortEffects(e,sp,dt){
  for(const fo of S.forts){ const f=FORTS[fo.k];
    if(f.slow && Math.abs(e.d-fo.d)<f.r) sp*=f.slow;
    if(f.dmg && fo.uses>0 && Math.abs(e.d-fo.d)<f.r && !(e.spiked||=[]).includes(fo)){
      e.spiked.push(fo); fo.uses--; hit(e, f.dmg*hpScale(e.n), {pierce:99}, 'physical'); }
    if(f.hp && fo.hp>0 && e.d<fo.d && e.d+sp*dt>=fo.d-f.r-e.r){   // held at the barricade, chewing at it
      e.d=Math.max(e.d,fo.d-f.r-e.r); sp=0;
      fo.hp-=(e.role==='boss'?f.chew*f.bossChew:f.chew)*hpScale(e.n)*dt;
      if(fo.hp<=0){ burst(fo.x,fo.y,'#8a5a2a',14); comicWord(fo.x,fo.y,'CRASH!','#c98b4a'); emit('fortBroken',{f:fo}); } }
  }
  return sp;
}
function drawForts(){
  for(const fo of S.forts){ const f=FORTS[fo.k];
    if(fo.k==='caltrops'){ ctx.fillStyle='rgba(60,50,40,0.18)'; circle(fo.x,fo.y,f.r); ctx.fill();
      for(let i=0;i<9;i++){ const a=i*2.4, r=(i%3+1)*f.r/4, x=fo.x+Math.cos(a)*r, y=fo.y+Math.sin(a)*r;
        ctx.beginPath(); ctx.moveTo(x,y-4); ctx.lineTo(x+3.5,y+2.5); ctx.lineTo(x-3.5,y+2.5); ctx.closePath(); inked('#b8bec6',1.2); } }
    else if(fo.k==='spikes'){ ell(fo.x,fo.y,f.r,f.r*0.6); inked('#3a2414',2);
      for(let i=-2;i<=2;i++){ ctx.beginPath(); ctx.moveTo(fo.x+i*6-3,fo.y+3); ctx.lineTo(fo.x+i*6,fo.y-7); ctx.lineTo(fo.x+i*6+3,fo.y+3); ctx.closePath(); inked('#c9d2da',1.2); }
      ctx.font='bold 10px Georgia'; ctx.textAlign='center'; fillRich(String(fo.uses),fo.x,fo.y+f.r*0.6+11,'#fff3d6',3); }
    else if(fo.k==='barricade'){
      for(let i=-1;i<=1;i++){ ctx.save(); ctx.translate(fo.x+i*9,fo.y); ctx.rotate(i*0.35); ctx.beginPath(); ctx.roundRect(-3.5,-15,7,30,2); inked('#a8743a',1.8); ctx.restore(); }
      ctx.beginPath(); ctx.roundRect(fo.x-17,fo.y-4,34,8,2); inked('#c98b4a',1.8);
      const k=Math.max(0,fo.hp/fo.maxHp); ctx.fillStyle='rgba(12,10,7,.8)'; ctx.fillRect(fo.x-16,fo.y-24,32,4); ctx.fillStyle=k>0.4?'#9ad16a':'#e07a3a'; ctx.fillRect(fo.x-16,fo.y-24,32*k,4); }
  }
  if(S.fortPlacing && !FORTS[S.fortPlacing].beside && S.hover){ const [hx,hy]=S.hover, f=FORTS[S.fortPlacing], ok=onPath(hx,hy,22);
    ctx.setLineDash([6,5]); circle(hx,hy,f.r+6); ctx.strokeStyle=ok?'rgba(150,240,150,.85)':'rgba(240,100,80,.85)'; ctx.lineWidth=2; ctx.stroke(); ctx.setLineDash([]); }
}

// ===================== HAZARDS =====================
// Rockslides tick only while a wave is on the field. S.slide = {x,y,t} is the telegraphed one.
const slideKind = sl => SLIDE_KINDS[sl.kind||'rock'];
function updateHazards(dt){
  const sl=hz().slides; if(!sl) return;
  if(S.slide){ if((S.slide.t-=dt)<=0){ const {x,y}=S.slide; S.slide=null;
      const hit=S.towers.filter(t=>dist(t.x,t.y,x,y)<=sl.r); for(const t of hit) t.stunT=Math.max(t.stunT||0,sl.stun);
      S.fx.push({k:'ring',x,y,r:sl.r,c:slideKind(sl).c,t:0.6,m:0.6}); emit('rockslide',{x,y,hit}); }
    return; }
  if(!S.waveActive) return;
  S.slideT=(S.slideT??sl.every)-dt;
  if(S.slideT<=0){ S.slideT=sl.every; const [x,y]=sl.spots[Math.floor(S.crand()*sl.spots.length)]; S.slide={x,y,t:sl.warn}; }
}
function drawHazards(){   // live layer: fog banks and the rockslide warning (blocks are painted into the terrain)
  const h=hz(), calm=reducedMotion(), tint=h.fogTint;
  for(const f of h.fog||[]) for(let i=0;i<7;i++){ const a=i/7*Math.PI*2+(calm?0:S.time*0.15), rr=f.r*0.55;
    ctx.fillStyle=`rgba(${tint||'205,195,230'},0.28)`; circle(f.x+Math.cos(a)*rr,f.y+Math.sin(a)*rr*0.6,f.r*0.55); ctx.fill(); }
  for(const f of h.fog||[]){ ctx.fillStyle=`rgba(${tint||'220,212,240'},0.38)`; circle(f.x,f.y,f.r*0.72); ctx.fill();
    ctx.strokeStyle=`rgba(${tint||'235,228,250'},.6)`; ctx.setLineDash([4,7]); ctx.lineWidth=1.5; circle(f.x,f.y,f.r); ctx.stroke(); ctx.setLineDash([]); }
  const sl=h.slides;
  if(sl) for(const [x,y] of sl.spots){ ctx.strokeStyle='rgba(50,60,72,.7)'; ctx.setLineDash([4,6]); ctx.lineWidth=1.8; circle(x,y,sl.r); ctx.stroke(); ctx.setLineDash([]); }
  if(S.slide){ const k=1-S.slide.t/sl.warn, pulse=calm?0.5:0.5+0.5*Math.sin(S.time*14);
    circle(S.slide.x,S.slide.y,sl.r); ctx.fillStyle=`rgba(230,80,40,${0.12+0.18*pulse})`; ctx.fill();
    ctx.strokeStyle='#e8502a'; ctx.lineWidth=3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(S.slide.x,S.slide.y); ctx.arc(S.slide.x,S.slide.y,sl.r,-Math.PI/2,-Math.PI/2+Math.PI*2*k); ctx.closePath(); ctx.fillStyle='rgba(230,80,40,.18)'; ctx.fill();
    drawIc(slideKind(sl).icon||'warn',S.slide.x,S.slide.y,24); }
}
function paintBlocks(){   // called from terrainLayer(): scree under rockslide spots, then ponds, crevasses and lava pools
  const sl=hz().slides, sk=sl&&slideKind(sl), R=rng(mapSeed()*31+7);
  if(sl) for(const [x,y] of sl.spots){ circle(x,y,sl.r); ctx.fillStyle=`rgba(${sk.bed},.35)`; ctx.fill();
    for(let i=0;i<14;i++){ const a=R()*7, r=R()*sl.r*0.85; ell(x+Math.cos(a)*r,y+Math.sin(a)*r,2+R()*3,1.5+R()*2); inked(sk.bit,1); } }
  for(const b of hz().blocks||[]){
    if(b.ty) continue;   // a wall or a river, painted whole by yearGround()
    ctx.save(); ctx.translate(b.x,b.y);
    if(b.kind==='pond'){ ell(0,2,b.rx+5,b.ry+5); inked('#6b5a3a',2.5); ell(0,0,b.rx,b.ry); inked('#3d7fa8',2);
      ctx.fillStyle='rgba(255,255,255,.35)'; ell(-b.rx*0.35,-b.ry*0.35,b.rx*0.3,b.ry*0.14); ctx.fill();
      ctx.fillStyle='#4f9a4a'; for(const [px,py] of [[0.45,0.2],[-0.55,0.3],[0.1,-0.45]]){ ell(px*b.rx,py*b.ry,7,4); inked('#4f9a4a',1); }
      ctx.strokeStyle='#2f5a2a'; ctx.lineWidth=1.6; for(let i=0;i<5;i++){ const rx=b.rx*0.85+(i%2)*4, a=2.2+i*0.18; ctx.beginPath(); ctx.moveTo(Math.cos(a)*rx,Math.sin(a)*b.ry); ctx.lineTo(Math.cos(a)*rx-2,Math.sin(a)*b.ry-12); ctx.stroke(); } }
    else if(b.kind==='crevasse'){ ell(0,0,b.rx+4,b.ry+4); inked('#dfe9ef',2); ctx.beginPath();
      for(let i=0;i<=12;i++){ const a=i/12*Math.PI*2, r=0.7+0.3*((i*7)%3)/2; ctx.lineTo(Math.cos(a)*b.rx*r,Math.sin(a)*b.ry*r); } ctx.closePath(); inked('#1c2730',2);
      ctx.fillStyle='#3a4e5c'; ell(0,-b.ry*0.25,b.rx*0.6,b.ry*0.3); ctx.fill(); }
    else if(b.kind==='lava'){ ell(0,2,b.rx+6,b.ry+6); inked('#2a1410',2.5); ell(0,0,b.rx,b.ry); inked('#ff6a1a',2);
      ctx.fillStyle='#ffd04a'; for(const [px,py,r] of [[0.2,-0.3,0.28],[-0.3,0.25,0.2],[0.1,0.5,0.15]]){ ell(px*b.rx,py*b.ry,r*b.rx,r*b.ry*0.7); ctx.fill(); }
      ctx.strokeStyle='#8a2a10'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(-b.rx*0.5,-b.ry*0.1); ctx.lineTo(0,b.ry*0.05); ctx.lineTo(b.rx*0.4,-b.ry*0.15); ctx.stroke(); }
    else { const K=HAZARD_KINDS[b.kind]; ell(0,2,b.rx+5,b.ry+5); inked(K.rim,2.5); ell(0,0,b.rx,b.ry); inked(K.fill,2);
      if(K.deep){ ctx.fillStyle=K.deep; ell(0,b.ry*0.15,b.rx*0.7,b.ry*0.6); ctx.fill(); }
      if(K.lines){ ctx.strokeStyle=K.lines; ctx.lineWidth=1.6; for(const [px,py,q] of [[-0.3,-0.4,0.3],[0.25,0,0.38],[-0.2,0.45,0.3]]){ const x=px*b.rx, y=py*b.ry, w=q*b.rx;
        ctx.beginPath(); ctx.moveTo(x-w,y); ctx.quadraticCurveTo(x-w/2,y-4,x,y); ctx.quadraticCurveTo(x+w/2,y+4,x+w,y); ctx.stroke(); } } }
    ctx.restore();
  }
}

// ===================== UPDATE =====================
function update(dt){
  S.time+=dt; yearStep(); standTick(dt); drillTick(dt);
  if(S.shake>0) S.shake-=dt;
  if(S.waveActive) for(const k in S.cd) S.cd[k]=Math.max(0,S.cd[k]-dt);   // powers recharge only while a wave is on the field
  if(S.banner>0) S.banner-=dt;
  if(S.tip && (S.tip.t-=dt)<=0) S.tip=null;
  for(const f of S.fx){ f.t-=dt; if(f.k==='p'){ f.x+=f.vx*dt; f.y+=f.vy*dt; f.vx*=0.94; f.vy*=0.94; } if(f.k==='txt') f.y-=20*dt; }
  S.fx=S.fx.filter(f=>f.t>0);
  const R=S.result; if(R){ R.t+=dt; while(R.shown<R.stars && R.t>0.35*(R.shown+1)+0.3){ R.shown++; emit('star',{i:R.shown}); } }
  if(S.state!=='play') return;

  if(S.waveActive && S.queue.length){
    S.spawnT-=dt;
    if(!S.enemies.length) S.spawnT=Math.min(S.spawnT,PACING.emptyGap);   // nothing to shoot at: hurry the rest along
    if(S.spawnT<=0){ spawn(S.queue.shift()); S.spawnT=S.queue[0]?.role==='swarm'?PACING.swarmGap:PACING.gap; }
  }
  if(S.autoT>0 && !S.waveActive && !S.drag && !foeNews()){ if(!settings.autoWave || S.moveMode) S.autoT=0; else if((S.autoT-=dt)<=0){ S.autoT=0; startWave(); } }
  for(const e of S.enemies){
    if(e.dead) continue;   // burned by a story's fire earlier in this step
    if(S.stand && standFoe(e,dt)) continue;   // it has reached the hero on the bridge
    let sp=e.speed*S.region.speedMult*(S.speedMul||1);
    const free=sp; let slowed=0;   // for the Control stat: the pace this foe would walk at, and the share a hero's slow takes
    if(e.slowT>0){ sp*=e.slowF; slowed=1-e.slowF; e.slowT-=dt; }
    if(e.dashT>0){ sp*=e.dashMul; e.dashT-=dt; }
    if(e.rootT>0){ sp=0; e.rootT-=dt; credit(null,'hold',dt); }
    if(e.stagT>0) e.stagT-=dt;
    if(e.stunT>0){ if(sp>0) credit(e.stunBy,'hold',dt); sp=0; e.stunT-=dt; }
    if(e.markT>0) e.markT-=dt;
    if(e.phases){
      for(const ph of e.phases) if(!ph.done && e.hp<=e.maxHp*ph.at){ ph.done=true; e.warn={ph, t:BOSS_WARN}; emit('bossPhase',{e, ph}); }
      if(e.warn && (e.warn.t-=dt)<=0){ BOSS_ACTS[e.warn.ph.act](e,e.warn.ph); e.warn=null; emit('bossAct',{e}); }
    }
    if(!e.fogged && hz().fog && inFog(e)) e.fogged=true;   // for the after-action report
    if(!e.from && S.forts.length) { const was=sp; sp=fortEffects(e,sp,dt); if(sp<was) credit(null,'hold',dt*(was-sp)/free); }
    if(sp>0 && slowed>0) credit(e.slowBy,'hold',dt*slowed);   // nobody slows a foe that already stands still
    e.d+=sp*dt;
    if(e.d>=e.len && storyBreath(e)) continue;
    if(e.d>=e.len && yearHold()){ e.dead=true; continue; }   // nobody is lost while a friend holds the bridge (they stop in front of the hero: standFoe())
    if(e.d>=e.len){ e.dead=true; S.lives-=leakCost(e); emit('leak',{e}); continue; }
    if(e.from){ const k=e.d/e.len; e.x=e.from[0]+(e.to[0]-e.from[0])*k; e.y=e.from[1]+(e.to[1]-e.from[1])*k; }
    else [e.x,e.y]=posAt(e.d);
    if(e.atkT!==undefined && FOE_ATTACK.dmg[e.role]) foeAttack(e,dt);
    if(mut().regen && e.hp<e.maxHp) e.hp=Math.min(e.maxHp,e.hp+e.maxHp*mut().regen*dt);
    if(e.healT!==undefined && (e.healT-=dt)<=0){ const tr=TRAITS.healer; e.healT=tr.healEvery;
      for(const o of S.enemies) if(!o.dead && dist(o.x,o.y,e.x,e.y)<=tr.healR) o.hp=Math.min(o.maxHp,o.hp+o.maxHp*tr.heal);
      S.fx.push({k:'ring',x:e.x,y:e.y,r:tr.healR,c:'#6fe07a',t:0.4,m:0.4}); }
  }
  if(S.forts.length) S.forts=S.forts.filter(f=>f.hp===undefined||f.hp>0).filter(f=>f.uses===undefined||f.uses>0);
  updateZones(dt);
  updateHazards(dt);
  updateKegs(dt);
  updateRunes(dt);
  for(const t of S.towers){
    if(!updateHeroHealth(t,dt)) continue;
    t.cd-=dt; if(t.surgeT>0) t.surgeT-=dt; if(t.cheerT>0) t.cheerT-=dt;
    if(t.stunT>0){ t.stunT-=dt; continue; }
    if(t.cls.length) autoSkills(t,dt);
    if(t.cd>0) continue;
    const st=towerStats(t);
    const score=(TARGETING[t.target]||TARGETING.first).score;
    let target=null, best=-Infinity;
    for(const e of S.enemies){ if(e.dead || dist(e.x,e.y,t.x,t.y)>st.range || !canSee(e,st) || sightBlocked(t,e)) continue;
      const v=score(e,t); if(v>best){ best=v; target=e; } }
    if(target){ t.cd=st.rate*(t.surgeT>0?SKILLS.fighter.rateMul:1)/(t.cheerT>0?1+t.cheer:1); fire(t,st,target); }
  }
  S.enemies=S.enemies.filter(e=>!e.dead);

  if(S.lives<=0){ S.state='lost'; S.waveActive=false; msg(`The line has fallen! ${aarTip()||''} Tap Retry region.`); emit('lost'); saveGame();
    if(!G.side) openReport();
    if(G.side && SIDE[G.side.mode].lost) SIDE[G.side.mode].lost(); }
  else if(S.waveActive && !S.stand && !S.queue.length && !S.enemies.length){
    S.waveActive=false; S.kegs=[];   // a keg still in the air must not wound anybody after the healing
    let bonus=0; for(let n=(S.clearedThrough||0)+1;n<=S.wave;n++) bonus+=Math.round((20+5*n)*(1+(mut().gold||0)));   // one clear bonus per wave, called early or not
    mendAll();
    const nCleared=S.wave-(S.clearedThrough||0);
    S.clearedThrough=S.wave; S.gold+=bonus; emit(S.wave>=wavesHere()?'regionClear':'clear');
    if(settings.autoWave && S.wave<wavesHere()) S.autoT=PACING.autoDelay;
    if(S.wave>=wavesHere()){
      S.state=G.side?'done':S.regionIdx<REGIONS.length-1?'cleared':'world';
      regionCleared();
      if(!G.side) msg(S.heroic?'Heroic victory! You earned a laurel.'
        : S.state==='world'?(yearOn()&&G.phase<=3?`${S.region.name}: the last road of ${phaseName()}.`:`The world is safe... for now. Phase ${G.phase+1} awaits.`):`${S.region.name} is safe! March to the next region.`);
    } else { const a=aarLine(); msg(`Wave cleared  +${bonus}{coin}${a?' · '+a:''}`); }
    if(G.side && SIDE[G.side.mode].waveClear) SIDE[G.side.mode].waveClear(nCleared);
    saveGame();
  }
}

