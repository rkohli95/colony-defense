// Warden's Watch: the story told by the people on the map while a battle goes on ("The Thousandth Year" only; the older book keeps its strip, bookSay()).
// Loaded after year.js. The words are the `chat` of a chapter in year-books.js: { wave: `who: text` } in the grammar of a shot, `@key` = a question in `picks`
// with `chat:1`, whose answers count at once and on this map only. A chapter without `chat` says its `battle` lines here, and so does everything pushed to S.says.
// ===================== BATTLE CHAT =====================
// Dialogue only (Ravi's rule): no game messages in it, those stay in #msg. It never covers the map or the hero's buttons:
//   'log'   the last lines, over the message row and the hero cards, once every card is spent and nobody is selected. A tap opens all of it
//   'line'  one line in the message row, while cards are still for sale or a hero is selected, so Train, Chord and Move stay in reach. A tap puts it away
const CHAT = { gap:.8, base:1.3, word:.3, rush:.65, hurry:4, keep:80, show:6 };   // seconds: before the first line, per line, per word; x rush when more than `hurry` lines wait
const CHAT_TINT = { hoshi:'#c8d0ff', tam:'#ffe27a', bodkin:'#c9d2dc', nestor:'#d8c0ff', regin:'#ffc07a', bryn:'#ffa06a', ibara:'#b8e08a', una:'#ffeaa0' };
const chat = { q:[], log:[], t:0, now:null, ask:null, wave:0, S:null, at:'', mode:'', faces:{}, key:'' };

const chatEl=document.createElement('div'); chatEl.id='chat'; chatEl.className='hidden'; chatEl.setAttribute('aria-live','polite'); $('panel').appendChild(chatEl);
const chatRows = n => { const q=questOf(), s=q?(G.faction==='kings'?q.kings:q.chat)[n]:yearBook()?.ch[S.regionIdx].chat?.[n]; if(!s) return []; return s.split('\n').map(l=>{ const c=l.match(/^\(([^)]*)\) /), r=c?l.slice(c[0].length):l; return r[0]==='@'?{ if:c?.[1], ask:r.slice(1) }:{ if:c?.[1], who:r.slice(0,r.indexOf(':')), text:r.slice(r.indexOf(':')+2) }; }); };
const chatPick = k => yearBook()?.picks[k];
on('wave',({n})=>{ if(!yearOn() || (questOn()?G.side.tries:lossesHere()) || S.heroic) return; const L=chatRows(n); if(L.length){ chat.wave=n; chat.q.push(...L); chat.t=Math.max(chat.t,CHAT.gap); } });

// ---- who speaks ----
function chatFace(who){   // the hero as dressed now, the boss as on the map, anyone else from the painted scenes (painted once, small)
  const p=yearPerson(who); if(p.hero) return portraitSVG(p.hero); if(who==='boss' || !FIGS[who]) return who==='boss'?bossSVG(bossLook()):'';
  if(chat.faces[who]===undefined){ const prep=[], F=FIGS[who], s=1, e=Saga.sit(prep,who,0,0,s,0,{ amb:'#fff', ambA:0, rims:[] }), c=document.createElement('canvas'), x=c.getContext('2d'); prep[1](); c.width=c.height=128;
    const h=250*(F.sz?.[1]||1), z=128/(F.goblin?230:190); x.fillStyle='#6a86a0'; x.fillRect(0,0,128,128); x.setTransform(z,0,0,z,64,58+(h-52)*z); Saga.L.stamp(x,e.L[1],0,0); chat.faces[who]=c.toDataURL(); }
  return `<img src="${chat.faces[who]}" alt="">`;
}
const chatTint = who => { const id=YEAR_PART[who]?.(G.year||{}), h=YEAR_ALL[who]||YEAR_ALL[typeof id==='string'?id:id?.id]; return CHAT_TINT[who] || CLASSES[[].concat(h?.cls||[])[0]]?.color || (yearPerson(who).foe?'#ff8a5a':'#ffd27a'); };
const chatRow = l => l.you ? `<div class="chL you"><p>${esc(l.you)}</p></div>` : `<div class="chL${l===chat.now?' now':''}" style="--c:${chatTint(l.who)}"><i>${chatFace(l.who)}</i><p><b>${esc(yearPerson(l.who).name)}</b> ${esc(yearTok(l.text))}</p></div>`;
const chatAsk = () => { const K=chatPick(chat.ask); return `<div class="chAsk" role="group" aria-label="${esc(yearTok(K.ask))}">${Object.entries(K.o).map(([k,o])=>`<button data-k="${k}"><b>${esc(o.label)}</b><small>${rich(fxShort(o.fx))}</small></button>`).join('')}</div>`; };

