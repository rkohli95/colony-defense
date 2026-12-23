// Warden's Watch: plays the campaign stories (data in stories.js): casts the player's heroes, runs the campfire talk after each
// region, applies choices and endings. Loaded after scene.js; the arrival scene asks storyIn() for its lines.
// ===================== STORY =====================
// G.story = { id, phase, from (region it started at), c: {part: hero uid}, p: {pick: option}, fx: [effects], ...what picks set }.
// It is saved with the run. G.told = the last region whose campfire was read. P.tales[id] = { n: times finished, p, keep } is for ever.
// Stories follow the Story scenes setting: with it off nothing is shown and nothing is chosen.
const taleAt = (phase=G.phase, i=S.regionIdx) => (phase-1)*REGIONS.length+i;
const storyNow = () => !G.side && settings.scenes && G.story && G.story.phase===G.phase ? STORIES[G.story.id]||null : null;
const storiesOf = f => Object.keys(STORIES).filter(k=>STORIES[k].foe===f);   // lightest first
const nextStory = f => storiesOf(f).reduce((a,k)=>(P.tales[k]?.n|0)<(P.tales[a]?.n|0)?k:a);   // the first one read least often
function beginStory(){   // on arrival: a new phase (or a run from before stories) gets its story
  if(G.side || !settings.scenes || (G.story && G.story.phase===G.phase)) return;
  G.story={ id:nextStory(G.faction), phase:G.phase, from:S.regionIdx, c:{}, p:{}, fx:[] }; saveGame();
}
// The final boss is the story's own, whatever army is on the road.
const bossFoe = () => { const s=storyNow(); return s && S.regionIdx===REGIONS.length-1 ? s.foe : G.faction; };
const unitDef = role => FACTIONS[role==='boss'?bossFoe():G.faction].units[role];
const bossName = () => { const s=storyNow(); return s && bossFoe()===s.foe ? s.bosses[S.regionIdx] : unitDef('boss').name; };

// ---- casting ----
const ODO = { name:'Odo, the camp cook', art:{ sp:'halfling', cls:[], look:{ skin:'#e8b88a', hair:'#c8763a', style:'short', cloak:'#8a6a3a', eyes:'#5a3a1e' } } };   // reads a part when the party is too small to fill it
const PARTS = { c:'captain', s:'shield', r:'recruit', w:'sworn', g:'guard', b1:'burnt' };
const castHero = part => S.towers.find(t=>t.uid && t.uid===G.story?.c[part]) || null;
function castParty(){   // keep everyone who is still here, fill the rest from heroes without a part
  const g=G.story; if(!g) return; const used=new Set(), T=S.towers, core=['captain','shield','recruit','sworn'];
  const best=(L,f)=>L.reduce((a,t)=>!a||f(t)>f(a)?t:a,null), free=()=>T.filter(t=>!used.has(t));
  for(const k of ['captain','sworn','shield','recruit']){ const t=castHero(k); if(t && used.has(t)) delete g.c[k]; else if(t) used.add(t); else {   // a merge can leave one hero with two parts: the second goes to someone else
    if(k==='captain' && g.c.captain && T.length) g.handed=true; delete g.c[k]; } }
  const sw=castHero('sworn'); if(sw && sw.cls.length<2 && free().some(t=>t.cls.length>1)){ used.delete(sw); delete g.c.sworn; }   // a real multiclass hero has come along
  const pickFor={ captain:()=>best(free(),t=>(t.renown||0)*100+t.level), shield:()=>best(free(),t=>(t.downs|0)*1e4+(SPECIES[t.sp].hp)*(t.cls.some(k=>CLASSES[k].guard)?2:1)),
    recruit:()=>free().at(-1), sworn:()=>best(free(),t=>t.cls.length*100+t.level) };
  for(const k of core) if(!g.c[k]){ const t=pickFor[k](); if(t){ g.c[k]=t.uid; used.add(t); } }
  const late=S.regionIdx>3;   // parts a story hands out at region 4, for anyone who joined it later
  for(const [k,id,to] of [['guard','hatchling','captain'],['burnt','nights','recruit']]) if((g.c[k] || (late && g.id===id)) && !castHero(k)) g.c[k]=g.c[to]||g.c.captain;
  if(late && g.id==='hatchling') g.pet||='Ember';
}
const castAll = () => Object.fromEntries(Object.values(PARTS).map(k=>[k,castHero(k)]));
on('fuse',({t,from})=>{ const g=G.story, b=from[1]; if(G.side) return;   // the part, the name and the history all carry over
  t.with=[...(t.with||[]), b.look.name, ...(b.with||[])].slice(0,4); t.downs=(t.downs|0)+(b.downs|0);
  t.deeds=[...(t.deeds||[]), ...(b.deeds||[]).filter(d=>d.burn)]; deed(t,'fuse',b.look.name); (S.fusedBy||=[]).push(t.uid); if(b.mark) t.mark=b.mark;
  if(g) for(const k in g.c) if(g.c[k]===b.uid) g.c[k]=t.uid; });

