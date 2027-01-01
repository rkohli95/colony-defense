// Warden's Watch: the tavern home screen.
// ===================== TAVERN (HOME SCREEN) =====================
// The home screen is a tavern interior in the map's ink-outlined cartoon style. Static parts (walls, beams,
// hearth stones, window, quest board, floor, rug, barrels) are painted once into an offscreen canvas;
// the fire, candles, lanterns, hanging sign, moonlight motes, Ravi's pets and the party at the table animate per frame.
// The scene is H tall and fits the screen height; it runs past x 0..W so wide screens see more wall
// instead of a letterbox. Keep anything important inside x 75..405 (what a phone shows).
const TAVERN_ART = {
  wall:['#7a4e2c','#6c4326','#84552f','#734a29'], wainscot:'#4f2f19', beam:'#5a3820', ceiling:'#24150b',
  stone:['#8d8478','#7d7568','#9a9185','#857d71','#918878'], soot:'#1a0e08',
  floorTop:'#6a4325', floorBottom:'#2e1c0f', rug:'#8e2f2a', rugTrim:'#e0b552', table:'#8a5a30', tableDark:'#5e3b1e',
  sky:['#141b40','#33427e'], hills:'#0f1430', fire:['#ff6a1a','#ffb02e','#fff1a8'], lamp:'#ffcf6a', parchment:'#f2e2b8',
  sign:'Warden\'s Watch', plank:'Tavern & Quest Hall',
};
// Who sits at the table while the player has no heroes at all (seat order: back left, back right, front left, front right).
const TAVERN_PATRONS = [ {sp:'elf',cls:['wizard']}, {sp:'dwarf',cls:['cleric']}, {sp:'human',cls:['fighter']}, {sp:'halfling',cls:['druid']} ];
const TAVERN_SEATS = [ {x:202,y:490,face:1}, {x:282,y:492,face:-1}, {x:142,y:552,face:1}, {x:342,y:552,face:-1} ];
// The player's heroes at the table: the strongest (by DPS) take the front seats, power sets their size (species doesn't),
// and a nameplate gives name, level and DPS with one gem per class. The strongest hero's plate is gold.
// The renown pennant stands on the plate's outer corner and flies inward, so it never covers a pet.
const TAVERN_POWER = {
  seats:[2,3,0,1],          // TAVERN_SEATS index per power rank, strongest first
  size:[1,1.24],            // figure scale at 0 DPS and at the strongest hero's DPS
  plate:{ w:96, h:33, below:4, above:46 },   // below the feet (front seats); above the feet x figure size (back seats)
  wood:'#3a2415', text:'#f4e2b8', trim:'#8a6a3c', gold:'#f0c552', goldText:'#2a180a', goldTrim:'#fff0b0',
};
// Ravi's pets, lying down in the tavern: one row per pet, in PET_SPOTS order.
//   kind 'cat' | 'dog', pose 'curl' (tucked up) | 'sprawl' (head on paws), coat, belly (chest and paws), mark (stripes or sheen),
//   stripes, curly (wool coat, floppy ears, topknot), tailTip, chin, bridge (nose bridge), nose, earNotch (a clip out of the outer edge of the ear on the right), tongue,
//   eyes (colour; peeks now and then, asleep without it), collar, tag, harness, size (1 = average)
const HOME_PETS = [
  { kind:'cat', pose:'curl', coat:'#2d2a30', belly:'#2d2a30', mark:'#57525e', nose:'#5a4a50', eyes:'#e8b23c', tongue:'#e58a94' },
  { kind:'cat', pose:'sprawl', coat:'#8f8779', belly:'#b3a998', mark:'#38332f', stripes:true, tailTip:'#26221f', chin:'#f4efe4', bridge:'#c98a4c', nose:'#b5654a', earNotch:true, collar:'#5b3a78', tag:'#c9a03c' },
  { kind:'dog', pose:'sprawl', coat:'#312e33', belly:'#3a363d', curly:true, nose:'#121013', harness:'#c2ad92' },
];
const PET_SPOTS = [ {x:77,y:483,s:0.88,face:1}, {x:412,y:496,s:0.8,face:1}, {x:243,y:580,s:0.92,face:-1} ];   // by the fire, by the barrels, on the rug
const TAVERN_RUMORS = [
  '"Pull up a stool, warden. The realm needs you."',
  '"They say the Restless Dead hate the light of a cleric."',
  '"Dragon Cult fanatics shrug off fire. Bring frost."',
  '"Two heroes, one purpose. Ever tried a multiclass?"',
  '"Goblins come in swarms. Splash them, I say."',
  '"Frostpeak Pass is slick this time of year. Enemies move fast there."',
  '"The fog on the Shadowcursed Moor shortens every bow."',
  '"They say past the Emberforge you can smell the sea."',
  '"Nobody has come back from the Obsidian Citadel. Well, nobody who tips."',
  '"Shields? A dwarf\'s axe or a bolt of lightning cracks them quick."',
  '"Winged things fly straight over the road. Elves love a sky full of targets."',
  '"Some foes walk unseen. Elves spot them, and so does anyone near a cleric."',
];

const TAVERN_FOLD = 610;   // world y of the lowest art that must stay above the home menu (the front nameplates)
const TAVERN_SIGN = 88;    // world y of the top of the name sign, which stays below the greeting
const hcv=$('hcv'); let hctx=hcv.getContext('2d');
const home={ view:{s:1,ox:0,oy:0,dpr:1}, layer:null, key:'', motes:[], embers:[], party:[], t:0, last:0 };
function resizeHome(){
  const r=hcv.getBoundingClientRect(), dpr=window.devicePixelRatio||1;
  hcv.width=Math.round(r.width*dpr); hcv.height=Math.round(r.height*dpr);
  // fit the scene between the barkeep's words at the top and the menu (its fade may overlap the floor): the sign, the party and the pets stay in view
  const menu=$('homeUi').getBoundingClientRect().height-22, room=Math.max(r.height*0.45,r.height-menu), top=$('hGreet').getBoundingClientRect().bottom-r.top+4;
  const s=Math.min(r.height/H, room/TAVERN_FOLD, (room-top)/(TAVERN_FOLD-TAVERN_SIGN));
  home.view={s, ox:(r.width-W*s)/2, oy:Math.max(0,top-TAVERN_SIGN*s), dpr, w:r.width}; placeHistory(); placeQuests();
}
function withCtx(c, fn){ const main=ctx; ctx=c; try{ fn(); } finally{ ctx=main; } }   // reuse the map helpers on another canvas

