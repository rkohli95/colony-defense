// Warden's Watch: the narrator's words, painted into the picture as lettering. Loaded after panel-art.js; panels.js places and draws it.
// ===================== LETTERING =====================
// A narrated line is a small poster: rows of brush-drawn letters, set to one width, with the words that matter as large as they will go. Words arrive
// one by one, glowing, and cool to cream; the large ones keep burning for as long as the picture gives them `heat`.
// How a line is set: ` / ` starts a new row, and a row between asterisks is large: `He sees / *the light* / under the door.` A line without marks is set by
// autoRows(): the last thing said is the large one. plainLine() takes the marks out (screen readers, tests).
// Large words may share a row with small ones: `Now *a horde* / comes down the same road`.
// NARRATION: per cine shot, `foot` = how far down the picture (art units) the lettering may reach, `drop` = how far the picture moves down for it (share of
// the screen), `heat(t, beats)` = how much the large words burn.
const NARRATION = {
  beacons:{ foot:700, drop:0,    heat:(t,B)=>1-clamp01((t-B.first-B.gap*4.4)/1.2) },   // they go out with the last fire
  deed:   { foot:235, drop:0.125, heat:(t,B)=>0.35+0.65*clamp01((t-B.act)/0.6) },
  cost:   { foot:700, drop:0,    heat:(t,B)=>0.35+0.65*clamp01((t-B.act)/0.6) },
  gate:   { foot:400, drop:0.09, heat:(t,B)=>0.35+0.65*clamp01((t-B.open)/2.4) },
};
// Where a picture has something to write on, the words are written on it: `on` = { x, y, w, h } in art units, `z` = how much larger the small rows are than they would be, and `ink` for paper.
const WRITTEN_ON = {
  deed:{ treaty:{ x:262, y:392, w:560, h:560, z:1.5, ink:true }, foundling:{ x:244, y:752, w:592, h:398, z:1.3 } },
};
// What the letters are lit by, per foe: hot = the glow and the foot of a burning letter, core = its top, cool = the foot of a cold one, fall = sparks rise (-1) or settle (1).
const LETTER_LIGHT = {
  goblins:  { hot:'#ff8a2e', core:'#fff0b8', cool:'#d9b98a', spark:'#ffc46a', fall:-1 },
  undead:   { hot:'#4fc9b4', core:'#f0fff8', cool:'#a9bcd0', spark:'#c8fff0', fall:1 },
  dragonkin:{ hot:'#ff4a1e', core:'#ffe28a', cool:'#d8a48c', spark:'#ff9a5a', fall:-1 },
};
const plainLine = s => s.replace(/\*/g,'').replace(/ \/ /g,' ');
const Lettering = (()=>{
const FACE="'Grenze Gotisch',Georgia,serif", font=(c,z,big)=>c.font=`${big?700:600} ${z}px ${FACE}`, meter=document.createElement('canvas').getContext('2d');
const wide=(s,z,big)=>{ font(meter,z,big); return meter.measureText(s).width; };
function wrap(s,n){ const W=s.split(' '), k=Math.max(1,Math.ceil(s.length/n)), out=[], aim=s.length/k; let r=''; for(const w of W){ if(r&&out.length<k-1&&r.length+w.length/2>=aim){ out.push(r); r=w; } else r=r?r+' '+w:w; } if(r) out.push(r); return out; }   // rows of about the same length
function autoRows(s){ const P=s.match(/[^.!?]+[.!?]+["']?\s*|[^.!?]+$/g).map(x=>x.trim()); let last=P.pop(); if(!P.length){ const i=last.lastIndexOf(', '); if(i>8&&last.length-i>6){ P.push(last.slice(0,i+1)); last=last.slice(i+2); } else { const W=last.split(' '), k=Math.max(1,Math.ceil(W.length*.55)); if(W.length>3){ P.push(W.slice(0,k).join(' ')); last=W.slice(k).join(' '); } } }
  return [...P.flatMap(p=>wrap(p,28)).map(t=>[{t}]), ...wrap(last,17).map(t=>[{t,big:true}])]; }
const rowsOf = s => / \/ |\*/.test(s) ? s.split(' / ').map(r=>r.split(/(\*[^*]+\*)/).map(t=>t.trim()).filter(Boolean).map(t=>t[0]==='*'?{t:t.slice(1,-1),big:true}:{t})) : autoRows(s);   // a row is a list of runs
const evenRows = s => (s.includes(' / ')?plainRows(s):(s.match(/[^.!?]+[.!?]+["']?\s*|[^.!?]+$/g)||[s]).flatMap(p=>wrap(p.trim(),26))).map(t=>[{t}]);   // the Thousandth Year: every word the same size
const plainRows = s => s.replace(/\*/g,'').split(' / ').flatMap(r=>r.length>34?wrap(r,28):[r]);

// The Thousandth Year: as large as the free part of the picture lets it be, up to `most`. Each sentence begins a row, and its rows are about as long as each other.
function fillRows(s,W,h,most){ const P=(plainLine(s).match(/[^.!?]+[.!?]+["']?\s*|[^.!?]+$/g)||[s]).map(p=>p.trim()).filter(Boolean);
  const rows=(p,z)=>{ const w=p.split(' '), n=w.length, R=w.map(q=>wide(q,z)), sp=wide(' ',z), best=[[0,0]]; if(R.some(v=>v>W)) return null;   // best[i] = the cheapest way to set the first i words: [rows so far, unevenness, where the last row begins]
    for(let i=1;i<=n;i++){ let t=-sp; for(let j=i-1;j>=0&&(t+=R[j]+sp)<=W;j--){ const q=best[j], c=[q[0]+1,q[1]+(1-t/W)**2+(i<n&&/^(a|an|the|of|to|and|in|on|with|was|had|he|she|it|they)$/i.test(w[i-1])?.06:0)-(i<n&&/,$/.test(w[i-1])?.05:0),j]; if(!best[i]||c[0]<best[i][0]||(c[0]===best[i][0]&&c[1]<best[i][1])) best[i]=c; } }
    const out=[]; for(let i=n;i>0;i=best[i][2]) out.unshift(w.slice(best[i][2],i).join(' ')); return out; };
  for(let z=most;;z-=1){ const L=P.map(p=>rows(p,z)); if(z<=16||(L.every(Boolean)&&L.flat().length*z*.98+z*.3<=h)) return { z, rows:L.map((r,i)=>r||[P[i]]).flat().map(t=>[{t}]) }; } }

// One word on its own canvas: cold (cream, dry-brushed) or burning.
function inked(s,z,big,L,dpr,hot,seed,ink){ const w=wide(s,z,big), pad=z*.5+8, c=document.createElement('canvas'); c.width=Math.ceil((w+2*pad)*dpr); c.height=Math.ceil((z*1.35+2*pad)*dpr); const g=c.getContext('2d'); g.scale(dpr,dpr); font(g,z,big); g.lineJoin='round'; const x=pad, y=pad+z;
  const fill=g.createLinearGradient(0,y-z*.75,0,y+z*.18); if(hot){ fill.addColorStop(0,L.core); fill.addColorStop(.45,L.core); fill.addColorStop(1,L.hot); } else { fill.addColorStop(0,'#fff6e0'); fill.addColorStop(.5,'#fbe8c4'); fill.addColorStop(1,L.cool); }
  if(ink){ fill.addColorStop(0,big?'#8f2016':'#4a2418'); g.fillStyle=big?'#8f2016':'#43241a'; g.fillText(s,x,y); g.globalCompositeOperation='source-atop'; for(let i=0,n=Math.round(w*z/40);i<n;i++){ g.strokeStyle=hash(seed+i*1.7)<.5?'rgba(255,220,170,.16)':'rgba(30,6,4,.22)'; g.lineWidth=1; const X=x+hash(seed+i*3.1)*w, Y=y-hash(seed+i*7.7)*z; g.beginPath(); g.moveTo(X,Y); g.lineTo(X+z*.12,Y-z*.2); g.stroke(); } return { c, pad, w }; }
  g.shadowColor=hot?L.hot:'rgba(8,3,10,.95)'; g.shadowBlur=(hot?z*.3:z*.34+5)*dpr; g.strokeStyle='#170a10'; g.lineWidth=Math.max(3.4,z*.11); g.strokeText(s,x,y); g.shadowBlur=0; g.shadowColor='transparent';
  const o=document.createElement('canvas'); o.width=c.width; o.height=c.height; const q=o.getContext('2d'); q.scale(dpr,dpr); font(q,z,big); q.fillStyle=fill; q.fillText(s,x,y); q.globalCompositeOperation='source-atop'; q.lineCap='round';   // the bristles
  for(let i=0,n=Math.round(w*z/(big?46:30));i<n;i++){ const a=hash(seed+i*3.1), b=hash(seed+i*7.7), X=x+a*w, Y=y-z*.8+b*z*1.05, k=z*(.1+.22*hash(seed+i)); q.strokeStyle=hash(seed+i*1.7)<.5?(hot?'rgba(255,255,240,.2)':'rgba(255,255,255,.2)'):(hot?'rgba(190,40,10,.16)':'rgba(96,52,40,.17)'); q.lineWidth=Math.max(.7,z*.035); q.beginPath(); q.moveTo(X,Y); q.lineTo(X+k*.35,Y-k); q.stroke(); }
  g.setTransform(1,0,0,1,0,0); g.drawImage(o,0,0); return { c, pad, w }; }

// Sets a line into the box { x, w, y, h } (css px), as large as it fits, resting on the middle of it. foe picks the light; pace = seconds between two words.
function set(s,box,foe,dpr,ink){ const L=LETTER_LIGHT[foe]||LETTER_LIGHT.goblins, W=Math.min(box.w,520), even=yearCtx(), fill=even&&box.fill?fillRows(s,W,box.h,Math.min(56,W*.116)):null, R=fill?fill.rows:even?evenRows(s):rowsOf(s), base=fill?fill.z:Math.min(even?33:29,W*(even?.086:.076)*(box.z||1)), lead=z=>z*.98;
  const run=(r,z,b)=>wide(r.t,b?z*1:z,b), width=(r,z,b)=>r.reduce((a,q)=>a+run(q,q.big?b:z,q.big)+z*.3,-z*.3), Z=R.map(r=>{ const small=Math.min(base,base*W/width(r,base,0)); if(!r.some(q=>q.big)) return { z:Math.min(base,base*W/width(r,base,base)), b:0 };
    const rest=r.filter(q=>!q.big).reduce((a,q)=>a+run(q,base)+base*.3,0), per=r.filter(q=>q.big).reduce((a,q)=>a+wide(q.t,1000,true),0)/1000; let b=Math.min(base*3.1,(W-rest)/per), z=base; if(b<base*1.15){ const k=W/width(r,base,base*1.15); b=base*1.15*Math.min(1,k); z=base*Math.min(1,k); } return { z, b }; });
  const top=o=>o.b||o.z, tall=()=>Z.reduce((a,o)=>a+lead(top(o)),0)+base*.3, k=Math.min(1,box.h/tall()); if(k<1){ for(const o of Z) if(o.b) o.b=Math.min(o.b,Math.max(base*1.05,o.b*Math.pow(k,1.7))); const k2=Math.min(1,box.h/tall()); for(const o of Z){ o.b*=k2; o.z*=k2; } }   // too tall: the large words give way first
  R.forEach((r,j)=>{ const o=Z[j], over=(W-1)/width(r,o.z,o.b); if(over<1){ o.z*=over; o.b*=over; } });   // letters are not exactly to scale at every size: measured again at the size they are drawn
  if(even){ const z=Math.min(...Z.map(o=>o.z)); for(const o of Z) o.z=z; }
  const H=tall(), words=[], n=s.split(' ').length, pace=Math.min(.21,3/n); let y=box.y+Math.max(0,(box.h-H)/2), t=0, i=0, big=null, L0=1e9, R0=0;
  R.forEach((r,j)=>{ const o=Z[j], rw=width(r,o.z,o.b); let x=box.x+(box.w-rw)/2; y+=lead(top(o)); L0=Math.min(L0,x); R0=Math.max(R0,x+rw);
    for(const q of r){ const z=q.big?o.b:o.z, sp=wide(' ',z,q.big), x0=x; for(const w of q.t.split(' ')){ const seed=i*31+s.length, ww=wide(w,z,q.big); words.push({ x, y:y+(hash(seed)-.5)*z*.05, a:(hash(seed+5)-.5)*.024, z, big:!!q.big, t, cold:inked(w,z,q.big,L,dpr,false,seed,ink), hot:ink?null:inked(w,z,q.big,L,dpr,true,seed) }); x+=ww+sp; t+=pace*(q.big?1.35:1)+(/[.!?]$/.test(w)?.4:/,$/.test(w)?.15:0); i++; }
      x+=o.z*.3-sp; if(q.big) big={ x:x0, y, w:x-x0, z }; } });
  return { words, L, dpr, big:ink?null:big, last:t, small:Math.min(...Z.map(o=>o.z)), box:{ x:L0, y:y-H+base*.3, w:R0-L0, h:H } }; }

// t = seconds since the line began, heat 0..1, a = how visible all of it is.
function draw(g,S,t,heat,a=1){ if(a<=0) return; const {L,big}=S; g.save();
  for(const w of S.words){ const k=clamp01((t-w.t)/.42); if(k<=0) continue; const e=easeOut(k), fl=.86+.09*Math.sin(t*13+w.x)+.05*Math.sin(t*23+w.y), burst=1-clamp01((t-w.t-.25)/.9), hot=Math.max(burst,w.big?heat*fl:0), {c,pad}=w.cold;
    g.save(); g.translate(w.x+w.cold.w/2,w.y+(1-e)*w.z*.22); g.rotate(w.a); const s=1+.14*(1-e); g.scale(s,s); const d=[-w.cold.w/2-pad,-w.z-pad,c.width/S.dpr,c.height/S.dpr]; g.globalAlpha=a*e; g.drawImage(c,...d); if(w.hot&&hot>.01){ g.globalAlpha=a*e*hot; g.drawImage(w.hot.c,...d); } g.restore(); }
  if(big&&t>S.last){ g.fillStyle=L.spark; for(let i=0;i<16;i++){ const u=((t-S.last)*(.16+.12*hash(i*3))+hash(i*7))%1, x=big.x+hash(i*11)*big.w+Math.sin(t*1.3+i)*7, y=big.y-big.z*.4+L.fall*u*big.z*1.5, r=1+1.5*hash(i*5); g.globalAlpha=a*(.25+.75*heat)*Math.sin(Math.PI*u)*.9; g.fillRect(x,y,r,r*(L.fall<0?1.7:1)); } }
  g.restore(); }
return { set, draw, rowsOf };
})();
