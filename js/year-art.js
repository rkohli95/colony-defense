// Warden's Watch: the key pictures of "The Thousandth Year" (js/year.js), in the terms of js/saga-art.js: O[name](o) => { prep:[steps], draw(ctx) }.
// 1080 x 1920; what matters stays in y 420..1620. js/year-scenes.js paints each once, keeps it and moves it slowly, and holds the smaller scenes.
// ===================== YEAR ART =====================
const O=(()=>{ const {S,L,man,sit,hut,hutD,stand,sitD,stones,tree,smoke,fog,planks,nightSky,FG,land}=Saga, HEARTH=[[0,"#ffd98a"],[.16,"#e0923f"],[.36,"#96482c"],[.62,"#4a2030"],[1,"#160c20"]];
const {W,H,INK,seeded,lerp,clamp,tone,ramp,fbm,cv,put,P,brush,ink,line,rod,disc,both,both2,glow,sprite,stamp,finish,low,embers,sky,ground,skyline,roadFill,horde,kit,back,camper,fires,burn,boil,shadowOf,stars,flakes,dragonHead}=L;
Object.assign(FIGS,{
  scoutA:{ skin:'#c98a5e', hair:'#2b2118', style:'short', cloak:'#2f5a96', job:'wrap' }, scoutB:{ sz:[.86,.82], skin:'#d9a878', hair:'#a34a26', style:'braids', cloak:'#2f5a96', job:'wrap' },
  king:{ sz:[1.08,1.06], skin:'#d8b090', hair:'#6a4a2c', style:'long', cloak:'#8a2430', hat:'crown', metal:'#ffd24a', eyes:'#5a3a1e', job:'mug' },
  chief:{ sz:[1.06,1.02], goblin:1, tusk:1, skin:'#c8663f', hair:'#1d1416', style:'braids', cloak:'#4f6a3a', metal:'#c9973a', eyes:'#e0a81a', job:'mug' },
  deadking:{ sz:[1.12,1.12], skin:'#a9bccf', hair:'#dfe6ee', style:'long', cloak:'#4a2038', hat:'crown', metal:'#c8d0c0', eyes:'#2ec8e6', job:'cleric' },
  dead1:{ skin:'#a9bccf', hair:'#5a6a7a', style:'short', cloak:'#2a4a6a', eyes:'#2ec8e6', job:'mug' }, dead2:{ sz:[.96,.96], skin:'#9fb4c8', hair:'#cfd8e0', style:'long', cloak:'#3a5a5a', eyes:'#2ec8e6', job:'wrap' }, dead3:{ sz:[.92,.9], goblin:1, skin:'#8fa89a', hair:'#3a3a4a', style:'braids', cloak:'#4a5a4a', eyes:'#2ec8e6', job:'mug' },
  eldest:{ sz:[1.1,1.12], skin:'#cdb8b0', hair:'#2a2030', style:'long', cloak:'#2c2440', hat:'brim:#3a2c58', metal:'#8a9ab0', eyes:'#46e0d0', job:'sorcerer' },
  brother:{ sz:[1.06,1.04], skin:'#c8b0a4', hair:'#4a3a3a', style:'short', cloak:'#1e4450', hat:'hood:#1e4450', metal:'#7ac0b8', eyes:'#46e0d0', job:'wizard' },
  youngest:{ sz:[.92,.9], skin:'#dcc4b8', hair:'#b8503a', style:'braids', cloak:'#5a3a5e', metal:'#b08ac0', eyes:'#46e0d0', job:'cleric' },
  sancho:{ skin:'#c9a07a', hair:'#4a3020', style:'short', cloak:'#8a7048' }, rip:{ sp:'elf', skin:'#e8d0b8', hair:'#c8b078', style:'long', cloak:'#5a7a5a' }, sindri:{ sz:[1.1,.86], sp:'dwarf', skin:'#d9a070', hair:'#b5551d', style:'braids', cloak:'#7a5040' }, lupa:{ sz:[.86,.82], sp:'halfling', skin:'#d9a878', hair:'#6a3a20', style:'short', cloak:'#a8803c' },
});
const lk=(amb,a,c1,c2)=>({amb,ambA:a,rims:[{dx:6,dy:-6,col:c1,a:.95},{dx:-6,dy:-5,col:c2,a:.7}]});
const once=(c,e,x=e.x,y=e.y,a=1)=>stamp(c,e.L[0],x,y,a);
const flameAt=(c,x,y,r,col='#ffb04a')=>{ glow(c,x,y,r*7,col,.75); ink(c,`M${x-r*.6},${y+r*.6} Q${x-r},${y-r*.2} ${x+r*.1},${y-r*1.7} Q${x+r},${y-r*.1} ${x+r*.6},${y+r*.6}Z`,'#ffe08a',{lw:Math.max(2,r*.28),tex:0,sh:0}); };
const burst=(c,x,y,r,col,sd)=>{ const q=seeded(sd); glow(c,x,y,r*2.1,col,.5); for(let i=0;i<22;i++){ const a=i/22*6.283+q()*.2, k=r*(.72+q()*.36); line(c,`M${x+Math.cos(a)*r*.25},${y+Math.sin(a)*r*.25} Q${x+Math.cos(a)*k*.7},${y+Math.sin(a)*k*.7-6} ${x+Math.cos(a)*k},${y+Math.sin(a)*k+r*.09}`,col,5,.75); disc(c,x+Math.cos(a)*k,y+Math.sin(a)*k+r*.1,5+q()*4,'#fff4d0'); } };
const bunting=(c,x0,y0,x1,y1,sag,cols)=>{ const at=u=>[lerp(x0,x1,u),lerp(y0,y1,u)+Math.sin(u*Math.PI)*sag]; let d=`M${x0},${y0}`; for(let i=1;i<=20;i++) d+=` L${at(i/20)}`; line(c,d,INK,7); const n=Math.round(Math.hypot(x1-x0,y1-y0)/62); for(let i=0;i<n;i++){ const [x,y]=at((i+.5)/n); ink(c,`M${x-20},${y} L${x+20},${y} L${x},${y+42}Z`,cols[i%cols.length],{lw:5,tex:0}); } };
const lantern=(c,x,y,s=1)=>{ glow(c,x,y,170*s,'#ffb04a',.8); ink(c,`M${x-20*s},${y-22*s} Q${x},${y-36*s} ${x+20*s},${y-22*s} L${x+24*s},${y+20*s} Q${x},${y+34*s} ${x-24*s},${y+20*s}Z`,'#ffd070',{lw:5,tex:0,sh:.14}); };
const o={};

// ===== the feast, and the torches past the wall =====
o.feast=()=>{ const a=cv(), prep=[], F=fires(.5); prep.push(()=>{ sky(a,ramp([[0,'#080a20'],[.4,'#1a1c4c'],[.7,'#4a2f62'],[.88,'#9a4a4c'],[1,'#e8884a']]),{seed:31,h:1040,ang:.1,n:3000,len:210,wd:34}); stars(a,120,640,5); skyline(a,land(0),1000,250,'#1a1838','#5a3a5e'); });
 const sa=man(prep,'scoutA',470,1262,.74,lk('#141230',.42,'#ffb060','#ff8a4a'),{wind:26}), sb=man(prep,'scoutB',610,1262,.8,lk('#141230',.42,'#ffb060','#ff8a4a'),{wind:22});
 const hs=[[90,1700,1.05],[985,1700,1.1],[258,1565,.72],[838,1565,.74]].map(([x,y,s],i)=>hut(prep,x,y,s,{wall:['#c0a07a','#b89a88','#c8a880','#b09078'][i],rf:['#8a3a34','#3f5a78','#7a5a34','#6a3a5a'][i]}));
 return { prep, draw(c){ put(c,a); ground(c,[[-60,1000],[260,984],[620,978],[1140,996]],ramp([[0,'#6a3a44'],[.12,'#2c1c38'],[.5,'#161026'],[1,'#0a0818']]),{seed:32,n:2200,wd:20,lw:4});
  glow(c,540,985,900,'#ff7a2a',.55,'screen',.2); const r=seeded(9); for(let row=0;row<6;row++){ const y=996+row*24, n=46-row*4, s=.34+row*.13; for(let i=0;i<n;i++) horde(c,(i+.5)/n*1120-20+(r()-.5)*24,y+(r()-.5)*10,s,i*7+row*131,1,'goblins'); for(let i=0;i<15-row;i++){ const x=r()*1080; glow(c,x,y-34*s,44*s+20,'#ff8a2a',.85); disc(c,x,y-34*s,3+row*.9,'#ffe9b8'); } }
  for(const [x,y,q,col,s] of [[250,470,120,'#ffcf5a',1],[800,400,150,'#ff8a6a',2],[560,640,84,'#8fd8ff',3]]) burst(c,x,y,q,col,s);
  // the wall
  const st='#5a5270'; for(let i=0;i<10;i++) ink(c,`M${i*118-20},1262 L${i*118-20},1196 L${i*118+44},1194 L${i*118+44},1262Z`,tone(st,'#ffd0a0',.12),{lw:7,tn:20,box:[i*118-20,1194,64,70]});
  for(const e of [sa,sb]) once(c,e); { line(c,'M508,1168 Q548,1158 578,1132',INK,24); line(c,'M508,1168 Q548,1158 578,1132','#2f5a96',14); disc(c,584,1126,9,'#c98a5e',5); }
  ink(c,'M-30,1252 L1110,1248 L1110,1480 L-30,1480Z',st,{sh:0,tn:300,box:[-30,1250,1140,230],lw:8}); const q=seeded(4); for(let j=0;j<3;j++) for(let i=-1;i<11;i++){ const x=i*112+(j%2)*56,y=1262+j*62; ink(c,`M${x},${y} L${x+104},${y-1} L${x+105},${y+54} L${x+2},${y+55}Z`,tone(st,q()<.5?'#1a1430':'#d0a890',.08+q()*.16),{lw:4,tn:10,box:[x,y,104,55]}); }
  ground(c,[[-60,1476],[400,1466],[1140,1474]],ramp([[0,'#c08850'],[.25,'#7a4a44'],[1,'#22142a']]),{seed:12,n:1900,wd:22,lw:5}); glow(c,540,1660,760,'#ffb04a',.5);
  for(const h of hs) hutD(c,h,0); bunting(c,-20,1330,560,1360,120,['#c8403a','#ffd24a','#3f7ab8']); bunting(c,540,1360,1100,1320,120,['#3f7ab8','#ffd24a','#c8403a']); for(const [x,y] of [[150,1440],[330,1494],[540,1398],[760,1490],[930,1440]]) lantern(c,x,y,.9);
  // the long table and the people round it
  const G=['#7a2e2e','#2f6b4a','#b07a2c','#4a4a8a','#8a5a7a','#3f7a78']; const pp=(x,y,s,i,bk)=>{ const col=G[i%6], sk=['#d8b090','#c98a5e','#8d5524','#e8d0b8'][i%4], hr=['#2b2118','#a34a26','#cfc8be','#6b4423'][(i*3)%4]; c.save(); c.translate(x,y); c.scale(s,s); ink(c,'M-46,0 C-54,-70 -34,-104 0,-106 C34,-104 54,-70 46,0Z',col,{lw:7,tn:24}); disc(c,0,-128,33,sk,7); if(bk) ink(c,'M-37,-122 C-42,-180 42,-180 37,-122 C30,-92 -30,-92 -37,-122Z',hr,{lw:7,tn:20}); else { ink(c,'M-36,-124 C-40,-178 40,-178 36,-124 C22,-146 -20,-148 -36,-124Z',hr,{lw:6,tex:0}); line(c,'M-17,-126 q5,-6 10,0 M7,-126 q5,-6 10,0 M-9,-113 q9,8 18,0',INK,4); } c.restore(); };
  for(let i=0;i<7;i++) pp(228+i*104,1690,.84,i); ink(c,'M120,1650 L960,1646 L1010,1722 L70,1728Z','#f0e0c0',{lw:9,tn:120,box:[70,1646,940,80],ang:0}); ink(c,'M70,1728 L1010,1722 L1008,1768 L74,1774Z','#d8b890',{lw:8,tn:50,box:[70,1722,940,50]});
  for(let i=0;i<8;i++){ const x=170+i*106; if(i%2) { ink(c,`M${x-18},1668 L${x+18},1668 L${x+14},1704 L${x-14},1704Z`,'#c98a4a',{lw:5,tex:0}); disc(c,x,1664,12,'#fff4dc',4); } else flameAt(c,x,1660,10); }
  for(let i=0;i<6;i++) pp(170+i*150,1900,1.12,i+3,1); embers(c,3,{x:540,y:1500,w:1100,h:900,n:40,seed:4}); low(c,1700,.6); finish(c,.55,1050); } }; };

// ===== the table where the peace was signed =====
o.table=()=>{ const a=cv(), sh=cv(), prep=[]; prep.push(()=>{ planks(a,540,1180,HEARTH,8); const g=a.createRadialGradient(540,1300,200,540,1200,1100); g.addColorStop(0,'rgba(20,8,16,0)'); g.addColorStop(1,'rgba(8,3,12,.86)'); a.fillStyle=g; a.fillRect(0,0,W,H); },
  ()=>{ sh.save(); sh.translate(700,800); sh.scale(2.35,2.35); dragonHead(sh,1); sh.restore(); sh.globalCompositeOperation='source-in'; sh.fillStyle='#1a0818'; sh.fillRect(0,0,W,H); });
 const k=sit(prep,'king',270,1420,1.75,1,lk('#2a1028',.14,'#ffd890','#ffb060')), g=sit(prep,'chief',815,1420,1.75,2,lk('#2a1028',.14,'#ffd890','#ffb060'));
 return { prep, draw(c){ put(c,a); glow(c,540,1200,820,'#ff9a3c',.4); c.save(); c.globalAlpha=.8; put(c,sh); c.restore(); disc(c,640,745,13,'#ffb02a'); glow(c,640,745,110,'#ffb02a',.6);
  for(const [x,y] of [[270,1420],[815,1420]]) ink(c,`M${x-150},${y+40} L${x-142},${y-330} Q${x},${y-400} ${x+142},${y-330} L${x+150},${y+40}Z`,x<500?'#6a2430':'#5a4630',{lw:9,tn:80,box:[x-150,y-380,300,420]});
  stamp(c,k.L[1],k.x,k.y); stamp(c,g.L[1],g.x,g.y);
  ink(c,'M60,1392 L1020,1388 L1120,1560 L-40,1566Z','#8a5a38',{lw:10,tn:300,box:[-40,1390,1160,176],ang:0}); ink(c,'M-40,1566 L1120,1560 L1120,1980 L-40,1980Z','#5a3428',{lw:10,tn:300,box:[-40,1560,1160,400]}); for(const x of [220,560,880]) line(c,`M${x},1564 L${x-6},1960`,INK,7,.6);
  // the paper: two names on it, and a third line that nobody mentions
  ink(c,'M382,1404 L706,1400 L752,1536 L346,1542Z','#f4e6c0',{lw:8,tn:60,box:[346,1400,406,142],ang:0}); line(c,'M424,1426 L664,1423 M418,1444 L672,1441 M412,1462 L640,1459','#8a6a4a',5,.8); line(c,'M398,1512 q14,-22 26,-4 t26,-6 t26,2','#7a1a20',6); line(c,'M520,1510 q12,-26 24,-4 t26,-4','#2f5a2a',6); line(c,'M620,1512 L706,1510','#8a6a4a',5); disc(c,664,1500,17,'#c8301a',5);
  for(let i=0;i<13;i++){ const u=i/12; glow(c,560+Math.sin(u*6)*70+u*130,1470-u*330,60+u*90,'#5fe0a0',.34*(1-u)); }
  for(const [x,y] of [[148,1462],[930,1458]]){ ink(c,`M${x-16},${y} L${x-14},${y-112} L${x+14},${y-112} L${x+16},${y}Z`,'#f3ead0',{lw:6,tex:0}); ink(c,`M${x-52},${y} Q${x},${y+28} ${x+52},${y} Q${x},${y-18} ${x-52},${y}Z`,'#c9973a',{lw:6,tex:0}); flameAt(c,x,y-132,17); }
  embers(c,2,{x:540,y:1400,w:900,h:800,n:22,seed:6}); low(c,1600,.8); finish(c,.6,1200); } }; };

// ===== the river that turned round =====
const boat=(c,x,y,s,who,i)=>{ c.save(); c.translate(x,y); c.scale(s,s); glow(c,0,30,330,'#4ad8d0',.3,'screen',.3); ink(c,'M-170,-54 Q-120,-28 0,-26 Q120,-28 170,-54 L176,-46 Q0,-8 -176,-46Z','#3a2a30',{lw:8,tex:0}); c.restore(); if(who) stamp(c,who.L[1],x,y-10*s); c.save(); c.translate(x,y); c.scale(s,s);
  ink(c,'M-184,-58 Q-160,40 -84,58 L84,58 Q160,40 184,-58 Q100,-14 0,-12 Q-100,-14 -184,-58Z','#7a5a4a',{lw:10,tn:80,box:[-184,-58,368,116],ang:0}); line(c,'M-158,-14 Q0,34 158,-14 M-130,24 Q0,54 130,24',INK,5,.5); ink(c,'M-13,-14 L-12,-58 L12,-58 L13,-14Z','#f3ead0',{lw:5,tex:0}); c.restore(); flameAt(c,x,y-74*s,14*s); glow(c,x,y+70*s,150*s,'#ffb04a',.5,'screen',.4); };
o.river=(q0={})=>{ const a=cv(), prep=[]; prep.push(()=>{ sky(a,ramp([[0,'#040a1a'],[.4,'#0c2440'],[.7,'#1e5068'],[.9,'#5aa0a0'],[1,'#b0dcc8']]),{seed:72,h:1000,ang:.12,n:2900,len:210,wd:36}); stars(a,90,600,5); disc(a,560,560,104,'#e6f2ea'); glow(a,560,560,520,'#a8e0e0',.6); skyline(a,land(4),960,230,'#12304a','#4a8a98'); },
  ()=>{ const g=a; g.save(); g.beginPath(); g.rect(0,880,W,H); g.clip(); const r=ramp([[0,'#8accc4'],[.14,'#2f7480'],[.45,'#123c54'],[1,'#050e20']]); for(let y=880;y<H;y+=6){ const k=r((y-880)/1040); g.fillStyle=`rgb(${k.map(Math.round)})`; g.fillRect(0,y,W,7); } brush(g,{y:880,h:1040,n:2600,len:150,wd:12,a:.5,seed:5,jit:14,ang:()=>0,col:(x,y)=>r((y-880)/1040+(fbm(x/200,y/30,3)-.5)*.3)}); g.restore(); glow(a,560,1020,300,'#dff8ee',.6,'screen',.9); });
 const L1=lk('#0c2038',.26,'#c8fff4','#ffb060'), K=sit(prep,q0.king||'deadking',545,1500,1.5,2,L1), A=[['dead1',300,1290,.72,1],['dead3',800,1270,.68,0],['dead2',470,1165,.44,0],['dead1',690,1130,.38,2],['dead2',335,1100,.3,1]].map(([id,x,y,s,i])=>sit(prep,id,x,y,s,i,L1));
 const w=man(prep,q0.who||'youngest',150,1800,1.3,lk('#0a1428',.5,'#ffc880','#8ae0d8'),{wind:22,lamp:1});
 return { prep, draw(c){ put(c,a); const r=seeded(6); for(let i=0;i<46;i++){ const u=r(), y=962+u*u*190, x=540+(r()-.5)*(300+u*760), s=.05+u*.16; ink(c,`M${x-170*s},${y-40*s} Q${x},${y+50*s} ${x+170*s},${y-40*s} Q${x},${y} ${x-170*s},${y-40*s}Z`,'#2a2030',{lw:2,tex:0,sh:0}); glow(c,x,y-60*s,26+60*s,'#ffb04a',.95); disc(c,x,y-60*s,2+9*s,'#fff0b8'); }
  for(const e of A.slice().sort((p,q)=>p.y-q.y)) boat(c,e.x,e.y,e.s,e); fog(c,2,1120,.16); boat(c,K.x,K.y,1.5,K);
  // the bank, the reeds and the one who came down with a lantern
  ground(c,[[-60,1640],[140,1660],[380,1760],[700,1860],[1140,1800]],ramp([[0,'#4a6a6a'],[.2,'#1c3444'],[1,'#060c1a']]),{seed:21,n:900}); const q=seeded(3); for(let i=0;i<34;i++){ const x=620+q()*480, y=1930, h=120+q()*190; line(c,`M${x},${y} Q${x+10},${y-h*.6} ${x+30*(q()-.3)},${y-h}`,INK,11); line(c,`M${x},${y} Q${x+10},${y-h*.6} ${x+30*(q()-.3)},${y-h}`,'#24485a',6); }
  once(c,w); glow(c,150+136,1800-88*1.3,240,'#ffb04a',.8); low(c,1740,.5); finish(c,.6,1100); } }; };

// ===== the three they sent away =====
o.siblings=()=>{ const a=cv(), prep=[]; prep.push(()=>{ sky(a,ramp([[0,'#05060f'],[.35,'#121a38'],[.7,'#23485a'],[1,'#5a9a94']]),{seed:77,h:1250,ang:.16,n:3000,len:220,wd:38}); stars(a,70,560,8); skyline(a,land(6),1120,300,'#0c1c2c','#2a5a62'); ground(a,[[-60,1180],[300,1150],[700,1160],[1140,1186]],ramp([[0,'#7a98a0'],[.2,'#3a5668'],[1,'#0a1020']]),{seed:23,n:2600,wd:24}); });
 const L1=lk('#0a1830',.16,'#9affee','#5ae0d0'), E=[['eldest',540,1480,2.0,2],['brother',235,1590,1.75,1],['youngest',850,1600,1.75,0]].map(([id,x,y,s,i])=>sit(prep,id,x,y,s,i,L1));
 const D=[]; for(const [id,x,y,s] of [['dead2',120,1210,1.0],['dead1',330,1190,1.05],['dead2',760,1190,1.08],['dead1',980,1215,1.0]]) D.push(sit(prep,id,x,y,s,D.length,lk('#0a1c30',.62,'#7ae8e0','#3aa0a8')));
 return { prep, draw(c){ put(c,a); 
  // boats that came down to them, drawn up for a roof
  for(const [x,y,s,r] of [[190,1190,1.5,-.16],[900,1190,1.5,.16]]){ c.save(); c.translate(x,y); c.rotate(r); c.scale(s,s); ink(c,'M-170,20 Q-120,-150 0,-164 Q120,-150 170,20 Q0,-20 -170,20Z','#3a3440',{lw:9,tn:80,box:[-170,-164,340,190],ang:0}); line(c,'M-140,-20 Q0,-110 140,-20 M-110,-66 Q0,-146 110,-66',INK,5,.5); c.restore(); }
  for(const e of D) stamp(c,e.L[1],e.x,e.y); fog(c,1,1230,.2);
  const q=seeded(5); for(let i=0;i<34;i++){ const x=q()*1080, y=1240+q()*110; ink(c,`M${x-7},${y} L${x-6},${y-14-q()*16} L${x+6},${y-14-q()*12} L${x+7},${y}Z`,'#e8e0c8',{lw:3,tex:0}); if(i%3===0) flameAt(c,x,y-32,5,'#6affe8'); }
  glow(c,540,1500,760,'#2ad8c8',.42); for(const e of E){ shadowOf(c,e.x,e.y,170,.5); stamp(c,e.L[1],e.x,e.y); } for(const e of E) for(const m of [-1,1]) glow(c,e.x+m*22*e.s,e.y-(e.id==='x'?0:166*({540:1.12,235:1.04,850:.9}[e.x])*e.s),34,'#5affee',.55);
  glow(c,540,1690,330,'#7affea',.8,'screen',.6); for(let i=0;i<5;i++) flameAt(c,440+i*50,1700+Math.abs(i-2)*-8,15,'#5affe8'); embers(c,3,{x:540,y:1650,w:900,h:1000,n:34,seed:4,col:'#8affee'}); low(c,1700,.55); finish(c,.62,1250); } }; };

// ===== four nobodies and the egg =====
const egg=(c,x,y,s)=>{ glow(c,x,y,560*s,'#ff9a3c',.85); glow(c,x,y,300*s,'#ffe08a',.8); c.save(); c.translate(x,y); c.scale(s,s); const d='M0,-190 C96,-180 142,-40 136,40 C130,140 62,176 0,176 C-62,176 -130,140 -136,40 C-142,-40 -96,-180 0,-190Z'; ink(c,d,'#ffc86a',{lw:11,tn:90,box:[-140,-190,280,370]}); c.save(); c.clip(P(d)); glow(c,0,20,190,'#fff4c0',.9);
  /* what sleeps in it */ line(c,'M58,84 C10,130 -70,96 -66,18 C-62,-54 26,-78 58,-26 C80,14 36,52 8,30','#b8481e',30,.62); disc(c,2,22,24,'rgba(184,72,30,.75)'); ink(c,'M-10,-60 L4,-104 L20,-62Z','#b8481e',{lw:0,tex:0,sh:0}); c.restore(); line(c,'M-120,-30 L-84,-54 L-60,-18 L-24,-48 M126,20 L92,2 L84,44 L52,58 M-104,96 L-70,78 L-52,112',INK,6,.8); c.restore(); };
o.egg=()=>{ const a=cv(), prep=[]; prep.push(()=>{ const w=ramp([[0,'#c86a34'],[.2,'#7a3434'],[.45,'#38203c'],[.75,'#171028'],[1,'#080612']]); a.fillStyle='#0c0818'; a.fillRect(0,0,W,H); brush(a,{n:5200,len:100,wd:36,a:.72,seed:9,jit:9,ang:(x,y)=>Math.atan2(y-1040,x-540)+1.57,col:(x,y)=>w(clamp(Math.hypot(x-540,(y-1040)*.86)/1050+(fbm(x/90,y/60,3)-.5)*.34))}); for(const [x,h,b] of [[40,560,110],[210,380,80],[370,250,60],[700,240,64],[880,400,84],[1040,580,112]]) ink(a,`M${x-b},-20 L${x-b*.2},${h} L${x+b},-20Z`,'#1c1230',{lw:9,tn:40,box:[x-b,-20,b*2,h]}); },
  ()=>{ /* the ribs of something old, all round them */ for(const m of [-1,1]) for(let i=0;i<4;i++){ const x=540+m*(250+i*78), y=1340+i*40; const d=`M${x},${y} C${x+m*(90+i*18)},${y-420-i*30} ${x+m*(20+i*6)},${y-720-i*46} ${540+m*(70+i*56)},${y-800-i*66}`; line(a,d,INK,54-i*3); line(a,d,tone('#d8c0a0','#3a2238',.18+i*.2),38-i*3); } ground(a,[[-60,1400],[300,1360],[760,1364],[1140,1404]],ramp([[0,'#e8a040'],[.18,'#8a4a34'],[1,'#120a1c']]),{seed:91,n:1900}); const q=seeded(8); for(let i=0;i<120;i++){ const x=540+(q()-.5)*820, y=1370+q()*110; ink(a,`M${x-15},${y} a15,8 0 1 0 30,0 a15,8 0 1 0 -30,0Z`,q()<.7?'#f0c04a':'#c98a34',{lw:4,tex:0}); } });
 const LK={amb:'#1a0c24',ambA:.4,rims:[{dx:0,dy:-8,col:'#ffe0a0',a:1},{dx:-6,dy:-4,col:'#ffa04a',a:.8},{dx:6,dy:-4,col:'#ffa04a',a:.8}]}, E=[['lupa',200,1690,1.42],['sancho',415,1650,1.4],['rip',650,1650,1.4],['sindri',885,1700,1.46]].map(([id,x,y,s])=>man(prep,id,x,y,s,LK,{wind:-8}));
 return { prep, draw(c){ put(c,a); egg(c,540,1175,1.18); // hoods in the dark
  for(const [x,y,s] of [[110,1130,.8],[960,1120,.84]]){ c.save(); c.translate(x,y+180); c.scale(s,s); ink(c,'M-90,60 C-100,-110 -70,-250 0,-268 C70,-250 100,-110 90,60Z','#2a1026',{lw:8,tn:50}); ink(c,'M-34,-120 C-46,-200 -24,-226 0,-228 C24,-226 46,-200 34,-120 Q0,-96 -34,-120Z','#0a0410',{lw:5,tex:0,sh:0}); both(c,()=>{ ink(c,'M7,-170 Q18,-182 28,-174 Q18,-162 7,-170Z','#ffb02a',{lw:0,tex:0,sh:0}); glow(c,17,-171,30,'#ff9a2a',.9); }); c.restore(); }
  for(const e of E){ shadowOf(c,e.x,e.y,130*e.s*.7,.5); once(c,e); }
  // a pan, a mop and a borrowed shovel
  rod(c,'M112,1570 L70,1460','#6b4326',12); disc(c,56,1416,46,'#3a3a48',9); disc(c,56,1416,32,'#56566a',4); disc(c,112,1572,18,'#d9a878',7);
  rod(c,'M986,1720 L1010,1310','#8a6034',13); ink(c,'M972,1322 L1050,1326 L1046,1234 Q1012,1200 980,1230Z','#8d97a6',{lw:8,tn:20}); disc(c,1000,1530,19,'#d9a070',7);
  embers(c,3,{x:540,y:1300,w:900,h:1100,n:46,seed:5,sz:5}); low(c,1650,.6); finish(c,.6,1200); } }; };

// ===== the resting ground: the hills are asleep =====
o.rest=()=>{ const a=cv(), prep=[]; prep.push(()=>{ sky(a,ramp([[0,'#1a1c48'],[.3,'#5a3a6e'],[.58,'#c05a5a'],[.82,'#f8a85a'],[1,'#ffe8b0']]),{seed:61,h:1100,ang:.06,n:3000,len:240,wd:38}); disc(a,770,860,92,'#fff2c4'); glow(a,770,860,600,'#ffd890',.7); });
 const spine=(c,p,s,col)=>{ for(const [x,y,r,k] of p){ c.save(); c.translate(x,y); c.rotate(r); c.scale(k*s,k*s); ink(c,'M-34,14 L4,-84 L36,14Z',col,{lw:8,tn:20}); c.restore(); } };
 return { prep, draw(c){ put(c,a); ground(c,[[-60,1110],[400,1090],[760,1096],[1140,1086]],ramp([[0,'#e8a070'],[.2,'#a85a62'],[1,'#3a1c3c']]),{seed:45,n:1800,wd:24,lw:0});
  spine(c,[[90,920,-.3,.8],[190,868,-.2,.9],[300,842,0,1],[410,850,.15,.9],[510,884,.3,.8]],1,'#8a4a5e'); ink(c,'M-60,1120 C20,900 200,840 330,846 C480,856 600,920 700,1060 L760,1180 L-60,1200Z','#a85a62',{lw:9,tn:300,box:[-60,840,820,360],ang:.3});
  spine(c,[[620,1010,-.3,.9],[740,960,-.12,1],[870,950,.1,1],[990,985,.25,.9]],1,'#6a3048'); ink(c,'M480,1200 C560,1010 760,950 880,960 C1000,970 1100,1040 1160,1140 L1160,1300 L480,1300Z','#8a3e4c',{lw:10,tn:300,box:[480,950,680,350],ang:.3}); fog(c,2,1160,.18);
  // the near one: a head as long as a village
  spine(c,[[60,1200,-.35,1.5],[230,1140,-.1,1.6],[400,1150,.15,1.4]],1,'#4a1c34'); ink(c,'M-80,1640 L-80,1290 C40,1190 260,1150 420,1200 C560,1230 640,1300 760,1330 C900,1350 1010,1390 1040,1450 C1050,1500 980,1530 880,1536 C700,1550 560,1560 420,1620 L380,1700 L-80,1700Z','#6a2438',{lw:12,tn:500,box:[-80,1150,1130,520],ang:.25});
  ink(c,'M250,1200 C300,1110 250,1010 160,960 C290,980 400,1080 400,1200Z','#e8c8a0',{lw:10,tn:60,box:[160,960,240,240]});
  for(const [x,y] of [[60,1360],[150,1330],[110,1440],[210,1410],[300,1360],[60,1520],[180,1510],[290,1470],[620,1390],[700,1400],[780,1420]]) line(c,`M${x},${y} q34,34 68,0`,INK,6,.45); line(c,'M1030,1462 C900,1480 720,1470 560,1500','#1c1016',8); line(c,'M470,1364 Q540,1420 632,1372',INK,14); line(c,'M452,1330 Q540,1290 640,1346',INK,8,.7); // shut
  disc(c,962,1416,11,INK); for(let i=0;i<5;i++) glow(c,1000+i*22,1390-i*34,60+i*26,'#ffe0c0',.2);
  ground(c,[[-60,1640],[300,1600],[640,1574],[1140,1590]],ramp([[0,'#e0906a'],[.16,'#7a4058'],[.6,'#2a1838'],[1,'#120a20']]),{seed:44,n:1500,wd:24}); roadFill(c,P('M-40,1800 C200,1760 420,1700 640,1680 C840,1664 1000,1640 1130,1626 L1130,1664 C980,1690 840,1710 700,1740 C480,1780 240,1850 -40,1930Z'),land(5).art,1600,400,'#8a5a5a');
  // four of them, very small, and what they carry
  const K='#1c0e1c', pp=(x,y,s,w=1)=>{ glow(c,x,y-30*s,40,'#ffc880',.3); ink(c,`M${x-13*w*s},${y} Q${x-15*w*s},${y-40*s} ${x},${y-44*s} Q${x+15*w*s},${y-40*s} ${x+13*w*s},${y}Z`,K,{lw:2,tex:0,sh:0}); disc(c,x,y-54*s,12*s,K); }; pp(430,1748,1.35); pp(520,1732,1.4); pp(650,1710,1.15,1.2); pp(740,1696,1.0);
  line(c,'M506,1660 L664,1642',K,9); egg(c,586,1668,.2); for(const [x,y] of [[40,1700],[84,1690],[126,1684]]){ pp(x,y+26,.9); flameAt(c,x+16,y-30,9); }
  embers(c,2,{x:600,y:1600,w:1100,h:1000,n:26,seed:5,col:'#ffe0a0'}); low(c,1760,.5); finish(c,.45,1050); } }; };
o.$={egg,lk,flameAt,lantern,burst}; return o; })();
(()=>{ const {L,man,sit,stand,tree,fog,FG,land,beacon}=Saga;
const {W,H,INK,seeded,lerp,clamp,tone,ramp,fbm,cv,put,P,brush,ink,line,rod,disc,both,glow,stamp,sprite,finish,low,embers,sky,ground,skyline,roadFill,horde,kit,back,camper,fires,shadowOf,stars,dragonHead,dragonParts,smooth}=L;
Object.assign(FIGS,{
  eking:{ sz:[1,1.04], sp:'elf', skin:'#e8d0b8', hair:'#e8e4dc', style:'long', cloak:'#2f6b4a', metal:'#cfe0c0', eyes:'#4a7a5a', job:'wrap', hat:'crown' }, dking:{ sz:[1.1,.86], sp:'dwarf', skin:'#d9a070', hair:'#8a4a20', style:'braids', cloak:'#3a4a7a', metal:'#d8b45a', eyes:'#5a3a1e', job:'wrap', hat:'crown' }, hking:{ sz:[1.04,1.04], skin:'#d8b090', hair:'#6a4a2c', style:'long', cloak:'#8a2430', metal:'#ffd24a', eyes:'#5a3a1e', job:'wrap', hat:'crown' },
  kid1:{ sz:[.78,.8], skin:'#cdb8b0', hair:'#2a2030', style:'long', cloak:'#2c2440' }, kid2:{ sz:[.72,.72], skin:'#c8b0a4', hair:'#4a3a3a', style:'short', cloak:'#1e4450' }, kid3:{ sz:[.56,.54], skin:'#dcc4b8', hair:'#b8503a', style:'braids', cloak:'#5a3a5e' },
});
const lk=(amb,a,c1,c2)=>({amb,ambA:a,rims:[{dx:6,dy:-6,col:c1,a:.95},{dx:-6,dy:-5,col:c2,a:.7}]}), once=(c,e)=>stamp(c,e.L[0],e.x,e.y);
const flameAt=(c,x,y,r,col='#ffb04a')=>{ glow(c,x,y,r*7,col,.75); ink(c,`M${x-r*.6},${y+r*.6} Q${x-r},${y-r*.2} ${x+r*.1},${y-r*1.7} Q${x+r},${y-r*.1} ${x+r*.6},${y+r*.6}Z`,'#ffe08a',{lw:Math.max(2,r*.28),tex:0,sh:0}); };
const flag=(c,x,y,h,col)=>{ rod(c,`M${x},${y} L${x+4},${y-h}`,'#6b4326',9); ink(c,`M${x+4},${y-h} L${x+112},${y-h+16} L${x+86},${y-h+50} L${x+108},${y-h+92} L${x+6},${y-h+84}Z`,col,{lw:7,tn:30}); };

// ===== the war: four peoples, one dragon =====
O.war=()=>{ const a=cv(), prep=[], D={}; prep.push(()=>{ sky(a,ramp([[0,'#12081c'],[.3,'#4a1630'],[.6,'#a83a2c'],[.85,'#f08a3a'],[1,'#ffd07a']]),{seed:41,h:1250,ang:.5,n:3200,len:230,wd:40}); glow(a,420,700,900,'#ff7a2a',.5); skyline(a,land(8),1180,230,'#3a1424','#8a3a30'); },...dragonParts(D));
 const kin=[['human','#2f5a96','#6b4423','short',190],['elf','#2f6b4a','#e8e4dc','long',420],['dwarf','#7a2e2e','#b5551d','braids',655]], S=[], LK=lk('#1a0a1c',.44,'#ffc070','#ff8a3a'); kin.forEach(([sp,cl,hr,st],i)=>prep.push(()=>S.push(sprite(1.5,c=>back(c,kit({uid:sp,sp,cls:[],kin:[],look:{name:sp,skin:'#d8a880',hair:hr,style:st,cloak:cl}}),{wind:26,up:1}),LK))));
 const g=man(prep,'chief',895,1690,1.56,LK,{wind:26});
 return { prep, draw(c){ put(c,a); c.save(); c.translate(70,170); for(const [x,y,sx] of [[640,560,1],[600,600,-1]]){ c.save(); c.translate(x,y); c.scale(sx*.95,.95); c.drawImage(D.wing.canvas,-20,-560,720,860); c.restore(); } put(c,D.b1); c.restore();
  for(let i=0;i<14;i++){ const u=i/13; glow(c,330-u*330,650+u*420,70+u*150,u<.5?'#ffd060':'#ff6a2a',.75*(1-u*.5)); }
  ground(c,[[-60,1240],[300,1200],[760,1210],[1140,1250]],ramp([[0,'#c0583a'],[.14,'#5a2434'],[.6,'#22101e'],[1,'#0c0610']]),{seed:47,n:2300,wd:24});
  const r=seeded(5); for(let j=0;j<6;j++) for(let i=0;i<30-j*3;i++) horde(c,(i+.5)/(30-j*3)*1140-30+(r()-.5)*22,1236+j*30,.5+j*.2,i*9+j*77,1,i%4===3||j%2?'goblins':'undead');
  for(const [x,h,col] of [[90,300,'#2f5a96'],[330,330,'#2f6b4a'],[560,310,'#7a2e2e'],[770,340,'#b0522a'],[960,300,'#b0522a']]) flag(c,x,1480,h,col);
  S.forEach((s,i)=>{ shadowOf(c,kin[i][4],1690,150,.5); stamp(c,s,kin[i][4],1690); }); shadowOf(c,895,1690,150,.5); once(c,g); rod(c,'M1010,1700 L1030,1330','#6b4326',13); ink(c,'M1030,1330 C1090,1330 1100,1420 1060,1440 L1026,1410 L1000,1440 C960,1420 970,1330 1030,1330Z','#8d97a6',{lw:8,tn:20});
  embers(c,3,{x:540,y:1500,w:1200,h:1500,n:70,seed:4,sz:6}); low(c,1700,.6); finish(c,.6,1100); } }; };

// ===== the war in the schoolbooks: humans, elves and dwarves against the goblins. No dragon: nobody in Dawnmere believes in them =====
O.victory=()=>{ const a=cv(), prep=[]; prep.push(()=>{ sky(a,ramp([[0,'#141030'],[.35,'#4a2048'],[.65,'#b04a3a'],[.88,'#f09a4a'],[1,'#ffe08a']]),{seed:63,h:1250,ang:.35,n:3200,len:230,wd:40}); glow(a,540,960,760,'#ffb04a',.6); disc(a,540,985,120,'#ffe6a0'); skyline(a,land(8),1180,230,'#3a1c30','#8a4a3a'); });
 const kin=[['human','#2f5a96','#6b4423','short',215],['elf','#5a3a8a','#e8e4dc','long',540],['dwarf','#8a2430','#b5551d','braids',865]], S=[], LK=lk('#1a0a1c',.4,'#ffd890','#ff8a3a'); kin.forEach(([sp,cl,hr,st],i)=>prep.push(()=>S.push(sprite(1.62,c=>back(c,kit({uid:sp,sp,cls:[],kin:[],look:{name:sp,skin:'#d8a880',hair:hr,style:st,cloak:cl}}),{wind:26,up:1}),LK))));
 return { prep, draw(c){ put(c,a);
  ground(c,[[-60,1190],[300,1160],[760,1165],[1140,1200]],ramp([[0,'#c0683a'],[.14,'#5a2c34'],[.6,'#22121e'],[1,'#0c0610']]),{seed:47,n:2300,wd:24});
  const r=seeded(9); for(const [x,y,h] of [[120,1230,210],[360,1215,250],[610,1210,230],[830,1215,260],[1000,1235,200]]) flag(c,x,y,h,'#2f7a4a');
  for(let j=0;j<6;j++) for(let i=0;i<26-j*3;i++) horde(c,(i+.5)/(26-j*3)*1140-30+(r()-.5)*24,1200+j*42,.62+j*.26,i*9+j*77,1,'goblins');
  for(const [x,h,col] of [[60,330,'#2f5a96'],[385,350,'#5a3a8a'],[715,330,'#8a2430']]) flag(c,x,1560,h,col);
  S.forEach((s,i)=>{ shadowOf(c,kin[i][4],1710,160,.5); stamp(c,s,kin[i][4],1710); });
  embers(c,3,{x:540,y:1500,w:1200,h:1200,n:60,seed:4,sz:6}); low(c,1710,.6); finish(c,.6,1100); } }; };

// ===== three thrones and a chair nobody sits in =====
O.chair=()=>{ const a=cv(), prep=[]; prep.push(()=>{ const w=ramp([[0,'#b8683a'],[.2,'#74343a'],[.5,'#34203e'],[1,'#0e0a1a']]); a.fillStyle='#120a1c'; a.fillRect(0,0,W,H); brush(a,{n:4600,len:110,wd:36,a:.75,seed:19,jit:9,ang:()=>1.5,col:(x,y)=>w(clamp(Math.hypot(x-500,(y-1150)*.8)/1000+(fbm(x/90,y/60,3)-.5)*.3))}); });
 const L1=lk('#2a1028',.16,'#ffd890','#ffb060'), E=[['hking',165,1420,1.36,1],['eking',412,1420,1.36,0],['dking',658,1420,1.36,2]].map(([id,x,y,s,i])=>sit(prep,id,x,y,s,i,L1));
 return { prep, draw(c){ put(c,a); [['#8a2430',165],['#2f6b4a',412],['#3a4a7a',658],['#5a4a44',912]].forEach(([col,x],i)=>{ rod(c,`M${x-90},640 L${x+90},640`,'#c9973a',10); ink(c,`M${x-78},646 L${x+78},646 L${x+78},${i===3?860:900} L${x+(i===3?40:0)},${i===3?830:950} L${i===3?`${x+10},900 L${x-30},846 L`:''}${x-78},${i===3?880:900}Z`,col,{lw:9,tn:80,box:[x-78,646,156,300]}); if(i<3) disc(c,x,770,34,'#e8c86a',7); });
  for(const x of [165,412,658,912]) ink(c,`M${x-112},1440 L${x-106},1090 Q${x},1020 ${x+106},1090 L${x+112},1440Z`,x>900?'#4a3a3c':'#6a4430',{lw:9,tn:80,box:[x-112,1040,224,400]}); 
  line(c,'M850,1120 L890,1180 L870,1240 L905,1300',INK,7,.8); both; for(const [x,y] of [[826,1100],[1002,1096]]){ line(c,`M${x},${y} l22,18 M${x},${y} l26,-4 M${x},${y} l6,26 M${x+9},${y-2} q3,10 -5,14`,'#d8d0c8',3,.55); }
  for(const e of E) stamp(c,e.L[1],e.x,e.y); glow(c,912,1330,260,'#ffb060',.35);
  ink(c,'M-60,1396 L1140,1390 L1140,1560 L-60,1566Z','#9a6640',{lw:10,tn:300,box:[-60,1390,1200,176],ang:0}); ink(c,'M-60,1566 L1140,1560 L1140,1980 L-60,1980Z','#6a2430',{lw:10,tn:300,box:[-60,1560,1200,400]}); for(let i=0;i<9;i++) ink(c,`M${i*136-40},1564 L${i*136+96},1562 Q${i*136+28},1660 ${i*136-40},1564Z`,'#c9973a',{lw:7,tn:16});
  for(const x of [165,412,658,912]){ ink(c,`M${x-66},1490 a66,22 0 1 0 132,0 a66,22 0 1 0 -132,0Z`,'#e8dcc4',{lw:7,tex:0}); if(x<900){ ink(c,`M${x-44},1486 q44,-54 88,0Z`,'#c98a4a',{lw:6,tn:16}); } } 
  ink(c,'M898,1488 L900,1400 L924,1400 L926,1488Z','#f3ead0',{lw:6,tex:0}); flameAt(c,912,1380,17); for(const x of [290,536,785]){ ink(c,`M${x-22},1440 L${x+22},1440 L${x+15},1500 L${x-15},1500Z`,'#d8b45a',{lw:6,tex:0}); }
  embers(c,2,{x:540,y:1400,w:1000,h:900,n:22,seed:6}); low(c,1640,.7); finish(c,.6,1200); } }; };

// ===== the end of the river =====
O.end=()=>{ const a=cv(), prep=[]; prep.push(()=>{ sky(a,ramp([[0,'#04061a'],[.5,'#0e1a48'],[1,'#2a4a7a']]),{seed:88,h:1920,ang:.2,n:4200,len:230,wd:40}); stars(a,260,1900,5); disc(a,770,470,80,'#e6ecf2'); glow(a,770,470,420,'#a8c0f0',.6); glow(a,540,1130,800,'#3a7ab0',.45,'screen',.35); });
 const E=[['kid1',300,1610,1.75],['kid2',480,1650,1.75],['kid3',630,1670,1.8]].map(([id,x,y,s])=>man(prep,id,x,y,s,lk('#0a1230',.34,'#bfe4ff','#6affe8'),{wind:-24}));
 return { prep, draw(c){ put(c,a);
  // the last of the land, and the water going over it
  ink(c,'M-60,1190 L300,1170 L330,1960 L-60,1960Z','#26344e',{lw:9,tn:120,box:[-60,1170,390,790]}); ink(c,'M-60,1190 L300,1170 L330,1260 L-60,1300Z','#4a6278',{lw:8,tn:40,box:[-60,1170,390,130]});
  const w=P('M300,1172 L1140,1130 L1140,1960 L200,1960Z'); c.save(); c.fillStyle='#174a66'; c.fill(w); c.clip(w); brush(c,{x:180,y:1120,w:960,h:840,n:2600,len:150,wd:16,a:.6,seed:6,jit:14,ang:()=>-.05,col:(x,y)=>ramp([[0,'#d8f4f0'],[.1,'#5ab0b8'],[.45,'#1c5470'],[1,'#07142a']])((y-1140)/800+(fbm(x/160,y/26,3)-.5)*.3)}); c.restore(); line(c,'M300,1172 L1140,1130','#eafcf8',12,.9); for(let i=0;i<20;i++) glow(c,310+i*43,1160-i*2+Math.sin(i)*8,60+(i%4)*16,'#c8f0f0',.35);
  const r=seeded(9); for(let i=0;i<15;i++){ const u=(i+1)/15, x=360+r()*680, y=1190+u*u*330, s=.16+u*.62; ink(c,`M${x-170*s},${y-50*s} Q${x},${y+66*s} ${x+170*s},${y-50*s} Q${x},${y-4*s} ${x-170*s},${y-50*s}Z`,'#6a4a40',{lw:3+5*s,tn:20,box:[x-170*s,y-50*s,340*s,90*s],ang:0}); flameAt(c,x,y-44*s,20*s); }
  ground(c,[[-60,1560],[300,1540],[640,1580],[900,1700],[1140,1830]],ramp([[0,'#7a8a9a'],[.2,'#36485e'],[1,'#080c1c']]),{seed:27,n:1300,wd:22}); for(const e of E){ shadowOf(c,e.x,e.y,100,.5); once(c,e); }
  fog(c,1,1190,.12); low(c,1720,.6); finish(c,.6,1150); } }; };

// ===== the four, and what is starting to show =====
O.walk=()=>{ const a=cv(), prep=[]; prep.push(()=>{ sky(a,ramp([[0,'#141a48'],[.35,'#4a3a78'],[.65,'#c0607a'],[.88,'#ffb070'],[1,'#ffe8b0']]),{seed:66,h:1150,ang:.08,n:3000,len:230,wd:38}); stars(a,60,420,4); skyline(a,land(5),1120,280,'#4a2a50','#a05a5a'); });
 const Cc=['#ffe066','#ff9f40','#5ad1ff','#e05a5a'], E=[['lupa',165,1660,1.42],['sancho',415,1620,1.5],['rip',680,1620,1.45],['sindri',925,1670,1.46]].map(([id,x,y,s],i)=>Object.assign(man(prep,id,x,y,s,lk('#1c1030',.36,Cc[i],'#ffc890'),{wind:-14}),{col:Cc[i]}));
 return { prep, draw(c){ put(c,a); ground(c,[[-60,1160],[300,1120],[760,1130],[1140,1170]],ramp([[0,'#f0a070'],[.14,'#8a4a5a'],[.6,'#2c1a3a'],[1,'#120a20']]),{seed:49,n:2500,wd:24}); roadFill(c,P('M520,1130 C500,1180 640,1210 610,1270 C560,1370 300,1420 200,1960 L980,1960 C900,1500 660,1420 690,1290 C700,1210 560,1180 566,1130Z'),land(5).art,1130,900,'#a06a6a');
  for(const e of E){ glow(c,e.x,e.y-190,330,e.col,.5); shadowOf(c,e.x,e.y,130,.5); once(c,e); }
  // the egg, tied up in a blanket on somebody's back
  glow(c,415,1450,300,'#ffb04a',.8); ink(c,'M415,1330 C478,1338 502,1424 494,1476 C486,1532 452,1554 415,1554 C378,1554 344,1532 336,1476 C328,1424 352,1338 415,1330Z','#ffd07a',{lw:9,tn:40,box:[336,1330,160,224]}); ink(c,'M334,1462 Q415,1500 496,1462 C492,1536 456,1562 415,1562 C374,1562 338,1536 334,1462Z','#7a5a8a',{lw:8,tn:30,box:[334,1462,162,100]}); line(c,'M340,1470 L372,1352 M490,1470 L458,1352',INK,15); line(c,'M340,1470 L372,1352 M490,1470 L458,1352','#a8743e',8);
  E.forEach((e,i)=>{ const r=seeded(i+3); for(let k=0;k<13;k++){ const x=e.x+(r()-.5)*230, y=e.y-60-r()*420; glow(c,x,y,22,e.col,.9); disc(c,x,y,2+r()*4,'#fff8e0'); } });
  low(c,1690,.6); finish(c,.55,1150); } }; };

})();
(()=>{ const {L,man,sit,fog,land,tree}=Saga, {egg,lk,flameAt,lantern}=O.$;
const {W,H,INK,seeded,lerp,clamp,tone,ramp,fbm,cv,put,P,brush,ink,line,rod,disc,both,glow,stamp,finish,low,embers,sky,ground,skyline,shadowOf,stars,smooth,horde}=L;
Object.assign(FIGS,{
  gboss:{ sz:[1.14,1.14], goblin:1, tusk:1, skin:'#c8663f', hair:'#1d1416', style:'braids', cloak:'#1f6a62', metal:'#ffd24a', eyes:'#e0a81a', job:'cleric' },
  gen1:{ goblin:1, tusk:1, skin:'#b85a3a', hair:'#2a1a16', style:'short', cloak:'#8a2f2a', metal:'#c9973a', eyes:'#e0a81a', job:'wrap' }, gen2:{ sz:[.94,.92], goblin:1, skin:'#cf8a45', hair:'#cfc8be', style:'braids', cloak:'#3a5a8a', metal:'#c9973a', eyes:'#e0a81a', job:'mug' }, gen3:{ sz:[1.06,1.06], goblin:1, tusk:1, skin:'#a8703a', hair:'#1d1416', style:'long', cloak:'#8a6a1c', metal:'#c9973a', eyes:'#e0a81a', job:'wrap' }, gen4:{ sz:[.9,.88], goblin:1, skin:'#c8663f', hair:'#5a2a1a', style:'braids', cloak:'#5a3a7a', metal:'#c9973a', eyes:'#e0a81a', job:'wizard' }, gen5:{ goblin:1, tusk:1, skin:'#9a5a34', hair:'#2a1a16', style:'short', cloak:'#a8501c', metal:'#c9973a', eyes:'#e0a81a', job:'mug' },
  elder:{ sz:[1.02,1.1], sp:'elf', skin:'#d8ccc0', hair:'#f0ece6', style:'long', cloak:'#4a1626', metal:'#d8b45a', eyes:'#c8781a', job:'cleric' },
  heirK:{ sz:[1.04,1.04], skin:'#d8b090', hair:'#6a4a2c', style:'long', cloak:'#8a2430', metal:'#ffd24a', hat:'crown' }, heirC:{ sz:[.66,.64], skin:'#d8b090', hair:'#6a4a2c', style:'short', cloak:'#2f5a96' },
  crA:{ skin:'#c9a07a', hair:'#3a2a20', style:'short', cloak:'#2f5a96' }, crB:{ sz:[1.1,.86], sp:'dwarf', skin:'#d9a070', hair:'#b5551d', style:'braids', cloak:'#2f5a96' }, crH:{ sz:[.86,.82], sp:'halfling', skin:'#d9a878', hair:'#8a3a20', style:'short', cloak:'#4a7a4a' },
});
const once=(c,e)=>stamp(c,e.L[0],e.x,e.y);
const sleeper=(c,x,y,s,col,open,neck)=>{ c.save(); c.translate(x,y); c.scale(s,s); ink(c,'M250,-380 C300,-470 250,-570 160,-620 C290,-600 400,-500 400,-380Z','#e8d0a8',{lw:10,tn:60,box:[160,-620,240,240]});
  ink(c,(neck?'M-140,60 L-140,-290 C40,-390':'M40,70 C-120,20 -170,-190 -50,-280 C40,-350')+' 260,-430 420,-380 C560,-350 640,-280 760,-250 C900,-230 1010,-190 1040,-130 C1050,-80 980,-50 880,-44 C700,-30 560,-20 420,40 '+(neck?'L380,90 L-140,90Z':'C300,80 140,90 40,70Z'),col,{lw:12,tn:500,box:[-140,-430,1190,520],ang:.25});
  for(const [a,b] of [[60,-220],[150,-250],[110,-140],[210,-170],[300,-220],[60,-60],[180,-70],[290,-110],[620,-190],[700,-180],[780,-160]]) line(c,`M${a},${b} q34,34 68,0`,INK,6,.45); line(c,'M1030,-118 C900,-100 720,-110 560,-80',INK,9); if(open) { ink(c,'M470,-216 Q540,-280 632,-208 Q540,-170 470,-216Z','#ffe27a',{lw:9,tex:0,sh:0}); ink(c,'M540,-250 L556,-250 L552,-186 L542,-186Z',INK,{lw:0,tex:0,sh:0}); } else line(c,'M470,-216 Q540,-160 632,-208',INK,15); line(c,'M452,-250 Q540,-290 640,-234',INK,9,.7); disc(c,962,-164,12,INK); c.restore(); };

const tw=(c,x,y,w,h,col,top)=>{ ink(c,`M${x-w/2},${y} L${x-w/2},${y-h} L${x+w/2},${y-h} L${x+w/2},${y}Z`,col,{lw:7,tn:22,box:[x-w/2,y-h,w,h]}); if(h>120) ink(c,`M${x-8},${y-h*.55} L${x-8},${y-h*.55-24} Q${x},${y-h*.55-36} ${x+8},${y-h*.55-24} L${x+8},${y-h*.55}Z`,'#ffe08a',{lw:4,tex:0,sh:0}); top?.(x,y-h,w); };

// ===== the goblins before the spell =====
O.goblins=()=>{ const a=cv(), prep=[]; prep.push(()=>{ sky(a,ramp([[0,'#12103a'],[.4,'#4a2a5e'],[.72,'#c0584a'],[1,'#ffc070']]),{seed:51,h:1150,ang:.06,n:3000,len:230,wd:38}); stars(a,90,520,6); skyline(a,land(5),1060,170,'#4a2444','#8a4450'); });
 const L1=lk('#2a1230',.14,'#ffd890','#ff9a5a'), E=[['gen1',135,1440,1.12,1],['gen2',330,1400,1.1,0],['gen4',745,1400,1.12,1],['gen5',940,1440,1.12,2],['gen3',540,1360,1.0,1],['gboss',540,1650,1.86,1]].map(([id,x,y,s,i])=>sit(prep,id,x,y,s,i,L1));
 return { prep, draw(c){ put(c,a); // the wheel that counts the days
  c.save(); c.translate(540,690); glow(c,0,0,560,'#ffc060',.75); for(const [rr,wd,col] of [[236,34,'#b8703a'],[150,20,'#d89a50']]){ c.strokeStyle=INK; c.lineWidth=wd+16; c.beginPath(); c.arc(0,0,rr,0,7); c.stroke(); c.strokeStyle=col; c.lineWidth=wd; c.stroke(); } for(let i=0;i<6;i++){ const a=i/6*6.283+.52; rod(c,`M${Math.cos(a)*160},${Math.sin(a)*160} L${Math.cos(a)*220},${Math.sin(a)*220}`,'#b8703a',12); } for(let i=0;i<20;i++){ const a=i/20*6.283-1.57; const x=Math.cos(a)*236, y=Math.sin(a)*236; if(i<19) flameAt(c,x,y,17); else disc(c,x,y,14,'#3a2030',6); } ink(c,'M-40,60 C-90,-10 -10,-50 10,-110 C70,-40 80,20 40,60 Q0,84 -40,60Z','#ff9a3a',{lw:9,tex:0,sh:.1}); ink(c,'M-18,56 C-40,16 0,-6 8,-40 C40,4 36,34 18,56Z','#ffe89a',{lw:0,tex:0,sh:0}); rod(c,'M0,-262 L0,-420','#7a4a2c',14); c.restore();
  // houses stepping down to the water, gardens on every roof
  for(const [x,y,w,n] of [[190,1100,250,3],[890,1100,250,3],[540,1130,200,2],[20,1120,170,2],[1060,1120,170,2]]) for(let i=0;i<n;i++){ const ww=w*(1-i*.27), yy=y-i*78; ink(c,`M${x-ww/2-8},${yy} L${x-ww/2},${yy-78} L${x+ww/2},${yy-78} L${x+ww/2+8},${yy}Z`,tone('#d8a070','#7a3a4a',i*.16),{lw:8,tn:50,box:[x-ww/2,yy-78,ww,78]}); for(let j=0;j<3;j++) ink(c,`M${x+(j-1)*ww*.28-11},${yy-14} l0,-36 l22,0 l0,36Z`,'#ffd070',{lw:5,tex:0,sh:0}); for(let j=0;j<6;j++) disc(c,x-ww/2+(j+.5)*ww/6,yy-86,14,j%2?'#5a9a4a':'#3f7a44',5); if(i<n-1) for(const m of [-1,1]) flameAt(c,x+m*(ww/2-6),yy-108,8); }
  c.save(); c.beginPath(); c.rect(0,1100,W,200); c.clip(); c.fillStyle='#2a4a6a'; c.fillRect(0,1100,W,200); brush(c,{y:1100,h:200,n:700,len:120,wd:13,a:.6,seed:4,ang:()=>0,col:(x,y)=>ramp([[0,'#f0a060'],[.4,'#7a5a7a'],[1,'#1e3a56']])((y-1100)/200+(fbm(x/80,y/20,2)-.5)*.5)}); c.restore(); for(const [x,y] of [[260,1180],[820,1176],[480,1166]]){ ink(c,`M${x-44},${y-8} Q${x},${y+30} ${x+44},${y-8}Z`,'#7a4a2c',{lw:6,tex:0}); flameAt(c,x,y-20,8); }
  ground(c,[[-60,1290],[400,1270],[1140,1290]],ramp([[0,'#d08a5a'],[.15,'#7a3f48'],[1,'#1a0c20']]),{seed:52,n:2000,wd:24}); for(const e of E){ shadowOf(c,e.x,e.y,120*e.s*.8,.4); stamp(c,e.L[1],e.x,e.y); } embers(c,2,{x:540,y:1500,w:1100,h:1000,n:34,seed:6}); low(c,1700,.6); finish(c,.5,1100); } }; };

// ===== the first crossing =====
O.cross=()=>{ const a=cv(), prep=[]; prep.push(()=>{ sky(a,ramp([[0,'#080a20'],[.45,'#1c1c50'],[.8,'#4a3068'],[1,'#a05a6a']]),{seed:37,h:1100,ang:.12,n:3000,len:220,wd:36}); stars(a,130,760,7); skyline(a,land(0),1010,190,'#16183c','#4a3a6a'); });
 const E=[man(prep,'crA',330,1660,1.7,lk('#101434',.4,'#ffb050','#ff8a3a'),{wind:-22}),man(prep,'crB',760,1670,1.72,lk('#101434',.4,'#ff8a8a','#e04a4a'),{wind:22}),man(prep,'crH',985,1760,1.1,lk('#101434',.4,'#fff0c0','#ffd890'),{wind:10,lamp:1})];
 return { prep, draw(c){ put(c,a); ground(c,[[-60,1050],[300,1030],[760,1034],[1140,1056]],ramp([[0,'#4a4a6a'],[.2,'#26264a'],[1,'#0a0a1c']]),{seed:38,n:2400,wd:24}); const r=seeded(12);
  // the field outside the wall: every mound has somebody in it
  for(let j=0;j<5;j++) for(let i=0;i<9-j;i++){ const s=.36+j*.2, x=(i+.5)/(9-j)*1160-40+(r()-.5)*40, y=1070+j*58, up=r()<.42; if(up){ ink(c,`M${x-40*s},${y} C${x-46*s},${y-90*s} ${x+46*s},${y-90*s} ${x+40*s},${y}Z`,'#2a1c30',{lw:5*s+2,tex:0}); both.call; for(const m of [-1,1]){ ink(c,`M${x+m*30*s},${y-66*s} L${x+m*86*s},${y-88*s} L${x+m*34*s},${y-44*s}Z`,'#2a1c30',{lw:3,tex:0}); } disc(c,x,y-70*s,34*s,'#2a1c30',4); for(const m of [-1,1]){ glow(c,x+m*13*s,y-72*s,26*s,'#ffb02a',.9); disc(c,x+m*13*s,y-72*s,5*s,'#fff0b0'); } } ink(c,`M${x-80*s},${y+10*s} Q${x-30*s},${y-(up?26:54)*s} ${x+80*s},${y+10*s}Z`,'#4a5a4a',{lw:5*s+2,tn:10}); }
  // two gifts in one pair of hands
  const X=545,Y=1230; for(const [d,col] of [['M430,1430 C470,1330 640,1330 600,1230 C570,1150 480,1180 510,1080 C530,1000 600,980 560,860','#ff9a2a'],['M650,1430 C620,1340 440,1340 490,1230 C520,1150 610,1170 580,1080 C560,1000 500,980 545,860','#f04a4a']]){ line(c,d,INK,40,.5); line(c,d,col,28); line(c,d,'#fff0d0',9); } glow(c,X,Y,560,'#ffd8a0',.65); glow(c,X,870,420,'#fff4e0',.9);
  for(const [d,w] of [['M552,870 L500,740 L560,640 L470,520 L520,400 L440,250 L480,60',13],['M500,740 L380,690 L330,560 L200,500',8],['M560,640 L690,590 L730,460 L880,390',9],['M470,520 L380,430 L390,330',6],['M730,460 L720,330 L800,220',6]]){ line(c,d,INK,w+12); line(c,d,'#fff6e0',w); } for(const [x,y] of [[500,740],[560,640],[470,520],[330,560],[730,460]]) glow(c,x,y,170,'#ffe0b0',.6);
  for(const e of E){ shadowOf(c,e.x,e.y,130,.5); once(c,e); } for(const [x0,y0,x1,y1,col] of [[415,1440,450,1420,'#2f5a96'],[672,1470,640,1424,'#2f5a96']]){ line(c,`M${x0},${y0} L${x1},${y1}`,INK,56); line(c,`M${x0},${y0} L${x1},${y1}`,col,38); disc(c,x1,y1-6,23,'#d8a880',8); }
  glow(c,985+116,1760-97,190,'#ffb04a',.7); embers(c,3,{x:545,y:1400,w:800,h:1200,n:60,seed:7,sz:6}); low(c,1720,.55); finish(c,.6,1150); } }; };

// ===== the elf who was there =====
O.elder=()=>{ const prep=[], e=sit(prep,'elder',540,1560,2.3,1,lk('#2a0c18',.1,'#ffd890','#ffa04a')); return { prep, draw(c){ const w=ramp([[0,'#d8803a'],[.22,'#7a2a30'],[.5,'#34122c'],[1,'#0c0412']]); c.fillStyle='#12060e'; c.fillRect(0,0,W,H); brush(c,{n:4800,len:110,wd:36,a:.75,seed:29,jit:9,ang:(x,y)=>Math.atan2(y-1350,x-540)+1.57,col:(x,y)=>w(clamp(Math.hypot(x-540,(y-1350)*.9)/1000+(fbm(x/90,y/60,3)-.5)*.34))});
  // the years: a ring for every century, cut in the wall behind
  c.save(); c.translate(540,900); for(let i=0;i<10;i++){ c.strokeStyle=INK; c.lineWidth=15; c.globalAlpha=.65; c.beginPath(); c.arc(0,0,130+i*50,3.3,6.12); c.stroke(); c.strokeStyle=tone('#e0a050','#5a2030',i/11); c.lineWidth=7; c.stroke(); } c.restore();
  for(const [x,y,s] of [[110,1500,1.05],[290,1400,.86],[790,1400,.86],[975,1500,1.05]]){ c.save(); c.translate(x,y); c.scale(s,s); ink(c,'M-100,60 C-110,-110 -76,-250 0,-272 C76,-250 110,-110 100,60Z','#3a1024',{lw:9,tn:60}); ink(c,'M-36,-120 C-48,-202 -26,-228 0,-230 C26,-228 48,-202 36,-120 Q0,-96 -36,-120Z','#0e0408',{lw:5,tex:0,sh:0}); for(const m of [-1,1]){ glow(c,m*16,-170,34,'#ff9a2a',.9); disc(c,m*16,-170,5,'#ffe0a0'); } c.restore(); }
  shadowOf(c,540,1560,230,.6); stamp(c,e.L[1],e.x,e.y); egg(c,540,1500,.4); for(const m of [-1,1]) disc(c,540+m*60,1528,27,'#d8ccc0',8); for(let i=0;i<9;i++) flameAt(c,130+i*102,1700+Math.sin(i*2)*14,13); embers(c,3,{x:540,y:1500,w:900,h:1100,n:40,seed:8}); low(c,1700,.6); finish(c,.62,1300); } }; };

Object.assign(O.$,{sleeper,once,tw});
})();
(()=>{ const {L,man,sit,fog,land}=Saga, {egg,lk,flameAt,lantern,sleeper,once,tw}=O.$;
const {W,H,INK,seeded,lerp,clamp,tone,ramp,fbm,cv,put,P,brush,ink,line,rod,disc,both,glow,stamp,finish,low,embers,sky,ground,skyline,shadowOf,stars,smooth,horde}=L;
Object.assign(FIGS,{
  brokk:{ sz:[1.14,.88], sp:'dwarf', skin:'#d9a070', hair:'#b5551d', style:'braids', cloak:'#8a3a40', metal:'#c0c8d4', eyes:'#6a3a1e' }, puck:{ sp:'elf', skin:'#e8d0b8', hair:'#d8d0e8', style:'long', cloak:'#5a3a8a' }, gerda:{ skin:'#d8b090', hair:'#e0c070', style:'braids', cloak:'#2f6a96' }, jack:{ sz:[.86,.82], sp:'halfling', skin:'#c98a5e', hair:'#3a2418', style:'short', cloak:'#c0602a' },
  dkingB:{ sz:[1.12,.92], sp:'dwarf', skin:'#d9a070', hair:'#8a8490', style:'long', cloak:'#8a3a40', hat:'crown', metal:'#ffd24a', eyes:'#5a3a1e', job:'mug' },
  fallen:{ sz:[1.2,1.0], sp:'dwarf', skin:'#a9bccf', hair:'#b8744c', style:'braids', cloak:'#7a3a48', metal:'#c8d0dc', eyes:'#2ec8e6', job:'cleric' } });
const RED='#ff7a72', VIO='#c79aff', ORA='#ffa64a', BLU='#7fd8ff', GOL='#ffe27a', COL=Object.fromEntries(Object.entries(DRAGONS).map(([k,v])=>[k,v[0]]));
// A chord: two strands wind round each other and become one light. They are filled shapes, so they can taper; the back halves go under the front ones.
const rope=(c,X,y0,y1,A0,A1,turns,w0,w1)=>{ const N=240, ez=t=>1-(1-t)*(1-t), pt=(t,m)=>{ const a=lerp(A0,A1,ez(t)), p=Math.PI/2+t*turns*Math.PI*2; return [X+m*Math.sin(p)*a, lerp(y0,y1,t)]; }, wd=t=>lerp(w0,w1,t);
  const rib=(m,t0,t1,g)=>{ const l=[],r=[]; for(let i=0;i<=40;i++){ const t=lerp(t0,t1,i/40), [x,y]=pt(t,m), [xa,ya]=pt(t+.002,m), [xb,yb]=pt(t-.002,m), q=Math.hypot(xa-xb,ya-yb), nx=-(ya-yb)/q, ny=(xa-xb)/q, h=wd(t)*g/2; l.push([x+nx*h,y+ny*h]); r.unshift([x-nx*h,y-ny*h]); } return 'M'+[...l,...r].map(p=>p.map(v=>v.toFixed(1)).join()).join(' L')+'Z'; };
  const cuts=[0]; for(let k=1;k<=turns*2;k++) cuts.push(k/(turns*2)); if(cuts.at(-1)<1) cuts.push(1);
  const fill=m=>{ const g=c.createLinearGradient(0,y0,0,y1), C=m<0?['#ff4f46','#ff7462']:['#8f55f4','#b482ff']; g.addColorStop(0,C[0]); g.addColorStop(.68,C[1]); g.addColorStop(1,'#fff2dc'); return g; };
  for(const m of [-1,1]) for(let i=0;i<14;i++){ const [x,y]=pt(i/14,m); glow(c,x,y,110,m<0?'#ff5a50':'#9a62f8',.4); }
  for(const front of [0,1]) for(let i=0;i<cuts.length-1;i++) for(const m of [-1,1]){ if((m>0)!==(i%2===front%2)) continue; const e=.006, t0=Math.max(0,cuts[i]-e), t1=Math.min(1,cuts[i+1]+e); c.fillStyle=INK; c.fill(P(rib(m,cuts[i],cuts[i+1],1.55))); c.fillStyle=fill(m); c.fill(P(rib(m,t0,t1,1))); c.fillStyle='rgba(255,246,232,.75)'; c.fill(P(rib(m,t0,t1,.26))); } };
const spike=(c,x,y,a,r,w,col,al)=>{ c.save(); c.translate(x,y); c.rotate(a); c.globalAlpha=al; c.globalCompositeOperation='screen'; const g=c.createLinearGradient(0,0,r,0); g.addColorStop(0,col); g.addColorStop(1,'rgba(255,240,220,0)'); c.fillStyle=g; c.beginPath(); c.moveTo(0,-w); c.lineTo(r,0); c.lineTo(0,w); c.fill(); c.restore(); };
// The light at the top (chordStar), and the chord ringing across the sky behind it (chordSky).
const chordSky=(c,x,y,k)=>{ glow(c,x,y,620*k,'#c78ae0',.45); glow(c,x,y,330*k,'#ffd8c8',.75); c.save(); c.globalCompositeOperation='screen'; for(let i=0;i<7;i++) for(const [w,a] of [[26-i*2,.13],[9-i*.8,.55]]){ c.globalAlpha=a*(1-i/7.6); c.strokeStyle=i%2?'#b48aff':'#ff7a6a'; c.lineWidth=w*k; c.beginPath(); c.arc(x,y,(105+i*78)*k,0,7); c.stroke(); } c.restore(); };
const chordStar=(c,x,y,k)=>{ for(let i=0;i<16;i++) spike(c,x,y,i/16*6.283+.2,(i%2?210:310)*k,8*k,'#fff0dc',.5); glow(c,x,y,190*k,'#fff6e4',1); glow(c,x,y+20*k,120*k,'#fffaf0',1); const n=16*k, a=120*k, b=92*k; ink(c,`M${x},${y-a} Q${x+n},${y-n} ${x+b},${y} Q${x+n},${y+n} ${x},${y+a} Q${x-n},${y+n} ${x-b},${y} Q${x-n},${y-n} ${x},${y-a}Z`,'#fffaf0',{lw:0,tex:0,sh:0}); };

// ===== the drill: the capital at night, a ring of sand, four of them =====
O.drill=(o={})=>{ const a=cv(), prep=[]; prep.push(()=>{ sky(a,ramp([[0,'#070a22'],[.45,'#1e1e56'],[.8,'#5a3a72'],[1,'#c87a5a']]),{seed:91,h:1150,ang:.1,n:3000,len:220,wd:36}); stars(a,120,700,9); });
 const LL=(x,y)=>lk('#15143a',.34,x,y), E=[man(prep,'gerda',150,1560,1.16,LL('#ffd890',BLU),{wind:14}),man(prep,'jack',930,1560,1.2,LL('#ffd890',ORA),{wind:14}),man(prep,'brokk',365,1700,1.62,LL('#ffd890',RED),{wind:-20}),man(prep,'puck',735,1700,1.6,LL('#ffd890',VIO),{wind:20})];
 return { prep, draw(c){ put(c,a); const dome=(x,y,w,h,k)=>{ const b=tone('#f2dcc0','#3a2a5a',k); ink(c,`M${x-w/2},${y} L${x-w/2},${y-h} L${x+w/2},${y-h} L${x+w/2},${y}Z`,b,{lw:7,tn:30,box:[x-w/2,y-h,w,h]}); ink(c,`M${x-w/2-7},${y-h} C${x-w/2-16},${y-h-w*.95} ${x+w/2+16},${y-h-w*.95} ${x+w/2+7},${y-h}Z`,tone('#ffc83a','#4a2a5a',k*.8),{lw:7,tex:0}); for(let i=0;i<Math.floor(h/80);i++) for(const m of w>90?[-1,1]:[0]) ink(c,`M${x+m*w*.22-9},${y-h+44+i*74} l0,-20 q9,-14 18,0 l0,20Z`,'#ffe08a',{lw:4,tex:0,sh:0}); };
  glow(c,540,1100,760,'#ffb060',.5); for(const [x,w,h,k] of [[70,110,190,.62],[1010,110,200,.62],[230,90,270,.55],[850,90,280,.55]]) dome(x,1130,w,h,k); for(const [x,w,h,k] of [[380,110,300,.38],[700,110,300,.38],[540,170,360,.25]]) dome(x,1130,w,h,k);
  // the stands: everyone who came to watch
  const q=seeded(4); for(let r=0;r<4;r++){ const y=1100+r*40; ink(c,`M-20,${y+10} Q540,${y-26} 1100,${y+10} L1100,${y+66} Q540,${y+30} -20,${y+66}Z`,tone('#7a4a4a','#2a1a3a',.5-r*.1),{lw:6,tex:0}); for(let i=0;i<26;i++){ const x=(i+.5)*42-10+(q()-.5)*14, yy=y-Math.cos((x-540)/540*1.57)*20+12; disc(c,x,yy,15,['#3a2444','#4a2a3a','#2f2a4a','#5a3a3a'][Math.floor(q()*4)],4); if(q()<.16){ glow(c,x+12,yy-24,44,'#ffc060',.8); disc(c,x+12,yy-24,5,'#fff0c0'); } } }
  ground(c,[[-60,1262],[540,1226],[1140,1262]],ramp([[0,'#f0c088'],[.12,'#b8785a'],[.5,'#4a2c4a'],[1,'#120a22']]),{seed:92,n:2400,wd:24}); c.save(); c.globalAlpha=.5; c.strokeStyle='#fff0d0'; c.lineWidth=9; c.beginPath(); c.ellipse(540,1560,520,190,0,0,7); c.stroke(); c.restore();
  const X=550,Y=1330; if(!o.pre){ glow(c,X,Y,520,'#ffe0c8',.55); chordSky(c,X,700,1.15); rope(c,X,1470,760,110,10,2,38,16); chordStar(c,X,700,1.15);
  } for(const e of E){ shadowOf(c,e.x,e.y,130*e.s*.7,.5); once(c,e); } if(!o.pre) for(const [x0,y0,x1,y1,col,sk] of [[462,1520,474,1466,'#8a3a40','#d9a070'],[632,1500,628,1464,'#5a3a8a','#e8d0b8']]){ line(c,`M${x0},${y0} L${x1},${y1}`,INK,52); line(c,`M${x0},${y0} L${x1},${y1}`,col,35); disc(c,x1,y1-8,22,sk,8); } embers(c,3,{x:545,y:1400,w:900,h:1200,n:50,seed:7,sz:6}); low(c,1740,.55); finish(c,.55,1150); } }; };

// ===== the quiet room =====
O.room=()=>{ const prep=[], k=sit(prep,'dkingB',330,1660,1.12,0,lk('#1a0c1c',.22,'#ffc8b0','#ff8a7a')); return { prep, draw(c){ const w=ramp([[0,'#e88a72'],[.2,'#a04450'],[.5,'#45203e'],[1,'#0c0616']]); c.fillStyle='#120818'; c.fillRect(0,0,W,H); brush(c,{n:5400,len:120,wd:36,a:.75,seed:14,jit:9,ang:(x,y)=>Math.atan2(y-1200,x-600)+1.57,col:(x,y)=>w(clamp(Math.hypot(x-620,(y-1180)*.85)/1000+(fbm(x/90,y/60,3)-.5)*.34))});
  ink(c,'M-40,-40 L1120,-40 L1120,1960 L1000,1960 C1060,1500 1070,900 960,640 C860,440 700,380 540,376 C360,380 220,450 130,640 C20,900 30,1500 90,1960 L-40,1960Z','#1c0e22',{lw:14,tn:200}); for(const [x,h] of [[250,150],[390,90],[560,130],[720,80],[850,160]]) ink(c,`M${x-30},${x<300||x>800?500:384} L${x},${(x<300||x>800?500:384)+h} L${x+30},${x<300||x>800?500:384}Z`,'#2a1430',{lw:9,tex:0});
  for(let i=0;i<5;i++){ c.save(); c.globalAlpha=.3-i*.045; c.strokeStyle='#ffc0a8'; c.lineWidth=16-i*2; c.beginPath(); c.ellipse(610,1140,330+i*95,250+i*85,0,3.3,6.12); c.stroke(); c.restore(); }
  DragonArt.face(c,610,1500,.8,'steel'); ground(c,[[-60,1500],[400,1470],[800,1480],[1140,1500]],ramp([[0,'#c87a68'],[.15,'#5a2a44'],[1,'#0c0616']]),{seed:15,n:1600,wd:24}); glow(c,620,1240,640,'#ff9a88',.35); shadowOf(c,330,1660,120,.5); stamp(c,k.L[1],k.x,k.y); for(const x of [560,640]) { ink(c,`M${x-9},1690 L${x-8},1640 L${x+8},1640 L${x+9},1690Z`,'#f3ead0',{lw:5,tex:0}); flameAt(c,x,1624,10); } embers(c,3,{x:620,y:1400,w:900,h:1000,n:70,seed:5,col:'#ffd0c0',sz:6}); low(c,1740,.6); finish(c,.6,1200); } }; };

// ===== forty thousand people, standing up at dawn =====
O.dawn=()=>{ const a=cv(), prep=[]; prep.push(()=>{ sky(a,ramp([[0,'#2a1a4a'],[.35,'#8a3a5a'],[.7,'#f0804a'],[1,'#ffe09a']]),{seed:53,h:1150,ang:.06,n:3000,len:230,wd:38}); disc(a,540,820,210,'#fff2c4'); glow(a,540,820,760,'#ffd070',.8); skyline(a,land(5),1090,120,'#6a3048','#c0685a'); });
 const L1=lk('#2a1230',.2,'#ffe0a0','#ffb060'), E=[['gen1',120,1470,1.06,1],['gen2',318,1430,1.02,0],['gen4',762,1430,1.02,1],['gen5',960,1470,1.06,2],['gen3',540,1390,.98,1],['gboss',540,1690,1.8,1]].map(([id,x,y,s,i])=>sit(prep,id,x,y,s,i,L1));
 return { prep, draw(c){ put(c,a); const crowd=(x0,x1,y,s,n,sd)=>{ const q=seeded(sd); for(let i=0;i<n;i++){ const x=lerp(x0,x1,(i+.5)/n)+(q()-.5)*8, h=s*(.9+q()*.25); c.fillStyle='#2a1224'; c.beginPath(); c.ellipse(x,y-h*.8,h*.36,h*.4,0,0,7); c.fill(); for(const m of [-1,1]){ c.beginPath(); c.moveTo(x+m*h*.25,y-h*.95); c.lineTo(x+m*h*.95,y-h*1.15); c.lineTo(x+m*h*.3,y-h*.65); c.fill(); } c.fillRect(x-h*.33,y-h*.6,h*.66,h*.62); if(q()<.5) line(c,`M${x+h*.2},${y-h*.4} L${x+h*.5},${y-h*1.9}`,'#2a1224',Math.max(2,h*.16)); } };
  for(const [x,y,w,n] of [[185,1130,330,4],[895,1130,330,4],[540,1150,250,3]]) for(let i=0;i<n;i++){ const ww=w*(1-i*.2), yy=y-i*84; ink(c,`M${x-ww/2-8},${yy} L${x-ww/2},${yy-84} L${x+ww/2},${yy-84} L${x+ww/2+8},${yy}Z`,tone('#d88a5a','#6a2a40',.1+i*.12),{lw:8,tn:50,box:[x-ww/2,yy-84,ww,84]}); for(let j=0;j<Math.round(ww/56);j++) ink(c,`M${x-ww/2+28+j*56-10},${yy-14} l0,-34 q10,-14 20,0 l0,34Z`,'#4a1c30',{lw:4,tex:0,sh:0}); crowd(x-ww/2+8,x+ww/2-8,yy-82,30,Math.round(ww/25),i*9+x); }
  for(const [x,col] of [[30,'#1f6a62'],[355,'#1f6a62'],[725,'#1f6a62'],[1050,'#1f6a62']]){ rod(c,`M${x},1140 L${x},700`,'#6a3a2a',12); ink(c,`M${x+(x>540?-6:6)},716 l${x>540?-90:90},14 l${x>540?20:-20},50 l${x>540?-20:20},60 l${x>540?90:-90},10Z`,col,{lw:7,tn:30}); disc(c,x+(x>540?-42:42),782,20,'#ffd24a',5); }
  c.save(); c.beginPath(); c.rect(0,1130,W,160); c.clip(); c.fillStyle='#a05a4a'; c.fillRect(0,1130,W,170); brush(c,{y:1130,h:160,n:600,len:120,wd:13,a:.6,seed:4,ang:()=>0,col:(x,y)=>ramp([[0,'#ffd890'],[.4,'#d0705a'],[1,'#4a2a50']])((y-1130)/160+(fbm(x/80,y/20,2)-.5)*.5)}); c.restore(); crowd(-10,1090,1290,54,26,77); crowd(-20,1100,1330,66,22,78);
  ground(c,[[-60,1320],[400,1300],[1140,1320]],ramp([[0,'#c8745a'],[.15,'#6a3044'],[1,'#160a1c']]),{seed:52,n:2000,wd:24}); for(const e of E){ shadowOf(c,e.x,e.y,110*e.s*.8,.4); stamp(c,e.L[1],e.x,e.y); } embers(c,2,{x:540,y:1500,w:1100,h:1000,n:30,seed:6}); low(c,1740,.6); finish(c,.45,1100); } }; };

// ===== the last stand, seen from inside the gate =====
O.stand=(o={})=>{ const a=cv(), prep=[]; prep.push(()=>{ sky(a,ramp([[0,'#0a0a22'],[.45,'#3a2050'],[.8,'#b04a40'],[1,'#ffa050']]),{seed:63,h:1200,ang:.1,n:3000,len:220,wd:36}); });
 const e=man(prep,o.who||'brokk',540,1530,1.15,lk('#180c20',.4,RED,'#ffb060'),{wind:26}); return { prep, draw(c){ put(c,a); ground(c,[[-60,1090],[540,1070],[1140,1090]],ramp([[0,'#e0804a'],[.12,'#7a3a44'],[.6,'#2a1430'],[1,'#0c0616']]),{seed:64,n:2200,wd:24}); glow(c,540,1080,700,'#ff8a3a',.6); const r=seeded(9); for(let row=0;row<7;row++){ const y=1080+row*34, n=34-row*3, s=.44+row*.17; for(let i=0;i<n;i++){ const x=(i+.5)/n*1120-20+(r()-.5)*24; if(row>3&&Math.abs(x-540)<60+row*18) continue; horde(c,x,y+(r()-.5)*12,s,i*7+row*131,1,'goblins'); } for(let i=0;i<11-row;i++){ const x=r()*1080; if(Math.abs(x-540)<120) continue; glow(c,x,y-50*s,50*s+24,'#ff8a2a',.85); disc(c,x,y-50*s,4+row,'#ffe9b8'); } }
  glow(c,540,1330,380,RED,.6); for(let i=0;i<3;i++){ c.save(); c.globalAlpha=.6-i*.15; c.strokeStyle='#ffc0b0'; c.lineWidth=9-i*2; c.beginPath(); c.ellipse(540,1340,190+i*50,230+i*50,0,3.5,5.93); c.stroke(); c.restore(); } shadowOf(c,540,1530,150,.6); once(c,e);
  // the arch, and the doors closing behind them
  ink(c,'M-40,-40 L1120,-40 L1120,1960 L930,1960 L930,900 C930,640 760,520 540,520 C320,520 150,640 150,900 L150,1960 L-40,1960Z','#33203c',{lw:16,tn:300,box:[-40,-40,1160,2000]}); for(let i=0;i<9;i++){ const t=Math.PI*(1+(i+.5)/9), x=540+Math.cos(t)*410, y=890+Math.sin(t)*390; c.save(); c.translate(x,y); c.rotate(t+1.57); ink(c,'M-66,-44 L66,-44 L56,40 L-56,40Z','#5a3a52',{lw:9,tn:30}); c.restore(); } for(const m of [-1,1]) for(let i=0;i<8;i++) ink(c,`M${540+m*400-52},${960+i*122} l104,0 l0,108 l-104,0Z`,i%2?'#4a2e48':'#553652',{lw:8,tn:20});
  for(const m of [-1,1]){ ink(c,`M${540+m*352},940 L${540+m*200},1010 L${540+m*200},1890 L${540+m*352},1960Z`,'#6a4030',{lw:12,tn:100,box:[540+m*276-80,940,160,1020]}); for(const y of [1130,1400,1680]) line(c,`M${540+m*350},${y} L${540+m*202},${y+(y<1400?22:y>1500?-22:0)}`,INK,30); for(const y of [1130,1400,1680]) line(c,`M${540+m*350},${y} L${540+m*202},${y+(y<1400?22:y>1500?-22:0)}`,'#9aa2b2',17); }
  embers(c,3,{x:540,y:1500,w:700,h:900,n:40,seed:5}); low(c,1740,.6); finish(c,.62,1250); } }; };
O.fallen=(o={})=>O.river({ king:'fallen', ...o });

// ===== the child between them =====
O.hatch=()=>{ const a=cv(), prep=[]; prep.push(()=>{ sky(a,ramp([[0,'#120a34'],[.4,'#4a2a6a'],[.75,'#d0705a'],[1,'#ffd890']]),{seed:71,h:1450,ang:.08,n:3400,len:240,wd:38}); stars(a,80,420,3); glow(a,540,1380,900,'#ffd890',.6); });
 const Cc=[GOL,ORA,BLU,RED], E=[['lupa',150,1720,1.0],['sancho',375,1760,1.12],['rip',745,1760,1.1],['sindri',930,1720,1.05]].map(([id,x,y,s],i)=>man(prep,id,x,y,s,lk('#1c1030',.4,Cc[i],'#ffe0a0'),{wind:14})); return { prep, draw(c){ put(c,a); 
  for(const [k,x,y,s] of [['light',540,1150,.62],['ice',170,1240,.5],['storm',910,1240,.5],['steel',60,1500,.6],['fire',1020,1500,.6]]) DragonArt.face(c,x,y,s,k,{open:1}); ground(c,[[-60,1490],[300,1450],[780,1450],[1140,1490]],ramp([[0,'#ffd8a0'],[.12,'#b8705a'],[.5,'#3a1c3c'],[1,'#120a20']]),{seed:72,n:1900,wd:24}); glow(c,540,1440,360,'#fff0c0',.95);
  // the hatchling
  ink(c,'M452,1560 C444,1520 470,1500 486,1524 L506,1496 L530,1528 L556,1494 L580,1526 C606,1500 636,1520 628,1560 C610,1594 470,1594 452,1560Z','#ffe0a0',{lw:8,tn:20}); for(const m of [-1,1]) ink(c,`M${540+m*40},1470 C${540+m*100},1390 ${540+m*140},1400 ${540+m*150},1370 C${540+m*160},1440 ${540+m*130},1480 ${540+m*50},1510Z`,'#ffb870',{lw:8,tn:20}); ink(c,'M480,1540 C470,1450 500,1420 540,1420 C580,1420 610,1450 600,1540Z','#ffd488',{lw:9,tn:30}); ink(c,'M462,1400 C456,1330 500,1296 540,1296 C580,1296 624,1330 618,1400 C612,1440 580,1452 540,1452 C500,1452 468,1440 462,1400Z','#ffe0a0',{lw:9,tn:30}); for(const m of [-1,1]){ ink(c,`M${540+m*36},1306 Q${540+m*50},1260 ${540+m*78},1250 Q${540+m*76},1300 ${540+m*60},1322Z`,'#fff4e0',{lw:7,tex:0}); disc(c,540+m*38,1376,17,'#2a1428',5); disc(c,540+m*38+6,1370,6,'#ffffff'); } line(c,'M518,1420 Q540,1436 562,1420',INK,7); [GOL,ORA,BLU,RED,VIO].forEach((col,i)=>{ const t=3.5+i*.61; glow(c,540+Math.cos(t)*190,1400+Math.sin(t)*180,70,col,.9); disc(c,540+Math.cos(t)*190,1400+Math.sin(t)*180,13,col,5); });
  for(const e of E){ shadowOf(c,e.x,e.y,100,.5); once(c,e); } embers(c,3,{x:540,y:1500,w:1000,h:1100,n:46,seed:8,sz:6}); low(c,1770,.55); finish(c,.5,1300); } }; };

})();
(()=>{ const {L,man,land}=Saga, {lk,once}=O.$;
const {W,H,INK,seeded,lerp,clamp,tone,ramp,cv,put,ink,line,disc,glow,finish,low,embers,sky,ground,skyline,shadowOf,stars}=L;
O.bridge=(o={})=>{ const who=o.who||'brokk', F=FIGS[who]; const a=cv(), prep=[]; prep.push(()=>{ sky(a,ramp([[0,'#070a22'],[.45,'#1c2050'],[.8,'#4a3a72'],[1,'#c88a7a']]),{seed:83,h:1040,ang:.1,n:3000,len:220,wd:36}); stars(a,120,640,9); skyline(a,land(2),1000,180,'#1c1a3c','#5a4a72'); });
 const e=man(prep,who,540,1760,1.5,lk('#141230',.3,'#ff8a72','#c79aff'),{wind:30});
 return { prep, draw(c){ put(c,a); ground(c,[[-60,1010],[540,990],[1140,1010]],ramp([[0,'#8a6a72'],[.1,'#3a2c4c'],[.3,'#221a38'],[1,'#0c0a1e']]),{seed:84,n:1500,wd:20}); const q=seeded(6);
  // the far bank, already full of people with lanterns
  for(let r=0;r<3;r++) for(let i=0;i<34-r*4;i++){ const x=(i+.5)/(34-r*4)*1080+(q()-.5)*20, y=1022+r*17; disc(c,x,y-14,6+r,['#3a2a4a','#4a3040','#2f3050'][i%3],3); ink(c,`M${x-8-r},${y+6} Q${x},${y-18} ${x+8+r},${y+6}Z`,['#4a3a5a','#5a3a44','#3a4060'][i%3],{lw:3,tex:0,sh:0}); if(q()<.35){ glow(c,x+9,y-10,46,'#ffc060',.8); disc(c,x+9,y-10,4,'#fff0c0'); } }
  // the gorge and the river far below
  ink(c,'M-40,1085 L1120,1085 L1120,1960 L-40,1960Z','#123a4a',{lw:10,tn:400,box:[-40,1085,1160,875]}); for(let i=0;i<60;i++){ const y=1110+q()*760, x=q()*1080, w=30+(y-1085)*.16; line(c,`M${x-w},${y} q${w},${-8} ${w*2},0`,q()<.5?'#5fc0c8':'#1f6878',4+(y-1085)*.006,.6); } glow(c,540,1300,760,'#46c0d0',.3);
  for(const m of [-1,1]) ink(c,`M${540+m*640},1060 L${540+m*330},1072 L${540+m*430},1180 L${540+m*380},1330 L${540+m*520},1480 L${540+m*640},1500Z`,'#2a1f3a',{lw:10,tn:120});
  // the deck in five slabs, sinking apart, tied together with light
  const at=u=>{ const k=u**1.7; return { y:lerp(1072,1800,k), w:lerp(74,360,k) }; }, S=[[0,.24,0,0],[.27,.42,.02,-5],[.46,.6,-.03,9],[.645,.77,.035,-8],[.82,1.04,0,0]];
  for(const col of [['#ff7a72',-1],['#c79aff',1]]) for(let j=0;j<3;j++){ let d=''; for(let i=0;i<=26;i++){ const u=.985-i/26*.9, p=at(u), x=540+col[1]*p.w*(.94-j*.2)+Math.sin(i*1.1+j*2+col[1])*p.w*.05; d+=`${i?'L':'M'}${x},${p.y-6-Math.sin(i*.9+j)*p.w*.05} `; } glow(c,540+col[1]*150,1500,220,col[0],.25); line(c,d,INK,16-j*3,.35); line(c,d,col[0],10-j*2); line(c,d,'#fff4ea',4-j); }
  for(const [u0,u1,r,dy] of S){ const A=at(u0), B=at(u1); c.save(); c.translate(540,(A.y+B.y)/2+dy); c.rotate(r); c.translate(-540,-(A.y+B.y)/2); const h=lerp(14,54,u1);
   ink(c,`M${540-B.w},${B.y} L${540+B.w},${B.y} L${540+B.w-6},${B.y+h} L${540-B.w+6},${B.y+h}Z`,'#4a3a58',{lw:7,tex:0}); ink(c,`M${540-A.w},${A.y} L${540+A.w},${A.y} L${540+B.w},${B.y} L${540-B.w},${B.y}Z`,'#8c7a90',{lw:8,tn:60,box:[540-B.w,A.y,B.w*2,B.y-A.y]});
   for(let i=1;i<5;i++) line(c,`M${540-A.w+A.w*2*i/5},${A.y} L${540-B.w+B.w*2*i/5},${B.y}`,INK,3,.45); for(const m of [-1,1]) ink(c,`M${540+m*A.w},${A.y} L${540+m*A.w},${A.y-A.w*.24} L${540+m*B.w},${B.y-B.w*.24} L${540+m*B.w},${B.y}Z`,'#6a5a74',{lw:6,tex:0}); c.restore(); }
  // the last ones over, children first
  const who=[[.1,-20,'#7a4a5a',1],[.16,22,'#4f5a86',1],[.22,-26,'#8a6a3a',1],[.33,30,'#4a7060',1],[.38,-34,'#93503c',1],[.4,-4,'#6a5a80',.62],[.5,44,'#7a5a3a',1],[.54,-30,'#4a5a7a',.62]];
  for(const [u,dx,col,z] of who){ const p=at(u), s=p.w*.0056*z, x=540+dx*p.w/100, y=p.y+4; c.save(); c.translate(x,y); c.scale(s,s); disc(c,0,-94,24,['#3a2418','#6a4a2c','#2b2118'][Math.round(u*50)%3],8); ink(c,'M-34,0 Q-36,-74 0,-78 Q36,-74 34,0Z',col,{lw:8,tex:0}); c.restore(); if(z<1||dx>20){ glow(c,x+26*s,y-46*s,120*s,'#ffc060',.8); disc(c,x+30*s,y-46*s,11*s,'#fff0c0'); } }
  glow(c,540,1560,430,'#ffb0a0',.4); shadowOf(c,540,1760,170,.6); once(c,e); for(const [m,col] of [[-1,'#ff7a72'],[1,'#c79aff']]){ line(c,`M${540+m*84},1590 L${540+m*150},1545`,INK,50); line(c,`M${540+m*84},1590 L${540+m*150},1545`,F.cloak,33); disc(c,540+m*158,1538,21,F.skin,8); glow(c,540+m*160,1530,130,col,.9); disc(c,540+m*160,1524,10,'#fff'); }
  embers(c,3,{x:540,y:1400,w:900,h:900,n:50,seed:8,col:'#e0d0ff',sz:6}); low(c,1840,.45); finish(c,.55,1300); } }; };
})();

