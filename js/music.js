// Warden's Watch: music for the story, made in code like every other sound (no audio file); the tunes of the maps are in battle-music.js. Loaded after sim.js and battle-music.js.
// ===================== MUSIC =====================
// The Old Song (Ravi's pick, 2026-12-31): one tune that follows the opening as a hymn, a dance, drums and an alarm. A shot asks for it with
// `music` in its last part ({ music:'feast' }, or a list with one cue per line), so any scene can: the names are the cues of TRACKS.song.
// A cue is one section of a track, written a bar at a time. The next shot changes it at the next bar; a cue with `cut` comes in at once.
// It goes through audio.out like the sounds, so Sound and Volume hold for it too, and it has a switch of its own (settings.music).
// Loudness of each cue is `db`, evened out for what a phone's speaker gives (above 300 Hz).
const Music = (()=>{
const hz = m => 440*2**((m-69)/12), N = { C:0,D:2,E:4,F:5,G:7,A:9,B:11 };
const n = s => { const [,l,a,o]=/^([A-G])([b#]?)(\d)$/.exec(s); return N[l]+(a==='#'?1:a==='b'?-1:0)+12*(+o+1); };
const tune = s => s.trim().split(/\s*\|\s*/).map(b=>b.split(/\s+/).map(x=>{ const [p,d]=x.split(':'); return [p==='-'?null:n(p),+d]; }));   // "D4:2 F4:1 | ..." note:beats
const chord = s => s.trim().split(/\s+/).map(c=>{ const r=n(c.replace('m','')+'3'), t=c.includes('m')?3:4; return [r,r+t,r+7]; });

// ---- the instruments: (bus, time, midi note, seconds, loudness, left to right) ----
function band(c){
  const rate=c.sampleRate, noise=c.createBuffer(1,rate*2,rate), nd=noise.getChannelData(0); let sd=7; const rnd=()=>{ sd=(sd*16807)%2147483647; return sd/1073741823.5-1; }; for(let i=0;i<nd.length;i++) nd[i]=rnd();
  const plucks={};
  function pluckBuf(m,soft){ const k=m+(soft?'s':''); if(plucks[k]) return plucks[k]; const f=hz(m), len=Math.floor(rate*2.6), b=c.createBuffer(1,len,rate), y=b.getChannelData(0), P=rate/f-.5, L=Math.floor(P), fr=P-L, g=Math.pow(.001,1/(f*(m<50?3.4:m<64?2.7:2)));
    let lp=0; const ex=new Float32Array(L+2), a=soft?.22:.5; for(let i=0;i<ex.length;i++){ lp+=a*(rnd()-lp); ex[i]=lp; } const q=Math.max(1,Math.floor(L*.18)); let prev=0;
    for(let i=0;i<len;i++){ const e=i<=L?ex[i]-(i>=q?ex[i-q]:0):0, x=i>L+1?y[i-L]*(1-fr)+y[i-L-1]*fr:0; y[i]=e+g*.5*(x+prev); prev=x; }
    let top=0; for(const v of y) top=Math.max(top,Math.abs(v)); for(let i=0;i<len;i++) y[i]*=.8/top*Math.min(1,(len-i)/4000); return plucks[k]=b; }
  const G=(v=0)=>{ const g=c.createGain(); g.gain.value=v; return g; }, F=(type,f,Q=.7)=>{ const b=c.createBiquadFilter(); b.type=type; b.frequency.value=f; b.Q.value=Q; return b; };
  const to=(node,bus,pan=0)=>{ if(c.createStereoPanner){ const p=c.createStereoPanner(); p.pan.value=pan; node.connect(p); p.connect(bus); } else node.connect(bus); };
  const env=(g,t,a,d,r,v)=>{ g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+a); g.gain.setValueAtTime(v,Math.max(t+a,t+d)); g.gain.linearRampToValueAtTime(0,Math.max(t+a,t+d)+r); };
  const osc=(type,f,t,end,det=0)=>{ const o=c.createOscillator(); o.type=type; o.frequency.value=f; o.detune.value=det; o.start(t); o.stop(end); return o; };
  const vib=(L,t,end,rate,cents,late)=>{ const l=osc('sine',rate,t,end), g=G(); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(cents,t+late); l.connect(g); for(const o of L) g.connect(o.detune); };
  const hiss=(t,d)=>{ const s=c.createBufferSource(); s.buffer=noise; s.loop=true; s.start(t,Math.abs(Math.sin(t*91))*1.5); s.stop(t+d); return s; };
  return {
    lute(b,t,m,d,v=.5,pan=0,soft){ const s=c.createBufferSource(), g=G(); s.buffer=pluckBuf(m,soft); env(g,t,.002,Math.min(d,2.2),.25,v); s.connect(g); to(g,b,pan); s.start(t); s.stop(t+2.6); },
    choir(b,t,ms,d,v=.1,pan=0,dark){ const end=t+d+1.1, g=G(), O=ms.flatMap((m,i)=>[osc('sawtooth',hz(m),t,end,-7-i),osc('sawtooth',hz(m),t,end,7+i)]); vib(O,t,end,4.6,9,1); env(g,t,Math.min(.7,d*.45),d,.9,v/Math.sqrt(ms.length)); for(const [f,q,a] of dark?[[320,3,1.2],[640,5,.7],[2300,7,.1]]:[[480,2.5,.9],[760,5,1],[1150,6,.6],[2700,8,.22]]){ const e=F('bandpass',f,q), h=G(a); g.connect(e); e.connect(h); to(h,b,pan); } for(const o of O) o.connect(g); },
    choirLead(b,t,m,d,v,pan){ this.choir(b,t,[m,m+12],d*.95,v,pan); },
    fiddle(b,t,m,d,v=.12,pan=0){ const end=t+d+.15, g=G(), o=osc('sawtooth',hz(m),t,end), o2=osc('sawtooth',hz(m),t,end,5), lp=F('lowpass',2600,.6), hp=F('highpass',240), bd=F('peaking',900,1.2); bd.gain.value=5; o.detune.setValueAtTime(-45,t); o.detune.linearRampToValueAtTime(0,t+.05); if(d>.3) vib([o2,o],t,end,5.6,14,.3); env(g,t,.035,d*.92,.09,v); o.connect(g); o2.connect(g); g.connect(hp); hp.connect(bd); bd.connect(lp); to(lp,b,pan); },
    whistle(b,t,m,d,v=.12,pan=0){ const end=t+d+.15, g=G(), o=osc('sine',hz(m),t,end), o2=osc('triangle',hz(m),t,end), h=G(.35), a=hiss(t,d+.1), bp=F('bandpass',hz(m)*2,3), ag=G(.16); if(d>.25) vib([o,o2],t,end,5.1,11,.25); env(g,t,.03,d*.94,.08,v); o.connect(g); o2.connect(h); h.connect(g); a.connect(bp); bp.connect(ag); ag.connect(g); to(g,b,pan); },
    horn(b,t,m,d,v=.14,pan=0){ const end=t+d+.4, g=G(), lp=F('lowpass',300,.8); lp.frequency.setValueAtTime(260,t); lp.frequency.linearRampToValueAtTime(1100,t+.14); lp.frequency.linearRampToValueAtTime(700,t+Math.max(.2,d)); for(const x of [-6,5]) osc('sawtooth',hz(m),t,end,x).connect(lp); osc('sine',hz(m),t,end).connect(lp); env(g,t,.07,d*.93,.22,v); lp.connect(g); to(g,b,pan); },
    drone(b,t,ms,d,v=.1,bright=420){ const end=t+d+1.6, g=G(), lp=F('lowpass',bright*.5,1.5); lp.frequency.setValueAtTime(bright*.5,t); lp.frequency.linearRampToValueAtTime(bright,t+d*.5); lp.frequency.linearRampToValueAtTime(bright*.5,t+d+1); for(const m of ms) for(const x of [-5,6]) osc('sawtooth',hz(m),t,end,x).connect(lp); env(g,t,1.1,d,1.4,v); lp.connect(g); to(g,b); },
    drum(b,t,v=.5,f=95,d=.32,skin=1){ const o=c.createOscillator(), g=G(), s=hiss(t,.09), e=F('bandpass',f*7,.8), h=G(); o.frequency.setValueAtTime(f*1.9,t); o.frequency.exponentialRampToValueAtTime(f,t+.06); g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.001,t+d); h.gain.setValueAtTime(v*.55*skin,t); h.gain.exponentialRampToValueAtTime(.001,t+.08); o.connect(g); to(g,b); s.connect(e); e.connect(h); to(h,b); o.start(t); o.stop(t+d+.02); },
    jingle(b,t,v=.08,d=.09){ const s=hiss(t,d+.02), e=F('highpass',6200), g=G(); g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.001,t+d); s.connect(e); e.connect(g); to(g,b,.35); },
    bell(b,t,m,v=.08,d=2.6,pan=0){ for(const [r,a,k] of [[1,1,1],[2.01,.5,.7],[2.98,.28,.45],[4.16,.16,.3]]){ const g=G(); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v*a,t+.004); g.gain.exponentialRampToValueAtTime(.0005,t+d*k); osc('sine',hz(m)*r,t,t+d).connect(g); to(g,b,pan); } },
    anvil(b,t,v=.1,f=2100){ for(const [r,a,k] of [[1,1,.5],[1.48,.7,.35],[2.31,.5,.22]]){ const g=G(); g.gain.setValueAtTime(v*a,t); g.gain.exponentialRampToValueAtTime(.0004,t+k); osc('square',f*r,t,t+k).connect(g); const e=F('bandpass',f*r,4); g.connect(e); to(e,b,.3); } },
    drop(b,t,m,v=.1,pan=0){ const o=osc('sine',hz(m),t,t+.5), g=G(); o.frequency.setValueAtTime(hz(m)*.72,t); o.frequency.exponentialRampToValueAtTime(hz(m),t+.05); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.006); g.gain.exponentialRampToValueAtTime(.0004,t+.45); o.connect(g); to(g,b,pan); },
    wind(b,t,d,v=.05,f=420){ const s=hiss(t,d+1.4), e=F('bandpass',f,1.4), g=G(); e.frequency.setValueAtTime(f*.7,t); e.frequency.linearRampToValueAtTime(f*1.4,t+d*.6); e.frequency.linearRampToValueAtTime(f*.7,t+d+1.2); env(g,t,1,d,1.2,v); s.connect(e); e.connect(g); to(g,b); },
  };
}