// ---- what heroes remember ----
// t.deeds = [{k, r (region index), x}], t.downs = times knocked down. A deed with burn was given to the lantern (Ten Nights); by = who told it back.
const DEEDS = {
  join:{ icon:'flag',   text:(d,r)=>`Joined at ${r}`,                 say:(d,r)=>`I joined you at ${r}. I only meant to stay a week.` },
  cls: { icon:'star',   text:(d,r)=>`Became a ${CLASSES[d.x]?.name||'hero'} at ${r}`, say:(d,r)=>`You were there the day I became a ${CLASSES[d.x]?.name||'hero'}. You pretended not to be proud.` },
  fuse:{ icon:'rings',  text:(d,r)=>`Became one with ${d.x} at ${r}`,  say:(d,r)=>`${d.x} and I took one name at ${r}, and you made room for both of us.` },
  boss:{ icon:'skull',  text:(d,r)=>`Struck down ${d.x} at ${r}`,      say:(d,r)=>`At ${r}, when ${d.x} came for us, you held, so I held.` },
  rank:{ icon:'sigil',  text:(d,r)=>`Became ${ASCENSION[d.x]?.name||'more'} at ${r}`, say:(d,r)=>`At ${r} you gave me everything we had, and told me it was my turn.` },
};
const deedPlace = d => REGIONS[d.r]?.name||'the road', deedText = d => DEEDS[d.k].text(d,deedPlace(d));
function deed(t,k,x){ if(!t || G.side) return; const L=t.deeds||=[]; if(k==='boss' && L.some(d=>d.k==='boss'&&d.x===x)) return;
  L.push({k, r:S.regionIdx, ...(x!==undefined?{x}:{})}); while(L.length>10) L.splice(Math.max(1,L.findIndex((d,i)=>i>0&&!d.burn)),1); }   // keeps the first and the newest
on('place',({t})=>{ deed(t,'join'); (S.joined||=[]).push(t.uid); }); on('classPick',({t})=>deed(t,'cls',t.cls[0])); on('ascend',({t,})=>deed(t,'rank',t.rank));
on('kill',({e,t})=>{ if(e.role==='boss' && t){ deed(t,'boss',bossName()); S.bossBy=t.uid; } });
on('heroDown',({t})=>{ if(G.side) return; t.downs=(t.downs|0)+1; (S.downed||={})[t.uid]=(S.downed[t.uid]|0)+1; });
const cleanDeeds = a => (Array.isArray(a)?a:[]).filter(d=>d && Object.hasOwn(DEEDS,d.k)).slice(0,12).map(d=>({ k:d.k, r:num(d.r,0,REGIONS.length-1,0)|0,
  ...(d.x!==undefined?{x:typeof d.x==='number'?d.x:String(d.x).slice(0,60)}:{}), ...(d.burn?{burn:1}:{}), ...(d.by?{by:String(d.by).slice(0,16)}:{}) }));
const memoryOf = t => (t.deeds||[]).find(d=>!d.burn);
function burnMemory(t){ if(!t) return; let d=memoryOf(t); if(!d){ d={k:'join', r:G.story?.from|0}; (t.deeds||=[]).push(d); } d.burn=1; }
const times = n => n<1?'not once, yet':n===1?'once':n===2?'twice':`${n} times`;

