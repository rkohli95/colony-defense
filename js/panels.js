// Warden's Watch: plays every story scene as painted panels: after a region, on arrival at the next, and at the opening of a story.
// Loaded after story.js, heroes.js and hearts.js. The pictures are in panel-art.js and panel-scenes.js, the words in panel-lines.js,
// hearts.js and stories.js.
// ===================== STORY PANELS =====================
// openFilm(list, end) plays a list of panels and then calls end(). A panel is { kind, word (caption), lines, feed, d (for the painter), info }.
//   lines  bubbles that are known when the film opens; feed = story items still to come (lines, `@pick` choices, a question, a name), read
//          one at a time by feedNext(), because an answer decides what follows. While something is asked, m.ask is set and nothing moves on.
//   cine   a shot without a caption plate: the picture fills the screen, a line is narration, lettered into it (lettering.js), and the next shot fades in.
//          It moves on after PANEL_TIME[kind].shot seconds. `word` is its title, at the beat `title` or `name`, with `sub` under it.
// Ravi's rule (2026-12-26): words stay above the people in a picture. panelTop() makes room for what belongs to the whole panel, panelLay() places the rest.
// openPanels(after)  after a region: the fire with the campaign story and its choices, then one scene to close on: a part of a friendship (HEARTS)
//          after regions 2, 4, 6, 8, 10, the villain at home (VIGILS) after the others; a newcomer comes last. After region 10 the ending is in place of the fire.
//          Ravi's rule (2026-12-26): a line is here only if it moves the story, asks something, or pays off a choice. No chatter.
// joinShot()         two heroes became one: the first film after it begins with one shot of the new hero
// openScene()        on arrival: who holds the new land
// openIntro(after)   a new story: the opening, then your own hero sets out
// Everything follows the Story scenes setting. `panels` = { S, list, i (which panel), T (its clock), line, at, ask, end, ... }.
let panels=null;
// Times the line fell in this region (campaign only). It outlives Retry, and is saved, so the first loss has its scene and the win remembers it.
const lossesHere = () => G.losses?.at===talkKey() ? G.losses.n|0 : 0;
on('lost',()=>{ if(!G.side && !S.heroic) G.losses={ at:talkKey(), n:lossesHere()+1 }; });
const cleanLosses = l => l&&typeof l==='object'&&typeof l.at==='string' ? { at:l.at.slice(0,8), n:num(l.n,0,999,0)|0 } : null;
const startLives = () => 20+((S.tale?.lives)|0);
function panelFacts(){
  const T=S.towers, souls=allSouls(), over=S.regionIdx===REGIONS.length-1, downed=T.reduce((a,t)=>(S.downed?.[t.uid]|0)>(a?S.downed[a.uid]|0:0)?t:a,null);
  return { tries:lossesHere(), grim:storyNow()?.road[S.regionIdx].grim|0, lives:S.lives, clean:S.lives>=startLives(), close:S.lives<=6, n:T.length, solo:T.length<2&&!souls.length, soul:souls.length?souls[S.regionIdx%souls.length]:null, over, foe:storyNow()?.foe||G.faction, mc:mcHero(), downed,
    joined:taleAt()>0&&(S.joined||[]).some(u=>T.some(t=>t.uid===u)) };
}
// What was heard before waits: a row loses weight each time it is spoken (G.said, saved), so ten regions do not repeat themselves.
const saidKey = r => { const a=r.say||r; return (Array.isArray(a)?a[0]:a.human[0]).replace(/[^a-z]/gi,'').slice(0,14); }, heard = r => G.said?.[saidKey(r)]|0;
const turn = (a,k) => a[(Math.floor(hash(k*17+3)*a.length)+heard(a))%a.length];
const sayOf = (a,t) => Array.isArray(a)?a:[...(a[t?.sp]||a.human),...(a.any||[])];   // lines may be keyed by the species of whoever they are about
const talkParts = t => t.split(' | ').map(x=>{ const i=x.indexOf(': '); return [x.slice(0,i),x.slice(i+2)]; });
const panelTok = (t,f) => t.replace(/\[nth\]/g,(a,i)=>{ const n=NTH[f.tries+1]||'umpteenth'; return i?n:n[0].toUpperCase()+n.slice(1); });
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
  const f=panelFacts(), s=storyNow(), used=[], T=S.towers, lead=f.mc||T[0]||mcLook(), others=T.filter(t=>t!==lead), spoke={}, i=S.regionIdx, land=landOf(S.region,i);
  const pickOther=not=>{ const L=others.filter(t=>t!==not); if(!L.length) return null; return L.reduce((a,t)=>(spoke[t.uid]|0)<(spoke[a.uid]|0)?t:a); };   // whoever has said the least
  const word=k=>PANEL_WORDS[k].find(([w])=>w(f))[1], w=r=>r.w-5*heard(r), at=l=>l&&T.find(o=>o.uid===l.uid);
  // An exchange between who = {c, m, o}, as bubbles. A hero who is not there cannot answer, so the row is passed over.
  const cast=m=>{ const c=m&&m===lead?pickOther(m):lead; return { c, m, o:others.length?others.filter(t=>t!==m&&t!==c).reduce((a,t)=>!a||(spoke[t.uid]|0)<(spoke[a.uid]|0)?t:a,null):null }; };
  const chat=(t,who)=>talkParts(t).map(([k,x])=>{ const h=who[k]; spoke[h.uid]=(spoke[h.uid]|0)+1; return { uid:hostOf(h).uid, name:h.look.name, text:panelTok(x,f), ...soulBub(h) }; });
  const say=(L,k)=>{ let best=null; for(const r of L){ if(!r.when(f)) continue; const who=cast(r.m?.(f)||null); const L=sayOf(r.say,who.m||who.o); if(talkParts(L[0]).some(([k])=>!who[k])) continue; if(!best||w(r)>w(best.r)) best={ r, who, L }; }
    if(!best) return []; used.push(...new Set([saidKey(best.r),saidKey(best.L)])); return chat(turn(best.L,k),best.who); };
  const base={ foe:f.foe, story:G.story?.id, i, lead, land }, list=[], add=(kind,o)=>list.push({ kind, lines:[], feed:[], ...o, word:o.word||word(kind), d:{ ...base, ...o.d } });
  const crowd=(items,first)=>[...new Map([...first,...speakers(items),...T].filter(Boolean).map(t=>[t.uid,t])).values()].slice(0,5), who=k=>figure(k);
  const done=()=>{ if(keep){ G.said||={}; for(const k of used) G.said[k]=(G.said[k]|0)+1; } return list; }, bad=f.grim?PANEL_GRIM:PANEL_BROKE;
  if(fell){ const B=bookNow(); if(B&&f.tries<2){ const says=say(PANEL_GRIM.first,2), late=i>6; add('broke',{ lines:[{ foe:true, big:true, voice:'', name:late?'Vosk':'Oska', text:B.broke[+late] },...says], d:{ party:[...new Set([lead,...says.map(at),...others])].filter(Boolean).slice(0,3) } }); return done(); }
    const v=s&&f.tries<2&&f.grim<2&&PANEL_BROKE.villain[G.story.id], says=f.grim===2?[]:say(f.tries<2?bad.first:bad.second,2);
    add('broke',{ lines:[...(v?[{ foe:true, big:true, voice:s.villain.art===f.foe?'':speakerArt({...s.villain}), name:s.villain.name, text:v }]:[]),...says], d:{ party:[...new Set([lead,...says.map(at),...others])].filter(Boolean).slice(0,3) } }); return done(); }
  const H=T.length?heartNow():null, items=talkItems(), bye=newcomer(), one=joinShot(); if(one) list.push(one);
  if(s&&f.over){ const E=ENDINGS[G.story.id], x=E.with&&who(E.with), v=who('v'), party=crowd(items.filter(l=>l.who!==E.with),[lead]); add('ending',{ word:E.cap, feed:items, seats:[v,x,...party].filter(Boolean), d:{ party, v, x:[x].filter(Boolean) } }); }
  else { const back=f.tries&&f.grim<2?say(bad.won,6):[], party=crowd(items,[lead,...back.map(at)]);   // a road held after all is spoken of first
    if(items.length||back.length) add('healed',{ feed:items, seats:party, lines:back, d:{ party } }); }
  const vig=s&&!f.over&&!(i%2)&&VIGILS[G.story.id][i/2];   // one scene to close on: a friend, or the villain at home
  if(H) list.push(heartPanel(H,land));
  else if(vig){ const seats=[who('v'),...(vig.with?[who(vig.with)]:[])]; add('vigil',{ word:vig.cap, feed:[{late:vig.say}], seats, dark:true, d:{ v:seats[0], x:seats.slice(1) } }); }
  if(bye.length) add('stranger',{ feed:bye, seats:[{uid:'hood'}] });
  return done();
}
// Two heroes have become one since the last film: one shot of it, once, with nothing said. t.two = who they were (sim.js keeps it with the hero).
const twoOf = t => ({ sp:t.sp, cls:[...t.cls], rank:t.rank|0, kin:[...(t.kin||[])], look:{...t.look} });
on('fuse',({t,from})=>{ if(!G.side && settings.scenes && from?.[1]) t.two=from.map(twoOf); });
function cleanTwo(a){ return Array.isArray(a)&&a.length===2&&a.every(o=>o&&Object.hasOwn(SPECIES,o.sp)) ? a.map(o=>({ sp:o.sp, cls:(Array.isArray(o.cls)?o.cls:[]).filter(k=>Object.hasOwn(CLASSES,k)), rank:num(o.rank,0,ASCENSION.length-1,0)|0, kin:(Array.isArray(o.kin)?o.kin:[]).filter(k=>Object.hasOwn(SPECIES,k)), look:{...newLook(o.sp),...(o.look&&typeof o.look==='object'?o.look:{})} })) : null; }
function joinShot(){   // of several, the one with the most classes
  const L=S.towers.filter(t=>t.two), t=L.sort((a,b)=>b.cls.length-a.cls.length)[0]; if(!t) return null; const two=t.two;
  return { kind:'one', cine:true, word:t.look.name, sub:className(t.cls), lines:[], feed:[], d:{ hero:t, two, land:landOf(S.region,S.regionIdx) }, open:()=>{ for(const T of [S.towers,S.start?.towers||[]]) for(const o of T) delete o.two; } }; }   // a retry must not show it again