// ===== the wood outside the wall, and the torches going out =====
O.wood=(o={pre:1})=>{ const lit=!!o.pre; const {L,man,sit,land}=Saga, {W,H,INK,cv,put,sky,stars,skyline,ground,ramp,seeded,glow,disc,horde,ink,line,stamp,shadowOf,embers,low,finish}=L, lk=O.$.lk, a=cv(), prep=[];
  prep.push(()=>{ sky(a,ramp([[0,'#070a22'],[.5,'#1c1a4c'],[.85,'#5a2f5a'],[1,'#c0683f']]),{seed:71,h:1120,ang:.08,n:3000,len:220,wd:36}); stars(a,110,680,8); skyline(a,land(3),1080,190,'#17142e','#4a2a4e'); });
  const T=sit(prep,'gen5',540,1500,1.72,1,lk('#1c1030',.22,'#ffb860','#ff8a4a'),'wrap'), B=[man(prep,'brokk',150,1800,1.25,lk('#141230',.5,'#ffb060',"#8fb8ff"),{wind:-14}), man(prep,'gerda',930,1790,1.25,lk('#141230',.5,'#ffb060','#8fb8ff'),{wind:14})];
  return { prep, heads:{ tora:[540,1120], brokk:[150,1440], gerda:[930,1410] }, draw(c){ put(c,a); ground(c,[[-60,1090],[400,1070],[1140,1086]],ramp([[0,'#6a3a44'],[.12,'#2c1c38'],[.5,'#161026'],[1,'#0a0818']]),{seed:72,n:2200,wd:22}); if(lit) glow(c,540,1060,820,'#ff7a2a',.5); const q=seeded(3);
    for(let r=0;r<5;r++){ const n=30-r*4, y=1096+r*40; for(let i=0;i<n;i++){ const x=(i+.5)/n*1160-40+(q()-.5)*20; if(r>2&&Math.abs(x-540)<250) continue; horde(c,x,y+(q()-.5)*12,.55+r*.2,i*5+r*97,1,'goblins'); } for(let i=0;i<10-r;i++){ const x=q()*1080; if(lit){ glow(c,x,y-50,64+r*14,'#ff8a2a',.8); disc(c,x,y-50,4+r*1.3,'#ffe9b8'); } } }
    if(!lit){ c.save(); c.globalAlpha=.62; c.fillStyle='#0a0a26'; c.fillRect(0,0,W,H); c.restore(); }
    for(const [x,s] of [[-10,1.5],[1090,1.45],[120,1.05],[968,1.1]]){ ink(c,`M${x-22*s},1300 L${x-12*s},700 L${x+12*s},700 L${x+22*s},1300Z`,'#1a1026',{lw:8,tex:0}); for(const [dx,dy,r] of [[-70,640,120],[70,620,125],[0,520,140],[-20,680,110]]) disc(c,x+dx*s,dy,r*s,'#1b1a36',9); }
    shadowOf(c,540,1500,150,.5); stamp(c,T.L[1],T.x,T.y); for(const e of B){ shadowOf(c,e.x,e.y,120,.5); stamp(c,e.L[0],e.x,e.y); } if(!lit){ c.save(); c.globalAlpha=.4; c.fillStyle='#0a0a26'; c.fillRect(0,0,W,H); c.restore(); for(const m of [-1,1]) glow(c,540+m*32,1183,34,'#ffc84a',.9); } if(lit) embers(c,3,{x:540,y:1300,w:1000,h:900,n:46,seed:6,sz:6}); low(c,1760,.55); finish(c,.55,1200); } }; };
