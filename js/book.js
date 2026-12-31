// Warden's Watch: plays the books of the saga (the words are in books.js, the pictures in saga-art.js and saga-scenes.js). Loaded after panels.js.
// ===================== BOOK =====================
// A book runs on the same engine as every other film (panels.js), as panels of kind `book`. One region is one chapter: openBookArrive() = the line that
// opens it and why you fight here; bookSay() = a line or two while the waves come; openBookFire() = what the fire shows, with its choice. There are no
// scenes beside it: no friendship, no villain at home, no stranger. Its state is G.story, like any story: { id, phase, from, c:{species: uid}, p:{pick:'a'} }.
// While a book is on, storyNow() is null and bookNow() is the book. The army is the book's own for all ten regions, so nobody is asked at a stronghold.
function bookFor(f){ return Object.keys(BOOKS).find(k=>BOOKS[k].foe===f)||null; }   // the book a foe brings; without one it is a story of stories.js
const bookNow = () => yearOn() ? yearBook() : !G.side && settings.scenes && G.story && G.story.phase===G.phase ? BOOKS[G.story.id]||null : null;
const taleNow = () => storyNow()||bookNow();
// The books come in order the first time: a new campaign starts with the first one you have not finished, instead of the Quest Board.
const firstBook = () => settings.scenes ? BOOKS[Object.keys(BOOKS).find(k=>bookFor(BOOKS[k].foe)===k && !P.tales[k]?.n)]||null : null;

// ---- the four leads ----
const leadOf = sp => { const L=LEADS_OF_WALK[sp], t=G.mc?.sp===sp?mcLook():heroBy(G.story?.c[sp])||folk().find(t=>t.sp===sp); return { ...L, hero:t||null, name:t?.look.name||L.name, look:t?.look||L.look }; };
function bookCast(){ if(yearCtx()) return yearCast(); for(const sp in LEADS_OF_WALK){ const {id,look}=leadOf(sp); for(const k of ['skin','hair','style','cloak','eyes']) FIGS[id][k]=look[k]; } }   // the pictures show your own heroes
const bookTok = t => { if(yearCtx()) return yearTok(t); for(const sp in LEADS_OF_WALK){ const o=leadOf(sp), was=LEADS_OF_WALK[sp].name; if(o.name!==was) t=t.replace(new RegExp(`\\b${was}\\b`,'g'),()=>o.name); } return t; };
on('place',({t})=>{ if(yearCtx() || !bookNow() || isMC(t) || G.mc?.sp===t.sp || heroBy(G.story.c[t.sp])) return; const L=LEADS_OF_WALK[t.sp]; G.story.c[t.sp]=t.uid; t.look={ name:L.name, ...L.look }; });   // the first of a species to join is the lead of that species