// ---- the music ----
// A section: { db: louder or softer, bar: seconds, cut?, rest? (silence before it), play(I, b, t, i, s, j) } writes bar i at time t; s = seconds of one beat (three to a bar), j = bars since this cue began
const SONG = tune(`D4:2 F4:1 | A4:2 G4:1 | F4:1 G4:1 E4:1 | D4:3 | F4:2 G4:1 | A4:1 C5:1 A4:1 | G4:2 E4:1 | A4:3 | D5:2 C5:1 | A4:2 G4:1 | F4:1 A4:1 G4:1 | E4:2 C4:1 | D4:2 F4:1 | A4:1 G4:1 F4:1 | E4:2 C4:1 | D4:3`),
  SONG_CH = chord('Dm F C Dm F Am C Am Dm F Bb C Dm F C Dm');
const line = (f,L,t,s,up=0,d=1) => { for(const [m,k] of L){ if(m!=null) f(t,m+up,k*s*d); t+=k*s; } };
const strum = (I,b,t,c,s,v) => { I.lute(b,t,c[0]-12,s*2.6,v,-.3); [c[1],c[2]].forEach((m,j)=>I.lute(b,t+s*(j+1),m,s*1.6,v*.62,-.15)); };
const pulse = (I,b,t,v,f=58) => { I.drum(b,t,v,f,.4,.35); I.drum(b,t+.26,v*.62,f*.92,.36,.25); };

