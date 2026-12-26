// Warden's Watch: plays the campaign stories (data in stories.js): casts the player's heroes, runs the campfire talk after each
// region, applies choices and endings. Loaded after scene.js; the arrival scene asks storyIn() for its lines.
// ===================== STORY =====================
// G.story = { id, phase, from (region it started at), c: {part: hero uid}, p: {pick: option}, fx: [effects], ...what picks set }.
// It is saved with the run. G.told = the last region whose campfire was read. P.tales[id] = { n: times finished, p, keep } is for ever.
// Stories follow the Story scenes setting: with it off nothing is shown and nothing is chosen.
// G.mc = { uid, sp, look }: the main character, picked at the start of a campaign (chooseHero() in ui.js). They wait to be posted
// (mcWaiting()), lead every story, can't be dismissed, and keep their name and look in any merge.
const isMC = t => !!t && !G.side && !!G.mc && t.uid===G.mc.uid;
const mcHero = () => G.side ? null : S.towers.find(isMC)||null;
const mcWaiting = () => !G.side && !!G.mc && !mcHero();
const mcLook = () => mcHero() || (G.mc?{ uid:G.mc.uid, sp:G.mc.sp, cls:[], look:G.mc.look }:null);   // to draw or name them before they stand on the map
const mcData = () => { const t=mcHero(); if(t) G.mc.look={...t.look}; return G.mc; };   // for the save: with any new name or look
function adoptMC(){   // a run from before main characters: the Captain of its story leads, else the most renowned hero
  if(G.side || G.mc || !S.towers.length) return; const t=S.towers.find(t=>t.uid && t.uid===G.story?.c.captain) || S.towers.reduce((a,t)=>(t.renown||0)*100+t.level>(a.renown||0)*100+a.level?t:a);
  t.uid||=newUid(); G.mc={ uid:t.uid, sp:t.sp, look:{...t.look} };
}
function cleanMC(m){ return m && typeof m==='object' && typeof m.uid==='string' && Object.hasOwn(SPECIES,m.sp) ? { uid:m.uid.slice(0,24), sp:m.sp, look:{...newLook(m.sp), ...(m.look&&typeof m.look==='object'?m.look:{})} } : null; }
const taleAt = (phase=G.phase, i=S.regionIdx) => (phase-1)*REGIONS.length+i;
const storyNow = () => !G.side && settings.scenes && G.story && G.story.phase===G.phase ? STORIES[G.story.id]||null : null;
const storiesOf = f => Object.keys(STORIES).filter(k=>STORIES[k].foe===f);   // lightest first
const nextStory = f => storiesOf(f).reduce((a,k)=>(P.tales[k]?.n|0)<(P.tales[a]?.n|0)?k:a);   // the first one read least often
function beginStory(){   // on arrival: a new phase (or a run from before stories) gets its story
  if(G.side || !settings.scenes || (G.story && G.story.phase===G.phase)) return;
  const was=G.story; G.story={ id:nextStory(G.faction), phase:G.phase, from:S.regionIdx, c:{}, p:{}, fx:[], gate:was?Math.min(GATE.length,(was.gate|0)+1):0, ...(was?.done?{last:{ id:was.id, p:{...was.p} }}:{}) }; saveGame();   // the gate and the last story go on into this one
}
// The final boss is the story's own, whatever army is on the road.
const bossFoe = () => { const s=storyNow(); return s && S.regionIdx===REGIONS.length-1 ? s.foe : G.faction; };
const unitDef = role => FACTIONS[role==='boss'?bossFoe():G.faction].units[role];
const bossName = () => { const s=storyNow(); return s && bossFoe()===s.foe ? s.bosses[S.regionIdx] : unitDef('boss').name; };

