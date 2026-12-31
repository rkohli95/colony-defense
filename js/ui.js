// Warden's Watch: realm map, camp, portraits, modals, DOM UI, input and the main loop. Loaded last.
// ===================== WORLD MAP & CAMP =====================
// The world map shows the phase's regions on a winding road with your stars, opens the Camp, and is where you march on.
const WM_W = 480, WM_H = 590;   // the map's own space; each region's `pos` is a point in it
function marchOn(){
  if(talkDue()){ closeModal(); return openPanels(marchOn); }   // the story panels first (panels.js)
  closeModal();
  if(S.state==='cleared'){ if(S.region.stronghold && !bookNow()) G.needFaction=true;   // past a stronghold the player picks the next foe
    if(yearOn()) yearMarch(S.regionIdx+1); loadRegion(S.regionIdx+1,carryOver()); muster(); }
  else if(S.state==='world' && yearOn() && G.phase<3) return nextBook();
  else if(S.state==='world'){ G.phase++; G.needFaction=true; G.needMutator=true; G.mutator=null; loadRegion(0,carryOver()); muster(); }
  S.arrive=true; resumePending();
}
// The road between two stops: a gentle bend along a row; between rows it swings outside the stops, clear of their names.
function wmLeg([x1,y1],[x2,y2],i){
  if(Math.abs(y2-y1)<60) return `M${x1} ${y1}Q${(x1+x2)/2} ${(y1+y2)/2+(i%2?16:-16)} ${x2} ${y2}`;
  const out=x1>WM_W/2?1:-1, k=x=>x+out*88;
  return `M${x1} ${y1}C${k(x1)} ${y1-12} ${x2===x1?k(x2):x1+out*20} ${y2+(x2===x1?12:0)} ${x2} ${y2}`;
}
function wmSplit(name){ const w=name.split(' '); return [w[0], w.slice(1).join(' ')]; }   // names sit on two lines so they fit a phone
// A stop as it is this phase. The region under way may be on an older map (see hydrate()).
const wmRegion = i => i===S.regionIdx ? S.region : mapAt(i) || regionMap(i, mapFor(G.phase));
function wmInfo(i){
  const r=wmRegion(i), bits=[r.desc, r.hazard].filter(Boolean).join(' ');
  return `<b>${i+1}. ${r.name}${r.place?`: ${r.place}`:''}</b>${r.stronghold?` ${ic('flag')}Stronghold: +${SIGIL_GAIN.stronghold}${ic('sigil')}${bookNow()?"":", then a new foe"}.`:''}<br>${bits}`;
}
function openWorldMap(){
  const done=S.state==='cleared'||S.state==='world', cur=S.regionIdx, next=S.state==='world'?0:cur+1, focus=S.state==='cleared'?next:cur;
  const reached=done?cur+1:cur;   // legs of road already travelled or open
  const kw=yearBook()?KW.state():null;   // in the three books: the known world (world-map.js)
  let land='', doodles='', road='', stops='';
  if(!kw) REGIONS.forEach((r,i)=>{ const [x,y]=r.pos, w=wmRegion(i), A=regionArt(w), k=`${phaseKey()}:${i}`, st=P.stars[k]||0, here=i===cur, locked=i>cur && !(done && i===next), R=rng(i*131+5);
    land+=`<ellipse cx="${x}" cy="${y+12}" rx="84" ry="66" fill="${A.grass}" opacity=".75"/><ellipse cx="${x+(R()-.5)*50}" cy="${y+(R()-.5)*40}" rx="52" ry="38" fill="${A.light}" opacity=".5"/>`;
    for(const [dx,dy] of [[-52,-26],[50,-32],[-58,34],[60,28]]) doodles+=icAt(w.icon,x+dx+(R()-.5)*14,y+dy+(R()-.5)*12,17+R()*7);
    if(i<REGIONS.length-1){ const d=wmLeg(r.pos,REGIONS[i+1].pos,i), open=i<reached;
      road+=`<path d="${d}" stroke="#5c3f1f" stroke-width="12" opacity="${open?1:.45}"/><path d="${d}" stroke="${open?'#e8c77a':'#b99c68'}" stroke-width="7"/>${open?'':`<path d="${d}" stroke="#7a5a30" stroke-width="2.5" stroke-dasharray="3 9"/>`}`; }
    const big=r.stronghold, c=big?27:23, [n1,n2]=wmSplit(w.name), ly=y+c+17;
    stops+=`<g class="stop${here?' here':''}" data-i="${i}"><circle cx="${x}" cy="${y+24}" r="56" fill="transparent" stroke="none"/>
      ${here||(done&&i===next)?`<circle cx="${x}" cy="${y}" r="${c+8}" fill="none" stroke="${here?'#fff3d6':'#ffb52e'}" stroke-width="4" class="pulse"/>`:''}
      ${big?`<circle cx="${x}" cy="${y}" r="${c+3}" fill="#e7c25a" stroke="#2a1a0c" stroke-width="3"/>`:''}
      <circle cx="${x}" cy="${y}" r="${c-(big?2:0)}" fill="${locked?'#8d8474':shade(r.ground[1],0.12)}" stroke="#2a1a0c" stroke-width="3"/>
      <g opacity="${locked?.55:1}">${icAt(w.icon,x,y,big?31:27)}</g>${locked?icAt('lock',x+c-4,y+c-6,19):''}
      <text x="${x}" y="${ly}">${n1}</text><text x="${x}" y="${ly+16}">${n2}</text>
      ${Array.from({length:st},(_,j)=>icAt('star',x+(j-(st-1)/2)*16,ly+29,16)).join('')}${P.laurels[k]?icAt('medal',x+(st?st*8+11:0),ly+29,18):''}</g>`; });
  const pts=starsToSpend(), seal=P.seals[phaseKey()];
  const go=done?`<div class="row"><button id="wmGo" class="pri">${ic('play')}${S.state==='world'?`Begin ${phaseName(G.phase+1)}`:`March to ${wmRegion(next).name}`}</button></div>`:'';
  openModal(`<h2>${ic('map')}${yearBook()?yearBook().name:`Realm · Phase ${G.phase}`}</h2>
    <div class="sub">${seal?`${yearBook()?'Book':'Phase'} seal earned (+${PHASE_SEAL} stars to spend).`:`Clear all ${REGIONS.length} regions for a seal worth ${PHASE_SEAL} stars.`}</div>
    <div class="wmBox">${kw?KW.html(kw):`<svg viewBox="0 0 ${WM_W} ${WM_H}" class="wm"><filter id="wmSoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="13"/></filter>
      <g filter="url(#wmSoft)">${land}</g><g opacity=".3">${doodles}</g><g fill="none" stroke-linecap="round">${road}</g>${stops}</svg>`}</div>
    <div id="wmInfo">${wmInfo(focus)}</div>${go}
    <div class="row"><button id="wmCamp" class="${pts?'hot':''}">${ic('camp')}Camp${pts?`<span class="toSpend" aria-label="${pts} stars to spend">${pts}${ic('star')}</span>`:''}</button>${taleNow()?`<button id="wmTale">${ic(taleNow().icon)}Story</button>`:''}</div>`,'parch realm',{close:true});
  const box=$('card').querySelector('.wmBox');   // a short screen scrolls the map: open it on the stop that matters
  if(kw) KW.paint(box,kw);
  box.scrollTop=(kw?KW.focus(kw):REGIONS[focus].pos[1]/WM_H)*box.scrollHeight-box.clientHeight/2;
  $('card').querySelectorAll('.stop').forEach(g=>g.addEventListener('click',()=>{ $('wmInfo').innerHTML=wmInfo(+g.dataset.i); }));
}
let campFrom=openWorldMap;   // where the Camp's Back button goes: the realm map, or the road
function openCamp(from){
  if(from) campFrom=from; P.tips.stars=1; emit('camp');
  const left=researchLeft(), busy=S.waveActive;
  let h=`<h2>${ic('camp')}Camp upgrades</h2><div class="sub"><b>${left}</b>${ic('star')} to spend of ${researchPoints()} earned (a laurel counts as 1, a finished phase as ${PHASE_SEAL}). Upgrades last for good.
    No bonus goes past +${RESEARCH_CAP*100}%. Refunds are free${busy?', but only between waves':''}.</div><div class="camp">`;
  const branches=[...new Set(Object.values(RESEARCH).map(r=>r.branch))];
  for(const b of branches){ h+=`<div class="br"><b>${b}</b>`;
    for(const [k,r] of Object.entries(RESEARCH)) if(r.branch===b){
      const n=P.research[k]||0, max=r.cost.length, c=r.cost[n], val=Math.round(Math.min(RESEARCH_CAP,r.per*n)*100), nxt=Math.round(Math.min(RESEARCH_CAP,r.per*(n+1))*100);
      h+=`<div class="rs"><div>${ic(r.icon)} <b>${r.name}</b> <span class="pip">${'●'.repeat(n)}${'○'.repeat(max-n)}</span></div>
        <small>${r.blurb}: ${n?`${r.fmt==='pct-'?'-':'+'}${val}%`:'none yet'}${n<max?` → ${r.fmt==='pct-'?'-':'+'}${nxt}%`:''}</small>
        ${n<max?`<button data-r="${k}" ${c>left||busy?'disabled':''}>Buy · ${c}${ic('star')}</button>`:'<small><i>Mastered</i></small>'}</div>`; }
    h+=`</div>`; }
  openModal(h+`</div><div class="row"><button id="campReset" ${busy||!researchSpent()?'disabled':''}>Refund all</button><button id="campBack">${campFrom===openWorldMap?'Back to the map':'Back to the road'}</button></div>`,'parch',{close:()=>campFrom()});
}
// Shown by itself once, the first time a cleared region leaves stars that can buy something.
function openStarGuide(){
  P.tips.stars=1; saveProfile(); const n=starsToSpend();
  openModal(`<h2>${ic('star')}Your stars buy upgrades</h2><div class="sub">You have ${n} to spend.</div>
    <div class="facts">${[['star','Clear a region, earn up to 3','More lives left means more stars. A laurel counts as one, a finished phase as '+PHASE_SEAL+'.'],
      ['camp','Spend them at Camp','Cheaper training, stronger powers, more gold. Every upgrade lasts for good, even in a new campaign.'],
      ['hourglass','Change your mind for free','Take every star back between waves and spend them another way.']].map(([i,b,s])=>`<div class="fact">${ic(i)}<span><b>${b}</b><small>${s}</small></span></div>`).join('')}</div>
    <div class="row"><button id="sgLater">Later</button><button id="sgGo" class="pri">${ic('star')}Spend ${n} star${n===1?'':'s'}</button></div>`,'parch',{close:true});
  $('sgLater').onclick=closeModal; $('sgGo').onclick=()=>openCamp(closeModal);
}
function afterResearch(){ refreshBuildCosts(); saveProfile(); openCamp(); }
$('card').addEventListener('click',e=>{ const id=e.target.id, r=e.target.dataset?.r;
  if(id==='wmGo') marchOn();
  else if(id==='wmCamp') openCamp(openWorldMap);
  else if(id==='wmTale') openJournal();
  else if(id==='campBack') campFrom();
  else if(id==='campReset' && !S.waveActive){ P.research={}; msg('All your stars are back.'); afterResearch(); }
  else if(r && RESEARCH[r] && !S.waveActive){ const n=P.research[r]||0, c=RESEARCH[r].cost[n];
    if(c!=null && c<=researchLeft()){ P.research[r]=n+1; emit('research',{k:r, rank:n+1}); msg(`${RESEARCH[r].name} rank ${n+1}.`); afterResearch(); } } });
$('region').onclick=()=>{ if(!G.home && !S.aim && !G.side) openWorldMap(); };
function openHall(){
  if(G.started) syncRoster();
  const list=Object.values(P.roster).sort((a,b)=>b.renown-a.renown);
  let h=`<h2>${ic('medal')}Hall of Legends</h2><div class="sub">Every hero who fought for you, by renown. A lost run never erases them;
    a new hero of the same species can take up their name from the character sheet.</div><div class="codex">`;
  if(!list.length) h+=`<div class="sub" style="grid-column:1/-1">No legends yet. Heroes earn renown from kills, bosses and cleared regions.</div>`;
  for(const L of list) h+=`<div class="page"><div class="pv">${portraitSVG({sp:L.sp, cls:L.cls, look:L.look, renown:L.renown})}</div>
    <b>${L.name}</b><small>${className(L.cls)||SPECIES[L.sp].name}</small><span class="rn">${ic('medal')} ${renownTier(L).title} · ${L.renown}</span></div>`;
  openModal(h+`</div>`,'parch',{close:true});
}
$('hHall').onclick=openHall;
$('hNewGame').onclick=confirmNewGame;
$('hHow').onclick=()=>{ openModal(`<h2>${ic('mug')}Barkeep's Advice</h2><div class="rumor">${esc(home.rumor||pick(TAVERN_RUMORS))}</div>${royalDecree()?`<div class="decree">${ic('castle')}<span><small>By order of the King</small>${esc(royalDecree())}</span></div>`:''}
  <div class="row lessons">${Object.entries(LESSONS).filter(([k])=>lessonShown(k)).map(([k,L])=>`<button class="lesson" data-k="${k}">${ic(L.icon)}${L.name}<small class="bsub">${P.lessons[k]===2?`${ic('check')}practised`:'practice, 1 minute'}</small></button>`).join('')}</div>
  <p>Pick a hero below the map and tap anywhere off the road to post them. Start the wave when ready.</p>
  <p>Select a hero and <b>Train</b> it. ${lessonShown('merge')?'At Lv3 it takes a class; at Lv5 and Lv6':`At Lv${Object.keys(YEAR_UNLOCKS).slice(0,4).join(', ')}`} it learns an ability (${ic('star')} on the button).</p>
  <p>${!lessonShown('merge')?`Two heroes of Lv${YEAR_CHORDS[2].level} can make a <b>Chord</b>. Select the one who should learn, tap Chord and pick an ability. The teacher keeps it, and both stay on the road. Each new combination fills a page of the <b>${ic('book')} Codex</b> and pays a reward. A third power needs both heroes at Lv${YEAR_CHORDS[3].level}, a fourth Lv${YEAR_CHORDS[4].level}, a fifth Lv${YEAR_CHORDS[5].level}.</p>`:`Two classed heroes of Lv${MERGE_RULES[2].level} standing close can <b>Multiclass</b> into one hero who keeps both trades, and then some. Each new combination fills a page of the <b>${ic('book')} Codex</b> and pays a reward. A third class needs both heroes at Lv${MERGE_RULES[3].level}, a fourth Lv${MERGE_RULES[4].level}, a fifth Lv${MERGE_RULES[5].level}, and each costs more gold.</p>`}
  <p>Mind the foe: each faction is weak to some damage and shrugs off other kinds.</p>
  <p>Your own spells sit bottom-left: tap ${ic('leaf')} <b>Entangle</b> or ${ic('fire')} <b>Flame Strike</b>, then tap the road to cast.</p>
  <p>Tap a selected hero, or <b>Sheet</b>, to see their character sheet and change their look.</p>
  <div class="row"><button id="hHowClose" class="pri">Back to my ale</button></div>`,'parch',{close:true});
  $('card').querySelectorAll('.lesson').forEach(b=>b.onclick=()=>openGuide(b.dataset.k,{back:$('hHow').onclick})); };
$('card').addEventListener('click',e=>{ if(e.target.id==='hHowClose') closeModal(); });
$('bHome').onclick=()=>lessonOn()?leaveLesson():questOn()?leaveQuest():G.side?leaveSide():showHome();   // leaving a side mode returns to the campaign

// ===================== PORTRAITS =====================
// Character sheet portrait: a layered cartoon bust drawn as inline SVG in a 120x120 box.
// Layers, back to front: badge -> class backdrops -> hair (back) -> body, outfit, cloak -> braids -> ears -> face
// -> eyes, brows, nose, mouth -> beard -> hair (front) -> headgear -> accessories -> class emblems.
// Species shape the head (SPECIES_ART); LOOKS colours fill skin, hair, eyes and cloak; classes add art (CLASS_ART).
// The primary class (first in t.cls) sets outfit and headgear; every class adds its backdrop, accessory and emblem.
const INK = '#26170f';   // outline colour

// cy/rx/ry = head centre and radii, jaw = chin width (0 pointy .. 1 square), sh = shoulder half-width.
const SPECIES_ART = {
  human:    { cy:58, rx:20,   ry:23,   jaw:0.6,  ear:'human',  nose:'small',  brow:2.4, sh:44, eyes:'#5b7fa8' },
  elf:      { cy:58, rx:18.5, ry:23.5, jaw:0.4,  ear:'pointy', nose:'fine',   brow:1.8, sh:40, eyes:'#4f9a6a', almond:true },
  dwarf:    { cy:60, rx:23,   ry:21,   jaw:0.85, ear:'small',  nose:'big',    brow:3.6, sh:52, eyes:'#6b4a2e', beard:true },
  halfling: { cy:62, rx:21,   ry:20.5, jaw:0.66, ear:'round',  nose:'button', brow:2.2, sh:38, eyes:'#7d6a34', freckles:true },
  goblin:   { cy:60, rx:22,   ry:20.5, jaw:0.5,  ear:'goblin', nose:'button', brow:3,   sh:41, eyes:'#e0a81a', tusk:true },
};

// Mix a hex colour toward white (amt > 0) or black (amt < 0).
function shade(hex, amt){
  const n=parseInt(hex.slice(1),16), to=amt<0?0:255, a=Math.abs(amt);
  const ch=s=>Math.round(((n>>s)&255)*(1-a)+to*a);
  return '#'+((1<<24)|(ch(16)<<16)|(ch(8)<<8)|ch(0)).toString(16).slice(1);
}
const svgP = (d,fill,sw=2.6,extra='') => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const svgE = (cx,cy,rx,ry,fill,sw=2.6,extra='') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${sw?INK:'none'}" stroke-width="${sw}" ${extra}/>`;
const svgL = (d,col,w,extra='') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const star4 = (x,y,r,fill,extra='') => `<path d="M${x},${y-r} Q${x+r*.18},${y-r*.18} ${x+r},${y} Q${x+r*.18},${y+r*.18} ${x},${y+r} Q${x-r*.18},${y+r*.18} ${x-r},${y} Q${x-r*.18},${y-r*.18} ${x},${y-r}Z" fill="${fill}" ${extra}/>`;
const leaf = (x,y,len,ang,fill,sw=1.4) => `<g transform="translate(${x},${y}) rotate(${ang})">${svgP(`M0,0 C${len*.3},${-len*.32} ${len*.75},${-len*.3} ${len},0 C${len*.75},${len*.3} ${len*.3},${len*.32} 0,0Z`,fill,sw)}${svgL(`M1,0 L${len*.8},0`,shade(fill,-0.35),0.8)}</g>`;

