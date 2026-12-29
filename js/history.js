// Warden's Watch: the history book on the barrel in the tavern. Its pages, how they are torn, and the book itself.
// Loaded after year.js and before ui.js, so its functions may only be called while the game runs.
// ===================== THE HISTORY BOOK =====================
// The book starts as the schoolbook of Dawnmere: what everybody believes. When the heroes have learned better, the page comes loose, the player tears it
// off, and what happened is written underneath, by the heroes, in their own hands (Ravi's idea). It never knows more than they do.
//   HISTORY  one row per page: { id, title, old, was, now, truth }
//     old    what the schoolbook says; without it the page is not in the book until its first line of `truth` is known
//     was    the picture of the old page, now = the one underneath: { k: a name in O (year-art.js), o } or a scene for Saga.S.yr (year-scenes.js); y = the height it is cut at, low = which part a small phone shows (% from the top, 85 if left out)
//     truth  [chapters of Book One finished, who writes it, text, condition], in the order they are learned; the first one loosens the page, later ones are added to it
// Say who is meant: "humans, elves and dwarves", not "three peoples" (Ravi's rule). Names as in year-books.js: yearTok() puts in the player's.
// G.year.torn = { page id: lines of truth the player has read }, saved.
const HISTORY = [
  { id:'war', title:'The Goblin War', old:'A thousand years ago the goblins attacked us. Humans, elves and dwarves stood together and beat them.',
    was:{ k:'war', o:{ lie:1 }, y:640, low:62 }, now:{ at:'moor', t:'dusk', p:[['banners',540,1290,.8,4],['graves',0,1340,1]], y:440 }, truth:[
      [6,'brokk','The goblins fought on our side. Their green banner is on the moor beside ours, with the same date on it, and their graves are beside ours too.'],
      [6,'jack','Kane is the goblins\' smith. His brother is buried there. My schoolbook says his brother was the enemy.'],
      [6,'gerda','If the goblins were with us, who were we all fighting? Nobody has told us yet.'],
      [7,'gerda','Now we know. Humans, elves, dwarves and goblins fought the dragons, and together they put the dragons to sleep.'] ] },
  { id:'feast', title:'The Victory Feast', old:'When the goblins were beaten, the humans, elves and dwarves held a great feast. We hold it again every year, on the same night.',
    was:{ at:'hall', t:'night', who:[['fimbul',230,1560,1.35,'f'],['auberon',540,1540,1.35,'f'],['regin',850,1560,1.35,'f']], p:[['table',0,1590,1,0,1]], y:560 }, now:{ k:'table', y:430 }, truth:[
      [7,'gerda','The goblins were at that feast. They had helped to put the dragons to sleep, and they came as friends. Then the human, elf and dwarf kings used the same spell on them.'],
      [7,'puck','The kings wanted nobody to know about the dragons. The goblins would not keep that secret. Every sunrise they said aloud that our power is borrowed. So the kings put them to sleep, and wrote that the goblins had been the enemy.'],
      [7,'brokk','King Regin says the kings were afraid, because there were forty thousand goblins. I think they were more afraid of what the goblins knew.'],
      [7,'jack','We\'ve been setting off fireworks about it for a thousand years.'] ] },
  { id:'goblins', title:'The Goblins', old:'The goblins were cruel. They burned every barn they came to, and they ate the cows whole. Nobody has seen one for a thousand years.',
    was:{ at:'plain', t:'red', p:[['horde',0,1230,1.5],['horde',0,1360,2.7]], y:560 }, now:{ at:'coast', t:'grey', who:[['kuma',540,1520,1.5,'f'],['gkid',290,1600,1.2,'f'],['gkid',820,1610,1.1,'f']], y:540 }, truth:[
      [5,'puck','On the beach at Galemoor the goblins would not move, and they would not attack us. They were hiding their children behind them. The children had not eaten since they woke.'],
      [5,'jack','I gave them our lunch. And they haven\'t burned one barn. I looked.'],
      [6,'gerda','Hoshi reads the stars for the goblins. She says that every sunrise their whole city stood on the roofs and said one sentence: "Everything is borrowed. Give it back."'],
      [7,'ibara','A dragon took my arm in that war. I was standing next to a dwarf at the time.','side=a'] ] },
  { id:'dragons', title:'Dragons', old:'There is no such thing as a dragon. Dragons are in the stories we tell small children at bedtime.',
    was:{ k:'war', o:{ tale:1 }, y:200, low:22 }, now:{ k:'room', y:560 }, truth:[
      [7,'brokk','Dragons are real. King Regin opened a door in the hill beside Ironmantle and showed me one. He is called Fafnir. He is as big as a street, and he\'s asleep.'],
      [7,'gerda','There are five. One sleeps beside each of the four kingdoms, and one beside Dawnmere. The rulers have always known.'],
      [9,'jack','The one beside Dawnmere is called Ladon. He turned over in his sleep, and it broke the city.'] ] },
  { id:'thrum', title:'The Thrum', old:'Every child in the kingdoms grows up with a thrum: Steel, Storm, Ice or Fire. It is the power in our hands, and it is in our blood.',
    was:{ k:'drill', o:{ pre:1 }, y:560 }, now:{ at:'cave', t:'night', who:[['puck',540,1700,1.3]], p:[['sleeper',540,1440,1.1,'#6a4aa8'],['glow',540,1240,1.5,'#c79aff']], y:600 }, truth:[
      [7,'puck','The thrum is not in our blood. It is the heartbeat of the dragon that sleeps beside the city where you grew up. Mine is Storm, because I grew up in Galemoor.'],
      [7,'brokk','So it was never ours. The goblins said so all along: it\'s borrowed.'] ] },
  { id:'light', title:'The Light', old:'There was once a fifth thrum, called Light. It could mend wounds. It died out long ago.',
    was:{ at:'hall', t:'night', p:[['candle',540,1560,3.2]], y:680 }, now:{ at:'cave', t:'night', who:[['brokk',170,1700,1.2],['puck',410,1660,1.2],['gerda',670,1660,1.2],['jack',910,1700,1.2]], p:[['ray',540,1420,2.2],['glow',540,1200,1.6,'#ffe08a']], y:600 }, truth:[
      [9,'gerda','The Light never died out. It was in the hill beside Dawnmere, behind a door with four locks. The rulers of the four kingdoms had one key each, and they told everybody it was gone.'],
      [9,'puck','No ruler trusted another with it. That is why there were four locks.'],
      [9,'jack','All those people who were ill. And somebody had the keys the whole time.'] ] },
  { id:'crowns', title:'Who Rules the Realm', old:'Each of the four kingdoms has a ruler. Dawnmere, the capital, has none: the people elect a council. The rulers and the council keep no secrets from each other.',
    was:{ at:'hall', t:'night', who:[['fimbul',150,1640,1.15,'f'],['bryn',400,1600,1.15,'f'],['auberon',680,1600,1.15,'f'],['regin',930,1640,1.15,'f']], y:620 }, now:{ at:'cave', t:'night', who:[['regin',330,1660,1.4,'f'],['nestor',790,1690,1.4,'f']], p:[['door',540,1400,1.1]], y:600 }, truth:[
      [7,'gerda','The four rulers do have a secret. They know that dragons are real and where they sleep, and that the goblins were betrayed. Nestor leads the council, and nobody had ever told him.'],
      [7,'brokk','King Regin has carried the key since he was twelve. He never told anybody.'] ] },
  { id:'dawnmere', title:'Dawnmere', old:'Humans, elves and dwarves built Dawnmere together, on an empty hill.',
    was:{ at:'plain', t:'day', p:[['town',540,1240,1.25]], y:480 }, now:{ at:'cave', t:'night', who:[['jack',540,1700,1.3,'l']], p:[['roofs',0,1340,1.1]], y:640 }, truth:[
      [8,'jack','The hill wasn\'t empty. There\'s a goblin city under our cellars, with streets and chimneys and flowerpots. Dawnmere was built on top of its roofs.'],
      [10,'old1','Dawnmere is gone. The old roofs broke, and the city sank. Nine thousand people got out.'] ] },
  { id:'hills', title:'The Fenced Hills', old:'Some hills near our cities have a fence around them. The ground there is bad. Keep out.',
    was:{ at:'high', t:'dusk', p:[['fence',0,1420,1.3]], y:640 }, now:{ at:'plain', t:'night', p:[['hills',0,1420,1,1]], y:640 }, truth:[
      [7,'jack','There\'s nothing wrong with the ground. A dragon sleeps inside each of those hills. The rulers put up the fences so that nobody would find the doors.'],
      [7,'gerda','King Fimbul told me to my face that it was bad ground.'] ] },
  { id:'outer', title:'The Outer Lands', old:'Nobody lives in the outer lands. There is nothing there to see.',
    was:{ at:'wood', t:'dusk', p:[['trunks',0,0,1]], y:560 }, now:{ at:'wood', t:'night', who:[['jack',360,1690,1.3,'l']], p:[['hollows',0,1240,1],['trunks',0,0,1]], y:620 }, truth:[
      [2,'jack','Somebody slept there. The wood is full of hollows, thousands of them, each one the shape of a person lying down. A tree had grown up around one. I counted four hundred rings, and then I stopped.'],
      [4,'gerda','It was the goblins. In Cinderhall we met one called Hoshi. She asked us what year it was. She had been asleep for a thousand years.'],
      [7,'puck','They did not lie down there by choice. The kings\' spell kept them asleep.'] ] },
  { id:'peace', title:'The Long Peace', old:'There has been no war since the goblins were beaten. This year we celebrate a thousand years of peace.',
    was:{ k:'feast', y:480 }, now:{ k:'wood', y:500 }, truth:[
      [1,'gerda','The peace ended on the night of the feast. Forty thousand goblins came to the east wall of Dawnmere. We told them to go home. They said that they were home.'],
      [3,'brokk','At Rimehold they stopped fighting, to let the children get past.'],
      [7,'gerda','We\'re on the goblins\' side now. The kings\' soldiers are after us.','side=a'],
      [7,'gerda','We\'re staying with the city. The people of Dawnmere never hurt anyone.','side=b'],
      [10,'old1','The war stopped at the bridge. Both armies sat down in the grass.'] ] },
  { id:'bridge', title:'[fallen]', now:{ k:'bridge', o:()=>({ who:G.year.fallen.id }), y:560 }, truth:[
      [10,'old1','[fallen] held up the bridge while nine thousand people left Dawnmere. It stood for as long as somebody held it, so whoever held it could not cross. [fallen] knew that.'],
      [10,'old2','We looked until morning. Then we sent a boat down the river with a candle in it, the way we do for everybody.'] ] },
];
const HAND = { brokk:'brokk', puck:'puck', gerda:'gerda', jack:'jack' };   // whose writing it is: assets/hand-*.woff2, colours in index.html