// ---- casting ----
// The camp crew: they speak a part until a companion joins and takes it over.
const CREW = {
  shield: { name:'Odo', title:'the camp cook', art:{ sp:'halfling', cls:[], look:{ skin:'#e8b88a', hair:'#c8763a', style:'short', cloak:'#8a6a3a', eyes:'#5a3a1e' } } },
  recruit:{ name:'Fenn', title:'the messenger', art:{ sp:'human', cls:[], look:{ skin:'#c98a5e', hair:'#2b2118', style:'short', cloak:'#4a7a6a', eyes:'#5a3a1e' } } },
  sworn:  { name:'Marl', title:'the wagon driver', art:{ sp:'dwarf', cls:[], look:{ skin:'#d9a878', hair:'#8d8d8d', style:'braids', cloak:'#5a4a6a', eyes:'#4a6a8a' } } },
};
const PARTS = { c:'captain', s:'shield', r:'recruit', w:'sworn', g:'guard', b1:'burnt' };
const castHero = part => heroBy(part==='captain'&&G.mc?G.mc.uid:G.story?.c[part]);   // on the map, or carried by another hero (together.js)
function castParty(){   // the main character is the Captain. Companions keep their part; free parts go to whoever joined first
  adoptMC(); const g=G.story; if(!g) return; if(G.mc) g.c.captain=G.mc.uid;
  const used=new Set([castHero('captain')]), T=folk(), core=['sworn','shield','recruit'], free=()=>T.filter(t=>!used.has(t)), multi=t=>isSoul(t)||t.cls.length>1;
  for(const k of core){ const t=castHero(k); if(t && !used.has(t)) used.add(t); else delete g.c[k]; }   // a merge can leave one hero with two parts
  const sw=castHero('sworn'), m=free().find(t=>!isSoul(t)&&multi(t)); if(m && (!sw || !multi(sw))){ if(sw) used.delete(sw); g.c.sworn=m.uid; used.add(m); }   // a real multiclass hero has come along
  for(const k of ['shield','recruit','sworn']) if(!g.c[k]){ const t=free()[0]; if(t){ g.c[k]=t.uid; used.add(t); } }
  const late=S.regionIdx>3;   // parts a story hands out at region 4, for anyone who joined it later
  for(const [k,id] of [['guard','hatchling'],['burnt','nights']]) if((g.c[k] || (late && g.id===id)) && !castHero(k)) g.c[k]=g.c.captain;
  if(late && g.id==='hatchling') g.pet||='Ember';
}
const castAll = () => Object.fromEntries(Object.values(PARTS).map(k=>[k,castHero(k)]));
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
on('place',({t})=>{ t.met=isMC(t); deed(t,'join'); (S.joined||=[]).push(t.uid); }); on('classPick',({t})=>deed(t,'cls',t.cls[0])); on('ascend',({t,})=>deed(t,'rank',t.rank));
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
  if(fx.hp) later.push(`foes ${p(fx.hp)} ${fx.hp>1?'tougher':'weaker'}`);
  if(fx.forts) later.push(`forts ${p(fx.forts)} ${fx.forts>1?'dearer':'cheaper'}`); if(fx.range) later.push(`${fx.range>1?'+':'-'}${p(fx.range)} range`); if(fx.breath) later.push('a burst of fire saves the line once'); if(fx.lives) later.push(`${fx.lives>0?'+':'-'}${Math.abs(fx.lives)}{heart}`);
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
  const picksOf=(p,K)=>Object.fromEntries(Object.entries(o(p)).filter(([k,v])=>Object.hasOwn(K,k)&&typeof v==='string').map(([k,v])=>[k,v.slice(0,24)])), last=d.last&&Object.hasOwn(STORIES,d.last.id)?{ id:d.last.id, p:picksOf(d.last.p,STORIES[d.last.id].picks) }:null;
  return { id:d.id, phase:num(d.phase,1,999,1)|0, gate:num(d.gate,0,GATE.length,0)|0, ...(last?{last}:{}), from:num(d.from,0,REGIONS.length-1,0)|0, c:Object.fromEntries(Object.entries(o(d.c)).filter(([k,v])=>Object.values(PARTS).includes(k)&&typeof v==='string')),
    p:picksOf(d.p,K),
    fx:(Array.isArray(d.fx)?d.fx:[]).slice(0,12).map(f=>({ at:num(f?.at,0,1e5,0)|0, n:num(f?.n,1,10,1)|0, hp:num(f?.hp,0.5,2,1), forts:num(f?.forts,0.2,3,1), range:num(f?.range,0.5,2,1), lives:num(f?.lives,-10,20,0)|0, breath:num(f?.breath,0,3,0)|0 })),
    ...Object.fromEntries([['pet',16],['lost',16],['decree',60]].map(([k,n])=>[k,str(d[k],n)]).filter(([,v])=>v)), ...(d.done?{done:true}:{}) };
}

