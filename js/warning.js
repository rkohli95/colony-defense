// Warden's Watch: the warning before a new kind of foe (Ravi's pick, "bottom card and map marks"; asked for by a player whom invisible flyers beat).
// Loaded after chat.js. The words and who answers which foe are FOE_NEWS in data.js.
// ===================== NEW FOE =====================
// Between waves, when the next wave brings a trait this run (or this book) has not met, a card lies over the hero cards in the bottom bar and the map marks
// the heroes who answer it. It never covers the map (Ravi's rule), and it steps aside while a hero is selected, dragged or posted. A tap puts it away.
//   G.warned   { key: 1 }, saved: what this run was warned about. Set when the wave with that foe starts, so a reload before it warns again
//   S.newsGone { key: 1 }, not saved: put away for now
// During a wave the first tap on Call early shows the card instead of calling, so nobody meets a new foe unwarned.
const newsKey = k => (yearOn() && G.phase<=3 ? G.phase+':' : '')+k;   // every book has new heroes, so each warns afresh
const newsOn = () => !G.side && !S.stand && S.state==='play' && !tutStep();
const newsDue = k => !G.side && !!FOE_NEWS[k] && !G.warned?.[newsKey(k)];
const newsIn = q => [...new Set((q||[]).flatMap(x=>x.traits||[]))].filter(newsDue).sort((a,b)=>TRAITS[b].from-TRAITS[a].from);   // the newest first
const cleanWarned = w => Object.fromEntries(Object.keys(w&&typeof w==='object'?w:{}).filter(k=>/^([1-3]:)?[a-z]+$/.test(k)&&FOE_NEWS[k.split(':').pop()]).map(k=>[k,1]));
function warnedBefore(){ const at=globalWave(S.wave); return Object.fromEntries(Object.keys(FOE_NEWS).filter(k=>P.seen[k]&&TRAITS[k].from<=at).map(k=>[newsKey(k),1])); }   // a save from before this card: what it has met already
const foeNews = () => newsOn() && (!S.waveActive||S.newsEarly) ? newsIn(S.nextQueue).find(k=>!S.newsGone?.[newsKey(k)]) || null : null;
const newsShown = () => !G.home && !panels && !merge && !S.selected && !S.placing && !S.fortPlacing && !S.moveMode && !S.drag && !S.aim ? foeNews() : null;
function newsClose(k=foeNews()){ if(k) (S.newsGone||={})[newsKey(k)]=1; }
const newsHoldsEarly = () => { if(!S.waveActive || S.newsEarly || !newsOn() || !newsIn(S.nextQueue).length) return false; S.newsEarly=true; S.selected=null; cancelMode(true); return true; };
on('wave',({n})=>{ if(G.side) return; for(const x of S.queue) if(x.n===n) for(const k of x.traits) if(FOE_NEWS[k]) (G.warned||={})[newsKey(k)]=1; S.newsEarly=false; });
const newsAnswer = (k,t) => !!FOE_NEWS[k].answer(towerStats(t),t);
const kegClose = t => S.towers.some(o=>o!==t&&dist(o.x,o.y,t.x,t.y)<=TRAITS.keg.r);
const seerNames = () => { const L=S.towers.filter(t=>towerStats(t).sees).map(t=>t.look.name), n=L.join(' and '); return !L.length ? '' : n.length<=16 ? n : L.length>1 ? `${L.length} heroes` : 'one hero'; };   // for the wave strip, which is one row on the smallest phone

const newsEl=document.createElement('div'); newsEl.id='foeNews'; newsEl.className='hidden'; newsEl.setAttribute('role','status'); $('panel').appendChild(newsEl);
newsEl.addEventListener('click',()=>{ newsClose(newsEl._k); newsStep(); if(S.gift && !newsShown()) msg(GIFT_SAYS); });
function newsStep(){   // every frame; rebuilt only when what it shows changes
  const k=newsShown(); if(!k){ if(newsEl._key){ newsEl._key=''; newsEl.classList.add('hidden'); } return; }
  const N=FOE_NEWS[k], T=S.towers.map(t=>({ t, ok:newsAnswer(k,t) })), key=[k,settings.bigText,$('panel').clientWidth,...T.map(o=>o.t.uid+o.ok+o.t.level+o.t.cls)].join(); 
  if(newsEl._key!==key){ if(newsEl._news!==S.wave+k){ newsEl._news=S.wave+k; sfx('boss'); }
    newsEl._key=key; newsEl._k=k; const role=S.nextQueue.find(x=>x.traits.includes(k)).role, none=N.none&&!T.some(o=>o.ok);
    newsEl.innerHTML=`<div class="nfP ${k}"><img src="${unitImg(role)}" alt=""><i>${ic(TRAITS[k].icon)}</i></div><div class="nfT"><div class="nfH"><b>${TRAITS[k].name}</b><small>New foe</small></div><p${none?' class="none"':''}>${rich(none?N.none:N.text)}</p>
      <div class="nfW">${T.map(({t,ok})=>`<i class="${ok?'yes':N.only?'no':''}" title="${esc(t.look.name)}">${portraitSVG(t)}${ok||N.only?`<u>${ic(N.icon||TRAITS[k].icon)}</u>`:''}</i>`).join('')}</div></div><span class="nfX">${ic('close')}</span>`;
    newsEl.classList.remove('hidden'); }
  const a=$('msgRow'), b=$('bWave').parentElement; newsEl.style.top=a.offsetTop+'px'; newsEl.style.height=b.offsetTop-2-a.offsetTop+'px';
}
// On the map, under everything that can be tapped: how far the heroes who answer it reach, the way flyers take, and who stands too close for kegs.
function drawNews(){
  const k=newsOn()&&!S.drag?foeNews():null; if(!k || panels) return; const N=FOE_NEWS[k], pulse=reducedMotion()?0:Math.sin(performance.now()/300); ctx.save();
  if(N.line){ const [x0,y0]=posAt(0), [x1,y1]=posAt(S.path.total); ctx.setLineDash([12,9]); ctx.lineDashOffset=reducedMotion()?0:-performance.now()/40%21; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x1,y1); ctx.strokeStyle='rgba(20,10,40,.75)'; ctx.lineWidth=7; ctx.stroke(); ctx.strokeStyle='#d8caff'; ctx.lineWidth=3.5; ctx.stroke(); ctx.setLineDash([]); }
  for(const t of S.towers){ const ok=newsAnswer(k,t), bad=N.bad?.(t); if(!ok && !bad) continue;
    if(N.reach && ok){ circle(t.x,t.y,towerStats(t).range); ctx.fillStyle='rgba(185,162,255,.17)'; ctx.fill(); ctx.setLineDash([10,7]); ctx.strokeStyle='#d8caff'; ctx.lineWidth=3; ctx.stroke(); ctx.setLineDash([]); }
    if(bad){ circle(t.x,t.y,TRAITS.keg.r/2); ctx.fillStyle='rgba(255,90,60,.2)'; ctx.fill(); ctx.strokeStyle='#ff7a5a'; ctx.lineWidth=2.5; ctx.stroke(); }
    circle(t.x,t.y-48,14+pulse); inked(bad?'#ff7a5a':'#ffd86a',2.5); drawIc(bad?TRAITS[k].icon:N.icon||TRAITS[k].icon,t.x,t.y-48,20); }
  ctx.restore();
}