// ---- static layer, repainted only when the visible area or pixel density changes ----
function tavernLayer(){
  const V=home.view, x0=Math.max(-W/2,Math.floor(-V.ox/V.s)), x1=Math.min(W*1.5,Math.ceil((V.w-V.ox)/V.s)), k=Math.min(3,V.s*V.dpr);
  const key=`${x0},${x1},${k.toFixed(2)},${!!home.quests}`;
  if(home.key===key) return home.layer;
  const c=document.createElement('canvas'); c.width=Math.max(1,Math.ceil((x1-x0)*k)); c.height=Math.ceil(H*k);
  const g=c.getContext('2d'); g.scale(k,k); g.translate(-x0,0);
  withCtx(g,()=>paintTavern(x0,x1));
  home.layer={c,x0,x1}; home.key=key; return home.layer;
}
function paintTavern(x0,x1){
  const A=TAVERN_ART, R=rng(4242);
  ctx.lineCap='round'; ctx.lineJoin='round';
  // back wall: vertical planks with grain and nails
  for(let x=Math.floor(x0/38)*38, i=0; x<x1; x+=38, i++){
    ctx.fillStyle=A.wall[(i+100)%A.wall.length]; ctx.fillRect(x,40,38,340);
    ctx.strokeStyle='rgba(40,20,8,0.35)'; ctx.lineWidth=1;
    for(let g=0;g<3;g++){ const gx=x+7+g*11+R()*4; ctx.beginPath(); ctx.moveTo(gx,70+R()*60); ctx.quadraticCurveTo(gx+R()*6-3,200,gx+R()*4-2,300+R()*70); ctx.stroke(); }
    if(R()<0.5){ ell(x+12+R()*14,120+R()*220,3,5); ctx.fillStyle='rgba(40,20,8,0.4)'; ctx.fill(); }   // knot
    ctx.strokeStyle=MAP_INK; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x,62); ctx.lineTo(x,380); ctx.stroke();
    ctx.fillStyle='#2a1a10'; circle(x+19,76,1.6); ctx.fill(); circle(x+19,366,1.6); ctx.fill();
  }
  // wainscot and rail
  for(let y=380;y<450;y+=17.5){ ctx.fillStyle=y%35<17?A.wainscot:shade(A.wainscot,0.08); ctx.fillRect(x0,y,x1-x0,17.5);
    ctx.strokeStyle=MAP_INK; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(x0,y); ctx.lineTo(x1,y); ctx.stroke(); }
  ctx.beginPath(); ctx.rect(x0-2,374,x1-x0+4,11); inked(A.beam,2);
  ctx.fillStyle='rgba(255,220,160,0.18)'; ctx.fillRect(x0,375,x1-x0,2);
  // ceiling, joists and the main beam
  ctx.fillStyle=A.ceiling; ctx.fillRect(x0,0,x1-x0,42);
  for(let x=Math.floor(x0/96)*96+20; x<x1; x+=96){ ctx.beginPath(); ctx.rect(x,0,24,42); inked(shade(A.beam,-0.15),2); }
  ctx.beginPath(); ctx.rect(x0-2,38,x1-x0+4,26); inked(A.beam,2.5);
  ctx.fillStyle='rgba(255,220,160,0.16)'; ctx.fillRect(x0,40,x1-x0,3); ctx.fillStyle='rgba(0,0,0,0.25)'; ctx.fillRect(x0,56,x1-x0,7);
  // timber posts with braces (only seen on wide screens)
  for(const px of [-60,4,450,514]){ if(px+26<x0||px>x1) continue;
    ctx.beginPath(); ctx.rect(px,62,26,388); inked(A.beam,2.5); ctx.fillStyle='rgba(255,220,160,0.12)'; ctx.fillRect(px+3,64,3,384);
    const d=px<W/2?1:-1, bx=d>0?px+26:px; ctx.beginPath(); ctx.moveTo(bx,120); ctx.lineTo(bx+d*46,64); ctx.lineTo(bx+d*62,64); ctx.lineTo(bx,140); ctx.closePath(); inked(A.beam,2); }

  paintWindow(A,R); paintHearth(A,R); paintBoard(A);

  // floor: planks converging on a vanishing point, then the rug and barrels
  const fg=ctx.createLinearGradient(0,450,0,H); fg.addColorStop(0,A.floorTop); fg.addColorStop(1,A.floorBottom);
  ctx.fillStyle=fg; ctx.fillRect(x0,450,x1-x0,H-450);
  ctx.fillStyle='rgba(0,0,0,0.35)'; ctx.fillRect(x0,450,x1-x0,6);
  const vx=W/2, vy=180, at=(xi,y)=>vx+(xi-vx)*(y-vy)/(450-vy);
  ctx.strokeStyle='rgba(26,14,6,0.7)'; ctx.lineWidth=1.6;
  for(let xi=Math.floor((x0-400)/34)*34; xi<x1+400; xi+=34){ ctx.beginPath(); ctx.moveTo(at(xi,450),450); ctx.lineTo(at(xi,H),H); ctx.stroke();
    for(let n=0;n<2;n++){ const y=470+R()*240, a=at(xi,y), b=at(xi+34,y); ctx.beginPath(); ctx.moveTo(a,y); ctx.lineTo(b,y); ctx.stroke(); } }
  ell(241,548,178,56); inked(A.rug,2.5);
  ctx.strokeStyle=A.rugTrim; ctx.lineWidth=3; ell(241,548,160,48); ctx.stroke(); ctx.lineWidth=1.4; ell(241,548,140,40); ctx.stroke();
  ctx.fillStyle=A.rugTrim; for(let i=0;i<16;i++){ const a=i/16*Math.PI*2; star5(241+Math.cos(a)*150,548+Math.sin(a)*44,3.2,A.rugTrim); }
  for(let i=0;i<40;i++){ const a=i/40*Math.PI*2; ctx.strokeStyle=A.rugTrim; ctx.lineWidth=1.5; ctx.beginPath();
    ctx.moveTo(241+Math.cos(a)*178,548+Math.sin(a)*56); ctx.lineTo(241+Math.cos(a)*186,548+Math.sin(a)*60); ctx.stroke(); }   // fringe
  paintBarrel(406,404,1); paintBarrel(452,420,1.1); paintBarrel(-6,430,1);
}
function paintWindow(A,R){
  const arch=()=>{ ctx.beginPath(); ctx.moveTo(198,318); ctx.lineTo(198,262); ctx.arc(240,262,42,Math.PI,0); ctx.lineTo(282,318); ctx.closePath(); };
  const sky=ctx.createLinearGradient(0,220,0,318); sky.addColorStop(0,A.sky[0]); sky.addColorStop(1,A.sky[1]);
  arch(); ctx.fillStyle=sky; ctx.fill();
  ctx.save(); arch(); ctx.clip();
  ctx.fillStyle='#fff6d8'; for(let i=0;i<14;i++){ circle(200+R()*80,224+R()*60,R()*1.1+0.4); ctx.fill(); }
  ctx.fillStyle='rgba(255,244,200,0.25)'; circle(262,250,18); ctx.fill(); circle(262,250,11); inked('#fff2c2',1.4);
  ctx.fillStyle='rgba(180,160,110,0.45)'; circle(259,247,2.4); ctx.fill(); circle(266,254,1.6); ctx.fill();
  ctx.beginPath(); ctx.moveTo(196,300); ctx.quadraticCurveTo(220,282,244,296); ctx.quadraticCurveTo(264,286,284,294); ctx.lineTo(284,320); ctx.lineTo(196,320); ctx.closePath(); ctx.fillStyle=A.hills; ctx.fill();
  ctx.fillStyle=A.hills; ctx.fillRect(220,268,9,24); for(let i=0;i<3;i++) ctx.fillRect(219+i*4,264,3,5);   // the distant watchtower
  ctx.fillStyle='#ffd27a'; ctx.fillRect(223,274,3,4);
  ctx.restore();
  ctx.strokeStyle=MAP_INK; ctx.lineWidth=6; ctx.beginPath(); ctx.moveTo(240,220); ctx.lineTo(240,318); ctx.moveTo(198,270); ctx.lineTo(282,270); ctx.stroke();
  ctx.strokeStyle=A.beam; ctx.lineWidth=3; ctx.stroke();
  arch(); ctx.strokeStyle=MAP_INK; ctx.lineWidth=13; ctx.stroke(); ctx.strokeStyle=A.beam; ctx.lineWidth=9; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(186,316,108,11,3); inked(A.beam,2);
  ctx.beginPath(); ctx.moveTo(268,316); ctx.lineTo(266,302); ctx.lineTo(280,302); ctx.lineTo(278,316); ctx.closePath(); inked('#a8583a',1.5);   // potted herb
  for(const a of [-0.5,0,0.5]){ ell(273+Math.sin(a)*7,296-Math.cos(a)*4,2.6,4.5,a); inked('#5f9a3c',1.1); }
}
function paintHearth(A,R){
  const stones=(xa,xb,ya,yb)=>{ ctx.fillStyle=shade(A.stone[1],-0.25); ctx.fillRect(xa,ya,xb-xa,yb-ya);
    for(let y=ya,row=0;y<yb;y+=16,row++){ let x=xa-(row%2?12:0);
      while(x<xb){ const w=20+R()*16, l=Math.max(xa,x)+1.2, r=Math.min(xb,x+w)-1.2;
        if(r-l>4){ ctx.beginPath(); ctx.roundRect(l,y+1.2,r-l,Math.min(16,yb-y)-2.4,4); inked(pick(A.stone),1.5);
          ctx.fillStyle='rgba(255,255,255,0.12)'; ctx.fillRect(l+3,y+3,r-l-6,2); }
        x+=w; } } };
  stones(62,168,62,230);
  ctx.strokeStyle=MAP_INK; ctx.lineWidth=2.5; ctx.strokeRect(62,62,106,168);
  stones(42,188,244,452); ctx.strokeRect(42,244,146,208);
  // firebox opening with an arch of keystones
  const open=()=>{ ctx.beginPath(); ctx.moveTo(74,452); ctx.lineTo(74,336); ctx.arc(115,336,41,Math.PI,0); ctx.lineTo(156,452); };
  open(); ctx.closePath(); ctx.fillStyle=A.soot; ctx.fill();
  const sg=ctx.createRadialGradient(115,440,10,115,400,90); sg.addColorStop(0,'rgba(120,50,20,0.7)'); sg.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=sg; open(); ctx.closePath(); ctx.fill();
  open(); ctx.strokeStyle=MAP_INK; ctx.lineWidth=15; ctx.stroke(); ctx.strokeStyle=A.stone[2]; ctx.lineWidth=11; ctx.stroke();
  ctx.strokeStyle=MAP_INK; ctx.lineWidth=1.5; for(let i=0;i<=8;i++){ const a=Math.PI+i*Math.PI/8;
    ctx.beginPath(); ctx.moveTo(115+Math.cos(a)*35,336+Math.sin(a)*35); ctx.lineTo(115+Math.cos(a)*47,336+Math.sin(a)*47); ctx.stroke(); }
  // andirons and logs
  ctx.fillStyle='#2a2420'; ctx.fillRect(86,434,5,16); ctx.fillRect(139,434,5,16);
  for(const [lx,ly,lw] of [[84,438,62],[92,430,48]]){ ctx.beginPath(); ctx.roundRect(lx,ly,lw,10,5); inked('#6b4423',1.6); ell(lx+lw-3,ly+5,3.5,5); inked('#c08a52',1.2); }
  // hearthstone slab, mantel with corbels and its clutter
  ctx.beginPath(); ctx.rect(30,450,170,14); inked(A.stone[0],2);
  for(const cx of [40,180]){ ctx.beginPath(); ctx.moveTo(cx,244); ctx.lineTo(cx+10,244); ctx.lineTo(cx+5,262); ctx.closePath(); inked(A.beam,1.6); }
  ctx.beginPath(); ctx.rect(30,228,170,16); inked(A.beam,2.2); ctx.fillStyle='rgba(255,220,160,0.2)'; ctx.fillRect(32,230,166,2);
  paintMug(56,228,1); paintMug(76,228,0.9);
  ctx.beginPath(); ctx.moveTo(170,228); ctx.lineTo(170,214); ctx.quadraticCurveTo(170,206,175,204); ctx.lineTo(175,196); ctx.lineTo(180,196); ctx.lineTo(180,204); ctx.quadraticCurveTo(185,206,185,214); ctx.lineTo(185,228); ctx.closePath(); inked('#3f7a5a',1.5);   // potion
  ctx.fillStyle='rgba(255,255,255,0.35)'; ctx.fillRect(173,212,2,10);
  ctx.beginPath(); ctx.roundRect(110,224,18,5,2); inked('#b8925a',1.3); ctx.beginPath(); ctx.roundRect(115,208,8,17,2); inked('#f4ead2',1.3);   // candle
}
function paintBoard(A){
  ctx.beginPath(); ctx.roundRect(300,206,104,126,4); inked(A.beam,2.5);
  ctx.beginPath(); ctx.rect(308,214,88,110); inked('#b98a52',1.6);
  ctx.fillStyle='rgba(90,55,25,0.35)'; for(let i=0;i<60;i++){ circle(310+((i*37)%84),216+((i*53)%106),0.9); ctx.fill(); }
  ctx.beginPath(); ctx.roundRect(322,194,60,18,3); inked(A.beam,2);
  ctx.textAlign='center'; ctx.font='900 11px Georgia'; ctx.fillStyle='#ffd27a'; ctx.fillText('QUESTS',352,207);
  if(home.quests) return void(ctx.textAlign='left');   // the slips of this campaign are drawn by drawQuests()
  const note=(x,y,w,h,rot,fn)=>{ ctx.save(); ctx.translate(x,y); ctx.rotate(rot);
    ctx.fillStyle='rgba(0,0,0,0.25)'; ctx.fillRect(-w/2+2,-h/2+3,w,h);
    ctx.beginPath(); ctx.moveTo(-w/2,-h/2); ctx.lineTo(w/2,-h/2); ctx.lineTo(w/2,h/2-3); ctx.lineTo(w/2-5,h/2); ctx.lineTo(-w/2,h/2); ctx.closePath(); inked(A.parchment,1.4);
    fn(w,h); circle(0,-h/2+4,2.6); inked('#c0392b',1); ctx.restore(); };
  const lines=(x,y,w,n)=>{ ctx.strokeStyle='rgba(60,36,20,0.6)'; ctx.lineWidth=1; for(let i=0;i<n;i++){ ctx.beginPath(); ctx.moveTo(x,y+i*4); ctx.lineTo(x+w*(i%2?0.7:1),y+i*4); ctx.stroke(); } };
  note(330,252,36,46,-0.08,(w,h)=>{ ctx.fillStyle='#7a2e12'; ctx.font='900 6.5px Georgia'; ctx.fillText('WANTED',0,-11);
    circle(0,1,7); inked('#7fae4a',1.2); for(const s of [-1,1]){ ctx.beginPath(); ctx.moveTo(s*6,-1); ctx.lineTo(s*12,-5); ctx.lineTo(s*6,3); ctx.closePath(); inked('#7fae4a',1.1); }
    ctx.fillStyle=MAP_INK; circle(-2.5,0,1); ctx.fill(); circle(2.5,0,1); ctx.fill(); lines(-12,13,24,2); });
  note(374,246,30,38,0.1,(w,h)=>{ circle(0,-4,6); inked('#efe8d6',1.1); ctx.fillStyle=MAP_INK; circle(-2.2,-4.5,1.4); ctx.fill(); circle(2.2,-4.5,1.4); ctx.fill(); ctx.fillRect(-2,0,4,3); lines(-10,8,20,2); });
  note(350,298,50,30,-0.03,(w,h)=>{ ctx.setLineDash([2,2]); ctx.strokeStyle='#7a2e12'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(-19,6); ctx.quadraticCurveTo(-6,-10,8,2); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle='#c0392b'; ctx.lineWidth=1.8; ctx.beginPath(); ctx.moveTo(8,-1); ctx.lineTo(14,5); ctx.moveTo(14,-1); ctx.lineTo(8,5); ctx.stroke(); });
  ctx.textAlign='left';
}
function paintMug(x,y,s){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  ctx.beginPath(); ctx.arc(7,-8,4,-1.4,1.4); ctx.strokeStyle=MAP_INK; ctx.lineWidth=3.4; ctx.stroke(); ctx.strokeStyle='#c9a36a'; ctx.lineWidth=1.6; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-6,-15,13,15,2); inked('#b98a4e',1.6); ctx.fillStyle='#7a5230'; ctx.fillRect(-6,-6,13,2);
  ell(0.5,-15.5,7.5,3); inked('#fff6dc',1.3); ctx.restore(); }