// ---- what the heroes know ----
const historyOpen = () => !G.side && (G.tale==='year' || !G.started);   // a run from before this story has another past
const historyAt = () => !yearOn() ? 0 : G.phase>1 ? REGIONS.length : S.regionIdx+(G.told===talkKey()?1:0);   // chapters of Book One read to the end
function historyPages(at=historyAt()){   // the pages that are in the book now, each with the lines of truth known so far
  const side=yearOn()?yearFacts().side:'b';
  return HISTORY.map(p=>({ ...p, known:p.truth.filter(([n,,,c])=>n<=at&&(!c||c==='side='+side)) })).filter(p=>p.old||p.known.length&&G.year?.fallen);
}
const historyRead = p => Math.min(p.known.length,(G.year?.torn||{})[p.id]|0);
const historyFresh = () => historyOpen() ? historyPages().filter(p=>p.known.length>historyRead(p)) : [];
function historySeen(p){ if(!yearOn() || historyRead(p)===p.known.length) return; (G.year.torn||={})[p.id]=p.known.length; saveGame(); }
const cleanTorn = v => Object.fromEntries(HISTORY.filter(p=>v&&typeof v==='object'&&v[p.id]>0).map(p=>[p.id,num(v[p.id],0,p.truth.length,0)|0]));