// Per-class art. outfit/headgear: primary class only. back/accessory: every class the hero has.
// Each gets p = geometry and colours of the hero (see portraitSVG).
const CLASS_ART = {
  fighter: {
    glyph:'<path d="M0,-5.2 L1.4,-3.4 L1.4,1.8 L3.4,1.8 L3.4,3 L0.9,3 L0.9,5.2 L-0.9,5.2 L-0.9,3 L-3.4,3 L-3.4,1.8 L-1.4,1.8 L-1.4,-3.4Z"/>',
    back: p => `<g opacity=".22" fill="#fff">${[-1,1].map(s=>`<path transform="rotate(${s*38} 60 64)" d="M58,4 L62,4 L63,92 L67,92 L67,96 L62.5,96 L62.5,108 L57.5,108 L57.5,96 L53,96 L53,92 L57,92Z"/>`).join('')}</g>`,
    outfit: p => {
      const st='#a3adb8', y=p.bodyTop;
      return svgP(`M${60-p.sh},121 C${60-p.sh},${y+10} ${60-p.sh*.5},${y} 60,${y} C${60+p.sh*.5},${y} ${60+p.sh},${y+10} ${60+p.sh},121Z`,'#5a4636')
        + svgP(`M${60-p.sh*.62},121 C${60-p.sh*.66},${y+12} 50,${y+4} 60,${y+4} C70,${y+4} ${60+p.sh*.66},${y+12} ${60+p.sh*.62},121Z`,st)
        + svgL(`M60,${y+6} L60,121`,shade(st,-0.35),1.6)
        + svgL(`M${60-p.sh*.5},${y+22} Q60,${y+30} ${60+p.sh*.5},${y+22}`,shade(st,-0.35),1.4);
    },
    headgear: p => {
      const st='#a3adb8', top=p.cy-p.ry, l=60-p.rx-3, r=60+p.rx+3, rim=p.eyeY-7;
      return (p.r&&!SPECIES_GEAR[p.sp]?.crest?svgP(`M60,${top-14} C${54},${top-24} ${44},${top-22} ${40},${top-30} C${52},${top-30} ${62},${top-26} ${64},${top-14}Z`,'#c0392b',2):'')
        + svgP(`M${l},${rim} C${l},${top-16} ${r},${top-16} ${r},${rim}Z`,st)
        + `<path d="M${60+2},${top-12} C${r-2},${top-10} ${r},${rim-8} ${r},${rim}L${60+6},${rim}Z" fill="${shade(st,-0.25)}"/>`
        + svgL(`M${l+6},${top+2} Q${l+9},${top-6} ${60-6},${top-10}`,'#fff',2,'opacity=".55"')
        + svgP(`M${l-1},${rim-4} Q60,${rim-7.5} ${r+1},${rim-4} L${r+1},${rim+1.5} Q60,${rim-2} ${l-1},${rim+1.5}Z`,shade(st,-0.12),2)
        + svgP(`M57.6,${rim-3} L62.4,${rim-3} L61.6,${p.eyeY+8} L60,${p.eyeY+9.5} L58.4,${p.eyeY+8}Z`,shade(st,-0.08),1.8)
        + [l+5,60-10,60+10,r-5].map(x=>`<circle cx="${x}" cy="${rim-1.4}" r="1" fill="${shade(st,0.5)}"/>`).join('');
    },
    accessory: p => '',     // pauldrons grow with rank: GEAR.fighter in gear.js
  },
  wizard: {
    glyph:'<path d="M0,-5.4 C2.6,-2.2 3.8,0 3.4,2.2 C3,4.4 1.2,5.3 0,5.3 C-1.2,5.3 -3.2,4.4 -3.4,2.1 C-3.6,0 -1.8,-1 -1.2,-3 C-0.5,-1.6 0.3,-1.1 0.9,-0.6 C1.1,-2.2 0.6,-3.6 0,-5.4Z"/>',
    back: p => `<g fill="#ffd98a">${star4(18,26,4.5,'#ffd98a','opacity=".8"')}${star4(100,44,3.2,'#ffd98a','opacity=".7"')}${star4(94,18,2.2,'#fff','opacity=".8"')}${star4(24,52,2,'#fff','opacity=".6"')}</g>`,
    outfit: p => {
      const robe='#3b3f9e', y=p.bodyTop;
      return svgP(`M${60-p.sh},121 C${60-p.sh},${y+10} ${60-p.sh*.5},${y} 60,${y} C${60+p.sh*.5},${y} ${60+p.sh},${y+10} ${60+p.sh},121Z`,robe)
        + svgP(`M50,${y+1} L60,${y+18} L70,${y+1} L66,${y-1} L60,${y+10} L54,${y-1}Z`,p.m,1.6)
        + svgL(`M60,${y+18} L60,121`,p.m,2.4)
        + (p.r?star4(46,y+24,3,'#ffd98a') + star4(73,y+30,2.2,'#ffd98a'):'');
    },
    headgear: p => {
      const hat='#3b3f9e', top=p.cy-p.ry, b=top+7, w=p.rx+15;
      return svgE(60,b,w,6.5,hat)
        + `<path d="M${60-w+3},${b+1} Q60,${b+9} ${60+w-3},${b+1} Q60,${b+5} ${60-w+3},${b+1}Z" fill="${shade(hat,-0.35)}"/>`
        + svgP(`M${60-p.rx+1},${b+1} C${60-p.rx+3},${b-14} ${52},${b-24} ${60},${b-34} C${64},${b-39} ${74},${b-40} ${82},${b-33} C${74},${b-32} ${70},${b-28} ${70},${b-20} C${70},${b-12} ${60+p.rx-2},${b-8} ${60+p.rx-1},${b+1} Q60,${b+4} ${60-p.rx+1},${b+1}Z`,hat)
        + `<path d="M${64},${b-26} C${70},${b-30} ${70},${b-12} ${60+p.rx-2},${b-4} L${60+p.rx-1},${b+1} Q${66},${b+3} ${64},${b+3}Z" fill="${shade(hat,-0.3)}"/>`
        + svgP(`M${60-p.rx+1.5},${b-5} Q60,${b-2} ${60+p.rx-1.5},${b-5} L${60+p.rx-1},${b+1} Q60,${b+4} ${60-p.rx+1},${b+1}Z`,p.m,1.8)
        + (p.r?star4(54,b-16,3.4,'#ffd98a') + star4(62,b-27,2,'#ffd98a'):svgP(`M50,${b-22} l9,-3 2,8 -9,2Z`,'#5a5fb8',1.3))
        + svgL(`M${60-p.rx+6},${b-10} Q${56},${b-22} ${60},${b-30}`,'#fff',1.6,'opacity=".35"');
    },
    accessory: p => { const y=p.bodyTop;   // tall mage collar behind the neck
      return svgP(`M${60-17},${y+6} C${60-20},${y-8} ${60-16},${y-14} ${60-11},${y-15} L${60-9},${y+2}Z`,'#4a4fb8',1.8)
        + svgP(`M${60+17},${y+6} C${60+20},${y-8} ${60+16},${y-14} ${60+11},${y-15} L${60+9},${y+2}Z`,'#343894',1.8); },
    accessoryBehind:true,
  },
  druid: {
    glyph:'<path d="M-4,4 C-4.4,-1.6 -0.6,-4.8 4.4,-4.4 C4.8,0.6 1.6,4.4 -4,4Z"/><path d="M-3,3 L2.6,-2.6" stroke="#5ad1ff" stroke-width=".9" fill="none"/>',
    back: p => `${leaf(16,30,9,-30,'#6dbb54',1.2)}${leaf(98,58,8,150,'#9bcf5a',1.2)}${leaf(104,24,6,200,'#6dbb54',1.2)}`,
    outfit: p => {
      const y=p.bodyTop;
      return svgP(`M${60-p.sh},121 C${60-p.sh},${y+10} ${60-p.sh*.5},${y} 60,${y} C${60+p.sh*.5},${y} ${60+p.sh},${y+10} ${60+p.sh},121Z`,'#6b4f30')
        + svgP(`M${60-p.sh*.55},121 C${60-p.sh*.5},${y+14} 52,${y+5} 60,${y+5} C68,${y+5} ${60+p.sh*.5},${y+14} ${60+p.sh*.55},121Z`,'#4f7a36')
        + svgL(`M54,${y+12} L66,${y+20} M66,${y+12} L54,${y+20} M54,${y+24} L66,${y+32} M66,${y+24} L54,${y+32}`,'#c9a46a',1.3);
    },
    headgear: p => {
      const top=p.cy-p.ry, k=[0.6,0.95,1.1,1.2,1.3][p.r], horn=p.r>3?'#d8f6ff':'#d9c39a', ant=s=>{ const x=60+s*(p.rx*.55);
        const d=`M${x},${top+4} C${x+s*2*k},${top-8*k} ${x+s*8*k},${top-14*k} ${x+s*14*k},${top-22*k} M${x+s*4*k},${top-8*k} L${x-s*k},${top-16*k}${p.r?` M${x+s*9*k},${top-14*k} L${x+s*16*k},${top-12*k}`:''}${p.r>1?` M${x+s*12*k},${top-19*k} L${x+s*19*k},${top-22*k}`:''}`;
        return svgL(d,INK,5.6)+svgL(d,horn,3); };
      let h=ant(-1)+ant(1); if(p.r>3) h=`<g filter="url(#${p.id}glow)">${h}</g>`;
      for(let i=0;i<=8;i++){ const a=Math.PI*(1.06+i*0.11), x=60+Math.cos(a)*(p.rx+1.5), y=p.cy-3+Math.sin(a)*(p.ry+1.5);
        h+=leaf(x,y,9,a*180/Math.PI+(i%2?60:120),i%2?'#5fae4a':'#8cc950',1.3); }
      return h + `<circle cx="60" cy="${top-1}" r="2.6" fill="#e86a8a" stroke="${INK}" stroke-width="1.2"/>`;
    },
    accessory: p => { let h=''; const y=p.bodyTop+3;   // leaf mantle on the collar
      for(let i=0;i<7;i++){ const x=60+(i-3)*6.5; h+=leaf(x,y+Math.abs(i-3)*1.6-2,10,80+(i-3)*12,i%2?'#5fae4a':'#8cc950',1.3); } return h; },
  },
  sorcerer: {
    glyph:'<path d="M1.4,-5.4 L-3.2,0.6 L-0.2,0.6 L-1.4,5.4 L3.2,-0.9 L0.2,-0.9Z"/>',
    back: p => `<g filter="url(#${p.id}glow)">${star4(20,36,5,'#e3b8ff')}${star4(101,30,4,'#c77dff')}${star4(96,70,2.6,'#fff')}${star4(14,72,2.4,'#e3b8ff')}</g>`,
    outfit: p => {
      const y=p.bodyTop;
      return svgP(`M${60-p.sh},121 C${60-p.sh},${y+10} ${60-p.sh*.5},${y} 60,${y} C${60+p.sh*.5},${y} ${60+p.sh},${y+10} ${60+p.sh},121Z`,'#4a2a6e')
        + svgP(`M48,${y+1} Q60,${y+22} 72,${y+1} L68,${y-1} Q60,${y+12} 52,${y-1}Z`,'#2a1640',1.6)
        + svgL(`M60,${y+20} L60,121`,'#c77dff',1.4,'opacity=".7"');
    },
    headgear: p => { const y=p.cy-p.ry*0.62;   // silver circlet with a glowing gem
      return svgL(`M${60-p.rx+1},${y+4} Q60,${y-5} ${60+p.rx-1},${y+4}`,INK,4.4)+svgL(`M${60-p.rx+1},${y+4} Q60,${y-5} ${60+p.rx-1},${y+4}`,p.r?p.m:'#6a4a8a',p.r?2.4:3)
        + `<g filter="url(#${p.id}glow)">${svgP(`M60,${y-6} L63.5,${y-1} L60,${y+3.5} L56.5,${y-1}Z`,'#c77dff',1.4)}</g>`
        + svgL(`M58.6,${y-3} L60,${y-4.6}`,'#fff',1); },
    accessory: p => '',     // glowing eyes (see portraitSVG: p.glowEyes)
    eyes:'#e9c2ff',
  },
  cleric: {
    glyph:'<circle r="2.3"/><path d="M0,-5.3V-3.4M0,5.3V3.4M-5.3,0H-3.4M5.3,0H3.4M-3.7,-3.7L-2.5,-2.5M3.7,3.7L2.5,2.5M-3.7,3.7L-2.5,2.5M3.7,-3.7L2.5,-2.5" stroke-width="1.5" stroke-linecap="round"/>',
    back: p => `<circle cx="60" cy="${p.cy-6}" r="${p.rx+15}" fill="url(#${p.id}halo)"/>`
      + `<circle cx="60" cy="${p.cy-6}" r="${p.rx+12}" fill="none" stroke="#ffe7a0" stroke-width="1.6" opacity=".55"/>`,
    outfit: p => {
      const y=p.bodyTop;
      return svgP(`M${60-p.sh},121 C${60-p.sh},${y+10} ${60-p.sh*.5},${y} 60,${y} C${60+p.sh*.5},${y} ${60+p.sh},${y+10} ${60+p.sh},121Z`,'#8a7a5a')
        + svgP(`M${60-14},121 L${60-12},${y+3} Q60,${y+8} ${60+12},${y+3} L${60+14},121Z`,'#efe8d6')
        + svgL(`M${60-12.6},${y+6} L${60-13.6},121 M${60+12.6},${y+6} L${60+13.6},121`,'#d9b24a',2.4);
    },
    headgear: p => { const y=p.cy-p.ry*0.6;   // gold circlet with a sun gem
      return svgL(`M${60-p.rx+1},${y+4} Q60,${y-5} ${60+p.rx-1},${y+4}`,INK,4.6)+svgL(`M${60-p.rx+1},${y+4} Q60,${y-5} ${60+p.rx-1},${y+4}`,p.r?p.m:'#e8dcc0',2.6)
        + `<circle cx="60" cy="${y-1}" r="${p.r?3.6:2.6}" fill="${p.r?'#fff1b0':'#d9b24a'}" stroke="${INK}" stroke-width="1.4"/>`
        + svgL(`M60,${y-6.8} V${y-5.4} M55,${y-3.4} L56,${y-2.7} M65,${y-3.4} L64,${y-2.7}`,p.m,p.r?1.4:0); },
    accessory: p => { const y=p.bodyTop+20;   // holy symbol pendant
      return svgL(`M52,${p.bodyTop+2} Q60,${y-2} 68,${p.bodyTop+2}`,'#d9b24a',1.2)
        + `<circle cx="60" cy="${y}" r="5" fill="#e7c25a" stroke="${INK}" stroke-width="1.6"/>`
        + `<g transform="translate(60 ${y}) scale(.62)" fill="${INK}" stroke="${INK}">${'<circle r="2.3"/><path d="M0,-5.3V-3.4M0,5.3V3.4M-5.3,0H-3.4M5.3,0H3.4" stroke-width="1.5" stroke-linecap="round"/>'}</g>`; },
  },
};
const PLAIN_OUTFIT = p => { const y=p.bodyTop;   // unclassed recruit: simple tunic with laces
  return svgP(`M${60-p.sh},121 C${60-p.sh},${y+10} ${60-p.sh*.5},${y} 60,${y} C${60+p.sh*.5},${y} ${60+p.sh},${y+10} ${60+p.sh},121Z`,'#8a6a46')
    + svgP(`M53,${y+1} L60,${y+14} L67,${y+1}`,shade('#8a6a46',-0.25),1.6)
    + svgL(`M57,${y+6} L63,${y+9} M63,${y+6} L57,${y+9}`,'#e9d8b0',1); };

// Mix two hex colours: k = 0 all a .. 1 all b.
const mixHex = (a,b,k) => '#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
// The card's inner border shows rank: a plain line, then trim, corner pieces, gems, and a full gold frame.
function cardFrame(r){ const m=RANK_METAL[r], c=ASCENSION[r].color;
  if(!r) return '<rect x="3.5" y="3.5" width="113" height="113" rx="11.5" fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="1"/>';
  let s=`<rect x="3.6" y="3.6" width="112.8" height="112.8" rx="11.4" fill="none" stroke="${INK}" stroke-width="${2+r*0.5}"/><rect x="3.6" y="3.6" width="112.8" height="112.8" rx="11.4" fill="none" stroke="${m}" stroke-width="${0.8+r*0.4}"/>`;
  if(r>1) for(const [x,y,a] of [[0,0,0],[120,0,90],[120,120,180],[0,120,270]]) s+=`<g transform="translate(${x} ${y}) rotate(${a})">${svgP(`M2,${15+r*2} L2,13 Q2,2 13,2 L${15+r*2},2 L${11+r},7 Q7.5,7.5 7,${11+r}Z`,m,1.4)}${r>2?gemAt(8,8,2.8,c,1):''}</g>`;
  return s; }
