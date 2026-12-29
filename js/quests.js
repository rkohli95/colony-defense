// Warden's Watch: the notice board in the tavern. Somebody asks for one of your heroes by name, the party goes, and that hero comes home with something to wear.
// Loaded after history.js and before ui.js, so its functions may only be called while the game runs.
// ===================== THE NOTICE BOARD =====================
// A quest is a side mode (G.side.mode==='quest') with the campaign's own heroes and rules: questOn(). The party that goes is a copy, so nothing that happens
// there can hurt the run; the run waits in G.side.run, and questWon() writes what was earned straight into it.
//   QUESTS   hero id -> { from: chapters of Book One finished before it is pinned up, title, by (who asks), hand (whose handwriting font), note (up to 110 characters),
//              road [region, set of roads], land (the chapter whose place it is), pic (the picture on the notice), chat { wave: lines } as in year-books.js,
//              kings: the same once the kings' soldiers are the foe (side a, from map 8), film (shots of js/year-books.js), page + line (what the hero writes in the history book),
//              item: { name, k (its picture in KEEPSAKES) } }
// Small lore only: a quest shows how people lived. Whatever the story hangs on stays in the chapters, because a quest can be skipped (Ravi picked the idea; the
// texts are drafts until he says so). It may never know more than its `from`: no dragon before chapter 7 (tested).
// G.year.quests = { hero id: chapters finished when it was done }, saved. A hero who has done one wears the keepsake on every portrait: keepOf().
const QUEST = { waves:3, below:3, gold:260, insight:1 };   // below: it starts this many waves under where the party stands; gold is for traps; insight in steps on a Potential path (talkPay)
Object.assign(FIGS,{
  qKnit:{ ...FIGS.gob2, skin:'#8a9a4a', hair:'#b8b0a4', cloak:'#5a4a7a', job:'mug' }, qBaker:{ ...FIGS.hoshi, skin:'#7a9a4a', hair:'#2b2118', style:'braids', cloak:'#e8dcc0', job:'mug' }, qLamp:{ ...FIGS.gob1, skin:'#6a9a7a', hair:'#3a3430', cloak:'#2f5a78', job:'mug' },
});
Object.assign(YEAR_FOLK,{ qKnit:{ name:'A goblin' }, qBaker:{ name:'The baker' }, qLamp:{ name:'The lamp keeper' } });
const qShot = (at,t,p,who,text,x) => ['yr',{ at, t, p, who },text,x];
const QUESTS = {
  gerda:{ from:3, title:'Please Give This Back', by:'A girl from Rimehold', hand:'jack', land:'Rimehold', road:[1,2], pic:{ k:'qScarf', y:640 },
    note:'I was cold on the pass, and a goblin gave me her scarf. It isn\'t mine. Please give it back.',
    chat:{
      1:`gerda: Thirty children came home over this pass. One of them came home in a goblin's scarf.
puck: And she wants to return it?
gerda: She's from Rimehold. We return things.`,
      2:`jack: How do we find one goblin in all of that?
brokk: Hold up the scarf and see who looks.`,
      3:`gerda: That one! She's looking right at it.
jack: She's thrown something at us.
brokk: It's a ball of wool.` },
    kings:{
      1:`gerda: The goblin who made this scarf lives up here. The soldiers know it too.
puck: Then let us reach her first.`,
      2:`jack: An army, for one goblin with knitting needles.
brokk: They're frightened of her. I've seen the needles.`,
      3:`gerda: Hold the road! I can see her door.` },
    film:[qShot('snow','dusk',[['fire',200,1560,.6]],[['qKnit',400,1640,1.45,'f'],['gerda',780,1690,1.4]],`n: The goblin looked at her scarf, / and gave it back to Gerda.
qKnit: Let the little one keep it. I've made another.
gerda: Then who is this one for?
qKnit: You came all this way without a scarf.`,{ tail:.8 })],
    page:'peace', line:'One of the thirty children was cold on the pass, and a goblin took off her own scarf and tied it round her. I went to give it back. She wouldn\'t have it, and she\'d already knitted one for me.', item:{ name:'A red scarf', k:'scarf' } },
  jack:{ from:4, title:'Somebody Is Baking', by:'Jack\'s aunt, Cinderhall', hand:'gerda', land:'Cinderhall', road:[3,1], pic:{ at:'city', t:'night', p:[['huts',0,1330,1.25],['glow',540,1320,1.1,'#ffb050']], who:[['gob1',330,1660,1.25],['gob2',620,1680,1.2],['gob3',860,1650,1.1]], y:620 },
    note:'Every morning the bread is baked already. There are coins on my counter, and I can\'t read them.',
    chat:{
      1:`jack: That's my aunt's bakery. The lamp's on, and it's four in the morning.
brokk: They went straight past the money box.`,
      2:`brokk: They're carrying sacks. What did they steal?
puck: Look again. They are carrying the flour in, not out.`,
      3:`gerda: Then who's doing the baking?
jack: Not my aunt. She's asleep. I can hear her from here.` },
    kings:{
      1:`jack: The soldiers say there's a goblin in my aunt's bakery.
brokk: Is there?
jack: Somebody's in there. The lamp's on, and it's four in the morning.`,
      2:`puck: They mean to arrest a person for baking bread.
jack: Without asking what kind!`,
      3:`gerda: Then who's doing the baking?
jack: Not my aunt. She's asleep. I can hear her from here.` },
    film:[qShot('room','night',[['fire',170,1330,.9],['table',0,1560,1]],[['qBaker',400,1470,1.55,'f'],['jack',790,1500,1.45,'f']],`n: On the night the goblins woke, / the baker went straight to work. / She was a thousand years late.
qBaker: The oven's new. The flour's worse.
jack: Does my aunt know you're here?
qBaker: She leaves the door open. I leave the coins.`,{ tail:.8 })],
    page:'peace', line:'A goblin baker woke up on the night of the feast. She found the street where her oven used to be, and lit my aunt\'s. She paid for everything, too. My aunt can\'t spend the coins, so she gave me one.', item:{ name:'A goblin coin', k:'coin' } },
  puck:{ from:5, title:'The Light on the Rocks', by:'The harbour master, Galemoor', hand:'brokk', land:'Galemoor', road:[4,1], pic:{ at:'shore', t:'night', p:[['ray',760,1240,.9]], who:[['puck',300,1680,1.35]], y:620 },
    note:'There\'s a light on the rocks at night, and the boats steer by it. We have no lighthouse.',
    chat:{
      1:`puck: There has been no lighthouse here since before my grandmother.
jack: Then who's up there with a lamp?`,
      2:`gerda: They're not robbing the boats. They're waving them past the rocks.
brokk: Every time one falls over, another one picks up the lamp.`,
      3:`gerda: There's a book beside the lamp. Names, and what they paid for eels.
brokk: Half of those are goblin names.` },
    kings:{
      1:`puck: There has been no lighthouse here since before my grandmother.
jack: So why do soldiers want to put it out?`,
      2:`gerda: There's a boat out there, looking for the way in.
puck: Then the light stays on until it is home.`,
      3:`gerda: There's a book beside the lamp. Names, and what they paid for eels.
brokk: Half of those are goblin names.` },
    film:[qShot('shore','night',[['lantern',640,1440,1.3]],[['qLamp',420,1620,1.5,'f'],['puck',800,1690,1.4]],`n: The lighthouse of Galemoor fell down / long ago. / A goblin stood where it had been, / and held up a lamp.
qLamp: The eel seller asked me to mind the light until she came back from market.
puck: When was that?
qLamp: Friday.`,{ tail:1 })],
    page:'goblins', line:'The eel seller at Galemoor kept a book, and a goblin kept it dry for her. Half the names in it are goblin names. They came on Fridays, they paid, and they complained about the price. I have read it twice, looking for the raiders.', item:{ name:'The spare lamp', k:'lamp' } },
  brokk:{ from:6, title:'One Clean Hammer', by:'The museum, Ironmantle', hand:'puck', land:'Ironmantle', road:[8,0], pic:{ k:'qHammer', y:620 },
    note:'Somebody broke in at night. Nothing is missing. One hammer is cleaner than it was.',
    chat:{
      1:`brokk: The sign under it says "Unknown dwarf". I've walked past it a hundred times.
puck: And now somebody has polished it.`,
      2:`gerda: Why would goblins fight over a museum?
brokk: They're not trying to get in. They're keeping everybody else out.`,
      3:`jack: There's one inside. He's got a cloth.
brokk: That's Kane.` },
    kings:{
      1:`brokk: The sign under it says "Unknown dwarf". I've walked past it a hundred times.
puck: And now somebody has polished it, and the soldiers want to know who.`,
      2:`gerda: They'll arrest him for cleaning?
brokk: Not in my museum.`,
      3:`jack: There's a goblin inside. He's got a cloth.
brokk: That's Kane.` },
    film:[qShot('hall','night',[['candle',200,1560,1.2]],[['kane',400,1620,1.5,'f'],['brokk',790,1690,1.4]],`n: Kane the smith had made that hammer. / He had come at night / to put oil on it.
kane: I only wanted to see if you'd kept it dry.
brokk: The sign's wrong. I'll have it changed.
kane: Two letters in my name are easy to mix up. I'll write it down for you.`,{ tail:.8 })],
    page:'war', line:'There\'s a war hammer in the museum at home. The sign said "Unknown dwarf". Kane made it, the goblins\' smith, for the dwarf who stood next to him on the moor. I\'ve changed the sign. He came back to check the spelling.', item:{ name:'Kane\'s small hammer', k:'hammer' } },
};
for(const [id,q] of Object.entries(QUESTS)) q.id=id;

