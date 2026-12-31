// Warden's Watch: plays "The Thousandth Year", Ravi's three books (words, people and maps in year-books.js, pictures in year-art.js and year-scenes.js).
// Loaded after book.js, whose engine plays the films; ui.js comes later, so its functions may only be called while the game runs.
// ===================== THE THOUSANDTH YEAR =====================
// Every new campaign is this story: G.tale = 'year'. A run saved before it has no G.tale and goes on under the rules it began with, as do the daily quest
// and the Expedition. One phase = one book of ten regions; from Phase 4 on the road goes on without a story (Quest Board, decrees), with the same party.
//   G.year   { names (hero id -> name), p (picks of finished books), fallen, old (who held the bridge, who walked away), two, hold, guest, lit, heard (who first listened to the thrum) }, saved
//   t.who    which person of the story a hero is (YEAR_ALL). One hero per species card; a guest (YEAR_GUESTS) costs nothing and has no card
//   yearNew  { names } between the title film and the first region: nothing of the run before is touched until startYear()
// Heroes never merge here. One learns what another knows and both stay: a chord, doChord(). In Book Three only the egg teaches (picks with `chord`).
const YEAR_IDS = ['uninvited','river','nobodies'];
const YEAR_ALL = Object.fromEntries(YEAR_IDS.flatMap(b=>Object.entries(YEAR_FOUR[b]).map(([sp,h])=>[h.id,{ ...h, sp, book:b }])));
for(const id in YEAR_GUESTS) YEAR_ALL[id]={ ...YEAR_GUESTS[id], id, guest:true };
let yearNew=null;
const yearOn = () => (!G.side || questOn()) && G.tale==='year';
const drillOn = () => G.side?.k==='drill';
const yearCtx = () => !!yearNew || yearOn();
const yearBookId = (p=G.phase) => yearNew ? YEAR_IDS[0] : YEAR_IDS[Math.min(p,3)-1];
const yearBook = () => yearOn() && G.phase<=3 && G.story?.phase===G.phase ? YEAR_BOOKS[G.story.id]||null : null;
const yearFour = () => YEAR_FOUR[yearBookId()];
const phaseName = (p=G.phase) => yearOn() && p<=3 ? YEAR_BOOKS[YEAR_IDS[p-1]].title : `Phase ${p}`;
const phaseTitle = () => yearOn() && G.phase<=3 ? YEAR_BOOKS[YEAR_IDS[G.phase-1]].name : `Phase ${G.phase}`;
const curvePhase = () => yearOn() ? Math.max(1,G.phase-2) : G.phase;   // each book starts with new heroes, so each runs on the curve of a first phase
// HP of the foes by book: [wave of the book (1-80), x], straight lines between. This is the place to tune the story.
const YEAR_HP = {
  uninvited:[[1,1.1],[23,1.2],[25,1.05],[34,1.2],[40,1.25],[42,.88],[48,.72],[50,1.1],[56,1.1],[57,.8],[64,.95],[72,1.45],[80,1.9]],
  river:    [[1,1.4],[24,1.7],[32,1.5],[40,1.4],[48,1.3],[49,.8],[56,.7],[57,.66],[64,.75],[72,.75],[80,.75]],
  nobodies: [[1,.6],[8,.42],[14,.27],[17,.16],[24,.15],[25,.16],[40,.15],[48,.18],[56,.23],[64,.31],[65,.2],[72,.22],[80,.43]],   // these four begin without a thrum, and only the egg teaches them
};
// Reach decides who carries a battle: at Lv14 an elf saw 60% of the map's width from one spot, out of every foe's reach, and cleared a region alone. So range grows
// more slowly with levels here than in older runs (RANGE_PER_LEVEL), and past `full` only the share `past` of it counts.
const YEAR_REACH = { level:.015, full:170, past:.5 };
const YEAR_MERCY = { per:.12, most:3 };   // a book should be readable to its end: foes lose this share of their HP for each loss on the same map
const yearMercy = () => YEAR_MERCY.per*Math.min(YEAR_MERCY.most,questOn()?G.side.tries:lossesHere());
function yearHp(n){ if(G.phase>3) return 1; const C=YEAR_HP[YEAR_IDS[G.phase-1]], g=globalWave(n), i=C.findIndex(([w])=>g<=w); if(i<1) return (i?C.at(-1)[1]:C[0][1])*(1-yearMercy()); const [a,x]=C[i-1], [b,y]=C[i]; return (x+(y-x)*(g-a)/(b-a))*(1-yearMercy()); }

