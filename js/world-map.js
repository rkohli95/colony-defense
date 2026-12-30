// Warden's Watch: the map of the known world, in the campaign of the three books (js/year.js). openWorldMap() in ui.js shows it.
// ===================== THE KNOWN WORLD =====================
// The land is painted once per state (KW.land), clouds lie over every place nobody has been to (KW.clouds), and the road, the names and the
// flags are an svg on top (KW.over). A place ahead is never listed: the map must not know more than the people in the story do.
// KW_BOOKS has one entry per book, all in a space 1080 wide and `h` high:
//   stops  the ten places, [x, y]
//   seen   circles [x, y, r] without clouds from the start
//   opens  { place: circles }, clear once that place (0 to 9) can be reached; the place itself always is
//   r      how far the clouds clear round a place, 130 if left out
//   names  [x, y, text, size, from]: what is written, from which place on
// There is one mainland (Ravi's rule): every battle is in or near one of its kingdoms, the river joins them, and only the Cradle lies across
// the ocean. So a book adds no lands of its own, and what is written stays short. Books Two and Three go on down the river on a longer sheet.
const KW_REALM=[[190,330,240],[190,560,230],[210,780,230],[420,250,250],[560,420,260],[560,680,260],[800,290,250],[700,520,220],[760,900,210],[560,920,190],[900,360,190],[690,730,190],[860,960,120],[420,850,200],[660,1070,140],[540,140,255],[960,420,135],[850,580,130]];
const KW_EAST=[[960,660,150]], KW_COAST=[[960,1050,185],[960,850,150]];
const KW_CITIES=[[190,370,'Rimehold',50],[872,360,'Ironmantle',50],[190,770,'Cinderhall',50],[770,1020,'Galemoor',50],[625,686,'Dawnmere',60]];
const KW_SOUTH=[[505,1300,190],[640,1440,190],[530,1660,210],[860,1640,220],[880,1330,200],[760,1240,150]];
const KW_BOOKS={
  1:{ h:1330, seen:KW_REALM, opens:{ 1:KW_EAST, 4:KW_COAST },
    stops:[[815,600],[975,660],[372,250],[190,640],[950,1010],[960,850],[872,240],[515,775],[785,760],[404,690]],
    names:[...KW_CITIES,[950,790,'The Hollows',44,1]] },
  2:{ h:1900, seen:[...KW_REALM,...KW_EAST,...KW_COAST], opens:{ 5:[[505,1300,190]], 6:[[640,1440,190]], 8:[[530,1660,220]], 9:[[860,1640,220]] },
    stops:[[525,900],[320,560],[960,850],[322,790],[372,250],[505,1290],[640,1465],[872,240],[530,1665],[870,1650]],
    names:[...KW_CITIES,[365,1012,'New Dawnmere',42],[950,790,'The Hollows',44],[800,1735,"The River's End",44,8]] },
  3:{ h:1900, seen:[...KW_REALM,...KW_EAST,...KW_COAST,...KW_SOUTH], opens:{ 8:[[355,1290,190]], 9:[[110,1480,260],[300,1450,190],[200,1240,160]] },
    stops:[[880,1330],[975,660],[930,1240],[690,165],[372,250],[960,850],[190,640],[872,240],[362,1270],[115,1490]],
    names:[...KW_CITIES,[950,790,'The Hollows',44],[800,1735,"The River's End",44],[140,1590,'The Cradle',52,9]] },
};
// How the heroes got from one place to the next (KW.trip(), and the red road on the map): the points they passed, between the two stops. Without a row the road
// is a gentle bend. boat = [from, to]: between these points (counted from the stop they left, which is 0) they are in a boat, only where the story or the sea
// says so; under = [y, y]: there the river runs under the hills, and nobody is seen.
const KW_LEGS={
  1:{ 2:{ by:[[905,560],[860,470],[760,436],[640,452],[520,440],[440,340]] }, 3:{ by:[[332,360],[304,470],[262,560]] }, 4:{ by:[[262,684],[300,740],[322,778],[414,742],[476,811],[532,866],[576,940],[670,994],[760,1030],[850,1046]], boat:[3,9] },
    6:{ by:[[1012,740],[1010,590],[920,500],[884,380]] }, 7:{ by:[[800,370],[762,470],[776,620],[720,720],[620,764]] }, 8:{ by:[[600,802],[700,802]] }, 9:{ by:[[700,744],[610,748],[500,730]] } },
  2:{ 1:{ by:[[440,840],[345,760],[318,660]] }, 2:{ by:[[404,688],[540,752],[700,772],[840,800]] }, 3:{ by:[[850,872],[700,840],[590,772],[480,712],[404,688],[340,730]] }, 4:{ by:[[330,660],[306,520],[330,380]] },
    5:{ by:[[440,330],[556,426],[459,527],[404,680],[476,811],[570,920],[543,1046],[500,1180]], boat:[2,9], under:[1195,1262] }, 6:{ by:[[504,1400],[515,1510],[580,1494]], boat:[0,2] },
    7:{ by:[[740,1400],[790,1260],[856,1120],[905,970],[900,820],[900,650],[896,480]] }, 8:{ by:[[822,330],[800,398],[680,406],[562,412],[459,527],[404,680],[476,811],[570,920],[543,1046],[500,1180],[505,1290],[504,1400],[515,1520],[552,1614]], boat:[2,14], under:[1195,1322] }, 9:{ by:[[640,1692],[760,1692]] } },
  3:{ 1:{ by:[[820,1240],[870,1110],[902,960],[926,800]] }, 2:{ by:[[920,800],[902,960],[872,1110]] }, 3:{ by:[[870,1110],[902,960],[900,800],[900,640],[888,500],[770,436],[730,310]] }, 4:{ by:[[620,272],[500,276]] },
    5:{ by:[[440,340],[520,440],[640,456],[780,470],[790,600],[790,720],[870,812]] }, 6:{ by:[[850,872],[700,840],[590,772],[480,712],[404,688],[300,664]] }, 7:{ by:[[300,540],[420,420],[560,344],[700,340],[800,326]] },
    8:{ by:[[760,336],[640,360],[500,400],[350,520],[318,680],[336,840],[466,960],[440,1100],[384,1190]] }, 9:{ by:[[322,1318],[292,1400],[250,1446],[208,1466]], boat:[1,4] } },
};
const KW=(()=>{
const {INK,seeded,lerp,clamp,tone,ramp,fbm,cv,brush,ink,line,disc,glow,smooth}=PA.lib, W=1080;
const STAR='M0,-20 L5.6,-7 L19,-6.200 L8.700,2.700 L11.800,16.200 L0,8.900 L-11.800,16.200 L-8.700,2.700 L-19,-6.200 L-5.600,-7Z';
const at=(c,x,y,k,f)=>{ c.save(); c.translate(x,y); c.scale(k,k); f(); c.restore(); };
// ---- what stands on the land ----
const peak=(c,x,y,k,b='#7a6e84',sn='#f6eee0')=>at(c,x,y,k,()=>{ ink(c,'M-110,70 L-30,-90 L0,-60 L26,-100 L116,70Z',b,{lw:8,tn:50,box:[-110,-100,226,170]}); if(sn) ink(c,'M-48,-54 L-30,-90 L0,-60 L26,-100 L56,-44 L30,-56 L10,-34 L-14,-54Z',sn,{lw:5,tex:0}); });
const pine=(c,x,y,k,col)=>at(c,x,y,k,()=>{ line(c,'M0,0 L0,16',INK,9); ink(c,'M-20,4 L0,-46 L20,4Z',col,{lw:5,tex:0}); });
const oak=(c,x,y,k,col)=>at(c,x,y,k,()=>{ line(c,'M0,0 L0,18',INK,9); disc(c,0,-14,20,col,5); });
const LOOK={ ice:['#d8f0fa','#4a9ac8','cone','#eef6fa'], steel:['#b0b8c6','#8a4a52','flat','#a8926a'], fire:['#b07a66','#d0561e','cone','#8a5a3c'], storm:['#b4b0d8','#6a4aa8','cone','#8a9a6a'], light:['#fff0d8','#ffc83a','dome','#a8b86a'], port:['#e0c49a','#a8523a','cone','#b8945a'] };
const city=(c,x,y,z,k)=>at(c,x,y,z,()=>{ const [cc,rc,sh,base]=LOOK[k];
  ink(c,'M-122,20 C-90,-20 90,-20 122,20 C82,42 -82,42 -122,20Z',base,{lw:6,tex:0}); const L=k==='light'?[[-92,34,30],[92,34,30],[-50,62,34],[50,62,34],[0,98,46]]:[[-66,30,26],[66,30,26],[-36,58,30],[36,58,30],[0,92,38]];
  for(const [a,h,w] of L){ ink(c,`M${a-w/2},10 L${a-w/2},${-h} L${a+w/2},${-h} L${a+w/2},10Z`,cc,{lw:5,tex:0}); ink(c,sh==='flat'?`M${a-w/2-5},${-h} l0,-15 l${w+10},0 l0,15Z`:sh==='dome'?`M${a-w/2-4},${-h} c-5,${-w} ${w+13},${-w} ${w+8},0Z`:`M${a-w/2-6},${-h} L${a},${-h-40} L${a+w/2+6},${-h}Z`,rc,{lw:5,tex:0});
    for(let i=0;i<(h>80?3:h>50?2:1);i++) line(c,`M${a},${-h+20+i*22} l0,8`,k==='steel'||k==='ice'?'#3a4a6a':'#ffcf5a',7); }
  ink(c,'M-13,14 L-13,-8 Q0,-24 13,-8 L13,14Z','#4a2c24',{lw:4,tex:0}); });
const drowned=(c,x,y,z)=>at(c,x,y,z,()=>{ c.save(); c.beginPath(); c.rect(-200,-220,400,226); c.clip(); c.rotate(.1); city(c,0,34,1,'light'); c.restore(); ink(c,smooth([[-140,8],[-60,-10],[10,2],[80,-8],[142,10],[90,40],[-10,48],[-100,38]],true),'#4a96a4',{lw:6,tex:0}); for(const [a,b] of [[-70,14],[10,22],[70,14]]) line(c,`M${a-20},${b} q10,-8 20,0 t20,0`,'#c8ece4',5); });
// near every city a ring on the map says bad ground, until the four have been behind the door
const den=(c,x,y,col,open)=>at(c,x,y,1,()=>{ c.strokeStyle=INK; c.lineWidth=5; c.setLineDash([13,12]); c.beginPath(); c.ellipse(0,0,88,52,0,0,7); c.stroke(); c.setLineDash([]);
  if(!open){ for(const [a,b,k] of [[-42,14,1],[0,22,1.25],[42,12,1]]) line(c,`M${a},${b} l0,${-34*k} M${a},${b-14*k} l${-12*k},${-13*k} M${a},${b-20*k} l${11*k},${-12*k}`,INK,5,.8); return; }
  glow(c,0,0,110,col,.7,'source-over'); for(const [a,b,r] of [[-34,-18,-.4],[-12,-28,-.1],[12,-26,.2]]){ c.save(); c.translate(a,b); c.rotate(r); ink(c,'M-9,10 L0,-20 L10,10Z',tone(col,'#1a0a1c',.4),{lw:4,tex:0}); c.restore(); }
  ink(c,'M-58,26 C-56,-14 -26,-28 2,-26 C28,-24 34,-6 40,0 C56,-4 70,4 68,16 C62,28 40,30 24,28Z',col,{lw:6,tex:0}); line(c,'M40,10 q7,6 14,0',INK,5); });
const mounds=(c,x,y,col)=>{ const q=seeded(7); for(let i=0;i<9;i++){ const a=x-78+(i%3)*76+q()*16, b=y-34+Math.floor(i/3)*36; ink(c,`M${a-20},${b} Q${a},${b-30} ${a+20},${b}Z`,col,{lw:5,tex:0}); } };
const boat=(c,x,y,sail=1)=>{ ink(c,`M${x-28},${y-8} Q${x},${y+22} ${x+28},${y-8}Z`,'#8a5230',{lw:5,tex:0}); if(!sail) return disc(c,x,y-16,8,'#ffd070',4); line(c,`M${x},${y-8} l0,-40`,INK,6); ink(c,`M${x+3},${y-48} L${x+30},${y-16} L${x+3},${y-16}Z`,'#f6ead0',{lw:4,tex:0}); };
const hut=(c,x,y,k,wall='#d8b98a',roof='#a5432f')=>at(c,x,y,k,()=>{ ink(c,'M-26,20 L-26,-8 L26,-8 L26,20Z',wall,{lw:5,tex:0}); ink(c,'M-36,-6 L0,-38 L36,-6Z',roof,{lw:5,tex:0}); ink(c,'M-7,20 l0,-18 l14,0 l0,18Z','#4a2c24',{lw:4,tex:0}); });
// ---- the ground: colours by place, and water ----
const ground=(c,H,base,G)=>{ const col=(x,y)=>{ let r=base, n=fbm(x/70,y/70,3)-.5; for(const [a,b,w,h,q] of G){ const k=clamp(1.15-((x-a)/w)**2-((y-b)/h)**2-n*.8)*.92; if(k>0) r=r.map((v,i)=>lerp(v,q[i],k)); } const m=1+n*.35; return r.map(v=>v*m); };
  c.fillStyle=`rgb(${base})`; c.fillRect(0,0,W,H); brush(c,{h:H,n:Math.round(H*4),len:64,wd:26,a:.62,seed:3,jit:12,ang:(x,y)=>fbm(x/200,y/200,2)*5,col}); };
const water=(c,p,y,h,rim='#f0dca0')=>{ line(c,p,rim,34); c.save(); c.fillStyle='#2f86a4'; c.fill(p); c.clip(p); brush(c,{x:-40,y,w:1160,h,n:Math.round(h*1.4),len:110,wd:14,a:.5,seed:4,ang:()=>0,col:(x,Y)=>[50+fbm(x/90,Y/30,2)*90,150,180]}); c.restore(); line(c,p,INK,7); };
const DENS=[[172,470,DRAGONS.ice[0]],[962,420,DRAGONS.steel[0]],[170,870,DRAGONS.fire[0]],[665,1075,DRAGONS.storm[0]],[655,790,DRAGONS.light[0]]];
function realm(c,s){ const two=s.book>1, H=KW_BOOKS[s.book].h;
  ground(c,H,[112,158,82],[[200,330,300,240,[226,240,246]],[190,760,300,240,[176,98,66]],[880,300,300,230,[150,142,150]],[810,980,300,230,[122,108,160]],[610,640,260,220,[176,196,92]],[990,680,200,170,[66,118,66]],...(two?[[505,1330,330,170,[120,128,120]],[640,1460,230,170,[98,150,128]],[880,1290,230,130,[206,176,112]],[560,1720,700,190,[108,132,142]]]:[])]);
  const ocean=smooth([[-60,1010],[90,1000],[225,1050],[290,1150],[300,1260],[372,1370],[392,1500],[372,1620],[420,1720],[400,1960],[-60,1960]],true); water(c,ocean,990,H-960);
  water(c,smooth([[1150,930],[1030,985],[930,1060],[930,1160],[1020,1215],[1150,1240]],true),900,360);
  if(two){ const e=smooth([[-40,1790],[150,1762],[330,1786],[540,1756],[760,1782],[930,1756],[1120,1786]]), ed=new Path2D(e); ed.lineTo(1140,1940); ed.lineTo(-60,1940); ed.closePath(); c.save(); c.clip(ed); c.fillStyle='#0c1030'; c.fillRect(0,1700,W,240); const q=seeded(5); for(let i=0;i<60;i++) disc(c,q()*W,1770+q()*130,1.5+q()*3,'#e8e4ff'); c.restore(); line(c,e,INK,9); }   // where the world stops
  const R='M540,205 C520,300 600,340 560,420 C500,500 404,540 404,680 C404,800 540,830 570,920 C600,1010 490,1080 500,1180 '+(two?'C508,1230 505,1260 505,1290 M505,1350 C505,1420 490,1450 515,1520 C540,1590 575,1620 560,1764':'C508,1250 520,1300 520,1380');
  const arms=['M290,390 C400,392 480,430 552,448','M800,400 C740,410 640,392 566,402','M262,790 C330,780 380,760 414,740','M760,1030 C700,1030 640,960 582,950']; line(c,R,INK,56); for(const d of arms) line(c,d,INK,28); line(c,R,'#2f8aac',42); for(const d of arms) line(c,d,'#2f8aac',16); line(c,R,'#a8e6ea',12,.8);
  peak(c,400,150,.76); peak(c,680,150,.8); peak(c,540,120,1.12,'#8a7a90');
  for(const [x,y,k] of [[60,380,1],[330,350,1],[300,430,.9],[60,240,.9],[95,410,.8],[350,420,.8]]) pine(c,x,y,k,'#5a9aa8');
  for(const [x,y,k] of [[480,500,1.1],[760,560,1],[500,850,1],...(two?[]:[[330,900,1.1],[400,950,1]]),[450,560,.9],[720,430,1]]) oak(c,x,y,k,'#5f8f3c');
  for(const [x,y] of [[905,560],[960,545],[1040,580],[1060,740],[890,740],[1010,770],[1064,660]]) oak(c,x,y,1.3,'#2f6a3c');
  for(const [x,y] of [[60,760],[310,850],[70,620]]){ ink(c,`M${x-30},${y+16} L${x-8},${y-26} L${x+10},${y-26} L${x+32},${y+16}Z`,'#6a3a30',{lw:5,tex:0}); glow(c,x,y-30,40,'#ff8a3a',.9); }
  mounds(c,975,690,'#7a8a4a'); const wall='M826,480 C850,540 812,600 838,672'; line(c,wall,INK,30); line(c,wall,'#b8a8a8',18); for(let i=0;i<5;i++) line(c,`M${818+(i%2)*8},${500+i*38} l22,0`,INK,4,.6);
  city(c,190,300,1,'ice'); city(c,872,290,1,'steel'); city(c,190,700,1,'fire'); city(c,770,950,1,'storm'); if(s.sunk) drowned(c,625,600,1.25); else city(c,625,610,1.25,'light');
  if(s.now>=9||two){ ink(c,'M342,682 Q404,636 466,682 L466,700 Q404,662 342,700Z','#b8a8a8',{lw:5,tex:0}); if(two) line(c,'M398,654 l8,12 l-8,8 l8,12','#2f8aac',18); }
  for(const [x,y,col] of DENS) den(c,x,y,col,s.truth); boat(c,556,430); boat(c,555,890);
  if(two){ for(const [x,k] of [[315,.8],[366,1.1],[417,.8]]) hut(c,x,950,k); mounds(c,960,900,'#8a8494'); boat(c,404,560,0); boat(c,500,1150,0);
    peak(c,380,1290,.8,'#6f7a78',null); peak(c,640,1300,.85,'#6f7a78',null); peak(c,505,1270,1.05,'#7f8a88',null); ink(c,'M462,1344 Q466,1284 505,1282 Q544,1284 548,1344Z','#14202c',{lw:6,tex:0}); glow(c,505,1330,90,'#4ad8d0',.9);
    at(c,690,1440,1.1,()=>{ ink(c,'M-70,20 L-70,8 L70,8 L70,20Z','#c8c4b4',{lw:5,tex:0}); for(const x of [-50,-17,17,50]) ink(c,`M${x-8},8 l0,-56 l16,0 l0,56Z`,'#ece6d4',{lw:4,tex:0}); ink(c,'M-74,-48 L0,-88 L74,-48Z','#5aa49c',{lw:5,tex:0}); });
    hut(c,850,1290,.9); hut(c,925,1300,1); hut(c,890,1255,.8); for(const [x,y,k] of [[1000,1270,1],[1030,1310,.8]]) at(c,x,y,k,()=>ink(c,'M-70,16 Q-30,-40 6,-34 Q34,-6 74,16Z','#e8b070',{lw:5,tex:0}));
    const isle=smooth([[-80,1290],[60,1262],[170,1300],[222,1400],[205,1520],[232,1620],[140,1700],[-80,1710]],true); line(c,isle,INK,20); line(c,isle,'#f0dca0',30); c.fillStyle='#d8b070'; c.fill(isle); line(c,isle,INK,7); boat(c,305,1500);   // the Cradle, across the ocean
    at(c,-45,1330,.75,()=>{ ink(c,smooth([[70,190],[130,130],[230,120],[330,150],[370,220],[310,280],[190,290],[90,250]],true),'#f0b868',{lw:9,tex:0}); glow(c,215,210,170,'#ffe08a',.8);
      for(const [x,y,r] of [[105,190,-.4],[160,155,-.2],[275,155,.2],[330,195,.4]]){ c.save(); c.translate(x,y); c.rotate(r); ink(c,'M-15,34 Q-20,-24 4,-66 Q22,-20 15,34Z','#efe4cc',{lw:7,tex:0}); c.restore(); } });
    for(const [x,y] of [[510,1520],[560,1600],[610,1660],[490,1610],[550,1710]]) boat(c,x,y,0);
    at(c,975,1610,1.1,()=>{ ink(c,'M-44,20 L-44,-14 L44,-14 L44,20Z','#8a6a4a',{lw:5,tex:0}); ink(c,'M-62,-12 Q0,-84 62,-12Z','#6a4a34',{lw:6,tex:0}); line(c,'M0,-46 l0,32 M-28,-32 l0,18 M28,-32 l0,18',INK,4,.6); ink(c,'M-9,20 l0,-22 l18,0 l0,22Z','#ffd070',{lw:4,tex:0}); }); }
}
// ---- clouds ----
const PUFFS={};
const puffs=H=>PUFFS[H]||=(()=>{ const q=seeded(12), L=[]; for(let y=-20;y<H+90;y+=58) for(let x=-30;x<W+80;x+=84) L.push([x+(q()-.5)*50,y+(q()-.5)*26,62+q()*34,q()]); return L.sort((a,b)=>a[1]-b[1]); })();
const seen=(book,at)=>{ const B=KW_BOOKS[book], L=[...B.seen]; for(let i=0;i<=at;i++) L.push([...B.stops[i],B.r||130],...(B.opens[i]||[])); return L; };
const hidden=(L,x,y)=>L.every(([a,b,r])=>(x-a)**2+(y-b)**2>(r*.86+34)**2);
const heap=(c,L)=>{
  const lay=(dx,dy,col,g,fx=1.18,fy=.82)=>{ c.fillStyle=col; c.beginPath(); for(const [x,y,r] of L){ const w=r*fx+g; c.moveTo(x+dx+w,y+dy); c.ellipse(x+dx,y+dy,w,r*fy+g,0,0,6.2832); } c.fill(); };
  c.save(); c.globalAlpha=.3; lay(14,52,'#1a2a4a',0,1.2,.8); c.restore(); lay(0,0,INK,7); lay(0,0,'#a8b4d4',0);
  for(const [x,y,r] of L){ c.fillStyle='#c4cce4'; c.beginPath(); c.ellipse(x,y,r*1.12,r*.74,0,0,7); c.fill(); c.fillStyle='#f4f2f6'; c.beginPath(); c.ellipse(x-6,y-9,r*1.02,r*.62,0,0,7); c.fill(); }
  for(const [x,y,r,q] of L) if(q<.13) line(c,`M${x-r*.5},${y+4} q${r*.25},${r*.28} ${r*.5},0 q${r*.2},${r*.2} ${r*.42},-4`,'#8a96bc',6,.75); };   // L = clouds, [x, y, size, 0 to 1]
// k = 0 to 1: how far the clouds over what opened last have gone
function clouds(c,book,at,k=1){ const H=KW_BOOKS[book].h, now=seen(book,at), was=k<1&&at?seen(book,at-1):now, [sx,sy]=KW_BOOKS[book].stops[at], L=[];
  for(const [x,y,r,q] of puffs(H)){ if(hidden(now,x,y)) L.push([x,y,r,q]); else if(k<1&&hidden(was,x,y)){ const e=clamp(k*1.3-q*.3), a=Math.atan2(y-sy,x-sx), z=r*(1-e*e); if(z>4) L.push([x+Math.cos(a)*e*150,y+Math.sin(a)*e*110,z,1]); } }
  heap(c,L); }
// ---- the svg on top: road, names, flags, and you ----
// The way to place i as a line of points: { p, len, at(way) = the point after so many units, boat = [from, to] in units, under }.
const LEGS={}, legOf=(book,i)=>LEGS[book+':'+i]||=(()=>{ const B=KW_BOOKS[book].stops, K=KW_LEGS[book][i]||{}, [a,b]=B[i-1], [x,y]=B[i], P=[B[i-1],...(K.by||[[(a+x)/2+(y-b)*.06,(b+y)/2-(x-a)*.06]]),B[i]], p=[], d=[0], N=16;
  for(let j=0;j<P.length-1;j++) for(let t=0;t<N;t++){ const q=[P[Math.max(0,j-1)],P[j],P[j+1],P[Math.min(P.length-1,j+2)]], u=t/N, f=n=>.5*(2*q[1][n]+(q[2][n]-q[0][n])*u+(2*q[0][n]-5*q[1][n]+4*q[2][n]-q[3][n])*u*u+(3*q[1][n]-q[0][n]-3*q[2][n]+q[3][n])*u*u*u); p.push([Math.round(f(0)),Math.round(f(1))]); }
  p.push(B[i]); for(let j=1;j<p.length;j++) d.push(d[j-1]+Math.hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1])); const len=d.at(-1);
  return { p, len, under:K.under, boat:K.boat?.map(j=>d[j*N]), at:s=>{ s=clamp(s,0,len); const j=Math.max(1,d.findIndex(v=>v>=s)), k=(s-d[j-1])/((d[j]-d[j-1])||1); return [lerp(p[j-1][0],p[j][0],k),lerp(p[j-1][1],p[j][1],k)]; } }; })();