// ---- what they bring home ---- drawn round 0,0, about 30 wide. `wear` = [x from the middle, y under the collar, size] on a portrait; cord = it hangs from the neck
const KEEPSAKES = {
  scarf:{ wear:[0,0,1], svg:(c='#c23c2e')=>svgP('M-3,4 L-12,30 L1,33 L8,7Z',shade(c,-.12),2)+svgL('M-9,22 L3,25 M-7,16 L5,19','#f0c654',2)+svgL('M-12,30 l-1,5 M-7,31.4 l-.6,5 M-2,32.4 l0,5','#8a2418',1.8)+svgP('M-19,-5 Q0,6 19,-5 Q24,5 17,9 Q0,18 -17,9 Q-24,5 -19,-5Z',c,2.2)+svgL('M-12,0 L-10,11 M0,3 V14 M12,0 L10,11','#f0c654',2) },
  coin:{ wear:[0,15,.62], cord:1, svg:()=>svgE(0,0,14,14,'#d9a02a',2.6)+svgE(0,0,10.4,10.4,'#f3cf62',1.2)+[...Array(8)].map((_,i)=>`<path transform="rotate(${i*45})" d="M0,-5 V-8" stroke="#9a6414" stroke-width="2.2" stroke-linecap="round"/>`).join('')+svgE(0,0,3.6,3.6,'#9a6414',1) },
  lamp:{ wear:[0,17,.62], cord:1, svg:()=>svgL('M-6,-10 Q0,-19 6,-10','#8a5a1e',2.6)+svgP('M-8,-10 H8 L10,-6 H-10Z','#d9a02a',2)+svgP('M-8,-6 H8 L10,9 H-10Z','#ffe9a0',2)+svgP('M0,-4 C6,2 4,8 0,8 C-4,8 -6,2 0,-4Z','#ff8a2a',1.2)+svgL('M-4.5,-6 L-5.4,9 M4.5,-6 L5.4,9','#a8701a',1.6)+svgP('M-11,9 H11 V13 H-11Z','#d9a02a',2) },
  hammer:{ wear:[0,17,.62], cord:1, svg:()=>svgP('M-2.4,-6 H2.4 L3,17 H-3Z','#8a5a30',2)+svgP('M-15,-14 H11 L16,-10 V-7 L11,-3 H-15 L-12,-8.5Z','#b8c2cc',2.4)+svgE(1,-8.5,2.8,2.8,'#4f9a5a',1.4)+svgE(0,17,3.4,2.4,'#d9a02a',1.4) },
};
const keepArt = k => `<svg viewBox="${KEEPSAKES[k].cord?'-18 -20 36 42':'-25 -10 50 50'}" aria-hidden="true">${KEEPSAKES[k].svg()}</svg>`;
const keepOf = t => { const id=t.who||t.id; return id && G.year?.quests?.[id] ? QUESTS[id]?.item.k||null : null; };
function keepSVG(t,p){ const k=keepOf(t); if(!k) return ''; const K=KEEPSAKES[k], [x,y,s]=K.wear, Y=p.bodyTop+y+(p.sp==='dwarf'?12:0);   // below a dwarf's beard
  return (K.cord?svgL(`M${60-13},${p.bodyTop+3} L60,${Y-8*s} L${60+13},${p.bodyTop+3}`,'#3a2414',2.6)+svgL(`M${60-13},${p.bodyTop+3} L60,${Y-8*s} L${60+13},${p.bodyTop+3}`,'#c98a4a',1.2):'')+`<g transform="translate(${60+x} ${Y}) scale(${s})">${K.svg()}</g>`; }

