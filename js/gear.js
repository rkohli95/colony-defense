// Warden's Watch: what heroes wear and carry, on the portrait (SVG) and on the map (canvas). Loaded before ui.js, whose portraitSVG()
// calls gearOf(). A hero keeps their own face, hair, skin and cloak for ever; only the gear below changes, with rank and multiclass.
// ===================== HERO GEAR =====================
// RANK_METAL = the trim of all gear, by Ascension rank (0 Novice .. 4 Ascendant). Gear also gains parts with rank: plain, trimmed,
// ornate (2), grand (3), transformed (4). To add a class: one entry in CLASS_ART, GEAR and FIG. To add a multiclass look: one in PAIR_GEAR and FIG.
const RANK_METAL = ['#94805e','#cfd8e2','#e7c25a','#ffd24d','#fff0a0'];
const mirror120 = s => s+`<g transform="translate(120 0) scale(-1 1)">${s}</g>`;
const gemAt = (x,y,r,fill,sw=1.4) => svgP(`M${x},${y-r*1.25} L${x+r},${y} L${x},${y+r*1.25} L${x-r},${y}Z`,fill,sw)+`<path d="M${x-r*.45},${y-r*.1} L${x},${y-r*.75}" stroke="#fff" stroke-width="${r*.32}" stroke-linecap="round" opacity=".8"/>`;
const boltP = (x,y,s,fill='#e9c2ff') => svgP(`M${x+2*s},${y-6*s} L${x-3*s},${y+s} L${x},${y+s} L${x-2*s},${y+6*s} L${x+4*s},${y-1.5*s} L${x+s},${y-1.5*s} L${x+3*s},${y-6*s}Z`,fill,1);
const flameP = (x,y,s) => svgP(`M${x},${y-9*s} C${x+6*s},${y-3*s} ${x+6*s},${y+4*s} ${x},${y+5*s} C${x-6*s},${y+4*s} ${x-6*s},${y-1*s} ${x-3*s},${y-3*s} C${x-1.6*s},${y-3*s} ${x-1*s},${y-6*s} ${x},${y-9*s}Z`,'#ff8a2a',1.5)+`<path d="M${x},${y-3*s} C${x+3*s},${y} ${x+3*s},${y+4*s} ${x},${y+4*s} C${x-3*s},${y+4*s} ${x-3*s},${y+s} ${x},${y-3*s}Z" fill="#ffe06a"/>`;
const sunP = (x,y,r,n,fill,sw=1.4) => { let d=''; for(let i=0;i<n*2;i++){ const a=-Math.PI/2+i*Math.PI/n, R=i%2?r*0.68:r*1.3; d+=`${i?'L':'M'}${(x+Math.cos(a)*R).toFixed(1)},${(y+Math.sin(a)*R).toFixed(1)}`; } return svgP(d+'Z',fill,sw)+`<circle cx="${x}" cy="${y}" r="${r*0.5}" fill="#fff6cf"/>`; };
const shine = (p,s) => `<g filter="url(#${p.id}glow)">${s}</g>`;
const feathers = (x,y,len,n,fill) => { let s=''; for(let i=n-1;i>=0;i--){ const a=(-78+i*24)*Math.PI/180, L=len*(1-i*0.17), ex=x+Math.cos(a)*L, ey=y+Math.sin(a)*L, nx=-Math.sin(a)*L*0.2, ny=Math.cos(a)*L*0.2;   // a wing on the right side
  s+=svgP(`M${x},${y+i*2.4} Q${x+(ex-x)*.5-nx},${y+(ey-y)*.5-ny} ${ex},${ey} Q${x+(ex-x)*.6+nx*1.6},${y+(ey-y)*.6+ny*1.6} ${x},${y+4+i*2.4}Z`,fill,1.5); } return s; };
const robe = (p,fill,inner) => { const y=p.bodyTop, sh=p.sh; return svgP(`M${60-sh},121 C${60-sh},${y+10} ${60-sh*.5},${y} 60,${y} C${60+sh*.5},${y} ${60+sh},${y+10} ${60+sh},121Z`,fill)+(inner||''); };
const poleP = (x,y,fill,w=4.4) => svgP(`M${x-w/2},${y} L${x+w/2},${y} L${x+w/2+3},122 L${x-w/2+3},122Z`,fill,1.8);

// ---- weapons beside the shoulder ----
const armX = p => Math.min(100,60+p.sh*0.95);
const ARMS = {
  sword(p,blade='#dfe6ee',edge){ const x=armX(p), r=p.r, y=84, L=50+r*5, w=4+r*0.7;
    const b=svgP(`M${x-w},${y} L${x-w},${y-L} L${x},${y-L-9} L${x+w},${y-L} L${x+w},${y}Z`,blade,2)+`<path d="M${x},${y} L${x},${y-L-7} L${x+w-1},${y-L} L${x+w-1},${y}Z" fill="${shade(blade,-0.2)}"/>`;
    return `<g transform="rotate(5 ${x} 110)">`+(edge||r===4?shine(p,b):b)
      + (edge?svgL(`M${x-1},${y-6} l2,-9 -3,-8 3,-9 -2,-8`,edge,1.8):r>2?svgL(`M${x-1.4},${y-8} V${y-L+4}`,p.gem,1.6):'')
      + svgP(`M${x-10-r},${y-1-(r>1?4:0)} Q${x},${y+2} ${x+10+r},${y-1-(r>1?4:0)} L${x+9+r},${y+5} L${x-9-r},${y+5}Z`,p.m,1.8)+(r>1?gemAt(x,y+2,3,p.gem,1.2):'')+poleP(x,y+5,'#6b4423')+'</g>'; },
  staff(p){ const x=armX(p)+1, r=p.r, y=44-r*3;
    return poleP(x,y,'#7a5230')+(r?svgP(`M${x-3.4},${y+12} h6.8 v4 h-6.8Z`,p.m,1.3):'')
      + (r<1?svgE(x,y-2,5,5,'#8d5a30',1.8):(r>1?svgL(`M${x-1},${y+3} C${x-13},${y-4} ${x-9},${y-16} ${x-3},${y-17} M${x+1},${y+3} C${x+13},${y-4} ${x+9},${y-16} ${x+3},${y-17}`,INK,5)+svgL(`M${x-1},${y+3} C${x-13},${y-4} ${x-9},${y-16} ${x-3},${y-17} M${x+1},${y+3} C${x+13},${y-4} ${x+9},${y-16} ${x+3},${y-17}`,p.m,2.4):'')
        + (r>2?shine(p,flameP(x,y-7,0.9+(r-3)*0.35)):gemAt(x,y-5,4+r,'#ff9f40',1.6))); },
  branch(p){ const x=armX(p)+1, r=p.r, y=46-r*3, d=`M${x+3},122 C${x-3},100 ${x+5},84 ${x},${y+12} C${x-2},${y} ${x+9},${y-4} ${x+7},${y-10}${r>1?` C${x+5},${y-17} ${x-6},${y-14} ${x-4},${y-6}`:''} M${x+1},${y+16} L${x-7},${y+7}`;
    let s=svgL(d,INK,7)+svgL(d,'#7d5a34',3.6)+leaf(x-7,y+7,9,-130,'#8cc950')+leaf(x+7,y-8,9,-40,'#5fae4a');
    if(r) s+=leaf(x+2,y+20,9,20,'#8cc950')+leaf(x+1,y+30,8,-160,'#5fae4a');
    if(r>1) s+=shine(p,gemAt(x+1,y-4,3.4+r*0.5,'#8fe6ff',1.3)); if(r>2) s+=svgL(`M${x-3},${y+24} q4,3 7,0 M${x-2},${y+36} q4,3 7,0`,p.m,2.4);
    return s; },
  orb(p){ const x=armX(p)-1, y=62-p.r*3, R=6+p.r*1.1; let s=`<circle cx="${x}" cy="${y}" r="${R+5}" fill="#c77dff" opacity=".35"/>`+svgE(x,y,R,R,'#a45be8',2)+`<circle cx="${x-R*.3}" cy="${y-R*.35}" r="${R*.34}" fill="#fff" opacity=".85"/>`;
    if(p.r) s+=svgL(`M${x-R-3},${y+3} Q${x},${y+R+3} ${x+R+3},${y-3}`,INK,4)+svgL(`M${x-R-3},${y+3} Q${x},${y+R+3} ${x+R+3},${y-3}`,p.m,2);
    for(let i=0;i<(p.r>1?p.r+1:0);i++){ const a=i/(p.r+1)*6.28-0.9; s+=gemAt(x+Math.cos(a)*(R+8),y+Math.sin(a)*(R+8),2.4,'#e3b8ff',1.1); }
    return shine(p,s)+(p.r>2?boltP(x-2,y+R+13,0.9):''); },
  mace(p){ const x=armX(p)+1, r=p.r, y=46-r*2; return poleP(x,y,r>1?'#f0e6cc':'#7a5230')+(r?svgP(`M${x-3.6},${y+12} h7.2 v4 h-7.2Z`,p.m,1.3):'')
      + (r<1?svgE(x,y-4,7,7,'#b9a98a',2)+svgL(`M${x-5},${y-4} H${x+5} M${x},${y-9} V${y+1}`,'#7d6f55',1.4):r>2?shine(p,sunP(x,y-7,8+r,r>3?12:10,p.m)):sunP(x,y-6,6.5+r,8,p.m)); },
  bow(p){ const x=armX(p)-3, r=p.r, d=`M${x-6},24 C${x+14},${36} ${x+14},${92} ${x-6},106`; let q='';
    if(!p.off) for(const [i,c] of [[0,'#c0392b'],[1,'#e8e2cf'],[2,'#6dbb54']]) q+=`<g transform="rotate(${-20+i*7} 28 96)">${svgL('M26,96 V50',INK,3.4)}${svgL('M26,96 V50','#b98a4e',1.6)}${svgP('M26,46 l4,6 v9 l-4,-4 -4,4 v-9Z',c,1.3)}</g>`;
    return q+svgL(`M${x-6},24 L${x-6},106`,'#efe6d0',1)+svgL(d,INK,7.4)+svgL(d,r>1?'#5f8a3c':'#8a5a2e',4)+(r?svgL(`M${x-1},${29} q3,2 5,5 M${x-1},${101} q3,-2 5,-5`,p.m,3.4):'')+(r>1?leaf(x+2,34,9,-60,'#8cc950')+leaf(x+2,96,9,60,'#8cc950'):'')+(r>2?gemAt(x+9,65,3.6,'#8cf06a',1.3):''); },
  moonstaff(p){ const x=armX(p)+1, r=p.r, y=40-r*2, R=9+r; const c=svgP(`M${x+R*.5},${y-R*1.6} A${R},${R} 0 1 0 ${x+R},${y-R*.1} A${R*.85},${R*.85} 0 0 1 ${x+R*.5},${y-R*1.6}Z`,p.m,1.8); return poleP(x,y+2,'#e8dcc0')+(r>2?shine(p,c):c)+gemAt(x+2,y-R*.55,2.6+r*.3,'#8cf0c0',1.1)+(r?leaf(x,y+14,9,-20,'#8cc950')+leaf(x,y+20,8,-160,'#5fae4a'):''); },
  lantern(p){ const x=armX(p)-1, r=p.r, d=`M${x+6},122 C${x+2},90 ${x+9},66 ${x+4},38 C${x+2},28 ${x-9},28 ${x-9},38`; return svgL(d,INK,7)+svgL(d,'#5a4630',3.6)
      + svgL(`M${x-9},38 V46`,INK,2)+shine(p,`<circle cx="${x-9}" cy="55" r="${10+r}" fill="#9cff5a" opacity=".35"/>`+svgP(`M${x-15},50 h12 l1.5,11 h-15Z`,'#c8ff8a',1.8))+svgP(`M${x-16},50 L${x-9},44 L${x-2},50Z`,p.m,1.6)+svgP(`M${x-17},61 h16 v3 h-16Z`,p.m,1.6)+(r>1?leaf(x+5,46,9,-30,'#7d9f3a')+leaf(x+5,60,8,-150,'#5f8a3c'):''); },
  halberd(p){ const x=armX(p)+1, r=p.r, y=40-r*2; return poleP(x,y,'#4a4f8a')+svgP(`M${x+2},${y-4} C${x+16},${y-10} ${x+17},${y+16} ${x+2},${y+12}Z`,'#dfe6ee',2)+svgP(`M${x-2},${y} L${x-11-r},${y+4} L${x-2},${y+8}Z`,'#a9b3be',1.8)+(r>1?shine(p,flameP(x,y-9,0.75+r*0.12)):gemAt(x,y-6,4,'#ff9f40')); },
  twin(p){ const x=armX(p)-1; return shine(p,`<circle cx="${x}" cy="52" r="12" fill="#ff9f40" opacity=".3"/>${p.off?'':`<circle cx="${120-x}" cy="52" r="12" fill="#c77dff" opacity=".3"/>`}`+flameP(x,54,1+p.r*0.12)+(p.off?'':svgE(120-x,52,6+p.r*.8,6+p.r*.8,'#a45be8',1.8)+`<circle cx="${118-x}" cy="50" r="2.2" fill="#fff"/>`))+(p.r>1&&!p.off?svgL(`M${120-x},70 Q60,120 ${x},70`,'#ffd98a',1,'opacity=".6"'):''); },
};