// ---- the pictures ---- painted by the painters of the story, a step per frame, cut to what a page shows and kept while the book is open
const HIST_CUT = 1290, histArt = new Map(); let histJobs=[], histTick=0;
const histKey = (p,when) => p.id+':'+when;
function histPaint(p,when){
  const key=histKey(p,when), q=p[when]; if(!q || histArt.has(key) || histJobs.some(j=>j.key===key)) return;
  let s=null; histJobs.push({ key, step(){
    if(!s){ const o=typeof q.o==='function'?q.o():q.o; s={ a:q.k?O[q.k](o):Saga.S.yr({ ...q, y:undefined }), i:0 }; return false; }
    if(s.i<s.a.prep.length){ s.a.prep[s.i++](); return false; }
    const c=document.createElement('canvas'), g=c.getContext('2d'); c.width=720; c.height=860; g.scale(2/3,2/3); g.translate(0,-(q.y||560)); s.a.draw(g,0); histArt.set(key,c); return true; } });
  if(!histTick) histTick=requestAnimationFrame(histWork);
}
function histWork(){
  histTick=0; const j=histJobs[0]; if(!j) return; let done=true; try{ done=j.step(); } catch(e){ console.error(e); }
  if(done){ histJobs.shift(); histShow(); } if(histJobs.length) histTick=requestAnimationFrame(histWork);
}
function histShow(){ document.querySelectorAll('#card.hist canvas[data-k]').forEach(c=>{ const a=histArt.get(c.dataset.k); if(!a || c.dataset.ok) return; c.width=a.width; c.height=a.height; c.getContext('2d').drawImage(a,0,0); c.dataset.ok=1; }); }