const WIN_SECS = 5.6;   // the call and the chord when a boss falls
const TRACKS = {
  song:{ name:'The Old Song', cues:{
    legend:{ db:-5, bar:2.1, play(I,b,t,i,s){ const k=i%16, c=SONG_CH[k]; I.choir(b,t,[c[0]-12,...c],2.1,.5,0); line((t,m,d)=>I.horn(b,t,m,d,.2,.1),SONG[k],t,s); strum(I,b,t,c,s,.3); if(!(k%4)) I.bell(b,t,c[0]+24,.05,3.5,-.3); if(!(k%2)) I.drum(b,t,.34,72,.6,.3); } },
    feast:{ db:-2, bar:1.08, play(I,b,t,i,s){ const k=i%16, c=SONG_CH[k], big=i>=4; strum(I,b,t,c,s,.44); line((t,m,d)=>I.whistle(b,t,m,d,.17,.2),SONG[k],t,s,12,.92); if(big) line((t,m,d)=>I.fiddle(b,t,m,d,.075,-.25),SONG[k],t,s,0,.95); I.drum(b,t,.5,104,.22); I.drum(b,t+s*2,.24,150,.14); if(big) for(let j=0;j<3;j++) I.jingle(b,t+j*s,j?.05:.09); } },
    ring:{ db:0, bar:1.5, play(I,b,t,i,s){ const k=i%8, c=SONG_CH[k]; I.drum(b,t,.62,80,.34); I.drum(b,t+s*1.5,.3,118,.2); I.drum(b,t+s*2,.42,96,.24); for(let j=0;j<6;j++) I.lute(b,t+j*s/2,[c[0]-12,c[0],c[2]-12,c[0],c[1],c[0]][j],.4,.3,j%2?.25:-.25); if(i>=2) line((t,m,d)=>I.horn(b,t,m,d,.17),SONG[k],t,s); I.choir(b,t,[c[0]-12,c[2]-12],1.5,.26,0,true); } },
    crack:{ db:-2, bar:2.4, cut:true, rest:.35, play(I,b,t,i,s){ const k=i%8, c=SONG_CH[k]; I.choir(b,t,[c[0],c[2],c[1]+12],2.4,.32,0); line((t,m,d)=>{ I.bell(b,t,m+24,.055,2.8,.25); I.lute(b,t,m+12,1.6,.24,-.2,true); },SONG[k],t,s); } },
    after:{ db:0, bar:1.2, play(I,b,t,i,s){ const k=(i+8)%16, c=SONG_CH[k]; strum(I,b,t,c,s,.3); line((t,m,d)=>I.whistle(b,t,m,d,.12,.2),SONG[k],t,s,12,.9); I.drum(b,t,.3,104,.2); } },
    outside:{ db:-2, bar:2.4, cut:true, rest:.9, play(I,b,t,i,s){ I.choir(b,t,[n('D3'),n('A3'),n('Bb3')],2.4,.42,0,true); I.wind(b,t,2.4,.05); pulse(I,b,t,.7,66); if(i%2===0) line((t,m,d)=>I.whistle(b,t,m,d*1.1,.075,-.4),SONG[(i/2)%4],t,s); } },
    run:{ db:-3, bar:1.02, cut:true, play(I,b,t,i,s){ const k=i%8, c=SONG_CH[k]; I.drum(b,t,.8,70,.32); I.drum(b,t+s,.36,120,.16); I.drum(b,t+s*1.5,.36,120,.16); I.drum(b,t+s*2,.6,88,.22); line((t,m,d)=>{ I.horn(b,t,m,d,.2,-.15); I.horn(b,t,m-12,d,.18,.15); },SONG[k],t,s); for(let j=0;j<6;j++) I.fiddle(b,t+j*s/2,j%2?c[0]+12:c[2],s*.4,.055,.3); I.choir(b,t,[c[0]-12,...c],1.02,.28,0); } },
  }},
};


