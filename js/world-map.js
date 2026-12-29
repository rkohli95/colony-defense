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
// Books One and Two are the same land. Two goes on down the river, so its sheet is longer and the card scrolls.
const KW_REALM=[[190,330,240],[190,560,230],[210,780,230],[420,250,250],[560,420,260],[560,680,260],[800,290,250],[700,520,220],[760,900,210],[560,920,190],[900,360,190],[690,730,190],[860,960,120],[420,850,200],[660,1070,140],[540,140,255],[960,420,135],[850,580,130]];
const KW_EAST=[[960,660,150]], KW_COAST=[[960,1050,185],[960,850,150]];
const KW_CITIES=[[190,370,'Rimehold',50],[872,360,'Ironmantle',50],[190,770,'Cinderhall',50],[770,1020,'Galemoor',50],[625,686,'Dawnmere',60]];
const KW_BOOKS={
  1:{ h:1330, seen:KW_REALM, opens:{ 1:KW_EAST, 4:KW_COAST },
    stops:[[815,600],[975,660],[372,250],[190,640],[950,1010],[960,850],[872,240],[515,775],[785,760],[404,690]],
    names:[...KW_CITIES,[950,790,'The Hollows',44,1],[900,1185,'Saltwind Coast',44,4]] },
  2:{ h:1900, seen:[...KW_REALM,...KW_EAST,...KW_COAST], opens:{ 5:[[505,1300,190]], 6:[[600,1440,190]], 7:[[270,1450,190]], 8:[[500,1660,220]], 9:[[860,1640,210]] },
    stops:[[525,900],[320,560],[960,850],[322,790],[372,250],[505,1290],[640,1465],[250,1470],[470,1665],[870,1650]],
    names:[...KW_CITIES,[365,1012,'New Dawnmere',42],[950,790,'The Hollows',44],[900,1185,'Saltwind Coast',44],[505,1390,'The Singing Caves',42,5],[640,1530,'The River Temple',42,6],[255,1545,'The Broken Stair',42,7],[380,1735,'The River Mouth',42,8],[870,1727,'The Last House',42,9]] },
  // Book Three has the whole known world on one sheet: the realm small in the east (KW_FAR), the country across the sea, and the Cradle's own continent
  3:{ h:1680, r:185, opens:{ 0:[[720,1010,210]], 7:[[330,960,150]], 8:[[270,640,240],[230,840,170]], 9:[[200,260,270],[470,380,150]] },
    seen:[[560,300,120],[570,620,150],[660,850,150],[1000,170,150],[690,100,150],[690,500,150],[700,700,120],[860,120,190],[880,330,220],[930,560,180]],
    stops:[[720,1010],[710,1260],[720,1500],[440,1520],[150,1510],[160,1280],[440,1280],[200,1050],[270,640],[200,260]],
    names:[[708,158,'Rimehold',38],[978,154,'Ironmantle',38],[702,330,'Cinderhall',38],[898,293,'Dawnmere',44],[951,434,'Galemoor',38],
      [700,1095,'The Cellar Market',42],[715,1345,'The Lost Road',42,1],[725,1585,'The Red Dunes',42,2],[450,1645,"Hangman's Stair",42,3],[180,1595,'The Third Winter',42,4],[165,1365,"Rip's Canyon",42,5],[438,1402,'The House of Hoods',42,6],[215,1135,'The Dry Wells',42,7],[270,725,'The Last Climb',42,8],[205,370,'The Cradle',54,9]] },
};
const KW_FAR=[628,0,.42];   // where the realm of Books One and Two lies on the sheet of Book Three: x, y, scale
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
const DENS=[[172,470,'#4a9ac8'],[962,420,'#a04a52'],[170,870,'#c05a22'],[665,1075,'#6a4aa8'],[655,790,'#d8a22a']];
function realm(c,s){ const two=s.book===2, H=KW_BOOKS[s.book].h;
  ground(c,H,[112,158,82],[[200,330,300,240,[226,240,246]],[190,760,300,240,[176,98,66]],[880,300,300,230,[150,142,150]],[810,980,300,230,[122,108,160]],[610,640,260,220,[176,196,92]],[990,680,200,170,[66,118,66]],...(two?[[505,1330,330,170,[120,128,120]],[260,1470,260,190,[138,118,138]],[640,1460,230,170,[98,150,128]],[560,1720,700,190,[108,132,142]]]:[])]);
  if(!two) water(c,smooth([[-60,1010],[90,1000],[230,1050],[300,1150],[270,1260],[200,1400],[-60,1400]],true),990,360);
  water(c,smooth([[1150,930],[1030,985],[930,1060],[930,1160],[1020,1215],[1150,1240]],true),900,360);
  if(two){ const e=smooth([[-40,1790],[150,1762],[330,1786],[540,1756],[760,1782],[930,1756],[1120,1786]]), ed=new Path2D(e); ed.lineTo(1140,1940); ed.lineTo(-60,1940); ed.closePath(); c.save(); c.clip(ed); c.fillStyle='#0c1030'; c.fillRect(0,1700,W,240); const q=seeded(5); for(let i=0;i<60;i++) disc(c,q()*W,1770+q()*130,1.5+q()*3,'#e8e4ff'); c.restore(); line(c,e,INK,9); }   // where the world stops
  const R='M540,205 C520,300 600,340 560,420 C500,500 404,540 404,680 C404,800 540,830 570,920 C600,1010 490,1080 500,1180 '+(two?'C508,1230 505,1260 505,1290 M505,1350 C505,1420 430,1440 450,1520 C470,1590 560,1610 552,1764':'C508,1250 520,1300 520,1380');
  const arms=['M290,390 C400,392 480,430 552,448','M800,400 C740,410 640,392 566,402','M262,790 C330,780 380,760 414,740','M760,1030 C700,1030 640,960 582,950']; line(c,R,INK,56); for(const d of arms) line(c,d,INK,28); line(c,R,'#2f8aac',42); for(const d of arms) line(c,d,'#2f8aac',16); line(c,R,'#a8e6ea',12,.8);
  peak(c,400,150,.76); peak(c,680,150,.8); peak(c,540,120,1.12,'#8a7a90');
  for(const [x,y,k] of [[60,380,1],[330,350,1],[300,430,.9],[60,240,.9],[95,410,.8],[350,420,.8]]) pine(c,x,y,k,'#5a9aa8');
  for(const [x,y,k] of [[480,500,1.1],[760,560,1],[500,850,1],...(two?[]:[[330,900,1.1],[400,950,1]]),[450,560,.9],[720,430,1]]) oak(c,x,y,k,'#5f8f3c');
  for(const [x,y] of [[905,560],[960,545],[1040,580],[1060,740],[890,740],[1010,770],[1064,660]]) oak(c,x,y,1.3,'#2f6a3c');
  for(const [x,y] of [[60,760],[310,850],[70,620]]){ ink(c,`M${x-30},${y+16} L${x-8},${y-26} L${x+10},${y-26} L${x+32},${y+16}Z`,'#6a3a30',{lw:5,tex:0}); glow(c,x,y-30,40,'#ff8a3a',.9); }
  mounds(c,975,690,'#7a8a4a'); const wall='M826,480 C850,540 812,600 838,672'; line(c,wall,INK,30); line(c,wall,'#b8a8a8',18); for(let i=0;i<5;i++) line(c,`M${818+(i%2)*8},${500+i*38} l22,0`,INK,4,.6);
  city(c,190,300,1,'ice'); city(c,872,290,1,'steel'); city(c,190,700,1,'fire'); city(c,770,950,1,'storm'); if(s.sunk) drowned(c,625,600,1.25); else city(c,625,610,1.25,'light');
  if(s.at>=9||two){ ink(c,'M342,682 Q404,636 466,682 L466,700 Q404,662 342,700Z','#b8a8a8',{lw:5,tex:0}); if(two) line(c,'M398,654 l8,12 l-8,8 l8,12','#2f8aac',18); }
  for(const [x,y,col] of DENS) den(c,x,y,col,s.truth); boat(c,556,430); boat(c,555,890);
  if(two){ for(const [x,k] of [[315,.8],[366,1.1],[417,.8]]) hut(c,x,950,k); mounds(c,960,900,'#8a8494'); boat(c,404,560,0); boat(c,500,1150,0);
    peak(c,380,1290,.8,'#6f7a78',null); peak(c,640,1300,.85,'#6f7a78',null); peak(c,505,1270,1.05,'#7f8a88',null); ink(c,'M462,1344 Q466,1284 505,1282 Q544,1284 548,1344Z','#14202c',{lw:6,tex:0}); glow(c,505,1330,90,'#4ad8d0',.9);
    at(c,690,1440,1.1,()=>{ ink(c,'M-70,20 L-70,8 L70,8 L70,20Z','#c8c4b4',{lw:5,tex:0}); for(const x of [-50,-17,17,50]) ink(c,`M${x-8},8 l0,-56 l16,0 l0,56Z`,'#ece6d4',{lw:4,tex:0}); ink(c,'M-74,-48 L0,-88 L74,-48Z','#5aa49c',{lw:5,tex:0}); });
    at(c,250,1440,1,()=>{ ink(c,'M-100,60 L-100,30 L-60,30 L-60,0 L-20,0 L-20,-30 L20,-30 L20,-62 L70,-62 L104,60Z','#8a7a90',{lw:7,tn:30,box:[-100,-62,204,122]}); line(c,'M-10,-28 l10,22 l-12,16 l10,24','#2a1a34',7); });
    for(const [x,y] of [[430,1560],[520,1600],[590,1650],[470,1610],[545,1700]]) boat(c,x,y,0);
    at(c,975,1610,1.1,()=>{ ink(c,'M-44,20 L-44,-14 L44,-14 L44,20Z','#8a6a4a',{lw:5,tex:0}); ink(c,'M-62,-12 Q0,-84 62,-12Z','#6a4a34',{lw:6,tex:0}); line(c,'M0,-46 l0,32 M-28,-32 l0,18 M28,-32 l0,18',INK,4,.6); ink(c,'M-9,20 l0,-22 l18,0 l0,22Z','#ffd070',{lw:4,tex:0}); }); }
}
function west(c,s){ const H=KW_BOOKS[3].h, sheet=new Path2D('M-20,-20 H1100 V1720 H-20Z'); water(c,sheet,-40,H+80);
  const shore=(d,f)=>{ const p=new Path2D(d); line(c,p,INK,20); line(c,p,'#f0dca0',30); c.save(); c.clip(p); f(); c.restore(); line(c,p,INK,7); };
  // the realm, as the first two books left it
  at(c,KW_FAR[0],KW_FAR[1],KW_FAR[2],()=>shore(smooth([[40,-60],[-10,200],[24,480],[-14,760],[50,1000],[150,1180],[110,1420],[50,1600],[90,1960],[1300,1960],[1300,-60]],true),()=>realm(c,{ book:2, at:9, sunk:true, truth:true })));
  // the country across the sea: no dragon, no city
  shore(smooth([[-80,960],[90,905],[260,930],[420,985],[570,935],[720,905],[830,960],[850,1080],[815,1230],[862,1380],[830,1540],[860,1760],[-80,1760]],true),()=>{
    ground(c,H,[150,158,92],[[710,1260,190,140,[70,112,66]],[720,1500,210,150,[214,142,84]],[440,1520,190,150,[136,120,130]],[150,1510,230,160,[226,236,244]],[160,1280,200,130,[196,112,74]],[440,1270,190,150,[74,60,84]],[200,1040,230,140,[204,176,116]]]);
    city(c,690,965,.72,'port'); hut(c,600,1010,.9); hut(c,560,1050,.8);
    for(const [x,y] of [[620,1220],[660,1185],[740,1180],[795,1220],[610,1280],[640,1300],[790,1290],[700,1210]]) oak(c,x,y,1.3,'#2f6a3c');
    for(const [x,y,k] of [[640,1450,1],[750,1425,1.1],[800,1480,.9],[630,1530,.9],[800,1540,.8]]) at(c,x,y,k,()=>ink(c,'M-70,16 Q-30,-40 6,-34 Q34,-6 74,16Z','#e8b070',{lw:5,tex:0}));
    at(c,430,1500,1.1,()=>{ ink(c,'M-90,60 L-90,-40 L-50,-40 L-50,-10 L-10,-10 L-10,16 L30,16 L30,40 L76,40 L76,60Z','#8a7f8c',{lw:7,tn:30,box:[-90,-40,166,100]}); line(c,'M-72,-40 l0,-50 l40,0 l0,18',INK,8); });
    for(const [x,y,k] of [[50,1480,1.2],[95,1445,1],[215,1450,1.2],[260,1500,1],[75,1535,.9],[240,1545,.9]]) pine(c,x,y,k,'#6aa8b8');
    for(const [x,k] of [[92,-1],[232,1]]) at(c,x,1265,1,()=>ink(c,k<0?'M-50,50 L-44,-50 L10,-50 L26,-10 L14,50Z':'M50,50 L44,-46 L-10,-46 L-24,-6 L-14,50Z','#c0643a',{lw:7,tn:30,box:[-50,-50,100,100]}));
    at(c,440,1240,1,()=>{ ink(c,'M-84,40 L-84,-20 L84,-20 L84,40Z','#4a3c54',{lw:6,tex:0}); for(const [x,h] of [[-70,70],[0,110],[70,70]]){ ink(c,`M${x-18},-10 L${x-18},${-h} L${x},${-h-44} L${x+18},${-h} L${x+18},-10Z`,'#362a42',{lw:6,tex:0}); line(c,`M${x},${-h+6} l0,14`,'#ff8a4a',8); } ink(c,'M-13,40 l0,-34 q13,-16 26,0 l0,34Z','#1a1020',{lw:4,tex:0}); });
    for(const [x,y] of [[130,1010],[285,1020]]) hut(c,x,y,1,'#d8c09a','#8a6a3a'); for(const [x,y] of [[200,995],[90,1065],[310,1080]]) at(c,x,y,.8,()=>{ ink(c,'M-22,20 L-22,0 L22,0 L22,20Z','#a89a90',{lw:5,tex:0}); line(c,'M-18,0 l0,-30 M18,0 l0,-30',INK,6); ink(c,'M-28,-28 L0,-46 L28,-28Z','#7a4a2c',{lw:4,tex:0}); }); });
  // a third land, across more water: the Cradle
  shore(smooth([[-80,-80],[330,-80],[420,60],[440,240],[400,400],[440,560],[400,700],[290,775],[120,760],[-80,790]],true),()=>{
    ground(c,820,[150,158,92],[[270,640,230,170,[150,144,158]],[200,250,300,230,[236,188,112]]]);
    peak(c,180,645,.75); peak(c,362,640,.75); peak(c,270,600,1,'#8a7a90');
    at(c,-15,40,1,()=>{ ink(c,smooth([[70,190],[130,130],[230,120],[330,150],[370,220],[310,280],[190,290],[90,250]],true),'#f0b868',{lw:8,tex:0}); glow(c,215,210,170,'#ffe08a',.8);
      for(const [x,y,r] of [[105,190,-.4],[160,155,-.2],[275,155,.2],[330,195,.4]]){ c.save(); c.translate(x,y); c.rotate(r); ink(c,'M-15,34 Q-20,-24 4,-66 Q22,-20 15,34Z','#efe4cc',{lw:6,tex:0}); c.restore(); } }); });
  boat(c,540,420); boat(c,560,760); boat(c,905,960); boat(c,240,850); }