// ---- two notices show a thing rather than people ----
(()=>{ const L=Saga.L, over=(o,f)=>()=>{ const s=Saga.S.yr(o); return { prep:s.prep, draw(c,T=0){ s.draw(c,T); f(c); } }; };
  O.qScarf=over({ at:'snow', t:'day', p:[['fence',0,1330,1]], who:[['kidB',330,1660,1.7,'f']] },c=>{ const red='#c0392b', hang=(x,w,to,k)=>{ L.ink(c,`M${x},1196 Q${x+w/2},1172 ${x+w},1196 L${x+w+10},${to} L${x-10},${to+8}Z`,k,{lw:9,tn:40}); for(const y of [to-34,to-78]) L.line(c,`M${x-6},${y+5} L${x+w+6},${y}`,'#f0c654',15); for(let q=0;q<6;q++) L.line(c,`M${x-4+q*(w+8)/5},${to+8} l-2,34`,'#8a2418',9); };
    L.glow(c,760,1330,330,'#fff4d8',.5); hang(790,120,1400,shade(red,-.18)); hang(690,130,1520,red); });
  O.qHammer=over({ at:'hall', t:'night', p:[['candle',180,1560,1.3],['candle',900,1560,1.3]] },c=>{ L.ink(c,'M320,1800 L352,1500 L728,1500 L760,1800Z','#6a5a70',{lw:11,tn:60}); L.ink(c,'M400,1590 L680,1590 L680,1680 L400,1680Z','#e8cf98',{lw:8,tn:20}); L.line(c,'M440,1622 H640 M480,1652 H600','#5a3a24',9); L.glow(c,540,1330,420,'#ffd890',.6); c.save(); c.translate(540,1390); c.scale(1.8,1.8); c.rotate(-.5); L.rod(c,'M0,90 L0,-110','#8a5a30',24); L.ink(c,'M-92,-170 L80,-176 L96,-150 L96,-96 L80,-72 L-92,-78 L-70,-124Z','#b4c0cc',{lw:9,tn:30}); L.disc(c,40,-124,17,'#4f9a5a',6); L.line(c,'M-60,-158 L66,-162','#ffffff',8,.8); c.restore(); });
})();

