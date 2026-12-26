// Warden's Watch: how each species makes and wears its gear, in every place a hero is drawn. Loaded after gear.js, whose shapes it uses.
// ===================== SPECIES GEAR =====================
// The class says what a hero wears (GEAR, PAIR_GEAR, REGALIA, FIG); the species says who made it. Worn from the first class on, on top of any
// class, multiclass and rank. To add a species: one entry in SPECIES_GEAR. Every entry has
//   alloy          what its steel is made of: [colour, how much]. Trim keeps the colour of the rank (RANK_METAL).
//   hat, grip      the build of headgear and weapon: [wide, tall, tilt in degrees], [wide, tall]
//   portrait (SVG) behind = behind the head; chest = on the outfit, under the cloak; body = over the cloak; neck = over all shoulders;
//                  head = on the headgear; plate = the shape of a shoulder plate; side / crest = the sides and top of a fighter's helmet
//   fig (map)      back, plate, body, neck, head, helm (a fighter's helmet), always = shoulders for every class, in this colour: the same pieces in a few bold shapes, in the space of FIG
//   paint (story panels) back = on a hero seen from behind, front = on one by the fire, head = on the headgear, helm = on a fighter's helmet. L = PA.lib
//   token          the small charm a merged hero wears for every other species in it (t.kin), drawn around 0,0 about 10 wide
// The face, hair, skin and cloak are never touched.
const TOWER = 'M-3,5 L-2.4,-1 H-3.4 V-5 H-1.8 V-3.4 H-.8 V-5 H.8 V-3.4 H1.8 V-5 H3.4 V-1 H2.4 L3,5Z';   // the watchtower, the sign of the Watch
const sign = (c,P,lw) => { c.strokeStyle='#1c1016'; c.lineWidth=lw; c.stroke(P(TOWER)); c.fillStyle='#e7c25a'; c.fill(P(TOWER)); };
const CLOVER = [[0,-2.6],[2.5,1],[-2.5,1]];
const at = (x,y,k,s,a=0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${s}</g>`;
const leafBlade = (x,y,len,a,fill,vein,w=len*.17) => at(x,y,1,svgP(`M0,0 C${len*.2},${-w*1.3} ${len*.7},${-w} ${len},0 C${len*.7},${w*.75} ${len*.25},${w} 0,0Z`,fill,1.8)+svgL(`M${len*.08},0 L${len*.86},0`,vein,1.3),a);
const SPECIES_GEAR = {
  // Humans: the Watch's own soldiers. A kite shield with the tower on it, a red and cream tabard, a plume.
  human:{ alloy:['#b4c0ce',.35], hat:[1,1,0], grip:[1,1],
    token:()=>svgP('M-5,-5.4 H5 V0 Q4.4,4.4 0,6.4 Q-4.4,4.4 -5,0Z','#b5302a',1.5)+`<path transform="scale(.62)" d="${TOWER}" fill="#fff3d6"/>`,
    behind:p=>{ const k=.94+p.r*.045; return at(60-p.sh*.86,p.bodyTop-13-p.r,k,svgP('M-17,-24 Q0,-31 17,-24 V0 Q15,20 0,33 Q-15,20 -17,0Z',p.m,2.4)+svgP('M-13,-20.5 Q0,-26 13,-20.5 V0 Q11.4,16 0,27 Q-11.4,16 -13,0Z','#b5302a',1.3)+'<path d="M0,-23.4 Q7,-23.2 13,-20.5 V0 Q11.4,16 0,27Z" fill="#efe3c6"/>'
      + `<g transform="translate(0 -5) scale(2)">${svgP(TOWER,p.r>1?p.m:'#e7c25a',.9)}</g>`,-13); },
    chest:p=>{ const y=p.bodyTop; return svgP(`M49,${y+4} Q60,${y+10} 71,${y+4} L73,122 H47Z`,'#b5302a',1.8)+`<path d="M60,${y+7.4} Q66,${y+7} 71,${y+4} L73,122 H60Z" fill="#efe3c6"/>`+svgL(`M49,${y+4} L47,122 M71,${y+4} L73,122`,p.r?p.m:'#c9a24a',1.6)+at(60,y+22,1.35,svgP(TOWER,p.r>1?p.m:'#e7c25a',1)); },
    fig:{ back(r,m){ pd('M-16,-21 Q-10.5,-23.5 -5,-21 V-12 Q-6,-5.5 -10.5,-2 Q-15,-5.5 -16,-12Z',m,1.4); pd('M-14.2,-19.6 Q-10.5,-21 -6.8,-19.6 V-12 Q-7.6,-7 -10.5,-4.4 Q-13.4,-7 -14.2,-12Z','#b5302a',.8); pd('M-10.5,-20.4 Q-8.6,-20.3 -6.8,-19.6 V-12 Q-7.6,-7 -10.5,-4.4Z','#efe3c6',0); },
      body(r,m){ pd('M-3.4,-13.6 H3.4 L3.8,-2 H-3.8Z','#b5302a',1.1); pd('M0,-13.6 H3.4 L3.8,-2 H0Z','#efe3c6',0); pd('M-4,-8 H4 V-6.2 H-4Z','#5a3a1e',0); } },
    paint:{ back({ink,line,P},c,k){ c.save(); c.translate(0,-92); c.rotate(-.1); ink(c,'M-50,-62 Q0,-80 50,-62 V4 Q42,58 0,92 Q-42,58 -50,4Z',k.metal||'#b98a4a',{tn:30}); ink(c,'M-38,-52 Q0,-66 38,-52 V2 Q32,46 0,74 Q-32,46 -38,2Z','#b5302a',{lw:4,tn:40}); c.fillStyle='#efe3c6'; c.fill(P('M0,-59 Q20,-59 38,-52 V2 Q32,46 0,74Z')); c.scale(6,6); sign(c,P,1.1); c.restore(); },
      front({ink,line,P},c,k){ ink(c,'M-19,-112 Q0,-100 19,-112 L24,-34 H-24Z','#b5302a',{tn:20,lw:5}); c.fillStyle='#efe3c6'; c.fill(P('M0,-106 Q10,-106 17,-109 L21,-37 H0Z')); c.save(); c.translate(0,-80); c.scale(3,3); sign(c,P,1.4); c.restore(); } } },

  // Elves: grown, not forged. Pale moon-silver in long leaves that sweep up and back; everything tall and narrow.
  elf:{ alloy:['#bfe6d2',.62], hat:[.96,1.12,0], grip:[.88,1.05],
    token:()=>leafBlade(-5.5,3.5,13,-35,'#bfe6d2','#4f9a6a',3.6),
    behind:p=>mirror120([[-28,40],[-50,45],[-72,42]].map(([a,L],i)=>leafBlade(60+p.sh*.5-i*3,p.bodyTop+9-i*2,L+p.r*2.6,a,['#8fc4aa','#a9d8c0','#cdeedd'][i],p.r?p.m:'#5f9a80',7)).join('')),
    body:p=>mirror120([0,1,2].map(i=>leafBlade(60+4+i*2.5,p.bodyTop+4+i*1.5,21+i*5,[62,38,16][i],['#cdeedd','#a9d8c0','#8fc4aa'][i],p.r?p.m:'#5f9a80',5)).join(''))+gemAt(60,p.bodyTop+8,3.6+p.r*.35,'#7df0c0',1.4),
    head:p=>{ const y=p.eyeY-9; return mirror120((p.r>1?leafBlade(60+p.rx-2,y+4,22+p.r*2,-38,'#a9d8c0',p.m,4):'')+leafBlade(60+p.rx-3,y+3,24+p.r*3,-62,'#cdeedd',p.r?p.m:'#5f9a80',4.4)); },
    plate:(p,fill,o,x,y,k)=>[[8,30,'-.2'],[-14,31,'0'],[-38,29,'.25']].map(([a,L,s],i)=>leafBlade(x-12+i,y+6-i*3,L*k,a,shade(fill,+s),p.r?p.m:shade(fill,-.35),8)).join('')+(o.gem?gemAt(x-6,y+1,3.2,o.gem,1.1):''),
    side:()=>'', crest:(p,t)=>leafBlade(60,t-6,17+p.r*1.2,-90,'#cdeedd',p.r?p.m:'#5f9a80',5.4),
    fig:{ back(r,m){ both(()=>{ pd(`M3,-12 Q10,-15 ${15+r*.6},-13 Q11,-8 5,-9Z`,'#8fc4aa',1.2); pd(`M3,-13 Q9,-18.6 ${14.6+r*.4},${-18.6-r*.3} Q12,-12 5,-10Z`,'#bfe6d2',1.2); }); },
      plate(r,fill){ pd('M2,-12 Q7,-16.6 12.4,-15.6 Q10,-11 4,-10.6Z',fill,1.2); }, body(r,m){ pd('M0,-13.6 L4.4,-9 L0,-3.4 L-4.4,-9Z','#bfe6d2',1.1); dot(0,-10,1.4,'#7df0c0',.8); },
      helm(r,m){ pd(`M-1.8,-26.6 Q-3,-30 0,${-33-r*.7} Q3,-30 1.8,-26.6Z`,'#cdeedd',1.1); },
      head(r,m){ both(()=>pd(`M6,-22 Q7.6,-27.4 ${11+r*.3},${-30.5-r*.6} Q11.6,-25 7.8,-20.8Z`,'#cdeedd',1.2)); } },
    paint:{ back({ink,line,both},c,k){ const B=(a,l,col,x=0)=>{ c.save(); c.translate(x,-140); c.rotate(a); ink(c,`M0,8 C${-l*.2},${-l*.25} ${-l*.15},${-l*.75} 0,${-l} C${l*.15},${-l*.75} ${l*.2},${-l*.25} 0,8Z`,col,{lw:6,tn:14,sx:-6,sy:0}); line(c,`M0,-4 L0,${-l*.84}`,k.metal||'#5f9a80',4); c.restore(); };
        both(c,()=>{ B(1.5,86,'#8fc4aa',26); B(1.14,96,'#bfe6d2',26); }); for(const [a,l,col,x] of [[2.75,104,'#8fc4aa',34],[-2.75,104,'#8fc4aa',-34],[2.95,120,'#a9d8c0',18],[-2.95,120,'#a9d8c0',-18],[3.1416,132,'#cdeedd',0]]) B(a,l,col,x); },
      front({ink,both,disc},c,k){ both(c,()=>{ for(const [a,l,col] of [[1.95,92,'#8fc4aa'],[1.5,88,'#a9d8c0'],[1.05,74,'#cdeedd']]){ c.save(); c.translate(16,-112); c.rotate(a); ink(c,`M0,4 C-14,${-l*.3} -10,${-l*.75} 0,${-l} C10,${-l*.75} 14,${-l*.3} 0,4Z`,col,{lw:5,tex:0}); c.restore(); } }); disc(c,0,-108,9,'#7df0c0',4); },
      helm({ink},c,k){ ink(c,'M-9,-276 C-18,-306 -8,-336 0,-352 C8,-336 18,-306 9,-276Z','#cdeedd',{lw:6,tex:0,sx:-5,sy:0}); },
      head({ink,both},c,k){ both(c,()=>{ c.save(); c.translate(52,-224); c.rotate(.95); ink(c,'M-7,8 C-15,-24 -7,-58 4,-82 C15,-54 15,-22 8,8Z','#cdeedd',{lw:6,tex:0,sx:-6,sy:0}); c.restore(); }); } } },

  // Dwarves: thick dark iron and copper, cut square. Slabs for shoulders whatever the class, cheek plates, a cuff on the beard.
  dwarf:{ alloy:['#5f6672',.68], hat:[1.07,.95,0], grip:[1.28,.93],
    token:()=>svgP('M-5,-5 H5 V5 H-5Z','#5f6672',1.5)+svgL('M0,-3.2 V3.2 M0,-1 L2.8,-3.2 M0,1.6 L-2.8,-.8','#ffb45a',1.3),
    behind:p=>mirror120(svgP(`M${60+p.rx-3},${p.bodyTop+10} L${60+p.rx+3},${p.cy+3-p.r} L${60+p.rx+13},${p.cy+1-p.r} L${60+p.rx+21},${p.bodyTop+12}Z`,'#4d535e',2.4)+svgL(`M${60+p.rx+4},${p.cy+7-p.r} L${60+p.rx+11.5},${p.cy+5.5-p.r}`,p.r?p.m:'#b0703a',2.6)),
    body:p=>mirror120(SPECIES_GEAR.dwarf.plate(p,'#6d7480',{},60+p.sh*.74,p.bodyTop+11,1+p.r*.05)),
    head:p=>{ const y=p.eyeY-8, x=60+p.rx, b=p.cy+p.ry+9; return mirror120(svgP(`M${x-4},${y-3} H${x+6} V${y+13} L${x+2},${y+19} L${x-4},${y+13}Z`,'#6d7480',2)+svgL(`M${x-1},${y+1} H${x+3.4}`,p.r?p.m:'#b0703a',2.2)+`<circle cx="${x+1.2}" cy="${y+11}" r="1.4" fill="${p.r?p.m:'#d08a4a'}"/>`)
      + svgP(`M48,${b-4} H72 L70,${b+5} H50Z`,p.r?p.m:'#b0703a',1.8)+svgL(`M55,${b-2} V${b+3} M55,${b-1} l3,2 M60,${b-2} V${b+3} M65,${b-2} V${b+3} M65,${b+1} l-3,-2`,INK,1.2)+(p.r>2?gemAt(60,b+.5,3,'#ff9a3a',1.1):''); },
    plate:(p,fill,o,x,y,k)=>at(x,y,k,svgP('M-15,-7 L9,-14 L19,-4 V14 L-14,11Z',fill,2.4)+svgP('M-15,-7 L9,-14 L19,-4 L-6,1Z',shade(fill,.22),1.6)+svgL('M-13,9 L17.4,11.6',p.r?p.m:'#b0703a',2.6)+svgL('M3,1.6 V8 M3,3 l4,-2 M10,-.4 V9 M10,5 l-3.4,-1.6',p.r>1?'#ffb45a':shade(fill,-.45),1.5)+`<circle cx="-10" cy="4.6" r="1.5" fill="${p.r?p.m:'#d08a4a'}"/>`+(o.gem?gemAt(-4,5,2.8,o.gem,1):'')),
    side:p=>{ const x=60+p.rx+1, y=p.eyeY-12, g=p.r*1.5; return svgP(`M${x-2},${y-5} C${x+10+g},${y-7} ${x+15+g},${y-13} ${x+13+g},${y-23-g} C${x+24+g},${y-13} ${x+20+g},${y+5} ${x-2},${y+5}Z`,'#e6d3a6',2)+svgL(`M${x+6},${y-5} l1.6,8 M${x+13},${y-8} l3,6`,'#9a7a4a',1.4); },
    crest:(p,t)=>svgP(`M55.5,${t+7} V${t-15-p.r} H64.5 V${t+7}Z`,p.r?p.m:'#b0703a',2)+svgL(`M60,${t-9} V${t+3}`,INK,1.3),
    fig:{ back(r,m){ both(()=>{ pd('M5,-10 L7.6,-18 L12.6,-18.6 L14,-10Z','#4d535e',1.3); }); },
      plate(r,fill,m){ pd('M2.6,-15.4 L10.6,-18.4 L14.6,-14.6 V-7.8 L3,-9.4Z',fill,1.4); pd('M3.2,-10.4 L14,-8.9','',1.5,m); }, always:'#6d7480',
      helm(r,m){ both(()=>pd(`M6.6,-24.4 Q10.6,-25 10,${-31.6-r*.6} Q14.4,-25 10.4,-21 L7.4,-20.6Z`,'#e6d3a6',1.2)); pd(`M-1.8,-24 V${-30-r*.6} H1.8 V-24Z`,m,1); },
      head(r,m){ both(()=>pd('M6,-23.6 H9.6 V-17.4 L7.6,-15.4 L6,-17.4Z','#6d7480',1.1)); pd('M-1.6,-11.6 H4.6 L4,-8.8 H-1Z',m,1); } },
    paint:{ back({ink,line,both,rod,disc},c,k){ const m=k.metal||'#b0703a'; ink(c,'M-44,-128 H44 L50,-46 L0,-24 L-50,-46Z','#5f6672',{tn:60}); line(c,'M-38,-120 H38 L43,-52 L0,-33 L-43,-52Z',m,6); line(c,'M0,-108 V-52 M0,-92 L22,-108 M0,-72 L-22,-90 M-18,-60 L0,-66',INK,13); line(c,'M0,-108 V-52 M0,-92 L22,-108 M0,-72 L-22,-90 M-18,-60 L0,-66','#ffb45a',5);
        both(c,()=>{ ink(c,'M26,-164 L84,-190 L124,-160 L122,-104 L34,-118Z','#6d7480',{tn:40}); ink(c,'M26,-164 L84,-190 L124,-160 L62,-138Z','#8b929d',{lw:5,tex:0}); line(c,'M42,-124 L116,-112',m,9); disc(c,100,-134,6,m,3); }); },
      front({ink,line,both},c,k){ const m=k.metal||'#b0703a'; both(c,()=>{ ink(c,'M34,-118 L76,-138 L112,-112 L112,-62 L52,-78Z','#6d7480',{tn:30}); ink(c,'M34,-118 L76,-138 L112,-112 L62,-94Z','#8b929d',{lw:5,tex:0}); line(c,'M58,-84 L106,-70',m,8); }); },
      helm({ink,line,both},c,k){ both(c,()=>{ ink(c,'M50,-244 C92,-242 112,-262 106,-304 C140,-276 138,-218 92,-212 L54,-212Z','#e6d3a6',{lw:6,tn:10}); line(c,'M74,-240 l8,24 M98,-250 l14,14','#9a7a4a',4); }); ink(c,'M-12,-292 H12 V-220 H-12Z',k.metal||'#b0703a',{lw:6,tex:0}); },
      head({ink,line,both},c,k){ both(c,()=>{ ink(c,'M46,-232 L70,-232 L70,-178 L58,-164 L46,-178Z','#6d7480',{lw:6,tn:8}); line(c,'M52,-220 H64',k.metal||'#b0703a',7); }); } } },

  // Halflings: whatever the road gave them. Brass and leather, patches, a knitted scarf, and the whole kitchen on their back.
  halfling:{ alloy:['#e0ae52',.6], hat:[1.03,.95,-4], grip:[.98,.88],
    token:()=>CLOVER.map(([x,y])=>svgE(x,y,2.9,2.9,'#6dbb54',1.3)).join('')+svgL('M0,1.6 Q.4,4.4 2,6','#3f7a2e',1.4),
    behind:p=>{ const y=p.bodyTop-5, l=60-p.sh*.98, r=60+p.sh*.98; return at(l+3,y-10,1,svgP('M-2,4 L-3,26 H3 L2,4Z','#4a3a30',1.6)+svgE(0,-7,12,12,'#3f4148',2.4)+svgE(0,-7,8.4,8.4,'#5b5e68',1.2)+svgL('M-5,-11 Q-2,-14 2,-13.4','#fff',1.6,'opacity=".6"'),-16)
      + svgP(`M${l+8},${y+34} V${y+1} Q60,${y-7} ${r-8},${y+1} V${y+34}Z`,'#8a5a2e',2.2)+svgP(`M${l},${y-8} Q60,${y-13} ${r},${y-8} V${y+7} Q60,${y+2} ${l},${y+7}Z`,'#5f8f86',2.4)+svgL(`M${l+17},${y-9.6} V${y+5} M${r-17},${y-9.6} V${y+5}`,'#e8c27a',3)+mirror120(svgE(r,y-.5,5,7.7,'#d9c9a0',2)+svgL(`M${r-1.6},${y+2.6} a2.6,3.6 0 1 1 3,-3.4`,'#8a6a46',1.3)); },
    body:p=>'',
    neck:p=>{ const y=p.bodyTop, a='#e0a02e', b='#c2542f', w=17.5; return svgP(`M${60-10},${y+7} L${60-15},${y+27} L${60-4},${y+28} L${60-1},${y+8}Z`,a,1.9)+svgL(`M${60-13},${y+17} L${60-3},${y+18}`,b,3.2)+svgL(`M${60-14},${y+27} v4 M${60-10},${y+28} v4 M${60-6},${y+28} v4`,INK,1.7)
      + svgP(`M${60-w},${y-3} Q60,${y+7} ${60+w},${y-3} Q${60+w+5},${y+6} ${60+w-3},${y+9} Q60,${y+18} ${60-w+3},${y+9} Q${60-w-5},${y+6} ${60-w},${y-3}Z`,a,2.2)+svgL(`M${60-12},${y+1} L${60-10},${y+11} M${60-4},${y+3} V${y+13} M${60+4},${y+3} V${y+13} M${60+12},${y+1} L${60+10},${y+11}`,b,2.8)+(p.r>1?gemAt(60+13,y+7,3+p.r*.2,p.gem,1.2):''); },
    head:p=>{ const x=60-p.rx*.72, y=p.cy-p.ry+3, L=24+p.r*3; return at(x,y,1,svgP(`M0,2 C-7,${-L*.3} -7,${-L*.75} 3,${-L} C9,${-L*.7} 7,${-L*.25} 0,2Z`,'#d8743a',1.8)+svgL(`M0,0 Q-1,${-L*.5} 2.4,${-L*.86}`,'#fff0cf',1.4)+svgP(`M3,${-L} C-2,${-L*.92} -3.6,${-L*.8} -3.6,${-L*.7} Q2,${-L*.74} 6.4,${-L*.68} Q7,${-L*.86} 3,${-L}Z`,'#fff0cf',1.2),-34)+at(x,y+1,1+p.r*.05,SPECIES_GEAR.halfling.token()); },
    plate:(p,fill,o,x,y,k)=>{ const f=mixHex(fill,'#a8743e',.72); return svgE(x,y+1,14*k,10.5*k,f)+svgL(`M${x-10},${y-4} L${x+3},${y+9} M${x-2},${y-7.5} L${x+10},${y+4.5} M${x+3},${y-7.5} L${x-9},${y+5.5} M${x+11},${y-4} L${x-1},${y+9.5}`,shade(f,-.3),1.1)+at(x+4,y-1,1,svgP('M-5,-4 L5,-5 L5.4,4 L-4.4,5Z','#5f8f86',1.4)+svgL('M-3,-6 v3 M2,-6.6 v3 M-6.6,1 h3 M4,1 h3','#f3e6cc',1.1),12)+svgL(`M${x-12*k},${y+6} Q${x},${y+14*k} ${x+12*k},${y+6}`,p.r?p.m:'#e8c27a',2)+(o.gem?gemAt(x-7,y+2,2.8,o.gem,1):''); },
    side:()=>'', crest:(p,t)=>{ const y=p.eyeY-8, w=p.rx+15; return svgP(`M${60-w},${y+1} Q60,${y-11} ${60+w},${y+1} Q60,${y+6} ${60-w},${y+1}Z`,'#c9a05a',2.2)+svgL(`M${60-w+5},${y} Q60,${y-7} ${60+w-5},${y}`,p.r?p.m:'#8a6a3a',1.8); },   // a kettle hat
    fig:{ back(r,m){ dot(-12.6,-22.5,4.4,'#4b4e57',1.3); dot(-12.6,-22.5,2.6,'#6a6d78',0); pd('M-10,-3 V-15 H8 V-3Z','#8a5a2e',1.3); pd('M-12.4,-18 H11 V-12.6 H-12.4Z','#5f8f86',1.4); dot(-12.4,-15.3,2.9,'#d9c9a0',1.1); dot(11,-15.3,2.9,'#d9c9a0',1.1); },
      plate(r,fill,m){ ell(6.4,-12.8,4.2,3.2); inked(mixHex(fill,'#a8743e',.72),1.3); },
      neck(r,m){ pd('M-4,-12 L-5.4,-4.6 L-1.6,-4.4 L-.6,-12Z','#e0a02e',1.2); pd('M-4.8,-8.4 L-1.2,-8.2','',1.5,'#c2542f'); pd('M-6.4,-14.6 Q0,-11.6 6.4,-14.6 Q7.6,-11.6 5.4,-10.8 Q0,-8.6 -5.4,-10.8 Q-7.6,-11.6 -6.4,-14.6Z','#e0a02e',1.3); pd('M-3,-12.6 V-10.2 M3,-12.6 V-10.2','',1.4,'#c2542f'); },
      helm(r,m){ pd('M-12.6,-19.6 Q0,-25.4 12.6,-19.6 Q0,-16.8 -12.6,-19.6Z','#d9ae5c',1.3); if(r) pd('M-10,-20.2 Q0,-24 10,-20.2','',1,m); },
      head(r,m){ pd(`M-4.6,-25 Q-13,-27 ${-13.6-r*.4},${-35-r*.5} Q-5,-34 -4.6,-25Z`,'#d8743a',1.2); pd(`M-10.6,-34.8 L${-13.6-r*.4},${-35-r*.5} L-12.8,-31Z`,'#fff0cf',.6); dot(-4.8,-25.4,1.9,'#6dbb54',.9); } },
    paint:{ back({ink,line,both,rod,disc},c,k){ ink(c,'M-52,-132 Q0,-146 52,-132 L56,-40 Q0,-26 -56,-40Z','#8a5a2e',{tn:80}); ink(c,'M-54,-126 Q0,-140 54,-126 L46,-86 Q0,-72 -46,-86Z','#a8743e',{lw:6,tn:30}); line(c,'M-26,-128 V-66 M26,-128 V-66','#4a2c1e',9); for(const x of [-26,26]) ink(c,`M${x-8},-78 h16 v16 h-16Z`,k.metal||'#c9a05a',{lw:4,tex:0});
        ink(c,'M-78,-172 Q0,-186 78,-172 V-134 Q0,-146 -78,-134Z','#5f8f86',{tn:60}); line(c,'M-34,-176 V-140 M34,-176 V-140','#e8c27a',9); both(c,()=>disc(c,78,-153,20,'#d9c9a0',6)); c.save(); c.translate(-66,-78); c.rotate(.16); rod(c,'M0,-34 V6','#4a3a30',8); disc(c,0,32,30,'#3f4148',6); disc(c,0,32,20,'#5b5e68',3); c.restore(); },
      front({ink,line},c,k){ ink(c,'M-22,-104 L-32,-46 L-4,-42 L0,-102Z','#e0a02e',{lw:6,tn:10}); line(c,'M-27,-72 L-3,-70','#c2542f',9); ink(c,'M-46,-124 Q0,-100 46,-124 Q60,-102 40,-92 Q0,-74 -40,-92 Q-60,-102 -46,-124Z','#e0a02e',{tn:20}); for(const x of [-26,-8,10,28]) line(c,`M${x},-108 L${x*.9},-86`,'#c2542f',8); },
      helm({ink,line},c,k){ ink(c,'M-108,-212 C-60,-248 60,-248 108,-212 C60,-190 -60,-190 -108,-212Z','#d9ae5c',{tn:40}); line(c,'M-84,-216 C-46,-236 46,-236 84,-216',k.metal||'#8a6a3a',6); },
      head({ink,line,disc},c,k){ c.save(); c.translate(-44,-246); c.rotate(-.6); ink(c,'M0,8 C-24,-30 -20,-78 10,-108 C30,-74 24,-26 0,8Z','#d8743a',{lw:6,tn:10}); line(c,'M0,0 Q-4,-50 8,-90','#fff0cf',5); c.restore(); for(const [x,y] of CLOVER) disc(c,-44+x*4.4,-240+y*4.4,11,'#6dbb54',4); } } },
};
const speciesGear = t => (t.cls||[]).length ? SPECIES_GEAR[t.sp]||null : null;   // a recruit has no gear yet
// Steel takes the colour of the species' own metal: any cool grey, but not the trim (keep) and not white or black.
const alloys=new Map();
function alloyed(sp,hex,keep){ const A=SPECIES_GEAR[sp]?.alloy; if(!A||hex===keep||hex.length!==7||hex[0]!=='#') return hex; const id=sp+hex; let v=alloys.get(id); if(v) return v;
  const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)), lum=(r+g+b)/3, steel=b>=r&&Math.max(r,g,b)-Math.min(r,g,b)<33&&lum>95&&lum<242;
  v=steel?shade(mixHex(hex,A[0],A[1]),(lum-170)/420):hex; alloys.set(id,v); return v; }
const alloySVG = (p,s) => s.replace(/#[0-9a-f]{6}\b/g,h=>alloyed(p.sp,h,p.m));
const buildSVG = (s,[x,y,a=0],cx,cy) => x===1&&y===1&&!a?s:`<g transform="translate(${cx} ${cy}) rotate(${a}) scale(${x} ${y}) translate(${-cx} ${-cy})">${s}</g>`;
const kinOf = t => (t.kin||[]).filter(k=>k!==t.sp&&SPECIES_GEAR[k]);
const kinSVG = (t,p) => kinOf(t).map((k,i)=>at(60+p.sh*.44+i*12,p.bodyTop+14+i*2,1.2,SPECIES_GEAR[k].token(),8)).join('');   // the charms of a merged hero, on the cloak