// ---- the book ----
const TEAR = [[100,150],[95,168],[91,160],[86,186],[81,178],[75,204],[70,196],[65,226],[59,218],[53,246],[46,240],[41,268],[34,262],[28,292],[20,286],[12,318],[6,312],[0,334]];   // x in %, y in px: from the right edge to the left
const tearPoly = (down,dx=0,dy=0) => `polygon(${[...(down?[[0,2000],[100,2000]]:[[0,-20],[100,-20]]).map(([x,y])=>`${x}% ${y}px`),...TEAR.map(([x,y])=>`calc(${x}% + ${dx}px) ${y+dy}px`)].join()})`;
let hist=null;   // { id: the page that is open, dir: which way it was turned }
function historyEntry([,who,text],fresh){
  const q=yearPerson(who), id=q.hero?.who||q.hero?.id||who, hand=HAND[id]||'gerda', say=yearTok(text);
  return `<div class="hsSay ${hand}${fresh?' fresh':''}"><span class="hsFace">${portraitSVG({ sp:q.sp, cls:[], look:q.look, level:1, rank:0 })}</span><p>${esc(q.sp==='elf'?elvish(say):say)}<small>${esc(q.name)}${fresh?'<i>New</i>':''}</small></p></div>`;
}
function openHistory(id){
  if(yearOn()) yearCast(); const L=historyPages(); hist={ id:id||historyFresh()[0]?.id||hist?.id||L[0].id };
  if(!L.some(p=>p.id===hist.id)) hist.id=L[0].id;
  openModal('<div class="hsPage"></div><nav class="hsNav"></nav>','hist',{ close:()=>{ closeModal(); $('frame').className=''; histJobs=[]; histArt.clear(); $('hBook').focus({ preventScroll:true }); } }); historyPage(); sfx('place');
}
function historyPage(turn=0){
  const L=historyPages(), i=L.findIndex(p=>p.id===hist.id), p=L[i], read=historyRead(p), loose=!!p.old&&p.known.length>0&&!read, torn=!!p.old&&read>0, box=$('card').querySelector('.hsPage');
  const oldPage=`<h2>${esc(p.title)}</h2><small class="hsNo">A Short History of the Realm, page ${i+1}</small><canvas data-k="${histKey(p,'was')}"${p.was?.low!=null?` style="object-position:50% ${p.was.low}%"`:''}></canvas><p>${esc(p.old||'')}</p>`;
  box.className='hsPage'+(loose?' loose':torn?' torn':p.old?'':' only')+(turn&&!reducedMotion()?turn>0?' next':' prev':''); box.scrollTop=0;
  box.innerHTML=(p.known.length?`<section class="hsNow"${loose?' inert':''}>${p.old?'':`<h2>${esc(yearTok(p.title))}</h2>`}<canvas data-k="${histKey(p,'now')}"></canvas>${p.known.map((e,n)=>historyEntry(e,!loose&&n>=read)).join('')}</section>`:'')
    +(p.old?(p.known.length?`<div class="hsShade"><div class="hsRag" style="clip-path:${tearPoly(0,2,5)}"></div><div class="hsOld top" style="clip-path:${tearPoly(0)}">${oldPage}</div></div><div class="hsFly" aria-hidden="true"><div class="hsRag" style="clip-path:${tearPoly(1,-1,-4)}"></div><div class="hsOld" style="clip-path:${tearPoly(1)}">${oldPage}</div></div>`:`<div class="hsOld">${oldPage}</div>`):'')
    +(loose?`<button class="hsTear">${ic('quill')}Tear it off</button>`:'');
  const fresh=historyFresh(), has=d=>fresh.some(q=>q.id!==p.id&&(L.findIndex(o=>o.id===q.id)-i)*d>0);
  $('card').querySelector('.hsNav').innerHTML=`<button class="hsL${has(-1)?' dot':''}" aria-label="Page before"${i?'':' disabled'}>‹</button>${torn?`<button class="hsBack" aria-pressed="false"><b>Old page</b><small>${i+1} of ${L.length}</small></button>`:`<span>${i+1} of ${L.length}</span>`}<button class="hsR${has(1)?' dot':''}" aria-label="Next page"${i<L.length-1?'':' disabled'}>›</button>`;
  $('card').querySelector('.hsL').onclick=()=>historyTurn(-1); $('card').querySelector('.hsR').onclick=()=>historyTurn(1);
  if(loose){ $('card').querySelector('.hsTear').onclick=()=>historyTear(); } else historySeen(p);
  if(torn) $('card').querySelector('.hsBack').onclick=e=>{ const on=box.classList.toggle('back'); box.scrollTop=0; e.currentTarget.firstChild.textContent=on?'What happened':'Old page'; e.currentTarget.setAttribute('aria-pressed',on); sfx('tick'); };
  histPaint(p,p.known.length?'now':'was'); histPaint(p,'was'); if(loose||torn) histPaint(p,'now'); histShow(); historyDrag(box,loose);
}
function historyTurn(d){ const L=historyPages(), q=L[L.findIndex(p=>p.id===hist.id)+d]; if(!q) return; histJobs=[]; hist.id=q.id; sfx('tick'); historyPage(d); }
function historyTear(from){   // the lower part comes off where the finger pulls it, and the first lines are read
  const box=$('card').querySelector('.hsPage'), fly=box.querySelector('.hsFly'), p=historyPages().find(p=>p.id===hist.id); if(!fly || box.classList.contains('off')) return;
  box.classList.add('off'); box.querySelector('.hsTear')?.remove(); sfx('tear'); historySeen(p);
  const end=()=>{ if($('card').contains(box) && hist.id===p.id) historyPage(); };
  if(reducedMotion()) return end(); const [x,y]=from||[0,0];
  fly.animate([{ transform:`translate(${x}px,${y}px) rotate(${x/22}deg)`, opacity:1 },{ transform:`translate(${x+90}px,${y+140}px) rotate(${x/22+7}deg)`, opacity:1, offset:.45 },{ transform:`translate(${x+230}px,${y+760}px) rotate(26deg)`, opacity:.9 }],{ duration:850, easing:'cubic-bezier(.4,0,.8,.6)', fill:'forwards' }).onfinish=end;
}
const HIST_PULL = { start:8, tear:64, turn:60 };   // px: a drag begins, the page comes off, a swipe turns the page
function historyDrag(box,loose){
  let a=null; const fly=box.querySelector('.hsFly');
  box.onpointerdown=e=>{ if(e.target.closest('button') || box.classList.contains('off')) return; a={ x:e.clientX, y:e.clientY, id:e.pointerId, on:false }; };
  box.onpointermove=e=>{ if(!a || e.pointerId!==a.id) return; const dx=e.clientX-a.x, dy=e.clientY-a.y; if(!a.on && Math.hypot(dx,dy)<HIST_PULL.start) return;
    if(!a.on){ a.on=true; try{ box.setPointerCapture(a.id); } catch(e){} } a.d=[dx,dy]; if(loose) fly.style.transform=`translate(${dx}px,${Math.max(-8,dy)}px) rotate(${dx/22}deg)`; };
  const up=e=>{ if(!a || e.pointerId!==a.id) return; const d=a.on&&a.d; a=null; if(!d) return; const [dx,dy]=d;
    if(loose){ if(e.type==='pointerup' && Math.hypot(dx,Math.max(0,dy))>=HIST_PULL.tear) historyTear([dx,Math.max(-8,dy)]); else fly.style.transform=''; }
    else if(e.type==='pointerup' && Math.abs(dx)>HIST_PULL.turn && Math.abs(dx)>Math.abs(dy)*1.5) historyTurn(dx<0?1:-1); };
  box.onpointerup=up; box.onpointercancel=up;
}
$('hBook').onclick=()=>openHistory();

