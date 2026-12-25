// Warden's Watch: four story panels after every region: the road held, the fire, the climb, and what waits next. Loaded after story.js.
// ===================== STORY PANELS =====================
// openPanels(after) is called where the campfire used to open (talkStep(), marchOn()). It takes the campfire's lines up to the first
// thing the player must answer and gives them to the heroes at the fire as speech bubbles; the rest (choices, a question, a newcomer)
// follows in the campfire box as before. The other three panels speak from how the region went and who is in the party (panel-lines.js).
// `panels` = { S, i (which panel), T, list:[{kind, d, lines, word, art}], line, at, ... }. Follows the Story scenes setting, like every scene.
let panels=null;
const startLives = () => 20+((S.tale?.lives)|0);
function panelFacts(){
  const T=S.towers, sum=battleSummary('r'), top=sum.rows[0], all=(sum.total.dmg||0)+(sum.field.dmg||0), over=S.regionIdx===REGIONS.length-1, mc=mcHero(), by=S.towers.find(t=>t.uid===S.bossBy);
  const foe=storyNow()?.foe||G.faction, next=over?S.region:regionMap(S.regionIdx+1,mapFor(G.phase)), march=S.region.stronghold||over?null:G.faction, has=c=>T.find(t=>t.cls.includes(c));
  const downs=Object.values(S.downed||{}).reduce((a,n)=>a+n,0), downed=T.reduce((a,t)=>(S.downed?.[t.uid]|0)>(a?S.downed[a.uid]|0:0)?t:a,null), lost=Math.max(0,startLives()-S.lives);
  const star=T.reduce((a,t)=>!a||newsScore(t)>newsScore(a)||(newsScore(t)===newsScore(a)&&t.level>a.level)?t:a,null);
  return { lives:S.lives, lost, clean:lost===0, close:S.lives<=6, n:T.length, solo:T.length<2, over, next, foe, mc, star, news:star&&heroNews(star)[0]?.k, downs, downed,
    bossBy:by||null, bossMC:!!by&&by===mc, top:top?.t, topMC:!!top&&top.t===mc, share:all>0?(top?.v.dmg||0)/all:0, traps:all>0?(sum.field.dmg||0)/all:0,
    joined:taleAt()>0&&(S.joined||[]).some(u=>T.some(t=>t.uid===u)), kinds:new Set(T.map(t=>t.sp)).size, same:new Set(T.map(t=>t.sp)).size===1, plain:T.every(t=>!t.cls.length), multis:T.filter(t=>t.cls.length>1).length,
    heal:!!has('cleric'), slow:!!has('druid'), fighters:T.filter(t=>t.cls.includes('fighter')).length, weak:march==='undead'?has('cleric'):null, chill:march==='dragonkin'?has('druid'):null, muted:march==='dragonkin'?T.find(t=>t.cls.length===1&&t.cls[0]==='wizard'):null };
}
// What was heard before waits: a row loses weight each time it is spoken (G.said, saved), so ten regions do not repeat themselves.
const saidKey = r => (r.say?r.say[0]:r[0]).replace(/[^a-z]/gi,'').slice(0,14), heard = r => G.said?.[saidKey(r)]|0;
const turn = (a,k) => a[(Math.floor(hash(k*17+3)*a.length)+heard(a))%a.length];
const talkParts = t => t.split(' | ').map(x=>{ const i=x.indexOf(': '); return [x.slice(0,i),x.slice(i+2)]; });
function panelTok(t,f,who){ const nm=k=>who[k]?.look.name||'', m=who.m, V={ c:nm('c'), m:nm('m'), o:nm('o'), boss:bossName().split(',')[0], region:S.region.name, next:f.next.name, second:m?.with?.[0]||'the other one', n:m&&m===f.downed?S.downed?.[m.uid]|0:f.n, lives:f.lives, kind:KIND_NAMES[S.towers[0]?.sp]||'heroes' };
  return t.replace(/\[(\w+)\]/g,(a,k,i)=>(k==='boss'&&i&&!/[.?!"] $/.test(t.slice(0,i))?V[k].replace(/^The /,'the '):V[k])??a); }
const isCrew = t => typeof t.uid==='string' && t.uid.startsWith('crew:');
function buildPanels(items,keep){   // items = the campfire's plain lines
  const f=panelFacts(), s=storyNow(), used=[], T=S.towers, lead=f.mc||f.star, others=T.filter(t=>t!==lead), spoke={}, land=i=>{ const r=i===S.regionIdx?S.region:f.next; return { name:r.name, i, stronghold:!!r.stronghold, art:regionArt(r) }; };
  const pickOther=not=>{ const L=others.filter(t=>t!==not); if(!L.length) return null; const t=L.reduce((a,t)=>(spoke[t.uid]|0)<(spoke[a.uid]|0)?t:a); return t; };   // whoever has said the least
  const word=k=>PANEL_WORDS[k].find(([w])=>w(f))[1], w=r=>r.w-5*heard(r), at=t=>t&&T.find(o=>o.uid===t.uid);
  // An exchange between who = {c, m, o}, as bubbles. A hero who is not there cannot answer, so the row is passed over.
  const cast=m=>{ const c=m&&m===lead?pickOther(m):lead; return { c, m, o:others.length?others.filter(t=>t!==m&&t!==c).reduce((a,t)=>!a||(spoke[t.uid]|0)<(spoke[a.uid]|0)?t:a,null):null }; };
  const chat=(t,who)=>talkParts(t).map(([k,x])=>{ const h=who[k]; spoke[h.uid]=(spoke[h.uid]|0)+1; return { uid:h.uid, name:h.look.name, text:panelTok(x,f,who) }; });
  const say=(L,k)=>{ let best=null; for(const r of L){ if(!r.when(f)) continue; const who=cast(r.m?.(f)||null); if(talkParts(r.say[0]).some(([k])=>!who[k])) continue; if(!best||w(r)>w(best.r)) best={ r, who }; }
    if(!best) return []; used.push(saidKey(best.r)); return chat(turn(best.r.say,k),best.who); };
  const held=say(PANEL_HELD,1), heldParty=[...new Set([lead,...held.map(at),...others])].filter(Boolean).slice(0,3);
  // the fire: the campaign story, told by those who sit there
  const fire=[], seats=[lead], extra=[];
  for(const x of items){ const o=speaker(x.who), text=storyTok(x.text); if(o.kind==='nar'){ fire.push({ nar:true, text }); continue; }
    const spec=o.hero||(o.art&&typeof o.art!=='string'?{ ...o.art, uid:(CREW[PARTS[x.who]]?'crew:':'npc:')+(PARTS[x.who]||x.who), look:{ ...o.art.look, name:o.name.split(',')[0] } }:null);
    if(spec && x.who!=='v'){ if(!seats.some(t=>t.uid===spec.uid) && seats.length<5){ seats.push(spec); } if(seats.some(t=>t.uid===spec.uid)){ if(o.hero) spoke[spec.uid]=(spoke[spec.uid]|0)+1; fire.push({ uid:spec.uid, name:o.name, text }); continue; } }
    fire.push({ voice:speakerArt(o), foe:o.kind==='foe', name:o.name, text }); }
  if(!fire.length) fire.push(...say(PANEL_REST,3)); for(const t of T) if(!seats.includes(t) && seats.length<5) seats.push(t); seats.splice(5);
  // the climb: a friend at the foot of the hill (d.friend) calls up, and the hero answers
  const star=f.star, friend=star===lead?pickOther():lead, P=PANEL_PRAISE[f.news||'any']||PANEL_PRAISE.any, pr=Array.isArray(P)?P:P[star.cls[star.cls.length-1]]||PANEL_PRAISE.any;
  const grow=friend?chat(turn(pr,4),{ c:friend, m:star }):[{ uid:star.uid, name:star.look.name, text:rallyLine(star) }]; if(friend) used.push(saidKey(pr)); for(const l of grow) if(friend&&l.uid===friend.uid) l.below=true;
  // what waits: the villain speaks, somebody answers back, and somebody else looks at the road
  const v=G.story&&s&&!f.over&&PANEL_VILLAIN[G.story.id], how=f.clean?'clean':f.close?'close':'some', they=[];
  if(v){ const first=!heard([v[how]]), [line,back]=(first?v[how]:v.road[S.regionIdx-1]||v[how]).split(' | '), who=cast(null); if(first) used.push(saidKey([v[how]]));
    they.push({ foe:true, big:true, voice:s.villain.art===f.foe?'':speakerArt({...s.villain}), name:s.villain.name, text:line }); they.push(...chat(who[back[0]]?back:'c'+back.slice(1),who)); }
  if(!v||T.length>1) they.push(...say(PANEL_ANSWER.filter(r=>!v||r.m?.(f)!==lead),5)); const theyParty=[...new Set([lead,...they.map(at),...others])].filter(Boolean);
  const base={ foe:f.foe, lead, star, bad:f.close?2:f.lost>2?1:0, boss:!!f.bossBy, forts:S.forts.length>0, size:Math.min(1,taleAt()/14), over:f.over, land:land(S.regionIdx), next:land(f.over?S.regionIdx:S.regionIdx+1) };
  if(keep){ G.said||={}; for(const k of used) G.said[k]=(G.said[k]|0)+1; }
  return [['held',held,heldParty],['healed',fire,seats],['rose',grow,T,friend],['they',they,theyParty]].map(([kind,lines,party,friend])=>({ kind, word:word(kind), lines:lines.filter(Boolean), d:{...base, party, friend} }));
}
const PANEL_W=880, PANEL_H=1660;   // the part of the art that must stay on screen: this wide (in the middle) and this high (from the top)
// The caption has a dark plate of its own above the picture (`top` px high), so no picture and no bubble is ever behind or over it.
function panelView(){ const el=$('panels'), w=el.clientWidth, h=el.clientHeight, row=$('pnSkip').offsetTop+$('pnSkip').offsetHeight, cap=Math.round(clampN(h*0.085,34,72)), top=row+cap+10, room=h-top+PANEL_TIME.lip;
  const k=Math.min(w/PANEL_W,room/PANEL_H,Math.max(h/PA.H,Math.min(w/PA.W,h/PA.H*1.1))), dpr=Math.min(2,window.devicePixelRatio||1); return { w, h, k, dpr, row, cap, top, x:(w-PA.W*k)/2, y:Math.max(top-PANEL_TIME.lip,h-PA.H*k) }; }
function openPanels(after){
  const items=talkItems(), cut=items.findIndex(x=>x.name||x.star||x.pick||x.ask||x.note||x.who?.hood||(x.who?.crew&&items[items.indexOf(x)+1]?.who?.hood)), told=cut<0?items:items.slice(0,cut), rest=cut<0?[]:items.slice(cut);
  if(!S.towers.length) return openTalk(after,items);
  cancelMode(true); panels={ S, after, rest, i:-1, T:0, line:-1, at:0, done:{}, calm:reducedMotion(), list:buildPanels(told,true), V:null, snd:[], old:null };
  seenHero(panels.list[2].d.star);   // the muster on the next map brings somebody else forward
  document.activeElement?.blur?.(); $('panels').classList.remove('hidden'); S.paused=true; document.fonts?.load("700 40px 'Grenze Gotisch'"); panelSize(); panelNext();
}
function panelSize(){ const m=panels, V=m.V=panelView(), c=$('pnCv'); c.width=Math.round(V.w*V.dpr); c.height=Math.round(V.h*V.dpr); PA.setQ(Math.min(1,V.k*V.dpr)); for(const p of m.list) p.art=null; }
// Paints the next panel a step at a time: one step a frame while another plays, a frame's worth (12 ms) when it is waited for.
function panelPrep(p,wait){ const t0=performance.now(); if(!p) return true; if(!p.art){ p.art=PA.panel(p.kind,p.d); p.step=0; } const L=p.art.prep; do{ if(p.step>=L.length) return true; if(L[p.step]()===false) return false; p.step++; } while(wait && performance.now()-t0<12); return p.step>=L.length; }
function panelNext(){
  const m=panels, c=$('pnCv'); m.snd.forEach(s=>s.stop()); m.snd=[]; if(m.i>=0){ const o=m.old=document.createElement('canvas'); o.width=c.width; o.height=c.height; o.getContext('2d').drawImage(c,0,0); m.list[m.i].art=null; }
  m.i++; m.T=0; m.line=-1; m.done={}; $('pnSay').innerHTML=''; if(m.i>=m.list.length) return closePanels();
  const p=m.list[m.i]; m.ready=false; $('pnDots').innerHTML=m.list.map((_,i)=>`<i class="${i<=m.i?'on':''}"></i>`).join(''); $('pnTap').textContent='';
}
function closePanels(){ const m=panels; if(!m) return; panels=null; m.snd.forEach(s=>s.stop()); $('panels').classList.add('hidden'); $('pnSay').innerHTML=''; if(m.S===S) openTalk(m.after,m.rest); }
const holdFor = t => Math.max(PANEL_TIME.min,PANEL_TIME.base+PANEL_TIME.perChar*t.length)*(settings.bigText?1.15:1);
function panelSay(n){ const m=panels, p=m.list[m.i], l=p.lines[n]; m.line=n; m.at=m.T; if(!l) return; if(!m.calm) sfx('tick'); 
  const el=document.createElement('div'); el.className='bub '+(l.below?'low':l.nar?'nar':l.foe?'foe':l.voice?'npc':''); el.innerHTML=`${l.voice?`<span class="pnFace">${l.voice}</span>`:''}<div>${l.name?`<b>${esc(l.name)}</b>`:''}<p>${esc(l.text)}</p></div>${l.uid||(l.big&&!l.voice)?'<svg class="tail" viewBox="0 0 30 26" preserveAspectRatio="none" aria-hidden="true"><path d="M3 0C6 10 9 18 15 25C17 16 22 8 27 0"/></svg>':''}`;
  $('pnSay').innerHTML=''; $('pnSay').append(el); panelPlace(el,l); $('pnTap').textContent=m.i<m.list.length-1||n<p.lines.length-1?'Tap to go on':m.rest.length?'Tap to sit down':m.after?'Tap to march on':'Tap to close'; }
function panelPlace(el,l){   // over the head of whoever speaks, higher if somebody else's head is in the way, with a tail long enough to reach them
  const m=panels, V=m.V, art=m.list[m.i].art, X=x=>V.x+x*V.k, Y=y=>V.y+y*V.k, w=el.offsetWidth, h=el.offsetHeight, H=l.uid&&(l.below?art.heads.below:art.heads[l.uid])||null, tail=el.querySelector('.tail'), foe=l.big&&art.heads.foe;
  const hx=H?X(H[0]):V.w/2; let x=clampN(hx-w/2,10,V.w-w-10), y, len=22;
  if(foe) y=Y(foe[1])+18; else if(l.below) y=Y(H[1])-h-16; else if(!H) y=Math.max(V.top+8,Y(300));
  else { const want=Y(H[1])-h-20, near=Object.entries(art.heads).filter(([k,p])=>Array.isArray(p)&&k!=='foe'&&p!==H&&Y(p[1])<Y(H[1])+60&&Math.abs(X(p[0])-(x+w/2))<w/2+75*V.k&&k!=='below').map(([,p])=>Y(p[1])-h-8); y=Math.min(want,...near); }
  const y1=clampN(y,V.top+6,V.h-h-40); if(H) len=clampN(Y(H[1])-y1-h+2,16,150); el.style.left=x+'px'; el.style.top=y1+'px';
  if(tail){ const tx=clampN(hx-x-15,14,w-44); tail.style.left=tx+'px'; tail.style.height=len+4+'px'; tail.style.bottom=-len+'px'; tail.classList.toggle('up',!!foe); el.style.transformOrigin=`${tx+15}px ${foe?0:h}px`; } }
const clampN = (v,a,b) => Math.max(a,Math.min(Math.max(a,b),v));
function panelTap(){ const m=panels; if(!m || (m.i===0&&!m.calm&&m.T<0.35)) return; const p=m.list[m.i], B=PANEL_TIME[p.kind]; sfx('tick');
  if(!m.ready) return; if(m.line<0 && !m.calm){ m.T=Math.max(m.T,B.say); m.old=null; panelSay(0); } else if(m.line<p.lines.length-1) panelSay(m.line+1); else return panelNext(); panelDraw(); }
function panelStep(dt){
  const m=panels; if(!m) return; if(m.S!==S){ panels=null; $('panels').classList.add('hidden'); return; }
  const V=panelView(); if(V.w!==m.V.w||V.h!==m.V.h){ panelSize(); m.ready=false; }   // turned the phone: paint again at the new size
  const p=m.list[m.i], B=PANEL_TIME[p.kind]; if(!m.ready){ m.ready=panelPrep(p,true); if(!m.ready) return; if(m.line>=0) panelSay(m.line); }
  m.T+=dt; const T=m.T; if(m.calm){ if(m.line<0) panelSay(0); }
  else { for(const [b,k] of B.snd) if(!m.done[k] && T>=B[b]){ m.done[k]=true; m.snd.push(...sfx(k)); }
    if(m.line<0){ if(T>=B.say) panelSay(0); }
    else { const hold=holdFor(p.lines[m.line]?.text||''); if(T-m.at>=hold && m.line<p.lines.length-1) panelSay(m.line+1); else if(m.i<m.list.length-1 && T>=B.end && T-m.at>=hold+PANEL_TIME.tail) return panelNext(); } }
  { if(T>PANEL_TIME.slide) panelPrep(m.list[m.i+1]); panelDraw(); }
}
function panelDraw(){
  const m=panels, p=m?.list[m.i]; if(!p||!m.ready) return; const V=m.V, g=$('pnCv').getContext('2d'), T=m.calm?9:m.T, l=p.lines[m.line], B=PANEL_TIME[p.kind], z=V.k*V.dpr, q=m.calm||!m.old?1:easeOut(clamp01(T/PANEL_TIME.slide)), W=V.w*V.dpr, gap=PANEL_TIME.gap*V.w*V.dpr*0.2;
  g.setTransform(1,0,0,1,0,0); g.fillStyle='#120904'; g.fillRect(0,0,W,V.h*V.dpr); if(q<1) g.drawImage(m.old,-(W+gap)*q,0); else m.old=null;   // the next panel slides in like a turned page
  const ox=(W+gap)*(1-q); g.save(); g.beginPath(); g.rect(Math.max(0,V.x*V.dpr)+ox,Math.max(0,V.y*V.dpr),Math.min(W,PA.W*z),Math.min(V.h*V.dpr,PA.H*z)); g.clip(); g.setTransform(z,0,0,z,V.x*V.dpr+ox,V.y*V.dpr);
  const speaking=l?.uid&&(m.calm||m.T-m.at<holdFor(l.text)*0.8)?l.uid:null; p.art.draw(g,T,speaking); g.restore();
  g.setTransform(V.dpr,0,0,V.dpr,0,0); PA.plate(g,V.w,V.top); PA.words(g,p.word,clamp01((T-B.word)/0.4),V.w/2,V.row+V.cap*0.8,V.w-28,V.cap);
  if(m.i===0&&!m.calm&&T<0.4){ g.setTransform(1,0,0,1,0,0); g.fillStyle=`rgba(13,7,3,${1-T/0.4})`; g.fillRect(0,0,W,V.h*V.dpr); }
}
$('panels').addEventListener('click',panelTap);
$('pnSkip').onclick=ev=>{ ev.stopPropagation(); if(panels){ panels.i=panels.list.length-1; panelNext(); } };
window.addEventListener('keydown',ev=>{ if(!panels || ev.key==='Tab') return; if(ev.target.id==='pnSkip'&&[' ','Enter'].includes(ev.key)) return; ev.stopImmediatePropagation(); if([' ','Enter','ArrowRight'].includes(ev.key)){ ev.preventDefault(); if(!ev.repeat) panelTap(); } else if(ev.key==='Escape') $('pnSkip').click(); },true);