// The line fell: Retry plays the scene the first time, one short line the second, and nothing after that.
function openBroke(after){ if(yearBook()){ after(); return retrySay(); } if(G.side || S.heroic || !settings.scenes || lossesHere()>2 || !lossesHere()) return after(); openFilm(buildPanels(true,true),after,{ last:'Tap to go again' }); }
function openPanels(after){ cancelMode(true); if(bookNow()) return openBookFire(after); openFilm(buildPanels(true),()=>endCamp(after),{ last:after?'Tap to march on':'Tap to break camp' }); }

// ---- on a new map ----
function openScene(){
  const X=G.side, i=S.regionIdx, T=mcWaiting()?[mcLook()]:S.towers, twin=mut().twinBoss, f=faction(), land=landOf(S.region,i), base=unitDef('boss').name, g0=globalWave(1), g1=globalWave(WAVES_PER_REGION);
  const where=[X?(X.mode==='daily'?'Daily quest':`Expedition · Leg ${X.leg+1} of ${X.order.length}`):`${phaseName()} · Region ${i+1} of ${REGIONS.length}`, S.region.place, S.region.stronghold&&!X&&'Stronghold'].filter(Boolean).join(' · ');
  const name=twin?(bossName()!==base?`${bossName()} and a second ${base}`:`Two ${base}s`):bossName(), fresh=Object.entries(TRAITS).filter(([id,t])=>t.from>=g0 && t.from<=g1 && !P.seen[id] && (id!=='keg'||kegsHere())).map(([,t])=>t), party=T.slice(0,5);
  const info=`<i class="crest">${factionCrest(G.faction)}</i><div><small>${esc(where)}</small><b>${esc(name)}</b><small>${f.name}</small>${fresh.length?`<span class="new"><b>New here</b>${fresh.map(t=>`${ic(t.icon)}${t.name}`).join(' ')}</span>`:''}</div>`;
  const list=[{ kind:'arrive', word:S.region.name, info, feed:[], lines:sceneLines().map(l=>l.who==='narrator'?{ nar:true, text:l.text }:l.hero&&party.some(t=>t.uid===l.hero.uid)?{ uid:l.hero.uid, name:l.name||l.hero.look.name, text:l.text }
    :l.who==='boss'&&(l.by!=='v'||i===REGIONS.length-1)?{ foe:true, big:true, voice:'', name:l.name||bossName(), text:l.text }:{ voice:speakerArt(l), foe:l.who==='boss', name:l.name, text:l.text }),
    d:{ foe:G.faction, boss:bossLook(), twin, land, party } }];
  const one=S.towers.length&&!mcWaiting()?joinShot():null; if(one&&!X) list.unshift(one);
  openFilm(list,()=>{ S.paused=!$('modal').classList.contains('hidden'); saveGame(); if(!S.paused) pendingPick(); },{ last:S.towers.length?'Tap to defend':'Tap to go on', scene:true });
}
const closeScene = () => { if(panels?.scene) closePanels(); };

