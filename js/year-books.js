// Warden's Watch: "The Thousandth Year", Ravi's story in three books. The words, the people and the maps; the rules are in js/year.js, the pictures
// in js/year-art.js and js/year-scenes.js. Loaded right after books.js, because a saved profile names its books while sim.js loads.
// ===================== THE THOUSANDTH YEAR =====================
// The grammar of a shot, a line and a pick is the one in the header of books.js. What is new here:
//   Insight    = how clearly a hero hears the thrum, a path = where they follow it (Ravi's pick, December 31, 2026). On map 7 the thrum turns out to be the dragon's heartbeat
//   speakers   the four of the book by id (YEAR_FOUR), x1 / x2 = the two most grown heroes, fallen = who held the bridge, old1..old3 = the survivors, fifth = the guest
//   words      [x1] [x2] [why1] [why2] [fallen] [old1]..[old3] [fifth] [lit] (who took the last thrum) are filled in by yearTok()
//   conditions side=a (with the goblins) | b (with the city), fell=<id>, and every pick of the earlier books
//   picks      path: the first step of a path, for `heard` (who listened to the thrum after the first battle: the one most grown).
//              chord: a class, or fell = the first chord of the fallen that somebody lacks: one tap on a hero who learns it. two:true = x1 or x2
//   lettering  one size for every word (Ravi: large words looked random). ' / ' starts a new row; no *marks*
//   battle     [wave, who, text, seconds, condition]
//   chat       { wave: lines } in place of battle: a conversation while the wave comes, in the grammar of a shot (js/chat.js). Up to 86 characters a line
// Every default name below is replaced by the name the player gave: write the names as they are here.
const THRUM = { fighter:'Steel', sorcerer:'Storm', druid:'Ice', wizard:'Fire', cleric:'Light' };
const YEAR_ORDER = ['dwarf','elf','human','halfling'];
const YEAR_FOUR = {   // book -> species -> hero. cls = the thrum they grew up with, or null
  uninvited:{
    dwarf:{ id:'brokk', name:'Brokk', cls:'fighter', land:'Ironmantle', say:'Hits fast, takes the blows', look:{ skin:'#d9a070', hair:'#b5551d', style:'braids', cloak:'#8a3a40', eyes:'#6a3a1e' } },
    elf:{ id:'puck', name:'Puck', cls:'sorcerer', land:'Galemoor', say:'Leaps from foe to foe', look:{ skin:'#e8d0b8', hair:'#d8d0e8', style:'long', cloak:'#5a3a8a', eyes:'#4a3a7a' } },
    human:{ id:'gerda', name:'Gerda', cls:'druid', land:'Rimehold', say:'Slows them by half', look:{ skin:'#d8b090', hair:'#e0c070', style:'braids', cloak:'#2f6a96', eyes:'#3a6a96' } },
    halfling:{ id:'jack', name:'Jack', cls:'wizard', land:'Cinderhall', say:'Burns a whole crowd', look:{ skin:'#c98a5e', hair:'#3a2418', style:'short', cloak:'#c0602a', eyes:'#5a3a1e' } } },
  river:{
    dwarf:{ id:'balin', name:'Balin', cls:'fighter', land:'Ironmantle', say:'Two swords, little patience', look:{ skin:'#d9a070', hair:'#2a2220', style:'braids', cloak:'#5a5a6a', eyes:'#3a2a1a' } },
    elf:{ id:'isolde', name:'Isolde', cls:'sorcerer', land:'Galemoor', say:'Left without saying goodbye', look:{ skin:'#8d5524', hair:'#2b2118', style:'long', cloak:'#3a5a8a', eyes:'#6a4a2a' } },
    human:{ id:'gareth', name:'Gareth', cls:'wizard', land:'Cinderhall', say:'A kitchen hand', look:{ skin:'#c98a5e', hair:'#3a2418', style:'short', cloak:'#a8622a', eyes:'#5a3a1e' } },
    halfling:{ id:'kay', name:'Kay', cls:'druid', land:'Rimehold', say:'Sure he should be in charge', look:{ skin:'#e8c8a0', hair:'#d8a040', style:'short', cloak:'#2f7a5a', eyes:'#3a6a4a' } } },
  nobodies:{
    dwarf:{ id:'sindri', name:'Sindri', cls:null, land:'Digs wells', say:'Has never found water', look:{ skin:'#c98a5e', hair:'#b5551d', style:'braids', cloak:'#7a4a34', eyes:'#5a3a1e' } },
    elf:{ id:'rip', name:'Rip', cls:null, land:'A guide', say:'Lost since spring', look:{ skin:'#e0c4a0', hair:'#a8b088', style:'long', cloak:'#5a6a4a', eyes:'#4a5a3a' } },
    human:{ id:'sancho', name:'Sancho', cls:null, land:'Collects debts', say:'Ends up paying them', look:{ skin:'#c9a07a', hair:'#3a2a20', style:'short', cloak:'#6a5a48', eyes:'#5a3a1e' } },
    halfling:{ id:'lupa', name:'Lupa', cls:null, land:'Steals things', say:'Feels terrible about it', look:{ skin:'#d9a878', hair:'#6a4a2c', style:'short', cloak:'#8a7a3a', eyes:'#5a3a1e' } } },
};
const YEAR_GUESTS = {   // who comes along for a while, or for good. They stand beside the four and cost nothing
  ibara:{ sp:'goblin', name:'Ibara', cls:['cleric'], look:{ skin:'#b85a3a', hair:'#2a1a16', style:'long', cloak:'#3a5a4a', eyes:'#e0a81a' } },
  una:{ sp:'human', name:'Una', cls:['cleric'], look:{ skin:'#efd3b5', hair:'#f0e0a8', style:'long', cloak:'#e8d8a8', eyes:'#8a6a1e' } },
};
const YEAR_WHY = {   // what each of the four says when the bridge needs somebody
  brokk:'I\'m built for standing still. It\'s the one thing I\'ve always been good at.', puck:'I have bowed for other people\'s work all my life. Let me do this one myself.',
  gerda:'I walked nine days once to bring a friend home. This is only four hundred steps.', jack:'Nobody ever thinks to ask me. So I\'m not waiting to be asked.',
};
const YEAR_FOLK = {
  tam:{ name:'Tam' }, bodkin:{ name:'Bodkin' }, nestor:{ name:'Speaker Nestor' }, regin:{ name:'King Regin' }, fimbul:{ name:'King Fimbul' }, bryn:{ name:'Queen Brynhild' }, auberon:{ name:'King Auberon' }, una:{ name:'Una' }, ibara:{ name:'Ibara' },
  tora:{ name:'Tora', foe:true }, hoshi:{ name:'Hoshi' }, kuma:{ name:'Kuma', foe:true }, kane:{ name:'Kane' }, shuten:{ name:'Shuten' }, mother:{ name:'A mother' }, merlin:{ name:'Merlin' }, morgana:{ name:'Morgana', foe:true }, nimue:{ name:'Nimue' },
  koschei:{ name:'Koschei', foe:true }, hoodB:{ name:'A woman in a hood' }, boss:{ foe:true },
};
// Ten places per book. from = [the region the road comes from, the set of roads (MAPS)], or a road of its own; everything else replaces what that region says.
const YEAR_MAPS = {
  uninvited:[
    { name:'East Wall', icon:'shield', desc:'the gate of Dawnmere, on the night of the feast.', prop:'tree', art:'East Wall', wall:1, path:[[110,-20],[110,110],[370,110],[370,250],[110,250],[110,390],[370,390],[370,520],[240,520],[240,740]] },
    { from:[0,0], name:'The Hollows', desc:'a wood in the outer lands, full of hollows.' }, { from:[1,0], name:'Frostpeak Pass', desc:'the road to Rimehold. Enemies move 20% faster on the ice.' }, { from:[3,0], name:'Cinderhall Streets', desc:'a city under siege. Tougher enemies, splash +40%.' },
    { from:[4,0], name:'Saltwind Coast' }, { from:[2,0], name:'The Old Field', desc:'where the great war ended. Hero range -15% in the gloom.' }, { from:[7,0], name:'The Warm Door', icon:'fire', desc:'under Ironmantle. The rock hums: hero crit chance +8%.' },
    { from:[6,0], name:'The Drowned Roofs', desc:'a city under the city. Wet stone smothers splash 20%.' }, { from:[8,0], name:'The Four Locks', icon:'lock', desc:'the hill beside Dawnmere. Range +10%, but enemies are 15% faster.' },
    { name:'The Bridge', icon:'flag', desc:'the only way out of Dawnmere.', prop:'stone', art:'The Bridge', bridge:1, path:[[-20,90],[400,90],[400,230],[80,230],[80,370],[400,370],[400,490],[240,490],[240,740]] } ],
  river:[
    { from:[4,1], name:'The Landing', desc:'where the boats come in. Range +10%, enemies 10% faster.' }, { from:[0,1], name:'The Mill Road', desc:'the road home. No modifiers.' }, { from:[2,1], name:'The Crossroads', desc:'a red moon over the graves: hero range -15%.' }, { from:[3,1], name:'The Slag Canals', desc:'cold forges. Tougher enemies, splash +40%.' },
    { from:[1,1], name:'The Thaw Road', desc:'slush over ice: enemies move 20% faster.' }, { from:[7,1], name:'The Singing Caves', desc:'the river goes under: hero crit chance +8%.' }, { from:[6,1], name:'The River Temple', desc:'where boats are blessed. Wet stone smothers splash 20%.' },
    { from:[8,1], name:'The Broken Stair', desc:'dusk above Ironmantle: range +10%, enemies 15% faster.' }, { from:[4,2], name:'The River Mouth', desc:'where everything ends up. Range +10%, enemies 10% faster.' }, { from:[2,2], name:'The Last House', icon:'home', desc:'at the end of the river. Hero range -15% in the gloom.' } ],
  nobodies:[
    { from:[3,2], name:'The Cellar Market', icon:'bag', desc:'the night of the feast, far in the south. Splash +40%.' }, { from:[0,2], name:'The Lost Road', desc:'the woods of the outer lands, three months on. No modifiers.' }, { from:[5,0], name:'The Red Dunes', desc:'the coast south of Galemoor, one year on. Deep sand slows enemies 10%, the heat slows heroes 8%.' }, { from:[8,2], name:'Hangman\'s Stair', desc:'the hills above Ironmantle, two winters on. Range +10%, enemies 15% faster.' },
    { from:[1,2], name:'The Third Winter', desc:'near Rimehold, three years on. Enemies move 20% faster on the ice.' }, { from:[5,1], name:'Rip\'s Canyon', desc:'the moor of Galemoor, five years on. Enemies 10% slower, heroes 8% slower.' }, { from:[9,0], name:'The House of Hoods', desc:'outside Cinderhall, six years on. Enemies are tougher and 10% faster.' },
    { from:[7,3], name:'The Dry Wells', desc:'near Ironmantle, seven years on. Hero crit chance +8%.' }, { from:[8,3], name:'The Last Climb', desc:'the west coast, eight years on. Range +10%, enemies 15% faster.' }, { from:[9,1], name:'The Cradle', icon:'egg', desc:'across the ocean, the end of the road.', art:'The Cradle' } ],
};
const YEAR_BOOKS = (()=>{
const Y=(at,t,p,who,text,x,o)=>['yr',{ at, t, p, who, ...o },text,x], K=(p,text,x,o)=>['k',{ p, ...o },text,x];
const camp=who=>[['fire',540,1690,.8]].concat(who||[]), four=(a,b,c,d,y=1500)=>[[a,170,y,1.2,'f'],[b,410,y-40,1.2,'f'],[c,670,y-40,1.2,'f'],[d,910,y,1.2,'f']];
return {
  uninvited:{ year:1, foe:'goblins', name:'The Uninvited', title:'Book One', icon:'rings', hook:'A thousand years of peace. Then the owners wake up.', so:['',''], open:[],
    broke:['We only want to come in.','Go home. You are good at having one.'],
    ch:[
      { title:'East Wall', by:'Dawnmere, the night of the feast', boss:'Tora', turn:'They leave without burning anything, THEREFORE the four follow the tracks.', arrive:[],
        chat:{
          1:`bodkin: Who are they? Never mind. Hold the road!
jack: There's still cake on my plate up there.`,
          2:`tam: That's nine for Brokk! Or eight. I looked away.
bodkin: Tam! Get behind the wall!
tam: I can't see the score from behind the wall!`,
          3:`gerda: They walked past the barns. They haven't burned a thing.
brokk: Goblins always burn the barns. It's in the song.`,
          4:`jack: What was that, in the ring? Two thrums in one person?
puck: I do not know. It felt like somebody knocking.
bodkin: Later! Road!`,
          5:`jack: They keep telling us to get out. In very old words.
puck: My grandmother spoke like that. Only when she prayed.`,
          6:`gerda: Bodkin, you've gone white.
bodkin: I grew up on the river. You hear things, on the river.
gerda: What things?
bodkin: Watch your left.`,
          7:`tam: The banner still says a thousand years of peace.
brokk: Then nobody tell it.`,
          8:`tora: You are standing in my house.
brokk: This is a road.
tora: It was a kitchen.` },
        fire:[K('wood',`gerda: Go home!
tora: We are home.`,{ d:1, tail:.6 },{ pre:1 }),K('wood',`n: Tora raised one hand, / and every torch in the valley / went out.`,{ cut:1, d:.2, tail:2.2 },{ fade:2.6 }),
          Y('camp','night',camp(),four('brokk','jack','gerda','puck',1500),`n: That night / [heard] sat very still / and listened to the thrum.`,{ d:.6, tail:.8 }),
          Y('camp','night',camp(),[['bodkin',250,1560,1.35,'f'],['heard',830,1560,1.35,'f']],`heard: It is clearer than it was this morning.
bodkin: That's insight. You get some from every fight.
heard: And now it is pulling at me.
bodkin: Then follow it. That's how you find your path.
@path`,{ tail:.6 }),
          Y('plain','dawn',[['fence',0,1330,1]],[['brokk',330,1700,1.4],['bodkin',720,1700,1.3]],`n: In the morning / the goblins were gone. / Not one fence was broken. / Not one barn had burned.
brokk: There were forty thousand of them. Where do you hide forty thousand people?
bodkin: Follow the tracks and find out. And take a coat.`)] },
      { title:'The Hollows', by:'The outer lands, next morning', boss:'Suzu of the runners', turn:'Somebody slept here for centuries, BUT there is no time to ask: the runners have gone north.',
        arrive:[Y('wood','dawn',[['hollows',0,1230,1],['trunks',0,0,2]],[['jack',300,1690,1.3],['gerda',620,1660,1.35]],`n: The goblins' tracks led / into the outer lands, / to a wood / full of hollows.
jack: Look. This one sleeps on their side.
gerda: There must be thousands of them. And somebody's coming back.`,{ tail:.6 })],
        chat:{
          1:`jack: I don't like how tidy it is.
gerda: Somebody brushed the leaves off this one. This morning.`,
          2:`puck: This hollow is very small.
brokk: Don't.
puck: It is the size of a child, Brokk.`,
          3:`puck: They are not chasing us. They are looking for something.
gerda: Or for somebody.`,
          4:`gerda: There are blankets in some of these. Folded.
@beds`,
          5:`gerda: What do you call the hum, where you're from?
brokk: The thrum. What else?
gerda: So do we. Four kingdoms, and we all use the same word.
jack: My gran says it's in the blood.`,
          6:`brokk: Is it my turn to fall over, or have I done that?
puck: Twice. I bowed for you.`,
          7:`jack: In the song, the goblins come up out of the ground.
brokk: What's the next verse?
jack: We win. It's not a very good song.`,
          8:`boss: Leave our beds alone!
(beds=a) jack: We did!
(beds=b) jack: Sorry! Sorry!` },
        fire:[Y('wood','night',[['hollows',0,1240,1],['trunks',0,0,1]],[['jack',360,1690,1.35,'l'],['brokk',740,1690,1.35]],`n: A tree had grown up / around one of the hollows. / Jack counted its rings.
jack: Four hundred. I stopped at four hundred.
brokk: Nobody sleeps for four hundred years.
gerda: Then who made the bed?`,{ tail:.6 }),
          Y('wood','night',[['hollows',0,1240,1],['trunks',0,0,1],['rune',540,1540,.85]],[['gerda',230,1700,1.3],['jack',860,1700,1.3]],`n: Beside every hollow / stood an old stone. / Gerda knelt down by one.`,{ tail:.6 }),
          Y('wood','night',[['hollows',0,1240,1],['trunks',0,0,1],['rune',540,1540,.85,'#8fe0ff']],[['gerda',230,1700,1.3],['jack',860,1700,1.3]],`n: It opened, / and light came out, / and it began to hum.
gerda: It knows my thrum.
jack: It's a night light. Somebody left them a night light.`,{ cut:1, tail:.5 }),
          Y('wood','dusk',[['trunks',0,0,2],['rune',540,1430,.85,'#8fe0ff']],[['brokk',200,1710,1.3],['gerda',540,1740,1.25],['puck',890,1700,1.3]],`n: Gerda, Brokk, Puck and Jack / took some of the stones along, / and left the others / where they stood.
gerda: We're borrowing them. I want that written down.`,{ tail:.8 }),
          Y('wood','dusk',[['trunks',0,0,2]],[['tam',540,1690,1.4,'f'],['puck',210,1700,1.3],['gerda',880,1700,1.3]],`tam: I followed you! It's twelve to nothing, by the way.
puck: Who is nothing?
tam: They're all going north, past the villages. And nobody up there knows.`,{ tail:.6 })] },
      { title:'The Footbridge', by:'Rimehold, three days later', boss:'Old Genta', turn:'Holding a bridge works, BUT only while you hold it. THEREFORE nobody forgets how that looked.',
        arrive:[Y('snow','grey',[['huts',0,1290,.9]],[['gerda',300,1700,1.4],['fimbul',760,1650,1.45,'f']],`n: Three days north of Dawnmere, / Rimehold was still taking down / the lanterns of the feast.
fimbul: The school is on the wrong side of the pass. Thirty children.
gerda: I know the road. I'll fetch them.`,{ tail:.5 },{ air:'snow' })],
        chat:{
          1:`gerda: I walked to school on this road. Mind the ice.
jack: I'm minding it. I'm sitting on it.`,
          2:`tam: Keep them busy! I've got the little ones behind the big rock!
brokk: How many?
tam: Thirty. One of them bit me.`,
          3:`gerda: In Rimehold we walk on the lake before we can swim.
puck: What if you do it the other way round?
gerda: Then you learn faster.`,
          4:`jack: Why's that wood fenced off?
gerda: It's bad ground. Everybody knows that.
jack: Has anybody looked?
gerda: No. It's fenced.`,
          5:`gerda: They saw the children, and they stopped. Did you see that?
@kids`,
          6:`puck: I was ill for a whole winter once. Nobody could mend it.
gerda: Nobody can mend anything. That light died out.
jack: What was it like?
gerda: Warm, they say. It's a nice story.`,
          7:`brokk: My hands are still warm from the ring. Is that normal?
jack: Nothing's been normal since the ring.`,
          8:`(kids=a) boss: You waited for the small ones. So did we. Now we fight!
(kids=b) boss: Let the small ones go by! Then we fight!
(kids=b) gerda: He's asking us. Brokk, he's asking.` },
        fire:[Y('snow','day',[['bridge',0,1330,1]],[['kidA',430,1300,.9],['kidB',560,1310,.9],['brokk',540,1740,1.4]],`n: The thirty children went home / over the footbridge. / When they were halfway across, / the bridge broke.
gerda: Brokk, the stones! Do what you did in the ring!`,{ tail:.4 },{ air:'snow' }),
          Y('snow','day',[['bridge',0,1330,1,1],['chord',540,1560,.7]],[['kidA',760,1310,.9],['kidB',880,1310,.9],['brokk',540,1740,1.4]],`n: Brokk put both hands down / and pushed, / and the bridge stood still.
brokk: It's only up because I'm holding it! So hurry!
puck: And what happens when you let go?`,{ cut:1, tail:.4 },{ air:'snow' }),
          Y('snow','dusk',camp(),four('brokk','jack','gerda','puck'),`n: When the last child was over, / Brokk ran for it. / He made it / in one jump.
jack: You screamed.
brokk: I shouted. It's different.`,{ tail:.5 },{ air:'snow' }),
          Y('hall','night',[['table',0,1560,1,0,1]],[['fimbul',540,1560,1.6,'f']],`fimbul: You have my thanks. Those woods? They're fenced because it's bad ground.
n: Then a rider came in / with his coat still smoking. / Goblins were attacking / the city of Cinderhall.`,{ tail:.8 })] },
      { title:'What Year Is It', by:'Cinderhall', boss:'Hoshi, who reads the stars', turn:'She is a thousand years late, THEREFORE somebody has to answer her, and nobody can.',
        arrive:[Y('city','red',[['huts',0,1280,1]],[['bryn',540,1660,1.5,'f']],`n: In Cinderhall / the kitchens never close. / The cooks worked on / through the siege.
bryn: They came up out of my cellars! Get them off my streets, and I'll feed you for a year.`,{ tail:.5 },{ air:'many' })],
        chat:{
          1:`jack: Welcome to Cinderhall! Don't touch anything, it's all hot.
tam: What's that smell?
jack: Dinner.`,
          2:`bryn: Those streets are three hundred years old! Do try to miss them!
brokk: Was that a queen?
jack: That was the queen.`,
          3:`jack: That's my aunt's bakery! Mind the bakery!`,
          4:`gerda: They came up out of the cellars. What's down there?
jack: Potatoes.
gerda: And under the potatoes?`,
          5:`puck: They went round the bakery.
jack: They did not.
puck: One of them wiped his feet.`,
          6:`brokk: There's one at the back who hasn't looked at us once.
puck: What is she looking at?
brokk: Up.`,
          7:`tam: Fifty to nothing!
gerda: Tam, has it ever been anything to anything?
tam: You weren't at the harvest games.`,
          8:`boss: Take the others and go. I will stay.
jack: Who's she talking to?
puck: Everybody. She is letting them leave.` },
        fire:[Y('black','night',[['bars',0,0,1,0,1]],[['hoshi',540,1640,1.6,'f']],`n: One goblin was taken alive. / Her name was Hoshi. / She didn't ask for mercy. / She asked for a window.
hoshi: That star used to stand over the gate. Now it's over the chimney.
hoshi: What year is it?`,{ d:.6, tail:.8 }),
          Y('hall','night',[['candle',540,1640,1.4]],[['hoshi',300,1620,1.4,'f'],['gerda',790,1650,1.4]],`n: Gerda told her. / Hoshi counted the years / on her fingers, / until she ran out of fingers.
@hoshi`,{ tail:.8 })] },
      { title:'The Ones Behind Him', by:'Galemoor, a week later', boss:'Kuma', turn:'They were guarding children, BUT the king would like everybody to stop asking.',
        arrive:[Y('coast','grey',[],[['puck',300,1700,1.4],['brokk',760,1700,1.4]],`n: They were taking Hoshi / to the council, by river. / A storm drove their boat ashore. / Goblins held the beach.
puck: They are not coming any closer.
brokk: Then why won't they move?`,{ tail:.5 })],
        chat:{
          1:`puck: Galemoor. I learned to walk on those bridges. Mostly I learned to fall off them.
jack: Is it always this wet?
puck: No. In winter it freezes.`,
          2:`hoshi: There was no city here. There was a lighthouse, and a woman in it who sold eels.
gerda: When was that?
hoshi: For me? Last week.`,
          3:`jack: They never hit first. Has anybody else noticed that?
brokk: A goblin's a goblin. There was a picture in my schoolbook.
hoshi: What was it doing, in the picture?
brokk: Eating a cow. Whole.
hoshi: What is a cow?`,
          4:`hoshi: The big one is Kuma. He has never fought a battle in his life.
gerda: Then what's he doing here?
hoshi: What he always does.
@room`,
          5:`(beds=a) hoshi: Tora's runners say you walked round our beds. All of you.
(beds=b) hoshi: Tora's runners say you stood in our beds.
tam: Ninety to one, by the way. The one was Brokk's hat.`,
          6:`gerda: They're standing in front of something.
jack: There's a boat behind them. Upside down.
jack: It just sneezed.`,
          7:`puck: My king is up on the wall. He is waving.
brokk: At us?
puck: At his ship. He would like it closer.`,
          8:`kuma: No further! Not one step further!
hoshi: Kuma! It's me!
kuma: Hoshi? I counted you with the dead.
(room=a) kuma: They stepped back, before. Was that you?
(room=b) kuma: Then tell them to stop!
hoshi: Let me talk to him. Please.` },
        fire:[Y('coast','grey',[],[['kuma',540,1520,1.5,'f'],['gkid',290,1600,1.2,'f'],['gkid',820,1610,1.1,'f']],`n: Behind Kuma, / under an upturned boat, / there were goblin children.
kuma: They haven't eaten since we woke. Whatever you do to me, do it where they can't see.
jack: Does anybody mind if I give them our lunch?`,{ d:.8, tail:.7 }),
          Y('hall','night',[['candle',240,1560,1.2]],[['auberon',540,1620,1.6,'f']],`auberon: Splendid work! But I shouldn't ask her any more questions. It only upsets people.
puck: It is midnight, my king. Why are you wearing your travelling boots?`,{ tail:.5 }),
          Y('river','night',[['moon',820,480,.9]],[['hoshi',330,1720,1.4],['brokk',760,1730,1.4]],`(hoshi=a) hoshi: You gave me your blanket, so I'll give you something. Read the graves on the moor.
(hoshi=b) hoshi: You don't trust me. Good. Then don't ask me. Read the graves on the moor.`,{ tail:.8 })] },
      { title:'Four Banners', by:'The moor', boss:'Kane the smith', turn:'The goblins were on their side, THEREFORE a king has to be asked why nobody knows it.',
        arrive:[Y('moor','dusk',[['banners',540,1290,.8,4],['graves',0,1340,1]],[['tam',540,1700,1.4]],`n: Every child learns / that humans, elves and dwarves / beat the goblins here.
tam: One, two, three.
tam: Four. Why are there four banners?`,{ tail:.6 })],
        chat:{
          1:`tam: This is where we beat the goblins. We did a play about it.
jack: Who were you?
tam: A tree.`,
          2:`brokk: Humans, elves and dwarves against the goblins. Dwarves held the middle.
puck: In our book, elves held the middle.
gerda: In ours it snowed.`,
          3:`gerda: They won't step on the graves. Any of the graves.
hoshi: Of course not. They know most of them.`,
          4:`puck: There is a fourth row. It has no names.
hoshi: It had names.
@stones`,
          5:`hoshi: At home the whole city stood on the roofs before breakfast. Forty thousand of us.
jack: What for?
hoshi: To say good morning.`,
          6:`jack: The green banner has the same date as ours.
brokk: Then it's a mistake.
jack: On both of them?`,
          7:`brokk: That smith's hammer is dwarf work. There's one like it in the museum.
hoshi: Is there? Whose name is on it?
brokk: "Unknown dwarf."
hoshi: Do not tell him that today.`,
          8:`(stones=a) kane: You minded the stones. Now mind yourselves!
(stones=b) kane: Fight me if you like! But get off my brother!
hoshi: He made that hammer, Brokk. The one in the museum, too.` },
        fire:[Y('moor','dusk',[['graves',0,1330,1]],[['kane',330,1640,1.45,'f'],['brokk',780,1700,1.4]],`kane: My brother's under this one. Your schoolbook says he was the enemy.
brokk: He was a goblin. We fought the goblins. Everybody knows that.
kane: We were standing next to you.
brokk: Then who were we all fighting?
kane: Ask your king.`,{ d:.8, tail:.7 }),
          Y('moor','night',camp(),four('jack','hoshi','brokk','gerda'),`hoshi: We used to say one sentence at sunrise, all of us, from the roofs. Your kings knew it.
hoshi: Everything is borrowed. Give it back.
brokk: I'll ask Regin. He brings us bread and he can't bluff at cards. He'll tell me the truth.`,{ tail:.8 })] },
      { title:'The Warm Door', by:'Under Ironmantle', boss:'Ibara, Shuten\'s second', turn:'Both sides are right, THEREFORE the player has to stand somewhere.',
        arrive:[Y('hall','night',[['fire',260,1560,.7]],[['regin',640,1610,1.6,'f'],['brokk',300,1750,1.4]],`brokk: Everything is borrowed. Give it back.
n: King Regin put down his hammer / as if it had grown / very heavy.
regin: Who taught you that? No. Not here. Get me one more hour, and I'll show you.`,{ d:.8, tail:.6 })],
        chat:{
          1:`brokk: My king knows my mother's name. He isn't hiding anything.
puck: Then why are they so sure of the door?`,
          2:`brokk: He brings us bread. He can't even bluff at cards.
regin: I let you win, lad.
brokk: See? That's him bluffing.`,
          3:`regin: One hour, lad. Then you can hate me.
jack: Why would he hate you?`,
          4:`jack: The hum's louder down here. I can feel it in my teeth.
gerda: It's slower, too. Like something asleep.
regin: Eyes on the road, please.`,
          5:`regin: I was twelve when my father brought me up here.
brokk: What for?
regin: To make me promise.`,
          6:`puck: She has one arm, and she is winning.
hoshi: She lost the other in the war. She was standing next to a dwarf at the time.`,
          7:`ibara: Is he still asleep, Regin?
brokk: Is WHO still asleep?`,
          8:`boss: Open the door, little king! We know what is behind it!
brokk: That's nearly an hour, my king.
regin: Nearly.` },
        fire:[Y('cave','night',[['door',540,1400,1.1,'steel']],[['regin',330,1660,1.4,'f'],['brokk',780,1690,1.4]],`n: King Regin had carried the key / since he was twelve. / Now he used it.`,{ d:1, tail:.8 }),
          Y('cave','night',[['sleeper',540,1432,1,'steel']],[['regin',330,1800,.86,'l'],['brokk',770,1805,.86]],`n: Behind the door / a dragon was asleep.
brokk: Dragons are a bedtime story.
regin: We made them one. His name's Fafnir. That hum in your chest is his heartbeat.
brokk: You told us it was in our blood.
regin: If people knew where the power slept, somebody would come and take it.`,{ d:1, tail:.6 }),
          Y('cave','night',[['sleeper',540,1432,1,'steel']],[['heard',540,1805,.86]],`heard: Then every time I listened, I was listening to him.`,{ d:.4, tail:1.2 }),
          K('table',`n: Humans, elves, dwarves / and goblins together / put the dragons to sleep. / That night they held a feast.
n: The human, elf and dwarf kings / wanted the dragons kept secret. / The goblins thanked the dragons / out loud, every sunrise.
n: So the kings did not drink. / The goblins drank, / and slept for a thousand years.
regin: Then we wrote the schoolbooks. We've celebrated that night ever since.`,{ d:.8, gap:.5, tail:1 }),
          Y('hall','night',[['table',0,1600,1,0,1]],[['nestor',300,1600,1.5,'f'],['ibara',790,1600,1.5,'f']],`nestor: I run the council, and nobody told me. There are nine thousand people in Dawnmere who never hurt anyone.
ibara: There are forty thousand outside it who never did either.
@side`,{ tail:.4 }),
          Y('camp','night',camp(),four('jack','ibara','gerda','puck'),`n: That night Ibara the goblin / sat down at their fire. / She ate what she was given, / and in the morning / she paid for it.
jack: The burn on my hand. It's gone.
ibara: That is the Light. Your kings wrote that it died out. I was only asleep.
ibara: I don't like owing people. You'll have the kings' soldiers after you now.`,{ if:'side=a', tail:.8 }),
          Y('hall','night',[['candle',240,1560,1.2]],[['una',540,1640,1.5,'f'],['nestor',900,1700,1.3]],`nestor: Then there's someone you should meet. They hid her from me, too.
una: I'm Una. I mend things. I was told never to let anybody see.
nestor: The rulers had a healer, and they kept quiet about it. She goes where she likes now.`,{ if:'side=b', tail:.8 })] },
      { title:'Flowerpots', by:'Below the cellars of Dawnmere', boss:{ a:'Captain Hale of the Wall', b:'Tora' }, turn:'The capital stands on a city that is breaking, THEREFORE the rulers go to the hill.',
        arrive:[Y('cave','night',[['roofs',0,1300,1]],[['jack',540,1720,1.3,'l']],`n: Under the lowest cellar / in Dawnmere, / Jack found a chimney.
jack: These aren't cellars. They're roofs. There's a whole city down here.
(side=a) ibara: That was my mother's flowerpot. Third from the left.
(side=b) una: There are still flowerpots. Somebody lived here.`,{ d:.6, tail:.7 })],
        chat:{
          1:`jack: There are washing lines down here.
(side=a) ibara: That is my street. Keep left at the baker's.
(side=b) una: It's very dark. Wait. There, is that better?`,
          2:`(side=a) boss: In the name of the four crowns, come out of there!
(side=a) ibara: Such a polite young man. Hit him anyway.
(side=b) boss: This is my street. Get off my street!
(side=b) gerda: She's right, you know. It is.`,
          3:`jack: I've been in that cellar. I stole a cheese from that cellar.
gerda: You were standing on somebody's roof.`,
          4:`gerda: The next lot are cutting through the old houses.
@pots`,
          5:`gerda: The water's rising. Is that us, or is it the roof?
puck: It is the river. It would like to come in.`,
          6:`brokk: I asked my king, and he told me. I keep wishing I hadn't asked.
puck: You still call him your king.
brokk: I know.`,
          7:`(side=a) ibara: We stood up here every morning. My mother never once let me sleep in.
(side=b) una: They found me asleep on a hill. Nobody would ever say which one.
jack: What happens up top, if this comes down?
gerda: Up top comes with it.`,
          8:`puck: Everything down here is cracking. Finish it!` },
        fire:[Y('cave','night',[['roof',540,1380,1.5],['chord',540,1600,.6]],[['puck',540,1740,1.4]],`n: A roof came down / on Brokk, Gerda and Jack. / Puck caught it.
puck: Go! Do not thank me! Go!`,{ d:.8, tail:.8 }),
          Y('cave','night',[['roofs',0,1300,1]],four('puck','gerda','brokk','jack',1640),`n: The roof fell / the moment Puck let go of it, / one step behind them.
jack: That's the second time. It holds while you hold it, and then it doesn't.
brokk: So let's not need a third.`,{ tail:.6 }),
          Y('plain','night',[['town',540,1130,1]],[['bodkin',300,1700,1.4],['tam',760,1710,1.4]],`bodkin: All of Dawnmere is sitting on that lot. If the hill moves, it goes.
tam: Then who's stopping the hill?
bodkin: The four rulers. They're climbing up there tonight, with their keys.`,{ tail:.6 })] },
      { title:'The Four Locks', by:'The hill beside Dawnmere', boss:{ a:'The Queen\'s champion', b:'Kane the smith' }, turn:'They get the light back, BUT the hill moves. THEREFORE everybody has to get out.',
        arrive:[Y('cave','night',[['door',540,1420,1.1,4]],[['fimbul',130,1700,1.2],['bryn',380,1720,1.2],['auberon',690,1720,1.2],['regin',940,1700,1.2]],`n: Four locks. / Four rulers with one key each, / because none of them / trusted the others.
bryn: When you've turned yours, Auberon, you can hand it to me.
auberon: My dear Brynhild. After you.`,{ tail:.6 })],
        chat:{
          1:`(pots=a) jack: I brought one of the flowerpots up. It had a root in it.
(pots=b) jack: I broke somebody's flowerpot. I can't stop thinking about it.
gerda: It waited a thousand years, Jack.`,
          2:`nestor: Four keys! And nobody ever told the council!
gerda: Have you eaten, Nestor?
nestor: That's my line.`,
          3:`regin: For once in our lives, can we do one thing together?
bryn: Certainly. After you, Regin.`,
          4:`jack: What's behind this one?
regin: The one thing we swore we'd never share.
jack: Is it gold?
regin: I wish it were.`,
          5:`(side=a) ibara: I know that hum. My mother said it was good for her knees.
(side=b) una: I know this hill. This is where I was asleep.`,
          6:`gerda: They're fighting each other on the stairs. The kings are!
puck: Mine has his travelling boots on.`,
          7:`tam: Nobody's winning. How do I score it when nobody's winning?
bodkin: You put your pencil down, lad.`,
          8:`bodkin: Hold the door! It's opening by itself!` },
        fire:[Y('cave','night',[['ray',540,1420,2.2],['glow',540,1200,1.6,'#ffe08a']],four('brokk','puck','gerda','jack',1700),`n: The door opened anyway. / Behind it was the Light, / the thrum that heals.
n: The rulers had told everybody / that it had died out.
@light`,{ d:.8, gap:.4, tail:.8 }),
          Y('cave','night',[['sleeper',540,1680,1.08,'light']],[],`n: Then Ladon, / the dragon behind the door, / turned over in his sleep.
bodkin: Everybody over the river! Everybody! Leave the pots!
n: And under Dawnmere, / the old goblin city / fell in.`,{ d:1, tail:1.2 })] },
      { title:'Whoever Holds It', by:'Dawnmere, before sunrise', boss:{ a:'Queen Brynhild\'s general', b:'Shuten' }, turn:'',
        arrive:[Y('plain','red',[['town',540,1130,1],['crowd',0,1290,1]],[['nestor',300,1720,1.4],['bodkin',760,1730,1.3]],`n: Nine thousand people / had to leave Dawnmere / over one bridge.
(side=a) n: The kings' soldiers / were on the road behind them, / and didn't know / that the city was sinking.
(side=b) n: The goblin army / was on the road behind them, / and didn't know / that the city was sinking.
nestor: How long do they need?
bodkin: Longer than we've got.`,{ tail:.6 },{ air:'many' })],
        chat:{
          1:`nestor: Walk, please! Has everybody got a coat?
tam: I'm counting them. Somebody should.`,
          2:`tam: A thousand across! I think. I counted hats.`,
          3:`(side=a) brokk: Those are our own soldiers.
(side=a) ibara: Somebody frightened told them we did this.
(side=b) gerda: They think we sank their city on purpose.
(side=b) una: I'd think so too.`,
          4:`gerda: The middle arch just moved.
brokk: It's holding.
gerda: It's holding for now.`,
          5:`jack: Remember the footbridge?
puck: He screamed.
brokk: I shouted. How long did I hold that one?
jack: Not this long.`,
          6:`bodkin: It's going! The bridge is going!` },
        mid:[Y('river','night',[['bridge',0,1330,1.2],['crowd',0,1250,.8]],[['x1',330,1740,1.4],['x2',750,1740,1.4]],`n: The bridge was breaking, / and it was / full of people.
n: The heroes tried to hold it / from the far bank, / but the stones on that side / were already gone.
x1: So it has to be this end. And whoever holds it can't cross it.
x2: One jump won't do it this time.`,{ d:.8, gap:.4, tail:.6 }),
          Y('river','night',[['bridge',0,1330,1.2],['crowd',0,1250,.8]],[['x1',330,1650,1.5,'f'],['x2',760,1650,1.5,'f']],`x1: [why1]
x2: [why2]
@fall`,{ cut:1, tail:.3 }),
          Y('river','night',[['bridge',0,1330,1.2,1],['chord',540,1580,.8]],[['fallen',540,1740,1.5]],`fallen: It'll stand for as long as I do. Go and catch them at the other end.
n: Nobody moved. / "Go," said [fallen] again. / So they went.`,{ tail:1.4 })],
        hold:[[.04,'fallen','Keep walking! Don\'t look at me, look at your feet!'],[.2,'tam','Sixteen hundred to go!'],[.36,'fallen','I\'m up. I\'m up. Who told you to stop walking?'],[.5,'tam','A thousand! That\'s half!'],
          [.66,'nestor','[fallen] got up again. How did [fallen] get up again?'],[.78,'fallen','Funny. My arms have stopped hurting.'],[.95,'fallen','Is that everyone? Tam! Is that everyone?']],
        fire:[K('bridge',`n: The last one over / was Tam. / He turned round / to give the score.
tam: Nine thousand! Nine thousand to nothing!
n: For the first time, / Tam had the score / exactly right.
@letgo`,{ d:1, tail:.4 },{ who:'fallen' }),
          Y('river','night',[['stones',540,1500,1],['moon',820,460,.8]],[],`n: Then [fallen] / let go.`,{ d:1.6, tail:3.4 }),
          Y('river','dawn',[['boat',540,1420,1,1]],[['old1',210,1730,1.3],['old2',540,1770,1.3],['old3',870,1730,1.3]],`n: The other three searched / until morning. / Then they sent an empty boat / down the river for [fallen], / with a candle in it.
nestor: Has anybody eaten?
nestor: No. Of course not.`,{ d:.8, tail:1.4 }),
          Y('plain','dawn',[['banners',540,1300,.8,4]],[['shuten',340,1650,1.5,'f'],['nestor',790,1660,1.4,'f']],`(side=a) shuten: We lay down for peace once before. I would like to try it awake.
(side=b) shuten: Your friend held that bridge for my people too. We saw. Put your spears down.
n: On the far bank / the goblins and the kings' soldiers / sat down in the grass / together.`,{ tail:1 }),
          Y('room','night',[['crate',540,1580,1.2,1]],[['sindri',200,1640,1.4],['sancho',410,1600,1.4],['lupa',850,1650,1.4]],`n: On the night of the feast, / far away in the south, / a guide, a well digger, / a debt collector and a thief / argued about a crate.
lupa: It's warm. Why is it warm?`,{ d:.8, title:['The Uninvited','End of Book One'] })] },
    ],
    picks:{
      path:{ path:true, ask:'[heard] hears the thrum more clearly. Where does it lead?', say:'heard: There. That is much better.\nbodkin: The others will hear theirs soon. Mind you listen.' },
      hoshi:{ ask:'She is shivering. What do you do?', o:{ a:{ label:'Give her your blanket', fx:{hp:.9,n:2}, say:'hoshi: Thank you. The last people who were this kind to us were kings.' }, b:{ label:'Keep the lantern on her', fx:{range:1.12,n:2}, say:'hoshi: You\'re right to be careful. We weren\'t.' } } },
      side:{ ask:'Where do you stand?', o:{ a:{ label:'With the goblins', note:'{sun}Ibara the healer joins you. The kings\' soldiers are next.', act:()=>addGuest('ibara') }, b:{ label:'With the city', note:'{sun}Una the healer joins you. The goblins are next.', act:()=>addGuest('una') } } },
      light:{ ask:'Who carries the light?', chord:'cleric', say:'n: The Light settled / in [lit]\'s hands / as if it had been waiting.' },
      fall:{ ask:'Who holds the bridge?', two:true },
      letgo:{ ask:'Everybody is across.', o:{ a:{ label:'Let go', note:'There is no other way off the bridge' } } },
      // asked in the middle of a battle: the answer counts at once, on this map (js/chat.js)
      beds:{ chat:1, ask:'What do we do about the beds?', o:{ a:{ label:'Walk round them', fx:{lives:3}, say:'jack: Round them. Right. I\'ll fight on one leg.' }, b:{ label:'Stand in them', fx:{range:1.1}, say:'puck: One sees a great deal from here. I feel terrible.' } } },
      kids:{ chat:1, ask:'Nobody is moving. What do we do?', o:{ a:{ label:'Let them cross', fx:{lives:3}, say:'gerda: Go on, little ones. Quickly, and don\'t run.' }, b:{ label:'Use the moment', fx:{hp:.9}, say:'brokk: I don\'t like it either. Swing.' } } },
      room:{ chat:1, ask:'What do you tell the others?', o:{ a:{ label:'Give them room', fx:{lives:4}, say:'gerda: Shorter swings, everyone. Let them step back.\nhoshi: Thank you. He\'ll have seen that.' }, b:{ label:'Keep pushing', fx:{hp:.9}, say:'brokk: We can be sorry about it afterwards.\nhoshi: That is what your kings said.' } } },
      stones:{ chat:1, ask:'Their line runs through the graves.', o:{ a:{ label:'Go round them', fx:{lives:3}, say:'hoshi: You walk like one of us.' }, b:{ label:'Hold the high row', fx:{range:1.1}, say:'gerda: Sorry. Sorry. Whoever you are.' } } },
      pots:{ chat:1, ask:'They are coming through the houses.', o:{ a:{ label:'Spare the houses', fx:{lives:3}, say:'gerda: Not one flowerpot. I mean it.' }, b:{ label:'Block the lane', fx:{forts:.5}, say:'jack: That was somebody\'s kitchen table. Sorry, somebody.' } } },
    } },

  river:{ year:2, foe:'undead', name:'The River Turns', title:'Book Two', icon:'moon', hook:'The boats that carry the dead away are coming back.', so:['',''],
    broke:['Lie down. It\'s easier.','I\'m sorry. I did ask them to be gentle.'],
    open:[Y('river','pale',[['moon',540,470,.9],['boat',540,1330,.9,1]],[],`n: The dead go down the river. / They always have. / One boat, one candle.
n: After the city sank / there were hundreds of boats.`,{ d:1, gap:.6, tail:1.2 }),
      K('siblings',`n: Where the river ends / lived Merlin and his sisters, / Morgana and Nimue. / They had grown up / on whatever washed ashore.
merlin: Perhaps they're in this boat.
nimue: You said that yesterday.
morgana: Wake them. All of them. And send them home.`,{ d:.8, title:['The River Turns','Book Two'] })],
    ch:[
      { title:'The Landing', by:'New Dawnmere, one winter later', boss:'The harbourmaster', turn:'The dead come back, BUT they are not attacking. They are going home.',
        arrive:[Y('river','pale',[['moon',820,430,.8],['boats',540,1180,1]],[['mother',320,1740,1.4],['old1',830,1760,1.4]],`n: The dead were coming back. / A mother ran into the water / to meet her son. / She was laughing.
mother: That's my boy's coat! That's my boy!
old1: Get her out of there. New ones, on me. That isn't him any more.`,{ d:.6, tail:.6 })],
        battle:[[1,'old1','We\'ve each got one good blow left. Tap us when you need it.',2],[4,'kay','That one used to sell fish. Are we allowed to hit him?',3],[8,'balin','That\'s the harbourmaster. He\'s still got his whistle!',4]],
        fire:[Y('river','pale',[['boat',620,1500,1,0]],[['mother',400,1700,1.35],['isolde',860,1740,1.35]],`n: When the dead fell, / they fell like people / who had been very tired.
mother: He knew the way home. Did you see? He knew the way.
@boats`,{ d:.6, tail:.6 }),
          Y('camp','pale',camp(),four('gareth','kay','isolde','balin'),`gareth: I counted sixty that got past us.
kay: Past us to where? They never even looked at the walls.`,{ tail:.6 })] },
      { title:'Knocking', by:'The mill road', boss:'A very old miller', turn:'They only want their own front doors, THEREFORE somebody else must be sending them.',
        arrive:[Y('wood','night',[['huts',0,1290,1]],[['kay',330,1700,1.4],['balin',760,1700,1.4]],`n: The dead had walked / to their own front doors.
kay: Right. I'm in charge.
balin: Who says?
kay: Nobody else was doing it.`,{ tail:.5 })],
        battle:[[3,'balin','He knocked. The dead one. He knocked first.',3],[6,'gareth','I cooked for some of these people.',3],[8,'isolde','That is somebody\'s grandfather. I am sorry, grandfather.',4]],
        fire:[Y('camp','night',camp(),four('kay','old1','old2','gareth'),`old1: You've each got one thrum, and every fight makes it clearer. Stand beside somebody for long enough, and you'll hear theirs.
kay: Is that how you learned it?
old2: There was one more of us then.`,{ tail:.5 }),
          Y('camp','night',[['fire',540,1690,.8],['helm',540,1500,.8]],[['balin',220,1560,1.2,'f'],['isolde',860,1560,1.2,'f']],`n: The three from the bridge / always kept a place empty / at their fire. / It was [fallen]'s.
isolde: The dead all walk the same way when they think that we are not looking. Down the river.`,{ tail:.8 })] },
      { title:'In Very Neat Writing', by:'The crossroads', boss:'The hanged judge', turn:'Somebody is apologizing to the dead, BUT the next boat is one they know.',
        arrive:[Y('moor','red',[['graves',0,1330,1],['moon',800,470,1]],[['isolde',320,1700,1.4],['gareth',760,1700,1.4]],`n: On the moor / there were four banners now. / Under them, / the graves were open.
gareth: Goblins and kings' men. They got up together.
isolde: They get along better than they used to.`,{ tail:.5 })],
        battle:[[3,'balin','Two swords, and they still won\'t stay down.',3],[6,'old2','Don\'t hate them. Just stop them.',3],[8,'kay','This one\'s wearing a judge\'s wig. I\'d like that noted.',4]],
        fire:[Y('moor','night',[['paper',540,1560,2]],[['gareth',220,1720,1.35],['kay',880,1720,1.35]],`n: Each of the dead / had a letter in a pocket, / in very neat writing.
merlin: "To whoever you were. I'm sorry. You weren't the one I was looking for."
gareth: Somebody's apologizing to them. To each of them.`,{ d:.5, tail:.7 }),
          Y('river','pale',[['boat',540,1420,1,1]],[['old1',300,1740,1.4],['old2',780,1740,1.4]],`old1: There's a boat in the canal at Cinderhall. No oars. The candle's still burning.
old2: Say it isn't ours.
old1: I pushed it out myself. I know the knot.`,{ tail:1 })] },
      { title:'The First Boat', by:'The slag canals', boss:'fallen', turn:'It is their friend, THEREFORE this can\'t be won by winning.',
        arrive:[Y('river','pale',[['boat',540,1440,1.2,1],['helm',540,1410,.9]],[['old1',210,1750,1.3],['old2',540,1790,1.3],['old3',870,1750,1.3]],`n: The three had sent this boat / down the river / for the friend they lost. / It had been empty.
old3: Somebody's sitting in it.
old1: Nobody say the name. Not until we know.`,{ d:1, tail:.8 })],
        battle:[[4,'old1','That\'s our drill. That\'s the left side of our drill!',3],[8,'boss','Front row. Step up. Tell them your names.',4]],
        fire:[K('fallen',`n: The helmet came off. / Nobody breathed.
fallen: There were two of us with a hand up. You picked mine.
fallen: I've had a long time on the water to think about that.
@answer`,{ d:1.2, gap:.5, tail:.7 },{ who:'fallen' }),
          Y('river','pale',[['boat',540,1300,.8,1]],[['old1',300,1740,1.4],['gareth',780,1740,1.4]],`n: Then, a long way off, / somebody pulled on a thread, / and [fallen]'s boat / slid away down the river.
gareth: There was a thread. On the wrists. Did you see it?
old1: I saw it. We're going to cut it.`,{ tail:.8 })] },
      { title:'The Fever', by:'Rimehold', boss:'The old king\'s guard', turn:'The rulers made the three what they are, THEREFORE the road goes down the river, to the end.',
        arrive:[Y('hall','night',[['fire',240,1560,.6]],[['fimbul',560,1620,1.6,'f']],`fimbul: I was twelve, and I had a fever, and I talked. About the warm room.
fimbul: The couple who nursed me asked questions. My father put them away. The children went into a boat.
n: There were three children: / Merlin, Morgana and Nimue.`,{ d:.6, tail:.7 })],
        battle:[[3,'isolde','They want the king. They walk straight past us.',3],[6,'kay','Then we stand in front of the king. I don\'t like it either.',3],[8,'balin','That guard\'s been dead forty years, and he\'s still on duty.',4]],
        fire:[Y('snow','night',[['huts',0,1290,.9]],[['mother',360,1690,1.4,'f'],['kay',800,1730,1.4]],`(boats=a) mother: You let me sit with him. So I'll tell you what he said, just before it was light.
(boats=b) mother: You took him away from me. He said something first, and you ought to hear it.
mother: He said there's a house where the river ends. He said they're lonely there.`,{ tail:.6 },{ air:'snow' }),
          Y('river','grey',[['boat',560,1480,1.2,0]],[['kay',260,1740,1.4],['balin',840,1740,1.4]],`kay: Then we go down the river. All the way.
balin: In what?
kay: In a boat, Balin.`,{ tail:.8 })] },
      { title:'Somebody Warm', by:'The singing caves', boss:'The choirmaster', turn:'One of the three is only lonely, BUT their friend is still on the thread.',
        arrive:[Y('cave','pale',[['glow',540,1200,1.6,'#4ad8d0']],[['isolde',320,1700,1.4,'l'],['gareth',760,1700,1.4]],`n: The river went under the hills, / and in the caves / the water hummed.
isolde: All five thrums. Whatever the realm lets go of ends up down here.
gareth: And they grew up drinking it.`,{ tail:.6 })],
        battle:[[3,'kay','Is somebody singing?',3],[6,'nimue','Oh, you\'re good at this. Can you do it again?',3],[8,'balin','There\'s a choir. Of course there\'s a choir.',4]],
        fire:[Y('cave','pale',[['glow',540,1250,1.5,'#4ad8d0'],['stones',540,1660,1]],[['nimue',540,1620,1.45,'f'],['gareth',220,1760,1.35]],`nimue: You're warm! I've never met anybody warm.
gareth: Who are you?
nimue: I'm Nimue. My sister says you'll be living with us soon. I hope you like singing.
n: Then the dead / picked Nimue up / and carried her off, / like somebody's favourite child.`,{ d:.5, tail:.7 }),
          Y('river','pale',[['boat',540,1330,.8,1]],[['old1',320,1740,1.4],['old2',760,1740,1.4]],`old1: The boat's tied up at the temple. This time we get [fallen] out of it.
old2: And then?
old1: Then we say goodbye. We never did.`,{ tail:.8 })] },
      { title:'The Right Way', by:'The river temple', boss:'fallen', turn:'The friend is free, BUT the three who held the thread step out of the last boat.',
        arrive:[Y('hall','pale',[['candle',220,1560,1.4],['candle',860,1560,1.4]],[['fallen',540,1590,1.6,'f'],['old1',240,1760,1.3],['old2',850,1760,1.3]],`fallen: I can't stop my hands. So don't go easy on me. I'd know.
old1: Everyone together, when I say. Not to win. To cut the thread.`,{ d:.8, tail:.7 })],
        battle:[[4,'fallen','Better! Who taught you that? Oh. I did.',3],[8,'boss','Front row. Come on, then. Finish it.',4]],
        fire:[Y('river','dawn',[['boat',540,1500,1.3,1]],[['fallen',540,1480,1.1,'f'],['old1',210,1760,1.3],['tam',870,1760,1.3]],`n: The thread broke. / [fallen] was free.
(answer=a) fallen: You were right, you know. I could do it.
(answer=b) fallen: You said you were sorry. I'd do it again. I wanted you to know that.
tam: Nine thousand to nothing. I never changed it.`,{ d:1, gap:.4, tail:.7 }),
          Y('river','dawn',[['chord',540,1600,.8],['boat',540,1380,.8,1]],four('balin','isolde','gareth','kay',1740).map(w=>[...w.slice(0,4)]),`fallen: I can't take this with me. Somebody should have it.
@gift
n: They pushed [fallen]'s boat / out again, / and this time / it went the right way.`,{ tail:1.4 }),
          K('siblings',`n: Merlin, Morgana and Nimue / stepped out / of the last boat.
morgana: That one was my favourite.`,{ d:.8, tail:.9 })] },
      { title:'The Faces', by:'The broken stair', boss:'Morgana\'s shield', turn:'He says it to her face, BUT it doesn\'t fix anything. THEREFORE they follow her home.',
        arrive:[Y('high','dusk',[['horde',0,1200,.9,'undead']],[['morgana',380,1620,1.6,'f'],['merlin',780,1660,1.45,'f']],`morgana: I was nine. I remember the faces of the men who came to the door.
morgana: I'd like to see each of them once more. That's all.
merlin: I'm so sorry about this, everybody.`,{ d:.5, tail:.5 })],
        battle:[[3,'merlin','Sorry! That one wasn\'t aimed at you!',3],[6,'gareth','He keeps apologizing. It\'s putting me off.',3],[8,'morgana','Bring me the kings, and the rest of you can go home.',4]],
        fire:[Y('high','night',[['moon',820,440,.8]],[['regin',330,1690,1.45],['morgana',760,1620,1.6,'f']],`n: King Regin walked out / to Morgana / without a guard.
regin: I was a prince. I held the lantern. It was my face.
morgana: I had practised what I'd say to you. For years.
n: Now Morgana couldn't / remember any of it.`,{ d:.8, gap:.4, tail:1 }),
          Y('high','night',camp(),four('kay','isolde','balin','gareth'),`balin: She let him go. Why did she let him go?
isolde: I left home without saying goodbye. I had a speech, too.`,{ tail:.8 })] },
      { title:'Ten Thousand Strangers', by:'The river mouth', boss:'Morgana', turn:'Their parents were never in the river, BUT Merlin can\'t let go of the dead he woke.',
        arrive:[Y('coast','pale',[['boats',540,1200,1.1]],[['kay',320,1720,1.4],['gareth',760,1720,1.4]],`n: Where the river ended / stood a house / made of boats.
kay: Every boat we ever sent. They never threw one away.
gareth: Where else were they going to live?`,{ tail:.6 })],
        battle:[[3,'isolde','She stands alone at the front. Nobody told her not to.',3],[6,'kay','I\'m in charge, and I\'m frightened. Carry on!',3],[8,'boss','Nobody ever came to look for us!',5]],
        fire:[Y('coast','night',[['candle',540,1640,1.4]],[['morgana',330,1620,1.5,'f'],['gareth',800,1700,1.4]],`morgana: I only wanted one of them to say it.
gareth: He did say it.
morgana: Yes. I thought it would help more.`,{ d:.6, tail:.5 }),
          Y('room','pale',[['paper',540,1590,1.6]],[['merlin',330,1610,1.45,'f'],['old1',820,1700,1.4]],`merlin: I've woken ten thousand people, looking for two. I keep a list.
old1: There are two graves behind the kitchens in Dawnmere. No names. Somebody still brings flowers.
n: Merlin read his list again, / all of it, / and then he put it down.
merlin: I can't stop them now. They won't lie down for me.`,{ gap:.3, tail:.9 })] },
      { title:'Can I Come In', by:'The last house', boss:'Merlin', turn:'',
        arrive:[Y('moor','pale',[['horde',0,1200,1,'undead']],[['old1',540,1720,1.5],['kay',210,1760,1.3],['isolde',870,1760,1.3]],`old1: I've got one more evening in me. Move up, front row.
n: And [old1] / walked out onto the field again.`,{ d:.5, tail:.9 })],
        battle:[[3,'merlin','I can\'t let go of them! Please hurry!',3],[6,'nimue','Merlin? Do you want some help?',3],[8,'boss','They\'re all so tired. I\'m so tired.',5]],
        fire:[Y('river','pale',[['boats',540,1180,1]],[['nimue',400,1660,1.5,'f'],['merlin',740,1690,1.45]],`n: It was Nimue / who took the threads / out of Merlin's hands.
merlin: Are you cross with me?
nimue: No. Go and sit down.
n: And all along the river, / one by one, / the dead lay down.`,{ d:.6, gap:.4, tail:1.6 }),
          Y('plain','night',[['town',540,1130,1]],[['nimue',540,1680,1.45,'f'],['gareth',210,1760,1.35]],`nimue: Everybody I know has gone to sleep.
nimue: Can I come in?
@nimue`,{ tail:.6 }),
          Y('room','dawn',[['paper',540,1590,1.8]],[['tam',540,1780,1.4]],`n: That spring / a letter came to New Dawnmere / from a long way off. / It was very old, / and most of it was spelled wrong.
tam: "To whoever is in charge of dragons."`,{ d:.6, title:['The River Turns','End of Book Two'] })] },
    ],
    picks:{
      boats:{ ask:'What do you tell her?', o:{ a:{ label:'Sit with him until it\'s light', fx:{lives:6,n:2}, say:'n: The mother sang to her son / all night. / At dawn / he lay down by himself.' }, b:{ label:'He has to go back now', fx:{forts:.5,n:2}, say:'mother: You didn\'t even let me do up his collar.' } } },
      answer:{ ask:'What do you say?', o:{ a:{ label:'You were the one who could do it', fx:{range:1.12,n:2}, say:'fallen: That\'s what I told myself, too. Most nights.' }, b:{ label:'I\'m sorry', fx:{hp:.9,n:2}, say:'fallen: Don\'t be sorry. Be quick. She\'s pulling me back.' } } },
      gift:{ ask:'Who carries on what [fallen] knew?', chord:'fell', say:'fallen: It pulls to the left a bit. You\'ll get used to it.' },
      nimue:{ ask:'What do you tell her?', o:{ a:{ label:'Open the gate', fx:{next:1,lives:6,n:3}, say:`gareth: Are you hungry? There's soup.
nimue: What's soup?` }, b:{ label:'Not tonight', fx:{next:1,forts:.5,n:3}, say:'n: Nimue said thank you, / as if they had given her something, / and sat down outside to wait.' } } },
    } },

  nobodies:{ year:3, foe:'cult', name:'Four Nobodies', title:'Book Three', icon:'egg', hook:'Four people nobody would send for anything, and one warm crate.', so:['',''],
    broke:['I did ask politely.','You could have been warm.'],
    open:[Y('coast','night',[['moon',800,450,.9]],[],`n: Go back / to the night of the feast. / Now go south, / past the last of the hills, / to a country / with no dragon in it.
n: The people there had no thrum. / They sold iron to the realm, / and were never invited / to its feasts.`,{ d:1, gap:.5, tail:.8 }),
      Y('room','night',[['crate',540,1580,1.2,1],['crate',250,1500,.8],['crate',830,1500,.8]],[['sancho',210,1740,1.35],['lupa',540,1790,1.35],['sindri',870,1740,1.35]],`sancho: Four crates. We were paid to fetch three.
lupa: This one's warm.
sindri: Put it down, then.
lupa: I don't want to.`,{ d:.6, title:['Four Nobodies','Book Three'] })],
    ch:[
      { title:'The Fourth Crate', by:'The night of the feast', boss:'Brother Nettle', turn:'They were only the delivery, BUT now the egg has made one of them somebody.',
        arrive:[Y('city','night',[['hoods',0,1330,1],['huts',0,1260,.8]],[['rip',330,1730,1.4],['sancho',760,1730,1.4]],`rip: It is a simple job. We find the owner, we hand it over, we are paid.
sancho: Is that the owner?
rip: That is a great many owners.`,{ tail:.6 })],
        battle:[[2,'sancho','Can I just pay somebody to make this stop?',3],[5,'sindri','I dig wells! I don\'t do this!',3],[8,'lupa','They want the crate. Give it to them! No. Don\'t.',4]],
        fire:[K('egg',`n: In the straw / there was an egg.
sindri: That's a big chicken.
n: Then the egg hummed, / and all four of them / thought they were ill.
@t0`,{ d:.8, tail:.7 }),
          Y('city','night',[['egg',540,1660,.5]],[['lupa',300,1730,1.35],['rip',780,1730,1.4]],`lupa: We're not giving it back, are we?
rip: I believe we have stopped being that sort of people.`,{ tail:.7 })] },
      { title:'The Guide', by:'Three months later', boss:'Sister Bramble', turn:'The hoods can hear it hum, THEREFORE they can never stay anywhere.',
        arrive:[Y('wood','day',[['trunks',0,0,2]],[['rip',330,1700,1.4],['sindri',760,1700,1.4]],`n: Three months after the feast.
rip: I think that we have been walking west. The sun has not been helpful.
sindri: You told us you were a guide.
rip: I guide. I never said where.`,{ tail:.5 })],
        battle:[[3,'lupa','How do they keep finding us?',3],[6,'sindri','It hums, and they come. Every time.',3],[8,'sancho','Then hum quieter! Can it hum quieter?',4]],
        fire:[Y('camp','night',[['fire',540,1720,.7],['egg',385,1760,.42]],four('sancho','lupa','rip','sindri',1540),`sancho: We ought to sell it.
lupa: I've tried to give it back twice. I keep getting the wrong house.
n: The egg had gone quiet. / It seemed to be / listening.
sindri: It's not quiet in here, though. After every fight I hear it clearer.
@talk
@t1`,{ tail:.7 })] },
      { title:'So Much Rather Ask', by:'One year later', boss:'Father Thorn', turn:'He is polite and he is patient, BUT he is getting older by the day.',
        arrive:[Y('dunes','day',[],[['koschei',560,1580,1.6,'f'],['lupa',230,1740,1.35]],`n: One year after the feast.
koschei: You have something of mine. I would so much rather ask.
lupa: Say please, then.
koschei: Please.
n: Koschei meant it. / That was / the frightening part.`,{ tail:.6 })],
        battle:[[3,'sancho','I\'ve got sand in things I didn\'t know I owned.',3],[6,'rip','He is only watching. He has not even drawn a sword.',3],[8,'sindri','Send the big one home, will you? I\'m boiling!',4]],
        fire:[Y('dunes','dusk',[],[['koschei',540,1470,1.2]],`n: Koschei had come down the dune / like a young man. / He went back up it / with a hand on his knee.`,{ d:.8, tail:1 }),
          Y('camp','night',[['fire',540,1720,.7],['egg',385,1760,.42]],four('rip','sindri','lupa','sancho',1540),`rip: A pedlar says that the realm has been at war with goblins.
sancho: How many?
rip: He said forty thousand. I expect it was ten.
@t2`,{ tail:.7 })] },
      { title:'Four Hundred Hoods', by:'Two winters later', boss:'Mother Yew', turn:'They win a fight they should have lost, THEREFORE he stops asking.',
        arrive:[Y('high','dusk',[['hoods',0,1290,.8,9]],[['sancho',210,1740,1.35],['lupa',430,1770,1.35],['rip',660,1770,1.35],['sindri',890,1740,1.35]],`n: Two winters after the feast. / Four hundred of Koschei's hoods / against Lupa, Rip, / Sancho and Sindri.
sancho: I owe every one of you money. I'd like to say I'm sorry about that.`,{ d:.5, tail:.7 })],
        battle:[[3,'rip','Do not look down. I looked down.',3],[6,'lupa','Are we winning? It feels wrong.',3],[8,'sindri','We\'re winning! Don\'t tell anybody!',4]],
        fire:[Y('high','night',camp(),four('sindri','sancho','lupa','rip'),`n: The four should have lost. / Instead they sat in the snow / and laughed until it hurt.
sindri: Four hundred! I once lost a fight to a bucket!`,{ d:.5, tail:.4 },{ air:'snow' }),
          Y('high','night',[['egg',760,1640,.45]],[['hoodB',400,1650,1.45,'f'],['lupa',830,1760,1.35]],`hoodB: He told us that there was nothing left in it. Nothing left to share.
lupa: It's never been empty. Feel.
@hood
@t3`,{ tail:.7 },{ air:'snow' })] },
      { title:'The Third Winter', by:'Three years later', boss:'Brother Rime', turn:'The egg goes quiet, BUT it was only listening. Now they know somebody is in there.',
        arrive:[Y('snow','grey',[['egg',540,1640,.5]],[['lupa',330,1730,1.35],['sindri',780,1730,1.4]],`n: The third winter. / The egg had stopped humming.
sindri: Lupa. I think it's gone.
lupa: It isn't gone. It's cold. Give me your coat.`,{ d:.5, tail:.7 },{ air:'snow' })],
        battle:[[3,'lupa','Keep them off me! I\'ve got it under three coats!',3],[6,'rip','My hair has frozen to my scarf.',3],[8,'sancho','I paid for that coat. Good. It\'s a good coat.',4]],
        fire:[Y('room','night',[['egg',540,1620,.6],['candle',240,1560,1]],[['sancho',300,1730,1.4],['lupa',790,1730,1.35]],`(talk=a) sancho: So the baker says, that isn't my loaf...
(talk=a) n: Something tapped twice, / inside the shell, / where the laugh should go.
(talk=b) lupa: Sleep, little one, the road is long...
(talk=b) n: Something tapped, / inside the shell, / in time with the song.
sancho: There's somebody in there.
@t4`,{ d:.6, gap:.3, tail:.8 }),
          Y('snow','night',[],[['rip',330,1720,1.4],['sindri',760,1720,1.4]],`rip: A sailor says that the dead got out of their boats and walked home.
sindri: Sailors.`,{ tail:.6 },{ air:'snow' })] },
      { title:'Born Here', by:'Five years later', boss:'Father Thorn again', turn:'The wall names the thief, THEREFORE they know what he will do to get it back.',
        arrive:[Y('dunes','dusk',[],[['rip',360,1700,1.45],['sancho',780,1720,1.4]],`n: Five years after the feast.
rip: I know where we are.
sancho: You what?
rip: I was born over there. I have been lost since the day I left.`,{ d:.4, tail:.6 })],
        battle:[[3,'sindri','He knows the way. I feel like I don\'t know him at all.',3],[6,'lupa','It kicked! Did anybody see that? It kicked!',3],[8,'sancho','Isn\'t that the one we beat in the dunes?',4]],
        fire:[Y('cave','dusk',[['mural',540,1400,1]],[['rip',330,1790,1.05,'l'],['lupa',770,1795,1.05]],`n: On the wall / of Rip's grandmother's house / somebody had painted / five dragons, asleep, / and beside them, an egg.
rip: It says that a scholar wrote the words that put the dragons to sleep. He left the feast early, with something under his coat.
lupa: Real dragons? But that was a thousand years ago.
rip: Yes. He has kept very well.`,{ d:.5, tail:.7 }),
          Y('camp','night',[['fire',540,1720,.7],['egg',385,1760,.42]],four('lupa','rip','sancho','sindri',1540),`sindri: And that bit at the edge of the painting?
rip: That is the Cradle. That is where it was taken from.
@t5`,{ tail:.7 })] },
      { title:'Anything You Like', by:'Six years later', boss:'The Hood of Hoods', turn:'One of them is tempted, BUT they walk out. THEREFORE his own people begin to leave him.',
        arrive:[Y('black','red',[['hoods',0,1300,1]],[['sindri',330,1740,1.4],['lupa',760,1740,1.35]],`n: Six years after the feast. / The road went through / Koschei's front garden.
lupa: Did he plant roses?
sindri: He's had the time.`,{ tail:.6 })],
        battle:[[3,'koschei','Do mind the roses.',3],[6,'sancho','They\'re tired. Look at them. He\'s been wearing them out.',3],[8,'koschei','Let them in. I am too old for stairs.',4]],
        fire:[Y('hall','night',[['candle',240,1560,1.2],['candle',850,1560,1.2]],[['koschei',540,1600,1.6,'f']],`koschei: Sit, please. I can give your town clean water, Sindri. I can give Lupa back a good name.
koschei: I only need an hour with it. I'm so very cold.
@tempt`,{ d:.6, tail:.6 }),
          Y('hall','night',[['hoods',0,1330,.9]],[['hoodB',540,1660,1.45,'f'],['sancho',220,1760,1.35]],`(hood=a) hoodB: I walked with them for four years. It gave them everything it had, and it never ran out. He lied to us.
(hood=b) hoodB: They sent me home with bread. In all his years he never gave me bread.
n: Forty of Koschei's people / took off their hoods / and went home.
@t6`,{ tail:.8 })] },
      { title:'Water', by:'Seven years later', boss:'The last of the faithful', turn:'What he offered they find for themselves, BUT he is still behind them, on foot.',
        arrive:[Y('deep','day',[['huts',0,1290,.8]],[['sindri',330,1720,1.4],['sancho',760,1720,1.4]],`n: Seven years after the feast. / A town with nine wells, / all of them dry.
sindri: I dug two of these.
sancho: Only two?
sindri: I was asked to stop.`,{ tail:.5 })],
        battle:[[3,'rip','I am greying. An elf should not be greying at my age.',3],[6,'lupa','There aren\'t many of them left. Hoods, I mean.',3],[8,'koschei','I only want to be warm!',5]],
        fire:[Y('deep','dusk',[['stones',540,1640,1]],[['sindri',540,1750,1.45]],`(tempt=a) n: Sindri kicked the last well / in a temper. / And water came out.
(tempt=a) sindri: I didn't need him. I didn't need him at all!
(tempt=b) sindri: Wait. Listen. That's water. That's water!
(tempt=b) n: In forty years of digging / it was the first water / Sindri had found.`,{ d:.5, tail:.7 }),
          Y('camp','night',[['fire',540,1720,.7],['egg',385,1760,.42]],four('sancho','lupa','sindri','rip',1540),`(tempt=b) lupa: I found the house. The right one. I put back the spoons.
(tempt=a) lupa: I put some spoons back today. Right house, first try.
sancho: Did they say anything?
lupa: They said, thank you, young lady. Nobody chased me.
@t7`,{ tail:.7 })] },
      { title:'The Last Night on the Road', by:'Eight years later', boss:'Koschei\'s shadow', turn:'It has hatched, THEREFORE it is no longer a thing to be carried or given back.',
        arrive:[Y('high','night',[['egg',540,1650,.6]],[['sancho',210,1740,1.35],['rip',400,1780,1.35],['lupa',700,1780,1.35],['sindri',890,1740,1.35]],`n: Eight years. / One more hill.
rip: Tomorrow we give it back.
n: Nobody said anything / for quite a long time.`,{ tail:.8 })],
        battle:[[3,'lupa','It\'s cracking! Not now! Not now, little one!',3],[6,'sancho','Somebody hold my sword, I\'m going to be sick.',3],[8,'sindri','Make a ring round it! Nobody gets past!',4]],
        fire:[K('hatch',`n: In the middle of the night / the egg hatched.
(talk=a) n: The little dragon laughed / at Sancho's joke / before he'd finished it.
(talk=b) n: The little dragon sang / the song from the third winter, / in four voices.
lupa: Hello, you.
@t8`,{ d:1, gap:.4, tail:1 }),
          Y('high','dawn',[],[['koschei',620,1650,1.4],['hatchS',300,1720,1.2]],`n: In the morning / Koschei stood on the path / above them. / He was an old man now, / and couldn't catch his breath.`,{ tail:1.2 })] },
      { title:'The Cradle', by:'The end of the road', boss:'Koschei', turn:'',
        arrive:[Y('high','dawn',[['hills',0,1240,1]],[['sancho',190,1740,1.3],['rip',400,1770,1.3],['sindri',640,1770,1.3],['lupa',870,1740,1.3]],`n: They came over the last hill, / and there was the Cradle, / where the egg had come from.
koschei: Please. I'll be good to it. I don't know how to be old.`,{ d:1, tail:.8 })],
        battle:[[3,'sindri','One old man. Why are there so many of him?',3],[6,'rip','He wrote the words. Every shadow here is a word.',3],[8,'boss','You don\'t know what you\'re giving up! None of you will ever be this old!',5]],
        fire:[Y('high','dusk',[],[['koschei',400,1690,1.4,'c'],['lupa',700,1720,1.3]],`n: Koschei sat down. / There was nothing left in him / but fright.
koschei: What do I do now?
lupa: You hold somebody's hand. Here.`,{ d:.6, gap:.3, tail:1.4 }),
          Y('high','red',[['hills',0,1220,1,1]],[],`n: Behind them, / a long way off, / five hills opened, / and the dragons woke.`,{ d:.8, tail:1.8 },{ air:'many' }),
          Y('high','red',[['dragon',540,900,1.5]],[['hatchS',540,1740,1.2],['sancho',130,1800,1.1],['lupa',950,1800,1.1]],`n: The dragons had been gods. / They had lost / a thousand years.
n: The little dragon / walked out in front of everybody, / and stood there.`,{ d:.8, gap:.5, tail:1.4 },{ air:'many' }),
          Y('high','dusk',[['banners',540,1290,.7,4]],[['old1',150,1730,1.25],['shuten',400,1650,1.4,'f'],['nestor',690,1660,1.3,'f'],['nimue',930,1740,1.2]],`n: Humans, elves, dwarves / and goblins had been walking / for weeks to be there.
(side=a) shuten: Everything is borrowed. Well, my friends. It is time to give it back.
(side=b) nestor: The goblins taught me a sentence. Everything is borrowed. Give it back.
(nimue=a) nimue: I brought soup.
(nimue=b) nimue: I waited outside for a while. Then somebody opened the gate.
old1: We held it as long as we could. You say what happens now.
@end`,{ tail:.8 }),
          K('walk',`n: The dragons went. / The thrum went with them, / a little more every year.
n: The heroes' grandchildren / thought that dragons / were only a story.`,{ if:'end=a', d:1, gap:.8, tail:2, title:['The Thousandth Year','The End'] }),
          Y('cave','night',[['door',540,1420,1.2]],[['hatch',540,1690,1.4]],`n: This time / somebody asked the dragons / to sleep, / and they said yes.
n: The little dragon / stayed with them / and sang. / On a still night / you can hear it.`,{ if:'end=b', d:1, gap:.8, tail:2, title:['The Thousandth Year','The End'] }),
          Y('wood','dawn',[['huts',0,1290,1],['dragon',830,620,.7]],[['sancho',300,1720,1.35],['hatch',760,1720,1.3]],`n: There are dragons / over the hills now. / Last week / one of them burned down a barn.
n: The next morning it came back / and helped to build it.`,{ if:'end=c', d:1, gap:.8, tail:2, title:['The Thousandth Year','The End'] })] },
    ],
    picks:{
      ...Object.fromEntries(['wizard','fighter','druid','sorcerer','cleric','sorcerer','fighter','wizard','druid'].map((c,i)=>['t'+i,{ chord:c, ask:i?`The egg hums. Who learns ${THRUM[c]}?`:`It wants somebody to hold it. Who learns ${THRUM[c]}?`, say:i?'':'n: And [lit]\'s hands / lit up / like a lamp.' }])),
      talk:{ ask:'What do you do?', o:{ a:{ label:'Tell it a joke', fx:{hp:.9,n:2}, say:'sancho: It didn\'t laugh. Tough crowd.' }, b:{ label:'Sing to it', fx:{lives:6,n:2}, say:'lupa: I only know the one song. It\'ll have to do.' } } },
      hood:{ ask:'What do you say to her?', o:{ a:{ label:'Walk with us', fx:{range:1.12,n:2}, say:'hoodB: I\'ll carry the pans.' }, b:{ label:'Take some bread, and go home', fx:{hp:.9,n:2}, say:'hoodB: Is it really that simple?' } } },
      tempt:{ ask:'One of you looks at the door, and doesn\'t get up. Who?', o:{ a:{ label:'Sindri', note:()=>heroWho('sindri')?`+${talkPay(heroWho('sindri'),1)}{orb} Insight, enough for a step on a path`:'', act:()=>gainInsight(heroWho('sindri'),talkPay(heroWho('sindri'),1)), say:`sindri: My whole town drinks out of a ditch.
n: It was a while / before Sindri stood up. / But he did.` }, b:{ label:'Lupa', note:()=>heroWho('lupa')?`+${talkPay(heroWho('lupa'),1)}{orb} Insight, enough for a step on a path`:'', act:()=>gainInsight(heroWho('lupa'),talkPay(heroWho('lupa'),1)), say:`lupa: I'd like to go home and not be chased.
n: It was a while / before Lupa stood up. / But she did.` } } },
      end:{ ask:'What do you ask the dragons?', o:{ a:{ label:'Go free', note:'The magic goes with them, slowly.' }, b:{ label:'Sleep, if you are willing', note:'The little one stays with them.' }, c:{ label:'Stay, and live beside us', note:'Nobody will ever be quite safe again.' } } },
    } },
}; })();