// ---- from words to panels ----
// What is heard as a shot opens ([second, sound]) or as its line i begins ({i: sound}).
const BOOK_SOUND = {
  road:[[[.3,'panelWind']],{1:'panelLow'}], lastfire:[[[.2,'flameStrike']]], gate:[[[.4,'stand'],[1.2,'panelWind']]], letter:[[[.2,'panelNight']]], thatch:[[[.2,'panelWind']]], catch:[[[.8,'flameStrike'],[1.1,'fuseChord']]], stairs:[[[.2,'panelNight']]],
  pass:[[[.3,'panelWind']],{1:'drums'}], count:[[[.3,'panelWind']]], raise:[[[.3,'panelNight']]], table:[[[1.6,'panelLow']]], fold:[[[.7,'drums']]], write:[[[.3,'panelWind']]], square:[[[.3,'flameStrike']]], mark:[[[1,'panelNight']]], beach:[[[.2,'panelWind']]], drift:[[[.2,'flameStrike']]], rider:[[[.2,'panelWind']]],
  tea:[[[.2,'panelNight']],{5:'drums'}], fallen:[[[.2,'panelLow']]], coats:[[[.2,'panelWind'],[.6,'panelLow']]], temple:[[[.3,'panelNight']]], carving:[[[.3,'panelLow']]], shore:[[[.2,'panelWind']]], hollow:[[[.3,'panelLow']]], bandage:[[[.2,'flameStrike']]], camp:[[[.2,'panelWind'],[.4,'panelLow']]],
  wallend:[[[.2,'panelWind'],[.8,'drums']]], kneel:[[[.3,'panelWind']]], tenth:[[[.3,'panelWind']],{4:'laurel'}], lane:[[[.2,'panelNight']]], door:[[[.4,'fuseChord']]],
};
PANEL_TIME.book = { say:.4, end:0, title:1e9, snd:[], word:.8, gap:.12 };   // word = seconds before and after the words of a letter
NARRATION.book = { foot:470, drop:0, heat:()=>.6 };
const NUMBER = ['One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten'];
function bookShot([sc,o,text,x={}]){
  const [at=[],on={}]=(o.cold||o.gone||o.page)&&sc!=='letter'?[[[.3,'panelNight']]]:BOOK_SOUND[sc]||[], beats={ ...PANEL_TIME.book, say:x.d??.4, snd:at.map(([,k],i)=>['s'+i,k]), ...Object.fromEntries(at.map(([t],i)=>['s'+i,t])) };
  return { kind:'book', cine:true, cut:!!x.cut, x, beats, on, word:x.title?.[0]||'', sub:x.title?.[1], lines:[], when:x.if?()=>condOk(x.if):null,
    feed:[...(x.card?[{who:'n',card:x.card}]:[]), ...(x.page?[{who:'n',card:{ page:x.page, say:x.say }}]:[]), ...(text?[{late:text}]:[]), ...(x.title?[{who:'n',title:x.title}]:[])], d:{ sc, o, foe:'goblins', at:Array(12).fill(1e3) } };
}
PA.add({ book:d=>{ bookCast(); const s=Saga.S[d.sc]({...d.o}); return { prep:s.prep, heads:s.heads||{}, top:s.top, draw:(c,T,who)=>s.draw(c,T,d.at,0,who) }; } });
function bookLine(x,p){   // an item of the feed as a line of the engine
  if(x.title) return { nar:true, title:true, text:x.title.join('. ') };
  if(x.card){ const c=x.card, say=c.say&&bookTok(c.say); return { nar:true, card:{ ...c, say }, text:bookTok([c.top&&plainLine(c.top),plainLine(c.page),say].filter(Boolean).map(t=>/[.!?"]$/.test(t)?t:t+'.').join(' ')), page:bookTok(c.page), top:bookTok(c.top||'') }; }
  const text=storyTok(x.text); if(x.who==='n') return { nar:true, text:plainLine(text), set:text };
  const sp=!yearCtx()&&Object.keys(LEADS_OF_WALK).find(k=>LEADS_OF_WALK[k].id===x.who), o=sp?leadOf(sp):yearCtx()?yearPerson(x.who):BOOK_FOLK[x.who]; const at=p.art?.heads||{}, part=yearCtx()&&YEAR_PART[x.who]?.(G.year||{}), id=at[x.who]?x.who:typeof part==='string'&&at[part]?part:null; return { ...(id?{ uid:id }:{}), name:o.name, foe:!!o.foe, text };
}
// How long a line stays if nobody taps: lettering until it is written and read, a bubble by its words. Ravi's rule: ten seconds at most.
function bookHold(p,l,n){ const m=panels, x=p.x, read=l.title?3.8:l.card?Math.max(...m.let?.cards?.map(c=>c.at+c.set.last)||[2])+1.1:l.nar?(m.let?.last??2)+1:(1.1+l.text.split(' ').length*.26)*(settings.bigText?1.15:1);
  return Math.min(PANEL_TIME.wait,read+(x.gap??p.beats.gap)+(x.hold?.[n]||0)+(p.feed.length?0:x.tail??.6)); }
// A letter: its words on the paper, and above it the title of the chapter, or what the writer thinks of it.
function bookCard(l,V){ const m=panels, X=v=>V.x+v*V.k, Y=v=>V.y+v*V.k, foe=m.list[m.i].d.foe, page=Lettering.set(l.page,{ x:X(212), y:Y(850), w:656*V.k, h:540*V.k, z:1.4 },foe,V.dpr,true), top=l.top||l.card.say, over=top&&Lettering.set(top,{ x:20, w:V.w-40, y:V.nar+8, h:Y(790)-V.nar-24 },foe,V.dpr), w=m.list[m.i].beats.word;
  return { cards:[{ set:page, at:l.top?1:.3, paper:[X(540),Y(1130)] },...(over?[{ set:over, at:l.top?.1:page.last+w }]:[])], box:page.box, last:0 }; }
function bookCards(g,L,t){ for(const c of L.cards){ g.save(); if(c.paper){ g.translate(...c.paper); g.rotate(-.025); g.translate(-c.paper[0],-c.paper[1]); } Lettering.draw(g,c.set,panels.calm?99:t-c.at,c.paper?0:.8); g.restore(); } }
function bookScrim(g,w,foot,a){ const h=foot+60, q=g.createLinearGradient(0,0,0,h); q.addColorStop(0,`rgba(10,5,16,${(yearCtx()?.58:.78)*a})`); q.addColorStop(.6,`rgba(10,5,16,${(yearCtx()?.38:.5)*a})`); q.addColorStop(1,'rgba(10,5,16,0)'); g.fillStyle=q; g.fillRect(0,0,w,h); }

// ---- a chapter ----
const cardOf = (c,i) => { const page=typeof c.card==='string'?c.card:c.card[Object.keys(c.card).find(k=>condOk(k))]; return ['letter',{ n:i+1, blue:c.blue },'',{ card:{ top:`Chapter ${NUMBER[i].toLowerCase()} / *${c.title}* / told by ${c.by}`, page }, tail:0 }]; };
const arriveShots = (B,i) => [cardOf(B.ch[i],i),...B.ch[i].arrive];
function openBookArrive(){
  if(yearOn()) return yearArrive();
  const B=bookNow(), i=S.regionIdx, g=G.story, late=g.from===i&&i>0, one=S.towers.length&&!mcWaiting()?joinShot():null;
  const L=[...(i?[]:B.open),...(late?[['road',{},`n: ${B.so[0]}`,{}],...(i>6?[['wallend',{},`n: ${B.so[1]}`,{}]]:[])]:[]),...arriveShots(B,i)].map(bookShot); if(one) L.unshift(one);   // a book joined on the way is told so far
  openFilm(L,()=>{ S.paused=!$('modal').classList.contains('hidden'); saveGame(); if(!S.paused) pendingPick(); },{ last:'Tap to defend', scene:true });
}
function openBookFire(after){ if(yearOn()) return yearFire(after); const one=joinShot(), L=bookNow().ch[S.regionIdx].fire.map(bookShot); if(one) L.unshift(one); openFilm(L,()=>endCamp(after),{ last:after?'Tap to march on':'Tap to go on' }); }

// ---- while the waves come ----
// A line in the wave strip's place, so the map stays clear. Nothing stops, it can't be tapped, and it says itself once: not again after a loss.
on('wave',({n})=>{ const B=bookNow(); if(!B || lossesHere() || S.heroic) return; for(const [w,who,text,t,c] of B.ch[S.regionIdx].battle||[]) if(w===n && condOk(c)) (S.says||=[]).push({ t:t||2, who, text }); });
let saying=null;   // { S, t = seconds left }
function bookSay(who,text){
  const y=yearCtx()?yearPerson(who):null, el=$('talk'), sp=y?y.hero?.sp:Object.keys(LEADS_OF_WALK).find(k=>LEADS_OF_WALK[k].id===who), o=y||(sp?leadOf(sp):BOOK_FOLK[who]), name=who==='boss'&&!y?bossName().split(',')[0]:o.name, say=bookTok(text);
  el.className=o.foe?'foe':''; el.innerHTML=`${sp?`<span class="pnFace">${portraitSVG(o.hero||{ sp, cls:[], look:{ ...o.look, name:o.name } })}</span>`:who==='boss'?`<span class="pnFace">${bossSVG(bossLook())}</span>`:''}<div><b>${esc(name)}</b><p>${esc(say)}</p></div>`;
  const nx=$('next'); el.style.top=nx.offsetTop+'px'; el.style.height=nx.offsetHeight+'px'; saying={ S, t:2+say.split(' ').length*.32 }; sfx('tick');
}
const hush = () => { saying=null; $('talk').className='hidden'; };
function bookStep(dt){
  if(yearOn()){ if(saying) hush(); return chatStep(dt); }   // the three books talk in the bottom bar (chat.js)
  if(saying && (saying.S!==S || panels || G.home || S.state!=='play')) hush();
  if(S.paused || panels || G.home || !S.says?.length&&!saying) return;
  if(S.state!=='play'){ S.says=null; return; }
  if(saying){ if((saying.t-=dt)<=0) hush(); return; }
  const q=S.says[0]; if((q.t-=dt)<=0){ S.says.shift(); bookSay(q.who,q.text); }
}

// ---- the journal: every chapter you have read, to read again ----
function openBookJournal(){
  const B=bookNow(), i=S.regionIdx, done=G.told===talkKey(), from=G.story.from; if(!B) return;
  const rows=B.ch.slice(0,i+1).map((c,k)=>k<from?'':`<button class="opt chap" data-k="${k}"><i>${k+1}</i><span><b>${esc(c.title)}</b><small>${yearOn()?'':'told by '}${esc(bookTok(c.by))}${k===i&&!done?' · not finished':''}</small></span></button>`).join('');
  openModal(`<h2>${ic(B.icon)}${esc(B.name)}</h2><div class="sub">${B.title}. Tap a chapter to read it again.</div><div class="chaps">${rows}</div>`,'parch',{close:()=>openWorldMap()});
  $('card').querySelectorAll('.chap').forEach(b=>b.onclick=()=>{ const k=+b.dataset.k, was=S.paused; closeModal(); openFilm([...(k?[]:B.open),...(yearOn()?B.ch[k].arrive:arriveShots(B,k)),...(k<i||done?[...(B.ch[k].mid||[]),...B.ch[k].fire]:[])].map(bookShot),()=>{ S.paused=was; openBookJournal(); },{ last:'Tap to close the book' }); });
}