// ---- a new story: your own hero sets out ----
function openIntro(after){   // the opening (OPENINGS), then the first road: the first story of a campaign asks for a name, later ones begin with how the last one turned out
  const g=G.story, own=LEADS[g.id][G.mc.sp], first=G.phase===1, items=[...(first?[{name:true},...storyLines(CREW_SAYS)]:g.last?storyLines(ECHO[g.last.id],g.last.p):[]), ...storyLines(own[0]), ...storyLines(GATE[g.gate|0]?.dawn||'')]; castParty();
  const party=[mcLook(),...S.towers.filter(t=>!isMC(t)).slice(0,4)]; for(const k in CREW) if(party.length<4) party.push({ ...CREW[k].art, uid:'crew:'+k, look:{...CREW[k].art.look, name:CREW[k].name} });
  const d={ party, foe:storyNow().foe, story:g.id, land:landOf(S.region,S.regionIdx) }, says=[...OPENINGS[g.id], first?OPENING_YOU.first[G.mc.sp]:OPENING_YOU.again];
  const shots=['beacons','deed','cost','gate'].map((kind,i)=>({ kind, cine:true, word:kind==='gate'?storyNow().name:'', lines:[{ nar:true, text:plainLine(says[i]), set:says[i] }], feed:[], d }));
  openFilm([...shots,{ kind:'dawn', word:'The first road.', lines:[], feed:items, seats:party, d }],()=>{ S.paused=false; saveGame(); after(); },{ last:'Tap to set out', intro:true });
}

// ---- the engine ----
function openFilm(list,end,o={}){
  cancelMode(true); panels={ S, list, end, i:-1, T:0, line:-1, at:0, ask:false, done:{}, calm:reducedMotion(), V:null, snd:[], old:null, last:'', ...o };
  document.activeElement?.blur?.(); $('panels').classList.remove('hidden'); S.paused=true; document.fonts?.load("700 40px 'Grenze Gotisch'").then(()=>{ if(panels?.let) panelLay(); }); panelSize(); panelNext();
}
const PANEL_W=880, PANEL_H=1660;   // the part of the art that must stay on screen: this wide (in the middle) and this high (from the top)
// The caption has a dark plate of its own above the picture (`top` px high), so no picture and no bubble is ever behind or over it.
function panelView(){ const el=$('panels'), w=el.clientWidth, h=el.clientHeight, row=$('pnSkip').offsetTop+Math.max(40,$('pnSkip').offsetHeight), cap=Math.round(clampN(h*0.085,34,72)), top=row+cap+10, room=h-top+PANEL_TIME.lip;
  const k=Math.min(w/PANEL_W,room/PANEL_H,Math.max(h/PA.H,Math.min(w/PA.W,h/PA.H*1.1))), dpr=Math.min(2,window.devicePixelRatio||1); return { w, h, k, dpr, row, cap, top, x:(w-PA.W*k)/2, y:Math.max(top-PANEL_TIME.lip,h-PA.H*k) }; }