// ---- shoulders, worn over the cloak ----
const shoulder = (p,fill,o={}) => { const x=60+p.sh*.74, y=p.bodyTop+11, k=1+p.r*0.07, w=12.5*k, h=9*k, own=SPECIES_GEAR[p.sp]?.plate;   // one steel plate a side, layered, with spikes; most species have a shape of their own
  if(own) return mirror120(own(p,fill,o,x,y,k));
  return mirror120(`<g>${o.spike?svgP(`M${x-1},${y-h+2} L${x+w*.8},${y-h-9-p.r*2} L${x+w*.75},${y-1}Z`,o.spike,1.8):''}${svgE(x+1,y+5,w+1,h,shade(fill,-0.2))}${svgE(x,y,w,h,fill)}${svgL(`M${x-w+2},${y+3} Q${x},${y-4} ${x+w-2},${y+3}`,p.r?p.m:shade(fill,-0.35),p.r?2.2:1.3)}${svgL(`M${x-7},${y-5} Q${x-2},${y-8} ${x+3},${y-7.5}`,'#fff',1.6,'opacity=".6"')}${o.gem?gemAt(x,y+1,3.2,o.gem,1.1):''}</g>`); };
const furMantle = (p,a,b) => { let s=''; const n=9; for(let i=0;i<n;i++){ const q=(i-(n-1)/2)/((n-1)/2), x=60+q*p.sh*.92, y=p.bodyTop+4+Math.abs(q)*9; s+=svgP(`M${x-7},${y-3} Q${x},${y-8} ${x+7},${y-3} L${x+5},${y+7} L${x+1.5},${y+3.5} L${x-1},${y+10} L${x-3},${y+4} L${x-6},${y+7}Z`,i%2?a:b,1.5); } return s; };

// ---- what each class adds with rank ----
// arm = behind the head; body = over the outfit and cloak; head = after the headgear (CLASS_ART draws the headgear itself, simpler at rank 0).
const GEAR = {
  fighter:{ arm:p=>ARMS.sword(p), mood:'bold',
    body:p=>shoulder(p,'#a3adb8',{spike:p.r>2&&p.m,gem:p.r>1&&p.gem})+(p.r?svgL(`M${60-p.sh*.42},${p.bodyTop+13} Q60,${p.bodyTop+22} ${60+p.sh*.42},${p.bodyTop+13}`,p.m,2.6):'')+(p.r>1?gemAt(60,p.bodyTop+18,4,p.gem):''),
    head:p=>{ const t=p.cy-p.ry, r=60+p.rx, y=p.eyeY-9; const S=SPECIES_GEAR[p.sp]; return (S?.side?mirror120(S.side(p)):p.r>1?mirror120(feathers(r+1,y+1,14+p.r*5,p.r>2?4:3,p.r>3?'#fff3c0':'#f4f0e6')+svgE(r+2,y+1,3.6,4.4,p.m,1.6)):'')+(S?.crest?S.crest(p,t):'')
      + (p.r?svgL(`M${60-p.rx-3},${y+2} Q60,${y-1.5} ${60+p.rx+3},${y+2}`,p.m,3.2):'')+(p.r>2?gemAt(60,y-4,4.4,p.gem):'')+(p.r>3?shine(p,[-13,0,13].map(d=>svgP(`M${60+d-4},${t-6+Math.abs(d)*.3} L${60+d},${t-18+Math.abs(d)*.4} L${60+d+4},${t-6+Math.abs(d)*.3}Z`,p.m,1.6)).join('')):''); } },
  wizard:{ arm:p=>ARMS.staff(p), mood:'curious',
    body:p=>(p.r>1?mirror120(svgP(`M${60+9},${p.bodyTop+2} L${60+p.sh*.7},${p.bodyTop+4} L${60+p.sh+7},${p.bodyTop+14-p.r*2} L${60+p.sh*.8},${p.bodyTop+20} L${60+p.sh*.4},${p.bodyTop+17}Z`,'#4a4fb8',2)+svgL(`M${60+p.sh+4},${p.bodyTop+14-p.r*2} L${60+p.sh*.78},${p.bodyTop+18} L${60+p.sh*.42},${p.bodyTop+15}`,p.m,2)+star4(60+p.sh*.62,p.bodyTop+10,3.4,'#ffd98a')):''),
    head:p=>{ const b=p.cy-p.ry+7; return (p.r>1?gemAt(60,b-2,3.6+p.r*.4,'#ff9f40'):'')+(p.r>2?svgL(`M82,${b-33} L85,${b-24}`,p.m,1.4)+svgP(`M86,${b-24} a5,5 0 1 0 3,8 a4,4 0 0 1 -3,-8Z`,p.m,1.3)+[-22,-12,12,22].map(d=>star4(60+d,b+3-Math.abs(d)*.07,2.6,'#ffd98a')).join(''):'')+(p.r>3?shine(p,flameP(80,b-36,0.9)):''); } },
  druid:{ arm:p=>ARMS.branch(p), mood:'gentle',
    body:p=>(p.r>1?furMantle(p,'#8a6a44','#a5845a'):'')+(p.r>1?[-2,-1,0,1,2].map(i=>leaf(60+i*8,p.bodyTop+3+Math.abs(i)*2,11,80+i*14,i%2?'#5fae4a':'#8cc950',1.3)).join(''):'')+(p.r>2?gemAt(60,p.bodyTop+15,4.4,'#8fe6ff'):''),
    head:p=>{ const t=p.cy-p.ry; return (p.r>1?mirror120(svgL(`M${60+p.rx*.55+8},${t-15} m-3,3 l5,3`,INK,4.6)+svgL(`M${60+p.rx*.55+5},${t-12} l5,3`,p.m,2.6)):'')+(p.r>2?mirror120(svgL(`M${60+p.rx*.55+13},${t-20} v7`,'#efe6d0',1)+gemAt(60+p.rx*.55+13,t-10,2.6,'#8fe6ff',1.1))+[-12,12].map(d=>svgE(60+d,t+4,3,3,'#f7b0c8',1.2)+`<circle cx="${60+d}" cy="${t+4}" r="1.1" fill="#ffe066"/>`).join(''):''); } },
  sorcerer:{ arm:p=>ARMS.orb(p), mood:'sly',
    body:p=>(p.r>1?mirror120([0,1,2].slice(0,p.r).map(i=>gemAt(60+p.sh*(.95-i*.2),p.bodyTop+10-i*2-(p.r-2)*2,5-i*.8,i%2?'#e3b8ff':'#a45be8',1.6)).join('')):'')+(p.r?gemAt(60,p.bodyTop+13,3+p.r*.4,'#c77dff'):''),
    head:p=>{ const y=p.cy-p.ry*.62, g=[]; if(p.r>1) g.push(mirror120(svgP(`M${60+p.rx*.42},${y-1} Q${60+p.rx*.8},${y-12-p.r*2} ${60+p.rx+6},${y-15-p.r*2} Q${60+p.rx+2},${y-5} ${60+p.rx-2},${y+4}Z`,p.m,1.6)));
      if(p.r>2) g.push(gemAt(60,y-12,5.4,'#e3b8ff'),gemAt(50,y-9,3.6,'#a45be8'),gemAt(70,y-9,3.6,'#a45be8')); if(p.r>3) for(let i=0;i<5;i++){ const a=(-150+i*30)*Math.PI/180; g.push(gemAt(60+Math.cos(a)*36,p.cy-6+Math.sin(a)*40,3.6,'#fff0ff',1.2)); }
      return p.r>2?shine(p,g.join('')):g.join(''); } },
  cleric:{ arm:p=>ARMS.mace(p), mood:'kind',
    behind:p=>p.r>3?mirror120(feathers(60+p.sh*.5,p.bodyTop+6,62,5,'#fff6d8')):'',
    body:p=>(p.r>1?shoulder(p,'#f3ead6',{gem:p.r>2&&'#ffd84a'}):'')+(p.r?mirror120(svgL(`M${60+16},${p.bodyTop+4} L${60+18},121`,p.m,1.8)):''),
    head:p=>{ const y=p.cy-p.ry*.6; return (p.r>1?[-2,-1,0,1,2].slice(p.r>2?0:1,p.r>2?5:4).map(i=>svgP(`M${60+i*7-2.4},${y-2+Math.abs(i)*1.6} L${60+i*8.4},${y-13-p.r+Math.abs(i)*3} L${60+i*7+2.4},${y-2+Math.abs(i)*1.6}Z`,p.m,1.4)).join('')+`<circle cx="60" cy="${y-1}" r="4.4" fill="#fff6cf" stroke="${INK}" stroke-width="1.4"/>`:'')
      + (p.r>2?mirror120(feathers(60+p.rx-1,y+2,17,3,'#fffaf0')):''); } },
};