function over(s){ const B=KW_BOOKS[s.book], pts=B.stops.slice(0,s.at+1); let o='';
  pts.forEach((p,i)=>{ if(!i) return; const old=i<s.at, d='M'+legOf(s.book,i).p.map(q=>q.join(' ')).join('L'); o+=`<g fill="none" stroke-linecap="round"${old?' opacity=".6"':''}><path d="${d}" stroke="#fff3d6" stroke-width="${old?11:20}"${old?' opacity=".6"':''}/><path d="${d}" stroke="#b5301f" stroke-width="${old?8:13}" stroke-dasharray="3 25"/></g>`; });
  for(const [x,y,t,z,from] of B.names) if((from||0)<=s.now) o+=`<text x="${x}" y="${y}" style="font-size:${z}px">${t}</text>`;
  const row=pts.map((p,i)=>[p,i]).sort((a,b)=>(a[1]===s.you)-(b[1]===s.you)||a[0][1]-b[0][1]);   // you on top, then the nearer flag over the farther one
  for(const [[x,y],i] of row){ const n=s.stars[i]|0, you=i===s.you, next=i>s.you;
    o+=`<g class="stop${you?' here':''}" data-i="${i}" transform="translate(${x} ${y})" stroke="#1c1016" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><circle cy="-30" r="70" fill="transparent" stroke="none"/>`;
    if(you) o+=`<path d="M0 6C-18-26-74-54-74-112-74-156-40-186 0-186S74-156 74-112C74-54 18-26 0 6Z" fill="#ffcf4a" stroke-width="8"/><circle cy="-112" r="56" fill="#3a5a8a"/>${s.face}`;
    else o+=`<g transform="scale(${next?1.15:.85})"${next?' class="pulse"':''}><path d="M0 4V-72" stroke-width="13"/><path d="M0 2V-70" stroke="#8a5a30" stroke-width="5"/><path d="M2-72L58-56 2-36Z" fill="${next?'#ffcf4a':s.laurel[i]?'#4a9a4a':'#d0402a'}"/><circle cy="4" r="10" fill="${next?'#ffcf4a':'#d0402a'}" stroke-width="5"/></g>`;
    for(let j=0;j<n;j++) o+=`<path d="${STAR}" transform="translate(${(j-(n-1)/2)*32} 27) scale(.85)" fill="#ffcf3a"/>`;
    o+='</g>'; }
  return o; }