// ---- battle music: a row of BATTLE_MUSIC as a track with the cues calm, fight, boss, last and win ----
// A boss has "The last stand" (Ravi's pick out of three, 2026-12-31): the music stops, one deep drum hits, and the map's own tune comes back over war drums
// and low horns (boss); when the boss is nearly beaten it goes up a step and the drums double (last); when the boss falls, one chord in major (win).
const WAR = {   // by beats of the bar: big = the war drum [beat, loudness], snap = the answer, horn = the low horns, run = strokes of the fiddle, roll = strokes of the doubled drums, two = where the jingles fall
  3:{ big:[[0,.95],[.75,.45],[1.5,.55],[2,.85],[2.5,.5]], snap:[1], horn:[0,.75,1.5,2], run:6, roll:12, two:[1,2] },
  4:{ big:[[0,.95],[.75,.5],[1.5,.6],[2,.9],[2.75,.5],[3.5,.6]], snap:[1,3], horn:[0,.75,1.5,2.5,3], run:8, roll:16, two:[1,3] },
  6:{ big:[[0,.95],[1,.45],[2,.55],[3,.9],[4,.45],[5,.6]], snap:[1.5,4.5], horn:[0,1,2,3,5], run:12, roll:12, two:[1.5,4.5] } };
const LIFT = 2;   // half tones the tune goes up when the boss is nearly beaten
const mid = T => { const L=T.flat().filter(x=>x[0]!=null); return L.reduce((a,x)=>a+x[0]*x[1],0)/L.reduce((a,x)=>a+x[1],0); };   // how high a tune lies
function bossFalls(I,b,t,R){ const r=R+LIFT+(R+LIFT<43?12:0), s=.56;   // a short call, then the chord
  [[0,12,.5],[.5,16,.5],[1,19,1]].forEach(([j,n,d])=>{ I.horn(b,t+j*s,r+n,d*s*.85,.22,.15); I.horn(b,t+j*s,r+n-12,d*s*.85,.16,-.15); }); I.drum(b,t,.8,64,.5); for(let j=0;j<4;j++) I.drum(b,t+s*(1+j/4),.2+j*.12,92,.18);
  const u=t+s*2; I.choir(b,u,[r,r+12,r+16,r+19,r+24],s*5.5,.6,0); for(const n of [0,7,12,16]) I.horn(b,u,r+n,s*5,.15,n%2?.3:-.3); I.whistle(b,u,r+36,s*5,.09); for(const [f,v] of [[50,1],[78,.8]]) I.drum(b,u,v,f,1.1,1.3); I.jingle(b,u,.12,.5); [24,28,31,36].forEach((n,j)=>I.bell(b,u+j*s/4,r+n,.07,4,j%2?.4:-.4)); }
