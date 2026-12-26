// Warden's Watch: heroes who were merged into another stay in the story. Only their body leaves the map. Loaded after story.js.
// ===================== TOGETHER =====================
// t.souls = [{ uid, sp, cls, rank, look, deeds, downs, with, soul:true }]: everyone a merged hero carries, saved with it. A story part (G.story.c)
// and a friendship (G.heart) go on pointing at the companion's own uid, so nothing has to be handed over, and a Retry that takes the merge
// back just finds the hero on the map again. In the pictures their voice comes from the hero who carries them (hostOf), with their own name
// and face on the bubble; beside a friend, or at the foot of the hill, they are a figure of light. Nothing in combat reads any of this.
const soulsOf = t => t?.souls||[], isSoul = t => !!t?.soul;
const allSouls = () => G.side?[]:S.towers.flatMap(soulsOf);
const folk = () => [...S.towers, ...allSouls()];   // everyone in the party who can speak
const hostOf = s => isSoul(s) ? S.towers.find(t=>soulsOf(t).some(o=>o.uid===s.uid))||null : s;
const heroBy = uid => uid ? folk().find(t=>t.uid===uid)||null : null;
const soulFrom = b => ({ uid:b.uid, sp:b.sp, cls:[...b.cls], rank:b.rank|0, look:{...b.look}, deeds:(b.deeds||[]).map(d=>({...d})), downs:b.downs|0, with:[...(b.with||[])], soul:true });
const SOULS_MAX = 8;
function cleanSouls(a){ return (Array.isArray(a)?a:[]).filter(s=>s && typeof s==='object' && typeof s.uid==='string' && s.uid && Object.hasOwn(SPECIES,s.sp)).slice(0,SOULS_MAX).map(s=>soulFrom({ uid:s.uid.slice(0,24), sp:s.sp,
  cls:(Array.isArray(s.cls)?s.cls:[]).filter(k=>Object.hasOwn(CLASSES,k)), rank:num(s.rank,0,ASCENSION.length-1,0), look:{...newLook(s.sp), ...(s.look&&typeof s.look==='object'?s.look:{})}, deeds:cleanDeeds(s.deeds), downs:num(s.downs,0,1e6,0),
  with:(Array.isArray(s.with)?s.with:[]).filter(n=>typeof n==='string').slice(0,4).map(n=>n.slice(0,16)) })); }
on('fuse',({t,from})=>{ const b=from[1]; if(G.side) return;
  if(b.uid) t.souls=[...soulsOf(t), soulFrom(b), ...soulsOf(b)].slice(0,SOULS_MAX);
  t.with=[...(t.with||[]), b.look.name, ...(b.with||[])].slice(0,4); t.downs=(t.downs|0)+(b.downs|0);
  deed(t,'fuse',b.look.name); (S.fusedBy||=[]).push(t.uid); if(b.mark) t.mark=b.mark; });

// ---- the farewell ----
// The two lines at the start of the merge scene, by the species of who joins (b) and then of who leads (a). FAREWELL_SORE: b is the friend you
// fell out with and have not made it up with. Two bubbles, 16 words each. MERGE.fare = seconds a line stays.
const FAREWELLS = {
  human:{
    human:'b: I always thought I\'d have more time to think about this. | a: So did I. Come on, before we do.',
    elf:'b: You\'ll outlive me, won\'t you? | a: Not any more. We shall have to come to some arrangement.',
    dwarf:'b: I\'ve never stayed anywhere this long. | a: Door\'s open. Mind the step.',
    halfling:'b: Will there be room for both of us? | a: There\'s always room! We just budge up!' },
  elf:{
    human:'b: You will hurry me. | a: Every single day. You\'ll like it.',
    elf:'b: I have never told anybody the end of that song. | a: Then we shall both know it.',
    dwarf:'b: You do not say very much. | a: You\'ll hear all of it now. There isn\'t much more.',
    halfling:'b: I came to say goodbye. I find that I am saying hello. | a: Oh, don\'t! You\'ll set me off!' },
  dwarf:{
    human:'b: My axe. Keep it dry. | a: You can tell me yourself. Every morning, I expect.',
    elf:'b: I don\'t do speeches. | a: I know. I have listened to you not doing them for some time.',
    dwarf:'b: Ready? | a: Aye.',
    halfling:'b: You snore. | a: So do you! Now nobody\'ll know which of us it is!' },
  halfling:{
    human:'b: What if I get homesick? | a: Then we\'ll both be homesick. It\'s quicker with two.',
    elf:'b: Will you still hear me? I talk ever such a lot. | a: I am counting on it.',
    dwarf:'b: I\'m scared. Is that silly? | a: No. Hold on to my belt.',
    halfling:'b: Who\'s having the window side? | a: We\'ll take it in turns! Me first, though!' },
};
const FAREWELL_SORE = {
  human:'b: I\'m not doing this because we\'re friends. | a: I know. I\'m still sorry.',
  elf:'b: You will see what I wrote about you now. | a: Good. I want to read it.',
  dwarf:'b: This is for the road. Not for you. | a: That\'s fair.',
  halfling:'b: I\'m still cross with you. I\'ll be cross from in there. | a: Then I\'ll hear about it. Good.',
};
const isFriend = t => !!t && G.heart?.uid===t.uid && G.heart.n>0 && G.heart.n<5;
const heartSore = () => { const h=G.heart, p=h?.p||[]; return !!h && (h.n===3 || (h.n>3 && p[2]==='b' && p[3]==='b')); };   // part 3 is the falling-out; part 4 can mend it
function farewell(a,b){   // [{ i: 0 the one who leads, 1 the one who joins; name, text }], or nothing where no story is told
  if(G.side || !settings.scenes || !a.uid || !b.uid) return [];
  const t=isMC(a)&&G.heart?.uid===b.uid&&heartSore()?FAREWELL_SORE[b.sp]:FAREWELLS[b.sp]?.[a.sp]; if(!t) return [];
  return talkParts(t).map(([k,x])=>{ const h=k==='a'?a:b; return { i:k==='a'?0:1, name:h.look.name, text:h.sp==='elf'?elvish(x):x }; }); }
function comesAlong(lead,b){   // for the Multiclass card: what does not end with the merge
  if(G.side || !settings.scenes) return ''; const n=esc(b.look.name), more=soulsOf(b).map(s=>esc(s.look.name));
  return isFriend(b) ? `${n} keeps talking to you, and your friendship goes on.` : `${more.length?`${n} and ${more.join(', ')} still speak`:`${n} still speaks`} at the campfire, by name.`; }
function togetherRow(t){   // the sheet: everyone inside this hero. A merge from before souls were kept left only a name
  const L=soulsOf(t), names=new Set(L.map(s=>s.look.name)), old=(t.with||[]).filter(n=>!names.has(n)); if(!L.length && !old.length) return '';
  return `<div class="sec">Together with</div>${L.length?`<div class="cast souls">${L.map(s=>`<div class="mcH"><span class="pv">${portraitSVG(s)}</span><b>${esc(s.look.name)}</b><small>${SPECIES[s.sp].name}</small></div>`).join('')}</div>`:''}${old.length?`<div class="li"><span>${ic('rings')} ${esc(old.join(', '))}</span></div>`:''}`; }

// A friendship part, as it is said once the friend has no body of their own: `inside` swaps words in the row (HEARTS).
function insideRow(row){ if(!row.inside) return row; const sw=x=>row.inside.reduce((a,[f,to])=>a.replace(f,()=>to),x); return { ...row, say:sw(row.say), ask:row.ask?.map(([a,b,r])=>[sw(a),sw(b),r]) }; }