function paintBarrel(x,y,s){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  ctx.fillStyle='rgba(0,0,0,0.3)'; ell(0,50,30,7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-22,0); ctx.quadraticCurveTo(-30,25,-22,50); ctx.lineTo(22,50); ctx.quadraticCurveTo(30,25,22,0); ctx.closePath(); inked('#8a5a30',2.2);
  ctx.strokeStyle='rgba(40,20,8,0.5)'; ctx.lineWidth=1.2; for(const sx of [-11,0,11]){ ctx.beginPath(); ctx.moveTo(sx,2); ctx.quadraticCurveTo(sx*1.35,25,sx,48); ctx.stroke(); }
  for(const hy of [9,41]){ ctx.beginPath(); ctx.moveTo(-26,hy); ctx.quadraticCurveTo(0,hy+4,26,hy); ctx.strokeStyle=MAP_INK; ctx.lineWidth=5; ctx.stroke(); ctx.strokeStyle='#5a5550'; ctx.lineWidth=3; ctx.stroke(); }
  ell(0,0,22,6); inked('#a06a38',2); ctx.restore(); }

// ---- animated parts ----
function drawPets(t,front){   // front: the ones nearer than the table, drawn over the party
  HOME_PETS.slice(0,PET_SPOTS.length).forEach((p,i)=>{ const q=PET_SPOTS[i]; if((q.y>560)!==front) return;
    const k=q.s*(p.size||1); ctx.save(); ctx.translate(q.x,q.y); ctx.scale(k*q.face,k); drawPet(p,reducedMotion()?0:t+i*1.9); ctx.restore(); });
  if(!front && P.tales.hatchling) drawHatchling(reducedMotion()?0:t);   // it came home with you
}
function drawHatchling(t){   // the little dragon of The Hatchling, asleep by the hearth with its tail round its feet
  const b=Math.sin(t*1.4)*0.7, red='#c8452e', dark='#8f2a1e', belly='#f0b46a'; ctx.save(); ctx.translate(146,474); ctx.scale(0.72,0.72);
  ctx.fillStyle='rgba(0,0,0,0.3)'; ell(2,10,33,6); ctx.fill();
  const tail=()=>{ ctx.beginPath(); ctx.moveTo(22,2); ctx.quadraticCurveTo(38,10,20,12); ctx.quadraticCurveTo(4,14,-4,10); }; ctx.lineCap='round';
  tail(); ctx.strokeStyle=MAP_INK; ctx.lineWidth=9; ctx.stroke(); tail(); ctx.strokeStyle=red; ctx.lineWidth=5.5; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-3,6); ctx.lineTo(-11,10); ctx.lineTo(-4,14); ctx.closePath(); inked(dark,1.6);
  ctx.beginPath(); ctx.ellipse(4,-2-b/2,22,12+b/2,0,0,Math.PI*2); inked(red,2.2); ctx.beginPath(); ctx.ellipse(-4,4,12,5,0.1,0,Math.PI*2); ctx.fillStyle=belly; ctx.fill();
  for(const [x,y] of [[-4,-13],[4,-15],[12,-13.5],[19,-9.5]]){ ctx.beginPath(); ctx.moveTo(x-3.5,y+1-b); ctx.lineTo(x+1,y-6-b); ctx.lineTo(x+4,y+2-b); ctx.closePath(); inked(belly,1.4); }
  ctx.beginPath(); ctx.moveTo(4,-6-b); ctx.lineTo(12,-20-b*2); ctx.lineTo(17,-11-b); ctx.lineTo(25,-13-b*2); ctx.lineTo(22,-1); ctx.quadraticCurveTo(13,4,4,-6-b); ctx.closePath(); inked(dark,2);   // folded wing
  ctx.translate(-20,1+b*0.4); for(const s of [-1,1]){ ctx.beginPath(); ctx.moveTo(2+s*4,-7); ctx.quadraticCurveTo(5+s*8,-15,11+s*5,-15); ctx.lineTo(5+s*6,-5); ctx.closePath(); inked(belly,1.4); }
  ctx.beginPath(); ctx.ellipse(0,0,11.5,9,0,0,Math.PI*2); inked(red,2.2); ctx.beginPath(); ctx.ellipse(-8,3.5,7.5,5,0,0,Math.PI*2); inked(red,1.8);
  ctx.fillStyle=MAP_INK; ell(-12.5,2,1,0.8); ctx.fill(); ell(-9,1.6,1,0.8); ctx.fill(); ctx.strokeStyle=MAP_INK; ctx.lineWidth=1.6; ctx.beginPath(); ctx.arc(-1,-2,2.6,0.2,Math.PI-0.2); ctx.stroke(); ctx.beginPath(); ctx.arc(6,-2.4,2.2,0.2,Math.PI-0.2); ctx.stroke();
  if(t){ const p=(t*0.35)%1; ctx.globalAlpha=(1-p)*0.6; ctx.fillStyle='#d8cfc4'; ell(-14-p*5,-2-p*17,1.6+p*3,1.4+p*2.6); ctx.fill(); }   // a thread of smoke with every breath
  ctx.restore();
}
function drawPet(p,t){   // lying down, head to the left, resting on y=10
  const curl=p.pose==='curl', b=Math.sin(t*1.6)*0.6, twitch=Math.max(0,Math.sin(t*0.9)-0.96)*25*Math.sin(t*22);   // breathing, and now and then an ear flicks
  const line=(col,w)=>{ ctx.strokeStyle=MAP_INK; ctx.lineWidth=w+3; ctx.stroke(); ctx.strokeStyle=col; ctx.lineWidth=w; ctx.stroke(); };
  const wool=(blobs,col)=>{ const path=()=>{ ctx.beginPath(); for(const [x,y,r] of blobs){ ctx.moveTo(x+r,y); ctx.arc(x,y,r,0,Math.PI*2); } };   // one outline around many curls
    path(); ctx.strokeStyle=MAP_INK; ctx.lineWidth=4; ctx.stroke(); ctx.fillStyle=col; ctx.fill(); };
  ctx.fillStyle='rgba(0,0,0,0.3)'; ell(0,9,34,6); ctx.fill();
  const tail=()=>{ if(p.curly) return wool([[28,2,4],[32,-1+b,4.5],[35,-5+b,4]],p.coat);
    const path=()=>{ ctx.beginPath(); if(curl){ ctx.moveTo(23,3); ctx.quadraticCurveTo(29,12,12,11); ctx.quadraticCurveTo(0,12,-6,9); } else { ctx.moveTo(24,5); ctx.quadraticCurveTo(36,10,40,1+b); } };
    path(); line(p.coat,5);
    if(p.tailTip){ ctx.save(); ctx.beginPath(); ctx.rect(curl?-14:34,-10,curl?14:16,30); ctx.clip(); path(); ctx.strokeStyle=p.tailTip; ctx.lineWidth=5; ctx.stroke(); ctx.restore(); } };
  const body=()=>{ ctx.beginPath();
    if(curl) ctx.ellipse(3,-1-b/2,24,12+b/2,0,0,Math.PI*2);
    else { ctx.moveTo(-15,9); ctx.bezierCurveTo(-21,-6,-9,-12-b,4,-11-b); ctx.bezierCurveTo(19,-13-b,29,-6,28,5); ctx.quadraticCurveTo(28,10,22,10); ctx.closePath(); } };
  if(!curl) tail();
  if(p.curly) wool([[-12,-3,7],[-4,-6-b,6.5],[4,-7-b,6.5],[12,-6-b,6.5],[19,-3-b/2,6.5],[23,3,6.5],[-8,4,6],[4,3,7],[14,3,7]],p.coat);
  else { body(); ctx.fillStyle=p.coat; ctx.fill();
    ctx.save(); body(); ctx.clip();
    if(!curl){ ctx.fillStyle=p.belly; ell(-13,6,8,9); ctx.fill(); }
    if(p.stripes){ ctx.strokeStyle=p.mark; ctx.lineWidth=2.3; for(const x of [-6,1,8,15,22]){ ctx.beginPath(); ctx.moveTo(x,-14); ctx.quadraticCurveTo(x+4,-6,x,x>10?-1:3); ctx.stroke(); } }
    else { ctx.strokeStyle=p.mark; ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(3,-1-b/2,19.5,8.5+b/2,0,-Math.PI*0.75,-Math.PI*0.2); ctx.stroke(); }   // sheen, so a black coat reads
    ctx.restore(); body(); ctx.strokeStyle=MAP_INK; ctx.lineWidth=2; ctx.stroke(); }
  if(p.harness){ for(const [c,w] of [[MAP_INK,6],[p.harness,3.4]]){ ctx.strokeStyle=c; ctx.lineWidth=w; ctx.beginPath(); ctx.moveTo(-1,-12-b); ctx.quadraticCurveTo(4,-3,-1,6); ctx.stroke(); } }
  if(curl) tail();
  else { if(!p.curly){ ctx.strokeStyle=MAP_INK; ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(17,3,9,Math.PI*0.95,Math.PI*1.6); ctx.stroke(); }   // haunch
    ctx.beginPath(); ctx.roundRect(6,5,16,6,3); inked(p.belly,1.6);
    for(const [x,y] of [[-36,3],[-33,5.5]]){ ctx.beginPath(); ctx.roundRect(x,y,24,6,3); inked(p.belly,1.6);
      if(p.stripes){ ctx.strokeStyle=p.mark; ctx.lineWidth=1.5; for(const d of [9,13]){ ctx.beginPath(); ctx.moveTo(x+d,y+1); ctx.lineTo(x+d,y+5); ctx.stroke(); } } } }
  ctx.save(); ctx.translate(curl?-17:-20,(curl?1:-4)+b*0.4);
  if(p.collar){ ctx.beginPath(); ctx.arc(1,1,10.5,-0.9,1.4); line(p.collar,2.6); }
  if(p.tag){ circle(6,11.5,2.6); inked(p.tag,1.2); }
  (p.kind==='dog'?petDogHead:petCatHead)(p,t,twitch,wool);
  ctx.restore();
}
function petEyes(p,t,dark){   // closed lids; a pet with `eyes` opens them for a while
  const open=p.eyes&&Math.sin(t*0.5+1)>0.2;
  for(const s of [-1,1]){ const x=-0.5+s*4.4;
    if(open){ ell(x,-1.2,2.3,2); inked(p.eyes,1); ell(x,-1.2,0.7,1.6); ctx.fillStyle='#120d0a'; ctx.fill(); }
    else { ctx.strokeStyle=dark?'#cfc3b4':MAP_INK; ctx.lineWidth=1.4; ctx.beginPath(); ctx.arc(x,-1.6,2,0.2,Math.PI-0.2); ctx.stroke(); } } }
