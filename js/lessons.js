// Warden's Watch: practice lessons. Short, playable, and set apart from the campaign (a side mode, see SIDE in sim.js).
// The words, steps and advice are the LESSONS table in data.js; this file runs them.
// G.side = {mode:'lesson', k, step, back, a, b}: k = which lesson, back = 'map' when it began from the campaign map,
// a / b = the practice heroes. A lesson plays by the campaign's own rules and prices (flatRules() is false).

// ===================== LESSONS =====================
const lessonOn = () => G.side?.mode==='lesson';
const lessonStep = () => lessonOn() ? LESSONS[G.side.k].steps[G.side.step]||null : null;
const cardHas = q => !$('modal').classList.contains('hidden') && !!$('card').querySelector(q);

// A practice hero wears the face of one of yours: the main character leads, a companion stands beside them.
function lessonHero(x,y,o,face){
  const sp=face?.sp||o.sp, t={x,y,sp,target:'first',cls:[...o.cls],abil:[],level:o.level,baseCost:SPECIES[sp].cost,spent:SPECIES[sp].cost,cd:0,shot:0,
    look:face?{...face.look}:newLook(sp), uid:newUid(), renown:0, rank:0, pot:{}, ins:0};
  while(t.abil.length<abilityUnlocks(t.level)) t.abil.push(abilityPool(t)[0]);
  S.towers.push(t); return t;
}
function startLesson(k, back){
  const L=LESSONS[k], mc=G.side?null:G.mc, own=G.side?null:S.towers, faces=G.side?.faces||
    [mc||own[0], own.find(t=>t.uid!==(mc||own[0])?.uid)].map(f=>f&&{sp:f.sp, look:{...f.look}});
  if(faces[0] && faces[1] && faces[0].look.name===faces[1].look.name) faces[1]=null;   // two of one name would be confusing
  closeModal();
  enterSide('lesson',{k, step:0, back:back||G.side?.back||'home', faces}); G.faction='goblins';
  sideSetup(0,{gold:L.gold, hpMul:L.hp, seed:1}); S.banner=0; G.sigils=0;
  [G.side.a,G.side.b]=L.heroes.map((h,i)=>lessonHero(...h.at,h,faces[i]));
  if(G.side.b && G.side.b.look.name===G.side.a.look.name) G.side.b.look.name=NAMES.find(n=>n!==G.side.a.look.name);
  S.nextQueue=L.wave.flatMap(([role,n])=>Array.from({length:n},()=>({role, j:0.5, traits:[]})));
  P.lessons[k]=Math.max(1,P.lessons[k]|0); saveProfile();
  msg('A practice road: nothing here touches your campaign.');
  document.body.classList.add('lesson'); lessonEnter(); lessonUi(); resize();
}
function lessonEnter(){   // a new step: what it needs is in place, so no order of taps can leave the player stuck
  const st=lessonStep(); if(!st) return; const X=G.side;
  if(st.pick) S.selected=X[st.pick]; if(st.ins) X.a.ins=Math.max(X.a.ins|0,st.ins); X.seen=null;
}
function lessonEvent(ev,d){
  const st=lessonStep(); if(!st || st.done!==ev || (st.when && !st.when(d||{},G.side))) return;
  if(st.sigils) G.sigils+=st.sigils;
  G.side.step++; sfx('coin');
  if(lessonStep()) lessonEnter();
  else { const S0=S; P.lessons[G.side.k]=2; saveProfile(); setTimeout(()=>{ if(lessonOn() && S===S0) openGuide(G.side.k,{learnt:true}); },1100); }   // let the last upgrade land first
}
for(const ev of new Set(Object.values(LESSONS).flatMap(L=>L.steps.map(s=>s.done)))) on(ev, d=>lessonEvent(ev,d));
SIDE.lesson = { start:()=>{}, retry:()=>startLesson(G.side.k), clear:()=>{} };
function leaveLesson(){   // back to where the player came from: the campaign map, or the tavern
  if(drillOn()) return drillDone();   // the drill is part of a story that goes on
  const back=G.side.back; closeMerge(); closeModal(); document.body.classList.remove('lesson'); document.querySelectorAll('.coachAt').forEach(e=>e.classList.remove('coachAt'));
  leaveSide(); if(back==='map' && G.started){ leaveHome(); S.banner=0; resumePending(); }
  resize();
}
// The coach: a card under the top bar that stays in view over the sheet and the merge card, and lights up the next thing to tap.
function lessonUi(){
  if(!lessonOn()) return; const X=G.side, L=LESSONS[X.k], st=lessonStep(), txt=st?st.text(X):'Well done!', key=X.step+txt;
  S.autoT=0; if(st?.gold) S.gold=Math.max(S.gold,st.gold);
  if(X.key!==key){ X.key=key; $('coachStep').innerHTML=`${ic(L.icon)}${L.name}<span>${L.steps.map((_,i)=>`<i class="${i<X.step?'on':i===X.step?'now':''}"></i>`).join('')}</span>`; setRich($('coachText'),txt); }
  $('bWave').disabled=!st?.wave || S.waveActive; $('bSell').disabled=true;
  $('modal').style.setProperty('--coach',($('coach').offsetTop+$('coach').offsetHeight)+'px');
  const at=(st?.el||[]).map(q=>[...document.querySelectorAll(q)].find(e=>e.offsetParent && !e.disabled && ($('modal').classList.contains('hidden') || $('modal').contains(e)))).find(Boolean);
  document.querySelectorAll('.coachAt').forEach(e=>e!==at&&e.classList.remove('coachAt'));
  if(at){ at.classList.add('coachAt'); const k=X.step+(at.id||at.className); if(X.seen!==k){ X.seen=k; if($('card').contains(at)) at.scrollIntoView({block:'nearest'}); } }
}
function drawLesson(){   // on the map: a ring that travels from one hero to the other, showing the drag
  const X=G.side; if(!lessonOn() || !lessonStep()?.drag || S.paused || S.drag || !S.towers.includes(X.b)) return;
  const {a,b}=X, p=reducedMotion()?0.5:clamp01(((S.time%2.2)-0.3)/1.3), q=p*p*(3-2*p), x=b.x+(a.x-b.x)*q, y=b.y-18+(a.y-b.y)*q;
  ctx.save(); ctx.strokeStyle='#ffd27a'; ctx.lineWidth=3; ctx.setLineDash([6,6]); ctx.beginPath(); ctx.moveTo(b.x,b.y-18); ctx.lineTo(a.x,a.y-18); ctx.stroke(); ctx.setLineDash([]);
  circle(a.x,a.y-18,30); ctx.stroke(); circle(x,y,13); ctx.fillStyle='rgba(255,210,122,.75)'; ctx.fill(); ctx.strokeStyle=MAP_INK; ctx.lineWidth=2; ctx.stroke(); ctx.restore();
}