function battle(m){
  const A=tune(m.A), B=tune(m.B), CA=chord(m.CA), CB=chord(m.CB), F=FEEL[m.feel], N=F.beats, W=WAR[N], R=CA[0][0]-12, upA=12*Math.round((71-mid(A))/12), upB=12*Math.round((71-mid(B))/12);
  const write=hot=>(I,b,t,i,s)=>{ const r=Math.floor(i/8), k=i%8, f=FORM[r%6], second=f==='B', c=(second?CB:CA)[k], L=(second?B:A)[k];
    F.play(I,b,t,i,s,c,hot); for(const q of m.color) COLOR[q](I,b,t,i,s,c,hot,N);
    if(f==='-') return;
    if(!hot){ line((t,n,d)=>I.lute(b,t,n,d*1.5,.2,.2,true),L,t,s); return; }   // between waves: only a lute, thinking of it
    const [who,up,v]=m.leads[(Math.floor(r/6)+(second?1:0))%m.leads.length]; line((t,n,d)=>I[who](b,t,n,d,v,.15),L,t,s,up,.92); };
  const arrives=(I,b,t,s)=>{ for(const [f,v] of [[46,.85],[70,.77],[104,.5]]) I.drum(b,t,v,f,1.3,1.4); I.bell(b,t,R,.16,4.5); I.horn(b,t,R,m.bar*.6,.22,-.2); I.horn(b,t,R,m.bar*.6,.2,.2); I.choir(b,t+m.bar*.25,[R,R+1,R+7],m.bar*.6,.4,0,true); for(let j=0;j<8;j++) I.drum(b,t+m.bar*(.5+j/16),.15+j*.075,84+j*4,.2); };
  const war=(I,b,t,i,s,k,last)=>{ const second=k%16>7, up=last?LIFT:0, c=(second?CB:CA)[k%8].map(x=>x+up), L=(second?B:A)[k%8], hi=up+(second?upB:upA), anvil=m.feel==='forge';
    for(const [j,v] of W.big) I.drum(b,t+j*s,v,58,.4,1.1); for(const j of W.snap){ I.drum(b,t+j*s,.6,132,.16,1.5); if(anvil) I.anvil(b,t+j*s,.055); } for(const q of m.color) COLOR[q](I,b,t,i,s,c,2,N);
    if(last){ for(let j=0;j<W.roll;j++) if(j%(W.roll/4)) I.drum(b,t+j*s*N/W.roll,j%2?.16:.28,112,.12,1.3); if(anvil) for(const j of [0,2]) I.anvil(b,t+j*s,.05,2600); for(const j of W.two) I.jingle(b,t+j*s,.09,.14); }
    for(const j of W.horn){ I.horn(b,t+j*s,c[0]-12,s*.5,.2,-.35); I.horn(b,t+j*s,c[2]-12,s*.5,.15,.35); }
    for(let j=0;j<W.run;j++) I.fiddle(b,t+j*s*N/W.run,(j%2?c[1]:c[0])+(last?12:0),s*N/W.run*.76,last?.06:.045,.45);
    I.choir(b,t,last?[c[0]-12,...c,c[0]+12]:[c[0]-12,c[2]-12,c[1]],s*N,last?.42:.32,0,!last);
    line((t,n,d)=>I.fiddle(b,t,n,d,.12,.1),L,t,s,hi,.92); line((t,n,d)=>I.horn(b,t,n,d,.18,-.1),L,t,s,hi-12,.92); if(last) line((t,n,d)=>I.whistle(b,t,n,d,.09,.3),L,t,s,hi+(hi-up+mid(second?B:A)>73?0:12),.92); };
  return { flow:true, beats:N, cues:{ calm:{ db:m.db+.5, bar:m.bar, play:write(0) }, fight:{ db:m.db, bar:m.bar, play:write(1) },
    boss:{ db:-3, bar:m.bar, cut:true, rest:.45, play:(I,b,t,i,s,j)=>j?war(I,b,t,i,s,j-1,false):arrives(I,b,t,s) }, last:{ db:-2.5, bar:m.bar, play:(I,b,t,i,s,j)=>war(I,b,t,i,s,j,true) },
    win:{ db:-2, bar:WIN_SECS, cut:true, play:(I,b,t,i,s,j)=>{ if(!j) bossFalls(I,b,t,R); } } } }; }