// ---- where it sits ----
const cardsSpent = () => Object.keys(yearFour()).every(cardShut);
function chatMode(){
  if(!yearOn() || panels || G.home || merge || S.placing || S.fortPlacing || S.moveMode || S.drag || S.aim || S.state==='lost') return '';
  if(S.state!=='play' && !chat.q.length && chat.t<=0 && !chat.ask) return '';   // the fight is over and everything is said: the bar is its own again
  if(!S.selected && !fortRow() && cardsSpent()) return chat.log.length||chat.ask?'log':'';
  return (chat.ask || chat.now && chat.t>0) && performance.now()>=msgUntil ? 'line' : '';   // a message about what the player just did goes first
}
function chatDraw(){
  const m=chat.mode; chatEl.className=m?`${m}${m==='line'&&S.selected?' sel':''}${chat.ask?' asks':''}`:'hidden'; if(!m) return;
  chatEl.innerHTML = m==='log' ? `<div class="chLog">${chat.log.slice(-CHAT.show).map(chatRow).join('')}</div>${chat.ask?chatAsk():''}` : chat.ask ? chatAsk() : chatRow(chat.now);
  chatPlace(); chatEl.querySelectorAll('.chAsk button').forEach(b=>b.onclick=e=>{ e.stopPropagation(); chatAnswer(b.dataset.k); });
}
function chatPlace(){ const r=$('msgRow'), b=$('bForts').offsetParent?$('bForts').parentElement:$('bWave').parentElement; chatEl.style.top=r.offsetTop+'px'; chatEl.style.height=(chat.mode==='log'?b.offsetTop-1-r.offsetTop:r.offsetHeight)+'px'; const L=chatEl.querySelector('.chLog'); if(L) L.scrollTop=9999; }
function chatSay(l){ chat.now=l; chat.wave=S.wave; chat.log.push(l); if(chat.log.length>CHAT.keep) chat.log.shift(); chat.t=(CHAT.base+(l.text||l.you).split(' ').length*CHAT.word)*(chat.q.length>CHAT.hurry?CHAT.rush:1); }
function chatAnswer(k){
  const key=chat.ask, K=chatPick(key), o=K?.o[k]; if(!o) return; chat.ask=null; G.story.p[key]=k;
  G.story.fx.push({ at:taleAt(), n:1, ...o.fx }); S.lives+=o.fx.lives|0; S.tale=taleMods();   // from now to the end of this map, also after a loss
  chatSay({ you:o.label }); chat.now=null; chat.t=.5; chat.q.unshift(...o.say.split('\n').map(l=>({ who:l.slice(0,l.indexOf(':')), text:l.slice(l.indexOf(':')+2) }))); sfx('tick'); chatDraw(); updateUI();
}
const chatAt = () => questOn() ? 'q:'+G.side.id : `${G.phase}:${S.regionIdx}`;
function chatNew(){   // another map, or the same one after a loss or a reload: what was said on it stays in the log
  const at=chatAt(), same=chat.at===at&&chat.S; chat.S=S; chat.wave=0; chat.q=[]; chat.ask=null; chat.now=null; chat.t=0; if(same) return; chat.at=at; chat.log=[];
  for(let n=1;n<=S.wave;n++) for(const l of chatRows(n)){ if(!condOk(l.if)) continue; if(!l.ask) chat.log.push(l); else { const o=chatPick(l.ask).o[G.story.p[l.ask]]; if(o) chat.log.push({ you:o.label }); } }
}
function chatStep(dt){   // every frame, with real seconds: a faster game does not talk faster
  if(chat.S!==S || chat.at!==chatAt()) chatNew(); if(S.says?.length){ chat.q.push(...S.says); chat.t=Math.max(chat.t,S.says[0].t||0); S.says=null; }
  const live=!newsShown() && !S.paused && !panels && !G.home && !merge; if(S.state==='lost'){ chat.q=[]; chat.ask=null; }
  let fresh=false; const open=chatMode(), wait=!['play','cleared','world'].includes(S.state) || S.placing || S.fortPlacing || S.moveMode || S.drag || S.aim || (S.selected||!cardsSpent()) && performance.now()<msgUntil;
  if(live && !wait && !chat.ask){ chat.t-=dt; if(chat.t<=0 && chat.now && !chat.q.length && open==='line') chat.now=null;
    if(chat.t<=0 && chat.q.length){ const l=chat.q.shift(); if(condOk(l.if)){ if(!l.ask) chatSay(l), sfx('tick'), fresh=true; else if(!G.story.p[l.ask] && S.state==='play'){ chat.ask=l.ask; chat.now=null; sfx('tick'); fresh=true; } } } }
  chat.mode=chatMode(); const key=[chat.mode,!!S.selected,chat.ask,chatEl.parentElement.clientWidth,settings.bigText].join(); if(fresh || key!==chat.key){ chat.key=key; chatDraw(); if(fresh) chatEl.firstElementChild?.classList.add('in'); }
}
chatEl.onclick=()=>{
  if(chat.ask) return; if(chat.mode==='line' && S.selected){ chat.t=Math.min(chat.t,.01); chat.now=null; return; }
  openModal(`<h2>${ic('scroll')}${esc(S.region.name)}</h2><div class="chAll">${chat.log.map(chatRow).join('')}</div>`,'',{close:true}); const L=$('card').querySelector('.chAll'); L.scrollTop=L.scrollHeight;
};
