// Warden's Watch: how each foe looks on the map, in the wave strip and in the arrival scene. Loaded after render.js.
// ===================== FOE ART =====================
// FOE_ART[faction][role](st, c) paints one foe facing right with its feet at y 0, in units where its radius is 10. st = -1..1, the step
// of its walk; c = its colour in FACTIONS. A new faction needs all five roles here; one without an entry borrows the goblins'.
// drawFoe() paints each pose once into a small canvas and reuses it, so detail here costs nothing per frame.
const FOE_BOX = { l:-34, r:37, t:-50, b:8 }, FOE_POSES = 2;   // the box a sprite covers, and poses each side of standing still
const foeSprites = new Map();
// Height of each role's art in those units, and how much it is scaled down so a boss towers over the road without hiding it.
const FOE_SIZE = { swarm:{h:27,k:1}, scout:{h:30,k:0.95}, grunt:{h:28,k:1}, tank:{h:37,k:0.8}, boss:{h:46,k:0.72} };
const foeTall = role => (FOE_SIZE[role]||FOE_SIZE.grunt).h*(FOE_SIZE[role]||FOE_SIZE.grunt).k*0.12;   // height on the map, in radii
// A boss can have a look of its own in one story: 'story:region index' -> a key in FOE_ART.bosses and BOSS_ART.
const BOSS_LOOKS = { 'nib:3':'cinders' };
const bossLook = () => { if(isFallenBoss()) return 'fallen'; const s=storyNow(), f=bossFoe(); return s && f===s.foe && BOSS_LOOKS[G.story.id+':'+S.regionIdx] || f; };

const foeLegs = (st,x1,x2,c,w=3.4,h=5,lw=1.6) => { pd(`M${x1+st*1.8},${-h} h${w} v${h} h${-w-1} Z`,c,lw); pd(`M${x2-st*1.8},${-h} h${w} v${h} h${-w} Z`,c,lw); };
const foeEyes = (x,y,k,c,brow=true) => { for(const [d,q] of [[-2.6,1],[2.6,0.9]]){ ell(x+d*k,y,2*k*q,1.8*k); inked(c,0.8*k); circle(x+d*k+0.7*k,y+0.2*k,0.8*k); ctx.fillStyle=MAP_INK; ctx.fill(); }
  if(brow) pd(`M${x-5*k},${y-3.4*k} L${x-0.4*k},${y-1.3*k} M${x+0.8*k},${y-1.3*k} L${x+5*k},${y-3.2*k}`,'',1.7*k); };
const glowEyes = (x,y,k,c,d=2.5) => { for(const s of [-1,1]){ ell(x+s*d*k,y,2.2*k,2.5*k); ctx.fillStyle='#10121f'; ctx.fill(); halo(x+s*d*k,y,2.6*k,c,.35); dot(x+s*d*k,y,1.1*k,c,0); } };
const spun = (x,y,a,fn) => { ctx.save(); ctx.translate(x,y); ctx.rotate(a); fn(); ctx.restore(); };

