// Warden's Watch: the music of the battles. One row per map of the three books, each with its own tune. Loaded before music.js, which plays it.
// ===================== BATTLE MUSIC =====================
// A row: name | feel (what the band does under the tune, FEEL) | color (what is heard only there, COLOR) | bar (seconds; the clock is the sound card's, so
// the speed of the battle never touches tempo or pitch, Ravi's rule) | A, B (two tunes of eight bars, note:beats) over the chords CA, CB | leads (who plays
// them in turn: [instrument, half tones up, loudness]) | db (evened out for a phone's speaker).
// Ravi's pick "Both": the tune comes and goes (FORM), with stretches of drums and color between, so a long map or a retry does not wear it out.
// Calm (between waves) and fight share one running count of bars, so the piece never starts over. A boss plays the same two tunes its own way: battle() in
// music.js.
// After writing one: node tests/music.test.js checks the beats of every bar and that every long note belongs to its chord.
const FORM = ['-','A','B','-','A','-'];   // six rounds of eight bars; the next time through, the leads change places
const roll = (i,j) => { const x=Math.sin(i*127.1+j*311.7)*43758.5; return x-Math.floor(x); };   // small changes from bar to bar, the same each time
const chop = (I,b,t,s,c,v,at) => { for(const j of at) [c[1],c[2],c[0]+12].forEach((m,q)=>I.lute(b,t+j*s+q*.012,m,s*.7,v,q*.2-.1)); };
// (I = the band, b = where it goes, t = the time, i = the bar, s = one beat, c = the chord, h = 0 calm, 1 fight, 2 boss)
const FEEL = {
  march:{ beats:4, play(I,b,t,i,s,c,h){ const P=[c[0]-12,c[0],c[2],c[0]+12,c[0]-12,c[2],c[0]+12,c[1]+12]; if(!h){ I.lute(b,t,c[0]-12,3,.5,-.2); I.lute(b,t+s,c[2],2,.34,.2); I.lute(b,t+2*s,c[0]+12,2,.36,.2); I.lute(b,t+3*s,c[1]+12,2,.3,.1); if(i%2) I.drum(b,t+2*s,.16,80,.3,.4); return; }
      for(let j=0;j<8;j++) I.lute(b,t+j*s/2,P[j],.4,j%4?.44:.6,j%2?.25:-.25); I.drum(b,t,.6,76,.32); I.drum(b,t+1.5*s,.34,84,.24); I.drum(b,t+2*s,.5,76,.28); I.drum(b,t+s,.24,150,.12); I.drum(b,t+3*s,.28,150,.12); if(i%8===7) for(let j=0;j<4;j++) I.drum(b,t+(3+j/4)*s,.2+j*.06,130,.12); } },
  ice:{ beats:3, play(I,b,t,i,s,c,h){ const n=[c[0]+24,c[2]+12,c[1]+24,c[2]+12,c[0]+24,c[1]+12]; for(let j=0;j<(h?6:3);j++) if(roll(i,j)>(h?.18:.3)) I.bell(b,t+j*s/(h?2:1),n[h?j:j*2],j?.05:.075,1.8,j%2?.45:-.45); if(i%4===0) I.wind(b,t,s*10,.045,620); if(i%2===0) I.choir(b,t,[c[0],c[2]],s*(h?3:5),.16,0); if(!h) return;
      I.lute(b,t,c[0]-12,1.6,.5,-.2); I.lute(b,t+s,c[2],1,.3,-.1); I.lute(b,t+s*2,c[0]+12,1,.3,.1); I.drum(b,t,.42,92,.26,.6); I.drum(b,t+s*2,.24,120,.18,.6); if(i%2) I.drum(b,t+s*2.5,.18,120,.14,.6); for(let j=0;j<3;j++) I.jingle(b,t+j*s,j?.022:.045,.06); } },
  forge:{ beats:4, play(I,b,t,i,s,c,h){ I.anvil(b,t+s*(i%2?3:1),h?.05:.028); if(!h){ I.lute(b,t,c[0]-12,3,.32,-.2); I.choir(b,t,[c[0]-12,c[2]-12],s*4,.16,0,true); return; }
      if(roll(i,3)>.45) I.anvil(b,t+s*3.5,.032,2500); I.drum(b,t,.75,60,.42); I.drum(b,t+s*.75,.3,66,.24); I.drum(b,t+s*2,.6,60,.36); I.drum(b,t+s*3,.26,120,.16); for(const j of [0,.75,1.5,2,2.75,3.5]) I.lute(b,t+j*s,c[0]+(j===1.5||j===3.5?12:j===2?-12:0),.4,.55,-.25); I.choir(b,t,[c[0]-12,c[2]-12],s*4,.18,0,true); } },
  drowned:{ beats:6, play(I,b,t,i,s,c,h){ const n=[c[0],c[2],c[0]+12,c[1]+12,c[0]+12,c[2]]; I.choir(b,t,[c[0],c[1],c[2]],s*6,h?.2:.24,0,true); for(let j=0;j<6;j++) if(h||j%2===0) I.lute(b,t+j*s,n[j]-(j?0:12),1.8,j?.17:.32,j%2?.35:-.35,true); for(let j=0;j<12;j++) if(roll(i,j)>(h?.74:.84)) I.drop(b,t+j*s/2,[c[0],c[1],c[2]][j%3]+24+(j%2?12:0),.045,roll(j,i)*1.4-.7); if(!h) return;
      I.drum(b,t,.5,70,.45,.3); I.drum(b,t+s*3,.34,82,.34,.3); I.drum(b,t+s*(i%2?5:4),.18,110,.2,.3); } },
  flow:{ beats:6, play(I,b,t,i,s,c,h){ const n=[c[0],c[2],c[0]+12,c[1]+12,c[0]+12,c[2]]; if(i%2===0) I.choir(b,t,[c[0],c[2]],s*(h?6:10),.16,0); for(let j=0;j<6;j++) if(h||j%3===0) I.lute(b,t+j*s,n[j]-(j?0:12),1.6,j%3?.3:.5,j%2?.3:-.3); if(!h) return;
    I.drum(b,t,.46,78,.34,.5); I.drum(b,t+s*3,.36,92,.26,.5); if(i%2) I.drum(b,t+s*5,.2,120,.16,.6); for(const j of [0,2,3,5]) I.jingle(b,t+j*s,j%3?.018:.035,.07); } },
  walk:{ beats:3, play(I,b,t,i,s,c,h){ I.lute(b,t,c[0]-12,s*2.6,.5,-.3); chop(I,b,t,s,c,h?.22:.16,h?[1,2]:[1]); if(!h) return; I.drum(b,t,.44,96,.24,.7); I.drum(b,t+s*2,.24,140,.14); if(i%4===3) I.drum(b,t+s*2.5,.2,140,.12); for(let j=0;j<3;j++) I.jingle(b,t+j*s,j?.022:.045); } },
  gallop:{ beats:3, play(I,b,t,i,s,c,h){ if(!h){ I.lute(b,t,c[0]-12,3,.5,-.2); I.lute(b,t+s*1.5,c[2],2,.3,.2); I.lute(b,t+s*2,c[0]+12,2,.3,.2); return; } for(const [j,m,v] of [[0,c[0],.55],[.5,c[2],.3],[1,c[0]+12,.42],[1.5,c[2],.3],[2,c[1]+12,.42],[2.5,c[0]+12,.34]]) I.lute(b,t+j*s,m,.4,v,j%1?.25:-.25);
    I.drum(b,t,.6,82,.28); I.drum(b,t+s,.24,124,.12); I.drum(b,t+s*1.5,.34,96,.18); I.drum(b,t+s*2.5,.3,110,.14); if(i%2) I.drum(b,t+s*2,.24,150,.1); } },
  creep:{ beats:4, play(I,b,t,i,s,c,h){ if(i%2===0) I.choir(b,t,[c[0]-12,c[2]-12],s*(h?6:7),h?.2:.15,0,true); I.lute(b,t,c[0],.5,.5,-.3); if(h){ I.lute(b,t+s*1.5,c[2],.35,.36,.3); I.lute(b,t+s*2.5,c[1],.35,.36,.3); if(roll(i,5)>.4) I.lute(b,t+s*3.5,c[0]+12,.3,.3,.1); } else if(i%2) I.lute(b,t+s*2.5,c[1],.6,.32,.3); if(!h) return;
    I.drum(b,t,.5,66,.4,.4); I.drum(b,t+s*.35,.3,62,.34,.3); I.drum(b,t+s*2,.4,72,.32,.4); if(roll(i,9)>.5) I.drum(b,t+s*3.5,.22,150,.1); } },
  stomp:{ beats:4, play(I,b,t,i,s,c,h){ I.lute(b,t,c[0]-12,1.4,.55,-.3); I.lute(b,t+s*2,c[2]-12,1.4,.45,-.3); chop(I,b,t,s,c,h?.24:.15,h?[1,3]:[3]); if(!h) return; I.drum(b,t,.7,72,.32); I.drum(b,t+s*2,.6,72,.3); for(const j of [1,3]){ I.drum(b,t+j*s,.34,170,.1); I.jingle(b,t+j*s,.07,.12); } if(i%2) I.drum(b,t+s*2.5,.34,90,.2); } },
  sway:{ beats:4, play(I,b,t,i,s,c,h){ I.lute(b,t,c[0]-12,2.2,.5,-.2); I.lute(b,t+s*1.5,c[2],1.4,h?.36:.26,.2); I.lute(b,t+s*3,c[0]+12,1,h?.36:.26,.1); if(!h) return; I.lute(b,t+s*2.5,c[1],.8,.3,.3); I.drum(b,t,.62,78,.36); I.drum(b,t+s*1.5,.28,190,.09); I.drum(b,t+s*2,.46,84,.3); I.drum(b,t+s*3,.28,190,.09); I.drum(b,t+s*3.5,.2,190,.08); for(let j=0;j<8;j++) I.jingle(b,t+j*s/2,j%2?.014:.028,.05); } },
  grand:{ beats:4, play(I,b,t,i,s,c,h){ I.choir(b,t,c,s*4,h?.26:.22,0); const n=[c[0]-12,c[2],c[0]+12,c[1]+12]; for(let j=0;j<4;j++) if(h||j%2===0) I.lute(b,t+j*s,n[j],1.8,.42,j%2?.3:-.3); if(!h) return; I.drum(b,t,.62,66,.5,.6); I.drum(b,t+s*2,.42,74,.42,.6); I.drum(b,t+s*3,.24,110,.2); if(i%4===3) for(let j=0;j<4;j++) I.drum(b,t+(3+j/4)*s,.16+j*.07,100,.16); } },
  anthem:{ beats:3, play(I,b,t,i,s,c,h){ I.choir(b,t,[c[0]-12,...c],s*3,h?.26:.2,0); I.lute(b,t,c[0]-12,2.2,.5,-.3); I.lute(b,t+s,c[2],1.6,.3,.1); I.lute(b,t+s*2,c[0]+12,1.6,.3,.3); if(!h) return; I.drum(b,t,.66,62,.55,.6); I.drum(b,t+s*2,.36,78,.3,.6); if(i%2) I.drum(b,t+s*2.5,.26,90,.22); } },
  dirge:{ beats:4, play(I,b,t,i,s,c,h){ I.choir(b,t,[c[0]-12,c[2]-12,c[1]],s*4,h?.24:.18,0,true); I.lute(b,t,c[0]-12,2.4,.45,-.2,true); if(h){ I.lute(b,t+s*2,c[2],1.6,.32,.2); I.lute(b,t+s*3,c[1],1.2,.28,.3); I.drum(b,t,.6,58,.6,.5); I.drum(b,t+s*3,.26,64,.3,.5); I.drum(b,t+s*3.5,.34,64,.3,.5); } } },
  hum:{ beats:4, play(I,b,t,i,s,c,h){ I.drone(b,t,[c[0]-12,c[2]-12,c[0]],s*4,h?.13:.11,h?760:560); I.drum(b,t,h?.6:.34,62,.4,.35); I.drum(b,t+.26,h?.38:.2,58,.36,.25); if(!h) return; I.drum(b,t+s*2,.46,62,.4,.35); I.drum(b,t+s*2+.26,.3,58,.36,.25); [c[0],c[2],c[0]+12,c[1]+12].forEach((m,j)=>I.lute(b,t+(j+.5)*s,m,1.4,.3,j%2?.35:-.35,true)); } },
};
const COLOR = {   // n = beats of the bar
  bells(I,b,t,i,s,c,h,n){ for(let j=0;j<n;j++) if(roll(i,j+2)>(h?.45:.6)) I.bell(b,t+j*s,[c[0],c[2],c[1],c[0]+12][j%4]+24,.05,2.2,j%2?.4:-.4); },
  toll(I,b,t,i,s,c){ if(i%4===0) I.bell(b,t,c[0]+12,.13,4.5,-.2); },
  alarm(I,b,t,i,s,c,h){ if(h&&i%4<2){ I.bell(b,t,c[2]+12,.07,.9,.4); I.bell(b,t+s,c[2]+12,.05,.9,.4); } },
  drops(I,b,t,i,s,c,h,n){ for(let j=0;j<n*2;j++) if(roll(i,j)>(h?.8:.87)) I.drop(b,t+j*s/2,c[j%3]+24+(j%2?12:0),.05,roll(j,i)*1.4-.7); },
  drip(I,b,t,i,s,c,h,n){ for(let j=0;j<n;j++) if(roll(i,j+4)>.6) I.drop(b,t+(j+.5)*s,c[j%3]+36,.035,roll(j,i)*1.4-.7); },
  pick(I,b,t,i,s,c,h,n){ for(const j of h?[n/2,n-1]:[n/2]) if(roll(i,j)>.25) I.anvil(b,t+j*s,h?.045:.025,2700); },
  wind(I,b,t,i,s,c,h,n){ if(i%3===0) I.wind(b,t,s*n*2.4,.05,520); },
  sea(I,b,t,i,s,c,h,n){ if(i%2===0) I.wind(b,t,s*n*1.1,.07,900); },
  wood(I,b,t,i,s,c,h,n){ for(let j=0;j<n*2;j++) if(roll(i,j+7)>(h?.78:.88)) I.drum(b,t+j*s/2,.2,420+roll(j,i)*160,.05,.5); },
  owls(I,b,t,i,s,c,h){ if(i%4===2) I.whistle(b,t+s,c[2],s*.8,.05,-.6), I.whistle(b,t+s*2.2,c[2]-2,s*1.4,.045,-.6); },
  voices(I,b,t,i,s,c,h,n){ if(i%4===3) I.choir(b,t,[c[0]+12,c[2]+12],s*n*.9,.13,.4); },
};
const BATTLE_MUSIC = {
  wall:{ name:'East Wall', feel:'march', color:[], bar:1.9, db:-4.5, leads:[['horn',0,.15],['fiddle',12,.08]],
    CA:'Dm Dm C C Bb F C Dm', A:'D4:1 D4:.5 F4:.5 A4:1 G4:1 | F4:1 E4:.5 F4:.5 D4:2 | E4:1 E4:.5 G4:.5 C5:1 Bb4:1 | G4:1 F4:.5 G4:.5 E4:2 | Bb4:1 A4:.5 Bb4:.5 D5:1 C5:1 | A4:2 F4:1 A4:1 | G4:1 F4:1 E4:1 C4:1 | D4:4',
    CB:'Dm F C Dm F Am C Am', B:'D4:2 F4:2 | A4:3 G4:1 | F4:1 G4:1 E4:2 | D4:4 | F4:2 G4:2 | A4:1 C5:2 A4:1 | G4:2 E4:2 | A4:4' },
  hollows:{ name:'The Hollows', feel:'walk', color:['wood','owls'], bar:1.68, db:-3, leads:[['whistle',0,.12],['fiddle',0,.11]],
    CA:'Am Am G Am D Am G Am', A:'E4:1 A4:2 | C5:1 B4:1 A4:1 | B4:2 G4:1 | A4:3 | F#4:1 A4:2 | C5:2 A4:1 | B4:1 D5:1 B4:1 | A4:3',
    CB:'F G Am Am F G Em Am', B:'C5:2 A4:1 | D5:1 B4:1 G4:1 | C5:1 E5:2 | A4:3 | C5:2 F5:1 | D5:2 B4:1 | G4:1 B4:2 | A4:3' },
  frost:{ name:'Frostpeak Pass', feel:'ice', color:[], bar:1.74, db:-3.5, leads:[['whistle',0,.13],['fiddle',-12,.1]],
    CA:'Em C G D Em C Am Bm', A:'B4:2 E5:1 | G5:2 F#5:1 | D5:2 B4:1 | A4:3 | B4:2 E5:1 | E5:1 D5:1 C5:1 | C5:1 B4:1 A4:1 | B4:3',
    CB:'C G Am Em C G D Em', B:'E5:2 G5:1 | D5:2 B4:1 | C5:1 B4:1 A4:1 | G4:3 | E5:2 G5:1 | B5:2 G5:1 | A5:1 G5:1 F#5:1 | E5:3' },
  forge:{ name:'Cinderhall Streets', feel:'forge', color:[], bar:2.24, db:-4, leads:[['fiddle',0,.12],['horn',0,.13]],
    CA:'Am Am F E Am Am Dm E', A:'A3:1 C4:1 B3:.5 A3:.5 E4:1 | D4:.5 C4:.5 B3:1 A3:2 | F4:1 E4:.5 D4:.5 C4:1 A3:1 | B3:2 G#3:2 | A3:1 C4:1 B3:.5 A3:.5 E4:1 | A4:1 G4:.5 E4:.5 A3:2 | F4:1 E4:1 D4:1 F4:1 | E4:4',
    CB:'F G Am Am F G E E', B:'C5:2 A4:1 C5:1 | B4:2 G4:2 | A4:1 B4:.5 C5:.5 E4:2 | A4:4 | C5:2 A4:1 F4:1 | D5:2 B4:1 D5:1 | E5:1 D5:1 C5:1 B4:1 | G#4:4' },
  coast:{ name:'Saltwind Coast', feel:'flow', color:['sea'], bar:2.1, db:-4, leads:[['fiddle',0,.11],['whistle',0,.12]],
    CA:'G F G C G F D G', A:'G4:2 B4:1 D5:3 | C5:2 A4:1 F4:3 | G4:2 B4:1 D5:2 G5:1 | E5:3 C5:3 | D5:2 B4:1 G4:2 B4:1 | A4:2 C5:1 F5:3 | E5:1 D5:1 C5:1 A4:3 | G4:6',
    CB:'C G F G C G Am D', B:'E5:3 G5:3 | D5:3 B4:3 | C5:2 A4:1 F4:3 | G4:3 B4:3 | E5:3 G5:2 E5:1 | D5:3 B4:2 G4:1 | C5:2 B4:1 A4:3 | F#4:3 A4:3' },
  field:{ name:'The Old Field', feel:'dirge', color:['toll','wind'], bar:2.8, db:-5, leads:[['horn',0,.13],['fiddle',0,.11]],
    CA:'Gm Eb Cm D Gm Eb Cm Gm', A:'G4:3 A4:1 | Bb4:2 G4:2 | C5:2 Eb5:1 D5:1 | D5:2 A4:2 | G4:3 A4:1 | Bb4:2 Eb5:2 | D5:1 C5:3 | G4:4',
    CB:'Eb F Gm Gm Eb F D D', B:'Bb4:2 Eb5:2 | C5:2 A4:2 | Bb4:1 A4:1 G4:2 | D4:4 | Eb5:2 Bb4:2 | F5:2 C5:2 | D5:1 C5:1 A4:2 | F#4:4' },
  door:{ name:'The Warm Door', feel:'hum', color:['drip'], bar:2.5, db:-6.5, leads:[['choirLead',0,.28],['horn',0,.13]],
    CA:'Em Em F Em Am F G Em', A:'E4:3 F4:1 | G4:2 E4:2 | A4:1 C5:2 A4:1 | B4:4 | E5:2 C5:2 | A4:2 F4:2 | D5:1 B4:2 G4:1 | E4:4',
    CB:'C G F Em C G F Em', B:'G4:2 C5:2 | B4:2 D5:2 | C5:1 A4:1 F4:2 | E4:4 | E5:2 C5:2 | D5:2 B4:2 | A4:1 C5:1 F4:2 | E4:4' },
  water:{ name:'The Drowned Roofs', feel:'drowned', color:[], bar:2.7, db:-5.5, leads:[['whistle',0,.12],['choirLead',0,.3]],
    CA:'Cm Eb Bb F Cm Ab Bb Cm', A:'G4:3 C5:2 D5:1 | Eb5:3 D5:1 Bb4:2 | D5:2 Bb4:4 | C5:2 A4:1 F4:3 | G4:3 C5:2 D5:1 | Eb5:2 C5:1 Ab4:3 | D5:3 F5:1 D5:2 | C5:6',
    CB:'Ab Eb Fm Cm Ab Bb Gm Cm', B:'C5:3 Eb5:3 | G4:4 Bb4:2 | Ab4:3 C5:3 | G4:6 | C5:3 Eb5:3 | F5:3 D5:3 | D5:2 Bb4:1 G4:3 | C5:6' },
  locks:{ name:'The Four Locks', feel:'march', color:['alarm'], bar:1.72, db:-4.5, leads:[['fiddle',0,.11],['horn',0,.13]],
    CA:'Bm Bm G A Bm D Em F#', A:'B4:.5 C#5:.5 D5:1 F#5:2 | E5:.5 D5:.5 C#5:1 B4:2 | G4:1 B4:1 D5:2 | C#5:2 A4:2 | B4:.5 C#5:.5 D5:1 F#5:2 | A5:2 F#5:1 D5:1 | G5:1 F#5:1 E5:2 | C#5:4',
    CB:'G A Bm Bm G A F# F#', B:'D5:2 B4:2 | E5:2 C#5:2 | F#5:3 D5:1 | B4:4 | G5:2 D5:2 | E5:2 A5:2 | F#5:2 A#4:2 | C#5:4' },
  bridge:{ name:'The Bridge', feel:'anthem', color:['toll'], bar:2.25, db:-7, leads:[['horn',0,.17],['choirLead',0,.32]],
    CA:'Dm F C Dm F Am C Am', A:'D4:2 F4:1 | A4:2 G4:1 | F4:1 G4:1 E4:1 | D4:3 | F4:2 G4:1 | A4:1 C5:1 A4:1 | G4:2 E4:1 | A4:3',
    CB:'Dm F Bb C Dm F C Dm', B:'D5:2 C5:1 | A4:2 G4:1 | F4:1 A4:1 G4:1 | E4:2 C4:1 | D4:2 F4:1 | A4:1 G4:1 F4:1 | E4:2 C4:1 | D4:3' },
  landing:{ name:'The Landing', feel:'flow', color:['sea','toll'], bar:2.6, db:-4, leads:[['whistle',0,.12],['fiddle',0,.11]],
    CA:'Am F C G Am F E Am', A:'A4:3 C5:3 | A4:2 G4:1 F4:3 | E4:3 G4:3 | D5:2 C5:1 B4:3 | A4:3 E5:3 | C5:2 B4:1 A4:3 | B4:3 G#4:3 | A4:6',
    CB:'Dm Am G C Dm Am E E', B:'F5:3 D5:3 | E5:3 C5:3 | D5:2 C5:1 B4:3 | G4:3 C5:3 | F5:2 E5:1 D5:3 | C5:3 A4:3 | B4:3 E5:3 | G#4:6' },
  mill:{ name:'The Mill Road', feel:'walk', color:['pick'], bar:1.62, db:-2.5, leads:[['fiddle',0,.11],['whistle',0,.12]],
    CA:'D G D A D G A D', A:'F#4:1 G4:1 A4:1 | B4:2 G4:1 | A4:2 F#4:1 | E4:3 | F#4:1 G4:1 A4:1 | D5:2 B4:1 | C#5:1 B4:1 A4:1 | D5:3',
    CB:'Bm G D A Bm G A D', B:'D5:2 C#5:1 | B4:2 D5:1 | A4:2 F#4:1 | E4:3 | F#5:2 E5:1 | D5:2 B4:1 | A4:1 B4:1 C#5:1 | D5:3' },
  cross:{ name:'The Crossroads', feel:'creep', color:['owls','toll'], bar:2.3, db:-4, leads:[['fiddle',0,.11],['choirLead',0,.28]],
    CA:'Cm Cm Ab G Cm Fm G Cm', A:'C4:1 -:1 Eb4:2 | D4:1 C4:1 G4:2 | Ab4:2 C5:1 Ab4:1 | G4:2 B4:2 | C5:1 -:1 Eb5:2 | C5:1 Ab4:1 F4:2 | G4:1 F4:1 D4:2 | C4:4',
    CB:'Fm Cm Ab G Fm Cm G G', B:'Ab4:2 C5:2 | G4:2 Eb4:2 | C5:1 Bb4:1 Ab4:2 | B4:4 | F5:2 C5:2 | Eb5:2 G4:2 | D5:1 C5:1 B4:2 | G4:4' },
  slag:{ name:'The Slag Canals', feel:'forge', color:['drip'], bar:2.5, db:-5, leads:[['horn',0,.13],['fiddle',0,.11]],
    CA:'Gm Gm F D Gm Cm D D', A:'G3:1 Bb3:1 A3:.5 G3:.5 D4:1 | G4:1 F4:.5 D4:.5 Bb3:2 | A3:1 C4:1 F4:2 | D4:2 A3:2 | G4:1 Bb4:1 A4:.5 G4:.5 D4:1 | Eb4:1 G4:1 C5:2 | Bb4:1 A4:1 G4:1 F#4:1 | D4:4',
    CB:'Eb F Gm Gm Cm Gm D D', B:'Bb4:2 G4:2 | C5:2 A4:2 | D5:3 Bb4:1 | G4:4 | Eb5:2 C5:2 | D5:2 Bb4:2 | A4:1 G4:1 F#4:2 | D4:4' },
  thaw:{ name:'The Thaw Road', feel:'stomp', color:['drops'], bar:2, db:-4.5, leads:[['whistle',0,.12],['fiddle',0,.11]],
    CA:'A F#m D E A D E A', A:'E5:1 C#5:1 A4:2 | C#5:1 B4:1 A4:2 | F#4:1 A4:1 D5:2 | B4:2 E5:2 | E5:1 C#5:1 A4:2 | F#5:2 D5:2 | E5:1 D5:1 B4:2 | A4:4',
    CB:'F#m D A E F#m D E A', B:'F#5:2 C#5:2 | D5:1 C#5:1 A4:2 | C#5:2 E5:2 | B4:4 | A4:2 C#5:2 | D5:2 F#5:2 | E5:1 D5:1 B4:1 G#4:1 | A4:4' },
  caves:{ name:'The Singing Caves', feel:'flow', color:['voices','drip'], bar:2.8, db:-4, leads:[['choirLead',0,.28],['whistle',0,.12]],
    CA:'Fm Db Ab Eb Fm Bbm C Fm', A:'C5:3 Ab4:3 | F4:2 Ab4:1 Db5:3 | C5:3 Eb5:3 | Bb4:6 | C5:3 F5:3 | Db5:2 C5:1 Bb4:3 | G4:3 E4:3 | F4:6',
    CB:'Db Eb Cm Fm Db Eb C C', B:'F5:3 Db5:3 | Eb5:3 Bb4:3 | G4:2 C5:1 Eb5:3 | C5:6 | Ab4:3 Db5:3 | G5:3 Eb5:3 | E5:3 C5:3 | G4:6' },
  temple:{ name:'The River Temple', feel:'grand', color:['bells'], bar:2.7, db:-6, leads:[['choirLead',0,.28],['horn',0,.13]],
    CA:'F C Dm Bb F Gm C F', A:'C5:2 A4:2 | G4:3 E4:1 | F4:1 G4:1 A4:2 | Bb4:4 | C5:2 F5:2 | D5:2 Bb4:2 | C5:1 Bb4:1 G4:2 | F4:4',
    CB:'Bb F Gm Dm Bb F C C', B:'D5:2 F5:2 | C5:4 | Bb4:2 D5:2 | A4:4 | F5:2 D5:2 | C5:2 A4:2 | G4:2 C5:2 | E5:4' },
  stair:{ name:'The Broken Stair', feel:'gallop', color:['wind'], bar:1.35, db:-3.5, leads:[['fiddle',0,.11],['horn',0,.13]],
    CA:'F#m A Bm C# F#m D Bm C#', A:'F#4:1 G#4:1 A4:1 | C#5:2 A4:1 | B4:1 C#5:1 D5:1 | C#5:3 | F#4:1 A4:1 C#5:1 | F#5:2 D5:1 | D5:1 C#5:1 B4:1 | G#4:3',
    CB:'D E F#m F#m D E C# C#', B:'A4:2 D5:1 | B4:2 E5:1 | C#5:1 F#5:2 | A5:3 | F#5:2 D5:1 | G#5:2 E5:1 | F5:2 C#5:1 | G#4:3' },
  mouth:{ name:'The River Mouth', feel:'flow', color:['sea','bells'], bar:2.45, db:-5, leads:[['horn',0,.13],['whistle',0,.12]],
    CA:'Bb F Gm Eb Bb F Cm Bb', A:'D5:3 F5:3 | C5:3 A4:3 | Bb4:2 A4:1 G4:3 | G4:3 Bb4:3 | D5:3 Bb4:3 | F5:3 C5:3 | Eb5:2 C5:1 G4:3 | Bb4:6',
    CB:'Gm Eb Bb F Gm Eb F F', B:'Bb4:3 D5:3 | G5:3 Eb5:3 | D5:2 C5:1 Bb4:3 | A4:6 | G5:3 D5:3 | Eb5:3 G5:3 | F5:2 Eb5:1 C5:3 | A4:6' },
  house:{ name:'The Last House', feel:'walk', color:['bells','toll'], bar:2.1, db:-4, leads:[['whistle',0,.12],['choirLead',0,.28]],
    CA:'C#m A E G# C#m F#m G# C#m', A:'G#4:2 C#5:1 | E5:2 C#5:1 | B4:2 G#4:1 | C5:3 | G#4:2 C#5:1 | A4:2 F#4:1 | D#5:1 C#5:1 C5:1 | C#5:3',
    CB:'A E F#m C#m A E G# G#', B:'C#5:2 A4:1 | B4:2 E5:1 | A4:1 C#5:2 | G#4:3 | E5:2 C#5:1 | G#5:2 E5:1 | D#5:2 C5:1 | G#4:3' },
  market:{ name:'The Cellar Market', feel:'creep', color:['wood'], bar:2, db:-4, leads:[['fiddle',0,.11],['whistle',0,.12]],
    CA:'Am Am E E Dm Am E Am', A:'A4:.5 C5:.5 E5:1 -:1 D#5:1 | E5:.5 C5:.5 A4:1 -:2 | G#4:.5 B4:.5 D5:1 -:1 C5:1 | B4:1 G#4:1 E4:2 | F4:.5 A4:.5 D5:1 -:1 C5:1 | E5:1 C5:1 A4:2 | G#4:1 A4:1 B4:2 | A4:4',
    CB:'F C F E Dm Am E E', B:'C5:1.5 A4:.5 F4:2 | E4:1.5 G4:.5 C5:2 | A4:1 Bb4:1 C5:2 | B4:4 | F5:1.5 D5:.5 A4:2 | E5:1.5 C5:.5 A4:2 | D5:1 C5:1 B4:2 | E4:4' },
  lost:{ name:'The Lost Road', feel:'walk', color:['owls'], bar:1.45, db:-3, leads:[['whistle',0,.12],['fiddle',0,.11]],
    CA:'C F C G C F G C', A:'E4:1 G4:1 C5:1 | A4:2 F4:1 | G4:1 E4:1 C4:1 | D4:3 | E4:1 G4:1 C5:1 | D5:1 C5:1 A4:1 | B4:1 A4:1 G4:1 | C5:3',
    CB:'Am Em F C F C G G', B:'C5:2 E5:1 | B4:2 G4:1 | A4:1 C5:1 F5:1 | E5:3 | F5:2 C5:1 | G4:2 E4:1 | D5:1 B4:1 A4:1 | G4:3' },
  dunes:{ name:'The Red Dunes', feel:'sway', color:['wind'], bar:2.15, db:-3, leads:[['fiddle',0,.11],['whistle',0,.12]],
    CA:'E F E E Am F Dm E', A:'E4:1 F4:.5 G#4:.5 B4:2 | A4:.5 G#4:.5 A4:1 F4:2 | G#4:1 B4:1 E5:2 | B4:4 | C5:1 B4:.5 C5:.5 E5:2 | F5:1 E5:.5 C5:.5 A4:2 | D5:1 C5:.5 A4:.5 F4:2 | E4:4',
    CB:'Am G F E Am G F E', B:'E5:2 C5:2 | D5:2 B4:2 | C5:1 B4:.5 A4:.5 F4:2 | G#4:4 | A4:1 C5:1 E5:2 | D5:1 G5:1 D5:2 | C5:1 A4:1 F4:2 | E4:4' },
  hang:{ name:'Hangman\'s Stair', feel:'stomp', color:['toll'], bar:1.8, db:-4.5, leads:[['horn',0,.13],['fiddle',0,.11]],
    CA:'Bbm Bbm Ab F Bbm Gb Ebm F', A:'Bb3:1 Db4:1 F4:1 Db4:1 | Bb4:1.5 Ab4:.5 F4:2 | Eb4:1 Ab4:1 C5:2 | A4:2 F4:2 | Bb4:1 Db5:1 F5:1 Db5:1 | Bb4:1 Ab4:1 Gb4:2 | Eb5:1 Db5:1 Bb4:2 | C5:2 A4:2',
    CB:'Gb Ab Bbm Bbm Gb Ab F F', B:'Db5:2 Bb4:2 | Eb5:2 C5:2 | F5:3 Db5:1 | Bb4:4 | Gb5:2 Db5:2 | Eb5:2 Ab5:2 | F5:2 C5:2 | A4:4' },
  winter:{ name:'The Third Winter', feel:'ice', color:['wind'], bar:2.05, db:-4, leads:[['whistle',0,.12],['choirLead',0,.28]],
    CA:'G#m E B F# G#m C#m D# G#m', A:'D#5:3 | B4:2 G#4:1 | F#4:2 B4:1 | A#4:3 | G#4:1 B4:1 D#5:1 | E5:2 C#5:1 | D#5:2 A#4:1 | G#4:3',
    CB:'E B C#m G#m E B D# D#', B:'G#5:2 E5:1 | F#5:2 D#5:1 | E5:1 D#5:1 C#5:1 | B4:3 | G#4:2 B4:1 | D#5:2 F#5:1 | G5:2 D#5:1 | A#4:3' },
  canyon:{ name:'Rip\'s Canyon', feel:'gallop', color:['wood'], bar:1.5, db:-3.5, leads:[['whistle',0,.12],['fiddle',0,.11]],
    CA:'A G D A A G D A', A:'A4:1 C#5:1 E5:1 | D5:2 B4:1 | A4:1 F#4:1 D4:1 | E4:3 | A4:1 C#5:1 E5:1 | G5:2 D5:1 | F#5:1 E5:1 D5:1 | C#5:3',
    CB:'D A Bm E D A G A', B:'F#5:2 D5:1 | E5:2 C#5:1 | D5:1 C#5:1 B4:1 | E5:3 | F#5:2 A5:1 | E5:2 A4:1 | B4:1 D5:1 G5:1 | E5:3' },
  hoods:{ name:'The House of Hoods', feel:'creep', color:['voices'], bar:2.45, db:-5, leads:[['choirLead',0,.28],['horn',0,.13]],
    CA:'Ebm Ebm B Bb Ebm Abm Bb Ebm', A:'Eb4:2 Gb4:2 | F4:1 Eb4:1 Bb4:2 | B4:2 Gb4:2 | F4:2 D4:2 | Eb4:2 Bb4:2 | B4:1 Ab4:1 Eb5:2 | D5:2 Bb4:2 | Eb4:4',
    CB:'B Db Ebm Ebm Abm Ebm Bb Bb', B:'Eb5:2 B4:2 | F5:2 Db5:2 | Gb5:1 F5:1 Eb5:2 | Bb4:4 | B4:2 Eb5:2 | Gb4:2 Bb4:2 | D5:1 C5:1 Bb4:2 | F4:4' },
  wells:{ name:'The Dry Wells', feel:'flow', color:['pick','drip'], bar:2, db:-4, leads:[['fiddle',0,.11],['horn',0,.13]],
    CA:'Dm G Dm C Dm G C Dm', A:'D4:2 F4:1 A4:3 | B4:2 A4:1 G4:3 | F4:2 E4:1 D4:3 | E4:3 G4:3 | A4:2 C5:1 D5:3 | B4:2 G4:1 D5:3 | C5:2 G4:1 E4:3 | D4:6',
    CB:'F C G Dm F C G G', B:'C5:3 A4:3 | G4:3 E5:3 | D5:2 B4:1 G4:3 | A4:6 | F5:3 C5:3 | E5:3 C5:3 | D5:2 C5:1 B4:3 | G4:6' },
  climb:{ name:'The Last Climb', feel:'grand', color:['wind'], bar:2.2, db:-6, leads:[['horn',0,.13],['fiddle',0,.11]],
    CA:'C#m A E B C#m A F#m B', A:'C#5:1 D#5:.5 E5:.5 G#5:2 | E5:1 C#5:1 A4:2 | B4:1 E5:1 G#5:2 | F#5:4 | G#5:1 F#5:.5 E5:.5 C#5:2 | A5:2 E5:2 | F#5:1 E5:1 C#5:2 | B4:4',
    CB:'A B E C#m A B E B', B:'E5:2 C#5:2 | D#5:2 F#5:2 | E5:3 G#5:1 | C#5:4 | C#5:1 E5:1 A5:2 | B5:2 F#5:2 | G#5:1 F#5:1 E5:2 | D#5:4' },
  cradle:{ name:'The Cradle', feel:'anthem', color:['bells'], bar:2.3, db:-6.5, leads:[['whistle',0,.12],['horn',0,.16]],
    CA:'D A Bm G D G A D', A:'A4:2 D5:1 | C#5:2 A4:1 | B4:1 C#5:1 D5:1 | B4:3 | A4:2 D5:1 | G5:2 D5:1 | E5:1 D5:1 C#5:1 | D5:3',
    CB:'D D A D Bm D Em A', B:'D4:2 F#4:1 | A4:2 G4:1 | F#4:1 G4:1 E4:1 | D4:3 | F#4:2 G4:1 | A4:1 D5:1 A4:1 | G4:2 E4:1 | A4:3' },
};
// Which row a map of a book plays, in the order of YEAR_MAPS.
const YEAR_MUSIC = {
  uninvited:'wall hollows frost forge coast field door water locks bridge'.split(' '),
  river:'landing mill cross slag thaw caves temple stair mouth house'.split(' '),
  nobodies:'market lost dunes hang winter canyon hoods wells climb cradle'.split(' '),
};
