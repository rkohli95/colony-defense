// Warden's Watch: the lands and the bosses of the story scenes, and what is said on arrival at a new map. Loaded after render.js; the scenes
// are painted by panel-scenes.js and played by panels.js.
// ===================== ARRIVAL SCENE =====================

// Backdrops, by region name. sky = top and horizon colours; far = the skyline (SKYLINES); orb = a sun or moon
// [colour, x 0..1, y 0..1, radius]; air = drifting bits [colour, count, x speed, y speed, size].
const VISTAS = {
  'Wildwood Grove':       { sky:['#5fa3bf','#f6e6b4'], far:'trees',    orb:['#fff6d0',0.78,0.16,26], air:['#e8d26a',16,-26,18,2.4] },
  'Frostpeak Pass':       { sky:['#5f86b0','#e9f1f7'], far:'peaks',    orb:['#ffffff',0.2,0.14,20],  air:['#ffffff',60,-34,46,2.2] },
  'Shadowcursed Moor':    { sky:['#171029','#7a5488'], far:'ruins',    orb:['#e9e2c4',0.76,0.15,30], air:['#a7e0b0',18,8,-9,1.8] },
  'Emberforge Undercity': { sky:['#1a0a08','#c04a1c'], far:'city',     air:['#ffa04a',44,10,-42,1.8] },
  'Saltwind Coast':       { sky:['#3f97c2','#fdeabf'], far:'sea',      orb:['#fff3c4',0.24,0.17,28], air:['#ffffff',14,-60,-6,1.6] },
  'Sunscorch Dunes':      { sky:['#d9772e','#ffe6a6'], far:'dunes',    orb:['#fffbe0',0.7,0.16,38],  air:['#fff0c0',46,-120,10,1.6] },
  'Drowned Temple':       { sky:['#0c2c33','#5fae9f'], far:'columns',  air:['#c8fff0',26,4,-20,2] },
  'Crystal Hollow':       { sky:['#10153a','#7a68c4'], far:'crystals', air:['#c9f4ff',34,6,-12,1.9] },
  'Stormspire Heights':   { sky:['#232a3e','#a3aec4'], far:'peaks',    storm:true, air:['#d8e4f4',70,-60,330,1.2] },
  'Obsidian Citadel':     { sky:['#120a1e','#9a3440'], far:'castle',   air:['#ff8a5a',40,-14,-30,1.8] },
};
// Skylines: each draws dark shapes standing on y=0, W wide and about H tall, seeded by R. c = fill, l = its lit side.
const SKYLINES = {
  hump:(g,W,H,R,c,n)=>{ g.fillStyle=c; g.beginPath(); g.moveTo(0,40); g.lineTo(0,-H*0.4); for(let i=0;i<n;i++){ const x=W*(i+1)/n; g.quadraticCurveTo(x-W/n/2,-H*(0.45+R()*0.75),x,-H*(0.25+R()*0.25)); } g.lineTo(W,40); g.fill(); },
  poly:(g,c,pts)=>{ g.fillStyle=c; g.beginPath(); for(const [x,y] of pts) g.lineTo(x,y); g.closePath(); g.fill(); },
  trees(g,W,H,R,c,l){ g.translate(0,H*0.14); this.hump(g,W,H*0.8,R,l,4); for(let x=-10;x<W;x+=15+R()*16){ const h=H*(0.4+R()*0.55), w=h*0.42; g.fillStyle=c; g.fillRect(x-2.5,-h*0.3,5,h*0.3); for(let k=0;k<3;k++) this.poly(g,c,[[x-w*(1-k*0.25),-h*(0.16+k*0.24)],[x,-h*(0.6+k*0.2)],[x+w*(1-k*0.25),-h*(0.16+k*0.24)]]); } },
  peaks(g,W,H,R,c,l){ for(let i=0;i<7;i++){ const x=W*(i+0.2+R()*0.6)/7, h=H*(0.75+R()*0.85), w=h*(0.6+R()*0.25);
    this.poly(g,c,[[x-w,20],[x,-h],[x+w,20]]); this.poly(g,l,[[x,-h],[x+w,20],[x+w*0.15,20],[x-w*0.08,-h*0.5]]);
    this.poly(g,'#f4f9fd',[[x,-h],[x+w*0.27,-h*0.73],[x+w*0.1,-h*0.79],[x,-h*0.68],[x-w*0.12,-h*0.77],[x-w*0.27,-h*0.73]]); } },
  ruins(g,W,H,R,c,l){ this.hump(g,W,H*0.55,R,l,3); for(let i=0;i<6;i++){ const x=W*(i+0.2+R()*0.5)/6, h=H*(0.45+R()*0.6), w=16+R()*18; this.poly(g,c,[[x-w,10],[x-w,-h],[x-w*0.4,-h*0.86],[x,-h*1.06],[x+w*0.4,-h*0.7],[x+w,-h*0.78],[x+w,10]]); g.fillStyle=l; g.fillRect(x-w*0.3,-h*0.55,w*0.4,h*0.2);
    g.strokeStyle=c; g.lineWidth=3; g.beginPath(); const tx=x+w+22; g.moveTo(tx,5); g.lineTo(tx+2,-h*0.7); g.moveTo(tx+1,-h*0.4); g.lineTo(tx-13,-h*0.62); g.moveTo(tx+1,-h*0.5); g.lineTo(tx+14,-h*0.8); g.stroke(); } },
  city(g,W,H,R,c,l){ for(let i=0;i<13;i++){ const x=W*i/12, w=W/26+R()*14, h=H*(0.4+R()*0.8); g.fillStyle=c; g.fillRect(x-w,-h,w*2,h+20); if(i%3===1) this.poly(g,c,[[x-w*1.2,-h],[x,-h-w*1.5],[x+w*1.2,-h]]); g.fillStyle='#ffb04a'; for(let k=0;k<5;k++) if(R()<0.75) g.fillRect(x-w*0.6+R()*w,-h*(0.2+R()*0.65),4,7); } },
  sea(g,W,H,R,c,l){ g.fillStyle='#3f9ab0'; g.fillRect(0,-H*0.34,W,H); g.fillStyle='rgba(255,255,255,.5)'; for(let i=0;i<44;i++) g.fillRect(R()*W,-H*0.32+R()*H*0.3,10+R()*30,1.6);
    for(const x of [0.16,0.64]){ const X=W*x, y=-H*0.3; this.poly(g,'#5a3a22',[[X-26,y-4],[X+28,y-4],[X+20,y+7],[X-18,y+7]]); this.poly(g,'#f7ecd0',[[X,y-46],[X,y-7],[X+24,y-9]]); this.poly(g,'#d9583b',[[X-3,y-40],[X-3,y-8],[X-20,y-9]]); }
    this.poly(g,c,[[W*0.76,20],[W*0.82,-H*0.75],[W*0.88,-H*0.9],[W,-H*0.95],[W,20]]); this.poly(g,'#f7ecd0',[[W*0.9,-H*0.9],[W*0.905,-H*1.4],[W*0.925,-H*1.4],[W*0.93,-H*0.9]]); g.fillStyle='#d9583b'; g.fillRect(W*0.902,-H*1.5,W*0.026,H*0.1); },
  dunes(g,W,H,R,c,l){ for(const [x,s] of [[0.2,1],[0.34,0.6],[0.8,0.8]]){ const X=W*x, h=H*s; this.poly(g,c,[[X-h,10],[X,-h],[X+h,10]]); this.poly(g,l,[[X,-h],[X+h,10],[X+h*0.2,10]]); } this.hump(g,W,H*0.45,R,l,3); },
  columns(g,W,H,R,c,l){ g.fillStyle=c; g.fillRect(0,-H*0.22,W,H); for(let i=0;i<10;i++){ const x=W*(i+0.5)/10, h=H*(R()<0.6?1.15:0.4+R()*0.4), w=12; g.fillStyle=c; g.fillRect(x-w,-h,w*2,h); g.fillStyle=l; g.fillRect(x+2,-h,w*0.55,h); g.fillStyle=c; g.fillRect(x-w-5,-h-8,w*2+10,10); if(h>H) this.poly(g,c,[[x-w-10,-h-8],[x-w-10,-h-20],[x+w+10,-h-20],[x+w+10,-h-8]]); }
    this.poly(g,c,[[W*0.3,-H*1.3],[W*0.5,-H*1.75],[W*0.7,-H*1.3]]); g.fillRect(W*0.3,-H*1.32,W*0.4,H*0.15); },
  crystals(g,W,H,R,c,l){ this.hump(g,W,H*0.5,R,c,4); for(let i=0;i<13;i++){ const x=W*(i+R())/13, h=H*(0.5+R()*0.95), w=9+R()*13, k=(R()-0.5)*h*0.5, col=['#5fc8e0','#a878e0','#4a66b8'][i%3];
    this.poly(g,col,[[x-w,10],[x-w+k*0.7,-h*0.75],[x+k,-h],[x+w+k*0.7,-h*0.72],[x+w,10]]); this.poly(g,'rgba(255,255,255,.35)',[[x-w,10],[x-w+k*0.7,-h*0.75],[x+k,-h],[x+k*0.6,-h*0.6],[x-w*0.2,10]]); } },
  castle(g,W,H,R,c,l){ this.hump(g,W,H*0.5,R,l,3); const T=(x,w,h)=>{ g.fillStyle=c; g.fillRect(x-w,-h,w*2,h+20); for(let k=-1;k<=1;k++) g.fillRect(x+k*w*0.9-w*0.24,-h-9,w*0.48,10); this.poly(g,c,[[x-w*1.15,-h-6],[x,-h-w*2.6],[x+w*1.15,-h-6]]); g.fillStyle='#ff9a4a'; g.fillRect(x-3,-h*0.8,6,12); g.fillRect(x-3,-h*0.5,6,12); };
    g.fillStyle=c; g.fillRect(W*0.16,-H*0.65,W*0.68,H); for(const [x,w,h] of [[0.16,17,0.95],[0.33,14,1.15],[0.5,24,1.6],[0.67,14,1.15],[0.84,17,0.95]]) T(W*x,w,H*h); },
};