// the hobgoblin of the scene art: horned helm, tusks, spiked shoulders, cape. A = its colours, so a named one can differ
function hobgoblin(st,A){
  pd('M-8,-24 Q-18,-8 -14,1 L-8,-2 L-3,1 L6,-2 L4,-22Z',A.cape,1.5);
  foeLegs(st,-6,2,'#2f2622',4.6,6,1.4);
  spun(13,-10,0.35+st*0.12,()=>{ pd('M-2.4,-2 L-3.6,-20 L-1,-26 L4.6,-21 L2.6,-2Z',A.blade,1.4); if(A.fire){ figFlame(0,-23,1); figFlame(3,-14,.6); } else pd('M1,-4 L2.4,-20','',1.1,'#e6edf4'); pd('M-5,-3 H5 V0 H-5Z',A.gold,1.2); pd('M-1.3,0 H1.3 V5 H-1.3Z','#5a3a1e',1.1); });
  pd('M-9,-5 C-12,-16 -8,-23 0,-23 C8,-23 12,-16 9,-5 Q0,-1 -9,-5Z',A.plate,1.5); pd('M-4,-22 L-4.6,-4 M4,-22 L4.6,-4','',1,A.dark);
  pd('M-9.4,-8.4 Q0,-5 9.4,-8.4 L9.6,-5 Q0,-1.4 -9.6,-5Z','#4a3020',1.2); pd('M-2.6,-7.6 H2.6 V-2.6 H-2.6Z',A.gold,1.1); if(A.fire) pd('M-6,-18 l3,3 -2,4 M5,-20 l-2,4 3,3','',1.3,'#ff8a2a');
  for(const s of [-1,1]){ pd(`M${s*9},-20 L${s*17},-30 L${s*14},-17Z`,A.horn,1.2); ell(s*10.4,-18,5.6,4.6); inked(A.plate,1.4); dot(s*10.4,-17,1.2,A.gold,.8); }
  if(A.collar) both(()=>pd('M2,-20 L12,-36 L8,-19Z',A.collar,1.3));
  both(()=>pd('M6,-29 L16,-35 L7.6,-24Z',A.skin,1.4));
  pd('M-8,-28 C-8,-38 8,-38 8.4,-28 C8.6,-22 5,-18 0.4,-18 C-5,-18 -8,-22 -8,-28Z',A.skin,1.5);
  pd('M-4.6,-23.4 Q1,-25.4 6.6,-23.4 Q5,-19.4 1,-19.4 Q-3,-19.4 -4.6,-23.4Z','#3a0f0a',1); pd('M-3.8,-21.4 L-3,-26 L-1.2,-22Z M4,-22 L5.8,-26 L6.6,-21.6Z','#fff3d6',.9);
  foeEyes(1.2,-28,1,A.eye); 
  pd('M-9,-29.6 C-9,-41 9,-41 9.4,-29.6 Q5,-33 0.4,-32.6 Q-5,-33 -9,-29.6Z',A.helm,1.5); pd('M-1,-38 H2.6 L2.2,-28.6 L0.8,-27 L-0.6,-28.6Z',A.shine,1.1);
  both(()=>pd('M7,-32 C14,-33 17,-38 15.6,-44 C13,-39 10,-37 5,-37Z',A.horn,1.3));
  if(A.fire){ figFlame(1,-39,1.25); figFlame(-14.8,-43,.6); figFlame(15.6,-43,.6); } else pd('M0,-38 C-3,-46 3,-46 6,-43 C3,-42.4 3,-40 2.6,-38Z',A.crest,1.2);
}
const kobold = (st,c,{k=1,horn='#e8dcc0',belly='#f0c890',tunic='#6a3a24',lw=1.6}={}) => {   // body and head shared by the small dragonfolk
  pd(`M-3,-4 Q-10,${-2+st} -14,${-7+st*1.5} Q-10,1 -2,0Z`,c,lw); foeLegs(st,-4,1.4,shade(c,-0.3),3,5,lw);
  pd('M-5,-3 Q-6.6,-13 0,-13.4 Q6.4,-13 5,-3Z',c,lw); pd('M-0.6,-12 Q5.4,-12 4,-4 H0Z',belly,.9); pd('M-5.4,-6 H5.4 L6,-2 L2,-3 L-1,-1.6 L-6,-2.4Z',tunic,lw*.8);
  ctx.save(); ctx.translate(0,-13); ctx.scale(k,k);
  pd('M-4,-9 L-12,-14 L-7,-6Z M-1,-11 L-6,-18 L2,-11Z',horn,lw*.8);
  pd('M-6.6,-4 C-7,-11 2,-12.6 5,-9 L12,-5.6 Q13.6,-3 11,-2 L4,-0.4 C-2,1.4 -6.4,0 -6.6,-4Z',c,lw); pd('M4,-3 L11.4,-3.4','',1); pd('M6,-3 L7,-0.8 L8,-3.2Z','#fff3d6',.6); dot(11,-5,.7,MAP_INK,0);
  ell(2,-6.8,2.1,2.1); inked('#ffcf3a',.9); pd('M2.4,-8.4 V-5.2','',1.2); pd('M-1.4,-9.6 L4.6,-8.2','',1.6); ctx.restore(); };