// ---- lines ----
const storyFacts = () => ({ multi:(castHero('sworn')?.cls.length>1)?'y':'n', downs:castHero('shield')?.downs>0?'y':'n', sp:G.mc?.sp||'', ...Object.fromEntries([['inS','shield'],['inR','recruit'],['inW','sworn'],['inG','guard']].map(([k,p])=>[k,isSoul(castHero(p))?'y':'b'])), open:(G.story?.gate|0)>=GATE_OPEN?'y':'b' });
const condOk = (c,p={...G.story?.p,...storyFacts()}) => { if(!c) return true; const not=c[0]==='!', ok=c.replace('!','').split('&').every(q=>{ const [k,v]=q.split('='); return (p[k]??'b')===v; }); return not?!ok:ok; };   // a pick from before you joined the story counts as b
const storyTok = (t,h) => { const g=G.story||{c:{}}   /* h = the hero who says it */, at=k=>hostOf(castHero(k))?.look.name||nm(k), nm=k=>castHero(k)?.look.name||(k==='captain'||k==='guard'||k==='burnt'?mcLook()?.look.name:CREW[k]?.name)||'Odo', w=castHero('sworn');
  const V={ captain:nm('captain'), shield:nm('shield'), recruit:nm('recruit'), sworn:nm('sworn'), guard:nm('guard'), burnt:nm('burnt'), shieldAt:at('shield'), recruitAt:at('recruit'), swornAt:at('sworn'), guardAt:at('guard'), second:(h||w)?.with?.[0]||nm('shield'), pet:g.pet||'The hatchling', lost:g.lost||'mother',
    villain:STORIES[g.id]?.villain.name, region:S.region.name, foe:faction().name, downs:times(castHero('shield')?.downs|0), downsHere:times(S.downed?.[h?.uid]|0) };
  return t.replace(/\[(\w+)\]/g,(m,k)=>V[k]??m); };