let portraitUid=0;
// Returns an <svg> string. t needs sp, cls and look; it is not modified.
function portraitSVG(t,bust){   // bust: true = a cut-out, without the badge behind and around it (a Legend's is twice as wide); 'wide' = the wide picture on the sheet
  const A=SPECIES_ART[t.sp]||SPECIES_ART.human, L=t.look, cls=t.cls||[], prim=CLASS_ART[cls[0]];
  const id='pt'+(++portraitUid), cx=60, {cy,rx,ry,jaw,sh}=A;
  const skin=L.skin, skinS=shade(skin,-0.2), hair=t.mark==='aged'?'#c9c6c0':L.hair, hairS=shade(hair,-0.3), hairH=shade(hair,0.35);
  const eyeY=cy+ry*0.1, top=cy-ry, chin=cy+ry, bodyTop=chin+7, glowEyes=cls.includes('sorcerer');
  const rk=Math.min(ASCENSION.length-1, t.rank|0), gear=gearOf(t), duo=cls.length>1&&gear?.outfit, pair=duo?lookPair(t).split('+'):[], mood=MOODS[gear?.mood]||MOODS.plain;
  const extra=joined(t), legend=cls.length>3, wide=bust==='wide'||bust&&legend;   // third class: weapon and shoulders; the ones after it: what rises behind
  const own=speciesGear(t), wear=s=>own?alloySVG(p,s):s;   // the species' own make of all this gear (js/species-gear.js)
  const p={id,sp:t.sp,off:extra.length>0,cy,rx,ry,sh,eyeY,bodyTop,skin,hair,cloak:L.cloak,r:rk,m:RANK_METAL[rk],gem:cls.length?CLASSES[cls[0]].color:'#c9a24a'};
  const dull=c=>rk||!cls.length?c:mixHex(c,'#8a8278',0.45);   // a Novice's card is plain
  const accent=cls.length?CLASSES[cls[0]].color:SPECIES[t.sp].color, accent2=cls.length>1?CLASSES[cls[1]].color:accent;
  const face=`M${cx},${top} C${cx+rx*.6},${top} ${cx+rx},${cy-ry*.6} ${cx+rx},${cy-ry*.05} C${cx+rx},${cy+ry*.45} ${cx+rx*jaw},${chin} ${cx},${chin} C${cx-rx*jaw},${chin} ${cx-rx},${cy+ry*.45} ${cx-rx},${cy-ry*.05} C${cx-rx},${cy-ry*.6} ${cx-rx*.6},${top} ${cx},${top}Z`;
  const body=`M${cx-sh},121 C${cx-sh},${bodyTop+10} ${cx-sh*.5},${bodyTop} ${cx},${bodyTop} C${cx+sh*.5},${bodyTop} ${cx+sh},${bodyTop+10} ${cx+sh},121Z`;
  const style=L.style, hasHair=style!=='bald', capY=eyeY-3, longSide=style==='long'?eyeY+9:capY;
  const cover=duo?gear.cover:cls[0]==='fighter'?'helm':cls[0]==='wizard'?'hat':'', helm=cover==='helm', hat=cover==='hat';
  let s='';

  // defs: badge gradient, halo, glow, clips
  s+=`<defs><radialGradient id="${id}bg" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="${shade(dull(accent),[-0.45,-0.35,-0.25,-0.15,-0.05][rk])}"/><stop offset=".55" stop-color="${shade(dull(accent),[-0.72,-0.68,-0.62,-0.56,-0.5][rk])}"/><stop offset="1" stop-color="#0d0906"/></radialGradient>
    <linearGradient id="${id}rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${accent}"/><stop offset="1" stop-color="${accent2}"/></linearGradient>
    <radialGradient id="${id}halo"><stop offset=".55" stop-color="#ffe7a0" stop-opacity=".55"/><stop offset="1" stop-color="#ffe7a0" stop-opacity="0"/></radialGradient>
    <filter id="${id}glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <clipPath id="${id}frame"><rect ${wide?'x="-60" width="240"':'width="120"'} height="120" rx="14"/></clipPath>
    <clipPath id="${id}face"><path d="${face}"/></clipPath>
    <clipPath id="${id}body"><path d="${body}"/></clipPath></defs><g clip-path="url(#${id}frame)">`;

  const bare=s.length;
  // badge background: gradient, sunburst, class backdrops
  s+=`<rect ${wide?'x="-60" width="240"':'width="120"'} height="120" fill="url(#${id}bg)"/><g fill="${rk>2?ASCENSION[rk].color:'#fff'}" opacity="${[0,0.045,0.07,0.12,0.12][rk]}">`;
  for(let i=0;i<12;i++) s+=`<path transform="rotate(${i*30} 60 52)" d="M60,52 L${wide?44:52},${wide?-110:-40} L${wide?76:68},${wide?-110:-40}Z"/>`;
  s+='</g>';
  if(bust && bust!=='wide') s=s.slice(0,bare); else if(!extra.length)
  for(const k of cls) s+=CLASS_ART[k]?.back(p)||'';
    // ascension: a glow behind the head that grows with rank; rays when transformed
  if(rk){ const c=ASCENSION[rk].color;
    if(rk===ASCENSION.length-1){ s+=`<g fill="${c}" opacity=".35">`; for(let i=0;i<16;i++) s+=`<path transform="rotate(${i*22.5} 60 ${cy})" d="M60,${cy} L56,${cy-70} L64,${cy-70}Z"/>`; s+='</g>'; }
    s+=`<circle cx="60" cy="${cy}" r="${rx+10+rk*4}" fill="${c}" opacity="${0.12+rk*0.06}"/><circle cx="60" cy="${cy}" r="${rx+8+rk*4}" fill="none" stroke="${c}" stroke-width="${1+rk*0.5}" opacity=".7"/>`; }

  if(legend){ for(const k of extra.slice(1).reverse()) s+=REGALIA[k].back(p); s+=nimbus(p,cls); }
  if(gear?.behind && !legend) s+=gear.behind(p);
  if(own) s+=own.behind(p);
  const held=a=>wear(buildSVG(a,own?.grip||[1,1],armX(p),112));
  if(gear?.arm) s+=held(gear.arm(p));
  if(extra.length) s+=`<g transform="translate(120 0) scale(-1 1)">${held(ARMS[REGALIA[extra[0]].off](p))}</g>`;

  // hair, back layer
  if(style==='long') s+=svgP(`M${cx-rx-2},${cy-ry*.3} C${cx-rx-10},${cy+ry*.5} ${cx-rx-5},${chin+8} ${cx-rx-12},${chin+22} Q${cx},${chin+28} ${cx+rx+12},${chin+22} C${cx+rx+5},${chin+8} ${cx+rx+10},${cy+ry*.5} ${cx+rx+2},${cy-ry*.3} C${cx+rx+2},${top-8} ${cx-rx-2},${top-8} ${cx-rx-2},${cy-ry*.3}Z`,hair)
    + svgL(`M${cx-rx-4},${cy} C${cx-rx-7},${chin} ${cx-rx-6},${chin+10} ${cx-rx-9},${chin+18} M${cx+rx+4},${cy} C${cx+rx+7},${chin} ${cx+rx+6},${chin+10} ${cx+rx+9},${chin+18}`,hairS,1.3);

  // body: wizard collar sits behind the shoulders, then outfit, cel shadow, cloak, accessories
  const worn=duo?cls.filter(k=>!pair.includes(k)&&!REGALIA[k]):cls;   // a multiclass look replaces the pieces of its two classes, REGALIA those of the rest
  for(const k of worn) if(CLASS_ART[k]?.accessoryBehind) s+=CLASS_ART[k].accessory(p);
  s+=svgP(`M${cx-7},${chin-8} L${cx-7.5},${bodyTop+6} L${cx+7.5},${bodyTop+6} L${cx+7},${chin-8}Z`,skin,2);
  s+=`<path d="M${cx-7},${chin-4} Q${cx},${chin+6} ${cx+7},${chin-4} L${cx+7},${chin+2} Q${cx},${chin+9} ${cx-7},${chin+2}Z" fill="${skinS}"/>`;
  s+=wear(duo?gear.outfit(p):prim?prim.outfit(p):PLAIN_OUTFIT(p));
  if(own?.chest) s+=own.chest(p);
  s+=`<g clip-path="url(#${id}body)"><path d="M${cx+sh*.35},${bodyTop} L130,${bodyTop} L130,121 L${cx+sh*.5},121Z" fill="#000" opacity=".16"/></g>`;
  const ck=L.cloak, ckS=shade(ck,-0.3);
  for(const sd of [-1,1]){ const o=cx+sd*(sh+3);
    s+=svgP(`M${o},121 C${o},${bodyTop+16} ${cx+sd*sh*.75},${bodyTop+1} ${cx+sd*11},${bodyTop+1} C${cx+sd*14},${bodyTop+12} ${cx+sd*16},${bodyTop+24} ${cx+sd*18},121Z`,sd<0?ck:ckS);
    s+=svgL(`M${cx+sd*(sh*.7)},${bodyTop+12} Q${cx+sd*(sh*.65)},${bodyTop+30} ${cx+sd*(sh*.72)},121`,sd<0?ckS:shade(ck,-0.5),1.4); }
  s+=svgL(`M${cx-11},${bodyTop+7} Q${cx},${bodyTop+12} ${cx+11},${bodyTop+7}`,'#c9a24a',1.4);
  for(const sd of [-1,1]) s+=`<circle cx="${cx+sd*11}" cy="${bodyTop+6.5}" r="3" fill="#e7c25a" stroke="${INK}" stroke-width="1.4"/>`;
  for(const k of worn) if(CLASS_ART[k] && !CLASS_ART[k].accessoryBehind) s+=CLASS_ART[k].accessory(p);
  if(cls.length>2) s+=furMantle(p,'#efe8da','#fffdf6');   // Champions and Legends
  if(own?.body) s+=own.body(p);
  if(gear?.body) s+=wear(gear.body(p));
  if(extra.length) s+=wear(REGALIA[extra[0]].shoulders(p));
  if(own?.neck) s+=own.neck(p);
  if(own) s+=kinSVG(t,p);
  s+=keepSVG(t,p);   // what a quest brought home

  // braids hang in front of the shoulders
  if(style==='braids') for(const sd of [-1,1]){ const bx=cx+sd*(rx-1);
    for(let i=0;i<5;i++) s+=svgE(bx+sd*i*0.6,eyeY+2+i*6.2,4.4-i*.2,4,i%2?hairS:hair,1.6);
    s+=svgE(bx+sd*3,eyeY+33,2.8,2.2,'#e7c25a',1.4)+svgP(`M${bx+sd*3-2.4},${eyeY+35} L${bx+sd*3},${eyeY+42} L${bx+sd*3+2.4},${eyeY+35}Z`,hair,1.4); }

  // ears
  for(const sd of [-1,1]){ const e=cx+sd*rx;
    if(A.ear==='pointy') s+=svgP(`M${e-sd*2},${eyeY-4} Q${e+sd*9},${eyeY-9} ${e+sd*17},${eyeY-17} Q${e+sd*11},${eyeY+2} ${e-sd*1},${eyeY+7}Z`,skin)+svgL(`M${e+sd*1},${eyeY-1} Q${e+sd*8},${eyeY-6} ${e+sd*13},${eyeY-12}`,skinS,1.6);
    else if(A.ear==='goblin') s+=svgP(`M${e-sd*3},${eyeY-7} Q${e+sd*12},${eyeY-17} ${e+sd*30},${eyeY-13} Q${e+sd*20},${eyeY+4} ${e-sd*1},${eyeY+7}Z`,skin)+svgL(`M${e+sd*2},${eyeY-3} Q${e+sd*12},${eyeY-9} ${e+sd*23},${eyeY-9.6}`,shade(skin,-0.45),2)+svgE(e+sd*10,eyeY+3.4,2.3,2.7,'#e7c25a',1.2);
    else if(A.ear==='round') s+=svgP(`M${e-sd*2},${eyeY-6} Q${e+sd*9},${eyeY-12} ${e+sd*7.5},${eyeY+1} Q${e+sd*6.5},${eyeY+9} ${e-sd*1},${eyeY+6}Z`,skin)+svgL(`M${e+sd*1.5},${eyeY-3} Q${e+sd*5.5},${eyeY-4} ${e+sd*4},${eyeY+3}`,skinS,1.6);
    else { const r=A.ear==='small'?4:4.6; s+=svgE(e+sd*1.5,eyeY+1.5,r,r*1.35,skin)+svgL(`M${e+sd*1},${eyeY-1.5} Q${e+sd*3.5},${eyeY+1.5} ${e+sd*1},${eyeY+4}`,skinS,1.5); } }

  // face with cel shading, cheek blush, freckles
  s+=svgP(face,skin);
  s+=`<g clip-path="url(#${id}face)"><ellipse cx="${cx+rx*.95}" cy="${cy+ry*.25}" rx="${rx*.55}" ry="${ry*1.1}" fill="${skinS}" opacity=".75"/>`
    + `<ellipse cx="${cx}" cy="${chin+3}" rx="${rx*.8}" ry="5" fill="${skinS}" opacity=".6"/>`
    + `<ellipse cx="${cx-rx*.45}" cy="${cy-ry*.45}" rx="6.5" ry="4" fill="#fff" opacity=".22"/></g>`;
  s+=svgP(face,'none');
  for(const sd of [-1,1]) s+=`<ellipse cx="${cx+sd*rx*.55}" cy="${eyeY+7.5}" rx="3.8" ry="2.1" fill="#e8665a" opacity=".3"/>`;
  if(A.freckles) for(const sd of [-1,1]) for(const [fx,fy] of [[0,0],[2.6,0.9],[1.2,2.4]])
    s+=`<circle cx="${cx+sd*(rx*.42+fx)}" cy="${eyeY+6+fy}" r=".75" fill="${shade(skin,-0.4)}" opacity=".7"/>`;

  // eyes: sclera, iris, pupil, two glints, heavy upper lid, lash flick
  const eyeCol=glowEyes?CLASS_ART.sorcerer.eyes:(L.eyes||A.eyes), dx=rx*0.42;
  for(const sd of [-1,1]){ const ex=cx+sd*dx, rot=A.almond?-sd*10:0, ery=A.almond?3.9:4.8;
    s+=`<g transform="rotate(${rot} ${ex} ${eyeY})">`
      + svgE(ex,eyeY,4.4,ery,'#fffaf0',1.3)
      + `<circle cx="${ex+0.4}" cy="${eyeY+0.5}" r="${A.almond?2.9:3.1}" fill="${eyeCol}" ${glowEyes?`filter="url(#${id}glow)"`:''}/>`
      + (glowEyes?`<ellipse cx="${ex+0.4}" cy="${eyeY+0.5}" rx=".8" ry="2.3" fill="#3a1450"/>`:`<circle cx="${ex+0.4}" cy="${eyeY+0.6}" r="1.5" fill="${INK}"/>`)
      + `<circle cx="${ex-0.7}" cy="${eyeY-0.9}" r="1.1" fill="#fff"/><circle cx="${ex+1.6}" cy="${eyeY+1.8}" r=".5" fill="#fff"/>`
      + svgL(`M${ex-4.8},${eyeY-0.6} Q${ex},${eyeY-ery-2.4} ${ex+4.8},${eyeY-0.6}`,INK,2.3)
      + svgL(`M${ex+sd*4.4},${eyeY-1.4} L${ex+sd*6.3},${eyeY-3.4}`,INK,1.5) + '</g>';
    const bw=A.brow, by=eyeY-(A.almond?8:9);
    s+=svgL(`M${ex-sd*4.6},${by+mood.brow[0]} Q${ex+sd*0.5},${by-2.4+(mood.brow[0]+mood.brow[1]-1)*.4} ${ex+sd*5},${by+mood.brow[1]}`,hasHair||A.beard?shade(hair,-0.15):shade(skin,-0.35),bw); }

  if(t.mark==='gold') s+=`<circle cx="${cx-dx+0.4}" cy="${eyeY+0.5}" r="3.4" fill="#ffc21a" filter="url(#${id}glow)"/><ellipse cx="${cx-dx+0.4}" cy="${eyeY+0.5}" rx=".9" ry="3" fill="${INK}"/>`;   // marks left by the stories
  if(t.mark==='aged') s+=svgL(`M${cx-rx*.7},${eyeY+5} l3,2 M${cx+rx*.7},${eyeY+5} l-3,2 M${cx-6},${cy-ry*.42} h12`,shade(skin,-0.35),1);
  if(t.mark==='scales') s+=`<g clip-path="url(#${id}face)">`+[[1,-15],[6,-18],[0,-10],[5,-12],[10,-14],[0,-5],[4,-7],[0,0],[4,2],[0,5],[7,6],[3,9]].map(([x,y])=>svgP(`M${cx-rx+x},${eyeY+4+y} q3,-4 6,0 q-3,6 -6,0Z`,'#d0452c',1)).join('')+'</g>';

  // nose and mouth
  const ny=eyeY+6, my=A.beard?ny+10.5:cy+ry*0.56;
  if(A.beard){   // dwarf beard under the nose and mouth; the moustache goes on last
    s+=svgP(`M${cx-rx+0.5},${eyeY+1} C${cx-rx-2},${chin+4} ${cx-12},${chin+16} ${cx},${chin+22} C${cx+12},${chin+16} ${cx+rx+2},${chin+4} ${cx+rx-0.5},${eyeY+1} C${cx+rx-3},${eyeY+9} ${cx+9},${ny+5} ${cx},${ny+5} C${cx-9},${ny+5} ${cx-rx+3},${eyeY+9} ${cx-rx+0.5},${eyeY+1}Z`,hair)
      + svgL(`M${cx-10},${my+6} Q${cx-8},${chin+8} ${cx-4},${chin+14} M${cx+10},${my+6} Q${cx+8},${chin+8} ${cx+4},${chin+14} M${cx},${my+8} L${cx},${chin+16}`,hairS,1.3)
      + svgL(`M${cx-rx+3},${eyeY+5} Q${cx-rx+1},${chin} ${cx-8},${chin+10}`,hairH,1.4,'opacity=".6"')
      + svgE(cx,chin+19,3.4,2.4,'#e7c25a',1.4);
  }
  if(A.nose==='big') s+=svgE(cx,ny+1.5,5.4,4.4,shade(skin,-0.06),1.6)+`<ellipse cx="${cx-1.8}" cy="${ny}" rx="1.6" ry="1.1" fill="#fff" opacity=".45"/>`;
  else if(A.nose==='button') s+=`<ellipse cx="${cx}" cy="${ny+2.4}" rx="2.6" ry="1.9" fill="${shade(skin,-0.16)}"/><circle cx="${cx-0.8}" cy="${ny+1.8}" r=".7" fill="#fff" opacity=".5"/>`;
  else s+=svgL(`M${cx+0.4},${ny-1} Q${cx+3},${ny+3.6} ${cx-0.6},${ny+4.4}`,shade(skin,-0.38),A.nose==='fine'?1.2:1.5);
  if(mood.mouth==='smile') s+=svgL(`M${cx-5},${my+0.6} Q${cx},${my+5} ${cx+5},${my+0.6}`,'#5a1f1a',2)+svgL(`M${cx-2},${my+5} H${cx+2}`,shade(skin,-0.25),1.2);
  else if(mood.mouth==='smirk') s+=svgP(`M${cx-4},${my+2} Q${cx+1},${my+2.6} ${cx+6},${my-1.4} Q${cx+4},${my+5.4} ${cx-4},${my+2}Z`,'#fff',1.6);
  else if(mood.mouth==='grin') s+=svgP(`M${cx-6},${my-0.4} Q${cx},${my+1.6} ${cx+6},${my-0.4} Q${cx+4.6},${my+6} ${cx},${my+6} Q${cx-4.6},${my+6} ${cx-6},${my-0.4}Z`,'#fff',1.6)+svgL(`M${cx-5},${my+2.8} Q${cx},${my+4} ${cx+5},${my+2.8}`,'#8a7a70',0.9);
  else s+=svgP(`M${cx-5},${my} Q${cx},${my+1.2} ${cx+5},${my-0.4} Q${cx+0.5},${my+6.5} ${cx-5},${my}Z`,'#7a2c26',1.5)
    + `<path d="M${cx-3.8},${my+0.8} Q${cx},${my+1.7} ${cx+3.8},${my+0.3} L${cx+3.2},${my+1.9} Q${cx},${my+2.9} ${cx-3.2},${my+2.2}Z" fill="#fff"/>`
    + `<ellipse cx="${cx+0.4}" cy="${my+3.7}" rx="2" ry="1" fill="#e0706a"/>`;
  if(A.tusk) for(const sd of [-1,1]) s+=svgP(`M${cx+sd*5},${my+3} Q${cx+sd*5.2},${my-1} ${cx+sd*7.4},${my-3} Q${cx+sd*8.6},${my+.6} ${cx+sd*7.6},${my+3.4}Z`,'#fff3d6',1.2);
  if(A.beard) s+=svgP(`M${cx},${ny+6.4} C${cx-4},${ny+4.4} ${cx-9},${ny+5} ${cx-12},${ny+10} C${cx-8},${ny+8.6} ${cx-4},${ny+9.4} ${cx},${ny+8.6} C${cx+4},${ny+9.4} ${cx+8},${ny+8.6} ${cx+12},${ny+10} C${cx+9},${ny+5} ${cx+4},${ny+4.4} ${cx},${ny+6.4}Z`,hair,1.6);

  // hair, front layer (cap + fringe); a helmet hides it, a hat brim covers its top
  if(hasHair && !helm){
    const capTop=`M${cx-rx-1.5},${longSide} L${cx-rx-1.5},${capY} C${cx-rx-2.5},${top-4} ${cx-rx*.5},${top-6.5} ${cx},${top-6.5} C${cx+rx*.5},${top-6.5} ${cx+rx+2.5},${top-4} ${cx+rx+1.5},${capY} L${cx+rx+1.5},${longSide}`;
    const fringe=style==='short'
      ? `Q${cx+rx},${cy-ry*.5} ${cx+rx*.6},${cy-ry*.4} Q${cx+rx*.38},${cy-ry*.66} ${cx+rx*.05},${cy-ry*.34} Q${cx-rx*.14},${cy-ry*.64} ${cx-rx*.46},${cy-ry*.46} Q${cx-rx*.78},${cy-ry*.6} ${cx-rx-1.5},${capY}Z`
      : `Q${cx+rx+1},${cy-ry*.1} ${cx+rx-1.5},${capY-1} Q${cx+rx-2},${cy-ry*.62} ${cx+rx*.3},${cy-ry*.74} Q${cx+2},${cy-ry*.8} ${cx},${cy-ry*.96} Q${cx-2},${cy-ry*.8} ${cx-rx*.3},${cy-ry*.74} Q${cx-rx+2},${cy-ry*.62} ${cx-rx+1.5},${capY-1} Q${cx-rx-1},${cy-ry*.1} ${cx-rx-1.5},${longSide}Z`;
    s+=`<g clip-path="url(#${id}face)"><path d="${capTop} ${fringe}" fill="${skinS}" transform="translate(1.2 2.4)"/></g>`;   // hair shadow on the forehead
    s+=svgP(`${capTop} ${fringe}`,hair);
    s+=svgL(style==='short'
        ? `M${cx+rx*.2},${top-4} Q${cx+rx*.5},${cy-ry*.75} ${cx+rx*.62},${cy-ry*.45} M${cx-rx*.2},${top-4} Q${cx},${cy-ry*.7} ${cx+rx*.05},${cy-ry*.4}`
        : `M${cx},${top-5.5} L${cx},${cy-ry*.92} M${cx-rx*.55},${top-1} Q${cx-rx*.85},${cy-ry*.6} ${cx-rx+0.5},${capY+4} M${cx+rx*.55},${top-1} Q${cx+rx*.85},${cy-ry*.6} ${cx+rx-0.5},${capY+4}`,hairS,1.3);
    s+=svgL(`M${cx-rx*.75},${top+3} Q${cx-rx*.45},${top-4.5} ${cx-rx*.05},${top-5}`,hairH,2.2,'opacity=".75"');
  } else if(!hasHair && !helm && !hat) s+=`<ellipse cx="${cx-rx*.35}" cy="${top+5}" rx="6" ry="3" fill="#fff" opacity=".35" transform="rotate(-20 ${cx-rx*.35} ${top+5})"/>`;

  if(prim) s+=wear(buildSVG(duo?gear.head(p):prim.headgear(p)+(gear?.head?gear.head(p):''),own?.hat||[1,1],60,eyeY-7));
  if(own?.head) s+=own.head(p);

  // class emblems, bottom-left (one badge per class)
  if(!bust) cls.forEach((k,i)=>{ const bx=13+i*15, by=107;
    s+=`<circle cx="${bx}" cy="${by}" r="7.4" fill="${CLASSES[k].color}" stroke="${INK}" stroke-width="1.8"/>`
      + `<g transform="translate(${bx} ${by}) scale(.95)" fill="${INK}" stroke="${INK}" stroke-width="0">${CLASS_ART[k]?.glyph||''}</g>`; });

  if((t.renown||0)>=RENOWN.tiers.find(r=>r.badge==='crown').at){   // Legend: gold laurel wreath over the brow
    for(const sd of [-1,1]) for(let i=0;i<4;i++){ const a=(0.35+i*0.32), lx=cx+sd*Math.cos(a)*(rx+4), ly=top+10-Math.sin(a)*12+i*4;
      s+=`<ellipse cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" rx="5" ry="2.4" transform="rotate(${sd*(30+i*25)} ${lx.toFixed(1)} ${ly.toFixed(1)})" fill="#e7c25a" stroke="${INK}" stroke-width="1.2"/>`; } }
  s+=bust?'</g>':`</g><rect x="1" y="1" width="118" height="118" rx="13.5" fill="none" stroke="url(#${id}rim)" stroke-width="2" opacity=".85"/>`
    + cardFrame(rk);
  return `<svg viewBox="${wide?'-60 0 240 120':'0 0 120 120'}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${L.name}">${s}</svg>`;
}

// ===================== MODALS =====================
// opt.close: true (or a function to run instead of closeModal) makes the modal dismissable with the corner ✕, a tap on the backdrop or Esc.
// Choices the game needs (faction, class, ability, boon) leave it out.
let modalClose=null;
function openModal(html, cls='', opt={}){
  $('card').className=cls; $('frame').className=cls; $('card').innerHTML=html; $('card').scrollTop=0;
  modalClose=opt.close?(typeof opt.close==='function'?opt.close:closeModal):null;
  $('mX').classList.toggle('hidden',!modalClose);
  $('modal').classList.remove('hidden'); S.paused=true; }
function closeModal(){ $('modal').classList.add('hidden'); S.paused=false; modalClose=null; }
$('mX').innerHTML=ic('close');
$('mX').onclick=()=>modalClose&&modalClose();
$('modal').addEventListener('click',e=>{ if(e.target===$('modal') && modalClose) modalClose(); });
window.addEventListener('keydown',e=>{ if(e.key==='Escape' && modalClose && !$('modal').classList.contains('hidden') && e.target.tagName!=='INPUT') modalClose(); });

// back: what the ✕ / backdrop / Esc does (leave it out only when there is nowhere to go back to)
function chooseMutator(after){
  let h=`<h2>${ic('scroll')}Phase ${G.phase} decree</h2><div class="sub">One rule for the whole phase. Each pays extra gold.</div>`;
  h+=`<div class="abils five">${Object.entries(MUTATORS).map(([k,m])=>`<button class="opt abil" data-k="${k}" style="--sc:${m.color}"><span class="abPic dcPic">${Array(m.twinBoss?2:1).fill(`<img src="${unitImg(m.foe)}" alt="">`).join('')}${ic(m.icon)}</span><i class="tag">+${Math.round(m.gold*100)}% ${ic('coin')}</i><span class="abTx"><b>${m.name}</b><small>${m.blurb}</small></span></button>`).join('')}</div>`;
  openModal(h,'parch');
  $('card').querySelectorAll('.opt').forEach(b=>b.onclick=()=>{ G.mutator=b.dataset.k; closeModal(); msg(`${MUTATORS[G.mutator].name} for Phase ${G.phase}: ${MUTATORS[G.mutator].blurb}`); after&&after(); });
}
// The Quest Board: one poster per faction (its boss over its land) and one tap to pick. Little text on purpose: the name, skulls for
// difficulty and the damage types that matter. The spoken label carries the rest.
function questLine(k){ return questText(k); }   // an optional line under the name (24 characters at most), such as the story this foe brings
function questPoster(k){
  const f=FACTIONS[k], A=FACTION_ART[k]||{}, sky=A.sky||['#8a6a48','#d9b98a'], d=f.difficulty||2, line=questLine(k), id='sky-'+k;
  const types=(l,c,a)=>a.length?`<span class="tg ${c}">${l}${a.map(x=>ic(DTYPES[x].icon)).join('')}</span>`:'';
  const say=[f.name, DIFFICULTY[d], line, f.weak.length&&'Weak to '+f.weak.join(', '), f.resist.length&&'Resists '+f.resist.join(', ')].filter(Boolean).join('. ');
  return `<button class="opt foe" data-k="${k}" aria-label="${esc(say)}">
    <span class="qArt"><svg class="qLand" viewBox="0 0 360 180" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><rect width="360" height="180" fill="url(#${id})"/>${A.poster||''}</svg><span class="qBoss">${bossSVG(k).replace('<svg','<svg preserveAspectRatio="xMaxYMax meet"')}</span></span>
    <span class="qTx"><b>${f.name.split(' ').map(w=>`<span>${w}</span>`).join(' ')}</b>${line?`<em>${esc(line)}</em>`:''}
      <span class="skulls">${[1,2,3].map(i=>`<i class="${i<=d?'on':''}">${ic('skull')}</i>`).join('')}</span>
      <span class="tags">${types('Weak','weak',f.weak)}${types('Resists','res',f.resist)}</span></span></button>`;
}
// Who are you? The start of a campaign: one tap on one of four faces picks the main character. after({uid, sp, look}).
function chooseHero(after, back, other){   // with stories on, each species is one of the four leads of the saga (LEADS_OF_WALK); `other` = new faces for them
  const saga=settings.scenes, L=Object.keys(SPECIES).map(sp=>{ const o=LEADS_OF_WALK[sp]; return { uid:newUid(), sp, look:saga?{ ...(other?newLook(sp):o.look), name:o.name }:newLook(sp) }; });
  openModal(`<h2>${ic('shield')}Who are you?</h2><div class="sub">This hero leads your story.</div><div class="faces">${L.map((m,i)=>{ const s=SPECIES[m.sp], [t]=s.trait.split(':');
    return `<button class="opt face" data-sp="${m.sp}" data-i="${i}" style="--sc:${s.color}" aria-label="${esc(`${s.name}. ${s.trait}`)}"><span class="fcArt">${portraitSVG({...m,cls:[]})}</span>${saga?`<b>${esc(m.look.name)}</b><small>${s.name}. ${t}</small><small>${esc(LEADS_OF_WALK[m.sp].say)}</small>`:`<b>${s.name}</b><small>${t}</small>`}</button>`; }).join('')}</div>
    <div class="row"><button id="fcNew">Other faces</button></div>`,'parch',back?{close:back}:{});
  $('card').querySelectorAll('.face').forEach(b=>b.onclick=()=>{ closeModal(); after(L[+b.dataset.i]); });
  $('fcNew').onclick=()=>chooseHero(after,back,true);
}
function chooseFaction(after, back){
  openModal(`<h2>${ic('shield')}The Quest Board</h2><div class="posters">${Object.keys(FACTIONS).map(questPoster).join('')}</div>`,'parch quest',back?{close:back}:{});
  $('card').querySelectorAll('.opt').forEach(b=>b.onclick=()=>{ G.faction=b.dataset.k; closeModal(); after&&after(); });
}
function chooseClass(t){
  const face=k=>portraitSVG({...t,cls:[k]},true).replace('viewBox="0 0 120 120"','viewBox="-13 3 146 84" preserveAspectRatio="xMidYMin slice"');   // head and shoulders, without the frame
  const h=`<h2>${ic('star')}Choose a class</h2><div class="sub">${t.look.name} reached Lv${t.level}.</div><div class="abils five">${Object.entries(CLASSES).map(([k,c])=>`<button class="opt abil" data-k="${k}" style="--sc:${c.color}"><span class="abPic clPic">${face(k)}</span><i class="tag">${ic(DTYPES[c.dtype].icon)} ${c.dtype}</i><span class="abTx"><b>${c.name}</b><small>${c.pick}</small></span></button>`).join('')}</div>`;
  openModal(h);
  $('card').querySelectorAll('.opt').forEach(b=>b.onclick=()=>{ t.cls=[b.dataset.k]; closeModal(); burst(t.x,t.y,CLASSES[t.cls[0]].color,16); describe(t); emit('classPick',{t}); saveGame(); pendingPick(); });
}
// Ability pick: up to four picture cards from abilityOffer(), one tap to choose. With swap (an owned ability's key) it is a free
// respec from the sheet between waves: the owned one is shown too, and the chosen card takes its place.
function abilityCard(k, now){ const a=ABILITIES[k], from=a.sp?SPECIES[a.sp]:CLASSES[a.cls];
  return `<button class="opt abil${now?' now':''}" data-k="${k}" style="--sc:${from.color}" aria-label="${esc(`${a.name}, ${from.name}${now?', known now':''}. ${a.blurb}`)}"><span class="abPic">${abilityArt(k)}<i>${from.name}</i></span><b>${a.name}</b><small>${a.blurb}</small>${now?'<em>Now</em>':''}</button>`; }