// ---- put together ----
let art=null, shown='', run=0;
function land(s){ const key=[s.book,s.book===1?+(s.now>=9):2,+s.sunk,+s.truth].join(); if(art?.key!==key){ const c=cv(W,KW_BOOKS[s.book].h,1.5); realm(c,s); art={ key, c }; } return art.c.canvas; }
// s = where the story is: { book, at: the last place that can be reached, now: how far the clouds are open (the journey there opens the rest), you, sunk, truth, stars[], laurel[], face }
const lay=(book,at)=>({ sunk:book>1||at===9, truth:book>1||at>=7 });   // what the land looks like by then
function state(){ const book=G.phase, done=S.state==='cleared'||S.state==='world', you=S.regionIdx, at=Math.min(9,S.state==='cleared'?you+1:you), now=settings.scenes?you:at, star=i=>P.stars[`${phaseKey()}:${i}`]||0, best=[...S.towers].sort((a,b)=>b.rank-a.rank||b.level-a.level)[0], n=[...Array(10).keys()];
  const face=best?portraitSVG(best,true).replace('<svg','<svg x="-52" y="-166" width="104" height="104" stroke="none"'):icAt('flag',0,-112,70);
  return { book, at, now, you, ...lay(book,now), stars:n.map(star), laurel:n.map(i=>!!P.laurels[`${phaseKey()}:${i}`]), face, open:done&&at>you }; }