// ---- which notices hang there ----
const questsOpen = () => !G.side && G.tale==='year' && !!G.year;
const questDone = id => !!G.year?.quests?.[id];
const questList = () => !questsOpen() ? [] : Object.values(QUESTS).filter(q=>questDone(q.id)||G.phase===1&&historyAt()>=q.from&&!(G.year.fallen&&!heroWho(q.id)));
const questFresh = () => questList().filter(q=>!questDone(q.id));
const cleanQuests = v => Object.fromEntries(Object.keys(QUESTS).filter(k=>v&&typeof v==='object'&&v[k]>0).map(k=>[k,num(v[k],1,REGIONS.length,1)|0]));
const questLines = id => Object.values(QUESTS).filter(q=>q.page===id&&questDone(q.id)).map(q=>[G.year.quests[q.id]+.5,q.id,q.line]);   // for the history book, after what was known when it was done

// ---- the battle ----
const questOf = () => questOn() ? QUESTS[G.side.id] : null;
function questMap(){ const q=questOf(), [i,m]=q.road, r=regionMap(i,m); return { ...r, ...PLAIN, place:'', art:REGIONS[i].name, name:q.title, desc:`${yearName(q.id)} was asked for by name.`, stronghold:false, hpMult:G.side.hpMult }; }
function startQuest(id){
  if(!questsOpen() || !heroWho(id) || questDone(id)) return; closeModal();
  const run=S.waveActive&&S.checkpoint?S.checkpoint:JSON.stringify(serialize()), at=Math.max(0,globalWave(S.waveActive?S.clearedThrough||0:S.wave)-QUEST.below), towers=S.towers.map(saveTower);
  enterSide('quest',{ id, run, at, towers, tries:0, won:false, known:Math.max(QUESTS[id].from,historyAt()), hpMult:S.region.hpMult, foe:yearFoe() }); questBattle();
}
function questBattle(){
  const X=G.side, q=QUESTS[X.id]; S.waveActive=false; loadRegion(q.road[0],{ gold:QUEST.gold, towers:heroesFrom(X.towers) }); S.banner=3; G.fortRow=false; S.arrive=false; resize();
  msg(`{scroll} ${q.title}. Your heroes fight as they are, and the gold here is for traps.`);
}
SIDE.quest={ start:()=>{}, retry:()=>{ G.side.tries++; questBattle(); }, clear:()=>questWon() };
// The reward goes into the waiting run at once, also into the copies a Retry goes back to, so closing the game here loses nothing.
function questWon(){
  const X=G.side, q=QUESTS[X.id], d=JSON.parse(X.run); X.won=true; X.pay=talkPay(X.towers.find(t=>t.who===q.id),QUEST.insight);
  const at=G.year.quests||={}; at[q.id]=X.done=X.known; d.G.year.quests={ ...d.G.year.quests, [q.id]:X.done };
  for(const L of [d.S.towers,d.S.start?.towers,d.S.afterClear?.towers]) for(const t of L||[]) if(t.who===q.id) t.ins=(t.ins|0)+X.pay;
  X.run=JSON.stringify(d); try{ localStorage.setItem(SAVE_KEY,X.run); }catch(e){ /* no storage: the run is still in X.run */ }
  setTimeout(()=>{ if(G.side===X && S.state==='done' && !panels) questFilm(q,()=>questCard(q,X.pay)); },1100);
}
function questFilm(q,after){ if(!settings.scenes) return after(); yearCast(); yearFilm(q.film,after,'Tap to go on'); }
function leaveQuest(){ const X=G.side; closeModal(); G.side=null; G.started=false; hydrate(JSON.parse(X.run)); saveGame(); showHome(); if(X.won) placeQuests(); }