// ---- effects of choices ----
// STORY_FX: gold now (scaled by how deep the campaign is), the rest from the next region on for n regions (1 unless said):
// hp = foes' HP, lives = added to the 20, forts = fort prices, range = heroes' range, breath = one saving burst of fire per region.
const storyGold = n => Math.round(n*(1+taleAt()));
function applyFx(fx){ if(!fx) return; const {gold,n=1,...rest}=fx; if(gold) S.gold=Math.max(0,S.gold+storyGold(gold));
  if(Object.keys(rest).length) G.story.fx.push({at:taleAt()+1, n, ...rest}); }
function taleMods(){ const m={hp:1,lives:0,forts:1,range:1,breath:0}; if(G.side || !G.story) return m; const i=taleAt();
  for(const f of G.story.fx) if(i>=f.at && i<f.at+f.n){ for(const k of ['hp','forts','range']) if(f[k]) m[k]*=f[k]; m.lives+=f.lives|0; m.breath+=f.breath|0; } return m; }
function fxNote(fx){ if(!fx) return ''; const p=v=>`${Math.round(Math.abs(v-1)*100)}%`, later=[], g=fx.gold?Math.max(-Math.floor(S.gold),storyGold(fx.gold)):0;
  if(fx.lives) later.push(`${fx.lives>0?'+':'-'}${Math.abs(fx.lives)}{heart}`); if(fx.hp) later.push(`foes ${p(fx.hp)} ${fx.hp>1?'tougher':'weaker'}`);
  if(fx.forts) later.push(`forts ${p(fx.forts)} ${fx.forts>1?'dearer':'cheaper'}`); if(fx.range) later.push(`${fx.range>1?'+':'-'}${p(fx.range)} range`); if(fx.breath) later.push('a burst of fire saves the line once');
  return [g?`${g>0?'+':'-'}${Math.abs(g)}{coin}`:'', later.length?`${fx.n>1?`Next ${fx.n} regions`:'Next region'}: ${later.join(', ')}`:''].filter(Boolean).join(' · '); }
// A foe is about to get past and the party has fire to spare: burn it and everything close behind. True if it was saved.
function storyBreath(e){
  if(!(S.breath>0) || e.role==='boss') return false; S.breath--;
  for(const o of S.enemies) if(!o.dead && o.role!=='boss' && (o===e || o.len-o.d<140)){ o.dead=true; S.gold+=o.reward; burst(o.x,o.y,'#ff7a2a',12); emit('kill',{e:o}); }
  S.fx.push({k:'ring',x:e.x,y:e.y,r:140,c:'#ff7a2a',t:0.7,m:0.7}); comicWord(e.x,e.y-20,'FWOOSH!','#ff9a4a'); sfx('flameStrike'); shake('power');
  msg(`{fire} ${G.story?.pet||castHero('captain')?.look.name||'Dragonfire'} saves the line!`); return true;
}
function cleanStory(d){   // from a save
  if(!d || typeof d!=='object' || !Object.hasOwn(STORIES,d.id)) return null; const o=v=>v&&typeof v==='object'?v:{}, str=(v,n)=>typeof v==='string'?v.slice(0,n):undefined, K=STORIES[d.id].picks;
  return { id:d.id, phase:num(d.phase,1,999,1)|0, from:num(d.from,0,REGIONS.length-1,0)|0, c:Object.fromEntries(Object.entries(o(d.c)).filter(([k,v])=>Object.values(PARTS).includes(k)&&typeof v==='string')),
    p:Object.fromEntries(Object.entries(o(d.p)).filter(([k,v])=>Object.hasOwn(K,k)&&typeof v==='string').map(([k,v])=>[k,v.slice(0,24)])),
    fx:(Array.isArray(d.fx)?d.fx:[]).slice(0,12).map(f=>({ at:num(f?.at,0,1e5,0)|0, n:num(f?.n,1,10,1)|0, hp:num(f?.hp,0.5,2,1), forts:num(f?.forts,0.2,3,1), range:num(f?.range,0.5,2,1), lives:num(f?.lives,-10,20,0)|0, breath:num(f?.breath,0,3,0)|0 })),
    ...Object.fromEntries([['pet',16],['lost',16],['decree',60]].map(([k,n])=>[k,str(d[k],n)]).filter(([,v])=>v)), ...(d.done?{done:true}:{}) };
}