// ---- clouds ----
const PUFFS={};
const puffs=H=>PUFFS[H]||=(()=>{ const q=seeded(12), L=[]; for(let y=-20;y<H+90;y+=58) for(let x=-30;x<W+80;x+=84) L.push([x+(q()-.5)*50,y+(q()-.5)*26,62+q()*34,q()]); return L.sort((a,b)=>a[1]-b[1]); })();
const seen=(book,at)=>{ const B=KW_BOOKS[book], L=[...B.seen]; for(let i=0;i<=at;i++) L.push([...B.stops[i],B.r||130],...(B.opens[i]||[])); return L; };
const hidden=(L,x,y)=>L.every(([a,b,r])=>(x-a)**2+(y-b)**2>(r*.86+34)**2);
// k = 0 to 1: how far the clouds over what opened last have gone
function clouds(c,book,at,k=1){ const H=KW_BOOKS[book].h, now=seen(book,at), was=k<1&&at?seen(book,at-1):now, [sx,sy]=KW_BOOKS[book].stops[at], L=[];
  for(const [x,y,r,q] of puffs(H)){ if(hidden(now,x,y)) L.push([x,y,r,q]); else if(k<1&&hidden(was,x,y)){ const e=clamp(k*1.3-q*.3), a=Math.atan2(y-sy,x-sx), z=r*(1-e*e); if(z>4) L.push([x+Math.cos(a)*e*150,y+Math.sin(a)*e*110,z,1]); } }
  const lay=(dx,dy,col,g,fx=1.18,fy=.82)=>{ c.fillStyle=col; c.beginPath(); for(const [x,y,r] of L){ const w=r*fx+g; c.moveTo(x+dx+w,y+dy); c.ellipse(x+dx,y+dy,w,r*fy+g,0,0,6.2832); } c.fill(); };
  c.save(); c.globalAlpha=.3; lay(14,52,'#1a2a4a',0,1.2,.8); c.restore(); lay(0,0,INK,7); lay(0,0,'#a8b4d4',0);
  for(const [x,y,r] of L){ c.fillStyle='#c4cce4'; c.beginPath(); c.ellipse(x,y,r*1.12,r*.74,0,0,7); c.fill(); c.fillStyle='#f4f2f6'; c.beginPath(); c.ellipse(x-6,y-9,r*1.02,r*.62,0,0,7); c.fill(); }
  for(const [x,y,r,q] of L) if(q<.13) line(c,`M${x-r*.5},${y+4} q${r*.25},${r*.28} ${r*.5},0 q${r*.2},${r*.2} ${r*.42},-4`,'#8a96bc',6,.75); }