// ---- who is who ----
const heroWho = id => yearOn()||drillOn() ? S.towers.find(t=>t.who===id)||null : null;
const yearNames = () => yearNew?.names || G.year?.names || {};
const yearName = id => heroWho(id)?.look.name || yearNames()[id] || YEAR_ALL[id]?.name || '';
const yearPosted = sp => yearCtx() && !!heroWho(yearFour()[sp].id);
const yearLook = id => ({ ...YEAR_ALL[id].look, name:yearName(id) });
const cleanName = v => String(v||'').replace(/[<>&"]/g,'').trim().slice(0,12);
function keepNames(){ if(yearOn()) for(const t of S.towers) if(t.who) G.year.names[t.who]=t.look.name; return G.year; }
const recordOf = t => ({ id:t.who, sp:t.sp, name:t.look.name, look:{...t.look}, cls:[...t.cls], level:t.level, rank:t.rank|0, perk:t.perk||null });
const topTwo = n => originals().sort((a,b)=>!!a.absent-!!b.absent||b.rank-a.rank||b.level-a.level||b.cls.length-a.cls.length||(b.renown||0)-(a.renown||0)).slice(0,n).map(t=>t.who);   // the most grown of the four
const originals = () => Object.values(yearFour()).map(h=>heroWho(h.id)||{ who:h.id, sp:YEAR_ALL[h.id].sp, cls:h.cls?[h.cls]:[], level:1, rank:0, look:yearLook(h.id), absent:true });
// Whoever speaks: { name, sp, look, hero (a hero to draw, or null), foe }. The four, the guests, and the names a scene gives to a part.
const YEAR_PART = { x1:y=>y.two?.[0], x2:y=>y.two?.[1], fifth:y=>y.guest, fallen:y=>y.fallen, old1:y=>y.old?.[0], old2:y=>y.old?.[1], old3:y=>y.old?.[2], heard:y=>y.heard||topTwo(1)[0] };
function yearPerson(who){
  const y=G.year||{}, q=YEAR_PART[who]?.(y), id=typeof q==='string'?q:YEAR_ALL[who]&&!q?who:null;
  if(q && typeof q==='object') return { name:q.name, sp:q.sp, look:q.look, hero:q };
  if(id){ const t=heroWho(id), k=YEAR_ALL[id], c=k.cls; return { name:yearName(id), sp:k.sp, look:t?.look||yearLook(id), hero:t||{ sp:k.sp, cls:Array.isArray(c)?c:c?[c]:[], rank:0, level:1, look:yearLook(id) } }; }
  if(who==='boss'){ const f=y.fallen; return isFallenBoss()&&f?{ name:f.name, sp:f.sp, look:f.look, hero:f, foe:true }:{ name:bossName().split(',')[0], foe:true }; }
  return YEAR_FOLK[who]||{ name:who };
}
const yearNameRe = new RegExp(`\\b(${Object.values(YEAR_ALL).map(h=>h.name).join('|')})\\b`,'g'), yearByName = Object.fromEntries(Object.entries(YEAR_ALL).map(([id,h])=>[h.name,id]));
function yearTok(t){   // the player's own names, then the parts: both in one pass, so a name can't be replaced twice
  const y=G.year||{};
  return t.replace(new RegExp(yearNameRe.source+'|\\[(\\w+)\\]','g'),(m,name,k)=>name?yearName(yearByName[name])
    : k==='why1'||k==='why2'?yearTok(YEAR_WHY[y.two?.[k==='why1'?0:1]]||'') : k==='lit'?yearName(y.lit)||'One of them' : YEAR_PART[k]?yearPerson(k).name||m : m);
}
const yearFacts = () => ({ ...(G.year?.p||{}), side:G.story?.p?.side||G.year?.p?.side||'b', fell:G.year?.fallen?.id||'' });
function yearCast(){   // the pictures show your own heroes
  const put=(k,id,L)=>{ if(FIGS[id]) FIGS[k]={ ...FIGS[id], ...Object.fromEntries(['skin','hair','style','cloak','eyes'].map(q=>[q,L[q]])) }; };
  for(const h of Object.values(yearFour())) put(h.id,h.id,heroWho(h.id)?.look||yearLook(h.id));
  for(const k in YEAR_PART){ const q=YEAR_PART[k](G.year||{}); if(!q) continue; const id=typeof q==='string'?q:q.id; put(k,id,typeof q==='string'?yearPerson(k).look:q.look); }
  for(const id in YEAR_GUESTS) if(heroWho(id)) put(id,id,heroWho(id).look);
  if(G.year?.fallen && G.phase===2 && FIGS.fallen) Object.assign(FIGS.fallen,{ skin:'#a9bccf', eyes:'#2ec8e6', metal:'#c8d0dc' });
}

// ---- maps ----
const PLAIN = { speedMult:1, hpMult:1, splashMult:1, rangeMult:1, hazard:'' };
Object.assign(HAZARD_KINDS,{ stands:{ name:'the stands', fill:'#7a4a4a', rim:'#4a2f33' }, wall:{ name:'the wall', fill:'#6a6070', rim:'#3a2c48' }, water:{ name:'the river', fill:'#2f7f96', rim:'#6b5a3a' } });
Object.assign(REGION_ART,{
  'The Ring':   { grass:'#d9a865', light:'#eac485', dark:'#b98648', road:'#f0d4a0', roadDark:'#c9a06a', edge:'#6a4226', bits:'ripples' },
  'East Wall':  { grass:'#3f5f58', light:'#547a6c', dark:'#2c4645', road:'#a48d78', roadDark:'#7d6858', edge:'#231a24', leaf:['#23443f','#346056','#4f8270'], bits:'flowers' },
  'The Bridge': { grass:'#54505e', light:'#6f6878', dark:'#3a3644', road:'#b09a86', roadDark:'#857262', edge:'#201a26', leaf:['#2c3a44','#40525a','#5c7070'], bits:'embers' },
  'The Cradle': { grass:'#6f8f5a', light:'#a6c27a', dark:'#4a6a44', road:'#e0cfa0', roadDark:'#b09a68', edge:'#3a3020', bits:'flowers', thicket:['#4a7a4a','#3a6240'] },
});
// Heroes may not stand in the crowd, on the wall or in the water. Flat ellipses, so every rule that asks for ground (cards, drags, the red wash) knows it.
const RING_Y = [150,560], WALL_Y = 596, BANK_Y = 566;
const flatBlocks = (kind,y0,y1,skip) => { const L=[]; for(let x=-10;x<=490;x+=20) if(!skip||Math.abs(x-skip)>30) L.push({ kind, x, y:(y0+y1)/2, rx:16, ry:(y1-y0)/2, ty:1 }); return L; };
const RING_MAP = { ...REGIONS[0], ...PLAIN, name:'The Ring', icon:'swords', desc:'the drill, on the last night of the feast.', prop:'stone', scene:'ring', terrain:[], path:[[-20,250],[120,250],[120,420],[360,420],[360,270],[500,270]],
  hazards:{ blocks:[...flatBlocks('stands',-60,RING_Y[0]),...flatBlocks('stands',RING_Y[1],780)] } };
const lessonShown = k => k!=='merge' || (G.tale!=='year' && (G.started||oldCampaign));   // heroes merge only in runs from before the story
const yearMaps = {};
function yearMap(i, p=G.phase){   // region i of a book: the road it borrows, under its own name
  const id=YEAR_IDS[p-1], key=id+i; if(yearMaps[key]) return yearMaps[key]; const m=YEAR_MAPS[id][i], b=REGIONS[i], { from, ...own }=m, spot={ pos:b.pos, stronghold:b.stronghold };
  const r=from?{ ...regionMap(...from), place:'', art:REGIONS[from[0]].name, ...own, ...spot }:{ ...b, ...PLAIN, place:'', terrain:[], ...own, ...spot, scene:m.wall?'wall':'bridge', hazards:{ blocks:m.wall?flatBlocks('wall',WALL_Y-14,790):flatBlocks('water',BANK_Y-6,790,240) } };
  if(m.art==='The Cradle') r.hazards={ ...r.hazards, blocks:(r.hazards?.blocks||[]).map(b=>({ ...b, kind:'pond' })) };   // springs, not lava: it is a place to be born
  return yearMaps[key]=r;
}
const mapAt = i => drillOn() ? RING_MAP : questOn() ? questMap() : yearOn() && G.phase<=3 ? yearMap(i) : null;

const yearDice = n => { let s=n; return ()=>(s=(s*16807)%2147483647)/2147483647; };
function yrFlag(x,y,c){ ctx.beginPath(); ctx.moveTo(x-7,y); ctx.lineTo(x+7,y); ctx.lineTo(x,y+14); ctx.closePath(); inked(c,1.4); }
function yrBunting(x0,y0,x1,y1,sag){ const at=u=>[x0+(x1-x0)*u,y0+(y1-y0)*u+Math.sin(u*Math.PI)*sag]; ctx.beginPath(); ctx.moveTo(x0,y0); for(let i=1;i<=16;i++) ctx.lineTo(...at(i/16)); ctx.strokeStyle=MAP_INK; ctx.lineWidth=2; ctx.stroke();
  const n=Math.round(Math.hypot(x1-x0,y1-y0)/24); for(let i=0;i<n;i++) yrFlag(...at((i+.5)/n),['#e05a5a','#c77dff','#5ad1ff','#ff9f40','#ffe066'][i%5]); }
function yrLantern(x,y,r=70){ const g=ctx.createRadialGradient(x,y,2,x,y,r); g.addColorStop(0,'rgba(255,196,96,.75)'); g.addColorStop(1,'rgba(255,170,70,0)'); ctx.fillStyle=g; circle(x,y,r); ctx.fill(); ctx.beginPath(); ctx.roundRect(x-5,y-7,10,14,3); inked('#ffe08a',1.8); }
function yrCrowd(y0,y1,up,seed){   // rows of people on wooden benches, across the map and the land beside it
  const q=yearDice(seed), rows=Math.ceil((y1-y0)/25); ctx.fillStyle='#4a2f33'; ctx.fillRect(-1000,y0,2500,y1-y0);
  for(let r=0;r<rows;r++){ const y=up?y0+r*25+22:y0+r*25+18; ctx.beginPath(); ctx.rect(-1000,y+4,2500,9); inked(r%2?'#7d5242':'#8c5e48',1.6);
    for(let x=-390;x<880;x+=17+q()*4){ const c=['#7a4a5a','#4f5a86','#8a6a3a','#4a7060','#93503c','#6a5a80'][Math.floor(q()*6)], s=['#d8b090','#c98a5e','#a8764e','#e8d0b8'][Math.floor(q()*4)], h=q()<.15?6:0, yy=y-q()*3;
      ctx.beginPath(); ctx.roundRect(x-7,yy-6-h,14,14+h,5); inked(c,1.5); circle(x,yy-12-h,5.6); inked(up?s:['#3a2418','#6a4a2c','#b5551d','#d8d0e8','#2b2118'][Math.floor(q()*5)],1.5);
      if(up){ ctx.fillStyle=MAP_INK; circle(x-2,yy-12-h,.9); ctx.fill(); circle(x+2,yy-12-h,.9); ctx.fill(); }
      if(h){ ctx.strokeStyle=MAP_INK; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(x-6,yy-8); ctx.lineTo(x-9,yy-22); ctx.moveTo(x+6,yy-8); ctx.lineTo(x+9,yy-22); ctx.stroke(); ctx.strokeStyle=c; ctx.lineWidth=2.4; ctx.stroke(); } } }
}
function yrRail(y,dir){ ctx.beginPath(); ctx.rect(-1000,y-9,2500,18); inked('#a87048',2.4); ctx.fillStyle='rgba(255,230,180,.35)'; ctx.fillRect(-1000,y-6,2500,3); for(let x=-980;x<1480;x+=60){ ctx.beginPath(); ctx.rect(x-5,y-13,10,26); inked('#8a5636',2); } ctx.fillStyle='rgba(0,0,0,.2)'; if(dir>0) ctx.fillRect(-1000,y+9,2500,8); }
function yrStone(x,y,w,h,q,c='#857a8c'){ ctx.beginPath(); ctx.roundRect(x,y,w,h,2.5); inked(shade(c,(q()-.5)*.22),1.6); }
function yrWall(){   // the city wall with its gate, and the roofs of the feast behind it
  const y=WALL_Y, q=yearDice(5), stone=(a,b,c,d)=>yrStone(a,b,c,d,q); ctx.fillStyle='#3a2c48'; ctx.fillRect(-1000,y+20,2500,1200);
  for(let i=0;i<46;i++){ const x=-380+i*28+q()*10, yy=y+92+q()*110, w=34+q()*18; ctx.beginPath(); ctx.rect(x-w/2+3,yy,w-6,60); inked(['#c0a07a','#b89a88','#a89078'][i%3],1.8); ctx.beginPath(); ctx.moveTo(x-w/2-3,yy); ctx.lineTo(x,yy-20-q()*8); ctx.lineTo(x+w/2+3,yy); ctx.closePath(); inked(['#8a3a34','#3f5a78','#7a5a34','#6a3a5a'][i%4],1.8); ctx.fillStyle='#ffd070'; ctx.fillRect(x-4,yy+8,8,9); }
  ctx.fillStyle='rgba(0,0,0,.35)'; ctx.fillRect(-1000,y+56,2500,9); ctx.fillStyle='rgba(0,0,0,.25)'; ctx.fillRect(-1000,y-8,2500,10);
  ctx.beginPath(); ctx.rect(-1000,y,2500,56); inked('#6e6478',2.4); for(let r=0;r<3;r++) for(let x=-400+(r%2)*14;x<900;x+=29) stone(x,y+3+r*18,27,16);
  for(let x=-396;x<900;x+=38) if(Math.abs(x+12-240)>46) stone(x,y-14,24,18);
  for(const s of [-1,1]){ const x=240+s*52; ctx.beginPath(); ctx.rect(x-20,y-30,40,92); inked('#7d7288',2.4); for(let r=0;r<5;r++) stone(x-17,y-26+r*17,16,14),stone(x+1,y-26+r*17,16,14); for(const d of [-15,-1,13]) stone(x+d-5,y-42,11,14); }
  ctx.beginPath(); ctx.moveTo(208,y+62); ctx.lineTo(208,y+10); ctx.quadraticCurveTo(240,y-26,272,y+10); ctx.lineTo(272,y+62); ctx.closePath(); inked('#2a1c2e',2.4); ctx.save(); ctx.clip(); const g=ctx.createLinearGradient(0,y-10,0,y+62); g.addColorStop(0,'#5a3440'); g.addColorStop(1,'#ffb860'); ctx.fillStyle=g; ctx.fillRect(208,y-20,64,90); ctx.restore();
  for(const s of [-1,1]){ ctx.beginPath(); ctx.moveTo(240+s*32,y+8); ctx.lineTo(240+s*56,y+16); ctx.lineTo(240+s*56,y+72); ctx.lineTo(240+s*32,y+62); ctx.closePath(); inked('#7a4a2c',2.2); }
  yrBunting(-120,y+2,186,y-22,20); yrBunting(294,y-22,620,y+2,20); for(const x of [36,140,340,444]) yrLantern(x,y+8,58); yrLantern(188,y-46,64); yrLantern(292,y-46,64);
}
function yrBridge(){   // the river at the foot of the map and the one bridge over it, cracked in the middle
  const y=BANK_Y, q=yearDice(8), g=ctx.createLinearGradient(0,y,0,760); g.addColorStop(0,'#4f8fa0'); g.addColorStop(1,'#1c3a58');
  ctx.beginPath(); ctx.moveTo(-1000,y); for(let x=-1000;x<=1500;x+=30) ctx.lineTo(x,y+Math.sin(x*.05)*5+(q()-.5)*4); ctx.lineTo(1500,1800); ctx.lineTo(-1000,1800); ctx.closePath(); ctx.strokeStyle='#8a7a6a'; ctx.lineWidth=12; ctx.stroke(); inked('#2f6a86',2.4); ctx.fillStyle=g; ctx.fill();
  ctx.lineCap='round'; for(let i=0;i<150;i++){ const x=-400+q()*1300, yy=y+14+q()*240, w=8+q()*22; ctx.strokeStyle=`rgba(200,235,240,${.12+q()*.3})`; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(x-w,yy); ctx.quadraticCurveTo(x,yy-4,x+w,yy); ctx.stroke(); }
  ctx.fillStyle='rgba(0,0,0,.3)'; ctx.fillRect(196,y+6,104,900);
  for(const yy of [y+40,y+112,y+184,y+256]) for(const s of [-1,1]){ ctx.beginPath(); ctx.ellipse(240+s*50,yy+10,20,13,0,0,7); inked('#5f586a',2.2); }
  ctx.beginPath(); ctx.rect(200,y-14,80,900); inked('#8a7f8c',2.4); for(let r=0;r<54;r++) for(let k=0;k<4;k++) yrStone(202+k*19+(r%2?0:-3),y-12+r*17,18,16,q,'#9a8e98');
  for(const s of [-1,1]){ ctx.beginPath(); ctx.rect(240+s*42-6,y-22,12,910); inked('#6e6478',2.2); for(let r=0;r<16;r++) yrStone(240+s*42-8,y-24+r*56,16,18,q,'#7d7288'); }
  ctx.strokeStyle='#1c1424'; ctx.lineWidth=3; for(const [a,b,c,d] of [[204,650,238,664],[238,664,228,690],[238,664,278,676],[258,670,262,700]]){ ctx.beginPath(); ctx.moveTo(a,b); ctx.lineTo((a+c)/2+4,(b+d)/2-5); ctx.lineTo(c,d); ctx.stroke(); }
}
function yearGround(){   // called at the end of paintTerrain()
  const k=S.region.scene; if(!k) return; ctx.save();
  if(k==='ring'){ ctx.strokeStyle='rgba(255,244,214,.55)'; ctx.lineWidth=5; ctx.beginPath(); ctx.ellipse(240,355,218,176,0,0,7); ctx.stroke(); yrCrowd(-420,RING_Y[0]-8,true,11); yrRail(RING_Y[0]-8,1); yrCrowd(RING_Y[1]+8,1160,false,12); yrRail(RING_Y[1]+6,-1);
    yrBunting(-60,40,240,40,34); yrBunting(240,40,540,40,34); for(const x of [40,240,440]) yrLantern(x,RING_Y[0]-16,56); for(const x of [40,440]) yrLantern(x,RING_Y[1]+10,56); }
  else { ctx.fillStyle='rgba(18,14,52,.3)'; ctx.fillRect(-1000,-1000,2500,3000); (k==='wall'?yrWall:yrBridge)(); }
  ctx.restore();
}
function drawBridgeFolk(){   // the people of Dawnmere on the bridge, every frame, and how many are still to come
  if(S.region.scene!=='bridge' || S.state==='lost') return; const h=G.year?.hold, left=h?yearPeople():9000, calm=reducedMotion(), n=left>0?Math.min(20,4+Math.ceil(left/150)):0, L=[];
  for(let i=0;i<n;i++){ const f=((calm?0:S.time*.045)+i/n)%1; L.push([240+(hash(i*3)-.5)*46,BANK_Y+10+f*230,i]); }
  for(const [x,y,i] of L.sort((a,b)=>a[1]-b[1])){ const hop=calm?0:Math.abs(Math.sin(S.time*5+i))*1.6, c=['#7a4a5a','#4f5a86','#8a6a3a','#4a7060','#93503c'][i%5]; ctx.beginPath(); ctx.roundRect(x-4.5,y-11-hop,9,12,4); inked(c,1.3); circle(x,y-14.5-hop,3.8); inked(['#d8b090','#c98a5e','#a8764e','#e8d0b8'][i%4],1.3); if(i%3===0){ circle(x+5,y-8-hop,3); inked('#c9a46a',1.2); } }
  if(!h) return; const t=S.state==='play'&&left>0?`${left.toLocaleString('en-US')} still to cross`:'Everybody is across', k=view.k, y=BANK_Y+62; ctx.font=`900 ${15*k}px Georgia`; ctx.textAlign='center'; const w=ctx.measureText(t).width/2+12*k; ctx.beginPath(); ctx.roundRect(120-Math.min(w,112),y-13*k,2*Math.min(w,112),25*k,8*k); inked('#f0dcae',2*k); fitFont(t,['900 {n}px Georgia',15*k],2*Math.min(w,112)-12*k); ctx.fillStyle='#5a2e12'; ctx.textBaseline='middle'; ctx.fillText(t,120,y); ctx.textBaseline='alphabetic'; ctx.textAlign='left';
}

// ---- who comes down the road ----
// Straw men for the drill, the soldiers of the four crowns, and the hoods of Book Three. They are not on the Quest Board, so they stay out of Object.keys(FACTIONS).
const hideIn = (T,k,v) => Object.defineProperty(T,k,{ value:v, enumerable:false, configurable:true, writable:true });
{ const U=FACTIONS.goblins.units, D=FACTIONS.dragonkin.units;
  hideIn(FACTIONS,'straw',{ ...FACTIONS.goblins, name:'Straw men', units:{ ...U, grunt:{ name:'Straw man', hp:46, speed:46, reward:0, r:10, color:'#d9b45a' }, tank:{ name:'Straw dragon', hp:1e6, speed:34, reward:0, r:27, color:'#d9b45a' } } });
  hideIn(FACTIONS,'kings',{ ...FACTIONS.goblins, name:'Soldiers of the crowns', outrider:'The king\'s messenger', blurb:'Trained and armoured.', units:{ scout:{ ...U.scout, name:'Outrider' }, grunt:{ ...U.grunt, name:'Spearman' }, tank:{ ...U.tank, name:'Knight' }, swarm:{ ...U.swarm, name:'Militia' },
    boss:{ ...U.boss, name:'Champion', color:'#8a96a8', cry:'In the name of the four crowns!', phases:[ {at:0.66, act:'summon', role:'swarm', n:5, say:'To me, men!'}, {at:0.33, act:'dash', mul:2, dur:2.5, say:'Charge!'} ] } } });
  hideIn(FACTIONS,'cult',{ ...FACTIONS.dragonkin, name:'The Hoods', outrider:'A runner in grey', difficulty:3, blurb:'Patient, polite, and everywhere.', weak:[], resist:['fire'], units:{ scout:{ ...D.scout, name:'Listener' }, grunt:{ ...D.grunt, name:'Hood' }, tank:{ ...D.tank, name:'Temple drake' }, swarm:{ ...D.swarm, name:'Novice' },
    boss:{ ...D.boss, name:'Keeper of the Hoods', color:'#6a3a5a', weak:[], cry:'May we have it back, please?', phases:[ {at:0.66, act:'summon', role:'grunt', n:3, say:'Come to me, children.'}, {at:0.33, act:'shield', amt:0.25, say:'You could have been warm.'} ] } } }); }
FACTION_ART.kings={ ...FACTION_ART.goblins, bg:'#4a5a78' }; FACTION_ART.cult={ ...FACTION_ART.dragonkin, bg:'#4a2a4a' }; FACTION_ART.straw=FACTION_ART.goblins;
const strawLegs=(x,st)=>pd(`M${x},-6 L${x-2+st},1 M${x+1},-6 L${x+3+st},1 M${x+.5},-6 L${x+.5+st},1.6`,'',1.3,'#b98a34');
FOE_ART.straw={ ...FOE_ART.goblins,
  grunt(st){ pd('M0,2 V-18','',3.6); pd('M0,2 V-18','',1.8,'#8a5a30'); strawLegs(-3,st); strawLegs(3,-st); pd('M-7,-5 C-9,-13 -6,-17 0,-17 C6,-17 9,-13 7,-5 Q0,-2.6 -7,-5Z','#d9b45a',1.4); pd('M-5,-7 l3,-6 M0,-6 l1,-7 M5,-7 l-2,-6','',.9,'#a87c2c'); pd('M-8,-9.4 H8','',2.2,'#8a3a40');
    pd('M-6,-14 L-14,-17 M-13,-19 l-2,4 M6,-14 L14,-17 M13,-19 l2,4','',2.4); pd('M-6,-14 L-14,-17 M6,-14 L14,-17','',1.2,'#e8c878'); ell(0,-22,6.4,5.8); inked('#d8c0a0',1.4); pd('M-4,-26 L-9,-34 L-1,-28Z M4,-26 L9,-34 L1,-28Z','#d86a4a',1.2); pd('M-3.6,-24 l2.4,2.4 M-1.2,-24 l-2.4,2.4 M1.6,-24 l2.4,2.4 M4,-24 l-2.4,2.4 M-3,-18.6 q3,2 6,0','',1); },
  tank(st){ for(const x of [-13,9]){ circle(x,-2.6,4.4); inked('#7a4a2c',1.3); pd(`M${x-3},${-2.6+st} L${x+3},${-2.6-st} M${x+st},-5.6 L${x-st},.4`,'',1); } pd('M-20,-5 H17 V-8.4 H-20Z','#a06a3c',1.3);
    pd('M-14,-9 L-27,-15 L-24,-20 L-29,-25 L-13,-17Z','#d9b45a',1.3); pd('M-17,-8 C-19,-20 -8,-25 2,-23 C12,-21 14,-14 12,-8Z','#d9b45a',1.5); for(const x of [-13,-7,-1,5]) pd(`M${x},-10 l2,-9 M${x+3},-9.6 l1,-7`,'',.9,'#a87c2c'); pd('M-10,-9 V-22.4 M2,-9 V-23','',1.8,'#8a3a40');
    pd('M-6,-21 L-16,-37 L-10,-34 L-6,-40 L-2,-33 L4,-36 L2,-21Z','#e8d8b4',1.3); pd('M-6,-21 L-6,-39 M-3,-21 L-14,-35','',.9); pd('M5,-20 C5,-31 8,-35 13,-35 L18,-27 C14,-26 15,-18 12,-13Z','#d9b45a',1.4);
    pd('M9,-37 C9,-43 18,-43 22,-40 L32,-36 Q34,-31 31,-29.6 C23,-26 10,-27 9,-37Z','#d86a4a',1.4); pd('M18,-31.4 L31.6,-32','',1); pd('M20,-31.6 l1.4,3 1.4,-3Z M25,-31.8 l1.4,3 1.4,-3Z','#fff3d6',.7); pd('M12,-41 L5,-48 L8,-38Z M16,-42 L13,-49 L20,-41.4Z','#fff3d6',1.1); circle(18,-37,2.5); inked('#ffe066',1); circle(18.6,-36.8,1); ctx.fillStyle=MAP_INK; ctx.fill(); } };
const FACE_SKIN='#d8b090';
FOE_ART.kings={
  swarm(st){ foeLegs(st,-4,1,'#4a3a30',3.2,4.6,2); pd(`M9,-2 V${-24+st}`,'',3.6); pd(`M9,-2 V${-24+st}`,'',1.7,'#a5733f'); pd(`M6,${-24+st} v-5 M9,${-24+st} v-6 M12,${-24+st} v-5 M6,${-24+st} H12`,'',1.7); pd('M-5.6,-3 Q-6.6,-12 0,-12 Q6.6,-12 5.6,-3Z','#7a6a9a',2); circle(0,-17,6.4); inked(FACE_SKIN,2); pd('M-9,-18.6 Q-7,-25 0,-25 Q7,-25 9,-18.6Z','#9aa3ad',2); dot(2,-16.4,1,MAP_INK,0); dot(-1.6,-16.4,1,MAP_INK,0); },
  scout(st){ foeLegs(st*1.6,-4,1,'#3a4a6a',3,6,1.6); spun(8,-10,.9,()=>{ pd('M-.8,8 V-15 H.8 V8Z','#7a5230',1.1); pd('M-2.4,-14 L0,-21 L2.4,-14Z','#cfd6de',1.1); }); pd('M-5,-14 Q-16,-12 -18,-4 Q-10,-6 -4,-5Z','#8a3a40',1.5); pd('M-5,-4 Q-6,-15 0,-15 Q6,-15 5,-4Z','#5a6a92',1.6); circle(1,-20,5.8); inked(FACE_SKIN,1.6); pd('M-5,-20.6 Q-5,-28 1,-28 Q7,-28 7,-20.6 L3,-22 L-2,-22Z','#aab4c0',1.6); pd('M0,-28 Q-8,-34 -12,-27 Q-5,-28 -1,-25Z','#d8b03a',1.2); dot(3.4,-19.6,1,MAP_INK,0); dot(-.4,-19.6,1,MAP_INK,0); },
  grunt(st){ foeLegs(st,-4.6,1.2,'#4a4a5a',3.4,5); pd(`M10,0 L11,${-26+st}`,'',3.2); pd(`M10,0 L11,${-26+st}`,'',1.6,'#8a5a30'); pd(`M8.4,${-25+st} L11,${-33+st} L13.4,${-25+st}Z`,'#cfd6de',1.2); pd('M-6,-3 Q-7,-14 0,-14 Q7,-14 6,-3Z','#6a5a92',1.6); pd('M-6.4,-7 H6.4','',2,'#3a2618'); circle(1,-19,6.4); inked(FACE_SKIN,1.7); pd('M-7,-19.6 Q-7,-28 1,-28 Q9,-28 9,-19.6 H4.6 L3,-22 H-1 L-3,-19.6Z','#9aa6b6',1.6); pd('M1,-28 V-15.6','',1.6,'#c8d2de'); dot(4,-18,1,MAP_INK,0); dot(-1.4,-18,1,MAP_INK,0);
    pd('M-13,-14 H-1.6 V-6 Q-2,-1 -7.4,1 Q-13,-1 -13,-6Z','#b03a3a',1.7); pd('M-7.4,-13 V-1 M-12,-8.6 H-2.6','',1.6,'#ffd84a'); },
  tank(st){ foeLegs(st,-7,2,'#6a7484',5,6,1.5); pd('M-9,-24 Q-19,-9 -14,0 L-6,-2 L6,-4 L6,-22Z','#8a3a40',1.5); spun(14,-11,.35+st*.12,()=>{ pd('M-2,-3 L-2.6,-24 L0,-29 L2.6,-24 L2,-3Z','#dfe6ee',1.3); pd('M-5,-3 H5 V0 H-5Z','#d8b03a',1.2); }); pd('M-10,-3 C-14,-15 -10,-25 0,-25 C10,-25 14,-15 10,-3 Q0,1 -10,-3Z','#8f9bab',1.6); pd('M-5,-24 L-5,-3 M5,-24 L5,-3 M-11,-11 H11','',1,'#5f6a7a'); for(const s of [-1,1]){ ell(s*10,-20,5.4,4.6); inked('#aab6c6',1.4); }
    pd('M-7.6,-24 V-34 Q0,-41 7.6,-34 V-24 Q0,-20 -7.6,-24Z','#aab6c6',1.6); pd('M-6,-31 H7','',2.6,'#1c1424'); pd('M0.4,-37 V-22','',1.4,'#dfe6ee'); pd('M0,-38 C-4,-47 6,-47 9,-42 C5,-42 3,-41 3,-37Z','#b03a3a',1.2); },
  boss(st){ hobgoblin(st,{ skin:FACE_SKIN, plate:'#9aa6b6', dark:'#5f6a7a', helm:'#aab6c6', shine:'#e6edf4', cape:'#7a2e4a', horn:'#e7c25a', gold:'#e7c25a', blade:'#dfe6ee', crest:'#b03a3a', eye:'#ffffff' }); } };
const hooded = (st,A) => {   // robe, hood, a pale face in the dark of it
  foeLegs(st,-4,1,'#2a1c2e',3,4); if(A.staff){ pd('M11,1 L11.6,-34','',3.2); pd('M11,1 L11.6,-34','',1.6,'#8a6a4a'); halo(11.6,-37,6,A.lamp||'#8ff0c0',.35); dot(11.6,-37,2.8,A.lamp||'#8ff0c0',1.2); }
  pd(`M-9,-1 Q-8,-16 0,-17 Q8,-16 9,-1 Q4,${1+st} 0,-1 Q-4,${1-st} -9,-1Z`,A.robe,1.7); pd('M-1.4,-15 L-2.4,-2 M2,-15 L3,-2','',1,shade(A.robe,-.3)); pd('M-9.4,-15 C-11,-29 -3,-33 1,-32 C9,-31 11,-24 9.6,-15 Q0,-11 -9.4,-15Z',A.hood||A.robe,1.7);
  pd('M-4,-15.4 C-5.4,-25 -1,-27 2.4,-26.6 C7,-26 8,-21 7,-15.6 Q2,-13.6 -4,-15.4Z','#170f1c',1.1); dot(.4,-20.4,1.2,A.eye||'#ffe9a8',0); dot(4.6,-20.4,1.2,A.eye||'#ffe9a8',0); if(A.pin) dot(0,-12.4,1.8,'#e7c25a',.9); };
FOE_ART.cult={
  swarm(st){ ctx.save(); ctx.scale(.92,.92); hooded(st,{ robe:'#8a7a92' }); ctx.restore(); },
  scout(st){ hooded(st*1.5,{ robe:'#5a6a72' }); spun(9,-9,1,()=>pd('M-1.2,0 L-1.2,-9 L0,-12 L1.2,-9 L1.2,0Z','#dfe6ee',1)); pd('M-14,-10 q4,-1 6,1 M-15,-5 q4,-1 6,1','',1.2,'#c8d2de'); },
  grunt(st){ hooded(st,{ robe:'#6a4a6a', staff:1, pin:1 }); },
  tank:(st,c)=>FOE_ART.dragonkin.tank(st,'#6a4a72'),
  boss(st){ ctx.save(); ctx.scale(1.24,1.24); for(const s of [-1,1]) pd(`M${s*4},-30 C${s*8},-38 ${s*14},-36 ${s*15},-43 M${s*9},-36 L${s*8},-42`,'',3.2); for(const s of [-1,1]) pd(`M${s*4},-30 C${s*8},-38 ${s*14},-36 ${s*15},-43 M${s*9},-36 L${s*8},-42`,'',1.6,'#e8dcc0'); hooded(st,{ robe:'#4a2440', hood:'#5c2f50', staff:1, pin:1, lamp:'#ffcf6a', eye:'#b8ffe0' }); pd('M-2,-15 Q1.6,-6 5,-15Z','#e6e6ea',1.1); ctx.restore(); } };
FOE_ART.bosses.fallen=()=>{ const f=G.year?.fallen; if(!f) return FOE_ART.undead.boss(0); ctx.save(); ctx.translate(0,-3); drawHero({ x:0, y:0, sp:f.sp, cls:f.cls, rank:f.rank, look:{...f.look}, level:f.level, abil:[], pot:{} },false,{ bare:true, kick:0, size:1.02 }); ctx.globalCompositeOperation='source-atop'; ctx.fillStyle='rgba(60,130,180,.42)'; ctx.fillRect(-60,-80,120,110); ctx.restore(); };
BOSS_ART.kings=()=>{ const P=svgP, L=svgL, W=4; return `${P('M14 200C16 150 40 116 70 104L130 104C160 116 184 150 186 200Z','#7a2e4a',W)}${mirrored(P('M88 128C58 118 32 130 22 152C16 170 16 188 18 200L84 200Z','#8f9bab',W)+L('M34 158C46 144 62 140 78 144','#dfe6ee',4))}${P('M64 200L70 140L130 140L136 200Z','#6a5a92',W)}${P('M100 146V200M84 166H116','none',0)}${P('M56 78C56 34 78 18 100 18C122 18 144 34 144 78L140 132C124 148 76 148 60 132Z','#aab6c6',W)}${P('M66 74H134L130 96H70Z','#1c1424',W)}<circle cx="84" cy="85" r="4" fill="#fff"/><circle cx="116" cy="85" r="4" fill="#fff"/>${P('M94 20H106L108 140H92Z','#e6edf4',3.4)}${mirrored(L('M72 108V128M80 110V132','#5f6a7a',3.4))}${P('M96 20C80 -6 108 -20 134 -4C122 -4 112 4 108 20Z','#b03a3a',W)}`; };
BOSS_ART.cult=()=>{ const P=svgP, L=svgL, W=4; return `${mirrored(L('M78 34C60 10 34 14 26 -10M52 10L56 -12','#2a1a10',11)+L('M78 34C60 10 34 14 26 -10M52 10L56 -12','#e8dcc0',5))}${P('M10 200C14 150 40 118 66 106L134 106C160 118 186 150 190 200Z','#4a2440',W)}${P('M46 132C36 60 62 22 100 20C138 22 164 60 154 132C130 156 70 156 46 132Z','#5c2f50',W)}${P('M66 126C58 74 76 50 100 50C124 50 142 74 134 126C118 140 82 140 66 126Z','#170f1c',W)}${P('M78 118C74 84 84 66 100 66C116 66 126 84 122 118C116 134 84 134 78 118Z','#d8c8b0',3)}${mirrored('<ellipse cx="89" cy="92" rx="5" ry="6" fill="#b8ffe0"/><circle cx="89" cy="92" r="2.4" fill="#1c1424"/>'+L('M80 82C86 78 92 80 95 84','#e6e6ea',3.4))}${P('M84 112C90 104 110 104 116 112C120 140 108 172 100 180C92 172 80 140 84 112Z','#e6e6ea',3)}${P('M92 150L100 140L108 150L100 162Z','#e7c25a',3)}`; };
BOSS_ART.fallen=()=>{ const f=G.year?.fallen; return f?`<g>${portraitSVG(f,true).replace('<svg','<svg x="-6" y="-14" width="212" height="212"')}</g><rect x="-36" y="-20" width="272" height="220" fill="#3c82b4" opacity=".3"/>`:BOSS_ART.undead(); };
for(const k of ['kings','cult','fallen']) hideIn(BOSS_ART,k,BOSS_ART[k]); for(const k of ['kings','cult','straw']) hideIn(FOE_ART,k,FOE_ART[k]); hideIn(FOE_ART.bosses,'fallen',FOE_ART.bosses.fallen); for(const k of ['kings','cult','straw']) hideIn(FACTION_ART,k,FACTION_ART[k]);

const yearFoe = (i=S.regionIdx) => G.phase===1 ? (i>=7 && yearFacts().side==='a' ? 'kings' : 'goblins') : YEAR_BOOKS[YEAR_IDS[G.phase-1]].foe;
const yearBossRow = () => yearBook()?.ch[S.regionIdx].boss;
const isFallenBoss = () => yearBossRow()==='fallen' && !!G.year?.fallen;
const yearBossName = () => { const b=yearBossRow(); return typeof b==='object' ? b[yearFacts().side] : b==='fallen' ? G.year?.fallen?.name||'Somebody you know' : b; };
// The friend who comes back fights with what you taught them: one boss phase for each thrum, the first two of them.
const FALLEN_ACTS = { fighter:{ act:'shield', amt:.25 }, sorcerer:{ act:'dash', mul:2, dur:2.5 }, wizard:{ act:'breath', r:100, dur:2 }, druid:{ act:'summon', role:'swarm', n:5 }, cleric:{ act:'shield', amt:.2 } };
const FALLEN_SAYS = { fighter:'I can\'t put it down!', sorcerer:'I can\'t stop!', wizard:'Get back! Get back!', druid:'They follow me. I don\'t call them!', cleric:'It keeps mending me!' };
function yearBossUnit(u){ if(!isFallenBoss()) return u; const c=G.year.fallen.cls.slice(0,2); return { ...u, name:G.year.fallen.name, phases:(c.length?c:['fighter']).map((k,i)=>({ at:i?.33:.66, ...FALLEN_ACTS[k], say:FALLEN_SAYS[k] })) }; }

// ---- the wardens' own powers ----
// Book Two: the three who came home stand behind the four, one good blow each. Everywhere else the two powers of the game.
const OLD_POWERS = {
  druid:   { name:'Ice', icon:'snow', color:'#5ad1ff', r:64, cd:24, root:2.5, word:'CRACK!', blurb:'Everything in the circle stands still.' },
  wizard:  { name:'Fire', icon:'fire', color:'#ff7a2a', r:50, cd:48, dmg:95, dtype:'fire', word:'FWOOSH!', blurb:'Burns everything in the circle.' },
  sorcerer:{ name:'Storm', icon:'bolt', color:'#c77dff', r:58, cd:44, dmg:80, dtype:'lightning', word:'KZZT!', blurb:'Lightning for everything in the circle.' },
  fighter: { name:'Steel', icon:'swords', color:'#e05a5a', r:54, cd:36, dmg:48, root:1.2, dtype:'physical', word:'WHAM!', blurb:'Knocks everything in the circle flat.' },
};
function powersNow(){ if(!(yearOn() && G.phase===2 && G.year?.old?.length)) return POWERS; const y=G.year; if(y._pw?.k===y.old.length+'|'+y.guest) return y._pw.v;
  const v=Object.fromEntries(y.old.filter(o=>o.id!==y.guest).map(o=>{ const p=OLD_POWERS[YEAR_ALL[o.id].cls]; return [o.id,{ ...p, name:`${o.name}'s ${p.name}` }]; })); Object.defineProperty(y,'_pw',{ value:{ k:y.old.length+'|'+y.guest, v }, configurable:true, enumerable:false }); return v; }

// ===================== CHORDS: ONE LEARNS, BOTH STAY =====================
// The hero you picked learns ONE thing another hero can do (Ravi's rule): learn is fixed, the only choice is the ability. Whoever teaches keeps it.
// Levels and prices are in YEAR_CHORDS, by how many the learner will have; both need the level.
const chordsOpen = () => drillOn() || !(yearOn() && G.phase===3);
const chordGives = (learn,teach) => teach.cls.filter(k=>!learn.cls.includes(k));
const thrumIcon = k => DTYPES[CLASSES[k].dtype].icon;
const chordTag = (learn,teach) => chordGives(learn,teach).map(k=>`{${thrumIcon(k)}}${THRUM[k]}`).join(' ');
const thrums = L => L.length?L.map(k=>THRUM[k]).join(' and '):'nothing yet';
function chordLearn(t,k){ const cls=[...new Set([...t.cls,...k])].sort(); t.perk=perkOf(t)||(cls.length===2?cls.join('+'):null); t.cls=cls; }
const chordAfter = (t,k) => { const h={ ...t, cls:[...t.cls] }; chordLearn(h,[k]); return h; };
function doChord(learn,teach,k=chordGives(learn,teach)[0]){
  const cost=drillOn()?0:fuseCost(learn,teach); if(!canFuse(learn,teach) || !chordGives(learn,teach).includes(k)) return msg(whyNoFuse(learn,teach)); if(S.gold<cost) return msg(`This costs ${cost}{coin}`);
  const before=dps(towerStats(learn)), from=[{...learn,cls:[...learn.cls]},{...teach,cls:[...teach.cls]}]; S.gold-=cost; chordLearn(learn,[k]);
  learn.spent+=cost; S.selected=learn; const fresh=newPage(learn.cls);
  for(const c of learn.cls) burst(learn.x,learn.y,CLASSES[c].color,14); S.fx.push({k:'line',x1:teach.x,y1:teach.y-16,x2:learn.x,y2:learn.y-16,c:CLASSES[k].color,w:5,t:.8,m:.8},{k:'pillar',x:learn.x,y:learn.y,cs:learn.cls.map(c=>CLASSES[c].color),t:1.1,m:1.1});
  msg(`${learn.look.name} learned {${thrumIcon(k)}}${THRUM[k]}. ${teach.look.name} keeps it too.`);
  openChord({ t:learn, from, k, before, after:dps(towerStats(learn)), fresh }); emit('chord',{t:learn,with:teach}); saveGame();
}
// ---- the pictures of a chord: an ability is an orb of light in its colour, and the orbs a hero has are strung on one ring ----
const orb = (k,cls='') => `<span class="orb ${cls}" style="--c:${CLASSES[k].color}">${ic(thrumIcon(k))}</span>`;
const orbAt = (k,x,y,r,id) => `<defs><radialGradient id="${id}" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fffdf0"/><stop offset=".4" stop-color="${CLASSES[k].color}"/><stop offset="1" stop-color="${shade(CLASSES[k].color,-.35)}"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${r*1.5}" fill="${CLASSES[k].color}" opacity=".22"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})" stroke="#1c1016" stroke-width="3"/>${icAt(thrumIcon(k),x,y,r*1.25)}`;
// The ability leaves the one who teaches, crosses over as two winding strands, and joins the orbs the learner already has.
function chordArt(learn,teach,k){
  const c=CLASSES[k].color, face=(t,x,y,s)=>portraitSVG(t).replace('<svg',`<svg x="${x}" y="${y}" width="${s}" height="${s}"`), X=[238,136], strand=p=>{ let d=''; for(let i=0;i<=24;i++){ const u=i/24, x=X[0]+(X[1]-X[0])*u, y=76+Math.sin(u*Math.PI*2+p)*17*Math.sin(u*Math.PI)**.6; d+=`${i?'L':'M'}${x.toFixed(1)} ${y.toFixed(1)}`; } return d; };
  const L=learn.cls, own=L.map((q,i)=>orbAt(q,72+(i-L.length/2)*31,150,13,'cho'+i)).join(''), nx=72+(L.length/2)*31;
  return `<svg class="chArt" viewBox="0 0 320 176" role="img" aria-label="${THRUM[k]} goes from ${esc(teach.look.name)} to ${esc(learn.look.name)}"><defs><radialGradient id="chG"><stop offset="0" stop-color="${c}" stop-opacity=".55"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="150" cy="78" rx="150" ry="74" fill="url(#chG)"/>${[0,1,2,3,4,5,6,7,8].map(i=>`<circle cx="${132+hash(i)*120}" cy="${34+hash(i+20)*84}" r="${1.2+hash(i+40)*2}" fill="#fff3c8" opacity=".8"/>`).join('')}
    ${face(learn,10,4,124)}${face(teach,240,34,68)}
    <path d="${strand(0)}" fill="none" stroke="#1c1016" stroke-width="8" stroke-linecap="round"/><path d="${strand(Math.PI)}" fill="none" stroke="#1c1016" stroke-width="8" stroke-linecap="round"/><path d="${strand(0)}" fill="none" stroke="${c}" stroke-width="4.5" stroke-linecap="round"/><path d="${strand(Math.PI)}" fill="none" stroke="#fff3d6" stroke-width="4" stroke-linecap="round"/>
    <g class="chFly">${orbAt(k,189,76,21,'chN')}</g>
    <path d="M190 108C186 142 160 152 ${nx+20} 150" fill="none" stroke="${c}" stroke-width="3" stroke-dasharray="1 8" stroke-linecap="round"/><path d="M${72-L.length*15.5} 150H${nx}" stroke="#ffd27a" stroke-width="4"/>${own}<g class="chSlot">${orbAt(k,nx,150,13,'chS')}</g></svg>`;
}
function openChord(d){   // on the merge stage (ui.js)
  const {t,from,k}=d, calm=reducedMotion(), pk=MULTICLASS_PERKS[perkOf(t)], first=drillOn();
  merge={ ...d, chord:true, fresh:first||d.fresh, calm, cols:[CLASSES[k].color,...t.cls.filter(c=>c!==k).map(c=>CLASSES[c].color)], spin:first||d.fresh?MERGE.spin+1.3:MERGE.spinKnown+.7, say:[], fare:0, line:-1, tier:MERGE.tiers[Math.min(4,t.cls.length)], T:0, done:{}, S, snd:[], shown:-1 }; merge.hit=calm?0:MERGE.gather+merge.spin;
  from.forEach((h,i)=>{ $(i?'mgB':'mgA').innerHTML=`${portraitSVG(h)}<b style="background:${i?CLASSES[k].color:'#ffd27a'}">${esc(h.look.name)}</b>`; });
  $('mgSay').innerHTML=''; $('mgHero').innerHTML=portraitSVG(t);
  $('mgText').innerHTML=`<div class="mgKick">${esc(t.look.name)} learned</div><div class="mgName" style="color:${shade(CLASSES[k].color,.45)}">${THRUM[k]}</div>
    <div class="mgCls orbs">${t.cls.filter(c=>c!==k).map(c=>orb(c)).join('')}${orb(k,'new')}</div><div class="mgWho">now a ${className(t.cls)}</div>
    <div class="mgDps"${first?' style="display:none"':''}><b id="mgNum"></b> DPS<small>${d.after<d.before?'':'+'}${Math.round((d.after/d.before-1)*100)}% for ${esc(t.look.name)}</small></div>
    ${first||!pk?'':`<div class="mgPerk">${ic('star')}<span><b>${pk.name}</b> ${pk.blurb}</span></div>`}${!first&&d.fresh?`<div class="mgNew">${ic('book')}<span><b>New codex page</b> +${CODEX_REWARD}${ic('coin')}</span></div>`:''}`;
  document.activeElement?.blur?.(); $('merge').setAttribute('aria-label','A new ability'); $('merge').classList.remove('hidden'); S.paused=true; mergeDraw();
}
// The scene before the reveal. First half: the ability rises out of the teacher and crosses to the learner. Second half: it circles with the orbs the
// learner already has, closer and closer, until they are one light. Where things stand is a function of m.T alone, like the rest of the stage.
const CHORD_AT = { rise:.16, cross:.56 };   // shares of the way to the hit
const chordFaces = (w,cx,cy,hs) => ({ learn:[cx,cy+hs*.22,hs*.82], teach:[Math.min(w-hs*.27,cx+hs*.78),cy-hs*.78,hs*.46] });
function chordFace(m,e,i,w,cx,cy,hs){   // the two portraits: the learner in the middle, the teacher above, stepping back when the gift is given
  const F=chordFaces(w,cx,cy,hs), [x,y,s]=i?F.teach:F.learn, u=clamp01(m.T/m.hit), on=easeOut(m.T/.3), end=clamp01((u-CHORD_AT.cross)/(1-CHORD_AT.cross));
  e.style.width=e.style.height=s+'px'; e.style.transform=`translate(${x-s/2}px,${y-s/2+(1-on)*(i?-40:40)}px) scale(${i?1:1+.05*Math.sin(end*Math.PI)})`;
  e.style.opacity=on*(i?1-.55*end:1); e.style.filter=`brightness(${1+(i?0:end*end*1.8)+(i&&u<CHORD_AT.rise*1.6?Math.sin(clamp01(u/CHORD_AT.rise/1.6)*Math.PI)*.8:0)})`; e.lastElementChild.style.opacity=i?1:1-clamp01(end*3);
}
function chordRite(m,g,dot,w,h,cx,cy,hs){
  const F=chordFaces(w,cx,cy,hs), u=clamp01(m.T/m.hit), col=CLASSES[m.k].color, own=m.from[0].cls, [lx,ly,ls]=F.learn, [tx,ty,ts]=F.teach, r0=hs*.13;
  const ball=(k,x,y,r,a=1)=>{ const c=CLASSES[k].color; g.globalCompositeOperation='lighter'; const gl=g.createRadialGradient(x,y,0,x,y,r*2.6); gl.addColorStop(0,c+'cc'); gl.addColorStop(1,c+'00'); g.globalAlpha=a; g.fillStyle=gl; g.beginPath(); g.arc(x,y,r*2.6,0,7); g.fill(); g.globalCompositeOperation='source-over';
    const b=g.createRadialGradient(x-r*.3,y-r*.35,0,x,y,r); b.addColorStop(0,'#fffdf0'); b.addColorStop(.45,c); b.addColorStop(1,shade(c,-.35)); g.fillStyle=b; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); g.lineWidth=3; g.strokeStyle='#1c1016'; g.stroke(); const im=icImg(thrumIcon(k)); if(im.complete&&im.naturalWidth) g.drawImage(im,x-r*.66,y-r*.66,r*1.32,r*1.32); g.globalAlpha=1; };
  const q=easeOut(clamp01((u-CHORD_AT.rise)/(CHORD_AT.cross-CHORD_AT.rise))), end=clamp01((u-CHORD_AT.cross)/(1-CHORD_AT.cross)), n=own.length+1, turn=-Math.PI/2+end*end*Math.PI*5, R=(ls*.78)*(1-end**3), ring=i=>{ const a=turn+i/n*Math.PI*2; return [lx+Math.cos(a)*R,ly+Math.sin(a)*R]; };
  const [ex,ey]=[lx,ly-ls*.78], sx=tx, sy=ty, path=v=>{ const mx=(sx+ex)/2-hs*.5, my=Math.min(sy,ey)-hs*.12, a=(1-v)*(1-v), b=2*v*(1-v), c=v*v; return [a*sx+b*mx+c*ex,a*sy+b*my+c*ey]; };
  g.save(); g.lineCap=g.lineJoin='round';
  g.globalCompositeOperation='lighter'; const gl=g.createRadialGradient(lx,ly,0,lx,ly,ls*1.5); gl.addColorStop(0,'#fff3c8'); gl.addColorStop(.3,col+'99'); gl.addColorStop(1,col+'00'); g.globalAlpha=.12+.8*end*end; g.fillStyle=gl; g.beginPath(); g.arc(lx,ly,ls*1.5,0,7); g.fill();
  if(q>0 && end<.6) for(const [ph,c,lw] of [[0,col,6],[Math.PI,'#fff3d6',4]]){   // the chord: two strands winding round each other along the way
    g.globalAlpha=(1-end/.6)*.95; g.strokeStyle=c; g.lineWidth=lw; g.beginPath(); for(let i=0;i<=40;i++){ const v=q*i/40, [x,y]=path(v), [x2,y2]=path(Math.min(1,v+.02)), l=Math.hypot(x2-x,y2-y)||1, o=Math.sin(v*16+ph-m.T*7)*hs*.06*Math.sin(Math.PI*Math.min(1,i/40+.02)); g[i?'lineTo':'moveTo'](x-(y2-y)/l*o,y+(x2-x)/l*o); } g.stroke(); }
  for(let i=0;i<46;i++){ const f=(hash(i)+m.T*(.5+hash(i+9)*.6))%1; if(end>0){ const a=hash(i+200)*6.28+f*2.4, r=ls*1.5*(1-f); dot(lx+Math.cos(a)*r,ly+Math.sin(a)*r,1+2.2*f,i%2?col:CLASSES[own[i%own.length]].color,Math.sqrt(f)*end); } else if(q>0){ const [x,y]=path(q*f); dot(x+(hash(i+60)-.5)*hs*.24,y+(hash(i+80)-.5)*hs*.24,1+2*hash(i+3),i%3?col:'#fff3d6',.8*Math.sin(f*Math.PI)); } }
  if(end>0){ g.globalAlpha=.8; g.strokeStyle='#ffd27a'; g.lineWidth=3; g.beginPath(); g.arc(lx,ly,Math.max(0,R),0,7); g.stroke(); }
  g.restore();
  const show=easeOut(clamp01((u-.04)/.16)); own.forEach((k,i)=>{ const [x,y]=ring(i+1); ball(k,lx+(x-lx)*show,ly+(y-ly)*show,r0*(1-.25*end),show); });
  const up=clamp01(u/CHORD_AT.rise), [nx,ny]=end>0?ring(0):path(q); if(up>.2) ball(m.k,nx,ny,r0*(.5+.75*easeOut((up-.2)/.8))*(1-.3*end)*(end>0?1:1+.12*Math.sin(m.T*14)));
}
const chordWait = (t,o) => { const lv=mergeLevel(t,o), c=fuseCost(t,o); return t.level<lv?`${esc(t.look.name)} needs Lv${lv}`:o.level<lv?`${esc(o.look.name)} needs Lv${lv}`:!inReach(t,o)?'Too far apart until the wave ends':S.gold<c?`${c-Math.floor(S.gold)}${ic('coin')} short`:''; };
function chordPartners(t,only){   // the abilities t could learn, one card each; `only` = the hero t was dropped on
  if(drillOn()) return S.big?.stopped?t===G.side.b?doChord(t,G.side.a):msg(`Select ${G.side.b.look.name}: they are the one who tries it.`):undefined;
  if(!chordsOpen()) return msg('Only the egg teaches here: one thrum after each region.');
  const rows=Object.keys(CLASSES).filter(k=>!t.cls.includes(k)).map(k=>{ const T=(only?[only]:S.towers).filter(o=>o!==t&&o.cls.includes(k)).sort((a,b)=>!!chordWait(t,a)-!!chordWait(t,b)||b.level-a.level), o=T[0]; return o&&{ k, o, why:chordWait(t,o), d:dps(towerStats(chordAfter(t,k))) }; }).filter(Boolean).sort((a,b)=>!!a.why-!!b.why||b.d-a.d), was=dps(towerStats(t));
  openModal(`<h2>${ic('rings')}Learn</h2><div class="chWho"><span class="pv">${portraitSVG(t)}</span><span><b>What should ${esc(t.look.name)} learn?</b><span class="orbs">${t.cls.map(k=>orb(k)).join('')}${t.cls.length<5?'<span class="orb none">?</span>':''}</span></span></div>
    <div class="chGrid">${rows.map((r,i)=>`<button class="chOpt${r.why?' no':''}" data-i="${i}" style="--c:${CLASSES[r.k].color}">${orb(r.k,'big')}<b>${THRUM[r.k]}</b><small>${CLASSES[r.k].pick}</small><span class="from"><span class="pv">${portraitSVG(r.o)}</span>${esc(r.o.look.name)} Lv${r.o.level}</span><small class="st">${r.why?`${ic('lock')}${r.why}`:`${fuseCost(t,r.o)}${ic('coin')} · ${r.d<was?'':'+'}${Math.round((r.d/was-1)*100)}% damage`}</small></button>`).join('')||`<div class="li dim"><span>${S.towers.length<2?'Post another hero first.':`Nobody here knows anything new for ${esc(t.look.name)}.`}</span></div>`}</div>`,'',{close:true});
  $('card').querySelectorAll('.chOpt').forEach(b=>b.onclick=()=>{ const r=rows[+b.dataset.i]; chordCard(t,r.o,{ k:r.k, back:()=>chordPartners(t,only) }); });
}
function chordCard(learn,teach,o={}){   // what one ability would do for the hero who learns it. Dragging a hero onto another: the one you drag learns
  if(drillOn()) return chordPartners(learn);
  const gives=chordGives(learn,teach); if(!chordsOpen() || !gives.length) return msg(whyNoFuse(learn,teach)); if(!o.k && gives.length>1) return chordPartners(learn,teach);
  const k=o.k||gives[0], h=chordAfter(learn,k), was=towerStats(learn), st=towerStats(h), pct=Math.round((dps(st)/dps(was)-1)*100), why=chordWait(learn,teach), pk=!perkOf(learn)&&MULTICLASS_PERKS[perkOf(h)];
  openModal(`<h2>${ic('rings')}Learn ${THRUM[k]}</h2>${chordArt(learn,teach,k)}
    <div class="mrgName"><b>${esc(learn.look.name)} gains ${THRUM[k]}</b><small>and becomes a ${className(h.cls)}${pk?` · ${ic('star')}${pk.name}`:''}</small></div>
    <div class="gainDps${pct<0?' less':''}">${ic('swords')}<strong>${pct<0?'':'+'}${pct}%</strong><span>damage<b>${shortNum(dps(was))}<i></i>${shortNum(dps(st))}</b></span></div>
    <div class="gainTiles">${mergeGains(was,st).map(g=>`<div class="gainT${g.less?' less':''}">${g.fresh?'<em>New</em>':''}<strong>${ic(g.icon)}${g.big}</strong><small>${g.name}</small></div>`).join('')}</div>
    <div class="ascCard mcOut"><button id="mcGo"${why?' class="wait" disabled':' class="pri"'}>${why||`Learn ${THRUM[k]} for ${fuseCost(learn,teach)}${ic('coin')}`}</button></div>
    <div class="mrgFoot"><span>${ic('shield')}${esc(teach.look.name)} keeps ${THRUM[k]}</span></div>`,'',{close:o.back||true});
  $('mcGo').onclick=()=>{ closeModal(); doChord(learn,teach,k); };
}
// A story choice that hands out a thrum: who lacks it can learn it. 'fell' = the first of the fallen friend's that somebody lacks.
const chordClass = K => K.chord==='fell' ? (G.year?.fallen?.cls||[]).find(k=>S.towers.some(t=>!t.cls.includes(k))) : K.chord;
const chordLearners = K => { const k=chordClass(K); return k?S.towers.filter(t=>!t.cls.includes(k)):[]; };
const pickOpen = K => !(K?.path && !pathOffer().length) && !(K?.chord && !chordLearners(K).length) && !(K?.hero && !S.towers.length);   // false = there is nobody to ask about, so the question is passed over
// The first step of a path (after map 1): a gift, on one of the two paths only this hero's species has. Free, so nobody pays for the lesson.
const pathOffer = () => { const t=heroWho(YEAR_PART.heard(G.year||{})); return t?boardOf(t).filter(r=>!t.pot?.[r]).sort((a,b)=>!!POTENTIAL[b].sp-!!POTENTIAL[a].sp).slice(0,2):[]; };
function askYear(p,key,K,took){   // a question answered with a hero. false = an ordinary question
  if(K.chord){ const k=chordClass(K), T=chordLearners(K).slice(0,5); askCards(yearTok(K.ask),T.map(t=>({ art:portraitSVG({...t,cls:[...new Set([...t.cls,k])].sort()}), label:t.look.name, note:t.cls.length?`{${DTYPES[CLASSES[k].dtype].icon}}${className([...new Set([...t.cls,k])].sort())}`:`{${DTYPES[CLASSES[k].dtype].icon}}${THRUM[k]}` })),i=>{ const t=T[i]; chordLearn(t,[k]); G.year.lit=t.who; emit('chord',{ t, quiet:true }); sfx('fuseChord'); took(t.who); }); return true; }
  if(K.path){ const R=pathOffer(), t=heroWho(YEAR_PART.heard(G.year)); askCards(yearTok(K.ask),R.map(r=>({ art:ic(POTENTIAL[r].icon), label:POTENTIAL[r].name, note:POTENTIAL[r].nodes[0].blurb })),i=>{ G.year.heard=t.who; t.pot={ ...(t.pot||{}), [R[i]]:1 }; emit('potential',{ t, r:R[i], n:1 }); took(R[i],{ note:'gift' }); }); return true; }
  if(K.two){ const L=G.year.two.map(id=>originals().find(t=>t.who===id)); askCards(yearTok(K.ask),L.map(t=>({ art:portraitSVG(t), label:t.look.name, note:'Does not come back' })),i=>{ setFallen(L[i].who); took(L[i].who); }); return true; }
  return false;
}

// ---- what an answer changes (fx in the picks, see applyFx() in story.js) ----
// Each answer has its own effect, shown on its card before you pick. An effect with `next` starts with the next book, from the picks kept in G.year.p.
const yearFx = () => { const p=yearOn()&&G.phase>1&&G.phase<4&&G.year.p||{}, K=YEAR_BOOKS[YEAR_IDS[G.phase-2]]?.picks||{}; return Object.keys(K).map(k=>K[k].o?.[p[k]]?.fx).filter(f=>f?.next).map(f=>({ ...f, at:taleAt(G.phase,0) })); };
const fxShort = (f,when) => { const p=v=>Math.round(Math.abs(v-1)*100)+'%', n=f.n||1; return [f.hp?`{swords}Foes ${p(f.hp)} ${f.hp>1?'tougher':'weaker'}`:'', f.range?`{eye}${f.range>1?'+':'-'}${p(f.range)} range`:'', f.lives?`{heart}+${f.lives} lives`:'', f.forts?`{castle}Forts ${p(f.forts)} ${f.forts>1?'dearer':'cheaper'}`:''].filter(Boolean).join(', ')+(when?` · ${f.next?'next book, ':'next '}${n>1?n+' maps':'map'}`:''); };
on('wave',({n})=>{ if(n!==1 || !yearOn() || questOn() || !G.story) return; const i=taleAt(), L=[...G.story.fx,...yearFx()].filter(f=>i>=f.at&&i<f.at+(f.n||1)); if(L.length) msg(`What you chose: ${L.map(f=>fxShort(f)).join(', ')}`); });

// ---- guests, and the bridge ----
// Ibara and Una join YEAR_LATE.behind levels under the middle of the party, and train at a lower price until they have caught up. An old friend is as grown as the rest.
const YEAR_LATE = { behind:2, train:.5 };
const midLevel = T => T.length?Math.max(1,Math.floor(T.reduce((a,t)=>a+t.level,0)/T.length)):1;
const lateCost = t => yearOn() && Object.hasOwn(YEAR_GUESTS,t.who||'') && t.level<midLevel(S.towers.filter(o=>o!==t)) ? YEAR_LATE.train : 1;   // what training costs them, x the usual price
// Ibara was an elf with Steel and Storm until December 30, 2026. In a run where she had joined she turns into the goblin healer she is, and keeps what she learned.
const ibaraWas = t => t?.who!=='ibara' || t.sp!=='elf' ? t : { ...t, sp:'goblin', cls:[...new Set([...(Array.isArray(t.cls)?t.cls:[]),'cleric'])].sort(), look:{ ...t.look, ...(t.look?.skin==='#7a9a4a'?{ skin:YEAR_GUESTS.ibara.look.skin }:{}) } };
function addGuest(id){   // stands beside the four from now on, and free
  if(!yearOn() || heroWho(id)) return; const k=YEAR_ALL[id], T=S.towers, avg=Math.max(1,midLevel(T)-(Object.hasOwn(YEAR_GUESTS,id)?YEAR_LATE.behind:0)), rank=Math.max(0,ASCENSION.findIndex(a=>a.cap>=avg)), old=G.year.old?.find(o=>o.id===id), cls=old?old.cls:[].concat(k.cls||[]);
  G.year.guest=id; const [x,y]=freeSpot(240,300); T.push({ x, y, sp:k.sp, who:id, target:'first', cls:[...cls].sort(), abil:[], level:avg, baseCost:SPECIES[k.sp].cost, spent:SPECIES[k.sp].cost, cd:0, shot:0, look:old?{...old.look}:yearLook(id), uid:newUid(), renown:0, rank, pot:{}, ins:0, met:true, perk:cls.length===2?[...cls].sort().join('+'):null });
}
const onBridge = () => yearOn() && S.region.scene==='bridge';
const yearHold = () => onBridge() && G.year.hold || null;
const BRIDGE = { wave:6, people:2000 };   // after this wave the bridge breaks; how many are still to cross then. What follows is js/stand.js
function pickTwo(){ G.year.two=topTwo(2); }
function setFallen(id){ keepNames(); const L=originals(); G.year.fallen=recordOf(L.find(t=>t.who===id)); G.year.old=L.filter(t=>t.who!==id).map(recordOf); foeSprites.clear(); for(const k in unitImgs) if(k.startsWith('fallen')) delete unitImgs[k]; }
const yearFilm = (shots,end,last,o) => openFilm(yearShots(shots).map(bookShot),end,{ last, scene:true, ...o });
// With Story scenes off only the questions are left, because the game needs their answers.
const yearShots = L => settings.scenes||yearNew ? L : L.map(([sc,o,text,x={}])=>[sc,o,(text||'').split('\n').filter(l=>/^(\([^)]*\) )?@/.test(l)).join('\n'),{ if:x.if, d:.2 }]).filter(s=>s[2]);
function bridgeBreaks(){   // the sixth wave is over: two put a hand up, and you pick one
  if(!G.year.two) pickTwo(); cancelMode(true); S.selected=null; S.autoT=0; const B=yearBook();
  yearFilm(B.ch[S.regionIdx].mid,()=>{ if(!G.year.fallen) setFallen(G.story.p.fall||G.year.two[0]); const id=G.year.fallen.id, all=S.towers.reduce((a,t)=>a+dps(towerStats(t)),0); let t=heroWho(id);
    if(!t){ const h=originals().find(t=>t.who===id), top=Math.max(1,...S.towers.map(t=>t.level)); t={ ...h, absent:undefined, x:240, y:530, target:'first', abil:[], level:top, rank:Math.max(0,ASCENSION.findIndex(a=>a.cap>=top)), baseCost:1, spent:1, cd:0, shot:0, uid:newUid(), renown:0, pot:{}, ins:0 }; }
    t.hurt=0; t.downT=0; S.towers=[t]; G.year.hold={ id, mul:+Math.min(40,Math.max(1.5,all*1.5/Math.max(1,dps(towerStats(t))))).toFixed(2) };
    standPost(); S.paused=false; msg(`${t.look.name} stands on the bridge. Hold it until everybody is across.`); saveGame(); },'Tap to hold the bridge');
}
function yearStep(){   // every step of the simulation
  if(!yearOn() || S.state!=='play') return; if(onBridge() && S.wave===BRIDGE.wave && !S.waveActive && !G.year.hold && !panels && !merge && yearBook()) bridgeBreaks();
  standPost();
}