function chooseAbility(t, swap){
  const offer=abilityOffer(t,swap);
  if(!offer.length) return swap?openSheet(t):describe(t);
  openModal(`<h2>${ic('star')}${swap?`Swap ${ABILITIES[swap].name}`:'New ability'}</h2><div class="sub">${swap?'Free between waves.':`${t.look.name} reached Lv${t.level}. You can swap it later.`}</div>
    <div class="abils">${swap?abilityCard(swap,true):''}${offer.map(k=>abilityCard(k)).join('')}</div>`, '', swap?{close:()=>openSheet(t)}:{});
  $('card').querySelectorAll('.opt').forEach(b=>b.onclick=()=>{ const k=b.dataset.k;
    if(k===swap) return openSheet(t);
    if(swap){ t.abil[t.abil.indexOf(swap)]=k; saveGame(); msg(`${t.look.name} now has ${ABILITIES[k].name}.`); return openSheet(t); }
    t.abil.push(k); closeModal(); burst(t.x,t.y,'#ffffff',16); describe(t); saveGame(); pendingPick(); });
}
// Upgrade feedback on the sheet: the DPS plate under the portrait rolls to its new value, the gain floats up, sparks fly.
// Call after openSheet(t) has redrawn; `was` is the DPS before the upgrade.
let nodeAt=-1e3, sheetOf=null;
function rollNum(el, a, b, secs=0.6){
  if(!el) return; if(reducedMotion() || Math.round(a)===Math.round(b)){ el.textContent=Math.round(b); return; }
  const t0=performance.now(); el.textContent=Math.round(a);
  const step=()=>{ if(!el.isConnected) return; const p=(performance.now()-t0)/1000/secs; el.textContent=Math.round(a+(b-a)*easeOut(p)); if(p<1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function sheetSparks(el, col, n){
  if(reducedMotion() || !el) return; const r=el.getBoundingClientRect(), m=$('modal').getBoundingClientRect(), box=document.createElement('div');
  box.className='sparks'; box.style.cssText=`left:${r.left+r.width/2-m.left}px;top:${r.top+r.height/2-m.top}px`;
  box.innerHTML=Array.from({length:n},(_,i)=>{ const a=(i+Math.random()*0.8)/n*Math.PI*2, d=26+Math.random()*(20+n*1.6), s=3+Math.random()*4;
    return `<i style="--dx:${(Math.cos(a)*d).toFixed(0)}px;--dy:${(Math.sin(a)*d).toFixed(0)}px;width:${s}px;height:${s}px;background:${i%3?col:'#fff3c8'}"></i>`; }).join('');
  $('modal').appendChild(box); setTimeout(()=>box.remove(),750);
}
function sheetGain(t, was, txt){
  const now=dps(towerStats(t)), w=$('ptWrap'); if(!w) return;
  rollNum($('shDps'),was,now); rollNum($('paneStats').querySelector('.tile b'),was,now);
  const f=document.createElement('span'); f.className='shUp'; f.textContent=txt||`+${Math.max(1,Math.round(now-was))} DPS`;
  w.appendChild(f); w.classList.add('pop'); setTimeout(()=>f.remove(),1300);
}
// Character sheet (F32): Stats (numbers first, as tiles and chips), Growth (Ascension and the Potential board) and Look
// (cosmetics). sheetTab remembers the last one; a dot on Growth means something there can be bought now.
// The end of a path's row: buy the next node, or why not.
function pathBuy(t,r,nd,n){
  const R=POTENTIAL[r], c=POTENTIAL_COST[n], can=canBuyNode(t,r), word=n===1?'Follow':'Unlock';
  return !nd?`<div class="buy full">${ic('check')}</div>`:pathShut(t,r)?`<div class="buy shut">${ic('lock')}<small>${POTENTIAL_PATHS} chosen</small></div>`:n>=potOpen(t)?`<div class="buy shut">${ic('lock')}<small>${ASCENSION[n].name}</small></div>`
    :`<button class="buy${can?' can':''}" data-r="${r}"${can?'':' disabled'} aria-label="${word} ${R.name} ${n+1}: ${esc(nd.blurb)}">${can?word:`${t.ins|0}/${c}`}<small>${can?c:'Insight'}${can?ic('orb'):''}</small></button>`;
}
const potReady = t => boardOf(t).some(r=>canBuyNode(t,r));
let sheetTab='stats';
// Moving between heroes without leaving the sheet: a row of faces, a sideways swipe or the arrow keys. The tab and the scroll
// position stay, so the same numbers line up from hero to hero. A lesson keeps to its own hero.
const sheetMates = t => !lessonOn() && S.towers.length>1 && S.towers.includes(t) ? S.towers : [];
const sheetShown = () => !merge && $('card').classList.contains('sheet') && !$('modal').classList.contains('hidden');
const sheetParts = () => [$('card').querySelector('.sheetTop'), $('shBody')];
function flipSheet(t, dir){
  if(t===sheetOf) return;
  const top=$('shBody').scrollTop, inRow=document.activeElement?.closest?.('#shWho');
  S.selected=t; openSheet(t); $('shBody').scrollTop=top; if(inRow) $('shWho').querySelector('.sel').focus();
  if(!reducedMotion()) for(const e of sheetParts()) e.animate([{transform:`translateX(${dir*70}px)`,opacity:0},{transform:'none',opacity:1}],{duration:180,easing:'ease-out'});
}
function stepSheet(dir){ const L=sheetMates(sheetOf); if(L.length) flipSheet(L[(L.indexOf(sheetOf)+dir+L.length)%L.length],dir); }
const SWIPE = { slop:10, far:56, flick:24, speed:0.4 };   // px before it counts, px that turn the page, or a shorter flick at px per ms
let swipe=null, swipeEnd=-1e9;
$('card').addEventListener('pointerdown',e=>{ swipe=null;
  if(e.isPrimary && !e.button && sheetShown() && sheetMates(sheetOf).length && e.target.tagName!=='INPUT') swipe={id:e.pointerId,x:e.clientX,y:e.clientY,at:performance.now(),on:false}; });
$('card').addEventListener('pointermove',e=>{
  if(!swipe || e.pointerId!==swipe.id) return; const dx=e.clientX-swipe.x, dy=e.clientY-swipe.y;
  if(!swipe.on){ if(Math.hypot(dx,dy)<SWIPE.slop) return; if(Math.abs(dx)<Math.abs(dy)*1.3){ swipe=null; return; } swipe.on=true; $('card').setPointerCapture(e.pointerId); }
  for(const el of sheetParts()){ el.style.transform=`translateX(${dx*0.6}px)`; el.style.opacity=1-Math.min(0.6,Math.abs(dx)/260); } });
function swipeDone(e){
  if(!swipe || e.pointerId!==swipe.id) return; const {on,x,at}=swipe, dx=e.clientX-x; swipe=null; if(!on) return;
  swipeEnd=performance.now(); for(const el of sheetParts()) el.style.transform=el.style.opacity='';
  if(e.type==='pointerup' && (Math.abs(dx)>SWIPE.far || Math.abs(dx)>SWIPE.flick && Math.abs(dx)/(swipeEnd-at)>SWIPE.speed)) stepSheet(dx<0?1:-1);
}
$('card').addEventListener('pointerup',swipeDone); $('card').addEventListener('pointercancel',swipeDone);
$('modal').addEventListener('click',e=>{ if(performance.now()-swipeEnd<80){ e.stopImmediatePropagation(); e.preventDefault(); } },true);   // a swipe that ends on a button is not a tap
window.addEventListener('keydown',e=>{ if((e.key==='ArrowLeft'||e.key==='ArrowRight') && e.target.tagName!=='INPUT' && sheetShown()) stepSheet(e.key==='ArrowLeft'?-1:1); });
function openSheet(t, focus){ if(notHere()) return;
  if(focus) sheetTab='growth';   // Ascend and Potential live on the Growth tab (F32)
  const keep=sheetOf===t && !focus && !$('modal').classList.contains('hidden') && $('shBody') ? $('shBody').scrollTop : 0; sheetOf=t;   // an upgrade redraws in place
  const st=towerStats(t), sp=SPECIES[t.sp];
  const nextTier=RENOWN.tiers[tierIdx(t)+1];
  const legends=Object.entries(P.roster).filter(([u,L])=>L.sp===t.sp && u!==t.uid && !S.towers.some(o=>o.uid===u))
    .sort((a,b)=>b[1].renown-a[1].renown).slice(0,6);
  const sw=(key,cols)=>`<div class="sw" data-key="${key}">${cols.map(c=>`<span style="background:${c}" data-v="${c}" class="${t.look[key]===c?'on':''}"></span>`).join('')}</div>`;
  const dts=t.cls.length?[...new Set(t.cls.map(k=>CLASSES[k].dtype))]:['physical'];
  const cap=levelCap(t), rk=rankOf(t), nx=nextRank(t), lo=(t.rank|0)?ASCENSION[(t.rank|0)-1].cap+1:1;
  const up=t.level<cap?towerStats({...t, level:t.level+1, skip:[t]}):null;   // skip: a Cleric's copy must not bless itself
  const tile=(label,val,sub='')=>`<div class="tile"><small>${label}</small><b>${val}</b>${sub?`<i>${sub}</i>`:''}</div>`;
  const pips=Array.from({length:cap-lo+1},(_,i)=>{ const l=lo+i, u=l<=t.level?unlocks()[l]:pickAt(t,l);
    return `<span class="pip${l<=t.level?' on':''}" title="Lv${l}${u?': '+u+' pick':''}">${u==='class'?ic('fleur'):u==='ability'?ic('star'):l}</span>`; }).join('');
  const chips=[];
  if(st.crit) chips.push(['dice',`Crit ${Math.round(st.crit*100)}%`]);
  if(t.cls.some(k=>CLASSES[k].guard)) chips.push(['shield','Draws fire']);
  if(st.auraR) chips.push(['cross',`Heals ${Math.round(HERO_HP.aura*100)}%/s nearby`]);
  if(st.slow) chips.push(['snow',`Slows ${Math.round((1-st.slow)*100)}%`]);
  if(st.splash) chips.push(['boom',`Splash ${st.splash|0}`]);
  if(st.chain) chips.push(['bolt',`Chains to ${st.chain}`]);
  if(st.auraR) chips.push(['cross',`Aura +${Math.round(st.auraDmg*100)}% · r${st.auraR|0}`]);
  if(st.rally) chips.push(['flag',`Rally +${Math.round(st.rally*100)}% speed · r${st.rallyR|0}`]);
  if(st.rallied) chips.push(['drum',`Rallied +${Math.round(st.rallied*100)}% speed`]);
  if(st.study) chips.push(['book',`Skills charge ${Math.round(st.study*100)}% faster`]);
  if(st.far) chips.push(['bow',`Up to +${Math.round(st.far*100)}% from afar`]);
  if(st.opener) chips.push(['target',`x${1+st.opener} vs unhurt`]);
  if(st.mark) chips.push(['sparkle',`Marks foes +${Math.round(st.mark*100)}%`]);
  if(st.stun) chips.push(['stun',`Staggers ${+st.stun.toFixed(2)} s${st.quake?` · r${st.quake|0}`:''}`]);
  if(st.thorns) chips.push(['swords',`Strikes back ${Math.round(st.thorns*100)}%`]);
  if(st.ward) chips.push(['shield',`Takes ${Math.round(st.ward*100)}% less`]);
  if(st.draws && !t.cls.some(k=>CLASSES[k].guard)) chips.push(['shield','Draws fire']);
  if(st.again && st.crit) chips.push(['clover',`Crits repeat ${Math.round(againP(st)*100)}%`]);
  if(st.exploit) chips.push(['dagger',`+${Math.round(st.exploit*100)}% vs slowed or stopped`]);
  if(st.opener) chips.push(['bow',`+${Math.round(st.opener*100)}% vs unhurt`]);
  if(st.critX) chips.push(['burst',`Crits deal x${+(2+st.critX).toFixed(2)}`]);
  if(st.finish) chips.push(['skull',`Fells foes under ${Math.round(st.finish*100)}% HP`]);
  if(st.hidden) chips.push(['eye','Struck last']);
  if(st.pierce) chips.push(['pick',`Ignores ${st.pierce} armor`]);
  if(st.blessed) chips.push(['sun',`Blessed +${Math.round(st.blessed*100)}%`]);
  if(st.sees) chips.push(['eye','Sees invisible']);
  for(const k of st.terrain||[]) chips.push([k==='hill'?'peak':'sun',`${TERRAIN_KINDS[k].name}: ${TERRAIN_KINDS[k].blurb}`]);
  for(const [k,m] of Object.entries(st.traitMul||{})) chips.push([TRAITS[k]?.icon||'star',`x${m} vs ${(TRAITS[k]?.name||k).toLowerCase()}`]);
  const respec=canRespec(t);
  const perk=MULTICLASS_PERKS[perkOf(t)];
  const abilRows=[...(perk?[`<div class="li"><b>${ic('star')} ${perk.name}</b><span>${perk.blurb} Multiclass perk.</span></div>`]:[]), ...t.abil.map(k=>`<div class="li ab"><span class="abPic">${abilityArt(k)}</span><div><b>${ABILITIES[k].name}</b><span>${ABILITIES[k].blurb}</span></div>${respec?`<button class="swap" data-ab="${k}">Swap</button>`:''}</div>`),
    ...Object.entries(unlocks()).filter(([l])=>+l>t.level && pickAt(t,+l)==='ability').map(([l])=>`<div class="li dim"><b>Lv${l}</b><span>Ability pick</span></div>`)];
  const rec=battleSummary('r'), mine=rec.cols.filter(k=>t.tally?.r[k]>0);   // what this hero did in the region so far
  const recTiles=mine.map(k=>tile(BATTLE_STATS[k].name,statText(k,t.tally.r[k]),`${Math.round(t.tally.r[k]/rec.total[k]*100)}% of the party`));
  const skillRows=t.cls.filter(k=>SKILLS[k]).map(k=>{ const sk=SKILLS[k], c=t.charge?.[k]||0;
    return `<div class="li"><b>${ic(sk.icon)} ${sk.name}</b><span>${sk.blurb}</span><div class="charge"><div class="bar"><i style="width:${Math.min(100,c/sk.need*100)}%;background:${CLASSES[k].color}"></i></div><em>${c>=sk.need?'Ready':`${c}/${sk.need}`}</em></div></div>`; });
  const tgt=TARGETING[t.target]||TARGETING.first;
  const statsPane=`
    <div class="tiles">
      ${tile('DPS',dps(st).toFixed(0),up?`Lv${t.level+1}: ${dps(up).toFixed(0)}`:nx?'at level cap':'max level')}
      ${tile('Per hit',st.dmg.toFixed(0),`${(1/st.rate).toFixed(1)} hits/s`)}
      ${tile('Range',st.range|0,up?`Lv${t.level+1}: ${up.range|0}`:'')}
      ${tile('Health',Math.round(st.hp),up?`Lv${t.level+1}: ${Math.round(up.hp)}`:'')}
      ${tile('Damage',dts.map(d=>ic(DTYPES[d].icon)).join(''),dts.join(', '))}
      ${tile('Targets',tgt.name,tgt.blurb)}
    </div>
    ${chips.length?`<div class="chips">${chips.map(([i,l])=>`<span>${ic(i)} ${l}</span>`).join('')}</div>`:''}
    <div class="sec">${sp.name} gift</div><div class="li"><span>${sp.trait}</span></div>${(t.kin||[]).map(k=>`<div class="li"><b>${SPECIES[k].name} blood</b><span>${SPECIES[k].kin.blurb[0].toUpperCase()+SPECIES[k].kin.blurb.slice(1)}.</span></div>`).join('')}
    ${mine.length?`<div class="sec">This region</div><div class="tiles">${recTiles.join('')}</div><button id="shBattle">${ic('chart')}Compare the party</button>`:''}
    <div class="sec">Class</div>
    <div class="chips">${t.cls.length?t.cls.map(k=>`<span style="border-color:${CLASSES[k].color}"><i class="dot" style="background:${CLASSES[k].color}"></i>${CLASSES[k].name} ${ic(DTYPES[CLASSES[k].dtype].icon)}</span>`).join(''):'<span class="dim">Picks a class at Lv3</span>'}</div>
    <div class="sec">Abilities</div>${abilRows.join('')||'<div class="li dim"><span>None</span></div>'}
    ${skillRows.length?`<div class="sec">Skills</div><div class="set"><span>${isAuto(t)?'Uses them when it counts':'You tap the bubble on the map'}</span><div class="sw" id="shAuto"><button data-v="1" class="${isAuto(t)?'sel':''}">Auto</button><button data-v="" class="${isAuto(t)?'':'sel'}">Manual</button></div></div>${skillRows.join('')}<div class="li"><b>${ic(sp.twist.icon)} ${sp.twist.name}</b><span>${sp.twist.blurb}</span></div>`:''}
    ${togetherRow(t)}${(t.deeds||[]).length?`<div class="sec">Their story</div><div class="deeds">${t.deeds.map(d=>`<div${d.burn?' class="burnt"':''}>${ic(DEEDS[d.k].icon)}<span>${esc(deedText(d))}${d.by?`<small>as ${esc(d.by)} tells it</small>`:''}</span></div>`).join('')}${t.downs?`<div>${ic('stun')}<span>Knocked down ${times(t.downs)}</span></div>`:''}</div>`:''}`;
  const needs=ascNeeds(t), miss=needs.find(n=>n.have<n.need), ready=ascReady(t);
  const needTxt=flatRules()?'Campaign heroes only':!miss?'':miss.k==='level'?`Train ${miss.need-miss.have} more level${miss.need-miss.have>1?'s':''} first`:`Needs ${miss.need-miss.have} more ${ic(miss.icon)}`;
  const gain=(label,a,b)=>`<div class="gain"><small>${label}</small><span>${a}</span><i></i><b>${b}</b></div>`;
  const mineP=followed(t), oldP=fromBefore(t), left=Math.max(0,POTENTIAL_PATHS-mineP.length);
  const growthPane=`
    <div class="asc">
      <div class="ranks">${ASCENSION.map((r,i)=>`<div class="rk${i<(t.rank|0)?' done':i===(t.rank|0)?' now':i===(t.rank|0)+1?' next':''}" style="--rc:${r.color}"><span>${i<=(t.rank|0)?ic('star'):ic('lock')}</span><b>${r.name}</b></div>`).join('')}</div>
      ${nx?`<div class="ascCard" style="--rc:${nx.color}"><div class="ascT">Next rank: <b>${nx.name}</b>${G.side?'':`<button id="shHow">How it works</button>`}</div>
        <div class="gains">${gain('Level cap',cap,nx.cap)}${gain(`DPS at Lv${nx.cap}`,dps(st).toFixed(0),dps(towerStats({...t, rank:(t.rank|0)+1, level:nx.cap, skip:[t]})).toFixed(0))}${gain('Path nodes',potOpen(t),potOpen(t)+1)}</div>
        <div class="needs">${needs.map(n=>`<div class="need${n.have>=n.need?' ok':''}"><span>${ic(n.icon)}${n.name}</span><div class="bar"><i style="width:${n.need?Math.min(100,n.have/n.need*100):100}%"></i></div><em>${n.short?`${n.need?`${n.need} + `:''}${n.short} for ${sigilPrice(n.short)}${ic('coin')}`:n.have>=n.need&&n.k!=='level'?n.need:`${n.have}/${n.need}`}</em>${n.have>=n.need?ic('check'):'<u></u>'}</div>`).join('')}</div>
        <button id="shAscend"${ready?' class="pri"':' class="wait" disabled'}>${ready?`${ic('sigil')}Ascend to ${nx.name}`:needTxt}</button>
        ${sigilsShort(t)?`<div class="hint">Missing sigils can be paid in gold. The next one costs ${sigilPrice(1)}${ic('coin')}, and each one after it ${SIGIL_PRICE.step} more. Regions give ${SIGIL_GAIN.region}, strongholds ${SIGIL_GAIN.region+SIGIL_GAIN.stronghold}.</div>`:!flatRules()&&(G.sigils|0)<nx.sigils?`<div class="hint">Earn sigils by clearing regions (+${SIGIL_GAIN.region}), Heroic laurels (+${SIGIL_GAIN.laurel}) and strongholds (+${SIGIL_GAIN.stronghold}).</div>`:''}</div>`
      :`<div class="ascCard" style="--rc:${rk.color}"><div class="ascT"><b>${rk.name}</b>, the highest rank</div><div class="hint">${rk.form||''}</div></div>`}</div>
    <div class="sec potH"><span>Paths <em>${mineP.length} of ${POTENTIAL_PATHS}</em></span><span class="ins">${ic('orb')}<b>${t.ins|0}</b> Insight</span></div>
    <div class="hint potRule">${yearOn()?`Insight is how clearly ${esc(t.look.name)} hears the thrum. A path is where it leads. `:''}${left?`${left===POTENTIAL_PATHS?'Two paths':'One more path'} can go past the first node. Try any of them first.`:'Both paths are chosen.'} ${mineP.length?'Leave one between waves to change it: all its Insight comes back.':''}</div>
    <div class="pot">${boardOf(t).map(r=>{ const R=POTENTIAL[r], n=t.pot?.[r]||0, nd=R.nodes[n], shut=pathShut(t,r), mine=mineP.includes(r), old=oldP.includes(r), now=n?pathNow(t,r,st):'';
      return `<div class="route${mine?' mine':shut&&!old?' dim':''}" style="--rc:${R.color}"><div class="rt"><b>${ic(R.icon)} ${R.name}${R.sp?` <em>${SPECIES[R.sp].name}</em>`:''}${old?' <em>from before</em>':''}</b>${now?`<span class="now">${now[0].toUpperCase()+now.slice(1)}</span>`:''}${nd&&!shut?`<span>${n?'Next: ':''}${nd.blurb.replace(/^Capstone: ./,x=>n?x.slice(10):x.slice(10).toUpperCase())}</span>`:''}
        <div class="nodes">${R.nodes.map((_,i)=>`<i class="node${i<n?' on':i===n&&!shut&&n<potOpen(t)?' open':''}${i===R.nodes.length-1?' cap':''}"></i>`).join('')}</div>${mine||old?`<button class="leave" data-r="${r}"${S.waveActive?' disabled':''}>Leave this path</button>`:''}</div>
        ${pathBuy(t,r,nd,n)}</div>`; }).join('')}</div>
    <div class="hint" id="potTip">Heroes earn Insight by fighting: kills (+${INSIGHT.kill}), bosses (+${INSIGHT.boss}), waves (+${INSIGHT.wave}), regions (+${INSIGHT.region}).</div>`;
  const extra=joined(t), pair=lookPair(t), regalia=extra.length?`
    <div id="regalia" aria-label="${esc(t.look.name)} in full regalia"></div><div class="regRows">
      <div style="--rc:${CLASSES[pair.split('+')[0]].color}"><b>${MULTICLASS_NAMES[pair]}</b><span>outfit and headgear</span></div>
      ${extra.map((k,i)=>`<div style="--rc:${CLASSES[k].color}"><b>${CLASSES[k].name}</b><span>${REGALIA[k][i?'crown':'gain']}</span></div>`).join('')}</div>
    ${t.cls.length<Object.keys(CLASSES).length?`<div class="hint">${t.cls.length===3?`A fourth class makes a ${MULTI_4}, with something greater behind them.`:'The fifth class adds its own on top.'}</div>`:''}`:'';
  const lookPane=`${regalia}
    <div class="lbl">Skin</div>${sw('skin',LOOKS.skin)}
    <div class="lbl">Hair</div>${sw('hair',LOOKS.hair)}
    <div class="lbl">Hair style</div><div class="sw" id="styles">${LOOKS.style.map(s=>`<button data-v="${s}" class="${t.look.style===s?'sel':''}">${s}</button>`).join('')}</div>
    <div class="lbl">Eyes</div>${sw('eyes',LOOKS.eyes)}
    <div class="lbl">Cloak</div>${sw('cloak',LOOKS.cloak)}
    <div class="sw" data-key="cloak">${lockedCloaks().map(o=>cloakOpen(t,o.c)
      ?`<span style="background:${o.c}" data-v="${o.c}" class="${t.look.cloak===o.c?'on':''}" title="${o.title}"></span>`
      :`<span class="lock" style="background:${o.c}" title="Unlocks with ${o.need}">${ic('lock')}</span>`).join('')}</div>
    ${legends.length&&!(t.renown>0)?`<div class="lbl">Take up a legend's name (Hall of Legends)</div><div class="sw" id="legends">${legends.map(([u,L])=>
      `<button data-u="${u}">${L.name} · ${L.renown} ${ic('medal')}</button>`).join('')}</div>`:''}`;
  const mates=sheetMates(t);
  openModal(`${mates.length?`<div id="shWho">${mates.map((h,i)=>`<button data-i="${i}" class="${h===t?'sel':''}"${h===t?' aria-current="true"':''} aria-label="${esc(h.look.name)}, level ${h.level}">${portraitSVG(h)}<b>${h.level}</b>${ascReady(h)||potReady(h)?'<i class="dotNew"></i>':''}</button>`).join('')}</div>`:''}
    <div class="sheetTop"><div id="ptWrap" style="--rc:${rk.color}"><div id="portrait"></div>${extra.length?`<button id="shWide" aria-label="See the full look">${ic('eye')}</button>`:''}<div class="plate"><b id="shDps">${dps(st).toFixed(0)}</b> DPS</div></div>
      <div style="flex:1;min-width:0"><input id="nm" maxlength="16" value="${t.look.name}">
      <div class="shName">${isMC(t)?ic('flag'):''}${towerName(t)}${isMC(t)?' · Your hero':''}</div>
      <div class="pips">${pips}<span class="lv">Lv${t.level}/${cap}</span></div>
      <span class="rankChip" style="border-color:${rk.color};color:${rk.color}">${ic('sigil')}${rk.name}</span>
      <div class="sub" style="margin:4px 0 0;text-align:left">${ic('medal')} <b>${renownTier(t).title}</b> · ${t.renown||0} renown${nextTier?` · ${nextTier.title} at ${nextTier.at}`:''}</div></div></div>
    <div class="tabs"><button data-tab="stats">${ic('chart')}Stats</button><button data-tab="growth">${ic('sigil')}Growth${ascReady(t)||potReady(t)?'<i class="dotNew"></i>':''}</button><button data-tab="look">${ic('palette')}Look</button></div>
    <div id="shBody"><div id="paneStats">${statsPane}</div><div id="paneGrowth">${growthPane}</div><div id="paneLook">${lookPane}</div></div>
    <div class="row">
      <button id="shTrain"${t.level>=cap&&!nx||S.state!=='play'&&S.state!=='cleared'&&S.state!=='world'?' disabled':''}>${t.level>=cap?(nx?`${ic('sigil')}Ascend`:'Max level'):`Train<small class="bsub">${upCost(t)}${ic('coin')}${pickAt(t,t.level+1)?ic('star'):''}</small>`}</button>
      <button id="shAim">${ic('target')}${tgt.name}</button><button id="shClose" class="pri">Done</button></div>`, 'sheet', {close:()=>{ closeModal(); describe(t); }});
  const tabs=()=>{ $('card').querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('sel',b.dataset.tab===sheetTab));
    $('paneStats').classList.toggle('hidden',sheetTab!=='stats'); $('paneGrowth').classList.toggle('hidden',sheetTab!=='growth'); $('paneLook').classList.toggle('hidden',sheetTab!=='look'); };
  $('card').querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{ sheetTab=b.dataset.tab; tabs(); $('shBody').scrollTop=0; }); tabs(); $('shBody').scrollTop=keep;
  const redraw=()=>{ $('portrait').innerHTML=portraitSVG(t); if($('regalia')) $('regalia').innerHTML=portraitSVG(t,'wide'); }; redraw();
  if($('shWide')) $('shWide').onclick=()=>{ sheetTab='look'; tabs(); $('shBody').scrollTop=0; };
  $('card').querySelectorAll('#shWho button').forEach(b=>b.onclick=()=>{ const h=mates[+b.dataset.i]; flipSheet(h,mates.indexOf(h)>mates.indexOf(t)?1:-1); });
  $('nm').oninput=e=>{ t.look.name=e.target.value.trim()||t.look.name; };
  $('card').querySelectorAll('.sw[data-key]').forEach(row=>row.querySelectorAll('span[data-v]').forEach(s=>s.onclick=()=>{
    t.look[row.dataset.key]=s.dataset.v;
    $('card').querySelectorAll(`.sw[data-key="${row.dataset.key}"] span`).forEach(o=>o.classList.toggle('on',o===s)); redraw(); }));
  $('card').querySelectorAll('#legends button').forEach(b=>b.onclick=()=>{   // a fresh hero takes up a fallen legend's name, look and renown
    const L=P.roster[b.dataset.u]; if(!L) return;
    t.uid=b.dataset.u; t.look={...newLook(t.sp), ...L.look}; t.renown=L.renown;
    msg(`${L.name} returns to the field (${renownTier(t).title}).`); openSheet(t); });
  $('styles').querySelectorAll('button').forEach(b=>b.onclick=()=>{ t.look.style=b.dataset.v;
    $('styles').querySelectorAll('button').forEach(o=>o.classList.toggle('sel',o===b)); redraw(); });
  $('shTrain').onclick=()=>{ const lv=t.level, was=dps(towerStats(t)); train(t); if(t.level===lv || !$('shClose')) return;
    openSheet(t); sheetGain(t,was); sheetSparks($('ptWrap'),'#ffd27a',t.level>=cap?30:14); $('card').querySelectorAll('.pip')[t.level-lo]?.classList.add('pop'); };   // a class or ability pick replaces the sheet
  if($('shHow')) $('shHow').onclick=()=>openGuide('ascend',{back:()=>openSheet(t,'asc')});
  if($('shBattle')) $('shBattle').onclick=()=>openBattle('r',()=>openSheet(t));
  $('shAim').onclick=()=>{ $('bAim').onclick(); openSheet(t); };
  $('card').querySelectorAll('button.swap').forEach(b=>b.onclick=()=>chooseAbility(t,b.dataset.ab));
  if($('shAscend')) $('shAscend').onclick=()=>{ if(ascend(t)) openSheet(t,'asc'); };   // the scene plays over the redrawn sheet
  emit('sheet',{t});
  if(focus) (focus==='pot'?$('card').querySelector('.pot'):$('shAscend'))?.scrollIntoView({block:'nearest'});
  $('card').querySelectorAll('.pot button.leave').forEach(b=>b.onclick=()=>{ if(performance.now()-nodeAt<280) return; nodeAt=performance.now(); const r=b.dataset.r, i=t.ins|0, ok=leavePath(t,r); openSheet(t); setRich($('potTip'),ok===true?`${t.look.name} left ${POTENTIAL[r].name}. +${t.ins-i}{orb} back.`:ok); });
  $('card').querySelectorAll('.pot button.buy').forEach(b=>b.onclick=()=>{   // one tap unlocks; the pause stops a double tap buying two
    if(performance.now()-nodeAt<280) return;
    const r=b.dataset.r, i=t.pot?.[r]||0, was=dps(towerStats(t)), ok=buyNode(t,r); if(ok!==true){ setRich($('potTip'),ok); return; }
    nodeAt=performance.now(); openSheet(t);
    const nd=$('card').querySelectorAll('.pot .route')[boardOf(t).indexOf(r)].querySelectorAll('.node')[i], big=i===POTENTIAL[r].nodes.length-1;
    nd.classList.add('pop'); sheetSparks(nd,POTENTIAL[r].color,big?26:12); sheetGain(t,was,big?`${POTENTIAL[r].name} mastered!`:POTENTIAL[r].nodes[i].blurb.split(',')[0]); });
  $('card').querySelectorAll('#shAuto button').forEach(b=>b.onclick=()=>{ t.auto=!!b.dataset.v; saveGame(); openSheet(t); });
  $('shClose').onclick=()=>{ closeModal(); describe(t); };
}