// The stranger who asks to join (NEWCOMERS): a hooded figure with a lantern, on a night tile.
const hoodSVG = () => `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 200 200" aria-hidden="true"><rect width="200" height="200" rx="18" fill="#26305a"/><circle cx="152" cy="42" r="17" fill="#f4e7b8"/>
<g stroke="#1a0f07" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M22 200C24 152 52 128 100 128s76 24 78 72z" fill="#4d5a78"/><path d="M100 18c-42 8-60 50-54 92 4 24 26 36 54 36s50-12 54-36c6-42-12-84-54-92z" fill="#61708f"/>
<path d="M100 48c-24 6-34 30-32 56 2 18 16 27 32 27s30-9 32-27c2-26-8-50-32-56z" fill="#170f1c"/><path d="M100 18c12 8 16 18 15 30M58 146c8 16 12 34 12 54M142 146c-8 16-12 34-12 54" fill="none" stroke-width="4"/><circle cx="100" cy="149" r="8" fill="#ffd24a"/>
<path d="M34 128v14" fill="none"/><path d="M20 142h28l4 34H16z" fill="#ffcf5a"/><path d="M14 176h40v9H14zM18 134h32v8H18z" fill="#6b4426"/></g><path d="M34 150c7 8 8 20 0 22-8-2-7-14 0-22z" fill="#fff6d0"/>
<g fill="#ffe9a8"><ellipse cx="87" cy="96" rx="5.5" ry="7"/><ellipse cx="113" cy="96" rx="5.5" ry="7"/></g></svg>`;
function speaker(who){   // { name, art, hero, kind }
  if(who.hood) return { name:'A stranger in a hood', svg:hoodSVG(), kind:'npc' };
  if(who.crew){ const o=CREW[who.crew]; return { name:`${o.name}, ${o.title}`, art:o.art, kind:'npc' }; }
  const s=STORIES[G.story?.id]; if(who.sp) return { name:who.look.name, hero:who, kind:'hero' };
  if(who==='n') return { kind:'nar' };
  if(PARTS[who]){ const k=PARTS[who], t=castHero(k)||(CREW[k]?null:mcLook()), o=CREW[k]||CREW.shield; return t?{ name:t.look.name, hero:t, kind:'hero' }:{ name:`${o.name}, ${o.title}`, art:o.art, kind:'hero' }; }
  if(who==='v') return { ...s.villain, kind:'foe' };
  if(who==='b') return { name:bossName(), art:bossFoe(), kind:'foe' };
  const o=s.npcs[who]||{}, c=mcLook(); if(o.lost) return { name:`${c?.look.name||'The Captain'}'s ${G.story.lost||'mother'}`, art:{ sp:c?.sp||'human', cls:[], look:{ ...(c?.look||CREW.shield.art.look), hair:'#cfc8be', style:'long', cloak:'#7a8a9a' } }, kind:'npc' };
  return { ...o, kind:typeof o.art==='string'&&o.art.startsWith('crest')&&who!=='nib'?'foe':'npc' };
}
const speakerArt = o => o.svg || (o.hero ? portraitSVG(o.hero) : !o.art ? '' : typeof o.art!=='string' ? portraitSVG({...o.art, look:{...o.art.look, name:esc(o.name)}}) : o.art.startsWith('crest:') ? factionCrest(o.art.slice(6)) : bossSVG(o.art));
const spOf = who => { const k=PARTS[who]; return castHero(k)?.sp || CREW[k]?.art.sp || G.mc?.sp || 'human'; };
const inTongue = (who,t) => t[0]==='#' ? TONGUES[G.story.id][t.slice(1)][spOf(who)] : t;   // a line each species says its own way
function storyLines(text,p){   // a block of lines, conditions applied: [{who, text} | {pick} | {star}]; p = what to check them against, if not this story's picks
  return text.split('\n').filter(Boolean).flatMap(l=>{ const [,c,rest]=/^(?:\(([^)]+)\) )?(.*)$/.exec(l); if(!condOk(c,p)) return [];
    if(rest[0]==='@') return [{pick:rest.slice(1)}]; if(rest[0]==='*') return [{star:rest.slice(1)}];
    const i=rest.indexOf(': '), who=rest.slice(0,i); return [{who:who==='odo'?{crew:'shield'}:who, text:inTongue(who,rest.slice(i+2))}]; });
}
function storyIn(){   // lines for the arrival scene, or null
  const s=storyNow(), g=G.story, i=S.regionIdx; if(!s) return null; castParty();
  const away=bossFoe()!==s.foe, late=g.from===i && i>=4 ? [{who:'n', text:s.so[i>=7?1:0]}] : [];
  const L=storyLines(s.road[i].in).filter(l=>!(l.who==='b' && away));
  for(const x of SEEN[g.id]) if(x.at===i && G.mc && !(x.who==='b' && away)) L.push({ who:x.who, text:x[G.mc.sp] });   // what they make of you
  if(G.faction!==s.foe && (i===4||i===7)) L.unshift(...storyLines(s.join));
  return [...late,...L].map(l=>{ const o=speaker(l.who); return { by:l.who, who:o.kind==='nar'?'narrator':o.kind==='hero'?'hero':'boss', name:o.name, hero:o.hero||null, art:o.art, text:storyTok(l.text) }; });
}