// ---- the notices ----
const questPic = q => ({ id:'q-'+q.id, now:q.pic });
const questCanvas = q => `<canvas data-k="${histKey(questPic(q),'now')}"></canvas>`;
const questFace = id => `<span class="qbFace" style="--c:${CLASSES[YEAR_ALL[id].cls].color}">${portraitSVG(heroWho(id)||{ sp:YEAR_ALL[id].sp, cls:[], look:yearLook(id), who:id, level:1, rank:0 })}</span>`;
const questShut = () => { closeModal(); $('frame').className=''; histJobs=[]; histArt.clear(); };
function openBoard(){
  yearCast(); const L=questList().sort((a,b)=>questDone(a.id)-questDone(b.id)||b.from-a.from), next=G.phase===1&&Object.values(QUESTS).find(q=>historyAt()<q.from);
  openModal(`<h2>${ic('scroll')}Notices</h2><div class="qbCork">${L.map((q,i)=>{ const done=questDone(q.id); return `<button class="qbNote${i%3?'':' tilt'}${!i&&(L.length===1||(L.length+!!next)%2)?' big':''}${done?' done':''}" data-id="${q.id}" aria-label="${esc(yearTok(`${q.title}. For ${yearName(q.id)}${done?', done':''}`))}"><i class="qbPin"></i><span class="qbPic">${questCanvas(q)}${questFace(q.id)}${done?`<em>${keepArt(q.item.k)}</em>`:''}</span><b>${esc(q.title)}</b><small>${done?'Done':esc(yearTok(q.by))}</small></button>`; }).join('')}
    ${next||!L.length?`<div class="qbNote none"><i class="qbPin"></i><b>${L.length?'Room for one more':'Nothing with your names on it yet'}</b>${next?`<small>Look again after map ${next.from}</small>`:''}</div>`:''}</div>`,'qb',{ close:()=>{ questShut(); $('hBoard').focus({ preventScroll:true }); } });
  $('card').querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>openNotice(b.dataset.id)); for(const q of L) histPaint(questPic(q),'now'); histShow(); sfx('place');
}
const questTiles = (q,pay,done) => `<div class="qbPay"><span><i>${done?keepArt(q.item.k):'<b>?</b>'}</i><small>${done?esc(q.item.name):'Something to wear'}</small></span><span><i>${ic('orb')}<b>+${pay}</b></i><small>Insight for ${esc(yearName(q.id))}</small></span><span><i>${ic('book')}<b>+1</b></i><small>in the history book</small></span></div>`;
function openNotice(id){
  const q=QUESTS[id], done=questDone(id), t=heroWho(id);
  openModal(`<div class="qbOne"><i class="qbPin"></i><span class="qbPic">${questCanvas(q)}${questFace(id)}</span><h3>${esc(q.title)}</h3>
    ${done?`<p class="hand" style="font-family:${HAND_FONT[id]}">${esc(questSay(q))}</p><div class="qbKeep">${keepArt(q.item.k)}<span><b>${esc(q.item.name)}</b><small>${esc(yearName(id))} wears it</small></span></div>`
      :`<p class="hand" style="font-family:${HAND_FONT[q.hand]}">${esc(yearTok(q.note))}</p><small class="by">${esc(yearTok(q.by))}</small>${questTiles(q,t?talkPay(t,QUEST.insight):0)}`}</div>
    <div class="row">${done?(settings.scenes?`<button id="qbAgain">${ic('play')}See it again</button>`:''):`<button id="qbGo" class="pri"${t?'':' disabled'}>${ic('swords')}${t?`Set out <small>${QUEST.waves} waves</small>`:`${esc(yearName(id))} is not posted yet`}</button>`}</div>`,'qb one',{ close:openBoard });
  histPaint(questPic(q),'now'); histShow(); if($('qbGo')) $('qbGo').onclick=()=>{ questShut(); startQuest(id); };
  if($('qbAgain')) $('qbAgain').onclick=()=>{ questShut(); questFilm(q,()=>{ S.paused=false; openNotice(id); }); };
}
const HAND_FONT = { brokk:'HandBrokk', puck:'HandPuck', gerda:'HandGerda', jack:'HandJack' };
const questSay = q => { const t=yearTok(q.line); return YEAR_ALL[q.id].sp==='elf'?elvish(t):t; };
function questCard(q,pay){   // home again: what was found, and who wears it
  openModal(`<div class="qbOne home"><span class="qbHero">${portraitSVG(heroWho(q.id))}</span><h3>${esc(q.item.name)}</h3><small class="by">${esc(yearName(q.id))} wears it from now on</small>${questTiles(q,pay,true)}</div><div class="row"><button id="qbHome" class="pri">${ic('mug')}Back to the tavern</button></div>`,'qb one',{ close:leaveQuest });
  $('qbHome').onclick=leaveQuest; sfx('star');
}