// ---- multiclass looks: the same outfit whichever of the two leads ----
// cover: 'helm' hides the hair on top, 'hat' covers it with a brim. head / body / arm as above, and they also grow with p.r. outfit replaces the class outfit.
const trimHem = p => svgL(`M60,${p.bodyTop+18} V121`,p.m,2.4);
const PAIR_GEAR = {
  'cleric+fighter':{ cover:'helm', mood:'bold', arm:p=>ARMS.sword(p,'#fff6dc'), behind:p=>p.r>3?mirror120(feathers(60+p.sh*.5,p.bodyTop+6,58,5,'#fff6d8')):'',
    outfit:p=>robe(p,'#c6d0da',svgP(`M46,121 L48,${p.bodyTop+5} Q60,${p.bodyTop+11} 72,${p.bodyTop+5} L74,121Z`,'#fbf6e8',2)+sunP(60,p.bodyTop+22,6,8,'#e7c25a')),
    body:p=>shoulder(p,'#dfe6ee',{gem:p.r>1&&'#ffd84a',spike:p.r>2&&p.m}),
    head:p=>{ const t=p.cy-p.ry, l=60-p.rx-3, r=60+p.rx+3, y=p.eyeY-7; return svgP(`M${l},${y} C${l},${t-16} ${r},${t-16} ${r},${y}Z`,'#dfe6ee')+`<path d="M64,${t-11} C${r-3},${t-9} ${r-1},${y-8} ${r-1},${y} L68,${y}Z" fill="#aab6c4"/>`
      + mirror120(svgP(`M${r},${y-1} L${r+1},${y+14} L${r-5},${y+22} L${r-6},${y}Z`,'#c6d0da',2)+feathers(r+1,y-2,20+p.r*4,p.r>1?4:3,'#fffaf0')+svgE(r+1,y-2,4,4.6,p.m,1.6))
      + svgP(`M${l-1},${y-5} Q60,${y-9} ${r+1},${y-5} L${r+1},${y+1.5} Q60,${y-2} ${l-1},${y+1.5}Z`,p.m,2)+sunP(60,y-7,4.6+p.r*.5,8,'#ffd84a')+(p.r>2?svgP(`M57,${t-10} L60,${t-24} L63,${t-10}Z`,p.m,1.6):''); } },
  'druid+fighter':{ mood:'bold', arm:p=>ARMS.bow(p),
    outfit:p=>robe(p,'#7a5a36',svgP(`M50,${p.bodyTop+3} L60,${p.bodyTop+14} L70,${p.bodyTop+3} L66,121 L54,121Z`,'#5a7a3a',1.8)+svgL(`M${60-p.sh*.5},${p.bodyTop+6} L${60+p.sh*.5},121`,INK,6.4)+svgL(`M${60-p.sh*.5},${p.bodyTop+6} L${60+p.sh*.5},121`,'#a5733f',3.6)),
    body:p=>(p.r>1?shoulder(p,'#6f8a4a',{gem:p.r>2&&'#8cf06a'}):'')+leaf(58,p.bodyTop+8,11,150,'#8cc950')+leaf(62,p.bodyTop+8,11,30,'#5fae4a')+svgE(60,p.bodyTop+8,3.4,3.4,p.m,1.4),
    head:p=>{ const t=p.cy-p.ry, r=p.rx, c=p.cloak, ck=shade(c,-0.35), y=p.bodyTop; return svgP(`M60,${t-14} C${60+r+8},${t-14} ${60+r+13},${p.cy} ${60+r+4},${y+6} L${60+r-3},${y} C${60+r+3},${p.cy+6} ${60+r},${t+5} 60,${t+3} C${60-r},${t+5} ${60-r-3},${p.cy+6} ${60-r+3},${y} L${60-r-4},${y+6} C${60-r-13},${p.cy} ${60-r-8},${t-14} 60,${t-14}Z`,c)
      + svgL(`M${60+r-1},${y-4} C${60+r+5},${p.cy+4} ${60+r+1},${t+2} 60,${t} C${60-r-1},${t+2} ${60-r-5},${p.cy+4} ${60-r+1},${y-4}`,p.r?p.m:ck,2)+svgL(`M${60-r*.6},${t-7} Q${60-r-5},${t+2} ${60-r-6},${p.cy-4}`,shade(c,0.35),2.2,'opacity=".6"')+svgP(`M55,${t-1} L60,${t+8} L65,${t-1} L60,${t-5}Z`,ck,1.6)
      + (p.r>1?gemAt(60,t+1,3.6,'#8cf06a'):'')+(p.r>2?mirror120(leaf(60+r+2,t+4,13,-50,'#8cc950')+leaf(60+r+5,t+11,11,-20,'#5fae4a')):''); } },
  'fighter+sorcerer':{ mood:'sly', arm:p=>ARMS.sword(p,'#c9a2ff','#fff0ff'),
    outfit:p=>robe(p,'#4b4f66',svgP(`M44,121 L48,${p.bodyTop+4} Q60,${p.bodyTop+10} 72,${p.bodyTop+4} L76,121Z`,'#6a6f8c',2)+shine(p,svgL(`M60,${p.bodyTop+12} l-5,7 9,5 -6,9`,'#d9a8ff',2.2))),
    body:p=>shoulder(p,'#6a6f8c',{spike:'#c9a2ff',gem:p.r>1&&'#e3b8ff'}),
    head:p=>{ const y=p.cy-p.ry*.55, r=60+p.rx, t=p.cy-p.ry; return mirror120(svgP(`M60,${y-2} L${r-1},${y+4} L${r+3},${y+12} L${r+7},${y-2} L${r+14+p.r},${y-18-p.r*2} L${r-4},${y-6} L64,${y-9}Z`,'#8d93b4',2)+svgL(`M64,${y-4} L${r+1},${y} L${r+9},${y-11}`,p.r?p.m:'#c3c8de',1.8))+gemAt(60,y-5,5+p.r*.4,'#c77dff')+(p.r>1?svgP(`M56,${y-10} L60,${t-20-p.r*2} L64,${y-10}Z`,'#c9a2ff',1.8):''); } },
  'fighter+wizard':{ cover:'hat', mood:'bold', arm:p=>ARMS.halberd(p),
    outfit:p=>robe(p,'#3b3f9e',svgP(`M45,121 L47,${p.bodyTop+4} Q60,${p.bodyTop+10} 73,${p.bodyTop+4} L75,121Z`,'#a3adb8',2)+star4(60,p.bodyTop+22,7,'#ffb24d',`stroke="${INK}" stroke-width="1.2"`)),
    body:p=>shoulder(p,'#8f9cc0',{gem:p.r>1&&'#ff9f40',spike:p.r>2&&p.m}),
    head:p=>{ const t=p.cy-p.ry, b=t+9, l=60-p.rx-3, r=60+p.rx+3; return svgP(`M${l},${b} C${l+3},${t-10} 52,${t-14} 60,${t-33} C68,${t-14} ${r-3},${t-10} ${r},${b}Z`,'#a3adb8')+`<path d="M61,${t-30} C68,${t-14} ${r-4},${t-10} ${r-1},${b} L68,${b}Z" fill="#78828e"/>`+svgL(`M52,${t-15} Q60,${t-11} 68,${t-15} M${l+6},${t-3} Q60,${t+3} ${r-6},${t-3}`,INK,1.6)
      + svgP(`M${l-8},${b+1} Q60,${b-8} ${r+8},${b+1} Q60,${b+7} ${l-8},${b+1}Z`,'#3b3f9e',2.2)+svgL(`M${l-3},${b} Q60,${b-5} ${r+3},${b}`,p.m,2)+gemAt(60,t+1,4+p.r*.5,'#ff9f40')+(p.r>1?mirror120(svgP(`M${r-3},${b-5} L${r+11},${b-15-p.r*2} L${r+3},${b}Z`,p.m,1.6)):'')+(p.r>2?shine(p,flameP(60,t-33,0.8)):''); } },
  'cleric+druid':{ mood:'kind', arm:p=>ARMS.moonstaff(p),
    outfit:p=>robe(p,'#e9efe0',svgP(`M50,${p.bodyTop+2} L60,${p.bodyTop+16} L70,${p.bodyTop+2} L72,121 L48,121Z`,'#5f9a78',2)+trimHem(p)),
    body:p=>[-2,-1,1,2].map(i=>leaf(60+i*9,p.bodyTop+4+Math.abs(i)*2,11,85+i*14,i%2?'#a8dca0':'#7cc490',1.3)).join('')+gemAt(60,p.bodyTop+12,3.4+p.r*.4,'#8cf0c0')+(p.r>2?shoulder(p,'#e9efe0',{gem:'#8cf0c0'}):''),
    head:p=>{ const t=p.cy-p.ry, r=p.rx, y=p.bodyTop, k=9+p.r; return svgP(`M60,${t-8} C${60+r+6},${t-8} ${60+r+9},${p.cy} ${60+r+11},${y+12} L${60+r+1},${y+8} C${60+r+3},${p.cy} ${60+r-1},${t+7} 60,${t+5} C${60-r+1},${t+7} ${60-r-3},${p.cy} ${60-r-1},${y+8} L${60-r-11},${y+12} C${60-r-9},${p.cy} ${60-r-6},${t-8} 60,${t-8}Z`,'#f6f3e6',2.4)
      + svgL(`M${60+r},${t+16} Q${60+r-2},${t+6} 60,${t+3.5} Q${60-r+2},${t+6} ${60-r},${t+16}`,p.m,2.2)+svgP(`M${60-k},${t-14-p.r} A${k},${k} 0 0 0 ${60+k},${t-14-p.r} A${k*1.05},${k*.8} 0 0 1 ${60-k},${t-14-p.r}Z`,p.m,1.8)
      + gemAt(60,t+9,3.4+p.r*.3,'#8cf0c0')+(p.r>1?shine(p,`<circle cx="60" cy="${t-17-p.r}" r="${2.4+p.r*.5}" fill="#eafff4"/>`):'')+(p.r>2?mirror120(svgL(`M${60+r},${t+16} v10`,p.m,1.4)+gemAt(60+r,t+29,2.6,'#8cf0c0',1.1)):''); } },
  'cleric+sorcerer':{ mood:'fierce', arm:p=>ARMS.mace(p)+boltP(armX(p)-9,70,1.1,'#ffe066'),
    behind:p=>{ let s=''; const n=9+p.r*2; for(let i=0;i<n;i++){ const a=Math.PI*(1+i/(n-1)), R=p.rx+18+p.r*2+(i%2?0:7); s+=svgP(`M${60+Math.cos(a-.09)*(p.rx+9)},${p.cy-4+Math.sin(a-.09)*(p.rx+9)} L${60+Math.cos(a)*R},${p.cy-4+Math.sin(a)*R} L${60+Math.cos(a+.09)*(p.rx+9)},${p.cy-4+Math.sin(a+.09)*(p.rx+9)}Z`,p.m,1.5); } return s+`<circle cx="60" cy="${p.cy-4}" r="${p.rx+10}" fill="none" stroke="${INK}" stroke-width="5"/><circle cx="60" cy="${p.cy-4}" r="${p.rx+10}" fill="none" stroke="#ffe066" stroke-width="2.4"/>`; },
    outfit:p=>robe(p,'#6a2f8a',svgP(`M47,121 L49,${p.bodyTop+3} Q60,${p.bodyTop+9} 71,${p.bodyTop+3} L73,121Z`,'#fbf0d6',2)+boltP(60,p.bodyTop+22,1.4,'#ffc21a')),
    body:p=>p.r>1?shoulder(p,'#e7c25a',{spike:'#c77dff',gem:p.r>2&&'#c77dff'}):'',
    head:p=>{ const y=p.cy-p.ry*.6; return svgP(`M${60-p.rx-1},${y+7} L${60-p.rx-1},${y-1} Q60,${y-9} ${60+p.rx+1},${y-1} L${60+p.rx+1},${y+7} Q60,${y-2} ${60-p.rx-1},${y+7}Z`,'#fbf0d6',2)+svgL(`M${60-p.rx+1},${y+3} Q60,${y-5} ${60+p.rx-1},${y+3}`,'#6a2f8a',1.8)+boltP(60,y-3,1.15+p.r*.1,'#ffc21a')+(p.r>2?mirror120(boltP(60+p.rx-5,y-8,1.1,'#e9c2ff')):''); } },
  'cleric+wizard':{ cover:'hat', mood:'curious', arm:p=>ARMS.staff({...p,r:Math.max(2,p.r)}),
    outfit:p=>robe(p,'#3f5fae',mirror120(svgP(`M66,${p.bodyTop+2} L75,${p.bodyTop+4} L77,121 L67,121Z`,'#fbf6e8',1.8)+sunP(71.5,p.bodyTop+24,3,8,'#e7c25a',1))+svgE(60,p.bodyTop+12,4,4,p.m,1.6)),
    body:p=>p.r>1?mirror120(svgP(`M69,${p.bodyTop+2} L${60+p.sh*.72},${p.bodyTop+4} L${60+p.sh+4},${p.bodyTop+16} L${60+p.sh*.6},${p.bodyTop+20}Z`,'#fbf6e8',2)+svgL(`M${60+p.sh+2},${p.bodyTop+15} L${60+p.sh*.6},${p.bodyTop+18}`,p.m,2)):'',
    head:p=>{ const t=p.cy-p.ry, b=t+9, w=p.rx+1, h=31+p.r; return svgP(`M${60-w},${b} C${60-w-6},${b-16} ${60-w+2},${b-h+8} 60,${b-h-5} C${60+w-2},${b-h+8} ${60+w+6},${b-16} ${60+w},${b} Q60,${b-6} ${60-w},${b}Z`,'#fbf6e8')+`<path d="M61,${b-h-3} C${60+w-3},${b-h+9} ${60+w+5},${b-16} ${60+w-1},${b-1} Q72,${b-4} 69,${b-4} C76,${b-16} 72,${b-h+8} 61,${b-h-3}Z" fill="#cfc6ae"/>`
      + svgL(`M${60-w+3},${b-19} Q60,${b-h+3} ${60+w-3},${b-19}`,'#3f5fae',2.6)+svgP(`M${60-w-1},${b-6} Q60,${b-13} ${60+w+1},${b-6} L${60+w},${b+1} Q60,${b-6} ${60-w},${b+1}Z`,p.m,2)+sunP(60,b-19,5+p.r*.5,8,'#ff9f40')+(p.r>1?mirror120(gemAt(60+w*.55,b-4,2.4,'#6fb3ff',1)):'')+(p.r>2?shine(p,flameP(60,b-h-6,0.62)):''); } },
  'druid+sorcerer':{ mood:'fierce', arm:p=>ARMS.branch(p)+boltP(armX(p)-9,68,1.1),
    outfit:p=>robe(p,'#4a4460',svgP(`M50,${p.bodyTop+3} L60,${p.bodyTop+15} L70,${p.bodyTop+3} L68,121 L52,121Z`,'#6f6a94',1.8)),
    body:p=>furMantle(p,'#7a8296','#a2abc0')+gemAt(60,p.bodyTop+14,4+p.r*.4,'#c77dff')+(p.r>1?mirror120(boltP(60+p.sh*.7,p.bodyTop+18,1.1)):''),
    head:p=>{ const t=p.cy-p.ry, k=1+p.r*.08, x=60+p.rx*.5, d=`M${x},${t+4} L${x+7*k},${t-7*k} L${x+4*k},${t-13*k} L${x+16*k},${t-27*k} M${x+7*k},${t-7*k} L${x+19*k},${t-11*k} L${x+25*k},${t-20*k}`, y=p.cy-p.ry*.6;
      return shine(p,mirror120(svgL(d,INK,6.4)+svgL(d,'#6a5aa0',3.6)+svgL(d,'#f0d8ff',1.3)))+svgL(`M${60-p.rx},${y+3} Q60,${y-6} ${60+p.rx},${y+3}`,INK,6)+svgL(`M${60-p.rx},${y+3} Q60,${y-6} ${60+p.rx},${y+3}`,p.r?p.m:'#8a93a8',3.2)+boltP(60,y-3,1,'#e9c2ff')+mirror120(svgP(`M${60+p.rx},${y+3} q9,6 6,18 q-9,-6 -9,-16Z`,'#8f9cb8',1.4)+(p.r>1?svgP(`M${60+p.rx+3},${y+2} q11,3 12,14 q-11,-3 -14,-12Z`,'#c77dff',1.4):'')); } },
  'druid+wizard':{ cover:'hat', mood:'sly', arm:p=>ARMS.lantern(p),
    outfit:p=>robe(p,'#4d3a5c',svgP(`M50,${p.bodyTop+2} L60,${p.bodyTop+17} L70,${p.bodyTop+2} L66,${p.bodyTop} L60,${p.bodyTop+9} L54,${p.bodyTop}Z`,'#7d9f3a',1.6)+trimHem(p)),
    body:p=>[-3,-2,-1,1,2,3].map(i=>leaf(60+i*8,p.bodyTop+3+Math.abs(i)*2,11,85+i*12,i%2?'#6f8a34':'#a4b84a',1.3)).join('')+(p.r>1?mirror120(svgE(60+p.sh*.7,p.bodyTop+9,2.6,4,'#f3e6cc',1.2)+svgP(`M${60+p.sh*.7-7},${p.bodyTop+7} q7,-11 14,0Z`,'#c0492f',1.5)):''),
    head:p=>{ const b=p.cy-p.ry+8, w=p.rx+18, g='#46602f', d=shade(g,-0.35); return svgP(`M${60-w},${b+5} Q${60-w*.5},${b-9} 60,${b-6} Q${60+w*.5},${b-9} ${60+w},${b+2} Q60,${b+13} ${60-w},${b+5}Z`,g)+`<path d="M${60-w+4},${b+5} Q60,${b+12} ${60+w-4},${b+3} Q60,${b+7} ${60-w+4},${b+5}Z" fill="${d}"/>`
      + svgP(`M${60-p.rx},${b-1} C${60-p.rx+4},${b-16} 48,${b-24} 52,${b-34} C46,${b-41} 36,${b-38} 29,${b-32} C36,${b-47} 56,${b-48} 64,${b-36} C70,${b-26} ${60+p.rx-3},${b-14} ${60+p.rx},${b-1} Q60,${b+4} ${60-p.rx},${b-1}Z`,g)+`<path d="M65,${b-34} C70,${b-26} ${60+p.rx-4},${b-14} ${60+p.rx-1},${b-1} L68,${b+1} C72,${b-14} 66,${b-24} 65,${b-34}Z" fill="${d}"/>`
      + svgP(`M${60-p.rx+1},${b-7} Q60,${b-3} ${60+p.rx-1},${b-7} L${60+p.rx},${b-1} Q60,${b+4} ${60-p.rx},${b-1}Z`,'#8a5ab0',1.8)+svgP(`M55,${b-6} h10 v7 h-10Z`,p.m,1.6)+svgE(77,b-6,2.6,4,'#f3e6cc',1.3)+svgP(`M69,${b-8} q8,-12 16,0Z`,'#d0492f',1.6)+`<circle cx="75" cy="${b-11}" r="1.3" fill="#fff"/><circle cx="80" cy="${b-10}" r="1" fill="#fff"/>`
      + leaf(44,b-5,11,-150,'#a4b84a')+(p.r>1?shine(p,`<circle cx="30" cy="${b-30}" r="3.4" fill="#c8ff8a" stroke="${INK}" stroke-width="1.2"/>`)+leaf(48,b-22,10,-160,'#8cc950'):'')+(p.r>2?svgL(`M47,${b-14} Q58,${b-10} 71,${b-15}`,p.m,2)+gemAt(60,b-14,3.2,'#c8ff8a',1.2):''); } },
  'sorcerer+wizard':{ mood:'sly', arm:p=>ARMS.twin(p),
    behind:p=>mirror120(svgP(`M66,${p.bodyTop+8} C${60+p.rx+8},${p.bodyTop+2} ${60+p.rx+13},${p.cy+10} ${60+p.rx+14+p.r},${p.cy-2-p.r*2} C${60+p.rx+20},${p.cy+18} ${60+p.sh*.9},${p.bodyTop+4} ${60+p.sh*.7},${p.bodyTop+12}Z`,'#5a2f8c',2)+svgL(`M${60+p.rx+14+p.r},${p.cy+2-p.r*2} C${60+p.rx+16},${p.cy+16} ${60+p.sh*.7},${p.bodyTop+2} ${60+p.sh*.6},${p.bodyTop+8}`,p.m,1.8)),
    outfit:p=>robe(p,'#2c2566',svgP(`M50,${p.bodyTop+1} L60,${p.bodyTop+18} L70,${p.bodyTop+1} L66,${p.bodyTop-1} L60,${p.bodyTop+10} L54,${p.bodyTop-1}Z`,p.m,1.6)+star4(46,p.bodyTop+22,3.4,'#ffd98a')+star4(74,p.bodyTop+26,2.8,'#e3b8ff')+svgL(`M46,${p.bodyTop+22} L60,${p.bodyTop+29} L74,${p.bodyTop+26}`,'#8f86d8',1)),
    body:p=>gemAt(60,p.bodyTop+17,3.4+p.r*.4,'#ff9f40')+(p.r>1?mirror120(gemAt(60+p.sh*.8,p.bodyTop+10,4.6,'#c77dff',1.6)):''),
    head:p=>{ const t=p.cy-p.ry, y=p.cy-p.ry*.6; return svgL(`M${60-p.rx+1},${y+4} Q60,${y-5} ${60+p.rx-1},${y+4}`,INK,5)+svgL(`M${60-p.rx+1},${y+4} Q60,${y-5} ${60+p.rx-1},${y+4}`,p.m,2.6)+gemAt(60,y-1,3.6,'#ff9f40')
      + shine(p,[-2,-1,0,1,2].map(i=>gemAt(60+i*11,t-11-p.r+i*i*3.2,(i?3.8:5.6)+p.r*.4,i%2?'#c77dff':'#ffb24d',1.5)).join('')); } },
};
// ---- Champions (3 classes) and Legends (4 or 5): the first pair's outfit, plus a big piece from every class that joined after it ----
// off = the weapon in the other hand (ARMS / FIG_ARM); shoulders = over the outfit; back = the great piece behind a Legend, which reaches past
// the card into the wide picture on the sheet; fig = the same back on the map; gain / crown = what the sheet says it brought.
const petalFan = (n,fn) => mirror120(Array.from({length:n},(_,i)=>fn(i)).join(''));
const REGALIA = {
  fighter:{ off:'sword', plate:'#b9c3cf', gain:'a second blade and war plate', crown:'a fan of great swords',
    shoulders:p=>{ const x=60+p.sh*.8, y=p.bodyTop+10; return mirror120(svgP(`M${x-3},${y-6} L${x+3},${y-24} L${x+7},${y-5}Z M${x+6},${y-4} L${x+17},${y-17} L${x+14},${y+2}Z`,p.m,1.8)+svgE(x+3,y+8,16,10,'#7f8b98')+svgE(x+1,y,15,10.5,'#b9c3cf')+svgL(`M${x-12},${y+4} Q${x},${y-5} ${x+14},${y+4}`,p.m,2.8)+gemAt(x+1,y+1,3.6,'#c0392b',1.3)); },
    back:p=>petalFan(3,i=>`<g transform="rotate(${[78,55,32][i]} 60 98)">${svgP('M55.5,14 L60,2 L64.5,14 L64.5,62 L55.5,62Z','#dfe6ee',2)}<path d="M60,4 L64,14 V61 H60Z" fill="#a9b6c4"/>${svgP('M49,60 H71 V65 H49Z',p.m,1.8)}${svgP('M57.6,65 h4.8 v14 h-4.8Z','#8e2b20',1.6)}${gemAt(60,62.5,2.8,'#c0392b',1)}</g>`),
    fig(m){ for(const a of [1.25,.8,.38]) both(()=>{ ctx.save(); ctx.translate(0,-9); ctx.rotate(a); pd('M-2,-14 V-28 L0,-32 L2,-28 V-14Z','#e6edf4',1.2); pd('M-4,-14.6 H4 V-12.4 H-4Z',m,1); ctx.restore(); }); } },
  wizard:{ off:'staff', plate:'#5a60c8', gain:'a burning staff and star mantle', crown:'a ring of orbiting stars',
    shoulders:p=>{ const x=60+p.sh*.78, y=p.bodyTop+8; return mirror120(svgP(`M${x-15},${y-1} Q${x},${y-10} ${x+20},${y-15} Q${x+13},${y-2} ${x+18},${y+10} L${x+8},${y+8} L${x+3},${y+15} L${x-3},${y+8} L${x-13},${y+10}Z`,'#4a4fb8',2)+svgL(`M${x-12},${y+6} L${x-3},${y+4} L${x+3},${y+10} L${x+8},${y+4} L${x+14},${y+6}`,p.m,2)+star4(x+1,y-1,5,'#ffd98a',`stroke="${INK}" stroke-width="1"`)); },
    back:p=>{ const R=p.rx+31, y=p.cy+4; let q=''; for(let i=0;i<24;i++) q+=`M60,${y-R-4} v${i%2?3:6}`; const ring=(rx,ry,a)=>`<g transform="rotate(${a} 60 ${y})">${svgL(`M${60-rx},${y} A${rx},${ry} 0 1 1 ${60+rx},${y} A${rx},${ry} 0 1 1 ${60-rx},${y}`,INK,6)}${svgL(`M${60-rx},${y} A${rx},${ry} 0 1 1 ${60+rx},${y} A${rx},${ry} 0 1 1 ${60-rx},${y}`,p.m,3)}</g>`;
      return `<circle cx="60" cy="${y}" r="${R}" fill="#2c3aa0" opacity=".45"/>`+ring(R+22,18,-14)+ring(R,R,0)+Array.from({length:12},(_,i)=>`<path transform="rotate(${i*30} 60 ${y})" d="M60,${y-R+3} v5" stroke="${p.m}" stroke-width="2"/>`).join('')
        + shine(p,[[-158,'#ff9f40',6],[-125,'#8fd0ff',4.4],[-55,'#ffd98a',4.6],[-22,'#c77dff',6]].map(([a,c,r])=>svgE(60+Math.cos(a*Math.PI/180)*R,y+Math.sin(a*Math.PI/180)*R,r,r,c,1.8)).join('')+star4(60-R-19,y+4,7,'#fff0b8',`stroke="${INK}" stroke-width="1"`)+star4(60+R+19,y-5,7,'#fff0b8',`stroke="${INK}" stroke-width="1"`)); },
    fig(m){ halo(0,-19,17,'#4a5ae0',.4); ctx.save(); ctx.translate(0,-19); circle(0,0,17); ctx.strokeStyle=MAP_INK; ctx.lineWidth=3.4; ctx.stroke(); ctx.strokeStyle=m; ctx.lineWidth=1.8; ctx.stroke();
      for(const [a,c] of [[-2.8,'#ff9f40'],[-2.1,'#8fd0ff'],[-1.04,'#ffd98a'],[-.34,'#c77dff']]) dot(Math.cos(a)*17,Math.sin(a)*17,2.7,c,1.1); ctx.restore(); } },
  druid:{ off:'branch', plate:'#7a5a34', gain:'a living branch and bark plate', crown:'the boughs of an old tree',
    shoulders:p=>{ const x=60+p.sh*.8, y=p.bodyTop+10; return mirror120(svgL(`M${x+2},${y-5} Q${x+3},${y-16} ${x+13},${y-20} M${x+4},${y-13} L${x-2},${y-21}`,INK,6)+svgL(`M${x+2},${y-5} Q${x+3},${y-16} ${x+13},${y-20} M${x+4},${y-13} L${x-2},${y-21}`,'#d9c39a',3)+svgP(`M${x-15},${y+3} Q${x-6},${y-11} ${x+7},${y-9} Q${x+19},${y-3} ${x+18},${y+13} L${x+10},${y+8} L${x+5},${y+15} L${x-2},${y+8} L${x-9},${y+12}Z`,'#7a5a34',2.2)+svgL(`M${x-6},${y+4} Q${x},${y-5} ${x+4},${y-5} M${x+5},${y+7} Q${x+9},${y} ${x+7},${y-4}`,'#4f3a20',1.4)+leaf(x-6,y-2,13,-25,'#8cc950')+leaf(x-3,y+1,13,25,'#5fae4a')+gemAt(x+1,y+2,2.8,'#8fe6ff',1.1)); },
    back:p=>{ const d='M66,112 C86,96 84,70 98,54 C106,44 104,28 112,14 M92,64 C104,58 116,60 128,46 M100,50 C98,38 92,30 94,18 M122,51 C130,52 138,48 144,40 M108,30 C114,26 120,26 124,18';
      const lv=[[94,18,-100],[112,14,-70],[124,18,-40],[144,40,-30],[128,46,-60],[104,42,-160],[108,30,-10],[116,55,60],[92,64,-150],[88,78,-170],[134,50,50],[98,30,-150]]; return mirror120(svgL(d,INK,9)+svgL(d,'#7d5a34',5)+svgL(d,'#a88050',1.4)
        + lv.map(([x,y,a],i)=>leaf(x,y,15,a,i%2?'#5fae4a':'#8cc950',1.5)+(i%3?'':leaf(x,y,13,a+55,'#b4dc6a',1.4))).join('')+shine(p,[[100,24],[118,34],[138,42],[90,54]].map(([x,y])=>svgE(x,y,3.6,3.6,'#ffc2dc',1.4)+`<circle cx="${x}" cy="${y}" r="1.3" fill="#fff3a0"/>`).join(''))); },
    fig(){ const d='M3,-8 Q10,-16 12,-25 Q13,-32 18,-37 M11,-22 Q18,-23 23,-30 M13,-29 Q10,-34 11,-38'; both(()=>{ pd(d,'',4.6); pd(d,'',2.6,'#8a6438'); for(const [x,y,c] of [[18,-37,'#8cc950'],[23,-30,'#5fae4a'],[11,-38,'#8cc950'],[14,-28,'#5fae4a'],[18,-25,'#b4dc6a']]){ ell(x,y,3.6,2.7,-.5); inked(c,1.1); } dot(15,-33,1.6,'#ffc2dc',.8); }); } },
  sorcerer:{ off:'orb', plate:'#a45be8', gain:'a storm orb and crystal shoulders', crown:'wings of crystal',
    shoulders:p=>{ const x=60+p.sh*.78, y=p.bodyTop+12; return mirror120(shine(p,[[-9,-14,-16,'#a45be8',4.6],[13,-15,30,'#8a3fd0',4.8],[2,-23,6,'#d9a8ff',6]].map(([dx,L,a,c,w])=>`<g transform="translate(${x+dx*.8} ${y}) rotate(${a})">${svgP(`M${-w},3 L${-w},${L*.55} L0,${L} L${w},${L*.55} L${w},3Z`,c,1.8)}<path d="M0,${L+2} V2 H${-w+1} V${L*.55}Z" fill="#fff" opacity=".28"/></g>`).join(''))+svgP(`M${x-15},${y+1} Q${x},${y-7} ${x+17},${y+2} L${x+13},${y+10} Q${x},${y+3} ${x-12},${y+9}Z`,'#4a2a6e',2)+svgL(`M${x-12},${y+4} Q${x},${y-2} ${x+14},${y+5}`,p.m,2.2)); },
    back:p=>petalFan(5,i=>{ const a=[104,82,60,40,22][i], L=[54,74,84,78,66][i], w=[8,9,9.5,8.5,7][i]; return `<g transform="translate(66 88) rotate(${a})">${svgP(`M${-w*.4},-14 L${-w},${-L*.62} L0,${-L-6} L${w},${-L*.62} L${w*.4},-14Z`,['#6a2fb0','#8a3fd0','#a45be8','#c08af5','#dcb8ff'][i],2)}<path d="M0,${-L-3} L${-w+1.2},${-L*.62} L${-w*.4},-15 H0Z" fill="#fff" opacity=".3"/></g>`; })+mirror120(shine(p,boltP(112,34,1.5,'#fff0ff'))),
    fig(){ halo(0,-18,19,'#a45be8',.28); [[1.7,20,'#6a2fb0'],[1.25,27,'#8a3fd0'],[.85,29,'#b678f0'],[.48,27,'#dcb8ff']].forEach(([a,L,c])=>both(()=>{ ctx.save(); ctx.translate(2,-10); ctx.rotate(a); pd(`M-1.4,-5 L-3.1,${-L*.62} L0,${-L} L3.1,${-L*.62} L1.4,-5Z`,c,1.2); ctx.restore(); })); } },
  cleric:{ off:'mace', plate:'#e7c25a', gain:'a sun mace and golden plate', crown:'the wings of dawn',
    shoulders:p=>{ const x=60+p.sh*.8, y=p.bodyTop+9; return mirror120(svgE(x+3,y+8,15,9,'#c9a24a')+svgE(x+1,y+1,15,10.5,'#fbf6e8')+svgL(`M${x-12},${y+5} Q${x},${y-3} ${x+14},${y+5}`,p.m,2.4)+sunP(x+2,y-2,8.5,10,p.m,1.6)); },
    back:p=>mirror120([[0,'#e8d9ae',1.16],[1,'#fffaf0',1]].map(([k,c,m])=>[112,94,76,58,42,28].map((a,i)=>{ const L=[46,64,80,88,86,72][i]*m, w=7.5; return `<g transform="translate(${66-k*2} ${90-k*4}) rotate(${a-(k?0:7)})">${svgP(`M-2,-8 C${-w-2},${-L*.4} ${-w},${-L*.85} 0,${-L} C${w},${-L*.85} ${w+1},${-L*.4} 3,-8Z`,c,1.7)}${k?svgL(`M0,-14 V${-L*.8}`,'#d9c78e',1):''}</g>`; }).join('')).join('')+svgL('M68,84 Q78,58 96,40',INK,7)+svgL('M68,84 Q78,58 96,40',p.m,4)),
    fig(m){ both(()=>{ [[1.95,17],[1.55,23],[1.15,28],[.78,29],[.45,25]].forEach(([a,L],i)=>{ ctx.save(); ctx.translate(2,-10); ctx.rotate(a); pd(`M-1,-3 C-4,${-L*.4} -3.4,${-L*.85} 0,${-L} C3.4,${-L*.85} 4,${-L*.4} 1,-3Z`,i%2?'#f3e6bd':'#fffaf0',1.1); ctx.restore(); }); pd('M2,-10 Q7,-18 12,-23','',1.8,m); }); } },
};
// A Legend's nimbus: a golden sunburst behind the head with one gem per class, so four or five classes can be counted at a glance.
function nimbus(p,cls){ const R=p.rx+15, y=p.cy-3, n=cls.length; let rays='';
  for(let i=0;i<20;i++){ const L=i%2?9:15; rays+=`<g transform="rotate(${i*18} 60 ${y})">${svgP(`M56.6,${y-R+1} L60,${y-R-L} L63.4,${y-R+1}Z`,i%2?p.m:'#fff3c0',1.5)}</g>`; }
  return shine(p,rays+`<circle cx="60" cy="${y}" r="${R}" fill="#ffe9a0" fill-opacity=".35" stroke="${INK}" stroke-width="6.5"/><circle cx="60" cy="${y}" r="${R}" fill="none" stroke="${p.m}" stroke-width="3.6"/>`)
    + cls.map((k,i)=>{ const a=(-90+(i-(n-1)/2)*(n>4?37:44))*Math.PI/180; return gemAt(+(60+Math.cos(a)*R).toFixed(1),+(y+Math.sin(a)*R).toFixed(1),5,CLASSES[k].color,1.8); }).join(''); }