// The drill in the ring (Ravi: just drums and a light fanfare): a drum line, and every eighth bar two horns answer each other. Quieter between the waves.
const CALL = tune('D4:.5 D4:.5 A4:1 D5:1 | A4:1 D5:2'), REPLY = tune('F4:.5 F4:.5 A4:1 A4:1 | F4:1 A4:2');
const drill = hot => (I,b,t,i,s) => { const k=i%8;
  if(hot){ I.drum(b,t,.62,80,.34); I.drum(b,t+s*1.5,.3,118,.2); I.drum(b,t+s*2,.42,96,.24); if(k%4===3) for(let j=0;j<4;j++) I.drum(b,t+s*(2+j/4),.16+j*.06,150,.1); }
  else { I.drum(b,t,.4,80,.34); if(k%2) I.drum(b,t+s*2,.22,118,.2); }
  for(let j=0;j<(hot?6:3);j++) I.drum(b,t+j*s/(hot?2:1),j?.09:.15,230,.05,1.6);   // the snare
  if(k<2){ line((t,n,d)=>I.horn(b,t,n,d,hot?.13:.09,.2),CALL[k],t,s,0,.8); line((t,n,d)=>I.horn(b,t,n,d,hot?.09:.06,-.25),REPLY[k],t,s,0,.8); } };