// ---- lines ----
const condOk = (c,p=G.story?.p||{}) => { if(!c) return true; const not=c[0]==='!', ok=c.replace('!','').split('&').every(q=>{ const [k,v]=q.split('='); return (p[k]??'b')===v; }); return not?!ok:ok; };   // a pick from before you joined the story counts as b
const storyTok = t => { const g=G.story||{c:{}}, nm=k=>castHero(k)?.look.name||'Odo', w=castHero('sworn'), h=talk?.hero;
  const V={ captain:nm('captain'), shield:nm('shield'), recruit:nm('recruit'), sworn:nm('sworn'), guard:nm('guard'), burnt:nm('burnt'), second:(h||w)?.with?.[0]||nm('shield'), pet:g.pet||'The hatchling', lost:g.lost||'mother',
    villain:STORIES[g.id]?.villain.name, region:S.region.name, foe:faction().name, downs:times(castHero('shield')?.downs|0), downsHere:times(S.downed?.[h?.uid]|0) };
  return t.replace(/\[(\w+)\]/g,(m,k)=>V[k]??m); };
function speaker(who){   // { name, art, hero, kind }
  const s=STORIES[G.story?.id]; if(who.sp) return { name:who.look.name, hero:who, kind:'hero' };
  if(who==='n') return { kind:'nar' };
  if(PARTS[who]){ const t=castHero(PARTS[who]); return t?{ name:t.look.name, hero:t, kind:'hero' }:{ ...ODO, kind:'hero' }; }
  if(who==='v') return { ...s.villain, kind:'foe' };
  if(who==='b') return { name:bossName(), art:bossFoe(), kind:'foe' };
  const o=s.npcs[who]||{}, c=castHero('captain'); if(o.lost) return { name:`${c?.look.name||'The Captain'}'s ${G.story.lost||'mother'}`, art:{ sp:c?.sp||'human', cls:[], look:{ ...(c?.look||ODO.art.look), hair:'#cfc8be', style:'long', cloak:'#7a8a9a' } }, kind:'npc' };
  return { ...o, kind:typeof o.art==='string'&&o.art.startsWith('crest')&&who!=='nib'?'foe':'npc' };
}
const speakerArt = o => o.hero ? portraitSVG(o.hero) : !o.art ? '' : typeof o.art!=='string' ? portraitSVG({...o.art, look:{...o.art.look, name:esc(o.name)}}) : o.art.startsWith('crest:') ? factionCrest(o.art.slice(6)) : bossSVG(o.art);
function storyLines(text){   // a block of lines, conditions applied: [{who, text} | {pick} | {star}]
  return text.split('\n').flatMap(l=>{ const [,c,rest]=/^(?:\(([^)]+)\) )?(.*)$/.exec(l); if(!condOk(c)) return [];
    if(rest[0]==='@') return [{pick:rest.slice(1)}]; if(rest[0]==='*') return [{star:rest.slice(1)}];
    const i=rest.indexOf(': '); return [{who:rest.slice(0,i), text:rest.slice(i+2)}]; });
}
function storyIn(){   // lines for the arrival scene, or null
  const s=storyNow(), g=G.story, i=S.regionIdx; if(!s) return null; castParty();
  const away=bossFoe()!==s.foe, late=g.from===i && i>=4 ? [{who:'n', text:s.so[i>=7?1:0]}] : [];
  const L=storyLines(s.road[i].in).filter(l=>!(l.who==='b' && away));
  if(G.faction!==s.foe && (i===4||i===7)) L.unshift(...storyLines(s.join));
  return [...late,...L].map(l=>{ const o=speaker(l.who); return { who:o.kind==='nar'?'narrator':o.kind==='hero'?'hero':'boss', name:o.name, hero:o.hero||null, text:storyTok(l.text) }; }).filter(l=>l.who!=='hero'||S.towers.length);
}

// ---- the campfire ----
let talk=null;
const talkKey = () => String(taleAt());
const talkDue = () => !G.side && settings.scenes && !S.heroic && (S.state==='cleared'||S.state==='world') && G.told!==talkKey() && (storyNow()||S.towers.length>0);
function firesideFacts(t){ const top=battleSummary('r').rows[0]; return { downs:S.downed?.[t.uid]|0, fused:!!S.fusedBy?.includes(t.uid), boss:S.bossBy===t.uid, lives:S.lives,
  isNew:taleAt()>0 && !!S.joined?.includes(t.uid), top:top?.t===t && (top.v.dmg||0)>0, n:S.towers.length }; }
