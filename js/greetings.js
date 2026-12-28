// Warden's Watch: what the barkeep says when the player comes into the tavern (the home screen).
// ===================== GREETINGS =====================
// GREETINGS has four groups of rows: [id, when, line]. The id is what the profile remembers, so keep it when a line is
// reworded and never reuse one. `when` is null (always) or a test on greetFacts(). The line is text, or a function of the facts.
//   now   something that happened since the last greeting; said first
//   you   where the campaign, the record and the heroes stand; only for players who have started a run
//   fresh for players who have never started one
//   any   the tavern itself; true for everybody
// Keep a line short (two rows on a phone, checked by tests/greetings.test.js) and clear to someone who has read no story.
// No line repeats until the player has heard every other line that fits (nextGreeting()).
const GREETINGS = {
  now:[
    ['stars',     f=>f.newStars>0, f=>`${f.newStars} new ${f.newStars===1?'star':'stars'} since last time. Drinks on the house.`],
    ['cheer',     f=>f.newStars>0, 'I heard the cheering from here. More stars?'],
    ['sing',      f=>f.newClears>0, 'They\'re singing about you in the next village.'],
    ['roadsafe',  f=>f.newClears>0, 'Another road made safe. Sit down, you\'ve earned it.'],
    ['traders',   f=>f.newClears>0, 'The traders are moving again. That\'s your doing.'],
    ['holdwon',   f=>f.newClears>0 && f.cleared && f.stronghold, 'A stronghold, taken. Listen to that crowd.'],
    ['laurel',    f=>f.newLaurels>0, 'A new laurel! Hang it where people can see.'],
    ['rough',     f=>f.newLosses>0, 'Rough one. Sit. We\'ll get them next time.'],
    ['through',   f=>f.newLosses>0, 'They got through. It happens to the best.'],
    ['smoke',     f=>f.newLosses>0, 'I saw the smoke. Glad you made it back.'],
    ['notgone',   f=>f.newLosses>0, 'Lost the road? It isn\'t going anywhere.'],
    ['rethink',   f=>f.newLosses>0, 'Move a hero or two and try again. Works for most.'],
    ['dailydone', f=>f.newDaily, 'Daily quest done. That\'s honest work.'],
    ['expbest',   f=>f.newExp, f=>`${f.exp} waves. Your best expedition yet.`],
    ['while',     f=>f.away>=3, 'It\'s been a while, warden. Good to see you.'],
    ['dust',      f=>f.away>=3, 'Your stool got dusty. I\'ve wiped it down.'],
    ['retired',   f=>f.away>=14, 'I thought you\'d retired. Glad I was wrong.'],
  ],
  you:[
    // regulars
    ['usual',     null, 'Evening, warden. The usual?'],
    ['again',     null, 'Back again? Good. The road missed you.'],
    ['lockup',    null, 'There you are. I was about to lock up.'],
    ['table',     null, 'Your table\'s ready, warden.'],
    ['told',      null, 'I told them you\'d be back.'],
    ['onepiece',  null, 'Look who\'s still in one piece.'],
    ['late',      f=>f.hour>=23||f.hour<4, 'It\'s late, warden. The road will keep till morning.'],
    // stars and laurels
    ['star1',     f=>f.stars>=1&&f.stars<6, f=>`${f.stars} ${f.stars===1?'star':'stars'} so far. Everyone starts somewhere.`],
    ['star6',     f=>f.stars>=6&&f.stars<15, f=>`${f.stars} stars. People are asking your name.`],
    ['star15',    f=>f.stars>=15&&f.stars<30, f=>`${f.stars} stars. I had to buy a bigger shelf.`],
    ['star30',    f=>f.stars>=30&&f.stars<60, f=>`${f.stars} stars. Even the King knows your name.`],
    ['star60',    f=>f.stars>=60, f=>`${f.stars} stars. There's no wall left to hang them on.`],
    ['perfect',   f=>f.perfect>=2, f=>`Three stars in ${f.perfect} regions. Now you're showing off.`],
    ['flawless',  f=>f.held>=3&&f.perfect===f.held, 'Three stars everywhere you go. Do you ever sleep?'],
    ['close',     f=>f.scrape, f=>`One star at ${f.scrape}. A close win is still a win.`],
    ['laurel1',   f=>f.laurels>=1, 'You won a laurel with five lives. I\'d have run.'],
    ['laurel5',   f=>f.laurels>=5, f=>`${f.laurels} laurels. The King has fewer.`],
    // record
    ['unbeaten',  f=>f.losses===0&&f.clears>=3, 'Never lost a region yet. Don\'t tell the others.'],
    ['falls',     f=>f.losses>=5&&f.clears>0, f=>`Beaten ${f.losses} times, and still here. I like that.`],
    ['hardone',   f=>f.lossesHere>=2&&f.playing, f=>`${f.place} is a hard one. You'll crack it.`],
    ['held5',     f=>f.held>=5, f=>`${f.held} regions held. The maps need redrawing.`],
    ['sealed',    f=>f.seals>=1, 'You saved the whole realm once. It didn\'t stay saved.'],
    ['phase',     f=>f.run&&f.phase>=2, f=>`Phase ${f.phase}. The world got harder. So did you.`],
    ['streak',    f=>f.streak>=3, f=>`${f.streak} daily quests in a row. I set my clock by you.`],
    ['daily',     f=>!f.dailyDone, 'There\'s a new daily quest on the board.'],
    ['exp',       f=>f.exp>=10, f=>`${f.exp} waves on one expedition. Did you eat?`],
    ['tale',      f=>f.tales>=1, 'Folk here still tell that last story of yours.'],
    ['codex',     f=>f.codex>=3, f=>`${f.codex} codex pages filled. I can't read half of it.`],
    ['research',  f=>f.research>0, 'You have stars to spend at Camp.'],
    // the run in progress
    ['next',      f=>f.playing&&f.wave===0, f=>`${f.place} next. Pack well.`],
    ['midway',    f=>f.playing&&f.wave>=2&&f.left>=2, f=>`${f.left} waves to go at ${f.place}.`],
    ['lastwave',  f=>f.playing&&f.left===1, f=>`One wave left at ${f.place}. Go and end it.`],
    ['firm',      f=>f.playing&&f.wave>=3&&f.lives>=18, f=>`I hear ${f.place} is holding firm.`],
    ['fewlives',  f=>f.playing&&f.lives>1&&f.lives<=5, f=>`${f.lives} lives left at ${f.place}. Make them count.`],
    ['onelife',   f=>f.playing&&f.lives===1, 'One life left. I\'ve seen worse. Not often.'],
    ['safe',      f=>f.cleared, f=>`${f.place} is safe. Where to next?`],
    ['fell',      f=>f.lost, f=>`${f.place} fell. You didn't. Go take it back.`],
    ['hold',      f=>f.playing&&f.stronghold, 'A stronghold, is it? Eat something first.'],
    ['purse',     f=>f.run&&f.gold>=600, 'That\'s a heavy purse. Gold holds no roads.'],
    ['goblins',   f=>f.playing&&f.foe==='goblins', 'Goblins about. I\'ve counted the spoons twice.'],
    ['undead',    f=>f.playing&&f.foe==='undead', 'The dead are walking. I\'ve barred the cellar.'],
    ['dragonkin', f=>f.playing&&f.foe==='dragonkin', 'Dragon Cult on the road. I\'ve filled the buckets.'],
    ['r0',        f=>f.playing&&f.region===0, 'The Wildwood\'s close. You can smell the pines.'],
    ['r1',        f=>f.playing&&f.region===1, 'Frostpeak, is it? Take the thick socks.'],
    ['r2',        f=>f.playing&&f.region===2, 'The fog\'s bad on the moor. Stay by the road.'],
    ['r3',        f=>f.playing&&f.region===3, 'Emberforge is hot work. Drink some water.'],
    ['r4',        f=>f.playing&&f.region===4, 'Saltwind Coast. Hold on to your hat.'],
    ['r5',        f=>f.playing&&f.region===5, 'Sunscorch Dunes. Fill every flask you own.'],
    ['r6',        f=>f.playing&&f.region===6, 'The Drowned Temple. Bring a dry shirt.'],
    ['r7',        f=>f.playing&&f.region===7, 'Crystal Hollow is pretty. Don\'t stop to stare.'],
    ['r8',        f=>f.playing&&f.region===8, 'Stormspire Heights. Leave the metal hat here.'],
    ['r9',        f=>f.playing&&f.region===9, 'The Obsidian Citadel. I\'ll keep your seat.'],
    // heroes
    ['captain',   f=>f.hero, f=>`Good to see you, ${f.hero}.`],
    ['alone',     f=>f.run&&f.party===1, 'Just the one hero? Brave.'],
    ['room',      f=>f.playing&&f.party>1&&f.party<f.cap, 'You\'ve room for another hero in the party.'],
    ['full',      f=>f.run&&f.party>1&&f.party>=f.cap, 'A full party. I\'ll push two tables together.'],
    ['level',     f=>f.top&&f.top.level>=5, f=>`${f.top.name} is level ${f.top.level}? They grow up fast.`],
    ['famous',    f=>f.famous, f=>`Someone was asking for ${f.famous}. A fan, I think.`],
    ['multi',     f=>f.multi, f=>`${f.multi} does two jobs now. I only pour one drink.`],
    ['champion',  f=>f.champion, f=>`${f.champion} is a Champion now. Mind the doorframe.`],
    ['legend',    f=>f.legend, f=>`A Legend at my table. ${f.legend} drinks free.`],
    ['ready',     f=>f.ready, f=>`${f.ready} looks ready to ascend.`],
    ['ascended',  f=>f.ascended, f=>`${f.ascended} stands taller since ascending.`],
    ['downs',     f=>f.downs>=5, 'Your heroes get knocked down a lot. They get up, too.'],
  ],
  fresh:[
    ['newface',   null, 'A new face! Take the good stool.'],
    ['firsttime', null, 'First time here? We could use a hero.'],
    ['look',      null, 'You\'ve got the look of a hero. Let\'s find out.'],
    ['short',     null, 'Welcome to the Watch. We\'re short on heroes.'],
    ['interested',null, 'We need someone to hold the road. Interested?'],
    ['pour',      null, 'Pick a hero, pick a foe. I\'ll pour.'],
  ],
  any:[
    ['dog',       null, 'Mind the step. And the dog.'],
    ['blackcat',  null, 'The black cat is not for petting. You\'ll try anyway.'],
    ['stripes',   null, 'The striped cat likes you. It likes nobody.'],
    ['asleep',    null, 'Keep your voice down. The dog\'s asleep.'],
    ['fire',      null, 'Fire\'s warm, door\'s open. Sit where you like.'],
    ['stew',      null, 'Stew\'s hot. Don\'t ask what\'s in it.'],
    ['quiet',     null, 'Quiet night. I don\'t trust it.'],
    ['plan',      null, 'You look like someone with a plan.'],
    ['mud',       null, 'Leave the mud outside. Bring the stories in.'],
    ['firstdrink',null, 'The first drink is free. The second is a quest.'],
    ['notice',    null, 'New notice on the board. Same old trouble.'],
    ['someone',   null, 'Someone has to hold the road. Glad it\'s you.'],
    ['rug',       null, 'Wipe your boots. That rug is older than I am.'],
    ['bread',     null, 'Good timing. The bread\'s just out.'],
    ['mug',       null, 'I polished a mug for you. Well, I wiped it.'],
    ['swords',    null, 'Swords by the door, please. Staffs too.'],
    ['clear',     null, 'Clear sky tonight. Good moon for a watch.'],
    ['bard',      null, 'The bard\'s off sick. You\'re welcome.'],
    ['drums',     null, 'If you hear drums, that\'s not the band.'],
    ['badidea',   null, 'Every hero starts with a stool and a bad idea.'],
    ['goodchair', null, 'I kept the good chair free.'],
    ['candles',   null, 'Candles lit, door barred. You\'re safe in here.'],
    ['soup',      null, 'The realm\'s in trouble. Soup first?'],
    ['tracks',    null, 'Strange tracks on the road this evening.'],
    ['houserule', null, 'No dragons in the tavern. House rule.'],
    ['barrels',   null, 'Don\'t lean on the barrels. One of them leaks.'],
    ['fulltable', null, 'A full table beats a full purse.'],
    ['longroad',  null, 'The road\'s long. The ale\'s cold.'],
  ],
};
const GREET_YOU = 0.7;   // chance of a line about the player over one about the tavern, while both have unheard ones