function openSettings(){
  const chips=(key,opts)=>`<div class="sw" data-set="${key}">${opts.map(([v,l])=>`<button data-v="${v}" class="${String(settings[key])===String(v)?'sel':''}">${l}</button>`).join('')}</div>`;
  openModal(`<h2>${ic('gear')}Settings</h2><div class="sub">Saved on this device.</div>
    <div class="set"><span>Sound</span>${chips('muted',[[false,ic('sound')+'On'],[true,ic('mute')+'Off']])}</div>
    <div class="set"><span>Volume</span><input id="setVol" type="range" min="0" max="1" step="0.05" value="${settings.volume}"></div>
    <div class="set"><span>Music</span>${chips('music',[[true,'On'],[false,'Off']])}</div>
    <div class="set"><span>Battle sounds<small>Shots, hits, falling foes, rocks and kegs.</small></span>${chips('battleSounds',[[true,'On'],[false,'Off']])}</div>
    <div class="set"><span>Motion<small>Reduced: no screen shake, no popping words or tumbling dice, no pulsing glows.${osReduced()?' Your device asks for reduced motion.':''}</small></span>${chips('motion',[['auto','Auto'],['full','Full'],['reduce','Reduced']])}</div>
    <div class="set"><span>Story scenes<small>The campaign story: villains, campfires and choices. Off plays without a story.</small></span>${chips('scenes',[[true,'On'],[false,'Off']])}</div>
    <div class="set"><span>Damage icons on the map<small>${Object.keys(DTYPES).map(dtText).join(' ')}, beside each classed hero.</small></span>${chips('icons',[[true,'On'],[false,'Off']])}</div>
    <div class="set"><span>Large text</span>${chips('bigText',[[false,'Off'],[true,'On']])}</div>
    <div class="set"><span>Auto-start waves<small>The next wave starts ${PACING.autoDelay} s after one is cleared. Tap the wave button to go sooner.</small></span>${chips('autoWave',[[false,'Off'],[true,'On']])}</div>
    <div class="set"><span>Hero skills<small>Auto: heroes use a charged skill when it counts. Manual: you tap the bubble over them. Each hero's sheet has its own switch.</small></span>${chips('autoSkills',[[true,'Auto'],[false,'Manual']])}</div>
    <div class="set"><span>Speed<small>Also on the Speed button.</small></span>${chips('speed',[[1,'1x'],[2,'2x'],[3,'3x']])}</div>
    <div class="set"><span>Play stats<small>${(()=>{ const v=Object.values(P.stats.regions); return v.length?`${v.reduce((a,r)=>a+r.tries,0)} region attempts, ${v.reduce((a,r)=>a+r.clears,0)} cleared. Kept on this device only.`:'Nothing recorded yet. Kept on this device only.'; })()}</small></span><button id="setStats">${ic('chart')}Export</button></div>
    <div class="set"><span>Save code<small>Back up your progress or move it to another device.</small></span><button id="setCode">${ic('scroll')}Open</button></div>
    <div class="set"><span>What's new<small>Changes to the game, by topic.</small></span><button id="setNews">${ic('scroll')}Open</button></div>
    <div class="sub" style="margin-top:10px">Keys: 1-4 pick a hero card · F forts · Space starts or calls the wave · Esc cancels · M mutes</div>
    <div class="row"><button id="setClose" class="pri">Done</button></div>`,'parch',{close:true});
  $('card').querySelector('[data-set="speed"]').querySelectorAll('button').forEach(b=>b.classList.toggle('sel',+b.dataset.v===G.speed));
  $('card').querySelectorAll('.sw[data-set]').forEach(row=>row.querySelectorAll('button').forEach(b=>b.onclick=()=>{
    const k=row.dataset.set, v=b.dataset.v, val=v==='true'?true:v==='false'?false:isNaN(+v)?v:+v;
    if(k==='speed') G.speed=val; else { settings[k]=val; saveSettings(); }
    if(k==='autoSkills'){ for(const t of S.towers) delete t.auto; if(G.started) saveGame(); }   // the setting speaks for everybody again
    row.querySelectorAll('button').forEach(o=>o.classList.toggle('sel',o===b)); }));
  $('setVol').oninput=e=>{ settings.volume=+e.target.value; if(settings.muted && settings.volume>0){ settings.muted=false;
    $('card').querySelectorAll('[data-set="muted"] button').forEach(o=>o.classList.toggle('sel',o.dataset.v==='false')); } saveSettings(); };
  $('setVol').onchange=()=>{ audio.last.coin=-1; sfx('coin'); };
  $('setClose').onclick=closeModal;
  $('setStats').onclick=exportStats;
  $('setCode').onclick=openSaveCode;
  $('setNews').onclick=()=>openNews(openSettings);
}
$('hSet').onclick=openSettings;
$('hDaily').onclick=openDaily;
$('hExp').onclick=openExpedition;

// ===================== UI =====================
const buildCard = k => `<span class="dot" style="background:${SPECIES[k].color}"></span>${SPECIES[k].name}<br><span class="pc">${SPECIES[k].cost}</span><span class="coin">${ic('coin')}</span>`;
const buildBtns={}; let cardDrag=null;
for(const [k,s] of Object.entries(SPECIES)){
  const b=document.createElement('button');
  b.innerHTML=buildCard(k); b.dataset.sp=k;
  b.onclick=()=>{ if(S.placing && G.build===k) cancelMode(); else pickCard(k); };   // tap the lit card again to put it down
  b.addEventListener('pointerdown',ev=>{ if(ev.isPrimary && ev.button===0 && !S.paused) cardDrag={k, x:ev.clientX, y:ev.clientY, touch:ev.pointerType!=='mouse', on:false}; });
  $('build').appendChild(b); buildBtns[k]=b;
}
function pickCard(k){   // hold a hero card: the next tap on the map (or the end of the drag) posts it
    const s=SPECIES[k]; if(cardShut(k)) return;
    if(mcWaiting() && k!==G.mc.sp) return msg(`First post ${G.mc.look.name}: tap the ${SPECIES[G.mc.sp].name} card`);
    if(S.onlySp && k!==S.onlySp) return msg(`Only ${SPECIES[S.onlySp].name}s answer the call today`);
    if(partyFull()) return msg(partyFullSays());
    cancelMode(true); S.selected=null; G.build=k; S.placing=true;
    msg(yearCtx()?`Tap beside the road to post ${yearName(yearFour()[k].id)}.`:`Tap the map to post ${/^[AEIOU]/.test(s.name)?'an':'a'} ${s.name} ({close} or Esc cancels). ${s.trait}`); return true;
}
// Fortification cards share the build row: the Forts button swaps hero cards for trap cards and back (S.bar, fortRow() in muster.js).
const fortBtns={};
for(const [k,f] of Object.entries(FORTS)){
  const b=document.createElement('button');
  b.innerHTML=`${f.name}<br>${ic(f.icon)} <span class="pc"></span><span class="coin">${ic('coin')}</span>`; b.title=f.blurb;
  b.onclick=()=>{
    if(S.fortPlacing===k) return cancelMode();
    cancelMode(true); S.selected=null; S.fortPlacing=k;
    if(f.beside) return msg(`Tap beside the road. ${f.blurb}`);
    msg(`Tap the road to build a ${f.name} for ${fortCost(k)}{coin} ({close} or Esc cancels). ${f.blurb} Lasts this region; flyers pass over.`); };
  if(f.beside) b.addEventListener('pointerdown',ev=>{ if(ev.isPrimary && ev.button===0 && !S.paused) cardDrag={k, fort:true, x:ev.clientX, y:ev.clientY, touch:ev.pointerType!=='mouse', on:false}; });   // like a hero card, it can be dragged onto the map
  $('forts').appendChild(b); fortBtns[k]=b;
}
$('bForts').onclick=()=>{ cancelMode(true); newsClose(); S.bar=fortRow()?'other':'pieces'; msg(fortRow()?`{anvil} ${S.forts.length} of ${FORT_MAX} on the road${runesOpen()?`, {runestone} ${S.runes.length} of ${runeMax()} beside it`:''}`:barSays()); };
function refreshBuildCosts(){ for(const [k,b] of Object.entries(buildBtns)) b.querySelector('.pc').textContent=placeCost(k); }
// Leave whatever mode the map is in (placing, moving, multiclass, aiming a power); with no mode, drop the selection.
// quiet = switching straight into another mode, so no message.
function cancelMode(quiet){
  const was=S.placing?'Placing':S.fortPlacing?FORTS[S.fortPlacing].name:S.drag||S.moveMode?'Move':S.aim?powersNow()[S.aim].name:null;
  if(!was && !quiet){ if(S.selected){ S.selected=null; msg(barSays()); } return; }
  S.placing=false; S.fortPlacing=null; S.hover=null; S.moveMode=false; S.drag=null; S.runeDrag=null; S.aim=null; S.aimAt=null;
  if(!quiet) msg(`${was} cancelled`);
}
const barSays = () => barHome() ? 'Tap a hero to train, or build below' : 'Pick a hero card to post a hero, or tap a hero to train it';
refreshBuildCosts();
$('bUp').onclick=()=>{ if(S.selected) train(S.selected); };
$('bDesel').onclick=()=>{ cancelMode(true); S.selected=null; msg(barSays()); };
$('bFuse').onclick=()=>{ if(S.selected) openPartners(S.selected); };
$('bSheet').onclick=()=>{ if(S.selected) openSheet(S.selected); };
$('bSell').onclick=()=>{ if(S.selected) askDismiss(S.selected); };
// A hero leaves only through this window: who goes, what comes back, and a Confirm button.
function askDismiss(t){
  if(t.who) return msg(`${t.look.name} is not going anywhere.`);
  if(isMC(t)) return msg(`This is ${t.look.name}'s story. They can't be dismissed.`);
  const sig=G.side?0:sigilsSpent(t), n=esc(t.look.name);
  openModal(`<h2>Dismiss ${n}?</h2><div class="mcPair offer"><div class="mcH sel"><span class="pv">${portraitSVG(t)}</span><small>${towerName(t)} Lv${t.level}</small></div></div>
    <div class="pay"><span>You get back</span><span>${sellVal(t)}${ic('coin')}</span>${sig?`<span>${sig}${ic('sigil')}</span>`:''}</div>
    <div class="sub">${n} leaves for good.</div>
    <div class="row"><button id="dsKeep">Keep ${n}</button><button id="dsGo" class="bad">Confirm</button></div>`,'parch',{close:true});
  $('dsKeep').onclick=closeModal;
  $('dsGo').onclick=()=>{ closeModal(); if(S.towers.includes(t)) dismiss(t); };
}
function dismiss(t){
  S.gold+=sellVal(t); if(!G.side) G.sigils=(G.sigils|0)+sigilsSpent(t);   // sigils are never lost
  S.towers=S.towers.filter(x=>x!==t); S.selected=null; S.moveMode=false; }