// ---- the first region teaches while it is played ----
const wallTell = (k,text,t=.8) => { const T=S.told||={}; if(T[k]) return; T[k]=1; (S.says||=[]).push({ t, who:'bodkin', text }); };
on('clear',()=>{ if(!yearOn() || questOn() || G.phase>1 || S.regionIdx>1) return; if(!S.towers.some(t=>t.level>1)) wallTell('train','Tap a hero, then Train. At level 5 you can hold what you made in the ring.'); else if(S.towers.length<4&&S.wave>1) wallTell('more','There\'s room on the road. Post the others when you can pay.'); });
on('level',({t})=>{ if(yearOn()&&G.phase===1&&!S.towers.some(o=>o.cls.length>1&&!YEAR_ALL[o.who]?.guest)&&S.towers.some(o=>o!==t&&(mergeFit(o,t)||mergeFit(t,o)))) wallTell('chord',S.waveActive?'Level 5, both of you! After this wave, pick who learns and tap Chord.':'Level 5, both of you! Pick who learns and tap Chord, like in the ring.',.4); });

// ===================== FROM BOOK TO BOOK =====================
const YEAR_FILM = {
  start:[['k',{ p:'victory' },`n: A thousand years ago / the goblins attacked. / Humans, elves and dwarves / beat them together.
n: There has been peace ever since. / That is what every child / in Dawnmere learns.`,{ tail:1, music:'legend' }],
    ['yr',{ at:'plain', t:'night', p:[['town',540,1130,1],['crowd',0,1300,.9]], who:[['bodkin',330,1690,1.6,'f'],['tam',760,1700,1.6,'f']] },`n: Every year, on this night, / all of Dawnmere / comes out to celebrate.
n: Bodkin the drillmaster / trains the four / who stand in the front row.
bodkin: Backs straight! They've been drinking since noon, and they can still see you.
n: Tam sells chestnuts / and keeps the score. / He has never once / got it right.
tam: Nine to nothing!
bodkin: We haven't started, Tam.`,{ tail:.6, music:'feast' }],
    ['k',{ p:'drill', pre:1 },`bodkin: Front row, step up! Tell them your names, and make it loud.`,{ tail:.4, music:'ring' }]],
  chord:[['k',{ p:'drill', crack:1 },`puck: That was your Steel, Brokk. I had it in my hands.
brokk: Then why is there lightning in my beard?
gerda: It's fading. Look.
bodkin: It isn't gone. You're just not strong enough to hold it yet.`,{ d:2.2, tail:.5, music:'crack' }],
    ['k',{ p:'feast' },`n: The crowd thought / the lightning was / part of the show.
tam: Bodkin? Who are all those people outside the wall?
bodkin: Nobody we invited. East wall, all four of you. *Run!*`,{ tail:.6, music:['after','outside','run'] }]],
};
for(const L of [...Object.values(YEAR_FILM),...Object.values(YEAR_BOOKS).flatMap(B=>[B.open,...B.ch.flatMap(c=>[c.arrive,c.fire,c.mid||[]])])]) for(const s of L) if(s[2]) s[2]=s[2].split('\n').map(l=>/^(\([^)]*\) )?n:/.test(l)?l:l.replaceAll('*','')).join('\n');   // *large words* belong to the narrator's lettering only