// Everything a greeting may ask about. P.greet = {seen: ids heard, oldest first; was: the record at the last greeting; day}
function greetFacts(){
  const V=Object.values(P.stars), rec=Object.values(P.stats.regions), T=G.started?S.towers:[], was=P.greet.was, sum=k=>rec.reduce((a,r)=>a+(r[k]|0),0);
  const name=t=>t?t.look.name:'', most=(list,f)=>list.length?name(list.reduce((a,b)=>f(b)>f(a)?b:a)):'', low=Object.keys(P.stars).filter(k=>P.stars[k]===1), nr=low.length?low.at(-1).split(':'):null, nth=nr&&(nr[0][0]==='y'&&+nr[0].slice(1)<=3?yearMap(+nr[1],+nr[0].slice(1)):REGIONS[nr[1]]);
  const f={ stars:totalStars(), laurels:Object.keys(P.laurels).length, held:V.length, perfect:V.filter(n=>n>=3).length, scrape:nth?nth.name:'',
    clears:sum('clears'), losses:sum('tries')-sum('clears'), seals:Object.keys(P.seals).length, streak:dailyStreak(), dailyDone:!!P.daily.best[today()], exp:P.expedition.best,
    tales:Object.values(P.tales).filter(o=>o.n).length, codex:Object.keys(P.codex).length, research:G.started?starsToSpend():0, hour:new Date().getHours(),
    run:G.started, playing:G.started&&S.state==='play', cleared:G.started&&(S.state==='cleared'||S.state==='world'), lost:G.started&&S.state==='lost',
    phase:G.phase, foe:G.faction, region:S.regionIdx, place:S.region.name, stronghold:!!S.region.stronghold, wave:S.wave, left:WAVES_PER_REGION-S.wave, lives:S.lives, gold:S.gold,
    party:T.length, cap:partyCap(), hero:G.started?name(mcHero()):'', downs:T.reduce((a,t)=>a+(t.downs|0),0),
    famous:most(T.filter(t=>tierIdx(t)>0),t=>t.renown||0), multi:most(T.filter(t=>t.cls.length===2),t=>t.level), champion:most(T.filter(t=>t.cls.length===3),t=>t.level),
    legend:most(T.filter(t=>t.cls.length>3),t=>t.level), ready:most(T.filter(ascReady),t=>t.level), ascended:most(T.filter(t=>t.rank>0),t=>t.rank) };
  const top=T.reduce((a,t)=>!a||t.level>a.level?t:a,null), here=P.stats.regions[(S.heroic?'H':'')+regionKey()];
  f.top=top&&{name:name(top), level:top.level}; f.lossesHere=here?here.tries-here.clears:0;
  f.vet=f.run||rec.length>0||f.stars>0||f.exp>0||Object.keys(P.daily.best).length>0;
  const since=k=>was?Math.max(0,f[k]-(was[k]|0)):0;
  f.newStars=since('stars')-since('laurels'); f.newLaurels=since('laurels'); f.newClears=since('clears'); f.newLosses=since('losses'); f.newExp=since('exp')>0;
  f.newDaily=!!was&&f.dailyDone&&!(was.dailyDone&&P.greet.day===today()); f.away=P.greet.day?dayNum(today())-dayNum(P.greet.day):0;
  return f;
}
const greetPool = (f,group) => (group==='you'&&!f.vet)||(group==='fresh'&&f.vet)||(group==='now'&&!f.vet) ? [] : GREETINGS[group].filter(([,when])=>!when||when(f));
// The next line: news first, then a line about the player or the tavern, always one not heard yet. When all that fit have
// been heard, the one heard longest ago. Remembers it, so the next visit gets another.
function nextGreeting(){
  const f=greetFacts(), G0=P.greet, unheard=g=>greetPool(f,g).filter(([id])=>!G0.seen.includes(id));
  const now=unheard('now'), you=[...unheard('you'),...unheard('fresh')], any=unheard('any');
  const from=now.length?now:you.length&&(!any.length||Math.random()<GREET_YOU)?you:any;
  const [id,,line]=from.length?pick(from):Object.keys(GREETINGS).flatMap(g=>greetPool(f,g)).reduce((a,b)=>G0.seen.indexOf(b[0])<G0.seen.indexOf(a[0])?b:a);
  G0.seen=[...G0.seen.filter(k=>k!==id),id]; G0.day=today();
  G0.was={stars:f.stars, laurels:f.laurels, clears:f.clears, losses:f.losses, exp:f.exp, dailyDone:f.dailyDone}; saveProfile();
  return typeof line==='function'?line(f):line;
}
// P.greet from storage: known ids only, so a removed line leaves no trace
function cleanGreet(o){
  const ids=new Set(Object.values(GREETINGS).flat().map(r=>r[0])), was=o?.was&&typeof o.was==='object'?{...o.was}:null;
  return { seen:[...new Set(Array.isArray(o?.seen)?o.seen:[])].filter(k=>ids.has(k)), day:/^\d{4}-\d\d-\d\d$/.test(o?.day)?o.day:'', was };
}