const html=s=>`<div class="kw" style="aspect-ratio:${W}/${KW_BOOKS[s.book].h}"><canvas></canvas><svg viewBox="0 0 ${W} ${KW_BOOKS[s.book].h}" class="wm">${over(s)}</svg></div>`;
function paint(box,s){ const cvs=box.querySelector('canvas'), H=KW_BOOKS[s.book].h, q=clamp(Math.ceil(box.clientWidth*(window.devicePixelRatio||1)/W*10)/10,.5,1.2), me=++run; cvs.width=Math.ceil(W*q); cvs.height=Math.ceil(H*q); const c=cvs.getContext('2d');
  const draw=k=>{ c.setTransform(1,0,0,1,0,0); c.scale(q,q); c.drawImage(land(s),0,0,W,H); clouds(c,s.book,s.now,k); };
  const id=s.book+':'+s.at; if(!s.open||s.now<s.at||shown===id||reducedMotion()){ if(s.open&&s.now===s.at) shown=id; return draw(1); }
  shown=id; draw(0); let t0=0; const step=t=>{ if(me!==run||!cvs.isConnected) return; t0||=t+350; const k=clamp((t-t0)/1500); draw(k); if(k<1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
// ---- the journey to a new place ----
// Ravi's pick (2026-12-30, "Rise and dive"): the first shot of the arrival film in the three books. It starts close on the heroes at the place they leave, rises until
// the whole world is in view while they walk (or sail) the red road, and dives to the new place, whose clouds part and whose name appears. TRIP = seconds.
const TRIP={ rise:1.5, walk:[1,3.9], part:[2,3.7], dive:3.5, down:1.9, name:4, end:5.5 }, NEAR=430, LAND=330;   // NEAR, LAND = how much of the map is in view, across, at the start and at the end
PANEL_TIME.trip={ say:0, end:TRIP.end, shot:TRIP.end, a:.2, b:TRIP.walk[1], c:TRIP.name, snd:[['a','panelWind'],['b','place'],['c','stand']] };
const FAR={}, far=H=>FAR[H]||=(()=>{ const q=seeded(31), L=[...puffs(H)]; for(let y=-822;y<H+820;y+=80) if(y<-30||y>H+60) for(let x=-30;x<W+100;x+=116) L.push([x+(q()-.5)*66,y+(q()-.5)*36,92+q()*44,.5+q()]); return L.sort((a,b)=>a[1]-b[1]); })();   // clouds beyond the sheet
function drift(c,book,i,k,T,y0,y1){ const H=KW_BOOKS[book].h, now=seen(book,i), was=seen(book,i-1), [sx,sy]=KW_BOOKS[book].stops[i], L=[];
  for(const [x,y,r,q] of far(H)){ if(y<y0-160||y>y1+160) continue; const X=x+Math.sin(T*.5+q*20)*7; if(y<-30||y>H+60||hidden(now,x,y)) L.push([X,y,r,q]); else if(k<1&&hidden(was,x,y)){ const e=clamp(k*1.3-q*.3), a=Math.atan2(y-sy,x-sx), z=r*(1-e*e); if(z>4) L.push([X+Math.cos(a)*e*170,y+Math.sin(a)*e*130,z,1]); } }
  heap(c,L); }
const road=(c,p,z,a)=>{ if(p.length<2) return; c.save(); c.globalAlpha=a; c.lineCap=c.lineJoin='round'; c.beginPath(); for(const q of p) c.lineTo(...q); c.strokeStyle='#fff3d6'; c.lineWidth=z*1.5; c.stroke(); c.strokeStyle='#b5301f'; c.lineWidth=z; c.setLineDash([3,25]); c.stroke(); c.restore(); };
const flag=(c,x,y,k,col)=>at(c,x,y,k,()=>{ line(c,'M0,4 L0,-72',INK,13); line(c,'M0,2 L0,-70','#8a5a30',5); ink(c,'M2,-72 L58,-56 L2,-36Z',col,{lw:6,tex:0}); disc(c,0,4,10,col,5); });
function small(c,t,x,y,z,face,step){ const was=ctx; ctx=c; c.save(); c.translate(x,y-Math.abs(Math.sin(step))*6*z); c.rotate(Math.sin(step)*.07); c.scale(z*face,z); try{ drawHero({ ...t, x:0, y:0, face:1, fireAt:-9 },false,{ bare:true, kick:0 }); } finally{ c.restore(); ctx=was; } }   // a hero as on the battle map
function crew(c,L,s,z,T,party,go){   // one behind the other on the road, or together in a boat
  const [x,y]=L.at(s), [x0]=L.at(s-12), [x2]=L.at(s+12), f=x2-x0>=-1?1:-1, wet=v=>L.boat&&v>=L.boat[0]&&(v<L.boat[1]||L.boat[1]>=L.len), n=party.length;
  if(L.under){ const a=clamp(Math.max(L.under[0]-y,y-L.under[1])/22); if(!a) return; c.globalAlpha=a; }
  if(wet(s)) at(c,x,y+Math.sin(T*4)*3,z*.33+.6,()=>{ c.scale(f,1); c.rotate(Math.sin(T*3)*.04); ink(c,'M4,-120 L4,-30','#5a3420',{lw:9}); ink(c,'M8,-118 C62,-104 62,-56 8,-38Z','#f6ead0',{lw:6,tex:0}); party.forEach((t,i)=>small(c,t,n>1?-46+94*i/(n-1):0,-16,1.05,1,0));
    ink(c,'M-78,-24 Q0,-6 80,-28 Q62,26 0,24 Q-58,24 -78,-24Z','#9a5a34',{lw:7,tex:0}); line(c,'M-64,-6 Q0,10 66,-10','#5a3420',5); for(const d of [-70,-10,50]) line(c,`M${d},30 q12,-9 24,0 t24,0`,'#dff6f4',5); });
  else party.map((t,i)=>{ const b=s-i*30*z, [a,e]=L.at(b), k=Math.min(0,b); return [t,a+f*k*.9,e+(k?i%2*9*z:0),i,b]; }).filter(q=>!wet(q[4])).sort((a,b)=>a[2]-b[2]).forEach(([t,a,e,i])=>small(c,t,a,e,z,f,go?T*11+i*1.7:0));
  c.globalAlpha=1; }
PA.add({ trip:({ book, i, party, name })=>{ const B=KW_BOOKS[book], H=B.h, L=legOf(book,i), a=B.stops[i-1], b=B.stops[i]; let img=null;
  return { heads:{}, prep:[()=>{ img=land({ book, now:i, ...lay(book,i) }); return true; }], draw(g,now){ const m=panels, V=m.V, T=now, C=m.calm?2.5:T, wide=Math.min(V.w,PA.W*m.VC.k), ez=k=>{ k=clamp(k); return k*k*(3-2*k); };   // reduced motion: one still of the whole way
    const k=ez((T-TRIP.walk[0])/(TRIP.walk[1]-TRIP.walk[0])), way=k*L.len, p=L.at(way), dn=ez((C-TRIP.dive)/TRIP.down), up=dn?1-dn:ez(C/TRIP.rise), w=(dn?LAND:NEAR)*(W/(dn?LAND:NEAR))**up, o=clamp((w-NEAR)/(W-NEAR)), z=wide/w*V.dpr;
    const tall=V.h/wide*W, mid=tall>=H*.94?H/2:clamp((a[1]+b[1])/2,tall/2,H-tall/2), near=dn?b:a, x=clamp(lerp(near[0],W/2,up),w/2,W-w/2), y=lerp(near[1]-30,mid,up), X=V.w*V.dpr/2-x*z, Y=V.h*V.dpr*lerp(.56,tall>H*1.2?.54:.5,o)-y*z;
    g.save(); g.setTransform(z,0,0,z,X,Y); g.fillStyle='#a8b4d4'; g.fillRect(0,-900,W,H+1800); g.drawImage(img,0,0,W,H);
    for(let j=1;j<i;j++) road(g,legOf(book,j).p,8,.5); road(g,k<1?[...Array(Math.ceil(way/14)).keys()].map(j=>L.at(j*14)).concat(way?[p]:[]):L.p,13,1); for(let j=0;j<i;j++) flag(g,...B.stops[j],.8,'#d0402a');
    drift(g,book,i,clamp((T-TRIP.part[0])/(TRIP.part[1]-TRIP.part[0])),T,-Y/z,(V.h*V.dpr-Y)/z);   // the names and the heroes are over the clouds, so they are always whole
    g.textAlign='center'; g.lineJoin='round'; g.globalAlpha=clamp(1.2-Math.max(0,540-w)/90); for(const [u,v,t,q,from] of B.names) if((from||0)<i){ g.font=`700 ${q}px 'Grenze Gotisch',Georgia,serif`; g.strokeStyle='#f8e8c4'; g.lineWidth=14; g.strokeText(t,u,v); g.fillStyle='#3a1a18'; g.fillText(t,u,v); } g.globalAlpha=1;
    if(k>=1){ const e=clamp((T-TRIP.walk[1])/.35); flag(g,b[0]+(b[0]>W-90?-50:58),b[1]-(1-e)*60,(1+Math.sin(e*Math.PI)*.35)*Math.min(1,e*3+.01),'#ffcf4a'); }
    crew(g,L,way,1.1*lerp(1,2.3,o),T,party,k>0&&k<1); g.restore();
    const n=clamp((T-TRIP.name)/.5); if(n){ const s=1.25-.25*(1-(1-n)**3), F=q=>g.font=`700 ${q}px 'Grenze Gotisch',Georgia,serif`; g.save(); g.setTransform(V.dpr,0,0,V.dpr,0,0); let q=Math.min(84,wide*.17); F(q); q*=Math.min(1,(wide-44)/g.measureText(name).width); F(q); g.globalAlpha=Math.min(1,n*2); g.translate(V.w/2,Math.max(V.row+q*1.1,V.h*.17)); g.scale(s,s); g.textAlign='center'; g.lineJoin='round';
      for(const [c,l] of [[INK,.32],['#f8e8c4',.22]]){ g.strokeStyle=c; g.lineWidth=q*l; g.strokeText(name,0,0); } g.fillStyle='#7a1f18'; g.fillText(name,0,0); g.restore(); } } }; } });
const trip=()=>({ kind:'trip', cine:true, word:'', lines:[], feed:[], d:{ book:G.phase, i:S.regionIdx, party:S.towers.slice(0,5), name:S.region.name } });   // to the place you are at now
return { trip, legOf, state, html, paint, focus:s=>KW_BOOKS[s.book].stops[s.at][1]/KW_BOOKS[s.book].h };
})();