function fireside(){   // the hero with the most to say; not the one who spoke last time, if there is a choice
  const L=S.towers.map(t=>({t, i:FIRESIDE.findIndex(f=>f.when(firesideFacts(t)))})).filter(o=>S.towers.length<2 || o.t.uid!==G.spoke);
  if(!L.length) return []; const lo=Math.min(...L.map(o=>o.i)), {t}=pick(L.filter(o=>o.i===lo)), f=FIRESIDE[lo];
  return [{ who:t, text:pick(f.say), soft:true, ask:f.ask }];
}
function openTalk(after){
  const s=storyNow(), i=S.regionIdx; cancelMode(true); if(s) castParty();
  const items=s?storyLines(s.road[i].out):[], big=items.some(x=>x.pick && G.story.p[x.pick]===undefined);
  if(s && G.story.handed){ items.unshift({who:'n', text:'[captain] picks up the Captain\'s cloak, and shakes the dust out, and does not say anything about it.'}); }
  if(s) delete G.story.handed;
  if(!big && !(s && i===REGIONS.length-1)) items.push(...fireside());
  talk={ S, after, items, T:0, at:0, cur:null, hero:null, calm:reducedMotion(), L:null };
  $('tkTitle').innerHTML=`<div class="mgKick">${s?esc(s.name):'By the fire'}</div><small>${S.region.name}</small>`;
  document.activeElement?.blur?.(); $('talk').classList.remove('hidden'); S.paused=true; talkNext(); talkDraw();
}
function starLines(k){   // lines made from the player's own heroes
  if(k==='deeds') return S.towers.filter(t=>t!==castHero('captain')).slice(0,4).map((t,i)=>{ const L=(t.deeds||[]).filter(d=>!d.burn), d=L.filter(d=>d.k!=='join').at(-1)||L[0]; return { who:t, text:d?DEEDS[d.k].say(d,deedPlace(d)):['I was there from the start. I\'m still here.','I followed you up this road. I\'m not done.'][i%2] }; });
  if(k==='hall'){ const here=new Set(S.towers.map(t=>t.uid)), L=Object.entries(P.roster).filter(([u])=>!here.has(u) && !u.startsWith('tale:')).map(([,o])=>o).sort((a,b)=>b.renown-a.renown).slice(0,4);
    return [...(L.length?[{who:'n', text:'There is somebody on the wall. They were not there before. They are standing on your side of the road.'}, ...L.map(o=>({who:{sp:o.sp, cls:o.cls, look:o.look, renown:o.renown}, text:'Present.'}))]:[]), ...S.towers.slice(0,8-L.length).map(t=>({who:t, text:'Present.'}))]; }
  return [];
}
function talkNext(){
  const m=talk; if(!m) return; m.at=m.T; m.pick=null;
  while(m.items.length){ const x=m.items.shift(), s=STORIES[G.story?.id];
    if(x.star){ m.items.unshift(...starLines(x.star)); continue; }
    if(x.pick){ const K=s.picks[x.pick], was=G.story.p[x.pick];
      if(was!==undefined){ m.items.unshift(...storyLines(K.o[was]?.say||K.say||'n:  ').filter(l=>l.text.trim())); continue; }   // chosen before the game was closed
      if(K.hero && !S.towers.length) continue;
      return talkPick(x.pick,K); }
    return talkSay(x); }
  endTalk();
}
function talkSay(x){
  const m=talk, o=speaker(x.who); m.cur=o; m.hero=o.hero||null; const text=storyTok(x.text);
  $('tkBox').className=o.kind; $('tkFace').innerHTML=speakerArt(o); $('tkName').textContent=o.name||''; $('tkText').textContent=text; $('tkPick').innerHTML='';
  $('tkTap').textContent=x.ask?'':m.items.length?'Tap to go on':m.after?'Tap to march on':'Tap to break camp';
  if(x.ask) talkOptions(x.ask.map(([label,,pay])=>({label, note:pay==='hero'?`${x.who.look.name} +${INSIGHT.talk}{orb}`:`Everyone +${INSIGHT.talkAll}{orb}`})),i=>{ const [,reply,pay]=x.ask[i];
    if(pay==='hero') gainInsight(x.who,INSIGHT.talk); else for(const t of S.towers) gainInsight(t,INSIGHT.talkAll);
    G.told=talkKey(); G.spoke=x.who.uid; saveGame(); sfx('star'); talkSay({who:x.who, text:reply}); });
  talkFit();
}
function talkFit(){ const b=$('tkBox'); b.classList.toggle('tight',b.scrollHeight>b.clientHeight+1); b.scrollTop=0; }
function talkOptions(L,go){
  const el=$('tkPick'); el.innerHTML=L.map((o,i)=>`<button data-i="${i}">${o.art?`<span class="pv">${o.art}</span>`:''}<span><b>${esc(storyTok(o.label))}</b>${o.note?`<small>${rich(o.note)}</small>`:''}</span></button>`).join('');
  talk.pick=true; $('tkSkip').classList.toggle('hidden',true);
  el.querySelectorAll('button').forEach(b=>b.onclick=ev=>{ ev.stopPropagation(); if(talk?.T-talk?.at<0.25) return; el.innerHTML=''; talk.pick=null; $('tkSkip').classList.remove('hidden'); sfx('tick'); go(+b.dataset.i); });   // 0.25 s: the tap that opened it must not choose
}
function talkPick(key,K){
  const m=talk, g=G.story, cap=castHero('captain'); m.at=m.T; m.cur=null; m.hero=null;
  const head=t=>{ $('tkBox').className='ask'; $('tkFace').innerHTML=''; $('tkName').textContent=''; $('tkText').textContent=storyTok(t); $('tkTap').textContent=''; };
  const took=(v,o)=>{ g.p[key]=v; applyFx(o?.fx||K.fx); o?.act?.(g,cap); if(o?.lost) g.lost=o.lost; m.items.unshift(...storyLines(o?.say||K.say||'n:  ').filter(l=>l.text.trim())); saveGame(); talkNext(); };
  head(K.ask);
  if(K.text) return talkWrite(K.text,60,v=>{ g[key]=v; took('own'); });
  if(K.hero){
    talkOptions(S.towers.map(t=>{ const d=memoryOf(t); return { art:portraitSVG(t), label:t.look.name, note:K.memory?`${d?deedText(d):'The road they grew up on'}`:'' }; }),i=>{ const t=S.towers[i];
      if(K.memory){ g.c.burnt=t.uid; burnMemory(t); return took('hero'); }
      g.c.guard=t.uid; head('What do you call it?'); talkWrite(K.name,14,v=>{ g.pet=v; took('hero'); }); }); return talkFit(); }
  const ks=Object.keys(K.o); talkOptions(ks.map(k=>({label:K.o[k].label, note:fxNote(K.o[k].fx)})),i=>took(ks[i],K.o[ks[i]])); talkFit();
}
function talkWrite(ideas,max,go){   // a few ideas to tap, or the player's own words
  talkOptions(ideas.map(t=>({label:t})),i=>go(ideas[i]));
  $('tkPick').insertAdjacentHTML('beforeend',`<form><input id="tkOwn" maxlength="${max}" placeholder="Or write your own" aria-label="Write your own" enterkeyhint="done"><button type="submit">Say it</button></form>`);
  const f=$('tkPick').querySelector('form'); f.onclick=ev=>ev.stopPropagation(); f.querySelector('button').onclick=null;
  f.onsubmit=ev=>{ ev.preventDefault(); const v=$('tkOwn').value.trim().slice(0,max); if(!v) return $('tkOwn').focus(); $('tkOwn').blur(); $('tkPick').innerHTML=''; talk.pick=null; $('tkSkip').classList.remove('hidden'); sfx('tick'); go(v); };
  talkFit();
}
function endTalk(){
  const m=talk; if(!m) return; talk=null; $('talk').classList.add('hidden'); G.told=talkKey(); const g=G.story, s=storyNow();
  if(s && S.regionIdx===REGIONS.length-1 && !g.done){ g.done=true; s.finish(g,castAll()); const o=P.tales[g.id]; P.tales[g.id]={ n:(o?.n|0)+1, p:{...g.p}, ...(g.keep?{keep:g.keep}:{}) }; delete g.keep; saveProfile(); sfx('laurel'); msg(`{book} ${s.name}: the end. The tavern will be talking about it.`); }
  if(S.afterClear) S.afterClear={ gold:S.gold, sigils:G.sigils|0, towers:structuredClone(S.towers.map(saveTower)) };   // what a lost Heroic falls back to
  S.paused=!$('modal').classList.contains('hidden'); saveGame();
  if(m.after) m.after(); else if(!S.paused) pendingPick();
}
function talkTap(){ const m=talk; if(!m || m.pick || m.T-m.at<0.15) return; sfx('tick'); talkNext(); }
function talkSkip(){ const m=talk; if(!m || m.pick) return;   // straight to the next choice, or out
  while(m.items.length && !(m.items[0].pick && G.story.p[m.items[0].pick]===undefined)) m.items.shift(); talkNext(); }