function newYear(){   // a new campaign
  yearNew={ names:{} }; leaveHome(); S.paused=true; const back=()=>{ yearNew=null; showHome(); };
  yearFilm(YEAR_FILM.start,()=>nameRow('uninvited',names=>{ yearNew.names=names; startDrill(); },{ back, title:'The front row', go:'Into the ring', skip:P.lessons.drill===2&&(names=>{ yearNew.names=names; startYear(); }) }),'Tap to go on');
}
// The four of a book, face by face. Their names are the only names a player can change.
function nameRow(book,go,o){
  let e=$('yrRow'); if(!e){ e=document.createElement('div'); e.id='yrRow'; e.setAttribute('role','dialog'); document.body.append(e); }
  const F=YEAR_FOUR[book], names=yearNames();
  e.innerHTML=`<h1>${o.title}</h1><p>${o.sub||'Tap a name to change it.'}</p><div class="g">${YEAR_ORDER.map(sp=>{ const h=F[sp], c=CLASSES[h.cls], n=names[h.id]||h.name; return `<label style="--c:${c?.color||'#c9a46a'}"><span class="f">${portraitSVG({ sp, cls:h.cls?[h.cls]:[], look:{...h.look,name:n}, rank:0, level:1 })}</span><input data-id="${h.id}" maxlength="12" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" aria-label="Name of the ${SPECIES[sp].name}${h.cls?` of ${h.land}`:''}" value="${esc(n)}">${c?`<b>${ic(DTYPES[c.dtype].icon)}${THRUM[h.cls]}</b><span>${h.land}</span>`:`<b>${h.land}</b><span>${h.say}</span>`}</label>`; }).join('')}</div><div class="sp"></div><button class="go">${o.go}</button>${o.skip?'<button class="alt">Skip the drill</button>':''}${o.back?`<button class="x" aria-label="Back to the tavern">${ic('close')}</button>`:''}`;
  e.hidden=false; e.scrollTop=0; S.paused=true; const read=()=>Object.fromEntries([...e.querySelectorAll('input')].map(i=>[i.dataset.id,cleanName(i.value)||YEAR_ALL[i.dataset.id].name])), done=f=>()=>{ const n=read(); e.hidden=true; e.innerHTML=''; sfx('coin'); f(n); };
  e.querySelectorAll('input').forEach(i=>{ i.onkeydown=ev=>{ ev.stopPropagation(); if(ev.key==='Enter') i.blur(); }; i.onblur=()=>{ if(!cleanName(i.value)) i.value=YEAR_ALL[i.dataset.id].name; }; i.onfocus=()=>i.select(); });
  e.querySelector('.go').onclick=done(go); if(o.skip) e.querySelector('.alt').onclick=done(o.skip); if(o.back) e.querySelector('.x').onclick=done(o.back);
}
const nameRowOpen = () => !!$('yrRow') && !$('yrRow').hidden;
function startYear(){   // from here on the run before is gone
  const names=yearNew.names, st=G.side?.stash; document.body.classList.remove('lesson'); document.querySelectorAll('.coachAt').forEach(e=>e.classList.remove('coachAt'));
  if(st){ G.side=null; Object.assign(G,{ phase:st.phase, faction:st.faction, build:st.build, sigils:st.sigils, started:false }); if(st.started) loadSave(); }
  if(G.started) syncRoster(); clearSave(); P.lessons.drill=2; saveProfile();
  Object.assign(G,{ saveNote:'', phase:1, sigils:0, started:false, needFaction:false, mutator:null, needMutator:false, story:null, told:'', said:{}, losses:null, warned:null, heart:null, mc:null, tale:'year', year:{ names, p:{} }, build:'dwarf', fortRow:false }); yearNew=null;
  loadRegion(0); leaveHome(); G.started=true; S.paused=false; saveGame(); resize(); arrive(); if(!panels) msg('Hold the gate. Each post costs gold, so choose who goes first.');
}
function nextBook(){   // the last fire of a book has been read: new names, new heroes, the same world
  const p=G.phase+1, id=YEAR_IDS[p-1], B=YEAR_BOOKS[id]; closeModal(); keepNames();
  nameRow(id,names=>{ const y=G.year; syncRoster(); y.p={ ...y.p, ...G.story?.p }; y.names={ ...y.names, ...names }; y.guest=null; y.hold=null; y.lit=null;
    Object.assign(G,{ phase:p, sigils:0, mutator:null, needMutator:false, needFaction:false, story:null, told:'', losses:null, build:'dwarf' }); loadRegion(0); S.arrive=true; S.paused=false; saveGame(); resumePending(); },
    { title:B.name, sub:`${B.title}. New faces: tap a name to change it.`, go:`Begin ${B.title}` });
}
function yearMarch(i){   // before region i is loaded with today's party
  if(G.phase===2 && i===9 && G.year.old?.length) addGuest([...G.year.old].sort((a,b)=>b.level-a.level)[0].id);   // one of the old four comes along to the last house
}
function yearArrive(){ const B=yearBook(), i=S.regionIdx, L=[...(i&&settings.scenes?[KW.trip()]:[]),...yearShots([...(i?[]:B.open),...B.ch[i].arrive]).map(bookShot)], end=()=>{ S.paused=!$('modal').classList.contains('hidden'); saveGame(); if(!S.paused) pendingPick(); }; if(!L.length) return end(); openFilm(L,end,{ last:'Tap to defend', scene:true }); }
function yearFire(after){ if(G.phase===1 && !G.year.heard) G.year.heard=topTwo(1)[0]; const L=yearShots(yearBook().ch[S.regionIdx].fire); if(!L.length) return endCamp(after); openFilm(L.map(bookShot),()=>endCamp(after),{ last:after?'Tap to march on':'Tap to go on' }); }
function retrySay(){ const B=yearBook(); if(B) (S.says||=[]).push({ t:1.6, who:'boss', text:B.broke[S.regionIdx>5?1:0] }); if(B && yearMercy()) msg(`Once more. The foe is worn down too: {heart}-${Math.round(yearMercy()*100)}%`); }   // after a loss, in place of a scene: one line from the other side
function cleanYear(y){   // from a save
  if(!y || typeof y!=='object') return { names:{}, p:{} }; const o=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{}, id=v=>typeof v==='string'&&Object.hasOwn(YEAR_ALL,v)?v:null;
  const rec=r=>r&&id(r.id)?{ id:r.id, sp:YEAR_ALL[r.id].sp, name:cleanName(r.name)||YEAR_ALL[r.id].name, look:{...YEAR_ALL[r.id].look,...o(r.look)}, cls:(Array.isArray(r.cls)?r.cls:[]).filter(k=>Object.hasOwn(CLASSES,k)), level:num(r.level,1,MAX_LEVEL,1)|0, rank:num(r.rank,0,ASCENSION.length-1,0)|0, perk:MULTICLASS_PERKS[r.perk]?r.perk:null }:null;
  foeSprites.clear(); const two=(Array.isArray(y.two)?y.two:[]).filter(id);
  return { names:Object.fromEntries(Object.entries(o(y.names)).filter(([k,v])=>id(k)&&cleanName(v)).map(([k,v])=>[k,cleanName(v)])), p:Object.fromEntries(Object.entries(o(y.p)).filter(([k,v])=>/^\w{1,12}$/.test(k)&&typeof v==='string').slice(0,60).map(([k,v])=>[k,v.slice(0,24)])),
    fallen:rec(y.fallen), old:(Array.isArray(y.old)?y.old:[]).map(rec).filter(Boolean).slice(0,3), two:two.length===2?two:null, guest:id(y.guest), lit:id(y.lit), heard:id(y.heard), torn:cleanTorn(y.torn), quests:cleanQuests(y.quests), hold:id(y.hold?.id)?{ id:y.hold.id, mul:num(y.hold.mul,1,40,2) }:null };
}