// ---- on the barrel ----
const HIST_SPOT = { x:405, y:396, w:78, h:92 };   // world units of the tavern; the button #hBook lies over it
const histX = () => { const V=home.view; return Math.min(HIST_SPOT.x,(V.w-V.ox)/V.s-HIST_SPOT.w/2-3); };   // always wholly on screen
function placeHistory(){ const b=$('hBook'), V=home.view, q=HIST_SPOT, n=historyFresh().length; b.classList.toggle('hidden',!historyOpen()); home.fresh=n;
  b.setAttribute('aria-label',n?`History book: ${n} ${n>1?'pages have':'page has'} changed`:'History book'); Object.assign(b.style,{ left:`${(histX()-q.w/2)*V.s+V.ox}px`, top:`${(q.y-46)*V.s+V.oy}px`, width:`${q.w*V.s}px`, height:`${q.h*V.s}px` }); }
function drawHistory(t){   // an open book with a quill, a small sign, and a dot when a page has changed
  if(!historyOpen()) return; const x=histX(), y=HIST_SPOT.y, calm=reducedMotion(), up=home.fresh&&!calm?Math.sin(t*2.6)*1.4:0;
  ctx.save(); ctx.globalCompositeOperation='lighter'; glow(x,y-14,74,'rgba(255,205,110,A)',home.fresh?.6:.35); ctx.restore();
  ctx.save(); ctx.translate(x,y+up); ctx.rotate(-.05); ctx.beginPath(); ctx.moveTo(-37,2); ctx.lineTo(-31,-27); ctx.lineTo(31,-27); ctx.lineTo(37,2); ctx.quadraticCurveTo(18,9,0,5); ctx.quadraticCurveTo(-18,9,-37,2); ctx.closePath(); inked('#8a2e1a',2.4);
  for(const s of [-1,1]){ ctx.beginPath(); ctx.moveTo(0,1); ctx.quadraticCurveTo(s*17,-6,s*33,-1); ctx.lineTo(s*28,-30); ctx.quadraticCurveTo(s*13,-35,0,-28); ctx.closePath(); inked('#f7e8c4',1.8);
    ctx.strokeStyle='rgba(70,40,20,.65)'; ctx.lineWidth=1.3; for(let i=s<0?2:0;i<4;i++){ ctx.beginPath(); ctx.moveTo(s*5,-22+i*5.4); ctx.quadraticCurveTo(s*14,-27+i*5.4,s*25,-24+i*5.6); ctx.stroke(); } }
  ctx.beginPath(); ctx.moveTo(-25,-26); ctx.quadraticCurveTo(-15,-30,-6,-25); ctx.lineTo(-6,-15); ctx.quadraticCurveTo(-15,-20,-26,-16); ctx.closePath(); inked('#c8452e',1.2);
  ctx.beginPath(); ctx.moveTo(8,2); ctx.lineTo(8,17); ctx.lineTo(12,13); ctx.lineTo(16,17); ctx.lineTo(15,0); ctx.closePath(); inked('#d9a02a',1.4);
  ctx.translate(23,-28); ctx.rotate(.5); ctx.beginPath(); ctx.moveTo(0,10); ctx.quadraticCurveTo(-7,-10,3,-26); ctx.quadraticCurveTo(10,-10,0,10); ctx.closePath(); inked('#e8eef6',1.4); ctx.restore();
  ctx.beginPath(); ctx.roundRect(x-33,y+20,66,18,3); inked(TAVERN_ART.beam,2); ctx.textAlign='center'; ctx.font='900 12px Georgia'; ctx.fillStyle='#ffd27a'; ctx.fillText('HISTORY',x,y+33); ctx.textAlign='left';
  if(home.fresh){ circle(x-33,y-32+up,7); inked('#ff7b54',2); }
}