// A cine shot covers the height of the screen; on a wide one the sides stay dark.
function cineView(V){ const k=Math.max(V.h/PA.H,Math.min(V.w/PA.W,V.h/PA.H*1.12)); return { ...V, k, x:(V.w-PA.W*k)/2, y:(V.h-PA.H*k)/2 }; }
// Where this panel's picture stands. Words go above it, so it moves down for them: a cine shot for its narration, an arrival for the boss's plate (`info`),
// which is a second row under the caption.
function panelTop(){ const m=panels, V=m.V, p=m.list[m.i]; if(!p) return; const C=m.VC;
  if(p.cine){ const N=(p.lines.length||p.kind==='book')&&NARRATION[p.kind], on=N&&WRITTEN_ON[p.kind]?.[p.d.story], y=C.y+(N&&!on?N.drop*V.h:0); m.VP={ ...C, y, on, nar:V.row+2, foot:N?Math.max(V.row+90,y+N.foot*C.k):V.row }; return; }
  const e=p.info?$('pnInfo').offsetHeight:0; m.VP={ ...V, top:V.top+e, y:V.y+e*.5 }; if(p.info) $('pnInfo').style.top=V.top-8+'px'; }
function panelSize(){ const m=panels, V=m.V=panelView(), c=$('pnCv'); m.VC=cineView(V); c.width=Math.round(V.w*V.dpr); c.height=Math.round(V.h*V.dpr); PA.setQ(Math.min(1,(m.list.some(p=>p.cine)?m.VC:V).k*V.dpr)); for(const p of m.list) p.art=null; panelTop(); }
// Paints the next panel a step at a time: one step a frame while another plays, a frame's worth (12 ms) when it is waited for.
function panelPrep(p,wait){ const t0=performance.now(); if(!p) return true; if(!p.art){ p.art=PA.panel(p.kind,p.d); p.step=0; } const L=p.art.prep; do{ if(p.step>=L.length) return true; if(L[p.step]()===false) return false; p.step++; } while(wait && performance.now()-t0<12); return p.step>=L.length; }
const panelAt = i => { const L=panels.list; do i++; while(L[i]?.when && !L[i].when()); return i; };   // the panel after this one: a choice can leave some out
const beatsOf = p => p.beats||PANEL_TIME[p.kind];
function panelNext(){
  const m=panels, c=$('pnCv'); m.snd.forEach(s=>s.stop()); m.snd=[]; if(m.i>=0){ const o=m.old=document.createElement('canvas'); o.width=c.width; o.height=c.height; o.getContext('2d').drawImage(c,0,0); m.list[m.i].art=null; }
  m.i=panelAt(m.i); m.T=0; m.line=-1; m.let=null; m.done={}; m.ask=false; $('pnSay').innerHTML=$('pnPick').innerHTML=$('pnTap').textContent=''; if(m.i>=m.list.length) return closePanels();
  const p=m.list[m.i]; m.ready=false; m.fade=!p.cut&&(!!p.cine||!!m.list[m.i-1]?.cine); if(p.cut) m.old=null; $('panels').classList.toggle('cine',!!p.cine); panelInfo(p.info); $('pnInfo').classList.toggle('row',!!p.info); panelTop(); p.open?.(); $('pnDots').innerHTML=m.list.length>1?m.list.map((q,i)=>q.when&&!q.when()?'':`<i class="${i<=m.i?'on':''}"></i>`).join(''):'';
}
function closePanels(){ const m=panels; if(!m) return; panels=null; m.snd.forEach(s=>s.stop()); $('panels').classList.add('hidden'); $('pnSay').innerHTML=$('pnPick').innerHTML=$('pnInfo').innerHTML=''; if(m.S===S) m.end(); }
const panelInfo = html => { const e=$('pnInfo'); e.innerHTML=html||''; e.classList.toggle('hidden',!html); };
const holdFor = t => Math.max(PANEL_TIME.min,PANEL_TIME.base+PANEL_TIME.perChar*t.length)*(settings.bigText?1.15:1);
function panelOn(){   // the next line of this panel, or a question. false = nothing more to say here
  const m=panels, p=m.list[m.i]; if(m.line<p.lines.length-1){ panelSay(m.line+1); return true; }
  while(p.feed?.length){ const x=p.feed.shift(), K=x.pick&&taleOf(G.story.id).picks[x.pick], was=x.pick&&G.story.p[x.pick];
    if(x.late){ p.feed.unshift(...storyLines(x.late)); continue; }   // read only now: it may depend on a choice made earlier in this film
    if(x.name){ askName(p); return true; }
    if(x.star){ p.feed.unshift(...starLines(x.star)); continue; }
    if(x.pick){ if(was===undefined&&!pickOpen(K)) continue; if(was!==undefined){ p.feed.unshift(...storyLines(K.o?.[was]?.say||K.say||'')); continue; }   // chosen before the game was closed
      if(K.hero && !S.towers.length) continue; askPick(p,x.pick,K); return true; }
    p.lines.push({ ...(p.kind==='book'?bookLine(x,p):lineOf(x,p.seats||[])), ...(p.dark?{dark:true}:{}) }); panelSay(p.lines.length-1); return true; }
  return false;
}
function panelSay(n){ const m=panels, p=m.list[m.i], l=p.lines[n]; m.line=n; m.at=m.T; m.let=null; if(!l) return; if(p.kind==='book'){ p.d.at[n]=m.calm?0:m.T; if(l.title) p.beats.title=m.calm?0:m.T; if(p.on[n]&&!m.calm) m.snd.push(...sfx(p.on[n])); } if(l.uid&&!l.elf&&(l.sp||[mcLook(),...S.towers].find(t=>t?.uid===l.uid)?.sp)==='elf'){ l.text=elvish(l.text); l.elf=1; } if(!m.calm) sfx(l.note?'star':'tick');
  const el=document.createElement('div'); el.className='bub '+(l.soul?'soul':l.nar?'nar':l.foe||l.dark?'foe':l.voice?'npc':''); el.innerHTML=`${l.voice?`<span class="pnFace">${l.voice}</span>`:''}<div>${l.name?`<b>${esc(l.name)}</b>`:''}<p>${esc(l.text)}</p></div>${l.uid||(l.big&&!l.voice)?'<svg class="tail" viewBox="0 0 30 26" preserveAspectRatio="none" aria-hidden="true"><path d="M3 0C6 10 9 18 15 25C17 16 22 8 27 0"/></svg>':''}`;
  if(l.note) panelInfo(`<p>${rich(l.note)}</p>`); $('pnSay').innerHTML=''; $('pnSay').append(el);
  if(l.ask) askHero(p,l); else { const last=panelLast()?m.last:''; $('pnTap').textContent=['healed','hearts','vigil','stranger'].includes(p.kind)?last:''; $('pnGo').setAttribute('aria-label',last||'Go on'); }   // where people stand at the foot of the picture, the glowing arrow says it alone
  panelLay(); if(p.kind==='book') l.hold=bookHold(p,l,n); }