// Boss portraits: busts in a 200x200 box, faces to the viewer, drawn with the hero portraits' ink line. By faction.
const mirrored = s => s+`<g transform="translate(200 0) scale(-1 1)">${s}</g>`;
// `A` = the colours of the hobgoblin, so a named one can differ (BOSS_LOOKS in foes.js).
const HOB = { cape:'#7a1f1f', iron:'#59606c', light:'#8d96a3', horn:'#e8dcc0', gold:'#e7c25a', collar:'#8a6a48', crest:'#c0302a', extra:'', top:'' };
const BOSS_ART = {
  goblins: (A=HOB) => { const P=svgP, E=svgE, L=svgL, sk='#d9583b', dk='#a83c26', li='#f07f55', fe=A.iron, fl=A.light, W=4; return `
    ${P('M22 200C16 150 34 112 62 100L138 100C166 112 184 150 178 200Z',A.cape,W)}
    ${A.extra}${mirrored(P('M84 132C62 118 34 122 20 146C10 166 10 186 12 200L74 200Z',fe,W)+L('M22 158C34 146 54 142 70 146',fl,4)+P('M26 146L4 118L42 132Z',A.horn,3.4)+P('M48 130L36 98L64 124Z',A.horn,3.4)+E(34,176,4,4,A.gold,2.4)+E(54,164,4,4,A.gold,2.4))}
    ${P('M62 200L68 146L132 146L138 200Z','#3a2a20',W)}${P('M84 166L100 158L116 166L112 192L100 200L88 192Z',A.gold,3.4)}${E(100,177,7,7,'#c0302a',2.8)}
    ${mirrored(P('M66 128C56 134 50 146 54 158L66 152L70 164L82 154L92 164L100 154L100 126Z',A.collar,3.6)+L('M66 142L72 150M82 140L86 150','#5e452c',2.4))}
    ${mirrored(P('M56 84L6 54C10 80 24 102 56 108Z',sk,W)+P('M50 88L20 68C26 84 36 94 50 100Z',dk,2)+`<circle cx="25" cy="86" r="7" fill="none" stroke="#e7c25a" stroke-width="3.4"/>`)}
    ${P('M100 34C68 34 52 54 52 82C52 104 56 120 68 134C78 145 90 149 100 149C110 149 122 145 132 134C144 120 148 104 148 82C148 54 132 34 100 34Z',sk,W)}
    <path d="M118 38C138 46 146 62 146 82C146 104 142 120 131 132C122 142 112 146 104 147C126 128 132 76 118 38Z" fill="${dk}" opacity=".7"/>
    ${P('M66 116C78 108 122 108 134 116C134 130 120 140 100 140C80 140 66 130 66 116Z','#3a0f0a',3.4)}
    ${mirrored(P('M72 126C70 112 72 102 78 94C84 104 86 114 84 128Z','#fff3d6',3))}${P('M88 116L92 125L96 116ZM104 116L108 125L112 116Z','#fff3d6',2)}${P('M90 139L94 130L98 140ZM102 140L106 130L110 139Z','#fff3d6',2)}
    ${P('M88 88C86 100 90 106 100 106C110 106 114 100 112 88Z',li,3.2)}<ellipse cx="94" cy="100" rx="3" ry="2.4" fill="${INK}"/><ellipse cx="106" cy="100" rx="3" ry="2.4" fill="${INK}"/>
    ${mirrored(P('M62 80C68 72 84 74 92 86C84 94 68 94 62 80Z','#ffe14a',3.2)+`<ellipse cx="79" cy="84" rx="3.6" ry="6" fill="${INK}"/>`+P('M54 70C66 62 86 68 98 84L95 90C82 78 68 76 57 80Z',dk,3.2))}
    ${L('M126 58L134 78M131 92L136 106','#ffc0a0',3.2)}
    ${P('M50 66C48 36 72 20 100 20C128 20 152 36 150 66C138 54 120 50 100 50C80 50 62 54 50 66Z',fe,W)}${L('M60 50C70 36 84 30 98 29',fl,5)}${P('M92 22L108 22L112 66L100 78L88 66Z',fl,3.4)}
    ${mirrored(P('M54 54C34 52 20 36 22 8C32 26 46 32 66 32Z',A.horn,W)+L('M30 28L38 22M40 40L48 32','#b09a70',2.6)+E(66,48,3.4,3.4,A.gold,2.2))}
    ${A.top||P('M92 24C82 8 92 -2 108 2C124 -2 140 8 146 24C132 16 124 18 108 26Z',A.crest,3.4)}`; },
  undead: () => { const P=svgP, E=svgE, L=svgL, sk='#a9bccf', dk='#6f84a0', cl='#2a2c40', cd='#1a1b2b', W=4; return `
    ${P('M14 200C16 146 40 104 64 88C70 40 84 22 100 22C116 22 130 40 136 88C160 104 184 146 186 200Z',cd,W)}
    ${mirrored(P('M88 140C58 126 30 136 20 158C12 176 12 190 14 200L82 200Z',cl,W)+P('M22 156C40 136 62 134 82 144L78 158C60 150 42 154 30 170Z','#7d8798',3.4)+P('M36 146L26 118L50 138Z','#a9b2c0',3)+P('M58 138L56 112L70 138Z','#a9b2c0',3)+L('M34 184L30 200M52 176L50 200','#14152a',3))}
    ${mirrored(P('M66 70C46 92 46 138 40 172L52 162L54 182L66 160L74 172C76 140 72 110 78 92Z','#e6e9ee',3.4)+L('M58 104C56 124 54 140 52 156M68 110C66 130 66 144 64 156','#a8b0c0',2.4))}
    ${P('M80 146L100 160L120 146L124 200L76 200Z','#3c4058',3.6)}${mirrored(L('M96 170C90 166 84 168 80 172M96 182C90 178 84 180 79 184','#c9d2de',4))}${L('M100 162L100 200','#c9d2de',4)}
    ${P('M100 42C74 42 64 60 64 84C64 100 70 108 74 118C78 136 86 152 100 152C114 152 122 136 126 118C130 108 136 100 136 84C136 60 126 42 100 42Z',sk,W)}
    <path d="M114 46C130 54 134 68 134 84C134 100 128 108 124 118C120 134 114 148 104 150C122 124 126 86 114 46Z" fill="${dk}" opacity=".65"/>
    ${mirrored(P('M72 104C80 108 84 118 82 132C76 124 73 116 72 104Z',dk,2))}
    ${mirrored(P('M70 86C74 74 90 74 96 88C94 102 74 104 70 86Z','#0d0f1d',3.2)+`<circle cx="84" cy="89" r="11" fill="#5fe6ff" opacity=".28"/><circle cx="84" cy="89" r="5.4" fill="#7ff0ff"/><circle cx="84" cy="89" r="2.4" fill="#fff"/>`+P('M64 74C76 66 90 72 98 84L94 87C84 78 74 77 66 81Z',dk,2.8))}
    ${P('M100 96L93 110L98 108L100 112L102 108L107 110Z','#0d0f1d',2)}
    ${P('M82 122C92 116 108 116 118 122C116 138 110 142 100 142C90 142 84 138 82 122Z','#0d0f1d',3)}${P('M85 122L88 129L91 120L95 128L98 119L102 119L105 128L109 120L112 129L115 122C106 117 94 117 85 122Z','#f0ead6',1.8)}${P('M89 138L92 131L96 140L99 133L102 133L104 140L108 131L111 138C106 142 94 142 89 138Z','#f0ead6',1.8)}
    ${L('M108 48L104 60L110 66M76 112L82 114',dk,2.4)}
    ${P('M58 62L54 24L70 42L78 8L90 36L100 -2L110 36L122 8L126 34L134 40L146 24L142 62C128 54 114 52 100 52C86 52 72 54 58 62Z','#8a8f9c',W)}${L('M64 52C78 45 90 44 100 44','#d3d8e2',3.6)}${P('M100 26L107 38L100 50L93 38Z','#5fe6ff',3)}${E(76,46,3.6,3.6,'#5fe6ff',2.4)}${E(124,46,3.6,3.6,'#5fe6ff',2.4)}`; },
  dragonkin: () => { const P=svgP, E=svgE, L=svgL, sk='#d9402b', dk='#9a2418', li='#f27a4a', be='#f3c98a', W=4; return `
    ${mirrored(P('M70 140C40 116 26 74 -14 30C-18 72 -24 110 -30 150C-14 138 -6 144 2 160C10 146 22 150 32 170C42 158 56 166 66 184Z','#7d1a14',W)+L('M66 142C40 116 18 76 -12 34M66 144C44 134 18 136 2 158M66 150C52 146 40 154 32 168','#c8452e',4))}
    ${P('M52 200C50 160 62 136 70 118L130 118C138 136 150 160 148 200Z',sk,W)}${P('M72 200C72 170 78 150 82 136L118 136C122 150 128 170 128 200Z',be,3.4)}${L('M77 158C90 164 110 164 123 158M74 176C90 183 110 183 126 176M73 192C90 199 110 199 127 192','#c08a4a',3)}
    ${mirrored(P('M58 164L40 158L55 178ZM62 142L44 132L56 156Z',be,3)+L('M60 182C62 176 66 176 68 182M62 160C64 154 68 154 70 160',dk,3))}
    ${mirrored(P('M66 58C48 50 34 26 40 -8C50 14 66 26 88 36Z','#f3dfae',W)+L('M44 14L52 12M50 28L60 22M60 40L70 32','#b8975a',3)+P('M56 82L22 66L46 90L20 98L50 104L34 120L62 112Z',li,3.6))}
    ${P('M100 28C76 28 58 44 56 72C55 88 62 98 68 106C70 126 80 150 100 150C120 150 130 126 132 106C138 98 145 88 144 72C142 44 124 28 100 28Z',sk,W)}
    <path d="M116 32C134 42 142 56 142 72C142 88 137 97 130 105C128 124 120 144 106 148C122 120 128 74 116 32Z" fill="${dk}" opacity=".65"/>
    ${P('M72 124C82 134 118 134 128 124C126 146 116 160 100 160C84 160 74 146 72 124Z','#4a0f0a',3.4)}${P('M92 146C96 142 104 142 108 146L104 158L96 158Z','#f27a7a',2.4)}
    ${mirrored(P('M75 128L79 144L85 131ZM88 132L91 143L96 133Z','#fff6e0',2.4)+P('M80 151L84 141L89 155Z','#fff6e0',2.2))}
    ${P('M76 92C70 104 68 116 72 126C84 136 116 136 128 126C132 116 130 104 124 92C116 84 84 84 76 92Z',li,3.6)}
    ${mirrored(P('M80 108C82 100 92 100 94 108C90 114 84 114 80 108Z','#3a0a06',2.6)+L('M78 120C82 124 88 126 94 126',dk,2.6))}
    ${mirrored(P('M62 76C68 64 86 68 94 82C86 92 68 92 62 76Z','#ffd23a',3.2)+`<circle cx="79" cy="79" r="5" fill="#ff8a2a"/><ellipse cx="79" cy="79" rx="2.2" ry="7.4" fill="${INK}"/>`+P('M52 68C62 52 84 58 99 80L95 86C82 72 68 68 56 76Z',dk,3.2))}
    ${P('M100 12L108 34L100 44L92 34ZM100 38L107 54L100 64L93 54ZM100 60L106 72L100 82L94 72Z',be,3)}
    ${mirrored(L('M76 48C80 44 84 44 87 48M68 58C71 55 75 55 77 58',dk,2.8))}`; },
};
// The Count of Cinders: the same hobgoblin in burnt plate, a noble's high collar, a crest and horn tips on fire.
const flameB = (x,y,k) => `<g transform="translate(${x} ${y}) scale(${k})">${svgP('M0 -40C10 -24 24 -16 20 4C17 18 -17 18 -20 4C-22 -8 -12 -12 -10 -24C-4 -20 -4 -30 0 -40Z','#ff7a1f',3.4/k)}<path d="M1 -16C8 -6 13 0 10 7C6 14 -8 14 -11 6C-12 -2 -4 -4 1 -16Z" fill="#ffe06a"/></g>`;
BOSS_ART.cinders = () => BOSS_ART.goblins({ cape:'#3a0f1a', iron:'#3b323d', light:'#ff9a3c', horn:'#54423a', gold:'#ffb24d', collar:'#2a2028',
  extra: mirrored(svgP('M78 150L30 44C16 74 14 108 34 140L70 170Z','#a82a2a',4)+svgL('M34 60C26 84 28 108 42 132','#ffb24d',3)),
  top: flameB(100,24,0.92)+mirrored(flameB(23,12,0.42))+[[30,40],[172,62],[16,96],[186,118],[150,14]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="#ffb24d"/>`).join('') });
const bossSVG = k => `<svg xmlns="http://www.w3.org/2000/svg" width="816" height="660" viewBox="-36 -20 272 220" aria-hidden="true">${(BOSS_ART[k]||BOSS_ART.goblins)()}</svg>`;


// Called by resumePending() when a region has just been loaded and nothing is left to pick. Then any waiting class or ability picks.
function arrive(){ S.arrive=false; if(yearOn()){ beginStory(); if(yearBook()) return yearArrive(); if(settings.scenes) return openScene(); return pendingPick(); } const was=G.story; beginStory(); castParty(); if(bookNow()) return openBookArrive();   // a book of the saga (book.js)
  if(G.story!==was && G.mc && !S.regionIdx && storyNow()) return openIntro(()=>openScene());   // a new story opens with its main character
  if(settings.scenes) openScene(); else pendingPick(); }
const leadHero = () => S.towers.reduce((a,t)=>!a||t.level>a.level?t:a,null);
// Story lines for this map, most specific first (see STORY). With none written, the boss shouts its war cry.
function sceneLines(){
  const tale=storyIn(); if(tale?.length) return tale;   // the campaign story of this phase (story.js)
  const i=S.regionIdx, own=!G.side && (STORY[`${G.faction}:${G.phase}:${i}`] || STORY[`${G.faction}:${i}`]);
  const lines=(own||[{who:'boss', text:faction().units.boss.cry}]).map(l=>({...l, text:l.text?.replace(/\[region\]/g,S.region.name), hero:l.who==='hero'?(l.sp&&S.towers.find(t=>t.sp===l.sp))||leadHero():null}));
  return lines.filter(l=>l.text && (l.who!=='hero'||l.hero));   // a hero line needs a hero to say it
}
