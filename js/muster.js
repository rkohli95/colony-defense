// Warden's Watch: how a map of the three books begins (asked for by a player who wanted to build, Ravi's pick): everybody is on the field, the bar shows what
// can be built. Loaded after runes.js. Numbers: MUSTER in data.js.
// ===================== MUSTER =====================
//   S.gift      the first Rune Stone is still to be placed, free; saved
//   S.bar       'pieces' | 'other' = what the player switched the bar to; null = barHome() decides. Forgotten when a wave starts or ends
//               The cards of heroes who are all posted are never shown (Ravi's rule): then the bar holds the pieces, or the chat of a wave with lines, barChat()
//   G.year.runes  true once the stones were found (YEAR_BOOKS.uninvited, the fire of The Hollows): runesOpen()
const barHome = () => S.state==='play' && !S.stand && !drillOn() && (yearOn() ? cardsSpent() && !yearHold() : partyFull());   // nobody left to post: the bar is for building
const barChat = () => yearOn() && S.waveActive && chat.wave===S.wave && !!(chat.log.length || chat.ask);   // somebody speaks in this wave: the chat may have the place of the pieces
const fortRow = () => barHome() ? S.bar==='pieces' || !barChat() || !!(S.fortPlacing || S.moveMode || S.drag || S.aim) : S.bar==='pieces';
on('wave',()=>{ if(barHome()) S.bar=null; }); on('clear',()=>{ if(barHome()) S.bar=null; });

const runesOpen = () => !yearOn() || !!G.year?.runes;
function findRunes(){ if(yearOn() && (G.phase>1 || S.regionIdx>=MUSTER.runes || S.runes.length)) G.year.runes=true; }   // also for a run saved before they had to be found
const GIFT_SAYS = '{runestone} The first stone is free. Place it beside the road, near a hero.';   // again once a warning that lay over it is put away (warning.js)
const newGift = () => yearOn() && !questOn() && G.phase===1 && S.regionIdx===MUSTER.runes;
const freePiece = k => k==='rune' && !!S.gift;
const payPiece = k => { const c=fortCost(k); if(freePiece(k)) S.gift=false; else S.gold-=c; return c; };

// Where everybody stands at first: the strongest picks first, each the ground beside the road that sees most of what nobody watches yet, and never within a keg of
// another. A fair start, not the best one.
function takePosts(T=S.towers){
  const pts=[], seen=[]; for(let d=0;d<S.path.total;d+=16) pts.push(posAt(d)); for(const t of T) t.x=t.y=-999;
  for(const t of T.map(t=>[dps(towerStats(t,true)),t]).sort((a,b)=>b[0]-a[0]).map(a=>a[1])){ const r=towerStats(t,true).range*MUSTER.sees; let b=null;
    for(let x=36;x<=W-36;x+=14) for(let y=60;y<=H-60;y+=14){ if(!onPath(x,y,MUSTER.near) || !canStand(x,y,t) || T.some(o=>o!==t&&dist(o.x,o.y,x,y)<MUSTER.apart)) continue;
      let q=0; pts.forEach((p,i)=>{ if(dist(p[0],p[1],x,y)<r) q+=1/(1+2*(seen[i]||0)); }); if(!b || q>b.q) b={x,y,q}; }
    [t.x,t.y]=b?[b.x,b.y]:freeSpot(W/2,300,t); pts.forEach((p,i)=>{ if(dist(p[0],p[1],t.x,t.y)<r) seen[i]=(seen[i]||0)+1; }); }
}
function muster(){   // a new map of the story: called once, when it is entered
  if(!yearOn() || questOn()) return; const fresh=!S.towers.length;
  if(G.phase<=3) for(const sp of YEAR_ORDER) if(!yearPosted(sp)) S.towers.push(newHero(sp,0,0,{ who:yearFour()[sp] }));
  if(fresh) S.gold=Math.round(MUSTER.gold*(1+R('startGold')));
  takePosts(); findRunes(); S.start={ gold:S.gold, sigils:G.sigils|0, towers:structuredClone(S.towers) };
  msg(S.gift ? GIFT_SAYS : 'Drag a hero to move them, or build below.');
}
// Retry begins where everybody stood when the first wave came, not at the posts of the first minute.
on('wave',({n})=>{ if(n===1 && yearOn() && !questOn()) for(const o of S.start.towers){ const t=S.towers.find(t=>t.uid===o.uid); if(t) [o.x,o.y]=[t.x,t.y]; } });