// ---- the campfire ----
const talkKey = () => String(taleAt());
const talkDue = () => !G.side && settings.scenes && !S.heroic && (S.state==='cleared'||S.state==='world') && G.told!==talkKey() && (storyNow()||S.towers.length>0);
function firesideFacts(t){ if(isSoul(t)) return { soul:true, grim:!!storyNow()?.road[S.regionIdx].grim, up:{ abil:[], pot:[] } };
  const top=battleSummary('r').rows[0]; return { downs:S.downed?.[t.uid]|0, fused:!!S.fusedBy?.includes(t.uid), boss:S.bossBy===t.uid, lives:S.lives,
  isNew:taleAt()>0 && !!S.joined?.includes(t.uid), top:top?.t===t && (top.v.dmg||0)>0, n:S.towers.length, up:grown(t), grim:!!storyNow()?.road[S.regionIdx].grim }; }
function fireside(){   // the hero with the most to say; not the one who spoke last time, if there is a choice
  const mc=mcHero(), all=folk(), T=all.length>1?all.filter(t=>t!==mc):all;   // the main character is you: the others talk to you
  const L=T.map(t=>({t, i:FIRESIDE.findIndex(f=>f.when(firesideFacts(t)))})).filter(o=>T.length<2 || o.t.uid!==G.spoke);
  if(!L.length) return []; const lo=Math.min(...L.map(o=>o.i)), {t}=pick(L.filter(o=>o.i===lo)), f=FIRESIDE[lo];
  return [{ who:t, text:pick([Array.isArray(f.say)?f.say:f.say[t.sp]||f.say.human].flat()), soft:true, ask:f.ask }];
}
function talkItems(heart){   // everything to be said at this fire, in order. heart = a talk with a friend follows (heartNow()), so nobody else asks anything
  const s=storyNow(), i=S.regionIdx; if(s) castParty();
  const items=s?storyLines(s.road[i].out):[], big=items.some(x=>x.pick && G.story.p[x.pick]===undefined), last=i===REGIONS.length-1;
  const K=s&&GATE_LINK[G.story.id], gate=!s?'':i===GATE_AT?GATE[G.story.gate|0]?.clue:i===GATE_WHY?K.why:last?K.entry:'';   // the Captain's own question
  if(s){ const L=LEADS[G.story.id], own=L[G.mc?.sp]; items.unshift(...newFaces());
    if(own && i===L.at) items.push(...storyLines(own[1])); if(own && last) items.push(...storyLines(own[2]));
    if(gate) items.push(...(last?[{late:gate}]:storyLines(gate))); }
  if(!big && !heart && !gate && !(s && last)) items.push(...fireside());
  return items;
}
function newcomer(){   // the party limit grows on the next map: somebody has come to ask for the place
  const cap=newSlot(taleAt()+1), o=NEWCOMERS[cap-PARTY.base-1]; if(!o) return [];
  return [{who:{crew:o.crew}, text:o.news}, {who:{hood:true}, text:o.hello, note:`{flag} Room for ${cap} heroes on the next map. You choose who joins.`}];
}
function newFaces(){   // companions who have just taken a part: the first gets a full welcome, the rest a word
  const L=['shield','recruit','sworn'].map(k=>[k,castHero(k)]).filter(([,t])=>t && t.met===false); for(const [,t] of L) t.met=true;
  return L.flatMap(([k,t],i)=>[{who:t, text:ARRIVALS[t.sp]}, ...(i?[]:[{who:'n', text:SEATS[k]}])]).concat(unhooded());
}
function unhooded(){   // the hero who took the new place on this map, if they did not just get a welcome
  const t=newSlot() && S.towers.find(t=>t.met===false && S.joined?.includes(t.uid)); if(!t) return []; t.met=true; return [{who:t, text:HOODS_OFF[t.sp]}];
}
function starLines(k){   // lines made from the player's own heroes
  if(k==='deeds') return folk().filter(t=>t!==castHero('captain')).slice(0,3).map((t,i)=>{ const L=(t.deeds||[]).filter(d=>!d.burn), d=L.filter(d=>d.k!=='join').at(-1)||L[0]; return { who:t, text:d?DEEDS[d.k].say(d,deedPlace(d)):['I was there from the start. I\'m still here.','I followed you up this road. I\'m not done.'][i%2] }; }).filter((l,i,L)=>L.findIndex(o=>o.text===l.text)===i);
  if(k==='hall'){ const here=new Set(S.towers.map(t=>t.uid)), L=Object.entries(P.roster).filter(([u])=>!here.has(u) && !u.startsWith('tale:')).map(([,o])=>o).sort((a,b)=>b.renown-a.renown).slice(0,2);
    return [...(L.length?[{who:'n', text:'Old friends are standing on the wall. They were not there before.'}, ...L.map(o=>({who:{sp:o.sp, cls:o.cls, look:o.look, renown:o.renown}, text:'Present.'}))]:[]), ...folk().slice(0,4-L.length).map(t=>({who:t, text:'Present.'}))]; }
  return [];
}
function endCamp(after){   // the panels after a region have been read
  G.told=talkKey(); const g=G.story, s=storyNow();
  if(s && S.regionIdx===REGIONS.length-1 && !g.done){ g.done=true; s.finish(g,castAll()); const o=P.tales[g.id]; P.tales[g.id]={ n:(o?.n|0)+1, p:{...g.p}, ...(g.keep?{keep:g.keep}:{}) }; delete g.keep; saveProfile(); sfx('laurel'); msg(`{book} ${s.name}: the end. The tavern will be talking about it.`); }
  if(S.afterClear) S.afterClear={ gold:S.gold, sigils:G.sigils|0, towers:structuredClone(S.towers.map(saveTower)) };   // what a lost Heroic falls back to
  S.paused=!$('modal').classList.contains('hidden'); saveGame();
  if(after) after(); else if(!S.paused) pendingPick();
}
const circleOn = (g,x,y,r) => { g.beginPath(); g.arc(x,y,r,0,Math.PI*2); g.fill(); };