// Everything that is said, asked or announced stands above the heads: a note under the caption, then the bubble, then the cards. Only a screen too low for
// that lets the cards come down over the picture.
function panelLay(){
  const m=panels, p=m.list[m.i], V=m.VP, el=$('pnSay').firstChild, l=p.lines[m.line], pick=$('pnPick'), info=$('pnInfo'), note=!p.info&&info.offsetHeight; if(l?.nar&&el){ if(l.title) return; panelLetters(el,l); if(p.cine) return; }
  if(note) info.style.top=V.top+8+'px'; const top=V.top+8+(note?note+8:0), bh=el&&l?el.offsetHeight+10:0; let y=0;
  if(pick.firstChild){ pick.style.maxHeight=V.h-top-bh-12+'px'; const h=pick.offsetHeight, head=Math.min(V.h,...Object.entries(p.art?.heads||{}).filter(([k,q])=>Array.isArray(q)&&!['foe','fire','below','torch'].includes(k)).map(([,q])=>V.y+q[1]*V.k)); y=clampN(head-16-h,top+bh,V.h-12-h); pick.style.top=y+'px'; }
  if(el&&l&&!l.nar) panelPlace(el,l,top,y); }
// The narrator has no bubble: the line is lettered into the free part of the picture, over everybody's head. Its element stays, unseen, for screen readers.
function panelLetters(el,l){ const m=panels, p=m.list[m.i], V=m.VP, heads=Object.entries(p.art?.heads||{}).filter(([k,q])=>Array.isArray(q)&&!['fire','below','torch'].includes(k)).map(([,q])=>V.y+q[1]*V.k);
  if(l.card){ m.let=bookCard(l,V); const b=m.let.box; Object.assign(el.style,{ left:b.x+'px', top:b.y+'px', width:b.w+'px', height:b.h+'px' }); return; }
  const y=p.cine?V.nar:V.top+10, h=(p.cine?freeFoot(p,V):Math.max(y+96,Math.min(V.h*.62,...heads)-26))-y; const o=V.on; m.let=Lettering.set(l.set||l.text,o?{ x:V.x+o.x*V.k, y:V.y+o.y*V.k, w:o.w*V.k, h:o.h*V.k, z:o.z }:{ x:14, w:V.w-28, y, h:p.cine?h:Math.min(h,V.h*.3), fill:!!p.art?.top },p.d.foe||G.faction,V.dpr,o?.ink); const b=m.let.box; Object.assign(el.style,{ left:b.x+'px', top:b.y+'px', width:b.w+'px', height:b.h+'px' }); }