// ===================== THE DRILL =====================
// Two heroes, seven straw men, one straw dragon, one chord. A lesson like the others (lessons.js), but part of the opening: leaving it goes on with the story.
hideIn(LESSONS,'drill',{ name:'The drill', icon:'swords', gold:0, hp:1, heroes:[], wave:[], offer:()=>false, steps:[
  { text:()=>S.placing?'Now tap the sand, beside the road.':`Tap ${yearName('brokk')}'s card.`, el:['#build [data-sp=dwarf]'], sp:'dwarf', done:'yr:a' },
  { text:()=>S.placing?'Anywhere near the road.':`Now ${yearName('puck')}.`, el:['#build [data-sp=elf]'], sp:'elf', done:'yr:b' },
  { text:()=>S.waveActive?'They fight on their own. You choose where they stand.':'Let the straw men in.', el:['#bWave'], wave:true, done:'yr:c' },
  { text:()=>S.waveActive?'Nobody has ever knocked it over.':'Now the straw dragon. It wins every year.', el:['#bWave'], wave:true, done:'yr:d' },
  { text:()=>`Not a scratch! Strike together: drag ${yearName('puck')} onto ${yearName('brokk')}.`, el:['#bFuse'], drag:true, done:'yr:e' },
  { text:()=>'What was that?', el:[], done:'yr:f' } ] });