$('talk').addEventListener('click',talkTap);
$('tkSkip').onclick=ev=>{ ev.stopPropagation(); talkSkip(); };
window.addEventListener('keydown',ev=>{ if(!talk || ev.target.tagName==='INPUT' || ev.key==='Tab') return; ev.stopImmediatePropagation();
  if(ev.target.closest?.('#tkPick') && [' ','Enter'].includes(ev.key)) return;   // a focused answer
  if([' ','Enter'].includes(ev.key)){ ev.preventDefault(); if(!ev.repeat) talkTap(); } else if(ev.key==='Escape') talkSkip(); },true);
const TALK_WAIT = 2.6;   // seconds after the stars before the campfire opens by itself
function talkStep(dt){
  if(!talk){ if(S.result?.t>TALK_WAIT && !S.paused && !G.home && !scene && !merge && !S.selected && !S.drag && talkDue()) openTalk(); return; }
  if(talk.S!==S){ talk=null; $('talk').classList.add('hidden'); return; }
  talk.T+=dt; talkDraw();
}
// Night over the region just held: the skyline of the arrival scene in the dark, a fire, and the party round it.
function talkDraw(){
  const m=talk, el=$('talk'), c=$('tkCv'), w=el.clientWidth, h=el.clientHeight, dpr=Math.min(2,window.devicePixelRatio||1), keep=ctx; if(!w||!h) return;
  if(!m.L || m.L.w!==w || m.L.h!==h){ c.width=Math.round(w*dpr); c.height=Math.round(h*dpr); m.L=sceneLayers(w,h,dpr,0);
    const n=document.createElement('canvas'); n.width=c.width; n.height=c.height; const q=n.getContext('2d'); q.drawImage(m.L.back,0,0); q.drawImage(m.L.front,0,0);
    q.scale(dpr,dpr); q.globalCompositeOperation='multiply'; q.fillStyle='#39406f'; q.fillRect(0,0,w,h); q.globalCompositeOperation='source-over'; for(let i=0;i<50;i++){ q.globalAlpha=0.25+hash(i)*0.5; q.fillStyle='#fff'; circleOn(q,hash(i+9)*w,hash(i+60)*h*0.3,0.6+hash(i+3)); } m.L.night=n; }
  const g=c.getContext('2d'), T=m.calm?0:m.T, fy=h*0.47, k=Math.min(1.9,Math.max(1.25,h/430)), P0=S.towers.slice(0,8);
  g.setTransform(dpr,0,0,dpr,0,0); g.globalAlpha=1; g.drawImage(m.L.night,0,0,w,h);
  const R=Math.min(w*0.62,300)*(1+(m.calm?0:Math.sin(T*7)*0.02+Math.sin(T*11.3)*0.015)), gl=g.createRadialGradient(w/2,fy,8,w/2,fy,R); gl.addColorStop(0,'rgba(255,170,70,.62)'); gl.addColorStop(0.5,'rgba(255,120,40,.2)'); gl.addColorStop(1,'rgba(255,110,40,0)');
  g.globalCompositeOperation='lighter'; g.fillStyle=gl; g.fillRect(0,0,w,h); g.globalCompositeOperation='source-over';
  ctx=g; try{
    const seat=P0.map((t,i)=>{ const side=i%2?1:-1, r=Math.floor(i/2), rows=Math.ceil(P0.length/2), sp=Math.min(62,(w/2-34)/Math.max(1,rows)); return { t, x:w/2+side*(44+r*sp), y:fy-14+(r%2?-26:8)+r*3, f:-side }; }).sort((a,b)=>a.y-b.y);
    const fire=()=>{ g.save(); g.translate(w/2,fy+10); g.lineCap='round'; for(const a of [-0.35,0.35,0]){ g.save(); g.rotate(a); g.beginPath(); g.roundRect(-20,-4,40,8,4); inked('#6b4426',2); g.restore(); }
      for(const [s,col,o] of [[1,'#e8502a',0],[0.7,'#ff9a3a',2],[0.4,'#ffe27a',4]]){ const f=1+Math.sin(T*9+o)*0.09, x=Math.sin(T*6+o)*3*s; g.fillStyle=col; g.beginPath(); g.moveTo(-15*s,0); g.quadraticCurveTo(-18*s,-22*s*f,x,-46*s*f); g.quadraticCurveTo(18*s,-22*s*f,15*s,0); g.closePath(); g.fill(); } g.restore(); };
    let lit=false; for(const o of seat){ if(!lit && o.y>fy+4){ fire(); lit=true; } const on=m.hero && o.t.uid===m.hero.uid, hop=on&&!m.calm?Math.abs(Math.sin(Math.min(1,(m.T-m.at)/0.35)*Math.PI))*7:0;
      g.save(); g.translate(o.x,o.y-hop); g.scale(k,k); g.globalAlpha=m.hero&&!on?0.8:1; drawHero({...o.t,x:0,y:0,face:o.f,fireAt:undefined},false,{bare:true,kick:0}); g.restore(); }
    if(!lit) fire();
    if(!m.calm) for(let i=0;i<14;i++){ const p=(T*0.35+hash(i))%1; g.globalAlpha=(1-p)*0.8; g.fillStyle='#ffb04a'; circleOn(g,w/2+(hash(i+20)-0.5)*40+Math.sin(T+i)*12*p,fy-20-p*h*0.3,1.6); }
  } finally { ctx=keep; g.globalAlpha=1; }
}
const circleOn = (g,x,y,r) => { g.beginPath(); g.arc(x,y,r,0,Math.PI*2); g.fill(); };