// How far down the words of a cine shot may come: to just above what the picture shows (`top` of its art), or to where NARRATION says.
const freeFoot = (p,V) => p.art?.top ? Math.max(V.row+90,V.y+p.art.top*V.k-24) : V.foot;
function panelPlace(el,l,top,cards){   // over the head of whoever speaks, higher if somebody else's head is in the way, with a tail long enough to reach them. cards = the top of the answers: then right above those
  const m=panels, V=m.VP, art=m.list[m.i].art, X=x=>V.x+x*V.k, Y=y=>V.y+y*V.k, w=el.offsetWidth, h=el.offsetHeight, H=art&&art.heads[l.big?'foe':l.uid]||null, tail=el.querySelector('.tail'), above=m.list[m.i].kind==='arrive'&&!l.uid;   // on arrival whoever holds the land fills the sky: a voice stays above them
  const hx=H?X(H[0]):V.w/2; let x=clampN(hx-w/2,10,V.w-w-10), y, len=22;
  if(cards) y=cards-10-h; else if(above) y=top; else if(!H) y=art?.top?Math.max(top,(top+freeFoot(m.list[m.i],V)-h)/2):Math.max(top,Y(300));   // somebody outside the picture: in the free part of it
  else { const want=Y(H[1])-h-20, near=Object.entries(art.heads).filter(([k,p])=>Array.isArray(p)&&k!=='foe'&&p!==H&&Y(p[1])<Y(H[1])+60&&Math.abs(X(p[0])-(x+w/2))<w/2+75*V.k).map(([,p])=>Y(p[1])-h-8); y=Math.min(want,...near); }
  const y1=clampN(y,top-2,V.h-h-80); if(H) len=clampN(Y(H[1])-y1-h+2,16,150); el.style.left=x+'px'; el.style.top=y1+'px';
  if(tail){ const tx=clampN(hx-x-15,14,w-44); tail.style.display=cards?'none':''; tail.style.left=tx+'px'; tail.style.height=len+4+'px'; tail.style.bottom=-len+'px'; el.style.transformOrigin=`${tx+15}px ${h}px`; } }
const clampN = (v,a,b) => Math.max(a,Math.min(Math.max(a,b),v));