$('bHeroic').onclick=()=>{ if(canHeroic()) startHeroic(); };
$('bWave').onclick=()=>{
  if(S.stand?.down) return standUp();
  if(questOn() && S.state==='done') G.side.won?questCard(questOf(),G.side.pay):leaveQuest();
  else if(G.side && S.state==='done') G.side.mode==='expedition' && !G.side.done ? expeditionNext() : leaveSide();
  else if(G.side && S.state==='lost') SIDE[G.side.mode].retry();
  else if(S.state==='lost' && S.heroic) endHeroic();
  else if(S.state==='lost') openBroke(()=>loadRegion(S.regionIdx,S.start,S.map));
  else if(S.state==='cleared'||S.state==='world') openWorldMap();
  else if(!newsHoldsEarly()) startWave();
};
$('bStars').onclick=()=>openCamp(closeModal);
$('bNext').onclick=()=>{ if(S.state==='cleared'||S.state==='world') marchOn(); else if(S.state==='done') $('bWave').click(); };
$('bMove').onclick=()=>{ if(!S.selected||S.waveActive) return;
  S.moveMode=!S.moveMode; S.placing=false; S.hover=null;
  msg(S.moveMode?`Tap where ${S.selected.look.name} should stand. You can also drag any hero.`:'Move cancelled'); };
$('bAim').onclick=()=>{ const t=S.selected; if(!t) return;
  const ks=Object.keys(TARGETING); t.target=ks[(ks.indexOf(t.target)+1)%ks.length];
  aimSaid=performance.now()+3000; msgUntil=0; saveGame(); };   // the plate says what the choice means
$('bSpeed').onclick=()=>{ G.speed=G.speed===1?2:G.speed===2?3:1; };

// The selected hero's plate, in place of the message line: level, name and class, DPS, and the target button beside it.
// A message covers it for as long as it takes to read, or for as long as the mode it explains lasts.
let aimSaid=0;
function fitMsg(row,t){   // as large as fits in the row's one height; a long message first borrows the target button's room
  const el=$('msg'), try1=S=>S.some(s=>{ el.style.fontSize=`var(--t${s})`; return el.offsetHeight<=32; });
  if(try1([6,5,4]) || !t && try1([3,2,1])) return; if(t){ row.classList.add('wide'); try1([6,5,4,3,2,1]); }
}
function describe(t){ msgUntil=0; }
function renderPlate(t){
  const put=(id,h)=>{ const e=$(id); if(e._h!==h){ e._h=h; e.innerHTML=h; } };
  const now=performance.now(), row=$('msgRow'), say=!t || now<msgUntil || S.moveMode || !!S.drag || !!S.aim;
  $('msg').classList.toggle('hidden',!say); $('plate').classList.toggle('hidden',say); $('bAim').classList.toggle('hidden',!t);
  const k=say?[$('msg').textContent,!!t,row.clientWidth,settings.bigText].join('|'):''; if(row._k!==k){ row._k=k; row.classList.remove('wide'); if(k) fitMsg(row,t); }
  if(!t) return;
  const tg=TARGETING[t.target]||TARGETING.first, lv=$('plLv'), told=now<aimSaid, key=`${t.uid}|${t.level}`;
  put('bAim',`${ic('target')}<span><small>Attacks</small>${tg.name}</span>`);
  if(say) return;
  if(lv._k!==key){ lv.classList.toggle('up',!!lv._k && lv._k.split('|')[0]===t.uid); lv._k=key; lv.innerHTML=`<small>Lv</small>${t.level}`; }
  lv.style.setProperty('--rc',(t.rank|0)?rankOf(t).color:'#ffd84a');
  $('plWho').classList.toggle('say',told);
  const nm=t.look.name; put('plWho',`<b>${esc(nm.length>10?nm.split(' ')[0]:nm)}</b>${told?`<small>${tg.blurb}</small>`:''}`);
  put('plDps',`<b>${shortNum(Math.round(dps(towerStats(t))))}</b><small>DPS</small>`);
}

// A tap acts on release. A press that moves more than DRAG.slop px is a drag: on a hero it picks the hero up (S.drag),
// anywhere else it pans a map bigger than the screen.
// S.drag = {t, kind, x, y, spot, over}: kind 'move' between waves, 'merge' during one (only a partner in reach counts);
// (x,y) where the held hero is drawn, spot the legal ground it would land on, over the hero it would merge with.
let drag=null;
const mapFree = () => !S.paused && !S.placing && !S.fortPlacing && !S.aim;
const buttonAt = (x,y) => Object.keys(powersNow()).some((k,i)=>{ const [bx,by]=powerSlot(i); return dist(x,y,bx,by)<=powerR()+4*view.k; });
function grabAt(x,y){   // the hero under a press, unless a button on the map is on top of it
  if(!mapFree() || !['play','cleared','world'].includes(S.state) || Object.keys(powersNow()).some((k,i)=>{ const [bx,by]=powerSlot(i); return dist(x,y,bx,by)<=powerR()+4*view.k; })) return null;
  if((tutStep()||tipShowing()) && y>=tutY() && y<=tutY()+tutH()) return null;
  return towerAt(x,y);
}
function startDrag(){
  const t=drag.hero; if(!t || !S.towers.includes(t) || !mapFree()) return false;
  if(S.waveActive && !S.towers.some(o=>mergeAdds(t,o) && inReach(t,o))){ msg(`${t.look.name} holds the line. Heroes move between waves.`); return false; }
  cancelMode(true); S.selected=t; S.drag={t, kind:S.waveActive?'merge':'move', x:t.x, y:t.y, spot:null, over:null};
  msg(S.waveActive?`Drop ${t.look.name} on a marked hero ${yearCtx()?'to learn from them':'to multiclass'}. Heroes move between waves.`:`Drop ${t.look.name} where they should stand${S.towers.some(o=>mergeAdds(t,o))?`, or on a marked hero ${yearCtx()?'to learn from them':'to multiclass'}`:''}`);
  return true;
}
function dragTo(cx,cy){   // the pointer is at (cx,cy) on the page
  const D=S.drag, [x,y]=toWorld({clientX:cx, clientY:cy}), r=cv.getBoundingClientRect(), off=cy<r.top-10 || cy>r.bottom+50 || cx<r.left-10 || cx>r.right+10;
  D.x=Math.max(8,Math.min(W-8,x+drag.gx)); D.y=Math.max(16,Math.min(H-8,y+drag.gy-(drag.touch?DRAG.lift/view.s:0)));
  let bd=DRAG.merge; D.over=null; D.spot=null; if(off) return;   // let go off the map: nothing happens
  for(const o of S.towers){ const d=dist(D.x,D.y,o.x,o.y); if(d<bd && mergeAdds(D.t,o) && inReach(D.t,o)){ bd=d; D.over=o; } }
  if(D.kind==='move' && !D.over) D.spot=snapSpot(D.x,D.y,D.t);
}
function moveHero(t,[x,y]){
  if(dist(x,y,t.x,t.y)<2) return describe(t);
  const was=dps(towerStats(t)); t.x=x; t.y=y; burst(x,y,'#ffd27a',8); emit('move',{t}); const d=Math.round(dps(towerStats(t))-was), ter=terrainHere(x,y).map(f=>`${TERRAIN_KINDS[f.kind].name} (${TERRAIN_KINDS[f.kind].blurb})`);
  msg([`${t.look.name} moved`,...ter,...(d?[`${d>0?'+':''}${d} DPS`]:[])].join(' · ')); saveGame();
}
function endDrag(){
  const D=S.drag; S.drag=null; if(!D || S.paused || !S.towers.includes(D.t)) return;
  if(D.over){ describe(D.t); return openMergeCard(D.t,D.over,{spot:[D.over.x,D.over.y]}); }
  if(D.spot) return moveHero(D.t,D.spot);
  msg(D.kind==='merge'?'Heroes move between waves':`${D.t.look.name} can't stand there and stays put`);
}
function dragCheck(){ if(S.runeDrag && (S.paused || S.waveActive)) S.runeDrag=null; if(S.drag && (S.paused || (S.waveActive && S.drag.kind==='move'))) S.drag=null; }   // each frame: a wave or a card came in between
cv.addEventListener('pointerdown',ev=>{ if(ev.button===2 || !ev.isPrimary) return; const [x,y]=toWorld(ev), rune=mapFree()&&!buttonAt(x,y)&&runeAt(x,y), hero=rune?null:grabAt(x,y);
  drag={rune, x:ev.clientX, y:ev.clientY, moved:false, ev, hero, gx:hero?hero.x-x:0, gy:hero?hero.y-y:0, touch:ev.pointerType!=='mouse'}; try{ cv.setPointerCapture(ev.pointerId); }catch(e){} });
cv.addEventListener('pointermove',ev=>{ if(!drag || !ev.isPrimary) return;
  const dx=ev.clientX-drag.x, dy=ev.clientY-drag.y, first=!drag.moved && Math.hypot(dx,dy)>DRAG.slop; if(first) drag.moved=true;
  if(first && drag.hero) drag.held=startDrag(); if(first && drag.rune) drag.held=grabRune(drag.rune);
  if(drag.held && S.runeDrag){ const [x,y]=toWorld(ev); runeTo(x,y-(drag.touch?DRAG.lift/view.s:0)); }
  if(drag.held && S.drag) dragTo(ev.clientX,ev.clientY); });
window.addEventListener('pointerup',ev=>{ if(!ev.isPrimary) return; const d=drag; drag=null; if(d?.held) return d.rune?dropRune():endDrag(); if(d && !d.moved && ev.target===cv) mapTap(d.ev); });
cv.addEventListener('pointercancel',()=>{ drag=null; S.drag=null; S.runeDrag=null; });
// Dragging a hero card from the bar onto the map posts it there.
function cardTo(cx,cy){ const [x,y]=toWorld({clientX:cx,clientY:cy}); const p=[x,y-(cardDrag.touch?DRAG.lift/view.s:0)]; S.hover=(cardDrag.fort?runeSpot(...p):snapSpot(...p))||p; }
const overMap = ev => { const r=cv.getBoundingClientRect(); return ev.clientX>=r.left && ev.clientX<=r.right && ev.clientY>=r.top && ev.clientY<=r.bottom; };
window.addEventListener('pointermove',ev=>{ const c=cardDrag; if(!c || !ev.isPrimary) return;
  if(!c.on){ if(Math.hypot(ev.clientX-c.x,ev.clientY-c.y)<=DRAG.slop) return; if(c.fort){ if(S.fortPlacing!==c.k) fortBtns[c.k].onclick(); } else if(!(S.placing && G.build===c.k) && !pickCard(c.k)){ cardDrag=null; return; } c.on=true; }
  if(c.fort?S.fortPlacing!==c.k:!S.placing){ cardDrag=null; return; }
  if(overMap(ev)) cardTo(ev.clientX,ev.clientY); else S.hover=null; });
window.addEventListener('pointerup',ev=>{ const c=cardDrag; if(!c || !ev.isPrimary) return; cardDrag=null;
  if(!c.on || !(c.fort?S.fortPlacing===c.k:S.placing) || S.state!=='play' || !overMap(ev) || !S.hover) return;
  if(c.fort){ if(tryFort(...S.hover)) S.fortPlacing=null; S.hover=null; return; }
  if(tryPlace(...S.hover)) S.placing=false; S.hover=null; });
window.addEventListener('pointercancel',()=>{ if(cardDrag?.on) cancelMode(true); cardDrag=null; });
function mapTap(ev){
  if(S.paused || ev.button===2) return;   // right-click is cancel (contextmenu below)
  const [x,y]=toWorld(ev), t=towerAt(x,y);
  if(tutStep() && y>=tutY() && y<=tutY()+tutH()){ if(x>=view.right-56*view.k) tutSkip(); return; }
  if(tipShowing() && y>=tutY() && y<=tutY()+tutH()){ if(S.tip) S.tip=null; else S.slotSeen=true; return; }   // tap a tip to dismiss it
  const pk=Object.keys(powersNow()).find((k,i)=>{ const [bx,by]=powerSlot(i); return dist(x,y,bx,by)<=powerR()+4*view.k; });
  if(pk){ const p=powersNow()[pk];
    if(S.aim===pk){ S.aim=null; S.aimAt=null; return msg(`${p.name} cancelled`); }
    if(S.state!=='play') return;
    if(S.noPowers) return msg('Warden powers are sealed today');
    if(S.cd[pk]>0) return msg(`${p.name} is ready in ${Math.ceil(S.cd[pk])} s`);
    S.aim=pk; S.aimAt=null; S.moveMode=false; S.placing=false;
    return msg(`${p.name}: ${p.blurb} Tap the map to cast, or the button again to cancel.`); }
  if(S.aim){ if(x>=0&&x<=W&&y>=0&&y<=H) castPower(S.aim,x,y); return; }
  const bub=!S.moveMode && S.state==='play' && bubbleAt(x,y);
  if(bub) return useSkill(bub.t,bub.k);
  if(S.moveMode && S.selected){ const m=S.selected, p=snapSpot(x,y,m);
    if(!p) return msg('Can\'t stand there. Pick ground that isn\'t shaded red.');
    S.moveMode=false; S.hover=null; return moveHero(m,p); }
  const bdg=!S.placing && !S.fortPlacing && badgeAt(x,y);
  if(bdg){ S.selected=bdg.t; return bdg.k==='asc' ? openSheet(bdg.t,'asc') : openPartners(bdg.t); }
  if(t){ S.placing=false; S.hover=null; if(t===S.selected) openSheet(t); else { S.selected=t; describe(t); } return; }   // tapping a hero always leaves placing
  const rn=!S.placing && !S.fortPlacing && runeAt(x,y); if(rn) return tapRune(rn);
  if(S.selected){ S.selected=null; return; }
  if(S.fortPlacing && S.state==='play'){ if(tryFort(x,y)){ S.fortPlacing=null; S.hover=null; } return; }
  if(S.placing && S.state==='play'){ if(tryPlace(x,y)){ S.placing=false; S.hover=null; } return; }
  msg(barSays());
}
cv.addEventListener('contextmenu',ev=>{ ev.preventDefault(); if(!S.paused && !drag?.touch) cancelMode(); });   // right-click cancels on desktop
window.addEventListener('keydown',ev=>{
  if(G.home || !$('modal').classList.contains('hidden') || ev.target.tagName==='INPUT') return;   // modals keep their own buttons
  if(ev.key==='Escape') return cancelMode();
  if(ev.key==='f'||ev.key==='F'){ if($('bForts').offsetParent) $('bForts').click(); return; }
  if(ev.key==='m'||ev.key==='M'){ settings.muted=!settings.muted; saveSettings(); return msg(settings.muted?'Sound off':'Sound on'); }
  const sp=Object.keys(SPECIES)[+ev.key-1];
  if(sp && /^[1-9]$/.test(ev.key)) return buildBtns[sp].click();
  if(ev.key===' '||ev.key==='Enter'){ ev.preventDefault(); const n=$('bNext'); if(!n.classList.contains('hidden')) n.click(); else if(!regionDone() && !$('bWave').disabled) $('bWave').click(); }
});

// ---- multiclass screens ----
// Everyone t could merge with, ready ones first; the rest say what is missing.
function openPartners(t){ if(notHere()) return;
  if(yearCtx()) return chordPartners(t);
  if(!t.cls.length) return msg(`${t.look.name} picks a class at Lv3. Two classed heroes at Lv${mergeRule(2).level} can multiclass.`);
  const all=S.towers.filter(o=>mergeAdds(t,o)), rest=S.towers.length-1-all.length;
  const rows=all.map(o=>{ const c=fuseCost(t,o), ok=canFuse(t,o) && S.gold>=c, d=dps(towerStats(fusedHero(t,o)));
    const why=!inReach(t,o)&&mergeFit(t,o)?'Too far apart until the wave ends':!mergeFit(t,o)?`Needs Lv${mergeLevel(t,o)}: ${[t,o].filter(h=>h.level<mergeLevel(t,o)).map(h=>`${esc(h.look.name)} is Lv${h.level}`).join(', ')}`:`Needs ${c-Math.floor(S.gold)} more ${ic('coin')}`;
    return {o,ok,d,why,c}; }).sort((a,b)=>b.ok-a.ok||b.d-a.d);
  openModal(`<h2>${ic('rings')}Multiclass</h2><div class="sub">Who should ${esc(t.look.name)} the ${towerName(t)} join with? The new hero keeps the classes and abilities of both.</div>
    ${rows.map((r,i)=>`<button class="opt mcRow${r.ok?'':' no'}" data-i="${i}"><span class="pv">${portraitSVG(r.o)}</span><b>${className(fusedCls(t,r.o))}</b>${newPage(fusedCls(t,r.o))?' <em>New</em>':''}
      <small>with ${esc(r.o.look.name)}, ${towerName(r.o)} Lv${r.o.level}</small><small class="st">${r.ok?`${ic('check')}Ready · ${r.d.toFixed(0)} DPS · ${r.c}${ic('coin')}`:`${ic('lock')}${r.why}`}</small></button>`).join('')||`<div class="li dim"><span>Nobody here brings ${esc(t.look.name)} a new class yet. Post another hero and train it to Lv3 to pick one.</span></div>`}
    ${rest&&rows.length?`<div class="hint">${rest} other${rest>1?'s have':' has'} no class yet, or no new class to add.</div>`:''}
    <div class="hint">On the map, you can also drag one hero onto another.</div>${G.side?'':`<div class="row"><button id="mcHow">How it works</button></div>`}`,'',{close:true});
  if($('mcHow')) $('mcHow').onclick=()=>openGuide('merge',{back:()=>openPartners(t)});
  $('card').querySelectorAll('.mcRow').forEach(b=>b.onclick=()=>openMergeCard(t,rows[+b.dataset.i].o,{back:()=>openPartners(t)}));
}
// The preview before a merge. a and b are the two heroes, lead the one whose name, species and look stay (tap to change);
// spot = where the new hero stands (default: the lead's place); back = what the close button does.
// It shows and does not tell: the new hero, the change in damage, and one tile for each thing that gets better (MERGE_GAINS).
function mergeGains(was,st){   // was = the lead now, st = the merged hero
  const rows=MERGE_GAINS.map(g=>{ const x=g.v(was), y=g.v(st), p=x?Math.round((y/x-1)*100):0;
    return y===x||(g.pct&&!p) ? null : { icon:g.icon, name:g.name, big:g.pct?`${p>0?'+':''}${p}%`:g.say(y), fresh:!x, less:y<x }; }).filter(Boolean);
  for(const [k,m] of Object.entries(st.traitMul)) if(m>(was.traitMul[k]||1)) rows.unshift({ icon:TRAITS[k].icon, name:`vs. ${TRAITS[k].name.toLowerCase()}`, big:`x${+m.toFixed(1)}`, fresh:!was.traitMul[k] });
  return rows.slice(0,MERGE_GAINS_MAX);
}
function openMergeCard(a,b,o={}){
  if(yearCtx()) return chordCard(a,b,o);
  const mc=isMC(a)||isMC(b), lead=mc?(isMC(a)?a:b):o.lead||(lessonOn()?G.side.a:a), other=lead===a?b:a, cls=fusedCls(a,b), was=towerStats(lead), before=dps(towerStats(a))+dps(towerStats(b));
  const h=fusedHero(lead,other); if(o.spot) [h.x,h.y]=o.spot;
  const st=towerStats(h), after=dps(st), pct=Math.round((after/before-1)*100), pk=MULTICLASS_PERKS[perkOf(h)], cost=fuseCost(a,b), lv=mergeLevel(a,b);
  const low=[a,b].filter(t=>t.level<lv), ok=canFuse(a,b)&&S.gold>=cost;
  const wait=!mergeAdds(a,b)?whyNoFuse(a,b):low.length>1?`Train both to Lv${lv} first`:low.length?`Train ${esc(low[0].look.name)} to Lv${lv} first`:!inReach(a,b)?'Too far apart until the wave ends':`Needs ${cost-Math.floor(S.gold)} more ${ic('coin')}`;
  const side=t=>`<button class="mcH${t===lead?' sel':''}" aria-pressed="${t===lead}">${t===lead?'<i>Leads</i>':mc?'':'<i>Tap to lead</i>'}<span class="pv">${portraitSVG(t)}</span><b>${esc(t.look.name)}</b><small>${towerName(t)} Lv${t.level}</small></button>`;
  openModal(`<h2>${ic('rings')}Multiclass</h2>
    <div class="mrg">${side(a)}<div class="mrgNew">${portraitSVG(h)}</div>${side(b)}</div>
    <div class="mrgName"><b>${className(cls)}</b>${pk?`<small>${ic('star')}${pk.name}</small>`:''}</div>
    <div class="gainDps${pct<0?' less':''}">${ic('swords')}<strong>${pct<0?'':'+'}${pct}%</strong><span>damage<b>${shortNum(before)}<i></i>${shortNum(after)}</b></span></div>
    <div class="gainTiles">${mergeGains(was,st).map(g=>`<div class="gainT${g.less?' less':''}">${g.fresh?'<em>New</em>':''}<strong>${ic(g.icon)}${g.big}</strong><small>${g.name}</small></div>`).join('')}</div>
    <div class="ascCard mcOut"><button id="mcGo"${ok?' class="pri"':' class="wait" disabled'}>${ok?`Multiclass for ${cost}${ic('coin')}`:wait}</button></div>
    <div class="mrgFoot"><span>${ic('flag')}Frees 1 party place</span><span>${ic('lock')}Can't be undone</span>${comesAlong(other)}</div>`,'',{close:o.back||true});
  $('card').querySelectorAll('.mcH').forEach((x,i)=>x.onclick=()=>{ if(!mc) openMergeCard(a,b,{...o, lead:i?b:a}); });
  $('mcGo').onclick=()=>{ closeModal(); tryFuse(lead,other,o.spot); };
}