const FOE_ART = {
  goblins:{
    scout(st,c){ const g='#8fc455', w='#8f8577', d='#6f675c';   // Wolf Rider
      pd(`M-10,-9 Q-19,${-13-st} -20,${-6-st*2} Q-15,-7 -10,-5Z`,w,1.6);
      for(const [x,p] of [[-9,st],[-5,-st],[5,st],[8.4,-st]]) pd(`M${x},-6 L${x+p*4},0.6 h-3.2 L${x-3.4},-6Z`,x===-5||x===8.4?d:w,1.5);
      pd('M-12,-8 C-12,-14 6,-14 10,-13 L10,-5 C4,-3 -11,-2 -12,-8Z',w,1.7); pd('M-9,-5 Q0,-3 8,-5.6','',1.6,'#c9bfae');
      pd('M6,-15 L6.6,-20 L10,-16.4 L13,-20 L14,-14.6 L21,-11.4 Q21,-8.4 17,-8.4 L10,-7.4 Q5,-9 6,-15Z',w,1.6); pd('M14,-8.8 L20,-9.6','',1); pd('M16,-9 l.8,2 .9,-2.2Z','#fff',.5); dot(20.4,-11.4,1.1,MAP_INK,0); dot(13,-13.4,1.4,'#ffe14a',.8);
      pd('M-6,-11 L-5,-19 Q-1,-21 2,-18 L3,-11Z','#7a2e2e',1.5); pd('M1,-11 l3,5 -3,.6 -3,-5Z',g,1.2);
      spun(4,-15,0.75,()=>{ pd('M-.9,8 V-15 H.9 V8Z','#7a5230',1.1); pd('M-2.4,-14 L0,-21 L2.4,-14Z','#cfd6de',1.1); }); dot(4,-15,1.8,g,1.1);
      pd('M-5,-24 L-14,-28 L-5,-20Z M3,-25 L9,-30 L4.4,-21Z',g,1.4); circle(-.6,-23.4,5.4); inked(g,1.6); pd('M3,-23.6 Q9,-23.4 8,-20.8 L3.4,-20.8Z',g,1.2); foeEyes(.4,-24.4,.72,'#ffe14a'); pd('M-6,-25.4 Q-5,-31 0,-31 Q4,-30.4 4.6,-26.4Z','#6b4a2e',1.3); },
    grunt(st,c){ foeLegs(st,-4.4,1.2,shade(c,-0.3),3.2,5);
      spun(9.6,-8,0.35+st*.2,()=>{ pd('M-1.6,-1 L-2.4,-10 L0,-9 L.6,-14 L2.6,-8 L1.6,-1Z','#cfd6de',1.3); pd('M-3,-1.6 H3 V.6 H-3Z','#7a5230',1.1); });
      pd('M-6,-3 Q-7.4,-13 0,-13.6 Q7.4,-13 6,-3 L3,-4 L0,-2.4 L-3,-4Z','#6b4a2e',1.6); pd('M-6.4,-7.4 H6.4','',2.2,'#3a2618'); pd('M1,-12 h3.4 v3.4 h-3.4Z','#a5733f',.9); dot(9,-7.6,2,c,1.2);
      pd('M-5,-19 L-17,-25 Q-14,-17 -5,-14.6Z',c,1.5); pd('M-7,-18.6 L-13.4,-22 Q-11,-17.6 -6.6,-16.4Z',shade(c,-.28),0); pd('M4,-21 L13,-27.6 Q12.4,-20.6 6.4,-17Z',c,1.5);
      pd('M-7.4,-18 C-8,-26 7,-26.4 7.8,-18.4 C8.2,-13 3.6,-11 0,-11 C-4,-11 -7.2,-13 -7.4,-18Z',c,1.7); pd('M-2.6,-14.6 Q2.4,-12 6.8,-14.8 Q5,-11.8 2,-11.8 Q-1.4,-11.8 -2.6,-14.6Z','#4a1a10',.9); pd('M0,-13.6 l1,-2 1,2.2Z M4,-13.6 l.8,-2 .9,1.6Z','#fff8e6',.5);
      foeEyes(1.4,-19,1,'#ffe14a'); pd('M4.6,-18 Q11.4,-18 10.6,-14.8 Q7,-14 4,-15.6Z',shade(c,.12),1.2); },
    tank(st,c){ foeLegs(st,-7,2,shade(c,-0.35),5,6,1.5);   // Bugbear
      spun(14,-12,0.4+st*.12,()=>{ pd('M-1.6,4 L-3.4,-16 Q0,-20 3.4,-16 L1.6,4Z','#7a5230',1.4); for(const [x,y] of [[-3.4,-14],[3.4,-14],[-3,-9],[3,-9],[0,-18.6]]) pd(`M${x-1.2},${y} L${x*1.9},${y-(x?1:3.4)} L${x+1.2},${y+1.6}Z`,'#cfd6de',.9); });
      pd('M-11,-3 C-16,-15 -11,-26 0,-26 C11,-26 15,-15 11,-3 L7,-5 L3,-2 L-1,-5 L-5,-2 L-8,-5Z',c,1.6); pd('M-3,-6 Q-5,-16 3,-17 Q9,-15 7.4,-6 Q2,-4 -3,-6Z',shade(c,.25),0);
      pd('M-10,-20 L8,-5','',3.6); pd('M-10,-20 L8,-5','',1.9,'#5a3a1e'); pd('M-15,-17 C-14,-25 -5,-25 -4,-19 L-5,-14 L-9,-16 L-13,-13Z','#9aa3ad',1.4); dot(-9.4,-19.4,1.1,'#e8ecf0',.7);
      pd('M12,-19 Q17,-13 14.6,-9 L10.6,-10Z',c,1.4); dot(13.4,-9.6,2.6,c,1.3);
      dot(-4,-30.4,3.2,c,1.4); dot(9,-31,3,c,1.4); pd('M-7,-24 L-8,-28 L-5.6,-28 L-5,-33 L-1.6,-31.4 L2,-35 L4.6,-31.6 L9.4,-32 L9.6,-27.6 L12.6,-24.6 L10.4,-22.4 L10,-18.6 L6,-18 L2,-16 L-2,-18.4 L-6,-19Z',c,1.6);
      pd('M-1.6,-22 Q4,-26 9.8,-22 Q10,-17.6 4.4,-17.4 Q-1,-17.6 -1.6,-22Z',shade(c,.32),1.1); ell(4.6,-23.4,2.2,1.5); ctx.fillStyle=MAP_INK; ctx.fill(); pd('M.4,-20 Q4.6,-18.6 8.6,-20 M1.4,-20 V-23 M7.6,-20 V-23','',1); pd('M.8,-19.8 L1.6,-23 L2.6,-19.6Z M6.6,-19.6 L7.6,-23 L8.4,-19.8Z','#fff8e6',.7);
      foeEyes(3.6,-27,.95,'#ffe14a'); },
    swarm(st,c){ foeLegs(st,-4.4,1,shade(c,-.35),3.4,4.6,2);
      pd(`M9,-3 L11,${-20+st}`,'',4); pd(`M9,-3 L11,${-20+st}`,'',1.9,'#a5733f'); pd(`M8,${-21+st} v-5 M11.4,${-20.6+st} v-6 M14.6,${-21+st} v-5 M8,${-21+st} q3.4,3 6.6,0`,'',1.9);
      pd('M-5.4,-3 Q-6,-11 0,-11 Q6,-11 5.4,-3Z','#8a5a3a',2); pd('M-6,-16 L-16,-19 L-6,-11.6Z M5,-17 L14,-22 L7,-13Z',c,1.9); pd('M-8,-15 C-8,-24 8,-24 8,-15 C8,-10 4,-9 0,-9 C-4,-9 -8,-10 -8,-15Z',c,2.1); foeEyes(1.4,-15.4,1.25,'#fff2a0',false); pd('M-1.6,-11.6 Q2,-10 5,-12','',1.5);
      pd('M-8.6,-18.4 Q-8,-27 0,-27 Q8,-27 8.6,-18.4Z','#8d96a3',2); pd('M-10.4,-18.6 H10.4','',2.4); pd('M-5,-24 Q-3,-25.4 0,-25.4','',1.4,'#dfe6ee'); },
    boss(st){ hobgoblin(st,{skin:'#d9583b',plate:'#6b7380',dark:'#454c58',helm:'#59606c',shine:'#a5afbb',cape:'#8a2323',horn:'#e8dcc0',gold:'#e7c25a',blade:'#aab4c0',crest:'#c0302a',eye:'#ffe14a'}); } },
  undead:{
    scout(st,c){ const d=shade(c,-.3);   // Ghoul, loping on its knuckles
      pd(`M-8,-9 L${-11-st*2},-4 L${-8-st*2.4},0.4 h4 L-3,-7Z`,d,1.6); pd('M-11,-8 C-13,-18 -2,-22 6,-17 L6,-9 C1,-5 -7,-3 -11,-8Z',c,1.7); for(const x of [-7,-3.4,.2]) pd(`M${x},-17.6 l-2,-3 3.4,1.6Z`,'#e6e0c8',1); pd('M-5,-14 q2,4 0,7 M-1,-14 q2,4 0,7','',1.1,d); pd('M-11,-8 L-13,-2 L-9,-4 L-7,-1 L-4,-5Z','#4a4658',1.4);
      pd(`M4,-13 Q${11+st*2},-9 ${10+st*3},-1 l-2,1.6 h5 l1.6,-1.6 Q${14+st*3},-11 8,-16Z`,c,1.5); pd(`M${9+st*3},0.6 l-1,1 M${12+st*3},0.8 l1,1`,'',1.4,'#e6e0c8');
      pd('M5,-20 L1,-27 L9,-23Z',c,1.4); pd('M3,-18 C2,-26 14,-27 16,-20 L17,-16 L15,-15 L17,-10.6 Q11,-8 7,-11 C4,-13 3,-15 3,-18Z',c,1.7); pd('M9,-15.6 L16.6,-15.6 L16,-11.4 Q12,-10 9,-12Z','#3a1420',1.1); pd('M10,-15.6 l1,2.2 1,-2.2 1,2.2 1,-2.2 1,2Z','#f0ead6',.6); pd('M12,-11.6 Q17,-9.6 16,-6.4','',2.4); pd('M12,-11.6 Q17,-9.6 16,-6.4','',1.2,'#d0607a'); glowEyes(11,-19,.95,'#7ff0ff',2.6); },
    grunt(st,c){ const b=c;   // Skeleton
      for(const [x,p] of [[-3,st],[2.6,-st]]){ pd(`M${x},-6 L${x+p*2.4},0`,'',4); pd(`M${x},-6 L${x+p*2.4},0 h1.6`,'',1.9,b); }
      spun(9.4,-9,.4+st*.2,()=>{ pd('M-1.5,-2 L-1.5,-15 L0,-18 L1.6,-15 L1.2,-10 L1.8,-8 L1.5,-2Z','#b08a6a',1.3); pd('M-4,-2.6 H4 V-.4 H-4Z','#7d8798',1.1); });
      pd('M0,-15 V-6','',4); pd('M0,-15 V-6','',2,b); pd('M-5.4,-14 Q0,-16.4 5.4,-14 L4.4,-7.6 Q0,-5.4 -4.4,-7.6Z','#3a3548',1.6); for(const y of [-12.6,-10.2,-7.9]) pd(`M-4.2,${y} Q0,${y+1.4} 4.2,${y}`,'',1.5,b);
      pd('M-6,-15 Q0,-11 6,-15 L6,-12.8 Q0,-9.4 -6,-12.8Z','#a03a3a',1.2); pd('M-5,-13 L-9,-6 L-7,-5 L-3.6,-11Z','#a03a3a',1.1); circle(-8,-8,4.6); inked('#7a5a3a',1.6); dot(-8,-8,1.5,'#cfd6de',1); pd('M-11.6,-10 l3,1.6','',1);
      pd('M-6.8,-21 C-7,-29 7.4,-29.4 7.6,-21 C7.6,-18.6 6.4,-17.6 6,-16 L5.4,-13.4 H-2 L-3,-16.4 C-5.6,-17 -6.8,-18.6 -6.8,-21Z',b,1.7); pd('M-1,-14.8 V-13.4 M1.2,-15 V-13.4 M3.4,-15 V-13.4','',1); pd('M2,-18.6 l-1,2 h2Z',MAP_INK,0); pd('M-5,-25.6 Q-2.6,-27.6 .4,-27.4','',1.4,'#fff'); pd('M4,-27 l-1.4,3 2,1','',1); glowEyes(1.8,-20.6,1.05,'#7ff0ff'); },
    tank(st,c){ foeLegs(st,-8,2,shade(c,-.3),6,6,1.5);   // Ogre Zombie
      spun(16,-9,.25+st*.1,()=>{ pd('M-1.4,5 V-10 H1.4 V5Z','#7a5230',1.3); pd('M-6,-9 V-21 Q0,-27 6,-21 V-9Z','#8d94a0',1.5); pd('M-2.6,-17 H2.6 M0,-20 V-12','',1.6,'#5a606c'); });
      pd('M-13,-6 C-17,-18 -10,-28 0,-28 C11,-28 17,-17 12.6,-6 Q0,1 -13,-6Z',c,1.6); pd('M-12.6,-7.6 Q0,-1 12.4,-7.6 L10,-1 L5,-3.4 L0,0 L-5,-3.4 L-10,-1Z','#55515a',1.4); pd('M-4,-22 Q-8,-15 -3,-9','',1.3); for(const [x,y] of [[-5.6,-19],[-6.4,-15],[-5,-11]]) pd(`M${x-1.6},${y} l3.4,-.6`,'',1.1); pd('M4,-15 Q9,-17 9,-12 Q7,-9 4,-11Z','#7a2e3a',1.1); pd('M5,-14 h3 M5,-12 h3','',1.2,'#e6e0c8');
      pd('M-15,-18 C-14,-25 -8,-26 -5,-22 L-7,-17 L-13,-14Z','#7d8492',1.4); pd('M-11,-24 L-13,-31 L-10,-32 L-8,-25Z','#f0ead6',1.2);
      pd('M11,-21 Q19,-15 17,-8 L12,-9Z',c,1.4); dot(15,-8,3,c,1.3);
      pd('M-4,-29 C-4,-38 11,-38 12,-29 C12.4,-22 8,-19.6 4,-19.6 C0,-19.6 -4,-22 -4,-29Z',c,1.6); pd('M-4,-31 Q-2,-37.4 4,-37 Q2,-34 -1,-33 Q-2,-31 -4,-31Z','#3f4a34',1); pd('M0,-23.6 Q5,-26 10.4,-23.4 Q9,-20.6 5,-20.6 Q1,-20.6 0,-23.6Z','#2a1a20',1); pd('M2,-24 v2.4 M8,-24 v2.4','',1.6,'#f0ead6'); glowEyes(5.4,-29,1.1,'#7ff0ff',2.8); pd('M6.6,-32 l4,3 M10.4,-32.4 l-3.4,3.6','',1.2); },
    swarm(st,c){ pd('M-5,-10 L-13,-17 L-9,-21 L-2,-14Z','#6a4a7a',2); pd('M-13.6,-16 L-8.6,-22 L-11.6,-24.6 L-16.6,-19Z','#8a6a9a',1.9); dot(-13.4,-21.6,2,'#f0ead6',1.4);   // Crawling Claw
      for(const [x,h,p] of [[-3,8,st],[1.4,10,-st],[5.8,10,st],[10,8,-st]]){ const d=`M${x-1},-8 Q${x+3},${-h-7} ${x+5+p*1.6},${-h+2} L${x+4+p*2.4},-.6`; pd(d,'',6.2); pd(d,'',3.2,c); pd(`M${x+4+p*2.4},-.6 l.6,1.2`,'',2,'#5a4a3a'); }
      pd('M-8,-9 C-8,-17 4,-18 9,-13 C10,-7 4,-4 -2,-4 C-6,-4 -8,-6 -8,-9Z',c,2.1); pd('M-3,-13 q3,-2 6,-1 M-2,-9.6 q3,-1 5,0','',1.3,shade(c,-.35)); pd('M-6,-7 Q-7,-1 -1,-1.6','',5.6); pd('M-6,-7 Q-7,-1 -1,-1.6','',2.8,c); },
    boss(st){ pd('M-9,-26 Q-20,-8 -16,1 L-11,-2 L-6,1 L-1,-2 L5,1 L10,-2 L14,1 Q14,-14 8,-26Z','#23253a',1.5);   // Wight
      spun(14,-12,.3+st*.1,()=>{ halo(0,-15,9,'#5fe6ff',.3); pd('M-2.2,-2 L-2.6,-22 L0,-28 L2.6,-22 L2.2,-2Z','#c8f4ff',1.3); pd('M0,-4 V-23','',1,'#5fe6ff'); pd('M-6,-4.6 L-4,-2 H4 L6,-4.6 L4.6,.4 H-4.6Z','#8a8f9c',1.2); pd('M-1.2,.4 H1.2 V5 H-1.2Z','#3c4058',1); });
      pd('M-7,-3 C-10,-16 -7,-24 0,-24 C7,-24 10,-16 7,-3Z','#3c4058',1.5); for(const y of [-18.6,-15.4,-12.2]) pd(`M-4.4,${y} Q0,${y+2} 4.4,${y}`,'',1.6,'#c9d2de'); pd('M0,-20 V-9','',1.5,'#c9d2de'); pd('M-7.6,-8.6 H7.6 V-6 H-7.6Z','#8a8f9c',1.1); dot(0,-7.3,1.5,'#5fe6ff',.8);
      for(const s of [-1,1]){ pd(`M${s*8},-21 L${s*12},-32 L${s*14},-20Z`,'#a9b2c0',1.2); ell(s*10,-19,5,4); inked('#7d8798',1.4); } dot(13.4,-12,2.2,'#a9bccf',1.2);
      both(()=>pd('M5,-35 Q13,-26 9.4,-12 L7.4,-16 L5.6,-11 L3,-20Z','#e6e9ee',1.3)); pd('M-7,-29 C-7,-37.6 7.6,-37.6 7.8,-29 C7.8,-25 6,-24 5.4,-21.6 L4.4,-18 H-2.4 L-3.6,-22 C-6,-24 -7,-26 -7,-29Z','#a9bccf',1.5);
      pd('M-2,-22 Q1,-23.4 5,-22 L4,-19 H-1Z','#0d0f1d',.8); pd('M-1,-22 v2.6 M1.2,-22.4 v3 M3.4,-22.2 v2.8','',1,'#f0ead6'); pd('M1.6,-25.6 l-1,2 h2Z','#0d0f1d',0); glowEyes(1.4,-28,1.15,'#7ff0ff'); pd('M-5.4,-32 L0,-29.6 M2.6,-29.6 L7,-31.8','',1.5);
      pd('M-8,-32 L-10,-41 L-5.4,-36.6 L-3.6,-44 L.4,-37 L4.4,-45 L6,-36.6 L10.6,-41 L8.6,-32 Q0,-35.4 -8,-32Z','#8a8f9c',1.4); pd('M.4,-37.6 L2.4,-35 L.4,-32.4 L-1.6,-35Z','#5fe6ff',.9); } },
  dragonkin:{
    scout(st,c){ both(()=>{ pd(`M3,-13 L13,${-26-st*4} Q17,${-24-st*2} 20,${-15+st*2} L15,${-16+st} L12.6,-11 L9,-13 L6,-8Z`,shade(c,-.22),1.6); pd(`M4,-13 L13,${-25-st*4} L14.6,${-16+st} M13,${-25-st*4} L9,-13`,'',1); });
      ctx.save(); ctx.translate(0,-2.4); kobold(st,c,{tunic:'#4a6a7a'}); pd('M6.6,-9 h6 l1.2,5 -2,3.4 h-4.6 l-2,-3.4Z','#b9683a',1.4); pd('M8,-9 q1.6,-4 4,-3','',1.4); dot(12.6,-12.4,1.3,'#ffb24d',.7); ctx.restore(); },
    grunt(st,c){ spun(9.4,-8,.18+st*.1,()=>{ pd('M-1,8 V-18 H1 V8Z','#7a5230',1.2); pd('M-3,-17 L0,-25 L3,-17 L0,-15.4Z','#dfe6ee',1.2); pd('M-1.6,-15 L-6,-12 L-1.4,-11.6Z','#c0302a',.9); }); kobold(st,c); dot(9,-7.6,1.9,c,1.1); },
    tank(st,c){ const d=shade(c,-.28), b='#d9a070';   // Guard Drake
      pd(`M-11,-12 Q-22,${-12+st} -25,${-19+st*2} Q-24,-3 -10,-5Z`,c,1.5); for(const [x,p] of [[-10,-st],[5,st]]) pd(`M${x},-8 L${x+p*3},0.6 h5.4 L${x+6.6},-8Z`,d,1.4);
      pd('M-13,-9 C-14,-21 3,-22 12,-19 L12,-7 C4,-3 -12,-1 -13,-9Z',c,1.6); pd('M-9,-5 Q1,-2 10,-6.4 L10,-10 Q0,-6 -10,-8Z',b,1);
      for(const [x,y] of [[-12,-16],[-7,-19.4],[-1.6,-20.4],[4,-20.4]]) pd(`M${x-2.4},${y+2} L${x-1},${y-5} L${x+3},${y+1}Z`,'#ffb04a',1.1);
      for(const [x,p] of [[-6,st],[9,-st]]) pd(`M${x},-9 L${x+p*3},0.6 h5.6 L${x+6.8},-9Z`,c,1.4);
      pd('M7,-17 C6,-28 12,-32 19,-29 L28,-24 Q30,-20 27,-19 L29,-15.4 Q22,-10 15,-11 C9,-11 7,-13 7,-17Z',c,1.6); pd('M17,-18.6 L27,-19 L27.6,-15.6 Q22,-12.6 17,-14.6Z','#4a1210',1.1); pd('M19,-18.6 l1,2.8 1.2,-2.8Z M23,-18.8 l1,2.8 1.2,-2.8Z M21,-13.6 l1,-2.4 1,2Z','#fff3d6',.7); dot(27,-23,.9,MAP_INK,0);
      pd('M12,-29 L4,-36 L9,-26Z M16.4,-30 L12,-38 L20,-29.4Z','#e8dcc0',1.2); ell(18,-24.4,2.3,2.1); inked('#ffcf3a',1); pd('M18.6,-26 V-22.8','',1.3); pd('M14.4,-27.6 L21.6,-25.4','',1.8);
      pd('M5.4,-21 Q10,-17 9,-8 L13,-7.6 Q14.4,-17 9.6,-23.6Z','#6b7380',1.3); for(const y of [-18.6,-14.4,-10.4]) pd(`M${10+(y+18.6)*.12},${y-1.4} l4.6,-.4 -4,3Z`,'#dfe6ee',.8); },
    swarm(st,c){ pd(`M9,-4 L10.6,${-17+st}`,'',4); pd(`M9,-4 L10.6,${-17+st}`,'',1.8,'#7a5230'); figFlame(11,-19+st,.95); kobold(st,c,{k:1.15,lw:2.1,tunic:'#5a4a7a'}); },
    boss(st){ const c='#e0412b', d='#a82a1c', b='#ffcf8a';   // Young Red Dragon
      for(const s of [1,0]){ const f=st*2, X=s?-3:0; pd(`M${-4+X},-19 L${-12+X},${-43+f} Q${-24+X},${-40+f} ${-31+X*.3},${-20+f} L${-24+X},${-23+f*.6} L${-20+X},${-15} L${-14+X},${-19} L${-9+X},-11Z`,s?'#7a1c16':'#b5301f',1.4); if(!s) pd(`M-5,-19 L-12,${-42+f} L-24,${-23.6+f*.6} M-12,${-42+f} L-14,-19`,'',1.1); }
      pd(`M-9,-10 Q-20,-10 -25,${-3+st} L-29,${-6+st} L-27.6,${2+st} Q-15,4 -6,-2Z`,c,1.4); for(const [x,p] of [[-9,-st],[6,st]]) pd(`M${x},-9 L${x+p*2},.8 h6.4 L${x+7},-9Z`,d,1.3);
      pd('M-12,-9 C-13,-21 -2,-24 6,-22 C13,-20 14,-10 11,-5 C4,-1 -11,0 -12,-9Z',c,1.5); for(const [x,p] of [[-6,st],[8,-st]]) pd(`M${x},-10 L${x+p*2},.8 h6.8 L${x+7.4},-10Z M${x+p*2+4},.8 l1,-2`,c,1.3);
      pd('M2,-20 C1,-31 5,-37 11,-37 L16,-29 C12,-27 14,-20 13,-13 Q8,-9 4,-12Z',c,1.5); pd('M9,-29 C6,-24 8,-16 7.4,-11 Q10,-9 13,-12.6 C14,-20 11,-26 15,-28Z',b,1); pd('M8.4,-24 h4.4 M8.4,-20 h4.8 M8.2,-16 h5','',.9);
      for(const [x,y] of [[-8,-19],[-3,-22.4],[2,-27],[3.6,-32]]) pd(`M${x-2.4},${y+2} L${x-3.4},${y-4.4} L${x+2.4},${y}Z`,'#e8dcc0',1);
      pd('M9,-38 L-1,-45 L5,-33.6Z M13,-40 L8,-45.6 L18,-39Z','#f3e2b8',1.2); pd('M5,-33 C5,-41 14,-42 19,-39 L28,-34.6 Q30.6,-31 28,-29.4 L29.4,-26 Q22,-21.6 15,-24 C8,-24.6 5,-28 5,-33Z',c,1.5); pd('M17,-29.6 L28,-29.6 L28.4,-26.4 Q22,-23.6 16.6,-26Z','#4a1210',1); pd('M19,-29.6 l1,2.8 1.2,-2.8Z M23.4,-29.6 l1,2.8 1.2,-2.8Z M21,-25 l1,-2.2 1,2Z','#fff3d6',.7); dot(27.4,-33,1,MAP_INK,0); dot(24.8,-33.8,.8,MAP_INK,0);
      ell(16,-34.4,2.6,2.2); inked('#ffd84a',1); pd('M16.6,-36 V-32.6','',1.3); pd('M12,-38 L20,-35.2','',1.9); figFlame(31,-26,.7); } },
  bosses:{
    cinders(st){ hobgoblin(st,{skin:'#d9583b',plate:'#3d3440',dark:'#ff8a2a',helm:'#352c36',shine:'#6a5a68',cape:'#4a1420',horn:'#4a3a34',gold:'#ffb24d',blade:'#5a4a50',collar:'#a82a2a',eye:'#ffd23a',fire:true}); } },
};
// Paint a foe with its feet at (0,0) of the current space, one unit = a tenth of its radius.
function drawFoe(look, role, color, step, boss){
  const art=boss&&FOE_ART.bosses[look] || (FOE_ART[look]||FOE_ART.goblins)[role] || FOE_ART.goblins.grunt;
  const z=(FOE_SIZE[role]||FOE_SIZE.grunt).k; ctx.save(); ctx.scale(z,z);
  const m=ctx.getTransform(), k=Math.min(12,Math.ceil(Math.hypot(m.a,m.b)*4)/4), pose=Math.round(step*FOE_POSES), key=look+role+color+pose+'@'+k, B=FOE_BOX;
  let c=foeSprites.get(key);
  if(!c){ if(foeSprites.size>240) foeSprites.clear();
    c=document.createElement('canvas'); c.width=Math.ceil((B.r-B.l)*k); c.height=Math.ceil((B.b-B.t)*k); const keep=ctx; ctx=c.getContext('2d');
    try{ ctx.scale(k,k); ctx.translate(-B.l,-B.t); ctx.lineJoin='round'; ctx.lineCap='round'; art(pose/FOE_POSES,color); } finally { ctx=keep; } foeSprites.set(key,c); }
  ctx.drawImage(c,B.l,B.t,c.width/k,c.height/k); ctx.restore();
}
