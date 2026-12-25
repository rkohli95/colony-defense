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
const panelRow = (L,f) => { const w=r=>r.w-5*heard(r); return L.filter(r=>r.when(f)).reduce((a,r)=>!a||w(r)>w(a)?r:a,null); };
function panelTok(t,f,m){ const V={ captain:f.mc?.look.name||mcLook()?.look.name||'Captain', boss:bossName().split(',')[0], region:S.region.name, next:f.next.name, name:m?.look.name||'', n:m&&m===f.downed?S.downed?.[m.uid]|0:f.n, lives:f.lives, kind:KIND_NAMES[S.towers[0]?.sp]||'heroes' }; return t.replace(/\[(\w+)\]/g,(a,k,i)=>(k==='boss'&&i&&!/[.?!] $/.test(t.slice(0,i))?V[k].replace(/^The /,'the '):V[k])??a); }
const isCrew = t => typeof t.uid==='string' && t.uid.startsWith('crew:');
function buildPanels(items,keep){   // items = the campfire's plain lines
  const f=panelFacts(), s=storyNow(), used=[], T=S.towers, lead=f.mc||f.star, others=T.filter(t=>t!==lead), spoke={}, land=i=>{ const r=i===S.regionIdx?S.region:f.next; return { name:r.name, i, stronghold:!!r.stronghold, art:regionArt(r) }; };
  const pickOther=not=>{ const L=others.filter(t=>t!==not); if(!L.length) return null; const t=L.reduce((a,t)=>(spoke[t.uid]|0)<(spoke[a.uid]|0)?t:a); return t; };   // whoever has said the least
  const bub=(t,text,m)=>{ if(!t) return null; spoke[t.uid]=(spoke[t.uid]|0)+1; return { uid:t.uid, name:t.look.name, text:panelTok(text,f,m||t) }; }, word=k=>PANEL_WORDS[k].find(([w])=>w(f))[1];
  const say=(L,k)=>{ const r=panelRow(L,f); if(!r) return null; const m=r.m?.(f)||null, who=r.who==='m'?m:r.who==='o'?pickOther(m):lead; if(who) used.push(saidKey(r)); return bub(who,turn(r.say,k),m); };
  const held=[say(PANEL_HELD.map(r=>({who:'c',...r})),1), T.length>1?say(PANEL_DEED,2):null], heldParty=[lead,...[held[1]&&T.find(t=>t.uid===held[1].uid),...others].filter((t,i,a)=>t&&t!==lead&&a.indexOf(t)===i)].slice(0,3);
  // the fire: the campaign story, told by those who sit there
  const fire=[], seats=[lead], extra=[];
  for(const x of items){ const o=speaker(x.who), text=storyTok(x.text); if(o.kind==='nar'){ fire.push({ nar:true, text }); continue; }
    const spec=o.hero||(o.art&&typeof o.art!=='string'?{ ...o.art, uid:(CREW[PARTS[x.who]]?'crew:':'npc:')+(PARTS[x.who]||x.who), look:{ ...o.art.look, name:o.name.split(',')[0] } }:null);
    if(spec && x.who!=='v'){ if(!seats.some(t=>t.uid===spec.uid) && seats.length<5){ seats.push(spec); } if(seats.some(t=>t.uid===spec.uid)){ if(o.hero) spoke[spec.uid]=(spoke[spec.uid]|0)+1; fire.push({ uid:spec.uid, name:o.name, text }); continue; } }
    fire.push({ voice:speakerArt(o), foe:o.kind==='foe', name:o.name, text }); }
  if(!fire.length) fire.push(say(PANEL_REST.map(r=>({who:'c',...r})),3)); for(const t of T) if(!seats.includes(t) && seats.length<5) seats.push(t); seats.splice(5);
  const star=f.star, k=f.news||'any', praise=star===lead?pickOther():lead, grow=[bub(star,rallyLine(star)), praise&&bub(praise,turn(PANEL_PRAISE[k]||PANEL_PRAISE.any,4),star)];
  if(grow[1]) grow[1].below=true;   // spoken from the foot of the hill, where d.friend stands
  const v=G.story&&PANEL_VILLAIN[G.story.id], how=f.clean?'clean':f.close?'close':'some', first=v&&!heard([v[how]]); if(v&&first) used.push(saidKey([v[how]]));
  const they=[v&&s&&!f.over?{ foe:true, big:true, voice:s.villain.art===f.foe?'':speakerArt({...s.villain}), name:s.villain.name, text:first?v[how]:v.road[S.regionIdx-1]||v[how] }:null, say(PANEL_ANSWER,5)], tail=they[1]&&T.find(t=>t.uid===they[1].uid), theyParty=[lead,tail,...others].filter((t,i,a)=>t&&a.indexOf(t)===i);
  const base={ foe:f.foe, lead, star, bad:f.close?2:f.lost>2?1:0, boss:!!f.bossBy, forts:S.forts.length>0, size:Math.min(1,taleAt()/14), over:f.over, land:land(S.regionIdx), next:land(f.over?S.regionIdx:S.regionIdx+1) };
  if(keep){ G.said||={}; for(const k of used) G.said[k]=(G.said[k]|0)+1; }
  return [['held',held,heldParty],['healed',fire,seats],['rose',grow,T,grow[1]&&T.find(t=>t.uid===grow[1].uid)],['they',they,theyParty]].map(([kind,lines,party,friend])=>({ kind, word:word(kind), lines:lines.filter(Boolean), d:{...base, party, friend} }));
}
const PANEL_W=880;   // the part of the art that must stay on screen, side to side
function panelView(){ const el=$('panels'), w=el.clientWidth, h=el.clientHeight, k=Math.min(w/PANEL_W,Math.max(h/PA.H,Math.min(w/PA.W,h/PA.H*1.1))), dpr=Math.min(2,window.devicePixelRatio||1); return { w, h, k, dpr, x:(w-PA.W*k)/2, y:h-PA.H*k>0?(h-PA.H*k)/2:(h-PA.H*k)*0.75 }; }   // fills the screen, trimming the edges at most to PANEL_W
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
  const el=document.createElement('div'); el.className='bub '+(l.nar?'nar':l.foe?'foe':l.voice?'npc':''); el.innerHTML=`${l.voice?`<span class="pnFace">${l.voice}</span>`:''}<div>${l.name?`<b>${esc(l.name)}</b>`:''}<p>${esc(l.text)}</p></div>${l.uid||(l.big&&!l.voice)?'<svg class="tail" viewBox="0 0 30 26" aria-hidden="true"><path d="M3 0C6 10 9 18 15 25C17 16 22 8 27 0"/></svg>':''}`;
  $('pnSay').innerHTML=''; $('pnSay').append(el); panelPlace(el,l); $('pnTap').textContent=m.i<m.list.length-1||n<p.lines.length-1?'Tap to go on':m.rest.length?'Tap to sit down':m.after?'Tap to march on':'Tap to close'; }