// ---- the guide: how it works, what to aim for, and your own next step ----
function openGuide(k, o={}){
  const L=LESSONS[k], next=!G.side && !G.home && L.next(), other=Object.keys(LESSONS).find(q=>q!==k && lessonShown(q) && P.lessons[q]!==2);
  openModal(`<h2>${ic(L.icon)}${o.learnt?'Lesson learnt':L.name}</h2><div class="sub">${o.learnt?'Keep these in mind on the road.':L.sub}</div>
    <div class="facts">${L.facts().map(([i,b,s])=>`<div class="fact">${ic(i)}<span><b>${rich(b)}</b><small>${rich(s)}</small></span></div>`).join('')}</div>
    ${next?`<div class="fact guideNext">${ic('flag')}<span><b>Your next step</b><small>${rich(next)}</small></span></div>`:''}
    <div class="row">${o.learnt?`${other?`<button id="gOther">${ic(LESSONS[other].icon)}${LESSONS[other].name}</button>`:''}<button id="gDone" class="pri">${G.side.back==='map'?'Back to the road':'Back to the tavern'}</button>`
      :`<button id="gPlay" class="pri">${ic('play')}Practice, 1 minute</button>`}</div>`,'parch',{close:o.learnt?leaveLesson:o.back||true});
  if($('gDone')) $('gDone').onclick=leaveLesson;
  if($('gOther')) $('gOther').onclick=()=>startLesson(other);
  if($('gPlay')) $('gPlay').onclick=()=>S.waveActive&&!G.home ? (closeModal(), msg('Practice is open between waves')) : startLesson(k,G.home?'home':'map');
}
// In the campaign each lesson is offered once, after a wave, at the moment it starts to matter.
on('clear',()=>{
  if(G.side || G.home || !$('modal').classList.contains('hidden')) return;
  const k=Object.keys(LESSONS).find(k=>!P.lessons[k] && LESSONS[k].offer()); if(!k) return;
  const L=LESSONS[k], [a,b]=L.cast(); P.lessons[k]=1; saveProfile();
  openModal(`<h2>${ic(L.icon)}${L.name}</h2><div class="mcPair offer">${[a,b].filter(Boolean).map(t=>`<div class="mcH sel"><span class="pv">${portraitSVG(t)}</span><b>${esc(t.look.name)}</b><small>${towerName(t)} Lv${t.level}</small></div>`).join('<span>+</span>')}</div>
    ${L.road?L.road(a):`<div class="sub">${rich(L.pitch(a,b))}</div>`}
    <div class="row"><button id="lsLater">Not now</button><button id="lsGo" class="pri two">${ic('play')}Practice<span class="bsub">1 minute</span></button></div>`,'parch',{close:true});
  $('lsLater').onclick=closeModal; $('lsGo').onclick=()=>startLesson(k,'map');
});
$('coachX').innerHTML=ic('close'); $('coachX').onclick=()=>leaveLesson();