const drillStep = ev => { if(lessonStep()?.done!==ev) return; G.side.step++; sfx('coin'); G.side.seen=null; };
const strawWave = L => L.flatMap(([role,n])=>Array.from({length:n},()=>({ role, j:.5, traits:[] })));
function startDrill(){
  closeModal(); enterSide('lesson',{ k:'drill', step:0, back:'home', faces:[] }); G.faction='straw'; G.speed=1; G.fortRow=false; sideSetup(0,{ gold:0, hpMul:1, seed:3, noPowers:true }); S.banner=0; S.paused=false; S.nextQueue=strawWave([['grunt',7]]); msg('');
  document.body.classList.add('lesson'); lessonUi(); resize();
}
on('place',({t})=>{ if(!drillOn()) return; S.gold=0; if(t.sp==='dwarf'){ G.side.a=t; drillStep('yr:a'); } else { G.side.b=t; drillStep('yr:b'); } });
on('clear',()=>{ if(!drillOn()) return; S.gold=0; if(G.side.step===2){ drillStep('yr:c'); S.nextQueue=strawWave([['tank',1]]); } });
function drillTick(dt){
  if(!drillOn() || S.state!=='play') return; const e=S.enemies.find(e=>e.role==='tank');
  if(e){ S.big=e; if(!e.stopped && e.d>(e.stopAt??=strawStop())){ e.stopped=true; e.speed=0; drillStep('yr:d'); S.selected=G.side.b; } e.hp=Math.max(e.hp,e.maxHp*.97); }
  if(S.fallT>0 && (S.fallT-=dt)<=0) drillDone();
}
function strawStop(){   // where the straw dragon halts: near the heroes, but not on top of them
  let best=0, at=.45; for(let k=.3;k<=.7;k+=.02){ const [x,y]=posAt(S.path.total*k), d=Math.min(...S.towers.map(t=>dist(x,y-32,t.x,t.y-14))), v=d>105?105-(d-105)*.3:d; if(v>best){ best=v; at=k; } } return S.path.total*at; }