// ---- around the game ----
const taleRumors = () => Object.entries(P.tales).flatMap(([k,o])=>o.n&&STORIES[k]?STORIES[k].rumors.filter(([c])=>condOk(c,o.p)).map(([,t])=>t):[]);
const royalDecree = () => P.tales.nib?.keep||'';
function questText(f){   // one line for a foe on the Quest Board: the story it would start, or whose army it would join
  if(!settings.scenes) return ''; const s=!G.home && S.regionIdx>0 && storyNow(); if(s) return f===s.foe?`Stands with ${s.villain.name}`:`Joins ${s.villain.name}`;
  return STORIES[nextStory(f)].name;
}
function openJournal(){   // the story so far, from the realm map
  const s=storyNow(), g=G.story; if(!s) return; const i=S.regionIdx, L=[], done=G.told===talkKey();
  L.push(`<p>${esc(s.hook)}</p>`); if(i>=3) L.push(`<p>${esc(s.so[0])}</p>`); if(i>=6 && (i>6||done)) L.push(`<p>${esc(s.so[1])}</p>`);
  const picks=Object.entries(s.picks).filter(([k,K])=>g.p[k]!==undefined && K.o[g.p[k]]).map(([k,K])=>`<div class="li"><b>${esc(storyTok(K.ask))}</b><span>${esc(storyTok(K.o[g.p[k]].label))}</span></div>`);
  castParty(); const part=[['captain','Captain'],['shield','Shield'],['recruit','Recruit'],['sworn','Sworn'],['guard','Guardian']].filter(([k])=>castHero(k)).map(([k,n])=>`<div class="mcH"><span class="pv">${portraitSVG(castHero(k))}</span><b>${esc(castHero(k).look.name)}</b><small>${n}</small></div>`);
  openModal(`<h2>${ic(s.icon)}${esc(s.name)}</h2><div class="tale">${L.join('')}${part.length?`<div class="cast">${part.join('')}</div>`:''}${picks.length?`<div class="sec">What you chose</div>${picks.join('')}`:''}</div>`,'parch',{close:()=>openWorldMap()});
}