TRACKS.drill={ flow:true, cues:{ calm:{ db:-3, bar:1.5, play:drill(0) }, fight:{ db:-3, bar:1.5, play:drill(1) } } };
for(const k in BATTLE_MUSIC) TRACKS[k]=battle(BATTLE_MUSIC[k]);

function make(c,out,level=1){
  const I=band(c), master=c.createGain(), wet=c.createGain(), comp=c.createDynamicsCompressor(), rv=c.createConvolver(), len=Math.floor(c.sampleRate*2.3), ir=c.createBuffer(2,len,c.sampleRate);
  for(let ch=0;ch<2;ch++){ const d=ir.getChannelData(ch); let lp=0; for(let i=0;i<len;i++){ const u=i/len; lp+=(.55-.4*u)*((Math.random()*2-1)-lp); d[i]=lp*(1-u)**3.2; } }
  rv.buffer=ir; master.gain.value=level; wet.gain.value=.55; comp.threshold.value=-16; comp.ratio.value=3; comp.attack.value=.003; comp.release.value=.2; master.connect(comp); rv.connect(wet); wet.connect(master); const trim=c.createGain(); trim.gain.value=.8; comp.connect(trim); trim.connect(out);
  let tr=null, cue=null, want=null, bus=null, was=1, last=null, at=0, i=0, from=0;
  const newBus=()=>{ const g=c.createGain(); g.connect(master); g.connect(rv); return g; }, drop=(s,t=c.currentTime)=>{ if(!bus) return; const b=bus; b.gain.cancelScheduledValues(t); b.gain.setValueAtTime(b.gain.value,t); b.gain.linearRampToValueAtTime(0,t+s); setTimeout(()=>b.disconnect(),(s+3)*1000); bus=null; };
  const api={ TRACKS,
    play(k){ if(tr===TRACKS[k]) return; drop(.5); tr=TRACKS[k]||null; cue=null; i=0; at=c.currentTime+(tr?.35:0); },
    cue(k){ want=k; },
    stop(s=1.2){ drop(s); tr=null; cue=null; want=null; },
    tick(now=c.currentTime,ahead=.3){ if(!tr||!want) return; if(want!==cue && tr.cues[want]){ const q=tr.cues[want]; if(q.cut&&cue){ drop(.12,now); at=now+.05+(q.rest||0); cue=want; if(!tr.flow) i=0; from=i; } }
      if(at<now-.5) at=now+.05;   // the page was asleep
      while(at<now+ahead){ if(want!==cue){ cue=want; if(!tr.flow) i=0; from=i; } const q=tr.cues[cue], fresh=q!==last; last=q; const t=Math.max(at,now), v=10**((q.db||0)/20); if(!bus){ bus=newBus(); bus.gain.value=v; } else if(fresh){ const t0=Math.max(now,t-.12); bus.gain.setValueAtTime(was,t0); bus.gain.linearRampToValueAtTime(v,Math.max(t,t0+.01)); } was=v; q.play(I,bus,Math.max(at,now),i,q.bar/(tr.beats||3), i-from); at+=q.bar; i++; } } };
  return api;
}
return { make, TRACKS, WIN_SECS, tune, chord };
})();