function figNimbus(m,cls){ const n=cls.length; ctx.save(); ctx.translate(0,-20); for(let i=0;i<14;i++){ ctx.save(); ctx.rotate(i*Math.PI/7); pd(`M-1.7,-11 L0,${i%2?-14.4:-17} L1.7,-11Z`,i%2?m:'#fff3c0',.9); ctx.restore(); }
  circle(0,0,11.6); ctx.fillStyle='rgba(255,233,160,.55)'; ctx.fill(); ctx.strokeStyle=MAP_INK; ctx.lineWidth=3.4; ctx.stroke(); ctx.strokeStyle=m; ctx.lineWidth=1.9; ctx.stroke();
  cls.forEach((k,i)=>{ const a=-Math.PI/2+(i-(n-1)/2)*.72; dot(Math.cos(a)*11.6,Math.sin(a)*11.6,2.3,CLASSES[k].color,1); }); ctx.restore(); }
const joined = t => { const pair=lookPair(t).split('+'); return (t.cls||[]).length>2 ? t.cls.filter(k=>!pair.includes(k)&&REGALIA[k]) : []; };   // the classes after the first pair, in the order they came

// What a hero wears: the look of its multiclass, else of its class. Champions and Legends keep the first pair's and add REGALIA.
const lookPair = t => (t.cls||[]).length>1 ? perkOf(t).split('+').sort().join('+') : '';
function gearOf(t){ return PAIR_GEAR[lookPair(t)]||GEAR[t.cls?.[0]]||null; }
// Faces: how the brows sit (inner / outer end, px down) and the mouth. The features themselves never change.
const MOODS = {
  plain:{ brow:[1.4,-0.4], mouth:'open' }, bold:{ brow:[2.8,-1], mouth:'grin' }, curious:{ brow:[0.4,-1.4], mouth:'open' }, gentle:{ brow:[0.2,1.2], mouth:'smile' },
  sly:{ brow:[2.4,-1.8], mouth:'smirk' }, kind:{ brow:[0.4,0.8], mouth:'smile' }, fierce:{ brow:[3.2,-1.6], mouth:'grin' },
};