// Battle stats: one row per hero, one column per BATTLE_STATS entry in play, each bar measured against the best hero.
// scope 'w' = this wave, 'r' = this region; top = show only the first few.
const bigNum = n => { const [d,u]=n>=1e12?[1e12,'T']:n>=1e9?[1e9,'B']:[1e6,'M'], v=n/d; return (v<10?Math.floor(v*10)/10:Math.floor(v))+u; };   // 9.8M, 98M, 987M: narrow enough for four columns
const statText = (k,n) => BATTLE_STATS[k].fmt==='secs' ? (n>=600?`${Math.round(n/60)}m`:n>=10?`${Math.round(n)}s`:`${n.toFixed(1)}s`) : n>=1e6&&n<1e15?bigNum(n):n>=1e4&&n<1e5?`${Math.floor(n/100)/10}k`:shortNum(Math.round(n));
function battleTable(scope, top){
  const b=battleSummary(scope), rows=top?b.rows.filter(r=>b.cols.some(k=>r.v[k]>0)).slice(0,top):b.rows;
  if(!b.cols.length) return `<div class="li dim">${scope==='w'?'No hero landed a blow this wave':'No battles in this region yet'}</div>`;
  const cell=(k,n,max)=>`<div class="bsC${n>0&&n===max?' best':''}${n>0?'':' nil'}"><b>${n>0?statText(k,n):'0'}</b><div class="bar"><i style="width:${n>0?Math.max(4,Math.min(100,n/max*100)):0}%;background:${BATTLE_STATS[k].color}"></i></div></div>`;
  const f=Object.keys(BATTLE_STATS).filter(k=>b.field[k]>0);
  const table=cols=>`<div class="bs" style="--n:${cols.length}">
    <div class="bsR bsH"><span></span>${cols.map(k=>`<span title="${BATTLE_STATS[k].blurb}">${ic(BATTLE_STATS[k].icon)}<small>${BATTLE_STATS[k].name}</small></span>`).join('')}</div>
    ${rows.map(({t,v})=>`<div class="bsR"><div class="bsP">${portraitSVG(t)}<i>${t.level}</i></div>
      <div class="bsN"><b>${esc(t.look.name)}</b> ${towerName(t)}${v.kills?` · ${shortNum(v.kills)} kill${v.kills>1?'s':''}`:''}</div>${cols.map(k=>cell(k,v[k]||0,b.max[k])).join('')}</div>`).join('')}</div>`;
  const off=b.cols.filter(k=>!BATTLE_STATS[k].grp), def=b.cols.filter(k=>BATTLE_STATS[k].grp), split=b.cols.length>4;
  return `${split&&!top?`<div class="sec">Offence</div>${table(off)}<div class="sec">Defence</div>${table(def)}`:table(split?off:b.cols)}
    ${f.length&&!top?`<div class="hint">Your spells and traps: ${f.map(k=>`${statText(k,b.field[k])} ${BATTLE_STATS[k].name.toLowerCase()}`).join(', ')}</div>`:''}`;
}
function openBattle(scope='r', back){
  const b=battleSummary(scope), done=back||closeModal;
  openModal(`<h2>${ic('chart')}Battle stats</h2><div class="sub">${S.region.name}${b.total.dmg?` · party damage ${statText('dmg',b.total.dmg)}`:''}</div>
    <div class="tabs"><button data-s="w" class="${scope==='w'?'sel':''}">${S.waveActive||S.state==='lost'?'This wave':'Last wave'}</button><button data-s="r" class="${scope==='r'?'sel':''}">Whole region</button></div>
    ${battleTable(scope)}
    ${b.cols.length?`<div class="bsKey">${b.cols.map(k=>`<div>${ic(BATTLE_STATS[k].icon)}<span><b>${BATTLE_STATS[k].name}</b>: ${BATTLE_STATS[k].blurb}</span></div>`).join('')}</div>`:''}`,'',{close:done});
  $('card').querySelectorAll('.tabs button').forEach(x=>x.onclick=()=>openBattle(x.dataset.s,back));
}
$('partyW').onclick=()=>{ if(!G.home && !drillOn()) openBattle(); };
$('bStats').onclick=()=>openBattle(S.state==='lost'?'w':'r');

// Tap the wave strip: every foe in the wave with its strength and traits, and how to answer the main threat.
$('next').onclick=()=>{ if(!G.home && !S.aim && waveShown()?.q.length) openScout(); };
function openScout(){
  const w=waveShown(), {f,th,units,boss,name,icon}=waveInfo(w.q), mu=mut(), pace=v=>v>=60?'fast':v>=35?'steady':'slow';
  const up=w.n>1?Math.round((hpScale(w.n)/hpScale(w.n-1)-1)*100):0, dts=(l,a)=>a.length?`${l} ${a.map(dtText).join(', ')}. `:'';
  openModal(`<h2>${ic(boss?'skull':'spyglass')}${boss?'Boss wave':`Wave ${w.n}`}</h2>
    <div class="sub">${f.name} · ${w.q.length} foes${w.now?' left':''}${up>0?` · each ${up}% tougher than wave ${w.n-1}`:''}</div>
    ${th?`<div class="wthreat${boss?' boss':''}">${ic(icon)} <b>${name}</b><br>${rich(answer(AAR_TIPS[th.k]))}</div>`:''}
    ${units.map(u=>`<div class="wfoe"><img src="${unitImg(u.role)}" alt=""><div><b>${u.n} × ${u.unit.name}</b>
      <small>${shortNum(u.unit.hp*hpScale(w.n))} HP, ${pace(u.unit.speed)}${u.unit.armor?', armoured':''}. ${u.unit.weak?dts('Weak to',u.unit.weak):''}</small>
      ${Object.entries(u.traits).map(([k,c])=>`<small>${ic(TRAITS[k].icon)} <b style="font-size:inherit">${c} ${TRAITS[k].name.toLowerCase()}</b>: ${TRAITS[k].blurb}</small>`).join('')}</div></div>`).join('')}
    ${f.weak.length||f.resist.length?`<div class="wfoe"><div>All: ${dts('Weak to',f.weak)}${dts('Resists',f.resist)}</div></div>`:''}
    ${mu.name?`<div class="wfoe"><div>${ic(mu.icon)} <b>${mu.name}</b><small>${mu.blurb}</small></div></div>`:''}`,'',{close:true});
}

// The big button under the cleared card: straight on to the next region, phase or Expedition leg.
const regionDone = () => ['cleared','world','done'].includes(S.state);
function updateNextButton(){
  const b=$('bNext'), bs=$('bStars'), show=regionDone() && !(S.result && S.result.t<NEXT_DELAY*G.speed), stars=show&&!G.side?starsToSpend():0;
  b.classList.toggle('hidden',!show); bs.classList.toggle('hidden',!stars); if(!show) return;
  const [lbl,sub]=S.state==='cleared'?['{play}March on',`to ${wmRegion(S.regionIdx+1).name}`]:S.state==='world'?[`{play}Begin ${phaseName(G.phase+1)}`,yearOn()&&G.phase<3?YEAR_BOOKS[YEAR_IDS[G.phase]].name:'new roads, harder foes']
    :G.side?.mode==='expedition'&&!G.side.done?['{play}March on',`to ${REGIONS[G.side.order[G.side.leg+1]].name}`]:['{mug}Back to the tavern',''];
  setRich2(b,lbl,sub);
  if(stars) setRich(bs,`{star}Spend ${stars} star${stars===1?'':'s'}`);
  const w=Math.min(300*view.k*view.s,view.w-24), h=b.offsetHeight, h2=stars?bs.offsetHeight+10:0, x=Math.max(12,Math.min(view.w-w-12,view.ox+W/2*view.s-w/2));
  const y=Math.max(8,Math.min(view.h-h-h2-12,view.oy+(resultBottom(S.result)+12)*view.s));
  b.style.width=w+'px'; b.style.left=cv.offsetLeft+x+'px'; b.style.top=cv.offsetTop+y+'px';
  if(stars){ bs.style.width=w+'px'; bs.style.left=b.style.left; bs.style.top=cv.offsetTop+y+h+10+'px'; if(!P.tips.stars && !S.paused && !panels && !merge && !talkDue() && !G.home && $('modal').classList.contains('hidden')) openStarGuide(); }
}
const LOW_LIVES = 5;   // the lives plate turns red: one more boss ends it
const shortNum = n => n>=1e12?n.toExponential(1).replace('+',''):n>=1e9?`${Math.floor(n/1e8)/10}B`:n>=1e6?`${Math.floor(n/1e5)/10}M`:n>=1e5?`${Math.floor(n/1e3)}k`:String(Math.floor(n));   // exact up to 99,999, then 123k
function sheetButton(t){   // the selected hero's face, with a dot when the Growth tab has something to buy
  const b=$('bSheet'), k=JSON.stringify([t.uid,t.sp,t.cls,t.look,t.rank|0,!!(ascReady(t)||potReady(t)),keepOf(t)]); if(b._k===k) return; b._k=k;
  b.innerHTML=`${portraitSVG(t).replace('<svg','<svg preserveAspectRatio="xMidYMin slice"')}<span>Sheet</span>${ascReady(t)||potReady(t)?'<i class="dotNew"></i>':''}`;
}
function updateUI(){
  const [n1,n2]=wmSplit(S.region.name), X=G.side;   // the region's full name on two lines; the phase is on the realm map
  setRich2($('region'),`${X?(X.mode==='daily'||X.mode==='quest'?'{scroll}':X.mode==='lesson'?'{book}':'{compass}'):''}${drillOn()?'The drill':lessonOn()?'Practice':n1}`,drillOn()?'the last night':lessonOn()?'road':`${n2} ${X?(X.order?`${X.leg+1}/${X.order.length}`:''):`${S.regionIdx+1}/${REGIONS.length}`}`);
  const pts=X?0:starsToSpend(), rg=$('region'); if(rg.dataset.n!==String(pts)){ rg.dataset.n=pts; rg.title=pts?`World map: ${pts} stars to spend at Camp`:'World map'; $('starDot').classList.toggle('hidden',!pts); setRich($('starDot'),`{star}${pts}`); }
  $('lives').textContent=Math.max(0,S.lives); $('livesW').classList.toggle('low',S.lives<=LOW_LIVES);
  $('gold').textContent=shortNum(S.gold);
  const full=partyFull(); $('party').textContent=`${S.towers.length}/${partyCap()}`; $('partyW').classList.toggle('full',full); $('partyW').classList.toggle('room',!!slotOpen());
  yearCards();
  for(const [k,b] of Object.entries(buildBtns)){
    const said=cardSays(k), on=S.placing && G.build===k;
    b.classList.toggle('sel',on);
    b.classList.toggle('poor',!on && (mcWaiting()?k!==G.mc.sp:!said && (S.gold<placeCost(k) || full)));
    b.disabled=!!S.onlySp && k!==S.onlySp || cardShut(k);
    const pc=b.querySelector('.pc'), mine=mcWaiting()&&k===G.mc.sp, lbl=on?'{close}Cancel':mine?'{flag}Post':said||String(placeCost(k));
    if(pc._rich!==lbl){ setRich(pc,lbl); b.querySelector('.coin').classList.toggle('hidden',on||mine||!!said); }
  }
  const t=S.selected, bu=$('bUp'), bf=$('bFuse'), bs=$('bSell'), bw=$('bWave');
  const atCap=t&&t.level>=levelCap(t);
  const nxt=t&&atCap&&!flatRules()&&nextRank(t), rdy=nxt&&ascReady(t), un=t&&pickAt(t,t.level+1), mates=t?partnersOf(t).length:0, full5=t&&t.cls.length>=Object.keys(CLASSES).length;
  bu.disabled=!t||(atCap&&!nxt)||questOn();
  const lack=nxt&&!rdy&&ascNeeds(t).find(n=>n.have<n.need);
  if(questOn()) setRich2(bu,'Train',t?'at home':''); else setRich2(bu,!t?'Train':nxt?'{sigil}Ascend':atCap?'Max level':'Train',!t?'':rdy?`${sigilsShort(t)<nxt.sigils?`${nxt.sigils-sigilsShort(t)}{sigil} `:''}${ascGold(t)}{coin}`:nxt?`{lock}${shortNum(lack.need-lack.have)}{${lack.icon}} short`:atCap?'':`${upCost(t)}{coin}${un?'{star}':''}`);
  bu.classList.toggle('hot',!!rdy&&!questOn());
  bf.disabled=!t||full5||questOn();
  if(questOn()) setRich2(bf,'{rings}Chord',t?'at home':''); else setRich2(bf,drillOn()?'{rings}Strike':yearOn()?'{rings}Chord':'Multiclass',!t||full5||drillOn()?'':!chordsOpen()?'the egg':mates?`${mates} ready`:!t.cls.length?'{lock}Lv3':t.level<mergeRule(t.cls.length+1).level?`{lock}Lv${mergeRule(t.cls.length+1).level}`:'see who');
  bf.classList.toggle('hot',mates>0);
  $('bSheet').disabled=!t||questOn(); if(t) sheetButton(t);
  if(S.waveActive) S.moveMode=false;
  $('bMove').disabled=!t||S.waveActive; setRich2($('bMove'),S.moveMode?'Cancel':'{move}Move',S.moveMode?'':S.waveActive?'after wave':'or drag'); $('bMove').classList.toggle('sel',!!S.moveMode);
  renderPlate(t);
  bs.disabled=!t; bs.classList.toggle('hidden',!!t&&(isMC(t)||!!t.who));   // the main character stays, and so do the people of the story
  bw.disabled=S.state==='play'&&S.waveActive&&!canCallEarly()&&!S.stand?.down; bw.classList.toggle('hot',!!S.stand?.down);
  const h=canHeroic(); $('bHeroic').classList.toggle('hidden',!h); $('bDesel').classList.toggle('hidden',!t);
  const row=fortRow(), swap=barHome()&&yearOn(); $('build').classList.toggle('hidden',!!t||row); $('forts').classList.toggle('hidden',!!t||!row); $('heroRow').classList.toggle('hidden',!t);
  setRich($('bForts'),swap?row?'{scroll}Chat':'{anvil}Build':row?'Heroes':'{anvil}Forts'); $('bForts').classList.toggle('hidden',!!t||S.state!=='play'||drillOn()||barHome()&&!barChat());   // everybody is posted and nobody speaks: there is nothing to swap to
  $('panel').classList.toggle('hero',!!t);
  if(row) for(const [k,b] of Object.entries(fortBtns)){ const on=S.fortPlacing===k, c=fortCost(k), free=freePiece(k), shut=k==='rune'&&!runesOpen(); b.classList.toggle('kit',free); b.classList.toggle('shut',shut); b.disabled=shut;
    b.classList.toggle('sel',on); b.classList.toggle('poor',!on && (S.gold<c || (FORTS[k].beside?S.runes.length>=runeMax():S.forts.length>=FORT_MAX)));
    const pc=b.querySelector('.pc'), lbl=on?'{close}Cancel':shut?'{lock}':free?'Free':String(c); if(pc._rich!==lbl){ setRich(pc,lbl); pc._rich=lbl; b.querySelector('.coin').classList.toggle('hidden',on||shut||free); b.querySelector('.ic').classList.toggle('hidden',on||shut); } }   // one row: hero cards, or the selected hero's actions
  setRich(bw, S.stand?(S.stand.down?'{flag}Get up!':'{shield}Hold the bridge') : S.state==='done'?(G.side?.mode==='expedition'&&!G.side.done?'{compass}March on':'{mug}Back to the tavern') : S.state==='lost'?(G.side?'Try again':S.heroic?'Leave Heroic':'Retry region') : S.state==='cleared'||S.state==='world'?'{map}Realm map' : S.waveActive?(canCallEarly()?`{play}Call early +${earlyBonus()}{coin}`:`Wave ${S.wave} · ${fieldLeft().length} left`) : S.autoT>0?`{play}Wave ${S.wave+1} in ${Math.ceil(S.autoT)}`:`{play}Start wave ${S.wave+1}`);
  bw.classList.toggle('quiet', S.state==='cleared'||S.state==='world');   // the big map button is the primary then
  $('bStats').classList.toggle('hidden',!!t||S.state==='play'); $('bSpeed').classList.toggle('hidden',!t&&S.state!=='play');   // the fight is over: stats, not speed
  updateNextButton();
  bw.classList.toggle('go', S.state==='play' && !S.waveActive && !S.paused);
  $('bSpeed').textContent=`Speed ${G.speed}x`;
  setRich($('bMute'),settings.muted?'{gear}{mute}':'{gear}');
  const ts=tutStep(), tel=ts&&ts.point.el;
  for(const id of ['bWave','bUp','bFuse']) $(id).classList.toggle('tut',id===tel);
  for(const b of Object.values(buildBtns)) b.classList.toggle('tut',tel==='build' && !S.placing);
  renderNext(); renderTrack(); lessonUi();
}

// ===================== MERGE SCENE =====================
// Multiclassing two heroes plays a short scene over the paused map: both circle a rune ring, collide, and the new hero is
// revealed. The merge itself is already done when it starts, so a skip (tap or key) loses nothing. Every frame is a pure
// function of merge.T (seconds), which makes it easy to skip, test and film. Timings and tiers are in MERGE.
let merge=null;
const clamp01 = v => Math.max(0,Math.min(1,v)), easeOut = v => 1-(1-clamp01(v))**3;
const backOut = v => { v=clamp01(v)-1; return 1+2.7*v*v*v+1.7*v*v; };
const hash = i => { const v=Math.sin(i*127.1+11.7)*43758.5453; return v-Math.floor(v); };
on('fuse', d=>{ if(d.from) openMerge(d); });
on('ascend', d=>openAscend(d));
on('classPick', d=>{ if(settings.scenes) openCalling(d.t); });
// Ascending uses the same stage with one hero: its sigils fly in and lock around it, then it is revealed at its new rank.
function openAscend(d){
  const {t,rank}=d, r=t.rank|0, calm=reducedMotion(), hit=calm?0:ASCEND.gather+rank.sigils*ascPer(rank)+ASCEND.charge, up=Math.round((d.after/d.before-1)*100);
  merge={ ...d, asc:rank, calm, cols:[rank.color,'#fff3c8',...t.cls.slice(0,1).map(k=>CLASSES[k].color)], hit, tier:{ rays:ASCEND.rays[r], confetti:ASCEND.confetti[r] }, T:0, done:{}, S, snd:[], shown:-1 };
  icImg('sigil'); $('mgA').innerHTML=portraitSVG({...t,rank:r-1}); $('mgB').innerHTML=''; $('mgHero').innerHTML=portraitSVG(t);
  $('mgText').innerHTML=`<div class="mgKick">Ascended</div><div class="mgName" style="color:${rank.color}">${rank.name}</div>
    <div class="mgWho">${esc(t.look.name)} the ${SPECIES[t.sp].name}</div>
    <div class="mgCls mgStars">${ASCENSION.slice(1).map((_,i)=>`<i class="${i<r?'on':''}">${ic('star')}</i>`).join('')}</div>
    <div class="mgDps"><b id="mgNum"></b> DPS<small>${up>0?`+${up}% right away`:''}</small></div>
    <div class="mgPerk">${ic('star')}<span><b>Level cap ${rank.cap}</b> (was ${ASCENSION[r-1].cap}) and one more step on every path</span></div>
    ${rank.form?`<div class="mgNew">${ic('sun')}<span>${rank.form}</span></div>`:''}`;
  document.activeElement?.blur?.();
  $('merge').setAttribute('aria-label','Ascension'); $('merge').classList.remove('hidden'); S.paused=true; mergeDraw();
}
// A hero's first class, on the same stage: the lights of their new trade fly in, and they stand up as what they are now.
function openCalling(t){
  const k=t.cls[0], c=CLASSES[k], calm=reducedMotion(), before=dps(towerStats({...t,cls:[]})), after=dps(towerStats(t)), a={ color:c.color, sigils:CALLING.lights };
  merge={ t, before, after, asc:a, icon:DTYPES[c.dtype].icon, calm, cols:[c.color,'#fff3c8'], hit:calm?0:ASCEND.gather+a.sigils*ascPer(a)+ASCEND.charge*0.6, tier:CALLING, T:0, done:{}, S, snd:[], shown:-1 };
  icImg(merge.icon); $('mgA').innerHTML=portraitSVG({...t,cls:[]}); $('mgB').innerHTML=''; $('mgHero').innerHTML=portraitSVG(t);
  $('mgText').innerHTML=`<div class="mgKick">A calling</div><div class="mgName" style="color:${c.color}">${c.name}</div>
    <div class="mgWho">${esc(t.look.name)} the ${SPECIES[t.sp].name}</div><div class="mgDps"><b id="mgNum"></b> DPS</div>
    <div class="mgPerk">${ic(merge.icon)}<span>“${esc(CALLINGS[k][t.sp]||CALLINGS[k].human)}”</span></div>`;
  document.activeElement?.blur?.(); $('merge').setAttribute('aria-label','A new class'); $('merge').classList.remove('hidden'); S.paused=true; mergeDraw();
}
function openMerge(d){
  const {t,from,fresh}=d, calm=reducedMotion(), cols=t.cls.map(k=>CLASSES[k].color), spin=fresh?MERGE.spin:MERGE.spinKnown, M=MERGE.fare; let fare=0;
  const say=farewell(...from).map(l=>({ ...l, at:MERGE.gather+fare, end:MERGE.gather+(fare+=Math.max(M.min,M.base+M.perChar*l.text.length)*(settings.bigText?1.15:1)) }));   // first they say goodbye
  const pk=MULTICLASS_PERKS[perkOf(t)], pages=Object.keys(CODEX_LORE), found=pages.filter(k=>P.codex[k]||k===codexKey(t.cls)).length;
  merge={ ...d, calm, cols, spin, say, fare, line:-1, hit:(calm?fare&&fare+MERGE.gather:MERGE.gather+fare+spin), tier:MERGE.tiers[Math.min(4,t.cls.length)], T:0, done:{}, S, snd:[], shown:-1 };
  from.forEach((h,i)=>{ $(i?'mgB':'mgA').innerHTML=`${portraitSVG(h)}<b style="background:${CLASSES[h.cls[0]].color}">${className(h.cls)}</b>`; });
  $('mgSay').innerHTML=''; $('mgHero').innerHTML=portraitSVG(t);
  $('mgText').innerHTML=`<div class="mgKick">${merge.tier.kicker}</div><div class="mgName">${className(t.cls)}</div>
    <div class="mgWho">${esc(t.look.name)} the ${SPECIES[t.sp].name}</div>
    <div class="mgCls">${t.cls.map(k=>`<span style="background:${CLASSES[k].color}">${CLASSES[k].name}</span>`).join('')}</div>
    <div class="mgDps"><b id="mgNum"></b> DPS<small>${d.after>=d.before*1.01?`+${Math.round((d.after/d.before-1)*100)}% over the two apart`:'in a single hero'}</small></div>
    ${pk?`<div class="mgPerk">${ic('star')}<span><b>${pk.name}</b> ${pk.blurb}</span></div>`:''}
    ${fresh?`<div class="mgNew">${ic('book')}<span><b>New codex page</b> ${found} of ${pages.length} · +${CODEX_REWARD}${ic('coin')}</span></div>`:''}`;
  document.activeElement?.blur?.();   // a held Enter or Space must not press the button behind the scene
  $('merge').setAttribute('aria-label','Multiclass'); $('merge').classList.remove('hidden'); S.paused=true; mergeDraw();
}
function closeMerge(){
  const m=merge; if(!m) return; merge=null; $('merge').classList.add('hidden');
  m.snd.forEach(s=>s.stop()); if(m.S===S) S.paused=!$('modal').classList.contains('hidden'); if(drillOn()) strawFalls(m.t);   // an ascension goes back to the open sheet
}
function mergeTap(){   // first tap skips to the reveal, the next one goes back to the map
  const m=merge; if(!m) return;
  if(m.fare && m.T<MERGE.gather+m.fare && !m.calm){ if(m.T>0.3){ m.T=MERGE.gather+m.fare; mergeStep(0); } return; }   // past the farewell first
  if(m.T<m.hit){ if(m.T>0.3){ m.snd.forEach(s=>s.stop()); m.snd=[]; m.T=m.hit; mergeStep(0); } }   // 0.3 s: ignore a double tap on Confirm
  else if(m.T>m.hit+MERGE.tapAfter) closeMerge();
}
$('merge').addEventListener('click',mergeTap);
window.addEventListener('keydown',ev=>{ if(!merge) return; ev.stopImmediatePropagation();
  if([' ','Enter','Escape'].includes(ev.key)){ ev.preventDefault(); if(!ev.repeat) mergeTap(); } },true);