function petCatHead(p,t,twitch){
  for(const s of [-1,1]){ ctx.save(); ctx.translate(s*5,-5); if(s>0) ctx.rotate(twitch*0.25);
    const clip=p.earNotch&&s>0; ctx.beginPath(); ctx.moveTo(-4,1); if(clip){ ctx.lineTo(0.6,-12.5); ctx.lineTo(3.4,-13.2); ctx.lineTo(2,-8); ctx.lineTo(5.4,-7.6); } else ctx.lineTo(s*2,-11); ctx.lineTo(clip?5:4,1); ctx.closePath(); inked(p.coat,clip?1.3:1.7);
    ctx.beginPath(); ctx.moveTo(-1.6,0); ctx.lineTo(s*1.4,-6); ctx.lineTo(clip?3:1.8,0); ctx.closePath(); ctx.fillStyle=p.stripes?'#c79a92':'#6d5560'; ctx.fill(); ctx.restore(); }
  ell(0,0,10,9); inked(p.coat,2);
  if(p.stripes){ ctx.strokeStyle=p.mark; ctx.lineWidth=1.5; for(const x of [-3,0,3]){ ctx.beginPath(); ctx.moveTo(x,-8); ctx.lineTo(x*0.8,-4.8); ctx.stroke(); }
    for(const s of [-1,1]){ ctx.beginPath(); ctx.moveTo(s*9,0.5); ctx.lineTo(s*6.4,1.4); ctx.stroke(); } }
  if(p.bridge){ ell(-0.8,0.2,1.5,2.8); ctx.fillStyle=p.bridge; ctx.fill(); }
  if(p.chin){ ell(-0.8,5,4.4,2.6); ctx.fillStyle=p.chin; ctx.fill(); }
  ell(-0.8,2.8,1.4,1); ctx.fillStyle=p.nose; ctx.fill();
  if(p.tongue){ ctx.beginPath(); ctx.roundRect(-2.2,4.6,3,3.2,1.5); inked(p.tongue,0.9); }
  ctx.strokeStyle='rgba(255,255,255,0.6)'; ctx.lineWidth=0.7; for(const s of [-1,1]) for(const d of [0,2]){ ctx.beginPath(); ctx.moveTo(-1+s*4,3.7+d*0.5); ctx.lineTo(-1+s*12,2.7+d); ctx.stroke(); }
  petEyes(p,t,!p.stripes);
}
function petDogHead(p,t,twitch,wool){
  wool([[-2,-10,2.6],[1,-12,2.4],[3,-9.5,2.8]],p.coat);   // topknot
  wool([[0,-2,9.5],[-5,4,5.5],[4,4,5.5],[-1,6,5]],p.coat);
  for(const s of [-1,1]){ ctx.save(); ctx.translate(s*10,-5); ctx.rotate(-s*0.15+(s>0?twitch*0.12:0)); wool([[0,1,3.2],[0,5.5,3.9],[0,10.5,4.2]],shade(p.coat,-0.35)); ctx.restore(); }
  ell(-1,2.8,2.6,1.9); inked(p.nose,1); ctx.fillStyle='rgba(255,255,255,0.45)'; ell(-1.8,2.1,0.8,0.5); ctx.fill();
  petEyes(p,t,true);
}
function flame(x,y,w,h,t,seed){ const sway=Math.sin(t*6+seed)*w*0.25;
  const tongue=(sc,col,ink)=>{ ctx.beginPath(); ctx.moveTo(x-w*sc,y); ctx.quadraticCurveTo(x-w*sc*1.1,y-h*sc*0.5,x+sway*sc,y-h*sc); ctx.quadraticCurveTo(x+w*sc*1.1,y-h*sc*0.5,x+w*sc,y); ctx.closePath();
    if(ink) inked(col,1.5); else { ctx.fillStyle=col; ctx.fill(); } };
  tongue(1,TAVERN_ART.fire[0],true); tongue(0.65,TAVERN_ART.fire[1]); tongue(0.32,TAVERN_ART.fire[2]); }