// ---- what plays now ----
const BOSS_WEAK = .3;   // share of a boss's health below which the music lifts; two bosses count together
const music = { m:null, weak:null, win:null };   // weak = the boss it lifted for, win = { k, until }: the chord of a map, until when on the sound card's clock
function musicCue(){   // the opening: the cue of the shot and line on the screen, or null
  const m=panels, c=m?.list[m.i]?.x?.music; return Array.isArray(c) ? c[clampN(m.line,0,c.length-1)] : c||null; }
// The row of BATTLE_MUSIC for the map in play. Older runs, side modes, quests and the endless road stand on the roads the books borrow, so they get that
// map's music: the same road if a book has it, else the same region.
function mapMusic(){
  if(drillOn()) return 'drill'; if(yearOn() && !questOn() && G.phase<=3) return YEAR_MUSIC[YEAR_IDS[G.phase-1]][S.regionIdx];
  const [i,m]=questOn()?questOf().road:[S.regionIdx,S.map|0], all=YEAR_IDS.flatMap(b=>YEAR_MAPS[b].map((r,k)=>[r.from,YEAR_MUSIC[b][k]])).filter(([f])=>f&&f[0]===i); return (all.find(([f])=>f[1]===m)||all[0])[1]; }
function battleCue(){   // the state of the battle, or null where there is none
  if(G.home || !G.started&&!G.side || panels || nameRowOpen() || S.state==='lost' || drillOn()&&(merge||S.fallT>0)) return null;   // the first chord is heard alone
  if(drillOn()) return S.waveActive?'fight':'calm'; return bossCue() || (S.waveActive?'fight':'calm'); }
const bossesHere = () => S.enemies.filter(e=>e.role==='boss' && !e.dead);
function bossCue(){   // once it has lifted for a boss it stays up, also when the boss heals
  if(S.stand) return 'boss'; const L=bossesHere(); if(!L.length) return null; if(L.includes(music.weak)) return 'last';
  if(S.queue.some(q=>q.role==='boss') || L.reduce((a,e)=>a+e.hp,0)>BOSS_WEAK*L.reduce((a,e)=>a+e.maxHp,0)) return 'boss'; music.weak=L[0]; return 'last'; }
// The last boss of the map falls: the chord, which also rings on into the scene that follows.
on('kill', d=>{ if(d.e.role!=='boss' || S.stand || !music.on || audio.ctx?.state!=='running' || bossesHere().some(e=>e!==d.e) || S.queue.some(q=>q.role==='boss')) return; music.win={ k:mapMusic(), until:audio.ctx.currentTime+Music.WIN_SECS-.4 }; });
on('lost', ()=>{ music.win=null; });
function musicWant(){ const c=musicCue(); if(c) return ['song',c]; if(music.win){ if(audio.ctx.currentTime<music.win.until && !G.home) return [music.win.k,'win']; music.win=null; } const b=battleCue(), k=b&&mapMusic(); return k?[k,b]:null; }
function musicTick(){   // a timer and not the drawing loop: a heavy picture must not leave a hole in the tune, and the speed of the battle must not reach it
  const want=!settings.muted && settings.music && !document.hidden ? musicWant() : null;
  if(!want){ if(music.m && music.on){ music.on=false; music.m.stop(settings.muted||!settings.music?.2:2.5); } return; }
  if(audio.ctx?.state!=='running') return;   // nobody has tapped yet
  music.m||=Music.make(audio.ctx,audio.out); music.on=true; music.m.cue(want[1]); music.m.play(want[0]); music.m.tick();
}
setInterval(musicTick,50);
document.addEventListener('visibilitychange',()=>{ if(!audio.ctx) return; if(document.hidden) audio.ctx.suspend(); else audio.ctx.resume(); });   // no music out of a pocket