// ---- the svg on top: road, names, flags, and you ----
const leg=([a,b],[x,y])=>`M${a} ${b}Q${(a+x)/2+(y-b)*.12} ${(b+y)/2-(x-a)*.12} ${x} ${y}`;
function over(s){ const B=KW_BOOKS[s.book], pts=B.stops.slice(0,s.at+1); let o='';
  pts.forEach((p,i)=>{ if(!i) return; const old=i<s.at, d=leg(pts[i-1],p); o+=`<g fill="none" stroke-linecap="round"${old?' opacity=".6"':''}><path d="${d}" stroke="#fff3d6" stroke-width="${old?11:20}"${old?' opacity=".6"':''}/><path d="${d}" stroke="#b5301f" stroke-width="${old?8:13}" stroke-dasharray="3 25"/></g>`; });
  for(const [x,y,t,z,from] of B.names) if((from||0)<=s.at) o+=`<text x="${x}" y="${y}" style="font-size:${z}px">${t}</text>`;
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
function land(s,q){ const key=[s.book,s.book===1?+(s.at>=9):1,+s.sunk,+s.truth,q].join(); if(art?.key!==key){ const c=cv(W,KW_BOOKS[s.book].h,q); (s.book===3?west:realm)(c,s); art={ key, c }; } return art.c.canvas; }
// s = where the story is: { book, at: the last place that can be reached, you, sunk, truth, stars[], laurel[], face }
function state(){ const book=G.phase, done=S.state==='cleared'||S.state==='world', you=S.regionIdx, at=Math.min(9,S.state==='cleared'?you+1:you), star=i=>P.stars[`${phaseKey()}:${i}`]||0, best=[...S.towers].sort((a,b)=>b.rank-a.rank||b.level-a.level)[0], n=[...Array(10).keys()];
  const face=best?portraitSVG(best,true).replace('<svg','<svg x="-52" y="-166" width="104" height="104" stroke="none"'):icAt('flag',0,-112,70);
  return { book, at, you, sunk:book>1||at===9, truth:book>1||at>=7, stars:n.map(star), laurel:n.map(i=>!!P.laurels[`${phaseKey()}:${i}`]), face, open:done&&at>you }; }
const html=s=>`<div class="kw" style="aspect-ratio:${W}/${KW_BOOKS[s.book].h}"><canvas></canvas><svg viewBox="0 0 ${W} ${KW_BOOKS[s.book].h}" class="wm">${over(s)}</svg></div>`;
function paint(box,s){ const cvs=box.querySelector('canvas'), H=KW_BOOKS[s.book].h, q=clamp(Math.ceil(box.clientWidth*(window.devicePixelRatio||1)/W*10)/10,.5,1.2), me=++run; cvs.width=Math.ceil(W*q); cvs.height=Math.ceil(H*q); const c=cvs.getContext('2d');
  const draw=k=>{ c.setTransform(1,0,0,1,0,0); c.drawImage(land(s,q),0,0); c.scale(q,q); clouds(c,s.book,s.at,k); };
  const id=s.book+':'+s.at; if(!s.open||shown===id||reducedMotion()){ if(s.open) shown=id; return draw(1); }
  shown=id; draw(0); let t0=0; const step=t=>{ if(me!==run||!cvs.isConnected) return; t0||=t+350; const k=clamp((t-t0)/1500); draw(k); if(k<1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
return { state, html, paint, focus:s=>KW_BOOKS[s.book].stops[s.at][1]/KW_BOOKS[s.book].h };
})();