function glow(x,y,r,col,a){ const g=ctx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,col.replace('A',a)); g.addColorStop(1,col.replace('A',0));
  ctx.fillStyle=g; ctx.fillRect(x-r,y-r,r*2,r*2); }
function tavernParty(){   // the player's strongest heroes join the table (see TAVERN_POWER); only they sit there. Default patrons show when there are no heroes yet
  const TP=TAVERN_POWER, mine=G.started?S.towers.map(h=>({h, power:dps(towerStats(h))})).sort((a,b)=>b.power-a.power).slice(0,TAVERN_SEATS.length):[];
  const at=i=>({x:TAVERN_SEATS[i].x, y:TAVERN_SEATS[i].y, face:TAVERN_SEATS[i].face, seat:i});
  if(!mine.length) return TAVERN_PATRONS.map((p,i)=>({...p, look:home.party.find(h=>!h.mine && h.seat===i)?.look||newLook(p.sp), ...at(i)}));
  return mine.map((m,n)=>({...m.h, ...at(TP.seats[n]), mine:true, best:n===0, power:m.power, size:TP.size[0]+(TP.size[1]-TP.size[0])*m.power/mine[0].power}));
}
function drawPatron(h,t){
  const c=(t*0.45+h.seat*0.27)%1, kick=c<0.08?Math.sin(c/0.08*Math.PI):0;   // raises the mug every few seconds
  ctx.save(); ctx.translate(h.x,h.y+Math.sin(t*2+h.seat)*0.6); ctx.scale(1.75,1.75); ctx.translate(-h.x,-h.y);
  drawHero(h,false,{bare:true,marks:h.mine,size:h.size,weapon:'mug',kick}); ctx.restore();
}
function drawNameplate(h){
  const TP=TAVERN_POWER, {w,h:ph,below,above}=TP.plate, back=h.seat<2, cy=back?h.y-above*1.75*h.size-ph/2:h.y+below+ph/2, cx=h.x+(back?-h.face*9:0);
  ctx.save(); ctx.translate(cx,cy); ctx.textAlign='center'; ctx.textBaseline='alphabetic';
  if(hasBadge(h,'pennant')){ const px=-h.face*(w/2-6), top=-ph/2-24, wv=reducedMotion()?0:Math.sin(home.t*3+h.seat)*1.2;
    ctx.strokeStyle=MAP_INK; ctx.lineWidth=2.6; ctx.beginPath(); ctx.moveTo(px,-ph/2); ctx.lineTo(px,top); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px,top); ctx.lineTo(px+h.face*14,top+5.5+wv); ctx.lineTo(px,top+11); ctx.closePath(); inked(hasBadge(h,'crown')?'#ffd84a':(h.cls[0]?CLASSES[h.cls[0]].color:'#c0392b'),1.6); }
  ctx.fillStyle='rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w/2+1,-ph/2+3,w,ph,6); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-w/2,-ph/2,w,ph,6); inked(h.best?TP.gold:TP.wood,2);
  ctx.strokeStyle=h.best?TP.goldTrim:TP.trim; ctx.lineWidth=1; ctx.beginPath(); ctx.roundRect(-w/2+2.5,-ph/2+2.5,w-5,ph-5,4); ctx.stroke();
  ctx.fillStyle=h.best?TP.goldText:TP.text;
  ctx.font='bold 13px Georgia'; ctx.fillText(h.look.name,0,-1.5,w-12);
  ctx.font='bold 12px Georgia'; ctx.fillText(`Lv${h.level} · ${h.power.toFixed(0)} DPS`,0,11.5,w-10);
  h.cls.forEach((c,i)=>{ circle((i-(h.cls.length-1)/2)*10,-ph/2-2,3.6); inked(CLASSES[c].color,1.5); });
  ctx.restore();
}
function drawTavern(now){
  const dt=Math.min(0.05,(now-(home.last||now))/1000); home.last=now; home.t+=dt; const t=home.t, V=home.view;
  const main=ctx; ctx=hctx; ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle=TAVERN_ART.ceiling; ctx.fillRect(0,0,hcv.width,hcv.height);
  ctx.setTransform(V.dpr*V.s,0,0,V.dpr*V.s,V.dpr*V.ox,V.dpr*V.oy);
  const L=tavernLayer(); ctx.drawImage(L.c,L.x0,0,L.x1-L.x0,H);
  ctx.lineCap='round'; ctx.lineJoin='round';
  const flick=0.8+0.12*Math.sin(t*9)+0.08*Math.sin(t*23.7);

  // hearth fire, embers and its glow
  ctx.save(); ctx.globalCompositeOperation='lighter'; glow(115,410,230,'rgba(255,120,40,A)',0.32*flick); glow(115,430,70,'rgba(255,200,90,A)',0.4*flick); ctx.restore();
  for(let i=0;i<5;i++) flame(92+i*11.5,440,9,30+10*Math.sin(t*7+i*1.7)+6*Math.sin(t*13.3+i*2.1),t,i*1.3);
  if(Math.random()<dt*14) home.embers.push({x:100+Math.random()*30,y:430,vx:(Math.random()-0.5)*12,vy:-30-Math.random()*30,life:1.4});
  home.embers=home.embers.filter(e=>(e.life-=dt)>0 && e.y>300);
  for(const e of home.embers){ e.x+=e.vx*dt+Math.sin(t*4+e.vy)*0.3; e.y+=e.vy*dt; ctx.globalAlpha=Math.min(1,e.life); ctx.fillStyle='#ffb02e'; circle(e.x,e.y,1.4); ctx.fill(); }
  ctx.globalAlpha=1;

  drawQuests(t);
  // moonlight through the window, with drifting dust motes
  ctx.save(); ctx.globalCompositeOperation='lighter';
  ctx.beginPath(); ctx.moveTo(200,318); ctx.lineTo(282,318); ctx.lineTo(380,620); ctx.lineTo(250,620); ctx.closePath();
  const mg=ctx.createLinearGradient(0,318,0,620); mg.addColorStop(0,'rgba(150,170,255,0.13)'); mg.addColorStop(1,'rgba(150,170,255,0)'); ctx.fillStyle=mg; ctx.fill();
  if(!home.motes.length) for(let i=0;i<26;i++) home.motes.push({u:Math.random(),v:Math.random(),p:Math.random()*6});
  for(const m of home.motes){ m.v=(m.v+dt*0.02)%1; const y=320+m.v*290, x=200+m.v*65+m.u*(82+m.v*48)+Math.sin(t*0.7+m.p)*5;
    ctx.globalAlpha=0.35+0.35*Math.sin(t*2+m.p); ctx.fillStyle='#dfe6ff'; circle(x,y,1.1); ctx.fill(); }
  ctx.restore();

  // the party: back seats, table, front seats; someone raises a mug every few seconds
  const party=home.party, sit=h=>drawPatron(h,t);
  drawPets(t,false);
  party.filter(h=>h.seat<2).forEach(sit);
  ctx.fillStyle='rgba(0,0,0,0.3)'; ell(244,562,46,9); ctx.fill();
  ctx.beginPath(); ctx.moveTo(226,520); ctx.lineTo(230,556); ctx.lineTo(252,556); ctx.lineTo(256,520); ctx.closePath(); inked(TAVERN_ART.tableDark,2);
  ell(241,560,30,7); inked(TAVERN_ART.tableDark,2);
  ell(241,522,84,25); inked(TAVERN_ART.tableDark,2.2); ell(241,515,84,25); inked(TAVERN_ART.table,2.2);
  ctx.strokeStyle='rgba(40,20,8,0.35)'; ctx.lineWidth=1.2; for(const dy of [-12,0,12]){ ctx.beginPath(); ctx.moveTo(241-Math.sqrt(1-(dy/25)**2)*80,515+dy); ctx.lineTo(241+Math.sqrt(1-(dy/25)**2)*80,515+dy); ctx.stroke(); }
  ctx.fillStyle='rgba(255,220,160,0.18)'; ell(226,508,50,10); ctx.fill();
  const bookHere=historyOpen();   // the history book lies open among the heroes who write in it; without it, the map and the bread
  if(!bookHere){
  ctx.save(); ctx.translate(276,512); ctx.rotate(0.12); ctx.beginPath(); ctx.rect(-18,-9,36,18); inked(TAVERN_ART.parchment,1.4);   // campaign map
  ctx.strokeStyle='#7a2e12'; ctx.setLineDash([2,2]); ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(-12,4); ctx.quadraticCurveTo(0,-8,12,2); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  ell(204,518,14,5); inked('#b7b2a8',1.4); ell(204,516,8,3.5); inked('#d9a35a',1.1);   // bread on a plate
  ctx.beginPath(); ctx.roundRect(233,506,16,5,2); inked('#b8925a',1.3); ctx.beginPath(); ctx.roundRect(237,490,8,17,2); inked('#f4ead2',1.3);
  } else { ctx.beginPath(); ctx.roundRect(173,512,16,5,2); inked('#b8925a',1.3); ctx.beginPath(); ctx.roundRect(177,496,8,17,2); inked('#f4ead2',1.3); drawHistory(t); }
  party.filter(h=>h.seat>=2).forEach(sit);
  drawPets(t,true);

  // candle flames (table, mantel) and their glow
  ctx.save(); ctx.globalCompositeOperation='lighter'; glow(bookHere?181:241,482,90,'rgba(255,190,90,A)',0.3*flick); glow(119,200,70,'rgba(255,190,90,A)',0.25*flick); ctx.restore();
  flame(bookHere?181:241,bookHere?496:490,3.2,11*flick,t,1); flame(119,208,3.2,11*flick,t,2);

  // hanging lanterns
  for(const [lx,ph] of [[94,0],[386,1.7]]){ const a=0.05*Math.sin(t*1.2+ph);
    ctx.save(); ctx.translate(lx,62); ctx.rotate(a);
    ctx.save(); ctx.globalCompositeOperation='lighter'; glow(0,68,120,'rgba(255,190,90,A)',0.28*flick); ctx.restore();
    ctx.strokeStyle=MAP_INK; ctx.lineWidth=2; ctx.setLineDash([3,2]); ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,48); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(-6,48); ctx.lineTo(6,48); ctx.lineTo(12,56); ctx.lineTo(-12,56); ctx.closePath(); inked('#3a3330',1.6);
    ctx.beginPath(); ctx.roundRect(-10,56,20,26,3); ctx.globalAlpha=0.85+0.15*flick; inked(TAVERN_ART.lamp,1.8); ctx.globalAlpha=1;
    ctx.fillStyle='#fff6c8'; ell(0,70,4,6*flick); ctx.fill();
    ctx.strokeStyle='#3a3330'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(-3.5,56); ctx.lineTo(-3.5,82); ctx.moveTo(3.5,56); ctx.lineTo(3.5,82); ctx.stroke();
    ctx.beginPath(); ctx.rect(-12,82,24,5); inked('#3a3330',1.6);
    ctx.restore(); }

  drawTavernSign(t);

  // vignette
  const vg=ctx.createRadialGradient(W/2,400,180,W/2,400,520); vg.addColorStop(0,'rgba(12,6,2,0)'); vg.addColorStop(1,'rgba(12,6,2,0.65)');
  ctx.fillStyle=vg; ctx.fillRect(-W,0,W*3,H);
  party.filter(h=>h.mine).forEach(drawNameplate);
  ctx=main;
}
function drawTavernSign(t){
  const A=TAVERN_ART;
  ctx.save(); ctx.translate(W/2,62); ctx.rotate(0.018*Math.sin(t*0.9)); ctx.translate(-W/2,-62);
  ctx.strokeStyle=MAP_INK; ctx.lineWidth=2.4; ctx.setLineDash([4,2]);
  ctx.beginPath(); ctx.moveTo(160,62); ctx.lineTo(160,92); ctx.moveTo(320,62); ctx.lineTo(320,92); ctx.moveTo(190,160); ctx.lineTo(190,176); ctx.moveTo(290,160); ctx.lineTo(290,176); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle='rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(128,98,232,70,12); ctx.fill();
  ctx.beginPath(); ctx.roundRect(122,90,236,70,12); inked('#8a5a30',3);
  ctx.strokeStyle='rgba(40,20,8,0.35)'; ctx.lineWidth=1.2; for(const y of [108,124,142]){ ctx.beginPath(); ctx.moveTo(130,y); ctx.quadraticCurveTo(240,y+(y%3)-2,350,y); ctx.stroke(); }
  ctx.strokeStyle='#e7c25a'; ctx.lineWidth=2; ctx.beginPath(); ctx.roundRect(129,97,222,56,8); ctx.stroke();
  for(const [nx,ny] of [[135,103],[345,103],[135,147],[345,147]]){ circle(nx,ny,2.4); inked('#e7c25a',1); }
  ctx.textAlign='center'; ctx.font='900 34px Georgia'; const sc=Math.min(1,196/ctx.measureText(A.sign).width);
  ctx.save(); ctx.translate(W/2,138); ctx.scale(sc,1); ctx.lineJoin='round';
  ctx.strokeStyle=MAP_INK; ctx.lineWidth=7; ctx.strokeText(A.sign,0,0); ctx.fillStyle='#ffd27a'; ctx.fillText(A.sign,0,0);
  ctx.fillStyle='rgba(255,255,255,0.35)'; ctx.fillText(A.sign,0,-1.5); ctx.fillStyle='#ffd27a'; ctx.fillText(A.sign,0,0.5); ctx.restore();
  ctx.beginPath(); ctx.roundRect(170,174,140,22,6); inked('#6b4423',2.2);
  ctx.font='bold italic 12px Georgia'; ctx.fillStyle='#f4e2b8'; ctx.fillText(A.plank,W/2,189);
  ctx.textAlign='left'; ctx.restore();
}