function strawFalls(t){   // the chord's one blow
  drillStep('yr:e'); const e=S.big; if(!e) return; const c=['#e05a5a','#c77dff','#ffffff'];
  for(let i=0;i<9;i++) S.fx.push({ k:'line', x1:t.x+(i%3-1)*5, y1:t.y-20, x2:e.x+(i*37%41-20), y2:e.y-(i*23%44), c:c[i%3], w:7-i*.5, t:.5+i*.03, m:.6 });
  for(const k of c) burst(e.x,e.y-20,k,30); burst(e.x,e.y-20,'#d9b45a',50); S.fx.push({ k:'ring',x:e.x,y:e.y-14,r:80,c:'#fff3c8',t:.6,m:.6 },{ k:'comic',x:e.x,y:e.y-50,s:'KRAKOOM!',c:'#c77dff',t:1.4,m:1.4,rot:-.08 });
  S.shake=.7; S.shakeAmp=8; sfx('fuseBoom'); sfx('flameStrike'); e.dead=true; S.enemies=S.enemies.filter(x=>x!==e); S.selected=null; S.fallT=1.6;
}
function drillDone(){ closeMerge(); closeModal(); S.fallT=0; S.paused=true; yearFilm(YEAR_FILM.chord,startYear,'Tap to defend the wall'); }