function mergeStep(dt){
  const m=merge; if(!m) return; m.T+=dt;
  const once=(k,at,fn)=>{ if(!m.done[k] && m.T>=at){ m.done[k]=true; fn(); } };
  if(!m.calm && m.T<m.hit) once('rise',m.fare?MERGE.gather+m.fare:MERGE.gather*0.6,()=>{ const d=m.hit-m.T; m.snd=[...sfx('fuseRise',d),...sfx('fuseWind',d)]; });
  if(m.asc && !m.calm) for(let i=0;i<m.asc.sigils;i++) if(m.T<m.hit) once('sig'+i,ASCEND.gather+i*ascPer(m.asc)+ASCEND.fly,()=>sfx('sigil',0,upPitch(i*2)));
  once('hit',m.hit,()=>{ m.snd=[]; sfx('fuseHit'); sfx('fuseBoom'); sfx('fuseChord');
    if(!m.calm && navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate([25,40,70]); });
  once('name',m.hit+0.3,()=>sfx('fuse'));
  if(m.asc ? m.asc.form : m.fresh || m.t.cls.length>2) once('new',m.hit+1.5,()=>sfx('laurel'));
  mergeDraw();
}
// The farewell: one bubble at a time under the two portraits, its tail on whoever speaks.
function mergeSay(m,cx,cy,R,ps,w){
  const n=m.say?m.say.findIndex(l=>m.T>=l.at&&m.T<l.end):-1; if(n===m.line&&(n<0||w===m.sayW)) return; const el=$('mgSay'), l=m.say?.[n]; if(n!==m.line&&n>=0&&!m.calm) sfx('tick'); m.line=n; m.sayW=w; if(!l){ el.innerHTML=''; return; }
  el.innerHTML=`<div class="bub"><div><b>${esc(l.name)}</b><p>${esc(l.text)}</p></div><svg class="tail up" viewBox="0 0 30 26" preserveAspectRatio="none" aria-hidden="true"><path d="M3 0C6 10 9 18 15 25C17 16 22 8 27 0"/></svg></div>`;
  const b=el.firstChild, bw=b.offsetWidth, hx=cx+(l.i?R:-R), x=clampN(hx-bw/2,10,w-bw-10); b.style.left=x+'px'; b.style.top=cy+ps/2+34+'px'; const tx=clampN(hx-x-15,14,bw-44); b.querySelector('.tail').style.left=tx+'px'; b.style.transformOrigin=`${tx+15}px 0`; }
function mergePos(m,i,T,R){   // where hero i (0 left, 1 right) stands at time T, relative to the ring's centre
  const g=easeOut(T/MERGE.gather), u=clamp01((T-MERGE.gather)/m.spin), a=Math.PI*(1-i)+Math.PI*2*MERGE.turns*u**2.2, r=(R+(1-g)*R*2.5)*(1-u**3);
  return [Math.cos(a)*r, Math.sin(a)*r, 1-0.45*u*u];
}
// The build-up of an ascension: a column of light rises behind the hero while its sigils fly in from below, lock onto a
// ring, then spin inward. One frame at time m.T.
function ascendRite(m,g,dot,w,h,cx,cy,hs){
  const T=m.T, n=m.asc.sigils, col=m.asc.color, R=hs*0.72, u=clamp01((T-m.hit)/ASCEND.charge+1), on=clamp01(T/ASCEND.gather);
  const landed=i=>clamp01((T-ASCEND.gather-i*ascPer(m.asc))/ASCEND.fly), full=Array.from({length:n},(_,i)=>landed(i)).reduce((a,b)=>a+b,0)/n;
  g.save(); g.translate(cx,cy); g.globalCompositeOperation='lighter';
  const bw=hs*(0.25+0.5*full+0.5*u*u), beam=g.createLinearGradient(-bw,0,bw,0); beam.addColorStop(0,col+'00'); beam.addColorStop(0.5,u>0.5?'#fff3c8':col); beam.addColorStop(1,col+'00');
  g.globalAlpha=on*(0.12+0.3*full+0.45*u*u); g.fillStyle=beam; g.fillRect(-bw,-cy,bw*2,h);
  const glow=g.createRadialGradient(0,0,0,0,0,R*1.7); glow.addColorStop(0,'#fff3c8'); glow.addColorStop(0.35,col+'99'); glow.addColorStop(1,col+'00');
  g.globalAlpha=0.2+0.3*full+0.5*u*u; g.fillStyle=glow; g.beginPath(); g.arc(0,0,R*1.7,0,7); g.fill();
  const r=R*(1.12-0.75*u**3), spin=u*u*4.5; g.strokeStyle=col; g.lineCap='round';
  g.globalAlpha=0.3*on; g.lineWidth=2; g.beginPath(); g.arc(0,0,r,0,7); g.stroke();
  g.globalAlpha=0.9; g.lineWidth=4; g.beginPath(); g.arc(0,0,r,-Math.PI/2+spin,-Math.PI/2+spin+Math.PI*2*full); if(full>0) g.stroke();   // the ring closes as sigils land
  for(let i=0;i<60;i++){ const f=(hash(i)+T*(0.5+hash(i+9)*0.8))%1; dot((hash(i+200)-0.5)*hs*1.7*(1-0.5*u),(0.5-f)*h*0.8,1+2*hash(i+3),i%3?col:'#fff3c8',on*Math.sin(f*Math.PI)*(0.35+0.6*u)); }
  for(let i=0;i<n;i++){ const p=landed(i); if(p<=0) continue; const a=-Math.PI/2+i/n*Math.PI*2+spin, k=easeOut(p), sx=(hash(i+17)-0.5)*w*0.9, sy=h*0.72;
    const x=sx+(Math.cos(a)*r-sx)*k, y=sy+(Math.sin(a)*r-sy)*k, s=hs*0.26*(1+0.9*(1-k)), ring=clamp01((T-ASCEND.gather-i*ascPer(m.asc)-ASCEND.fly)/0.3);
    for(let t=1;t<7;t++){ const kk=easeOut(Math.max(0,p-t*0.05)); if(p<1) dot(sx+(Math.cos(a)*r-sx)*kk,sy+(Math.sin(a)*r-sy)*kk,s*0.3*(1-t/8),col,0.35); }
    if(p>=1 && ring<1){ g.globalAlpha=1-ring; g.lineWidth=5*(1-ring)+1; g.beginPath(); g.arc(x,y,s*(0.4+ring),0,7); g.stroke(); }
    g.globalCompositeOperation='source-over'; g.globalAlpha=1; const im=icImg(m.icon||'sigil'); if(im.complete && im.naturalWidth) g.drawImage(im,x-s/2,y-s/2,s,s); g.globalCompositeOperation='lighter'; }
  g.restore();
}
function mergeDraw(){
  const m=merge, el=$('merge'), c=$('mgCv'), w=el.clientWidth, h=el.clientHeight, dpr=Math.min(2,window.devicePixelRatio||1);
  if(c.width!==Math.round(w*dpr) || c.height!==Math.round(h*dpr)){ c.width=Math.round(w*dpr); c.height=Math.round(h*dpr); }
  const g=c.getContext('2d'), T=m.T<MERGE.gather||!m.fare?m.T:Math.max(MERGE.gather,m.T-m.fare), q=m.T-m.hit, cx=w/2, cy=h*0.33, R=Math.min(w*0.32,h*0.22), ps=R*0.95, hs=Math.min(w*0.46,h*0.27,210);
  const dot=(x,y,r,col,a)=>{ g.globalAlpha=clamp01(a); g.fillStyle=col; g.beginPath(); g.arc(x,y,Math.max(0,r),0,7); g.fill(); };
  mergeSay(m,cx,cy,R,ps,w);
  g.setTransform(dpr,0,0,dpr,0,0); g.clearRect(0,0,w,h);
  el.style.background=`rgba(13,7,3,${(m.asc?0.96:0.9)*(m.calm?1:clamp01(T/0.3))})`;   // on the element, so the shake never bares an edge
  const [ca,cb]=m.asc?m.cols:m.from.map(f=>CLASSES[f.cls[0]].color);
  if(q<0 && m.asc) ascendRite(m,g,dot,w,h,cx,cy,hs);
  else if(q<0 && m.chord) chordRite(m,g,dot,w,h,cx,cy,hs);
  else if(q<0){   // the ritual: rune ring, sparks pulled in, trails
    const u=clamp01((T-MERGE.gather)/m.spin), on=clamp01(T/MERGE.gather), pow=u*u;
    g.save(); g.translate(cx,cy); g.globalCompositeOperation='lighter';
    const glow=g.createRadialGradient(0,0,0,0,0,R*1.5); glow.addColorStop(0,'#fff3c8'); glow.addColorStop(0.25,ca+'99'); glow.addColorStop(1,cb+'00');
    g.globalAlpha=0.15+0.75*pow; g.fillStyle=glow; g.beginPath(); g.arc(0,0,R*1.5,0,7); g.fill();
    const ink=g.createLinearGradient(-R,0,R,0); ink.addColorStop(0,ca); ink.addColorStop(1,cb); g.strokeStyle=ink; g.lineJoin=g.lineCap='round';
    const spinA=m.T*0.6+u*u*5;
    for(const [r,lw] of [[1.22,3],[1.02,1.5],[0.6,1.5]]){ g.globalAlpha=on*(0.55+0.45*u); g.lineWidth=lw; g.beginPath(); g.arc(0,0,R*r,-Math.PI/2,-Math.PI/2+Math.PI*2*on); g.stroke(); }
    g.save(); g.rotate(spinA); g.lineWidth=2;
    for(let i=0;i<16;i++){ g.save(); g.rotate(i/16*Math.PI*2); g.translate(0,-R*1.12); g.globalAlpha=on*(i/16<=u*1.15?1:0.3); g.beginPath();   // runes light up one by one
      g.moveTo(0,-6); g.lineTo(0,6); const s=hash(i)<0.5?-1:1, y=hash(i+40)*6-4; g.moveTo(0,y); g.lineTo(s*5,y-4); if(hash(i+80)<0.6){ g.moveTo(0,y+3); g.lineTo(-s*4,y+6); } g.stroke(); g.restore(); }
    g.restore();
    g.save(); g.rotate(-spinA*0.8); g.globalAlpha=on*(0.35+0.5*u); g.lineWidth=2;
    for(let k=0;k<2;k++){ g.beginPath(); for(let i=0;i<3;i++){ const a=k*Math.PI/3+i*Math.PI*2/3; g.lineTo(Math.cos(a)*R*1.02,Math.sin(a)*R*1.02); } g.closePath(); g.stroke(); } g.restore();
    for(let i=0;i<70;i++){ const f=(hash(i)+m.T*(0.6+hash(i+9)*0.7))%1, a=hash(i+200)*6.28+f*2.4, r=R*2.1*(1-f); dot(Math.cos(a)*r,Math.sin(a)*r,1+2.2*f,i%2?ca:cb,on*Math.sqrt(f)*(0.5+0.8*u)); }
    for(let i=0;i<2;i++) for(let k=16;k>0;k--){ const [x,y,s]=mergePos(m,i,Math.max(0,T-k*0.014),R); dot(x,y,ps*0.42*s*(1-k/22),i?cb:ca,0.13); }
    g.restore();
  } else {   // the reveal: light rays, shockwaves, debris, confetti, embers
    const cols=m.cols, n=m.tier.rays, L=Math.hypot(w,h)*0.75, rise=m.calm?1:easeOut(q/0.5);
    g.save(); g.translate(cx,cy); g.globalCompositeOperation='lighter';
    g.save(); g.rotate(m.calm?0:q*0.16);
    const grads=cols.map(col=>{ const gr=g.createRadialGradient(0,0,hs*0.2,0,0,L*rise); gr.addColorStop(0,col); gr.addColorStop(1,col+'00'); return gr; });
    for(let i=0;i<n;i++){ const a=i/n*Math.PI*2, wd=Math.PI/n*(i%2?0.75:0.45); g.globalAlpha=0.42; g.fillStyle=grads[i%cols.length]; g.beginPath(); g.moveTo(0,0); g.arc(0,0,L*rise,a-wd,a+wd); g.closePath(); g.fill(); }
    g.restore();
    const halo=g.createRadialGradient(0,0,0,0,0,hs*1.1); halo.addColorStop(0,'#fff6d8'); halo.addColorStop(1,'#ffd27a00');
    g.globalAlpha=0.55; g.fillStyle=halo; g.beginPath(); g.arc(0,0,hs*1.1,0,7); g.fill();
    if(!m.calm){
      for(let k=0;k<3;k++){ const p=clamp01((q-k*0.09)/0.75); if(p<=0||p>=1) continue; g.globalAlpha=1-p; g.strokeStyle=k?cols[k%cols.length]:'#fff'; g.lineWidth=16*(1-p)+1; g.beginPath(); g.arc(0,0,L*easeOut(p),0,7); g.stroke(); }
      for(let i=0;i<80;i++){ const life=0.7+hash(i)*0.8, p=q/life; if(p>=1) continue; const a=hash(i+300)*6.28, r=(90+hash(i+50)*260)*easeOut(p); dot(Math.cos(a)*r,Math.sin(a)*r+p*p*70,(2+hash(i+7)*4)*(1-p),i%4?cols[i%cols.length]:'#fff',1.3-p); }
      for(let i=0;i<34;i++){ const f=(hash(i)+q*(0.12+hash(i+5)*0.12))%1; dot((hash(i+60)-0.5)*w+Math.sin(q*1.5+i)*8,h*0.66-f*h,1+hash(i+3)*1.8,cols[i%cols.length],Math.sin(f*Math.PI)*clamp01(q)); }
    }
    g.restore();
    const conf=m.calm?0:m.tier.confetti+(m.fresh?40:0);
    for(let i=0;i<conf;i++){ const t0=q-0.25-hash(i)*0.6; if(t0<=0) continue; const x=hash(i+90)*w+Math.sin(t0*3+i)*14, y=-20+t0*(110+hash(i+70)*150); if(y>h) continue;
      g.save(); g.translate(x,y); g.rotate(t0*4+i); g.scale(1,Math.cos(t0*7+i)); g.globalAlpha=0.95; g.fillStyle=i%3?cols[i%cols.length]:'#ffd27a'; g.fillRect(-4,-2.5,8,5); g.restore(); }
  }
  g.globalAlpha=1;
  const amp=m.calm||q<0?0:9*(1-clamp01(q/0.45)), jit=q<0&&!m.calm?2.5*(m.asc?clamp01(1+q/ASCEND.charge):clamp01((T-MERGE.gather)/m.spin))**4:0;
  el.style.setProperty('--sx',(Math.sin(T*83)*(amp+jit)).toFixed(1)+'px'); el.style.setProperty('--sy',(Math.cos(T*97)*(amp+jit)).toFixed(1)+'px');
  for(let i=0;i<2;i++){ const e=$(i?'mgB':'mgA'); e.classList.toggle('hidden',q>=0||!!m.asc&&i>0); if(q>=0) continue;
    if(m.asc){ if(i) continue; const u=clamp01(1+q/ASCEND.charge), s=(0.6+0.4*easeOut(T/ASCEND.gather))*(1-0.14*u*u);
      e.style.width=e.style.height=hs+'px'; e.style.transform=`translate(${cx-hs/2}px,${cy-hs/2}px) scale(${s})`; e.style.filter=`brightness(${1+u*u*2.4})`; e.style.opacity=clamp01(T/0.2); continue; }
    if(m.chord){ chordFace(m,e,i,w,cx,cy,hs); continue; }
    const [x,y,s]=mergePos(m,i,T,R), u=clamp01((T-MERGE.gather)/m.spin);
    e.style.width=e.style.height=ps+'px'; e.style.transform=`translate(${cx+x-ps/2}px,${cy+y-ps/2}px) scale(${s})`; e.style.filter=`brightness(${1+u*u*1.6})`; e.style.opacity=1; e.lastElementChild.style.opacity=1-clamp01(u*3); }
  const he=$('mgHero'); he.classList.toggle('hidden',q<0); $('mgText').classList.toggle('hidden',q<0);
  $('mgFlash').style.opacity=m.calm?0:q<0?0.5*clamp01((q+0.12)/0.12):0.9*(1-clamp01(q/0.45));
  $('mgTap').style.opacity=q<0?0:clamp01((q-MERGE.tapAfter-0.6)/0.3);
  if(q<0) return;
  const pop=m.calm?1:0.5+0.5*backOut(q/0.4);
  he.style.width=he.style.height=hs+'px'; he.style.transform=`translate(${cx-hs/2}px,${cy-hs/2}px) scale(${pop})`;
  he.style.filter=m.calm?'':`brightness(${1+5*(1-clamp01((q-0.08)/0.45))}) drop-shadow(0 6px 14px #000)`;   // white-hot, then the colours come in
  const tx=$('mgText'); tx.style.top=cy+hs/2+14+'px';
  const at=[['mgKick',0.2],['mgName',0.3],['mgWho',0.5],['mgCls',0.6],['mgDps',0.75],['mgPerk',1.1],['mgNew',1.5]];
  for(const [k,t0] of at){ const e=tx.querySelector('.'+k); if(!e) continue; const p=m.calm?1:clamp01((q-t0)/0.28), stamp=k==='mgName'||k==='mgNew';
    e.style.opacity=clamp01(p*2); e.style.transform=stamp?`scale(${1+1.4*(1-easeOut(p))})`:`translateY(${14*(1-easeOut(p))}px)`; }
  const p=m.calm?1:easeOut((q-0.8)/MERGE.count), from=Math.min(m.before,m.after), num=Math.round(from+(m.after-from)*p);
  if(num!==m.shown){ if(m.shown>=0 && q>0.8) sfx('tick'); m.shown=num; $('mgNum').textContent=num; }
}

// ===================== LOOP =====================
let last=performance.now();
// Fixed-step simulation (F36): the sim always advances in SIM_STEP slices, G.speed times as many at 2x/3x, whatever the
// frame rate, so a seeded run (the daily quest) plays out the same on every device. A long stall (tab in the background)
// counts as at most SIM_MAX_FRAME of real time.
const SIM_STEP = 1/60, SIM_MAX_FRAME = 0.1;
let simAcc=0;
function simAdvance(realDt){
  simAcc+=Math.min(SIM_MAX_FRAME,Math.max(0,realDt))*G.speed;
  while(simAcc>=SIM_STEP-1e-9){ update(SIM_STEP); simAcc-=SIM_STEP; }
}
function frame(now){
  const dt=(now-last)/1000; last=now;
  if(G.home) drawTavern(now);
  else { if(!S.paused) simAdvance(dt); fitView(); draw(); }
  dragCheck();
  bookStep(Math.min(SIM_MAX_FRAME,Math.max(0,dt))); mergeStep(Math.min(SIM_MAX_FRAME,Math.max(0,dt))); panelStep(Math.min(SIM_MAX_FRAME,Math.max(0,dt)));
  updateUI(); newsStep();
  requestAnimationFrame(frame);
}
window.addEventListener('resize',()=>{ resize(); if(G.home) resizeHome(); });
// Save when the page is hidden or closed (the reliable moments on mobile), and every 5 s as a backstop.
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden') saveGame(); });
window.addEventListener('pagehide',saveGame);
setInterval(saveGame,5000);
applySettings(); loadRegion(0); loadSave(); resize(); showHome();
requestAnimationFrame(frame);