// ---- showing and leaving the tavern ----
function showHome(){
  G.home=true; home.last=0; home.party=tavernParty();
  $('hGreet').textContent=`"${nextGreeting()}"`;
  saveGame(); showOther(); $('home').classList.remove('hidden'); resizeHome();
  $('hPlay').querySelector('.pt').textContent=G.started?'Continue':'Take a quest';
  const ts=totalStars(), st=ts?` · {star}${ts}`:'';
  setRich($('hSub'),G.started?`${S.region.name} · wave ${S.wave}/${WAVES_PER_REGION} · ${phaseName()}${st}`:(G.saveNote||`The Thousandth Year${st}`));
  const d=dailySpec(), best=P.daily.best[d.date], streak=dailyStreak();
  setRich($('hDailySub'),best?`Cleared ${starText(best)}`:streak?`Streak ${streak} · new today`:'New today');
  $('hExpSub').textContent=P.expedition.best?`Best ${P.expedition.best} waves`:'Roguelite run';
  $('hNewGame').classList.toggle('hidden',!G.started);
  newsDot();
  home.rumor=pick([...TAVERN_RUMORS,...taleRumors(),...taleRumors()]);
}
// The second sign of the menu: the campaign on the shelf, one tap away, or the new story for somebody who is still in an older campaign.
function showOther(){
  const o=shelfRun(), e=$('hOther'), fresh=!o && G.started && G.tale!=='year'; e.classList.toggle('hidden',!o&&!fresh); if(!o&&!fresh) return;
  e.querySelector('.of').innerHTML=o?.face?portraitSVG(o.face):ic('book');
  $('hOtherName').textContent=o?.kind==='old'?'Earlier campaign':'The Thousandth Year';
  $('hOtherSub').textContent=o?`${o.region} · wave ${o.wave}/${WAVES_PER_REGION} · ${o.phase}`:'New story. Your campaign stays.';
}
$('hOther').onclick=()=>{ if(!shelfRun()) return confirmNewGame(); if(!swapRun()){ $('hOtherSub').textContent="This campaign couldn't be read."; return; } leaveHome(); resize(); resumePending(); };
function confirmNewGame(){   // before a new campaign: what ends and what stays. Only a run of the new story ends; an older campaign goes on the shelf
  const L=[runInfo(readKey(SAVE_KEY)),shelfRun()], ends=L.find(r=>r?.kind==='year'), stays=L.find(r=>r?.kind==='old'), at=r=>`${r.region}, wave ${r.wave}/${WAVES_PER_REGION}, ${r.phase}.`;
  openModal(`<h2>${ic('flag')}New campaign?</h2><div class="sub">${ends?'The Thousandth Year starts over.':'Play both. Switch in the tavern any time.'}</div>
    <div class="facts">
      ${ends?`<div class="fact">${ic('heart')}<span>Lost: this story's region, gold and party.<small>${at(ends)}</small></span></div>`:''}
      ${stays?`<div class="fact">${ic('shield')}<span>Stays: your earlier campaign, as it is.<small>${at(stays)}</small></span></div>`:''}
      <div class="fact">${ic('medal')}<span>${stays?'Shared':'Kept'}: stars, laurels, camp upgrades and the codex.<small>Your heroes join the Hall of Legends.</small></span></div>
    </div>
    <div class="row"><button id="hNewGo" class="pri">${ic('flag')}Start ${stays&&!ends?'the new story':'a new campaign'}</button></div>`,'parch',{close:true});
  $('hNewGo').onclick=()=>{ closeModal(); newCampaign(); };
}
function leaveHome(){ G.home=false; $('home').classList.add('hidden'); }
let oldCampaign=false;   // the campaign from before the three books. Only the tests start one, to look after the runs players still have under way
function newCampaign(){ if(!oldCampaign) return newYear(); G.tale=null; G.year=null;   // your hero, then the foe. Nothing is reset until a foe is picked, so backing out keeps the current run
  chooseHero(mc=>{ const book=firstBook(), go=()=>{ const f=G.faction;
    if(G.started) syncRoster();   // the heroes of an abandoned run go to the Hall
    clearSave(); G.saveNote='';
    G.phase=1; G.sigils=0; G.started=false; G.needFaction=false; G.mutator=null; G.needMutator=false; G.story=null; G.told=''; G.said={}; G.losses=null; G.warned=null; G.mc=mc; G.build=mc.sp; G.faction=f; loadRegion(0); leaveHome();
    S.gold-=placeCost(mc.sp); S.start.gold=S.gold;   // your hero's cost comes out of the starting gold, as if posted first
    G.started=true; S.banner=3; msg(`${S.region.name}: ${S.region.desc}`); saveGame(); arrive(); }; if(book){ G.faction=book.foe; go(); } else chooseFaction(go,newCampaign); }, closeModal);   // the first time, the saga says who you fight
}
$('hPlay').onclick=()=>{ if(G.started){ leaveHome(); resumePending(); } else if(shelfRun()?.kind==='year') confirmNewGame(); else newCampaign(); };
document.querySelectorAll('[data-ic]').forEach(e=>e.insertAdjacentHTML('afterbegin',ic(e.dataset.ic)));
function openCodex(){
  const keys=[...Object.keys(MULTICLASS_NAMES),'champion','legend'], found=keys.filter(k=>P.codex[k]).length;
  const look={skin:'#e0ac69',hair:'#6b4423',cloak:'#2e5a7a',eyes:'#5b7fa8',style:'short',name:''};
  let h=`<h2>${ic('book')}Multiclass Codex</h2><div class="sub">${found} of ${keys.length} pages found. First discovery of each pays ${CODEX_REWARD} ${ic('coin')}.</div><div class="codex">`;
  for(const k of keys){
    const cls=k==='champion'?['cleric','fighter','wizard']:k==='legend'?['cleric','druid','fighter','wizard']:k.split('+'), got=P.codex[k];
    const name=got?className(cls):'???';
    const recipe=k==='champion'?'Any 3 classes':k==='legend'?'4 or more classes':cls.map(c=>CLASSES[c].name).join(' + ');
    h+=`<div class="page${got?'':' locked'}"><div class="pv">${portraitSVG({sp:'human',cls,look,level:3})}</div>
      <b>${name}</b><small>${recipe}</small>${MULTICLASS_PERKS[k]?`<small>${ic('star')}${MULTICLASS_PERKS[k].name}: ${MULTICLASS_PERKS[k].blurb}</small>`:''}${got?`<i>${CODEX_LORE[k]}</i>`:''}</div>`;
  }
  openModal(h+`</div>`,'parch',{close:true});
}
$('hCodex').onclick=openCodex;
function newsDot(){ $('hNews').classList.toggle('unseen',P.news<NEWS_DATES.length); $('hNews').setAttribute('aria-label',P.news<NEWS_DATES.length?"What's new: there is an update":"What's new"); }
function openNews(back){   // the latest update in full, then every topic folded; back = where closing it leads (Settings)
  const seen=P.news, row=(r,tag)=>`<li><b>${r[1]}${tag&&r[0]>seen?'<i>New</i>':''}</b><span>${r[2]}</span></li>`;
  openModal(`<h2>${ic('scroll')}What's new</h2>
    <section class="newsTop"><h3>${ic('sparkle')}Latest update<small>${NEWS_DATES[NEWS_DATES.length-1]}</small></h3>
      <ul>${newsLatest().map(([k,r])=>row(r)).join('')}</ul></section>
    <div class="sub">Everything so far, by topic</div>
    ${Object.entries(NEWS).map(([k,T])=>{ const fresh=T.rows.filter(r=>r[0]>seen).length;
      return `<details class="news" data-k="${k}"><summary>${ic(T.icon)}<b>${T.name}</b>${fresh?`<i>${fresh} new</i>`:''}</summary><ul>${T.rows.map(r=>row(r,true)).join('')}</ul></details>`; }).join('')}`,
    'parch',{close:typeof back==='function'?back:true});
  if(P.news!==NEWS_DATES.length){ P.news=NEWS_DATES.length; saveProfile(); newsDot(); }
}
$('hNews').onclick=()=>openNews();