// ---- around the game ----
const taleRumors = () => Object.entries(P.tales).flatMap(([k,o])=>o.n&&STORIES[k]?STORIES[k].rumors.filter(([c])=>condOk(c,o.p)).map(([,t])=>t):[]);
const royalDecree = () => P.tales.nib?.keep||'';
function questText(f){   // one line for a foe on the Quest Board: the story it would start, or whose army it would join
  if(!settings.scenes) return ''; const s=!G.home && S.regionIdx>0 && storyNow(); if(s) { const n=s.villain.name; return f===s.foe?n:n.length<19?`Joins ${n}`:n; }
  return STORIES[nextStory(f)].name;
}
function openJournal(){   // the story so far, from the realm map
  const s=storyNow(), g=G.story; if(!s) return; const i=S.regionIdx, L=[], done=G.told===talkKey();
  castParty(); L.push(`<p>${esc(s.hook)}</p>`); if(i>=3) L.push(`<p>${esc(storyTok(s.so[0]))}</p>`); if(i>=6 && (i>6||done)) L.push(`<p>${esc(storyTok(s.so[1]))}</p>`);
  const picks=Object.entries(s.picks).filter(([k,K])=>g.p[k]!==undefined && K.o[g.p[k]]).map(([k,K])=>`<div class="li"><b>${esc(storyTok(K.ask))}</b><span>${esc(storyTok(K.o[g.p[k]].label))}</span></div>`);
  const part=[['captain','You'],['shield','Shield'],['recruit','Recruit'],['sworn','Sworn'],['guard','Guardian']].filter(([k])=>castHero(k)).map(([k,n])=>`<div class="mcH"><span class="pv">${portraitSVG(castHero(k))}</span><b>${esc(castHero(k).look.name)}</b><small>${n}</small></div>`);
  openModal(`<h2>${ic(s.icon)}${esc(s.name)}</h2><div class="tale">${L.join('')}${part.length?`<div class="cast">${part.join('')}</div>`:''}${picks.length?`<div class="sec">What you chose</div>${picks.join('')}`:''}</div>`,'parch',{close:()=>openWorldMap()});
}