// ---- questions: cards above the heads ----
// L = [{label, note, art}]; go(i) runs once one is tapped. Nothing else on the screen reacts until then.
function askCards(head,L,go){
  const m=panels, el=$('pnPick'); m.ask=true; $('pnTap').textContent=''; $('pnSkip').classList.add('hidden'); m.asked=m.T;
  el.innerHTML=(head?`<h3>${esc(head)}</h3>`:'')+`<div class="${L.length>3&&L[0].art?'two':''}">`+L.map((o,i)=>`<button data-i="${i}">${o.art?`<span class="pv">${o.art}</span>`:''}<span><b>${esc(o.label)}</b>${o.note?`<small${o.fx?' class="fx"':''}>${rich(o.note)}</small>`:''}</span></button>`).join('')+'</div>';
  el.querySelectorAll('button').forEach(b=>b.onclick=ev=>{ ev.stopPropagation(); if(m.T-m.asked<0.25) return; askDone(); go(+b.dataset.i); });   // 0.25 s: the tap that opened it must not choose
  panelLay();
}
function askDone(){ panels.ask=false; $('pnPick').innerHTML=''; $('pnSkip').classList.remove('hidden'); sfx('tick'); }
function askWrite(head,ideas,max,go){   // a few ideas to tap, or the player's own words
  askCards(head,ideas.map(t=>({label:t})),i=>go(ideas[i])); $('pnPick').insertAdjacentHTML('beforeend',`<form><input id="tkOwn" maxlength="${max}" placeholder="Or write your own" aria-label="Write your own" enterkeyhint="done"><button type="submit">Say it</button></form>`);
  panelLay(); $('pnPick').querySelector('form').onsubmit=ev=>{ ev.preventDefault(); const v=$('tkOwn').value.trim().slice(0,max); if(!v) return $('tkOwn').focus(); $('tkOwn').blur(); askDone(); go(v); };
}
const goOn = () => { if(panels && !panelOn()) panelNext(); };
function askName(){ $('pnSay').innerHTML=''; panels.let=null; askWrite('What do they call you?',[G.mc.look.name],16,v=>{ v=v.replace(/[<>&"]/g,'').trim()||G.mc.look.name; G.mc.look.name=v; const t=mcHero(); if(t) t.look.name=v; saveGame(); goOn(); }); }
function askHero(p,l){   // a companion asks, and the answer earns them (or everyone) Insight
  askCards('',l.ask.map(([label,,pay])=>({ label:mcLook()?.sp==='elf'?elvish(label):label, note:pay==='hero'?`${hostOf(l.by).look.name} +${talkPay(hostOf(l.by),INSIGHT.talk)}{orb}`:`Everyone +${Math.min(...S.towers.map(t=>talkPay(t,INSIGHT.talkAll)))}{orb} or more` })),i=>{ const [,back,pay]=l.ask[i], reply=back[l.by.sp]||back; l.took?.(i);
    if(pay==='hero') gainInsight(hostOf(l.by),talkPay(hostOf(l.by),INSIGHT.talk)); else for(const t of S.towers) gainInsight(t,talkPay(t,INSIGHT.talkAll));
    G.told=talkKey(); saveGame(); sfx('star'); const {ask,...rest}=l; p.lines.splice(panels.line+1,0,{ ...rest, elf:0, name:l.by.look.name, text:storyTok(reply,l.by) }); panelSay(panels.line+1); }); }
function askPick(p,key,K){
  const g=G.story, cap=castHero('captain'), book=bookNow(), took=(v,o)=>{ g.p[key]=v; if(book && !o?.fx && !o?.note){ for(const t of S.towers) gainInsight(t,talkPay(t,INSIGHT.talkAll*2)); sfx('star'); } applyFx(o?.fx||K.fx); o?.act?.(g,cap); if(o?.lost) g.lost=o.lost; p.feed.unshift(...storyLines(o?.say||K.say||'')); saveGame(); goOn(); }; $('pnSay').innerHTML=''; panels.let=null;
  if(yearOn() && askYear(p,key,K,took)) return;
  if(K.text) return askWrite(storyTok(K.ask),K.text,60,v=>{ g[key]=v; took('own'); });
  if(K.hero){ const T=[...(K.guard?S.towers:folk())].sort((a,b)=>isMC(b)-isMC(a)).slice(0,8);   // you first
    return askCards(storyTok(K.ask),T.map(t=>{ const d=memoryOf(t); return { art:portraitSVG(t), label:t.look.name, note:K.memory?`${d?deedText(d):'The road they grew up on'}`:'' }; }),i=>{ const t=T[i];
      if(K.memory){ g.c.burnt=t.uid; burnMemory(t); return took('hero'); }
      g.c.guard=t.uid; if(g.c.shield===t.uid) [g.c.shield,g.c.sworn]=[g.c.sworn,g.c.shield]; if(!g.c.shield) delete g.c.shield; castParty(); askWrite('What do you call it?',K.name,14,v=>{ g.pet=v; took('hero'); }); }); }
  const ks=Object.keys(K.o); askCards(storyTok(K.ask),ks.map(k=>({ label:storyTok(K.o[k].label), fx:!!K.o[k].fx, note:(typeof K.o[k].note==='function'?K.o[k].note():K.o[k].note)||(K.o[k].fx?fxNote(K.o[k].fx):'')||(book&&S.towers.length?`Everyone +${Math.min(...S.towers.map(t=>talkPay(t,INSIGHT.talkAll*2)))}{orb} or more`:fxNote(K.o[k].fx)) })),i=>took(ks[i],K.o[ks[i]]));
}

// ---- taps and the clock ----
function panelTap(){ const m=panels; if(!m || m.ask || !m.ready || (m.i===0&&!m.calm&&m.T<0.35)) return; const p=m.list[m.i], B=beatsOf(p); sfx('tick');
  if(m.line<0 && !m.calm){ m.T=Math.max(m.T,B.say); m.old=null; } if(!panelOn()) return panelNext(); panelDraw(); }
function panelSkip(){   // straight to the next choice, or out
  const m=panels; if(!m || m.ask) return; const open=x=>x.name||(x.pick&&taleNow()&&G.story.p[x.pick]===undefined);
  for(let i=m.i;i<m.list.length;i++){ const p=m.list[i]; if(p.when&&!p.when()) continue; if(p.kind==='book') p.feed=p.feed.flatMap(x=>x.late?storyLines(x.late):[x]); const n=(p.feed||[]).findIndex(open); if(n<0) continue; p.feed.splice(0,n); if(i>m.i){ p.lines=[]; m.i=i-1; panelNext(); m.T=beatsOf(p).say; m.old=null; } else { p.lines.length=m.line+1; panelOn(); } return; }
  m.i=m.list.length-1; panelNext(); }
const TALK_WAIT = 2.6;   // seconds after the stars before the story panels open by themselves
function panelStep(dt){
  const m=panels; if(!m){ if(S.result?.t>TALK_WAIT && !S.paused && !G.home && !merge && !S.selected && !S.drag && talkDue()) openPanels(); return; }
  if(m.S!==S){ closePanels(); return; }
  const V=panelView(); if(V.w!==m.V.w||V.h!==m.V.h){ panelSize(); m.ready=false; }   // turned the phone: paint again at the new size
  const p=m.list[m.i], B=beatsOf(p); if(!m.ready){ m.ready=panelPrep(p,true); if(!m.ready) return; panelLay(); }
  m.T+=dt; const T=m.T; if(m.calm){ if(m.line<0&&!m.ask&&!m.done.go){ m.done.go=true; panelOn(); } }
  else { for(const [b,k] of B.snd) if(!m.done[k] && T>=B[b]){ m.done[k]=true; m.snd.push(...sfx(k)); }
    if(m.ask); else if(m.line<0){ if(T>=B.say && !panelOn() && panelAt(m.i)<m.list.length && T>=B.end) return panelNext(); }
    else if((p.kind==='book'?T-m.at>=p.lines[m.line].hold:p.cine?T>=B.shot:T-m.at>=PANEL_TIME.wait) && !panelLast() && !panelOn()) return panelNext(); }
  panelArrow();
  if(panels===m){ if(T>PANEL_TIME.slide) panelPrep(m.list[panelAt(m.i)]); panelDraw(); }
}
const panelLast = () => { const m=panels, p=m.list[m.i]; return panelAt(m.i)>=m.list.length && m.line>=p.lines.length-1 && !p.feed?.length; };
function panelArrow(){   // the arrow at the lower right: its ring fills until the line moves on by itself, and it glows on the last one
  const m=panels, b=$('pnGo'); if(!m) return; const p=m.list[m.i], on=!m.ask&&(m.line>=0||m.T>=beatsOf(p).say), last=on&&panelLast(), f=last||m.calm||m.line<0?0:clamp01(p.kind==='book'?(m.T-m.at)/p.lines[m.line].hold:p.cine?m.T/PANEL_TIME[p.kind].shot:(m.T-m.at)/PANEL_TIME.wait), k=[on,last,Math.round(f*60)].join(); if(m.arrow===k) return; m.arrow=k;
  b.classList.toggle('hidden',!on); b.classList.toggle('last',last); b.style.setProperty('--f',f*360+'deg'); }
function panelDraw(){
  const m=panels, p=m?.list[m.i]; if(!p||!m.ready) return; const V=m.V, A=m.VP, g=$('pnCv').getContext('2d'), T=m.calm?9:m.T, l=p.lines[m.line], B=beatsOf(p), z=A.k*V.dpr, W=V.w*V.dpr, H=V.h*V.dpr;
  const q=m.calm||!m.old||m.fade?1:easeOut(clamp01(T/PANEL_TIME.slide)), gap=PANEL_TIME.gap*W*0.2, ox=(W+gap)*(1-q), black=a=>{ g.setTransform(1,0,0,1,0,0); g.fillStyle=`rgba(13,7,3,${a})`; g.fillRect(0,0,W,H); };
  if(m.fade&&m.old&&!m.calm&&T<PANEL_TIME.fade){ g.setTransform(1,0,0,1,0,0); g.globalAlpha=1; g.drawImage(m.old,0,0); return black(T/PANEL_TIME.fade); }   // a cine shot: out to black, and in from it
  g.setTransform(1,0,0,1,0,0); g.fillStyle='#120904'; g.fillRect(0,0,W,H); if(q<1) g.drawImage(m.old,-(W+gap)*q,0); else m.old=null;   // any other panel slides in like a turned page
  g.save(); g.beginPath(); g.rect(Math.max(0,A.x*V.dpr)+ox,Math.max(0,A.y*V.dpr),Math.min(W,PA.W*z),Math.min(H,PA.H*z)); g.clip(); g.setTransform(z,0,0,z,A.x*V.dpr+ox,A.y*V.dpr);
  const speaking=l?.uid&&(m.calm||m.T-m.at<holdFor(l.text)*0.8)?l.uid:null; p.art.draw(g,T,speaking); g.restore();
  const letters=()=>{ if(!m.let) return; if(m.let.cards) return bookCards(g,m.let,m.T-m.at); if(p.art.cam){ const [x,y,a,b,d]=p.art.cam, s=a+(b-a)*PA.lib.ease(T/d), X=A.x+x*A.k, Y=A.y+y*A.k; if(A.on){ g.translate(X,Y); g.scale(s,s); g.translate(-X,-Y); } }   // written on something: it moves with it
    Lettering.draw(g,m.let,m.calm?99:m.T-m.at,m.calm?1:NARRATION[p.kind]?.heat(T,B)??.75,p.word&&p.cine&&B.title?1-clamp01((T-B.title+.7)/.6):1); g.setTransform(V.dpr,0,0,V.dpr,0,0); };   // a title takes the place of the words before it
  g.setTransform(V.dpr,0,0,V.dpr,0,0); if(p.cine){ if(p.kind==='book'){ if(l?.nar&&!l.card&&!l.title) bookScrim(g,V.w,freeFoot(p,A),m.calm?1:clamp01((T-m.at)*2)); } else if(p.lines.length&&!A.on) PA.scrim(g,V.w,A.foot,A.y); letters(); PA.title(g,p.word,p.sub,clamp01((T-(B.title||B.name||0))/0.9),V.w,V.h); } else { PA.plate(g,V.w,A.top); PA.words(g,p.word,clamp01((T-B.word)/0.4),V.w/2,V.row+V.cap*0.8,V.w-28,V.cap); letters(); }
  const f=m.fade?PANEL_TIME.fade*(m.i?1:0):0; if(!m.calm&&(m.i===0||m.fade)&&T-f<0.4) black(1-clamp01((T-f)/0.4)); g.globalAlpha=1;
}
$('panels').addEventListener('click',panelTap);
$('pnPick').addEventListener('click',ev=>ev.stopPropagation());
$('pnGo').innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M18 12L31 24L18 36" fill="none" stroke="#fff3d6" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';   // its tap reaches #panels like any other
$('pnSkip').onclick=ev=>{ ev.stopPropagation(); panelSkip(); };
window.addEventListener('keydown',ev=>{ if(!panels || ev.key==='Tab') return; ev.stopImmediatePropagation(); if(ev.target.tagName==='INPUT' || ((ev.target.id==='pnSkip'||ev.target.closest?.('#pnPick'))&&[' ','Enter'].includes(ev.key))) return;   // a focused answer
  if([' ','Enter','ArrowRight'].includes(ev.key)){ ev.preventDefault(); if(!ev.repeat) panelTap(); } else if(ev.key==='Escape') panelSkip(); },true);