// ---- on the wall of the tavern ---- the board is painted by paintBoard(); the slips on it are the notices that hang there
const BOARD = { x:352, y:263, w:104, h:138, at:[[331,246,-.08],[374,250,.07],[332,298,.06],[373,300,-.05]] };
function placeQuests(){ const b=$('hBoard'), V=home.view, n=questFresh().length, B=BOARD, on=questsOpen()&&G.started&&G.phase<=3; b.classList.toggle('hidden',!on); home.quests=on?questList().map(q=>[q.id,questDone(q.id)]):null;
  b.setAttribute('aria-label',n?`Notice board: ${n} new`:'Notice board'); Object.assign(b.style,{ left:`${(B.x-B.w/2)*V.s+V.ox}px`, top:`${(B.y-B.h/2)*V.s+V.oy}px`, width:`${B.w*V.s}px`, height:`${B.h*V.s}px` }); }
function drawQuests(t){   // small slips with the colour of the hero who is asked for; a done one shows a tick
  if(!home.quests) return; let fresh=false; const calm=reducedMotion();
  home.quests.forEach(([id,done],i)=>{ const [x,y,r]=BOARD.at[i], c=CLASSES[YEAR_ALL[id].cls].color; fresh||=!done; ctx.save(); ctx.translate(x,y); ctx.rotate(r+(done||calm?0:Math.sin(t*1.7+i)*.025)); ctx.fillStyle='rgba(0,0,0,.25)'; ctx.fillRect(-15,-19,34,44); ctx.beginPath(); ctx.rect(-17,-22,34,44); inked(done?'#d9c596':TAVERN_ART.parchment,1.5);
    circle(0,-5,9); inked(c,1.5); drawIc(done?'check':CLASSES[YEAR_ALL[id].cls].icon||'star',0,-5,13); ctx.strokeStyle='rgba(60,36,20,.6)'; ctx.lineWidth=1.2; for(let k=0;k<2;k++){ ctx.beginPath(); ctx.moveTo(-11,10+k*5); ctx.lineTo(11-k*7,10+k*5); ctx.stroke(); } circle(0,-21,2.8); inked('#c0392b',1.1); ctx.restore(); });
  if(fresh){ circle(BOARD.x+48,BOARD.y-54+(calm?0:Math.sin(t*2.6)*1.4),7); inked('#ff7b54',2); }
}
$('hBoard').onclick=()=>openBoard();
