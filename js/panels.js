// Warden's Watch: plays every story scene as painted panels: after a region, on arrival at the next, and at the opening of a story.
// Loaded after story.js, heroes.js and hearts.js. The pictures are in panel-art.js and panel-scenes.js, the words in panel-lines.js,
// hearts.js and stories.js.
// ===================== STORY PANELS =====================
// openFilm(list, end) plays a list of panels and then calls end(). A panel is { kind, word (caption), lines, feed, d (for the painter), info }.
//   lines  bubbles that are known when the film opens; feed = story items still to come (lines, `@pick` choices, a question, a name), read
//          one at a time by feedNext(), because an answer decides what follows. While something is asked, m.ask is set and nothing moves on.
// openPanels(after)  after a region: the road, the fire with the campaign story and its choices, then one close and one wide scene:
//          regions 1, 3, 5...  the climb of the hero who grew most, then the villain at home (VIGILS)
//          regions 2, 4, 6...  a part of a friendship (HEARTS), then the villain over the next gate; a newcomer comes last
//          region 10           the last gate, the friendship, and the quiet road
// openScene()        on arrival: who holds the new land, then your heroes' answer, if any of them has something new to show
// openIntro(after)   a new story: your own hero sets out
// Everything follows the Story scenes setting. `panels` = { S, list, i (which panel), T (its clock), line, at, ask, end, ... }.
let panels=null;
// Times the line fell in this region (campaign only). It outlives Retry, and is saved, so the first loss has its scene and the win remembers it.
const lossesHere = () => G.losses?.at===talkKey() ? G.losses.n|0 : 0;
on('lost',()=>{ if(!G.side && !S.heroic) G.losses={ at:talkKey(), n:lossesHere()+1 }; });
const cleanLosses = l => l&&typeof l==='object'&&typeof l.at==='string' ? { at:l.at.slice(0,8), n:num(l.n,0,999,0)|0 } : null;
const startLives = () => 20+((S.tale?.lives)|0);
const panelStar = () => S.towers.reduce((a,t)=>!a||newsScore(t)>newsScore(a)||(newsScore(t)===newsScore(a)&&t.level>a.level)?t:a,null);
function panelFacts(){
  const T=S.towers, souls=allSouls(), sum=battleSummary('r'), top=sum.rows[0], all=(sum.total.dmg||0)+(sum.field.dmg||0), over=S.regionIdx===REGIONS.length-1, mc=mcHero(), by=S.towers.find(t=>t.uid===S.bossBy);
  const foe=storyNow()?.foe||G.faction, next=over?S.region:regionMap(S.regionIdx+1,mapFor(G.phase)), march=S.region.stronghold||over?null:G.faction, has=c=>T.find(t=>t.cls.includes(c));
  const downs=Object.values(S.downed||{}).reduce((a,n)=>a+n,0), downed=T.reduce((a,t)=>(S.downed?.[t.uid]|0)>(a?S.downed[a.uid]|0:0)?t:a,null), lost=Math.max(0,startLives()-S.lives), star=panelStar();
  return { tries:lossesHere(), grim:storyNow()?.road[S.regionIdx].grim|0, lives:S.lives, lost, clean:lost===0, close:S.lives<=6, n:T.length, solo:T.length<2&&!souls.length, soul:souls.length?souls[S.regionIdx%souls.length]:null, over, next, foe, mc, star, news:star&&heroNews(star)[0]?.k, downs, downed,
    bossBy:by||null, bossMC:!!by&&by===mc, top:top?.t, topMC:!!top&&top.t===mc, share:all>0?(top?.v.dmg||0)/all:0, traps:all>0?(sum.field.dmg||0)/all:0,
    joined:taleAt()>0&&(S.joined||[]).some(u=>T.some(t=>t.uid===u)), kinds:new Set(T.map(t=>t.sp)).size, same:new Set(T.map(t=>t.sp)).size===1, plain:T.every(t=>!t.cls.length), multis:T.filter(t=>t.cls.length>1).length,
    heal:!!has('cleric'), slow:!!has('druid'), fighters:T.filter(t=>t.cls.includes('fighter')).length, weak:march==='undead'?has('cleric'):null, chill:march==='dragonkin'?has('druid'):null, muted:march==='dragonkin'?T.find(t=>t.cls.length===1&&t.cls[0]==='wizard'):null };
}
// What was heard before waits: a row loses weight each time it is spoken (G.said, saved), so ten regions do not repeat themselves.
const saidKey = r => { const a=r.say||r; return (Array.isArray(a)?a[0]:a.human[0]).replace(/[^a-z]/gi,'').slice(0,14); }, heard = r => G.said?.[saidKey(r)]|0;
const turn = (a,k) => a[(Math.floor(hash(k*17+3)*a.length)+heard(a))%a.length];
const sayOf = (a,t) => Array.isArray(a)?a:[...(a[t?.sp]||a.human),...(a.any||[])];   // lines may be keyed by the species of whoever they are about
const talkParts = t => t.split(' | ').map(x=>{ const i=x.indexOf(': '); return [x.slice(0,i),x.slice(i+2)]; });
function panelTok(t,f,who){ const nm=k=>who[k]?.look.name||'', m=who.m, V={ c:nm('c'), m:nm('m'), o:nm('o'), boss:bossName().split(',')[0], region:S.region.name, next:f.next.name, second:m?.with?.[0]||'the other one', n:m&&m===f.downed?S.downed?.[m.uid]|0:f.n, lives:f.lives, kind:KIND_NAMES[S.towers[0]?.sp]||'heroes', nth:NTH[f.tries+1]||'umpteenth' };
  return t.replace(/\[(\w+)\]/g,(a,k,i)=>(k==='nth'&&!i?V.nth[0].toUpperCase()+V.nth.slice(1):k==='boss'&&i&&!/[.?!"] $/.test(t.slice(0,i))?V[k].replace(/^The /,'the '):V[k])??a); }
const landOf = (r,i) => ({ name:r.name, i, stronghold:!!r.stronghold, art:regionArt(r) });

// ---- who is in the picture, and who says what ----
// The figure of whoever speaks as `who`, for the painters: a hero, a hero-like spec, or one of FIGS. null = nobody to paint.
function figure(who,o=speaker(who)){ if(o.hero) return o.hero.uid?hostOf(o.hero):null; const name=(o.name||'').split(',')[0], uid=who.crew?'crew:'+who.crew:CREW[PARTS[who]]?'crew:'+PARTS[who]:'npc:'+who;
  return o.fig?{ fig:o.fig, uid, look:{name} }:o.art&&typeof o.art!=='string'?{ ...o.art, uid, look:{...o.art.look, name} }:null; }
// A hero who was merged into another: their own name and face, on a bubble over the head of whoever carries them.
const soulBub = s => isSoul(s) ? { voice:portraitSVG(s), soul:true, sp:s.sp } : {};
function lineOf(x,seats){   // a story item as a bubble: over a head if they are in the picture, else a voice with a face
  const o=speaker(x.who), text=storyTok(x.text,o.hero), f=x.who.hood?{uid:'hood'}:figure(x.who,o), more={ ...(x.ask?{ask:x.ask, by:o.hero}:{}), ...(x.note?{note:x.note}:{}) };
  if(o.kind==='nar') return { nar:true, text, ...more };
  return f&&seats.some(t=>t.uid===f.uid)?{ uid:f.uid, name:o.name, text, ...soulBub(o.hero), ...more }:{ voice:speakerArt(o), foe:o.kind==='foe', name:o.name, text, ...more }; }
function speakers(items){   // everybody who may speak in a feed, whatever is answered
  const s=STORIES[G.story?.id], all=items.flatMap(x=>x.pick?(K=>[K,...Object.values(K.o)].flatMap(o=>storyLines(o.say||'').filter(l=>l.who)))(s.picks[x.pick]):x.who?[x]:[]), L=[];
  for(const x of all){ if(x.who==='v'||x.who==='n'||x.who==='b') continue; const f=figure(x.who); if(f&&!L.some(t=>t.uid===f.uid)) L.push(f); } return L; }

// ---- the friendship ----
const cleanHeart = h => h&&typeof h==='object'?{ uid:typeof h.uid==='string'?h.uid.slice(0,24):'', sp:Object.hasOwn(HEARTS,h.sp)?h.sp:'', n:num(h.n,0,5,0)|0, at:typeof h.at==='string'?h.at.slice(0,8):'', p:(Array.isArray(h.p)?h.p:[]).slice(0,5).map(v=>v==='a'?'a':'b'), told:(Array.isArray(h.told)?h.told:[]).filter(k=>Object.hasOwn(HEARTS,k)).slice(0,4) }:null;
function heartNow(){   // the friend and the part that is due after this region, or null
  const mc=mcHero(); if(!mc || !HEART_AT.includes(S.regionIdx)) return null; let h=G.heart, t=h&&h.uid!==mc.uid&&heroBy(h.uid);   // a friend who was merged into somebody is still your friend
  const again=t&&h.sp&&h.n&&h.at===talkKey();   // closed in the middle of this one: the same part again
  if(!again && (!t || !h.sp || h.n>=5)){ const told=h?.told||[]; t=folk().find(o=>o!==mc&&o.uid&&!told.includes(o.sp)); if(!t) return null; h=G.heart={ uid:t.uid, sp:t.sp, n:0, p:[], told }; }
  const n=again?h.n-1:h.n; return { t, mc, n, row:isSoul(t)?insideRow(HEARTS[h.sp][n]):HEARTS[h.sp][n] }; }
function heartPanel(H,land){
  const p={}; G.heart.p.forEach((v,i)=>p[i]=v); const tok=x=>x.replace(/\[c\]/g,H.mc.look.name).replace(/\[m\]/g,H.t.look.name), lines=storyLines(H.row.say,p).map(l=>{ const t=l.who==='c'?H.mc:H.t; return { uid:t.uid, sp:t.sp, name:t.look.name, text:tok(l.text) }; });
  if(H.row.ask) Object.assign(lines.at(-1),{ by:H.t, ask:H.row.ask.map(([a,b,r])=>[tok(a),tok(b),r]), took:i=>{ G.heart.p[H.n]='ab'[i]; } });
  return { kind:'hearts', word:H.row.cap, lines, d:{ party:[H.mc,H.t], n:H.n, land, far:H.n===2||(H.n>2&&p[2]==='b'&&(H.n<4||p[3]==='b')) }, open:()=>{ const h=G.heart; h.n=H.n+1; h.at=talkKey(); if(h.n>=5&&!h.told.includes(h.sp)) h.told.push(h.sp); } }; }

// ---- after a region ----
function buildPanels(keep,fell){   // fell = the line broke: only that scene
  const f=panelFacts(), s=storyNow(), used=[], T=S.towers, lead=f.mc||f.star||mcLook(), others=T.filter(t=>t!==lead), within=soulsOf(f.star), spoke={}, i=S.regionIdx, land=landOf(S.region,i), next=f.over?land:landOf(f.next,i+1);
  const pickOther=not=>{ const L=others.filter(t=>t!==not); if(!L.length) return null; return L.reduce((a,t)=>(spoke[t.uid]|0)<(spoke[a.uid]|0)?t:a); };   // whoever has said the least
  const word=k=>PANEL_WORDS[k].find(([w])=>w(f))[1], w=r=>r.w-5*heard(r), at=l=>l&&T.find(o=>o.uid===l.uid);
  // An exchange between who = {c, m, o}, as bubbles. A hero who is not there cannot answer, so the row is passed over.
  const cast=m=>{ const c=m&&m===lead?pickOther(m):lead; return { c, m, o:others.length?others.filter(t=>t!==m&&t!==c).reduce((a,t)=>!a||(spoke[t.uid]|0)<(spoke[a.uid]|0)?t:a,null):null }; };
  const chat=(t,who)=>talkParts(t).map(([k,x])=>{ const h=who[k]; spoke[h.uid]=(spoke[h.uid]|0)+1; return { uid:hostOf(h).uid, name:h.look.name, text:panelTok(x,f,who), ...soulBub(h) }; });
  const say=(L,k)=>{ let best=null; for(const r of L){ if(!r.when(f)) continue; const who=cast(r.m?.(f)||null); const L=sayOf(r.say,who.m||who.o); if(talkParts(L[0]).some(([k])=>!who[k])) continue; if(!best||w(r)>w(best.r)) best={ r, who, L }; }
    if(!best) return []; used.push(...new Set([saidKey(best.r),saidKey(best.L)])); return chat(turn(best.L,k),best.who); };
  const base={ foe:f.foe, story:G.story?.id, i, lead, star:f.star, bad:f.close?2:f.lost>2?1:0, boss:!!f.bossBy, forts:S.forts.length>0, size:Math.min(1,taleAt()/14), over:f.over, land, next }, list=[], add=(kind,o)=>list.push({ kind, lines:[], feed:[], ...o, word:o.word||word(kind), d:{ ...base, ...o.d } });
  const crowd=(items,first)=>[...new Map([...first,...speakers(items),...T].filter(Boolean).map(t=>[t.uid,t])).values()].slice(0,5), who=k=>figure(k), H=T.length?heartNow():null;
  const done=()=>{ if(keep){ G.said||={}; for(const k of used) G.said[k]=(G.said[k]|0)+1; } return list; }, bad=f.grim?PANEL_GRIM:PANEL_BROKE;
  if(fell){ const v=s&&f.tries<2&&f.grim<2&&PANEL_BROKE.villain[G.story.id], says=f.grim===2?[]:say(f.tries<2?bad.first:bad.second,2);
    add('broke',{ lines:[...(v?[{ foe:true, big:true, voice:s.villain.art===f.foe?'':speakerArt({...s.villain}), name:s.villain.name, text:v }]:[]),...says], d:{ party:[...new Set([lead,...says.map(at),...others])].filter(Boolean).slice(0,3) } }); return done(); }
  if(T.length){ const held=f.grim===2?[]:say(f.grim?PANEL_GRIM.held:PANEL_HELD,1); add('held',{ lines:held, d:{ party:[...new Set([lead,...held.map(at),...others])].filter(Boolean).slice(0,3) } }); }
  const items=talkItems(H), bye=newcomer();
  if(s&&f.over){ const E=ENDINGS[G.story.id], x=E.with&&who(E.with), v=who('v'), party=crowd(items.filter(l=>l.who!==E.with),[lead]); add('ending',{ word:E.cap, feed:items, seats:[v,x,...party].filter(Boolean), d:{ party, v, x:[x].filter(Boolean) } }); }
  else { const back=f.tries&&f.grim<2?say(bad.won,6):[], party=crowd(items,[lead,...back.map(at)]);   // a road held after all is spoken of first
    add('healed',{ feed:items, seats:party, lines:back.length?back:items.length?[]:say(PANEL_REST,3), d:{ party } }); }
  if(H) list.push(heartPanel(H,land));
  else if(T.length){   // the climb: a friend at the foot of the hill (d.friend) calls up, and the hero answers
    const star=f.star, friend=star===lead?pickOther():lead, P=f.grim?PANEL_GRIM.praise:PANEL_PRAISE[f.news||'any']||PANEL_PRAISE.any, pr=!Array.isArray(P)&&f.news==='cls'&&!f.grim?P[star.cls[star.cls.length-1]]||PANEL_PRAISE.any.human:sayOf(P,star);
    const grow=friend?chat(turn(pr,4),{ c:friend, m:star }):[{ uid:star.uid, name:star.look.name, text:rallyLine(star) }, ...(within.length?[within[i%within.length]].map(s=>({ uid:star.uid, name:s.look.name, text:PANEL_WITHIN[s.sp][f.grim?'grim':'any'], ...soulBub(s) })):[])]; if(friend) used.push(saidKey(pr)); for(const l of grow) if(friend&&l.uid===friend.uid) l.below=true;
    add('rose',{ lines:grow, d:{ party:T, friend }, open:()=>seenHero(star) }); }   // the stand on the next map brings somebody else forward
  const vig=s&&!f.over&&i%2===0&&VIGILS[G.story.id][i/2], v=s&&!f.over&&PANEL_VILLAIN[G.story.id], how=f.clean?'clean':f.close?'close':'some';
  if(vig){ const seats=[who('v'),...(vig.with?[who(vig.with)]:[])]; add('vigil',{ word:vig.cap, feed:[{late:vig.say}], seats, dark:true, d:{ v:seats[0], x:seats.slice(1) } }); }
  else if(T.length){ const they=[];   // the villain answers how you did, somebody answers back, and somebody else looks at the road
    if(v){ const first=!heard([v[how]]), [line,back]=(first?v[how]:v.road[(i-1)/2|0]||v[how]).split(' | '), c=cast(null); if(first) used.push(saidKey([v[how]]));
      they.push({ foe:true, big:true, voice:s.villain.art===f.foe?'':speakerArt({...s.villain}), name:s.villain.name, text:panelTok(line,f,c) }); they.push(...chat(c[back[0]]?back:'c'+back.slice(1),c)); }
    if(!v||T.length>1||f.soul) they.push(...say((f.grim?PANEL_GRIM.answer:PANEL_ANSWER).filter(r=>!v||r.m?.(f)!==lead),5)); add('they',{ lines:they, d:{ party:[...new Set([lead,...they.map(at),...others])].filter(Boolean) } }); }
  if(bye.length) add('stranger',{ feed:bye, seats:[{uid:'hood'}] });
  return done();
}
// The line fell: Retry plays the scene the first time, one short line the second, and nothing after that.
function openBroke(after){ if(G.side || S.heroic || !settings.scenes || lossesHere()>2 || !lossesHere()) return after(); openFilm(buildPanels(true,true),after,{ last:'Tap to go again' }); }
function openPanels(after){ cancelMode(true); openFilm(buildPanels(true),()=>endCamp(after),{ last:after?'Tap to march on':'Tap to break camp' }); }

// ---- on a new map ----
function openScene(){
  const X=G.side, i=S.regionIdx, T=mcWaiting()?[mcLook()]:S.towers, twin=mut().twinBoss, f=faction(), land=landOf(S.region,i), base=unitDef('boss').name, g0=globalWave(1), g1=globalWave(WAVES_PER_REGION);
  const where=[X?(X.mode==='daily'?'Daily quest':`Expedition · Leg ${X.leg+1} of ${X.order.length}`):`Phase ${G.phase} · Region ${i+1} of ${REGIONS.length}`, S.region.place, S.region.stronghold&&!X&&'Stronghold'].filter(Boolean).join(' · ');
  const name=twin?(bossName()!==base?`${bossName()} and a second ${base}`:`Two ${base}s`):bossName(), fresh=Object.entries(TRAITS).filter(([id,t])=>t.from>=g0 && t.from<=g1 && !P.seen[id]).map(([,t])=>t), party=T.slice(0,5);
  const info=`<i class="crest">${factionCrest(G.faction)}</i><div><small>${esc(where)}</small><b>${esc(name)}</b><small>${f.name}</small>${fresh.length?`<span class="new"><b>New here</b>${fresh.map(t=>`${ic(t.icon)}${t.name}`).join(' ')}</span>`:''}</div>`;
  const list=[{ kind:'arrive', word:S.region.name, info, feed:[], lines:sceneLines().map(l=>l.who==='narrator'?{ nar:true, text:l.text }:l.hero&&party.some(t=>t.uid===l.hero.uid)?{ uid:l.hero.uid, name:l.name||l.hero.look.name, text:l.text }
    :l.who==='boss'&&(l.by!=='v'||i===REGIONS.length-1)?{ foe:true, big:true, voice:'', name:l.name||bossName(), text:l.text }:{ voice:speakerArt(l), foe:l.who==='boss', name:l.name, text:l.text }),
    d:{ foe:G.faction, boss:bossLook(), twin, land, party } }];
  // your heroes answer: the one who has earned the most since the last map stands in front
  const star=S.towers.length&&!mcWaiting()?S.towers.reduce((a,t)=>newsScore(t)*(t.uid===standLast?0.6:1)>newsScore(a)*(a.uid===standLast?0.6:1)?t:a):null;
  if(star&&newsScore(star)){ const all=[...heroNews(star),...heroOwned(star)].slice(0,4), c=(star.rank|0)?rankOf(star).color:'#e8d3a0';
    list.push({ kind:'stand', word:'The Watch stands.', feed:[], lines:[{ uid:star.uid, name:star.look.name, text:rallyLine(star) }], d:{ foe:G.faction, land, star, party:S.towers }, open:()=>{ standLast=star.uid; },
      info:`<div><b>${esc(star.look.name)}${isMC(star)?' <em>You</em>':''}</b><small style="color:${c}">${esc(heroRole(star))}</small><span class="chips">${all.map(n=>`<span class="${n.now?'now':''}">${ic(n.icon)}${esc(n.text)}</span>`).join('')}</span></div>` }); }
  openFilm(list,()=>{ for(const t of S.towers) seenHero(t); for(const t of S.start?.towers||[]){ const o=S.towers.find(o=>o.uid===t.uid); if(o) t.was=structuredClone(o.was); }   // a retry must not show it again
    S.paused=!$('modal').classList.contains('hidden'); saveGame(); if(!S.paused) pendingPick(); },{ last:S.towers.length?'Tap to defend':'Tap to go on', scene:true });
}
let standLast='';
const closeScene = () => { if(panels?.scene) closePanels(); };

// ---- a new story: your own hero sets out ----
function openIntro(after){   // the first of a campaign asks for a name and tells where they come from; later ones begin with how the last story turned out
  const g=G.story, L=LEADS[g.id], own=L[G.mc.sp], first=G.phase===1, items=[...(first?[{name:true},...storyLines(ORIGINS[G.mc.sp]),...storyLines(PROLOGUE.road)]:g.last?storyLines(ECHO[g.last.id],g.last.p):[]), ...storyLines(L.open), ...storyLines(own[0]), ...storyLines(GATE[g.gate|0]?.dawn||'')]; castParty();
  const party=[mcLook(),...S.towers.filter(t=>!isMC(t)).slice(0,4)]; for(const k in CREW) if(party.length<4) party.push({ ...CREW[k].art, uid:'crew:'+k, look:{...CREW[k].art.look, name:CREW[k].name} });
  openFilm([{ kind:'dawn', word:storyNow().name, lines:[], feed:items, seats:party, d:{ party, foe:storyNow().foe, land:landOf(S.region,S.regionIdx) } }],()=>{ S.paused=false; saveGame(); after(); },{ last:'Tap to set out', intro:true });
}

// ---- the engine ----
function openFilm(list,end,o={}){
  cancelMode(true); panels={ S, list, end, i:-1, T:0, line:-1, at:0, ask:false, done:{}, calm:reducedMotion(), V:null, snd:[], old:null, last:'', ...o };
  document.activeElement?.blur?.(); $('panels').classList.remove('hidden'); S.paused=true; document.fonts?.load("700 40px 'Grenze Gotisch'"); panelSize(); panelNext();
}
const PANEL_W=880, PANEL_H=1660;   // the part of the art that must stay on screen: this wide (in the middle) and this high (from the top)
// The caption has a dark plate of its own above the picture (`top` px high), so no picture and no bubble is ever behind or over it.
function panelView(){ const el=$('panels'), w=el.clientWidth, h=el.clientHeight, row=$('pnSkip').offsetTop+Math.max(40,$('pnSkip').offsetHeight), cap=Math.round(clampN(h*0.085,34,72)), top=row+cap+10, room=h-top+PANEL_TIME.lip;
  const k=Math.min(w/PANEL_W,room/PANEL_H,Math.max(h/PA.H,Math.min(w/PA.W,h/PA.H*1.1))), dpr=Math.min(2,window.devicePixelRatio||1); return { w, h, k, dpr, row, cap, top, x:(w-PA.W*k)/2, y:Math.max(top-PANEL_TIME.lip,h-PA.H*k) }; }
function panelSize(){ const m=panels, V=m.V=panelView(), c=$('pnCv'); c.width=Math.round(V.w*V.dpr); c.height=Math.round(V.h*V.dpr); PA.setQ(Math.min(1,V.k*V.dpr)); for(const p of m.list) p.art=null; }
// Paints the next panel a step at a time: one step a frame while another plays, a frame's worth (12 ms) when it is waited for.
function panelPrep(p,wait){ const t0=performance.now(); if(!p) return true; if(!p.art){ p.art=PA.panel(p.kind,p.d); p.step=0; } const L=p.art.prep; do{ if(p.step>=L.length) return true; if(L[p.step]()===false) return false; p.step++; } while(wait && performance.now()-t0<12); return p.step>=L.length; }
function panelNext(){
  const m=panels, c=$('pnCv'); m.snd.forEach(s=>s.stop()); m.snd=[]; if(m.i>=0){ const o=m.old=document.createElement('canvas'); o.width=c.width; o.height=c.height; o.getContext('2d').drawImage(c,0,0); m.list[m.i].art=null; }
  m.i++; m.T=0; m.line=-1; m.done={}; m.ask=false; $('pnSay').innerHTML=$('pnPick').innerHTML=$('pnTap').textContent=''; if(m.i>=m.list.length) return closePanels();
  const p=m.list[m.i]; m.ready=false; panelInfo(p.info); p.open?.(); $('pnDots').innerHTML=m.list.length>1?m.list.map((_,i)=>`<i class="${i<=m.i?'on':''}"></i>`).join(''):'';
}
function closePanels(){ const m=panels; if(!m) return; panels=null; m.snd.forEach(s=>s.stop()); $('panels').classList.add('hidden'); $('pnSay').innerHTML=$('pnPick').innerHTML=$('pnInfo').innerHTML=''; if(m.S===S) m.end(); }
const panelInfo = html => { const e=$('pnInfo'); e.innerHTML=html||''; e.classList.toggle('hidden',!html); };
const holdFor = t => Math.max(PANEL_TIME.min,PANEL_TIME.base+PANEL_TIME.perChar*t.length)*(settings.bigText?1.15:1);
function panelOn(){   // the next line of this panel, or a question. false = nothing more to say here
  const m=panels, p=m.list[m.i]; if(m.line<p.lines.length-1){ panelSay(m.line+1); return true; }
  while(p.feed?.length){ const x=p.feed.shift(), K=x.pick&&STORIES[G.story.id].picks[x.pick], was=x.pick&&G.story.p[x.pick];
    if(x.late){ p.feed.unshift(...storyLines(x.late)); continue; }   // read only now: it may depend on a choice made earlier in this film
    if(x.name){ askName(p); return true; }
    if(x.star){ p.feed.unshift(...starLines(x.star)); continue; }
    if(x.pick){ if(was!==undefined){ p.feed.unshift(...storyLines(K.o[was]?.say||K.say||'')); continue; }   // chosen before the game was closed
      if(K.hero && !S.towers.length) continue; askPick(p,x.pick,K); return true; }
    p.lines.push({ ...lineOf(x,p.seats||[]), ...(p.dark?{dark:true}:{}) }); panelSay(p.lines.length-1); return true; }
  return false;
}
function panelSay(n){ const m=panels, p=m.list[m.i], l=p.lines[n]; m.line=n; m.at=m.T; if(!l) return; if(l.uid&&!l.elf&&(l.sp||[mcLook(),...S.towers].find(t=>t?.uid===l.uid)?.sp)==='elf'){ l.text=elvish(l.text); l.elf=1; } if(!m.calm) sfx(l.note?'star':'tick');
  const el=document.createElement('div'); el.className='bub '+(l.soul?'soul':l.below?'low':l.nar?'nar':l.foe||l.dark?'foe':l.voice?'npc':''); el.innerHTML=`${l.voice?`<span class="pnFace">${l.voice}</span>`:''}<div>${l.name?`<b>${esc(l.name)}</b>`:''}<p>${esc(l.text)}</p></div>${l.uid||(l.big&&!l.voice)?'<svg class="tail" viewBox="0 0 30 26" preserveAspectRatio="none" aria-hidden="true"><path d="M3 0C6 10 9 18 15 25C17 16 22 8 27 0"/></svg>':''}`;
  if(l.note) panelInfo(`<p>${rich(l.note)}</p>`); $('pnSay').innerHTML=''; $('pnSay').append(el);
  if(l.ask) askHero(p,l); else $('pnTap').textContent=panelLast()?m.last:'';
  panelPlace(el,l); }
function panelPlace(el,l){   // over the head of whoever speaks, higher if somebody else's head is in the way, with a tail long enough to reach them
  const m=panels, V=m.V, art=m.list[m.i].art, X=x=>V.x+x*V.k, Y=y=>V.y+y*V.k, w=el.offsetWidth, h=el.offsetHeight, H=art&&l.uid&&(l.below?art.heads.below:art.heads[l.uid])||null, tail=el.querySelector('.tail'), foe=l.big&&art?.heads.foe;
  const hx=H?X(H[0]):V.w/2; let x=clampN(hx-w/2,10,V.w-w-10), y, len=22;
  if(foe) y=Y(foe[1])+18; else if(l.below) y=Y(H[1])-h-16; else if(!H) y=m.list[m.i].kind==='arrive'?V.top+8:Math.max(V.top+8,Y(300));   // on arrival a voice stays above the giant face
  else { const want=Y(H[1])-h-20, near=Object.entries(art.heads).filter(([k,p])=>Array.isArray(p)&&k!=='foe'&&p!==H&&Y(p[1])<Y(H[1])+60&&Math.abs(X(p[0])-(x+w/2))<w/2+75*V.k&&k!=='below').map(([,p])=>Y(p[1])-h-8); y=Math.min(want,...near); }
  const pick=$('pnPick').offsetHeight, info=$('pnInfo').offsetHeight, y1=clampN(y,V.top+6,V.h-h-(pick?pick+18:info?info+90:80)); if(H) len=clampN(Y(H[1])-y1-h+2,16,150); el.style.left=x+'px'; el.style.top=y1+'px';
  if(tail){ const tx=clampN(hx-x-15,14,w-44); tail.style.left=tx+'px'; tail.style.height=len+4+'px'; tail.style.bottom=-len+'px'; tail.classList.toggle('up',!!foe); el.style.transformOrigin=`${tx+15}px ${foe?0:h}px`; } }
const clampN = (v,a,b) => Math.max(a,Math.min(Math.max(a,b),v));

// ---- questions: cards at the foot of the picture ----
// L = [{label, note, art}]; go(i) runs once one is tapped. Nothing else on the screen reacts until then.
function askCards(head,L,go){
  const m=panels, el=$('pnPick'); m.ask=true; $('pnTap').textContent=''; $('pnSkip').classList.add('hidden'); m.asked=m.T;
  el.innerHTML=(head?`<h3>${esc(head)}</h3>`:'')+`<div class="${L.length>3&&L[0].art?'two':''}">`+L.map((o,i)=>`<button data-i="${i}">${o.art?`<span class="pv">${o.art}</span>`:''}<span><b>${esc(o.label)}</b>${o.note?`<small>${rich(o.note)}</small>`:''}</span></button>`).join('')+'</div>';
  el.querySelectorAll('button').forEach(b=>b.onclick=ev=>{ ev.stopPropagation(); if(m.T-m.asked<0.25) return; askDone(); go(+b.dataset.i); });   // 0.25 s: the tap that opened it must not choose
}
function askDone(){ panels.ask=false; $('pnPick').innerHTML=''; $('pnSkip').classList.remove('hidden'); sfx('tick'); }
function askWrite(head,ideas,max,go){   // a few ideas to tap, or the player's own words
  askCards(head,ideas.map(t=>({label:t})),i=>go(ideas[i])); $('pnPick').insertAdjacentHTML('beforeend',`<form><input id="tkOwn" maxlength="${max}" placeholder="Or write your own" aria-label="Write your own" enterkeyhint="done"><button type="submit">Say it</button></form>`);
  $('pnPick').querySelector('form').onsubmit=ev=>{ ev.preventDefault(); const v=$('tkOwn').value.trim().slice(0,max); if(!v) return $('tkOwn').focus(); $('tkOwn').blur(); askDone(); go(v); };
}
const goOn = () => { if(panels && !panelOn()) panelNext(); };
function askName(){ $('pnSay').innerHTML=''; askWrite('What do they call you?',[G.mc.look.name],16,v=>{ v=v.replace(/[<>&"]/g,'').trim()||G.mc.look.name; G.mc.look.name=v; const t=mcHero(); if(t) t.look.name=v; saveGame(); goOn(); }); }
function askHero(p,l){   // a companion asks, and the answer earns them (or everyone) Insight
  askCards('',l.ask.map(([label,,pay])=>({ label:mcLook()?.sp==='elf'?elvish(label):label, note:pay==='hero'?`${hostOf(l.by).look.name} +${talkPay(hostOf(l.by),INSIGHT.talk)}{orb}`:`Everyone +${Math.min(...S.towers.map(t=>talkPay(t,INSIGHT.talkAll)))}{orb} or more` })),i=>{ const [,back,pay]=l.ask[i], reply=back[l.by.sp]||back; l.took?.(i);
    if(pay==='hero') gainInsight(hostOf(l.by),talkPay(hostOf(l.by),INSIGHT.talk)); else for(const t of S.towers) gainInsight(t,talkPay(t,INSIGHT.talkAll));
    G.told=talkKey(); if(!l.took) G.spoke=l.by.uid; saveGame(); sfx('star'); const {ask,...rest}=l; p.lines.splice(panels.line+1,0,{ ...rest, elf:0, name:l.by.look.name, text:storyTok(reply,l.by) }); panelSay(panels.line+1); }); }
function askPick(p,key,K){
  const g=G.story, cap=castHero('captain'), took=(v,o)=>{ g.p[key]=v; applyFx(o?.fx||K.fx); o?.act?.(g,cap); if(o?.lost) g.lost=o.lost; p.feed.unshift(...storyLines(o?.say||K.say||'')); saveGame(); goOn(); }; $('pnSay').innerHTML='';
  if(K.text) return askWrite(storyTok(K.ask),K.text,60,v=>{ g[key]=v; took('own'); });
  if(K.hero){ const T=[...(K.guard?S.towers:folk())].sort((a,b)=>isMC(b)-isMC(a)).slice(0,8);   // you first
    return askCards(storyTok(K.ask),T.map(t=>{ const d=memoryOf(t); return { art:portraitSVG(t), label:t.look.name, note:K.memory?`${d?deedText(d):'The road they grew up on'}`:'' }; }),i=>{ const t=T[i];
      if(K.memory){ g.c.burnt=t.uid; burnMemory(t); return took('hero'); }
      g.c.guard=t.uid; if(g.c.shield===t.uid) [g.c.shield,g.c.sworn]=[g.c.sworn,g.c.shield]; if(!g.c.shield) delete g.c.shield; castParty(); askWrite('What do you call it?',K.name,14,v=>{ g.pet=v; took('hero'); }); }); }
  const ks=Object.keys(K.o); askCards(storyTok(K.ask),ks.map(k=>({ label:storyTok(K.o[k].label), note:fxNote(K.o[k].fx) })),i=>took(ks[i],K.o[ks[i]]));
}

// ---- taps and the clock ----
function panelTap(){ const m=panels; if(!m || m.ask || !m.ready || (m.i===0&&!m.calm&&m.T<0.35)) return; const p=m.list[m.i], B=PANEL_TIME[p.kind]; sfx('tick');
  if(m.line<0 && !m.calm){ m.T=Math.max(m.T,B.say); m.old=null; } if(!panelOn()) return panelNext(); panelDraw(); }
function panelSkip(){   // straight to the next choice, or out
  const m=panels; if(!m || m.ask) return; const open=x=>x.pick&&G.story.p[x.pick]===undefined;
  for(let i=m.i;i<m.list.length;i++){ const p=m.list[i], n=(p.feed||[]).findIndex(open); if(n<0) continue; p.feed.splice(0,n); if(i>m.i){ p.lines=[]; m.i=i-1; panelNext(); m.T=PANEL_TIME[p.kind].say; m.old=null; } else { p.lines.length=m.line+1; panelOn(); } return; }
  m.i=m.list.length-1; panelNext(); }
const TALK_WAIT = 2.6;   // seconds after the stars before the story panels open by themselves
function panelStep(dt){
  const m=panels; if(!m){ if(S.result?.t>TALK_WAIT && !S.paused && !G.home && !merge && !S.selected && !S.drag && talkDue()) openPanels(); return; }
  if(m.S!==S){ closePanels(); return; }
  const V=panelView(); if(V.w!==m.V.w||V.h!==m.V.h){ panelSize(); m.ready=false; }   // turned the phone: paint again at the new size
  const p=m.list[m.i], B=PANEL_TIME[p.kind]; if(!m.ready){ m.ready=panelPrep(p,true); if(!m.ready) return; if(m.line>=0){ const e=$('pnSay').firstChild; if(e) panelPlace(e,p.lines[m.line]); } }
  m.T+=dt; const T=m.T; if(m.calm){ if(m.line<0&&!m.ask&&!m.done.go){ m.done.go=true; panelOn(); } }
  else { for(const [b,k] of B.snd) if(!m.done[k] && T>=B[b]){ m.done[k]=true; m.snd.push(...sfx(k)); }
    if(m.ask); else if(m.line<0){ if(T>=B.say && !panelOn() && m.i<m.list.length-1 && T>=B.end) return panelNext(); }
    else if(T-m.at>=PANEL_TIME.wait && !panelLast() && !panelOn()) return panelNext(); }
  panelArrow();
  if(panels===m){ if(T>PANEL_TIME.slide) panelPrep(m.list[m.i+1]); panelDraw(); }
}
const panelLast = () => { const m=panels, p=m.list[m.i]; return m.i===m.list.length-1 && m.line>=p.lines.length-1 && !p.feed?.length; };
function panelArrow(){   // the arrow at the lower right: its ring fills until the line moves on by itself, and it glows on the last one
  const m=panels, b=$('pnGo'); if(!m) return; const p=m.list[m.i], on=!m.ask&&(m.line>=0||m.T>=PANEL_TIME[p.kind].say), last=on&&panelLast(), f=last||m.calm||m.line<0?0:clamp01((m.T-m.at)/PANEL_TIME.wait), k=[on,last,Math.round(f*60)].join(); if(m.arrow===k) return; m.arrow=k;
  b.classList.toggle('hidden',!on); b.classList.toggle('last',last); b.style.setProperty('--f',f*360+'deg'); }
function panelDraw(){
  const m=panels, p=m?.list[m.i]; if(!p||!m.ready) return; const V=m.V, g=$('pnCv').getContext('2d'), T=m.calm?9:m.T, l=p.lines[m.line], B=PANEL_TIME[p.kind], z=V.k*V.dpr, q=m.calm||!m.old?1:easeOut(clamp01(T/PANEL_TIME.slide)), W=V.w*V.dpr, gap=PANEL_TIME.gap*V.w*V.dpr*0.2;
  g.setTransform(1,0,0,1,0,0); g.fillStyle='#120904'; g.fillRect(0,0,W,V.h*V.dpr); if(q<1) g.drawImage(m.old,-(W+gap)*q,0); else m.old=null;   // the next panel slides in like a turned page
  const ox=(W+gap)*(1-q); g.save(); g.beginPath(); g.rect(Math.max(0,V.x*V.dpr)+ox,Math.max(0,V.y*V.dpr),Math.min(W,PA.W*z),Math.min(V.h*V.dpr,PA.H*z)); g.clip(); g.setTransform(z,0,0,z,V.x*V.dpr+ox,V.y*V.dpr);
  const speaking=l?.uid&&(m.calm||m.T-m.at<holdFor(l.text)*0.8)?l.uid:null; p.art.draw(g,T,speaking); g.restore();
  g.setTransform(V.dpr,0,0,V.dpr,0,0); PA.plate(g,V.w,V.top); PA.words(g,p.word,clamp01((T-B.word)/0.4),V.w/2,V.row+V.cap*0.8,V.w-28,V.cap);
  if(m.i===0&&!m.calm&&T<0.4){ g.setTransform(1,0,0,1,0,0); g.fillStyle=`rgba(13,7,3,${1-T/0.4})`; g.fillRect(0,0,W,V.h*V.dpr); }
}
$('panels').addEventListener('click',panelTap);
$('pnPick').addEventListener('click',ev=>ev.stopPropagation());
$('pnGo').innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M18 12L31 24L18 36" fill="none" stroke="#fff3d6" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';   // its tap reaches #panels like any other
$('pnSkip').onclick=ev=>{ ev.stopPropagation(); panelSkip(); };
window.addEventListener('keydown',ev=>{ if(!panels || ev.key==='Tab') return; ev.stopImmediatePropagation(); if(ev.target.tagName==='INPUT' || ((ev.target.id==='pnSkip'||ev.target.closest?.('#pnPick'))&&[' ','Enter'].includes(ev.key))) return;   // a focused answer
  if([' ','Enter','ArrowRight'].includes(ev.key)){ ev.preventDefault(); if(!ev.repeat) panelTap(); } else if(ev.key==='Escape') panelSkip(); },true);