function panelPlace(el,l){   // over the head of whoever speaks, inside the screen, with the tail pointing at them
  const m=panels, V=m.V, art=m.list[m.i].art, X=x=>V.x+x*V.k, Y=y=>V.y+y*V.k, top0=$('pnDots').offsetTop+18, w=el.offsetWidth, h=el.offsetHeight, H=l.uid&&(l.below?art.heads.below:art.heads[l.uid])||(l.big?art.heads.foe:null), tail=el.querySelector('.tail');
  let hx=H?X(H[0]):V.w/2, x=clampN(hx-w/2,10,V.w-w-10), y; const under=l.big;
  if(!H) y=Math.max(top0+8,Y(150)); else y=under?Y(H[1])+18:Y(H[1])-h-20; y=clampN(y,top0+4,V.h-h-60); el.style.left=x+'px'; el.style.top=y+'px';
  if(tail){ const tx=clampN(hx-x-15,14,w-44); tail.style.left=tx+'px'; tail.classList.toggle('up',!!under); el.style.transformOrigin=`${tx+15}px ${under?0:h}px`; } }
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
  const speaking=l?.uid&&(m.calm||m.T-m.at<holdFor(l.text)*0.8)?l.uid:null; p.art.draw(g,T,speaking); PA.words(g,p.word,clamp01((T-B.word)/0.4),Math.min(1772,(V.h-V.y-64)/V.k)); g.restore();
  if(m.i===0&&!m.calm&&T<0.4){ g.setTransform(1,0,0,1,0,0); g.fillStyle=`rgba(13,7,3,${1-T/0.4})`; g.fillRect(0,0,W,V.h*V.dpr); }
}
$('panels').addEventListener('click',panelTap);
$('pnSkip').onclick=ev=>{ ev.stopPropagation(); if(panels){ panels.i=panels.list.length-1; panelNext(); } };
window.addEventListener('keydown',ev=>{ if(!panels || ev.key==='Tab') return; if(ev.target.id==='pnSkip'&&[' ','Enter'].includes(ev.key)) return; ev.stopImmediatePropagation(); if([' ','Enter','ArrowRight'].includes(ev.key)){ ev.preventDefault(); if(!ev.repeat) panelTap(); } else if(ev.key==='Escape') $('pnSkip').click(); },true);