// ---- the same gear on the map figure ----
// Drawn in the figure's own space: feet at y 0, head at (0,-20) radius 7.2, facing right; `r` = rank, `m` = its metal. Few, bold shapes: it is seen about 60 px tall.
const pathCache=new Map();
const pathOf = d => { let p=pathCache.get(d); if(!p){ if(pathCache.size>600) pathCache.clear(); pathCache.set(d,p=new Path2D(d)); } return p; };
let figSp='';   // the species whose gear is being drawn: its steel has its own colour (alloyed() in species-gear.js)
function pd(d,fill,lw=1.4,ink=MAP_INK){ const p=pathOf(d); if(fill){ ctx.fillStyle=figSp?alloyed(figSp,fill,RANK_METAL[1]):fill; ctx.fill(p); } if(lw){ ctx.strokeStyle=ink; ctx.lineWidth=lw; ctx.stroke(p); } }
const dot = (x,y,r,fill,lw=1) => { circle(x,y,r); if(lw) inked(fill,lw); else { ctx.fillStyle=fill; ctx.fill(); } };
const both = fn => { fn(); ctx.save(); ctx.scale(-1,1); fn(); ctx.restore(); };
const wingFig = (r0,c='#fbf6e8',r=Math.min(0,r0-1)) => both(()=>pd(`M7,-22 L${10+r},${-31-r} L${11.5+r},-26 L${13.4+r},-27 L11,-20Z`,c,1.2));
const shaft = (len,c='#7a5230') => pd(`M-1.2,4 V${-len} H1.2 V4Z`,c,1.2);
const halo = (x,y,r,c,a=0.4) => { ctx.save(); ctx.globalAlpha=a; ctx.fillStyle=c; circle(x,y,r); ctx.fill(); ctx.restore(); };
const figFlame = (x,y,s) => { ctx.save(); ctx.translate(x,y); ctx.scale(s,s); pd('M0,-9 C6,-3 5,3 0,3 C-5,3 -6,-2 -2,-4Z','#ff8a2a',1.2/s); pd('M0,-4 C3,0 2,2 0,2 C-3,2 -2,-1 0,-4Z','#ffe06a',0); ctx.restore(); };
const FIG_ARM = {
  sword(r,m,c='#e6edf4'){ const L=17+r*1.6; if(r>3||c!=='#e6edf4') halo(0,-L*.6,8,c,.3); pd(`M-2,-3 V${-L} L0,${-L-4} L2,${-L} V-3Z`,c,1.3); pd('M-5,-4.4 H5 V-2 H-5Z',m,1.1); },
  staff(r,m){ shaft(20+r); const y=-23-r; if(r) halo(0,y,5+r,'#ff9f40',.35); if(r>1) pd(`M-1,${y+4} Q-6,${y-1} -2,${y-6} M1,${y+4} Q6,${y-1} 2,${y-6}`,'',1.8,m); r>2?figFlame(0,y+1,.65+r*.05):dot(0,y,r?3:2.6,r?'#ff9f40':'#8d5a30',1.2); },
  branch(r){ pd(`M-1.4,4 L-1.6,${-20-r} Q3,${-26-r} 5,${-22-r} Q2,${-22-r} 1.4,${-18-r} L1.4,4Z`,'#7d5a34',1.2); pd('M-1,-15 Q-7,-19 -8,-14 Q-4,-12 -1,-14Z','#8cc950',1); if(r>1){ halo(3,-19-r,5,'#8fe6ff',.5); dot(3,-19-r,2.3,'#8fe6ff',1); } },
  orb(r,m,kick=0){ const R=3.2+r*.45; halo(1,-9,R+3+kick*3,'#c77dff',.4+.3*kick); dot(1,-9,R,'#c58af5',1.2); dot(0,-10.2,1,'#fff',0); if(r>1) pd(`M${-R-1},-8 Q1,${-5+R*.4} ${R+3},-10`,'',1.4,m); },
  mace(r,m){ shaft(15+r,r>1?'#f0e6cc':'#7a5230'); const y=-18-r; if(r>2) halo(0,y,8,'#ffe9a0',.5); if(r) pd(`M0,${y-6} L2,${y-2} L6,${y} L2,${y+2} L0,${y+6} L-2,${y+2} L-6,${y} L-2,${y-2}Z`,m,1.1); dot(0,y,r?2.6:3.6,r?'#fff6cf':'#b9a98a',1.2); },
  bow(r,m){ pd('M-3,-20 Q8,-9 -3,3','',4); pd('M-3,-20 Q8,-9 -3,3','',2,r>1?'#6a9a3e':'#a0703a'); pd('M-3,-20 L-3,3','',.7,'#f1e6cf'); if(r>1) dot(2.6,-9,1.6,m,.9); },
  moon(r,m){ shaft(18+r,'#e8dcc0'); const y=-22-r; if(r>1) halo(0,y,8,'#c8ffe4',.4); pd(`M3,${y-6} A6,6 0 1 0 5,${y+3} A5,5 0 0 1 3,${y-6}Z`,m,1.2); dot(2,y-1,1.4,'#8cf0c0',.8); },
  lantern(r,m){ pd('M-1.2,4 V-21 Q0,-26 7,-23 L6.5,-21 Q1.6,-23 1.4,-19 V4Z','#5a4630',1.2); halo(6.5,-16,6+r,'#9cff5a',.4); pd('M4,-20 H9 L10,-13 H3Z','#c8ff8a',1.2); pd('M3.4,-20 L6.5,-23 L9.6,-20Z',m,1); },
  halberd(r,m){ shaft(21+r,'#4a4f8a'); const y=-19-r; pd(`M1,${y-3} Q9,${y-5} 8,${y+7} Q5,${y+3} 1,${y+4}Z`,'#e6edf4',1.2); r>1?figFlame(0,y-3,.6):dot(0,y-4,2.2,'#ff9f40',1); },
  twin(r){ halo(2,-13,6,'#ff9f40',.35); figFlame(2,-12,.7+r*.06); },
};
// tunic = robe colour, arm = held weapon (FIG_ARM), hat = headgear, plate = shoulder pieces and from which rank, cover = hair hidden, back = behind the figure, top = how high the headgear reaches (a Legend's crown floats above it)
const FIG = {
  fighter:{ top:38, tunic:'#a3adb8', arm:'sword', plate:['#b9c3cf',0], cover:'all', hat(r,m){ if(r>1&&figSp==='human') wingFig(r-1); pd('M-8,-19 A8,8 0 0 1 8,-19Z','#a3adb8',1.6); pd('M-5.4,-24 Q-3.4,-27.4 0,-27.8','',1.6,'#e6edf4'); if(r) pd('M-8.4,-20.6 H8.4 V-18.4 H-8.4Z',m,1.1); if(r<4&&r&&figSp==='human') pd('M-1,-28.6 Q-6,-37 -12,-32 Q-7,-32 -3,-26.6Z','#c0392b',1.3); if(r>3) pd('M-6,-26 L-5,-33 L-2,-29 L0,-36 L2,-29 L5,-33 L6,-26Z',m,1.2);  SPECIES_GEAR[figSp]?.fig.helm?.(r,m); } },
  wizard:{ top:42, tunic:'#3b3f9e', arm:'staff', plate:['#5a60c8',2], cover:'top', hat(r,m){ ell(0,-25.5,11.5,3.2); inked('#3b3f9e',1.5); pd('M-6.8,-26 Q-3,-33 0,-38.5 Q5,-42 10,-37.5 Q5,-36 5.4,-32 L6.8,-26Z','#3b3f9e',1.5); pd('M-6.4,-28.6 H6.2 L6.8,-25.8 H-6.8Z',m,1); if(r>1) dot(0,-27.2,1.9,'#ff9f40',.9); if(r>2) figFlame(10,-38,.6); else if(r) star5(-.5,-32.5,2,'#ffd98a'); } },
  druid:{ top:44, tunic:'#4f7a36', arm:'branch', plate:['#8a6a44',2], cover:'', hat(r,m){ const k=[.7,1,1.12,1.2,1.28][r], d=`M3,-26 L${7*k},${-26-7.5*k} L${6*k},${-26-12*k} M${7*k},${-26-7.5*k} L${12.5*k},${-26-9*k}`; both(()=>{ pd(d,'',3.4); pd(d,'',1.8,r>3?'#d8f6ff':'#e2cfa6'); }); for(const s of [-2,-1,0,1,2]){ ell(s*3.2,-26.4+Math.abs(s)*.9,2.7,1.7,s*.45); inked(s%2?'#6dbb54':'#a4d860',.9); } if(r>2) dot(0,-27,1.8,'#8fe6ff',.9); } },
  sorcerer:{ top:37, tunic:'#5a3384', arm:'orb', plate:['#a45be8',2], cover:'', hat(r,m){ pd('M-7,-22.5 Q0,-28 7,-22.5','',3.4); pd('M-7,-22.5 Q0,-28 7,-22.5','',1.8,r?m:'#8a6ab0'); if(r>1) both(()=>pd(`M4,-26 Q6,-31 ${10+r},${-33-r} Q9,-28 7,-23Z`,m,1.1)); pd(`M1,${-29-r} L3.6,-25.5 L1,-22.5 L-1.6,-25.5Z`,'#e3b8ff',1.1); } },
  cleric:{ top:38, tunic:'#efe8d6', arm:'mace', plate:['#f3ead6',2], cover:'', back(r){ if(r>3) both(()=>pd('M4,-13 L18,-27 L19,-19 L22,-18 L17,-11 L18,-8 L5,-8Z','#fff6d8',1.4)); }, hat(r,m){ if(r>1) for(const x of [-4,0,4]) pd(`M${x-1.8},-25 L${x*1.2},${-32-r+Math.abs(x)*.6} L${x+1.8},-25Z`,m,1); pd('M-7,-22.5 Q0,-28 7,-22.5','',3.4); pd('M-7,-22.5 Q0,-28 7,-22.5','',1.8,r?m:'#e8dcc0'); dot(1,-25.6,1.8,'#fff1b0',.9); ctx.strokeStyle=`rgba(255,224,102,${.55+r*.1})`; ctx.lineWidth=1.8; ell(0,-33-r*.8,7+r*.5,2.2); ctx.stroke(); } },
  'cleric+fighter':{ top:37, tunic:'#fbf6e8', arm:'sword', plate:['#dfe6ee',0], cover:'all', back(r){ if(r>3) FIG.cleric.back(4); }, hat(r,m){ wingFig(r); pd('M-8,-17 V-20 A8,8 0 0 1 8,-20 V-17 L6,-17 V-20 H-6 V-14 L-8,-15Z','#dfe6ee',1.5); pd('M-8.4,-22.6 H8.4 V-20 H-8.4Z',m,1.1); dot(1.5,-23,2.3,'#ffd84a',1); if(r>2) pd('M-1.5,-28 L0,-36 L1.5,-28Z',m,1.1); } },
  'druid+fighter':{ top:34, tunic:'#7a5a36', arm:'bow', plate:['#6f8a4a',2], cover:'', back(){ pd('M-9,-12 L-12,-25 L-7,-26 L-4,-13Z','#8a5a2e',1.2); pd('M-12,-25 l-1,-6 2,-1 1,6 M-9,-25.6 l0,-6 2,0 0,6','#c0392b',1); }, hat(r,m,c){ pd('M-9,-13 C-13,-26 -7,-32 -1,-32 C8,-32 10,-25 8,-20 C6,-26 0,-28 -4,-24 C-7,-20 -5,-15 -4,-12.6Z',c,1.6); if(r) pd('M8,-20.4 C6,-26 0,-28 -4,-24 C-7,-20 -5,-15 -4,-12.6','',1.3,m); pd('M-3,-31 Q-10,-36 -12,-30 Q-8,-28 -4,-29Z',r>1?'#8cc950':'#6f8a4a',1); if(r>1) dot(3,-27.6,1.6,'#8cf06a',.8); } },
  'fighter+sorcerer':{ top:39, tunic:'#5a5f7c', arm:'sword', blade:'#d3b0ff', plate:['#6a6f8c',0], cover:'', hat(r,m){ both(()=>pd(`M0,-23 L7,-21.6 L${12+r},${-32-r} L5,-27 L0,-27Z`,'#8d93b4',1.3)); pd(`M-1.8,-26 L0,${-33-r*1.2} L1.8,-26Z`,'#c9a2ff',1.1); pd('M1,-28 L3.4,-24.8 L1,-21.8 L-1.4,-24.8Z','#c77dff',1); if(r) pd('M-6.6,-22 L-1.6,-23.2 M3.6,-23.2 L6.6,-22','',1.1,m); } },
  'fighter+wizard':{ top:43, tunic:'#3b3f9e', arm:'halberd', plate:['#8f9cc0',0], cover:'top', hat(r,m){ pd('M-8,-24 C-7,-31 -2,-32 0,-41 C2,-32 7,-31 8,-24Z','#a3adb8',1.5); pd('M-2.6,-33 Q0,-31.6 2.6,-33','',1.1); ell(0,-24.4,11,2.8); inked('#4a50b8',1.4); pd('M-8,-26.4 Q0,-24.4 8,-26.4','',1.6,m); if(r>1) both(()=>pd('M6,-26 L13,-31 L9,-24.4Z',m,1)); dot(1,-27.4,1.9,'#ff9f40',.9); if(r>2) figFlame(0,-40,.55); } },
  'cleric+druid':{ top:40, tunic:'#5f9a78', arm:'moon', plate:['#e9efe0',2], cover:'', hat(r,m){ pd('M-9.5,-9 C-13,-26 -7,-30.5 0,-30.5 C7,-30.5 9,-26 8,-20 C6,-25.6 1,-27 -4,-24 C-7,-20 -5.6,-14 -5,-9Z','#f6f3e6',1.5); pd('M-6,-36 A6,6 0 0 0 6,-36 A6.4,4.4 0 0 1 -6,-36Z',m,1.2); if(r>1) dot(0,-37.6,1.5,'#eafff4',.8); dot(2,-26.6,1.6,'#8cf0c0',.8); } },
  'cleric+sorcerer':{ top:38, tunic:'#6a2f8a', arm:'mace', plate:['#e7c25a',2], cover:'', back(r,m){ ctx.save(); ctx.translate(0,-20); for(let i=0;i<9;i++){ ctx.save(); ctx.rotate(-1.75+i*.4375); pd(`M-1.6,-9.6 L0,${-15.5-(i%2?0:2.5)-r*.6} L1.6,-9.6Z`,m,1); ctx.restore(); } ctx.restore(); circle(0,-20,10.4); ctx.strokeStyle=MAP_INK; ctx.lineWidth=3.2; ctx.stroke(); ctx.strokeStyle='#ffe066'; ctx.lineWidth=1.6; ctx.stroke(); }, hat(r){ pd('M-7.4,-21.6 V-25 Q0,-29.6 7.4,-25 V-21.6 Q0,-26 -7.4,-21.6Z','#fbf0d6',1.2); pd('M3,-29.6 L-1,-25 L1,-25 L-.4,-21.4 L4,-26 L2,-26Z','#ffc21a',.9); } },
  'cleric+wizard':{ top:43, tunic:'#3f5fae', arm:'staff', plate:['#fbf6e8',2], cover:'top', hat(r,m){ pd(`M-7.6,-24 C-10,-31 -5,-37 0,${-40-r*.5} C5,-37 10,-31 7.6,-24 Q0,-27 -7.6,-24Z`,'#fbf6e8',1.5); pd('M-7.8,-26.6 Q0,-29.6 7.8,-26.6 V-23.6 Q0,-26.6 -7.8,-23.6Z',m,1.1); dot(.5,-32,2.4+r*.15,'#ff9f40',1); if(r>2) figFlame(0,-41,.5); } },
  'druid+sorcerer':{ top:43, tunic:'#4a4460', arm:'branch', plate:['#8f98ae',0], cover:'', hat(r,m){ const d=`M3,-26 L6,-31 L4.6,-34 L${10+r*.6},${-41-r*.7} M6,-31 L12,-32.4 L${15+r*.5},-37`; both(()=>{ pd(d,'',3.6); pd(d,'',1.9,'#b78cf0'); }); pd('M-7,-22.5 Q0,-28 7,-22.5','',3.6); pd('M-7,-22.5 Q0,-28 7,-22.5','',2,r?m:'#8a93a8'); pd('M-7,-22 L-13,-17 L-11,-13 L-6,-18Z',r>1?'#c77dff':'#8f9cb8',1); dot(1,-25.8,1.7,'#e9c2ff',.9); } },
  'druid+wizard':{ top:43, tunic:'#4d3a5c', arm:'lantern', plate:['#7d9f3a',2], cover:'top', hat(r,m){ pd('M-14,-23.4 Q-6,-28 0,-27.4 Q7,-28 14,-24.6 Q0,-20.6 -14,-23.4Z','#46602f',1.5); pd('M-6.8,-26 Q-5,-32 -2.6,-36 Q-6,-40 -12,-35.6 Q-9,-43 -2,-42 Q3,-41 4,-35 L6.8,-26 Q0,-24.4 -6.8,-26Z','#46602f',1.5); pd('M-6.4,-28.8 Q0,-27 6,-28.8 L6.8,-26 Q0,-24.4 -6.8,-26Z','#8a5ab0',1); pd('M5,-29 Q8.5,-34 12,-29Z','#d0492f',1); if(r>1) dot(-11.6,-35.4,1.9,'#c8ff8a',.9); if(r) pd('M-1.6,-28.6 H1.8 V-25.6 H-1.6Z',m,.9); } },
  'sorcerer+wizard':{ top:39, tunic:'#2c2566', arm:'twin', plate:['#7a4fc0',2], cover:'', back(r,m){ both(()=>{ pd('M3,-11 Q13,-14 12,-27 Q17,-15 7,-8Z','#5a2f8c',1.3); if(r) pd('M12.4,-25 Q15,-15 7,-9','',1,m); }); halo(-13,-14,5.5,'#c77dff',.4); dot(-13,-14,3+r*.2,'#a45be8',1.1); }, hat(r,m){ pd('M-7,-22.5 Q0,-28 7,-22.5','',3.4); pd('M-7,-22.5 Q0,-28 7,-22.5','',1.8,m); for(const i of [-2,-1,0,1,2]){ const x=i*4.4, y=-32-r*.5+i*i*1.2, s=i?1:1.4; pd(`M${x},${y-3.4*s} L${x+2.2*s},${y} L${x},${y+3.4*s} L${x-2.2*s},${y}Z`,i%2?'#c77dff':'#ffb24d',1); } } },
};
const figOf = t => FIG[lookPair(t)]||FIG[t.cls?.[0]]||null;