// ---- the cards of the four ----
function yearCards(){   // each frame, before updateUI() goes through the cards: faces and names instead of species while a story is on
  const on=yearCtx(); for(const [sp,b] of Object.entries(buildBtns)){ if(!on){ if(b._yr){ b._yr=''; b.classList.remove('yrC','out'); b.style.order=''; b.innerHTML=buildCard(sp); } continue; }
    const h=yearFour()[sp], t=heroWho(h.id), n=yearName(h.id), k=[h.id,n,!!t,(t?.cls||[]).join()].join('|'); if(b._yr!==k){ b._yr=k; b.dataset.sp=sp; b.classList.add('yrC'); b.style.order=YEAR_ORDER.indexOf(sp); b.style.setProperty('--c',CLASSES[h.cls]?.color||'#c9a46a');
      b.innerHTML=`<span class="yrF">${portraitSVG(t||{ sp, cls:h.cls?[h.cls]:[], look:yearLook(h.id), rank:0, level:1 })}</span><b>${esc(n)}</b><small><span class="pc"></span><span class="coin">${ic('coin')}</span></small>`; } b.classList.toggle('out',!!t||!!yearHold()); }
}
const cardShut = sp => yearCtx() && (questOn() || yearPosted(sp) || !!yearHold() || (drillOn() && lessonStep()?.sp!==sp));
const cardSays = sp => !yearCtx() ? '' : yearPosted(sp) ? 'Posted' : questOn() ? 'At home' : yearHold() ? 'Across' : drillOn() ? (lessonStep()?.sp===sp?'Free':THRUM[yearFour()[sp].cls]) : '';
const partyFullSays = () => yearOn() ? 'All your heroes are posted' : `Your party is full (${S.towers.length}/${partyCap()}). Multiclass two heroes to make room, or Dismiss one.`;
