// Warden's Watch: the campaign stories, as data. Loaded after data.js; the engine that plays them is in story.js.
// ===================== STORIES =====================
// One story runs one phase. The foe picked at the start of the phase decides which: its next unfinished story, lightest first
// (the order of this table). `dark` 1..9 is the intended intensity: goblins light, undead darker, dragons darkest.
//   villain    who speaks as `v`; art = a boss portrait (faction id), a crest, or a hero spec {sp, cls, look} (see NPC_LOOK)
//   npcs       other speakers, by the letter or word used in the lines; fig = how they are painted when they sit in a scene (FIGS)
//   bosses     the boss of each region; the last one is the story's final boss, whatever army is on the road
//   join       said at regions 5 and 8 when the player picked another army: why it marches for this villain
//   so         the story so far, for the journal and for anyone who joins at region 5 or 8
//   road       ten { in, out }: `in` plays in the arrival scene, `out` around the campfire once the region is cleared
//   grim       on a region: nobody jokes there (PANEL_GRIM); 2 = after it nobody speaks on the road at all
//   picks      choices, each heard again in a later line (a test checks it, unless it is made at the end), placed in `out` with a line `@key`; o.a, o.b...: label, say (lines that follow), fx (see STORY_FX in story.js)
//   act        on an option: (g, captain's hero) => {} when it is taken
//   finish     (g, cast) => {} once, when the ending has been read; rumors = [condition, tavern line] from then on
// A line is `who: text`. who: n narrator, v villain, b this region's boss (dropped if another army marches), c the main character, s Shield, r Recruit,
// odo the camp cook, who is there whoever joins, w Sworn (companions; until one joins, the camp crew in CREW speaks the part), g guardian, or an npc. Extra conditions: multi, downs, sp, inS inR inW inG (y when that companion is carried by another hero, see together.js), open (y once the Watch leaves its own gate open at night, see GATE). `(key=a) who: text` shows only after that pick; & joins two, a leading ! negates the lot.
// LENGTH (Ravi's rule: the least that still tells the plot): one or two lines on arrival, two to five at a campfire, at most nine in an ending, up to 18 words a line.
// Each line must carry the plot, a choice or a character; tests/story.test.js checks the limits.
// `*deeds` and `*hall` are filled in from the player's own heroes. Text may use [captain] [shield] [recruit] [sworn] [second] [guard], [shieldAt] [guardAt]... (whose body it is, if they were merged)
// [villain] [region] [foe] [pet] [lost]. Heroes can be anyone: never give them a gender, a species or a class here.
const NPC_LOOK = (skin,hair,style,cloak,eyes) => ({ skin, hair, style, cloak, eyes });
const STORIES = {
// ---------------------------------------------------------------- goblins: adventure
nib: { foe:'goblins', dark:1, name:'King Nib the First', icon:'castle', hook:'A goblin stole the crown. By law, he is now king.',
  villain:{ name:'Marshal Vosk', art:'goblins', fig:'vosk' },
  npcs:{ nib:{ name:'King Nib', art:'crest:goblins', fig:'nib' }, tam:{ name:'Old Tamsel, chamberlain', art:{ sp:'human', cls:[], look:NPC_LOOK('#e8c39e','#d8d4cc','short','#5a3a6a','#5a6a7a') } } },
  bosses:['The Baroness of the Grove','The Duke of Ice','The Earl of Fog','The Count of Cinders','The Admiral of the Coast','The Viscount of Sand','The Marquess of the Deep','The Lord of Crystal','The Baron of the Heights','Marshal Vosk'],
  join:'n: The royal treasury has hired new soldiers. The [foe] march under a very small crown.',
  so:['A goblin called Nib stole the crown, so by law he is king. Marshal Vosk rules through him and hands the forts to his own captains.',
      'Nib is a prisoner in his own palace. The old chamberlain Tamsel smuggles his letters out to you.'],
  road:[
    { in:`nib: You are very arrested. Is that right, Vosk?
v: Perfectly put, Majesty.`,
      out:`r: "By order of King Nib, hats are taxed." And then he's drawn a hat.
s: He's drawn it rather well.
c: Too well. A goblin drew that hat, but somebody cleverer wrote the order.` },
    { in:`b: I am the Duke of all this! What is it? It's cold!`,
      out:`r: The old duke packed up and left. He'd had a letter, with the king's own seal.
s: So nobody took this fort. It was given away?
c: By a king who can't read what he's sealing. Clever Vosk.` },
    { in:`v: You are fighting the law, you know. I find that very funny.`,
      out:`s: Listen to this. Vosk gets every fort from here to the sea.
r: Never mind the words. Look at what's drawn in the corner.
s: That's a goblin. In a cage. ...Oh, the poor little beast.` },
    { in:`v: The forge is mine, the forts are mine, and everyone is still laughing.`,
      out:`n: Behind the forge stands the royal tax wagon, full of coins and hats.
r: We could just... borrow it.
s: That's bread money, and you know it.
@wagon` },
    { in:`n: A gull drops a letter that smells of jam. HELP, it says. YOURS, THE KING.`,
      out:`r: "Dear outlaws. I am not let out. A man watches me eat."
s: It could be a trap.
w: With that spelling? Nobody's that good a liar.` },
    { in:`tam: Eleven years I have poured the Marshal's wine. He has never once looked at me.`,
      out:`n: There is a masked ball at the palace. [captain] goes as a wine merchant.
v: You dance well for a merchant.
n: Behind him, old Tamsel holds up two fingers, then three. Second stair. Third door.` },
    { in:`v: The king is very happy. He is too busy being happy to tell you himself.`,
      out:`tam: There is a way under the palace. The king drew you a map.
s: With respect, sir, it's mostly ducks.
tam: You go left at the fat one.
@letters` },
    { in:`v: The jokes are over. In three days we crown a proper king. Me.`,
      out:`n: Something small falls out of a tree and into the stew.
(letters=a) nib: Hello. I am the King. You used my map! Also I bit a man.
(!letters=a) nib: Hello. I am the King. I waited at the fat duck. You never came. I bit a man.
s: Did you, now? Then you'll want something to take the taste away.
nib: ...Is anybody going to watch me eat?
s: Not a soul. Budge up, you lot.` },
    { in:`v: There you are, little majesty. You have something of mine on your head.`,
      out:`c: You could run, you know. Nobody here would blame you.
(wagon=a) nib: I'm good at running. But my name's on that wagon, and the bread money's gone.
(!wagon=a) nib: I'm good at running. But you gave the wagon back. In MY name. People waved at me.
nib: ...Can I have a sword? A small one?
s: You can have my bread knife.` },
    { in:`v: Kneel, all of you. This is a coronation.
nib: No! I'm the king, and I say NO!`,
      out:`(wagon=a) n: No one comes to help you. They think the outlaws are worse. Vosk falls, but he has Nib.
(!wagon=a) n: The villages come up the road with pitchforks. Vosk falls, but he has Nib by the collar.
v: The crown, or the goblin.
nib: You want it? Go and GET it!
n: The crown flies up, and [captain] catches it. By law, whoever holds it rules.
tam: One decree, if it please you. Then we can all go home.
@decree
n: Nib gives the crown to a committee. Hats are free again.
nib: Can I still come to the tavern?` } ],
  picks:{
    wagon:{ ask:'What happens to the tax wagon?', o:{
      a:{ label:'Rob it properly', fx:{ gold:50, hp:1.06 }, say:`r: We're rich! And Vosk has just doubled the guard.` },
      b:{ label:'Give it back to the villages', fx:{ forts:0.6 }, say:`n: By morning, villagers are building you barricades and refusing to say why.` } } },
    letters:{ ask:'Do you trust the king?', o:{
      a:{ label:'Take the secret road', fx:{ hp:0.94 }, say:`n: The tunnel comes out behind Vosk's lines, exactly where the duck said.` },
      b:{ label:'Take the long way round', fx:{ gold:40 }, say:`n: The long road is dull, safe, and full of dropped royal silver.` } } },
    decree:{ ask:'What is your one decree?', text:['Tuesday counts double.','Nobody guards a door alone.','Goblins may also be bakers.'], o:{} } },
  finish:g=>{ g.keep=g.decree; },
  rumors:[['','"The King was in last night. Bit the barman, said sorry, tipped well."']] },

treaty: { foe:'goblins', dark:2, name:'The Wildwood Treaty', icon:'scroll', hook:'The horde has a legal claim to the land. The Watch signed it.',
  villain:{ name:'Oska Tallow', art:'goblins', fig:'oska' },
  npcs:{ d:{ name:'Oska\'s daughter', art:'crest:goblins', fig:'osd' }, off:{ name:'Crown officer', art:{ sp:'human', cls:['fighter'], look:NPC_LOOK('#e8b88a','#3a2a1c','short','#1f4f8a','#4a6a8a') } } },
  bosses:['Chief Hobb Quickthumb','Chief Marrow of the Snows','Chief Lantern-Eye','Chief Coalbiter','Chief Salt Nan','Chief Dry Tom','Chief Eel','Chief Glass Annie','Chief High Wen','Oska Tallow'],
  join:'n: Oska has found others the crown cheated. The [foe] have brought papers of their own.',
  so:['The goblin clans fought for the realm and were promised the Wildwood. They never got it. Oska Tallow has the treaty, and the Watch signed it.',
      'The realm\'s copy has the promise scratched out. Oska means to sit in the capital until somebody signs again.'],
  road:[
    { in:`v: I fought for this road before you could lift a sword. Ask your Watch what they paid me.`,
      out:`r: One of their riders dropped this. "For blood given, the Wildwood, to the clans, for ever."
s: Pretty words. Anybody can write pretty words. Whose seal is it?
r: Well, that's the thing. It's ours.` },
    { in:`b: I signed third! Third from the top! Look for a big thumb!`,
      out:`c: It's one page. One page doesn't make it true.
s: No, I don't suppose it does.
s: You've folded it very carefully, though.` },
    { in:`v: Twenty winters I sent letters. Polite ones.`,
      out:`r: She wasn't lying. Twenty letters, all in the post house. Nobody even opened them.
s: Well, open one.
r: "I am getting old. I would like to see the trees again. Please advise."
s: ...Put it back the way it was.` },
    { in:`v: That forge armed the men who drove us out. Go in. Read the order book.`,
      out:`r: Here it is. "Four hundred spears, to clear the Wildwood." Signed for the crown, and...
s: And who?
r: And the Watch. It was us, [captain]. We held the pen.
@order` },
    { in:`off: The crown sends its compliments, and two hundred men. Do try to keep up.`,
      out:`c: An old soldier once told me a goblin carried him two miles, with an arrow in her leg.
s: He'd had a few, I expect.
c: Then read this. "Oska Tallow, who walks with a limp."
s: Oh, hells.` },
    { grim:1, in:`n: Smoke rises behind the goblin lines. The crown's men are burning the clans' winter grain.`,
      out:`(inS=b) n: [shield] picks up a bucket and walks across the road.
(inS=y) n: [shieldAt] picks up a bucket. It is [shield] who walks it across the road.
r: Where are you off to? That's the enemy over there!
s: That's a fire over there. Bring the other bucket.` },
    { grim:1, in:`v: The realm keeps its copy down there, in the wet. I would like someone to see it.`,
      out:`r: Same treaty, same seal. But look, somebody's scratched the promise out.
c: And we've just let their grain burn.
s: So what do we do about it?
@grain` },
    { in:`(grain=a) v: You fed my people. Do you know how much harder that makes this?
(!grain=a) v: My people are boiling bark. You saw them, and you sent them home.
v: I believed in that paper for twenty years. I am too old for another twenty.`,
      out:`c: If she'd only asked for what she's owed, I'd have stood right beside her.
r: She did ask, [captain]. Twenty times.
s: And very politely.` },
    { in:`(order=a) d: You read the order book out loud. My mother asked me to read it to her again. Twice.
(!order=a) d: We know about the order book. We know you hid it. Mother only said, "Well. There it is."`,
      out:`s: Did you see her fight? You'd think she couldn't go home without that paper.
w: She hasn't got a home, [shield]. That's what the paper's for.` },
    { in:`v: I will sit in that chair until somebody signs. You may try to move me.
c: I'm sorry it has to be this way round.`,
      out:`n: Oska sits down on the steps. Her bad leg has had enough. She holds out the treaty.
v: Well, Warden. You have the pen now.
@sign` } ],
  picks:{
    order:{ ask:'What do you do with the order book?', o:{
      a:{ label:'Publish it', fx:{ gold:-35, hp:0.93 }, say:`n: The crown stops your pay. Two clans go home, because somebody finally said it out loud.` },
      b:{ label:'Bury it for now', fx:{ gold:45, hp:1.06 }, say:`n: The crown is grateful, and sends gold. Oska hears about it anyway.` } } },
    grain:{ ask:'The clans are starving. Do you share?', o:{
      a:{ label:'Feed them', fx:{ gold:-40, lives:3 }, say:`n: In the morning there is a small carved thumb on your supply chest. A thank you.` },
      b:{ label:'Send them back to Oska', fx:{ gold:20, hp:1.06 }, say:`n: Hungry soldiers fight hard. You will meet them again.` } } },
    sign:{ ask:'Do you sign the treaty?', o:{
      a:{ label:'Sign it', say:`v: Twenty years. You people do take your time.
s: Let me help you up. I hear we owe you a carry.
n: That spring there are goblin banners in the Wildwood, and some very bad singing.` },
      b:{ label:'Refuse', say:`c: I can't. There are people living there now.
v: There were people living there then.
d: I'll see you in twenty years.` } } } },
  finish:()=>{}, rumors:[['sign=a','"Goblin banners in the Wildwood now. Best jam in the realm, too."'],['sign=b','"Oska\'s girl was in. Paid in full, drank nothing, and counted the years on her fingers."']] },

foundling: { foe:'goblins', dark:3, name:'The Foundling', icon:'fire', hook:'The warlord grew up in the Watch, one bunk from you.',
  villain:{ name:'Wick', art:'goblins', fig:'wick' }, npcs:{ pim:{ name:'Pim', art:'crest:goblins', fig:'pim' }, old:{ name:'The old commander', art:{ sp:'dwarf', cls:['fighter'], look:NPC_LOOK('#d9a066','#c8c8c8','braids','#4a4a5a','#5a5a5a') } } },
  bosses:['Harl the Unclaimed','Sister Knock','Bent Tobias','The Twins','Shoreless Jon','Mags No-Name','Deepwater Pell','Little Ox','Vane of the Ledge','Wick'],
  join:'n: Wick takes in anyone who was ever shut out. Tonight the [foe] sit at his fire.',
  so:['The Watch raised a hobgoblin foundling named Wick, one bunk from [captain]. He vanished the night Frostpeak burned. Now he leads the horde.',
      'On the night of the fire the gates were shut with Wick still outside. [captain] heard him knocking.'],
  road:[
    { in:`v: Still guarding the left side first? They never did teach you anything new.`,
      out:`s: They went for the weak side every time. You'd swear they'd read our manual.
r: Funny sort of orders, too. No name on them, just a drawing of a candle.
c: Give me that.
n: [captain] takes the page, and does not give it back.` },
    { in:`n: Frostpeak barracks is a burned shell. One bunk still stands, with two names cut in the post.`,
      out:`r: One of these is you! Who's Wick?
c: A hobgoblin. The Watch found him in the snow, no bigger than a loaf.
c: He had the next bunk to mine for ten years. He was afraid of the dark.
s: Ah. The candle.` },
    { in:`v: Third bell, change the watch. Fourth bell, check the ford. You see, I still do the rounds.`,
      out:`s: You knew it was him, didn't you? From the first day.
c: From the candle.
s: And you didn't think to mention it?
c: I was hoping to be wrong.` },
    { in:`v: You always did drop back to the bridge. Come out and meet me on it.`,
      out:`n: They fight on the bridge. Each knows the other's every move. They learned them together.
v: No blades, then. You and me, tomorrow night. Just to talk.
@meet` },
    { grim:1, in:`(meet=a) v: You came without a sword. You always were an idiot. I'll go easy on you.
(meet=b) v: I waited for you. I had them cook and everything.`,
      out:`w: I talked to one of the prisoners. They've all been turned away from somewhere, every one.
s: And who turned Wick away? [captain]?
n: [captain] gets up and checks a lock that is already locked.` },
    { grim:1, in:`v: Ask your Captain about the gate. Go on. I'll wait.`,
      out:`r: What did he mean, about a gate?
c: There was a fire at the barracks. They shut the gates.
r: With him inside?
n: [captain] has already gone to stand watch.` },
    { grim:1, in:`old: I would give the same order today. You do not open a gate for one of them.
v: Hello, sir. You taught me everything.`,
      out:`c: You asked me if Wick was inside. He wasn't. He was outside, knocking.
s: And where were you?
c: On the other side of the door. They told me to keep quiet, so I did.
@truth` },
    { in:`(truth=a) v: You told them. I didn't think you would. It doesn't change the plan.
(truth=b) v: They don't know? Listen, all of you! Ask who heard me knock!`,
      out:`(truth=b) r: A hundred miles we've called him a monster, and you let us.
(truth=a) r: I don't think he even wants to win. I think he wants somebody to answer him.
s: Then where will he knock next?
(open=b) w: The Watch's school. It's the last gate left.
(open=y) w: The Watch's school. There are children in there. It's the one gate we still shut at night.` },
    { grim:1, in:`n: A horn sounds, and the horde stops dead. There are children on the road.
v: Nobody moves until they're across. NOBODY MOVES.`,
      out:`r: He had us beaten. And he stood there in the road till the last child was over.
s: I'll tell you something, and you're not to repeat it.
s: If he'd come to my village first, I'd have followed him.` },
    { grim:1, in:`v: Last gate. Are you going to keep quiet for this one too?
c: No. This time I'm going to open it.`,
      out:`n: Wick kneels in the snow outside the closed gate. He does not knock.
n: [captain] lifts the bar. It is not even heavy. That is the worst part.
c: It's open, Wick. I'm sorry it took me so long.
(truth=a) v: ...Is it still the same bunk?
(truth=a) s: Same bunk. We'll need a longer blanket.
(truth=b) v: It's a good gate. You should leave it like that.
(truth=b) n: He goes back into the snow. That night there is a light on the pass.` } ],
  picks:{
    meet:{ ask:'Do you meet Wick, unarmed?', o:{
      a:{ label:'Go, and leave the sword', fx:{ lives:-2, hp:0.92 }, say:`n: They share a loaf on the bridge. Nobody mentions the gate.
v: I'm taking the coast next. I'm telling you because you brought bread.` },
      b:{ label:'Refuse', fx:{ gold:35, hp:1.06 }, say:`n: Across the river a fire burns until morning, with one person beside it.` } } },
    truth:{ ask:'Does [captain] tell the others?', o:{
      a:{ label:'Tell them everything', fx:{ gold:-25, lives:3 }, say:`r: You were a child.
c: So was he.` },
      b:{ label:'Keep it quiet', fx:{ gold:25 }, say:`c: They need to trust me. Just until it's over.
s: That's what the commander thought.` } } } },
  finish:()=>{}, rumors:[['truth=a','"Big hobgoblin on the Watch now. Checks the ford at fourth bell. Leaves a candle in the window."'],['!truth=a','"There\'s a light up on the pass at night. The Watch leaves the gate open for it."']] },

// ---------------------------------------------------------------- undead: grief and dread
rollcall: { foe:'undead', dark:4, name:'The Last Roll Call', icon:'book', hook:'The first Warden died at her post. She is still holding it.',
  villain:{ name:'Edda Marrok', art:'undead', fig:'edda' }, npcs:{ per:{ name:'Perrin, the drummer', art:'crest:undead', fig:'perrin' } },
  bosses:['Warden Ashby of the Grove','Warden Corr of the Pass','Warden Lisle of the Moor','Warden Brandt of the Forge','Warden Teague of the Coast','Warden Amari of the Dunes','Warden Sorrel of the Temple','Warden Quist of the Hollow','Warden Hale of the Spire','Edda Marrok, First Warden'],
  join:'n: Edda\'s oath calls up whoever once fought on this road. The [foe] have come to stand their turn.',
  so:['Edda Marrok, the first Warden, swore to hold the road until relieved. She died waiting. Each dusk she reads the roll, and the dead answer.',
      'Relief was sent three hundred years ago, and turned back. The Watch hid it. Now Edda reads out your heroes\' names.'],
  road:[
    { in:`v: Halt. This road is held. Tell whoever sent you that we are still here.`,
      out:`r: When the big one fell, the rest of them stopped and saluted. Did you see?
s: I saw. That's our salute. We only give it to our own.
c: He is our own. That's a Watch buckle, three hundred years old.` },
    { in:`b: By whose authority do you come?
c: By the Watch's.
b: Then you are a liar. We are the Watch.`,
      out:`s: Warden Corr. There's a statue of him at home. "Held the pass until relieved."
r: And who relieved him?
s: You know, I never thought to ask.` },
    { in:`n: Dusk on the Moor. Far away, a woman reads a list of names. After each, something answers.`,
      out:`r: Four hundred names. I couldn't stop counting.
w: I had my blanket over my ears. Did they all answer?
r: Every one.` },
    { in:`v: They have broken Lisle and Corr. Close up. We hold.
c: She thinks we're the invaders.`,
      out:`n: At dusk the roll begins again. It ends differently.
v: ...Brandt. Teague. [shield].
s: She said my name. Why has she got my name?
c: Don't answer her. Not until we've thought about it.
@answer` },
    { in:`(answer=a) v: There is a voice missing from the wall. I heard it. It is close.
(answer=b) v: Absent without leave. Mark it down.`,
      out:`r: She read you out last night, [sworn]. Did you hear?
(multi=y) w: Both of us did. [second] sat straight up, and I had to come along.
(multi=n) w: I heard. I put my head under the blanket, like a child.
s: Did it help?
w: Not even slightly.` },
    { grim:1, in:`v: [recruit]. That is a new hand. Somebody show them where the blankets are.`,
      out:`r: I've been through the old records. They did send somebody to relieve her.
s: Then what happened to them?
r: They got within a day of her, and they turned round.
s: And nobody told her. Three hundred years, and nobody told her.` },
    { grim:1, in:`v: The road is quiet, so they will make good time.`,
      out:`r: It's her watch-book. "Seven on the wall. Relief is promised by the new moon."
s: And at the new moon?
r: "Four on the wall."
s: Close it, would you? Gently.
@wall` },
    { grim:1, in:`v: Quist, take the left. Quist? ...Quist is dead. Take the left anyway.`,
      out:`c: Twice we've put her down, and twice she's got up again. What did she swear, exactly?
r: "To hold until relieved." That's all of it.
n: [captain] says it again, quietly, like someone trying a door.` },
    { grim:1, in:`(wall=a) v: There are names cut in my wall. All of us. Who would do that, so late?
(!wall=a) v: Four hundred on my list, and not one name on your wall. Why is that, Captain?`,
      out:`s: You've got a look on you. What are you going to do?
c: What somebody ought to have done three hundred years ago. Is my collar straight?
(inS=b) s: No. Come here.
(inS=y) s: No. Left a bit. There.` },
    { grim:1, in:`v: Last roll. Stand up straight, all of you. They may come tonight.
c: They're here, Warden. They came.`,
      out:`n: Edda reads the roll one last time. Her dead are all lying down. Nobody answers.
v: Is there no one on the wall?
*hall
c: Warden Marrok. I have the watch. I relieve you.
v: I stand relieved.
n: All down the long road, the dead lie down at their posts and sleep.` } ],
  picks:{
    answer:{ ask:'Edda is waiting. Does [shield] answer?', o:{
      a:{ label:'"Present."', fx:{ hp:0.93, lives:-1 }, say:`n: The dead stand easy. But she knows where you are now.` },
      b:{ label:'Stay silent', fx:{ gold:30 }, say:`v: Absent, then.
n: She sounds sorry.` } } },
    wall:{ ask:'What do you do with the truth?', o:{
      a:{ label:'Carve their names on the wall', fx:{ gold:-45, hp:0.92 }, say:`n: That night some of the dead come to look. They find their names, and they go home.` },
      b:{ label:'Keep the shame quiet', fx:{ gold:40, hp:1.05 }, say:`c: The Watch is all that holds this realm together. Not now.
r: That's what they said last time.` } } } },
  finish:()=>{ P.roster['tale:edda']={ name:'Edda Marrok', sp:'human', cls:['fighter'], look:NPC_LOOK('#e8c39e','#d8d4cc','long','#1f4f8a','#5a8aa8'), phase:G.phase, renown:1000 }; },
  rumors:[['','"They read the roll at dusk now, up at the Watch. Edda Marrok\'s name comes first. Everybody answers."']] },

nights: { foe:'undead', dark:5, name:'Ten Nights', icon:'hourglass', hook:'A dead king steals daylight. Your lantern burns memories.',
  villain:{ name:'King Aldous Vane', art:'undead', fig:'aldous' }, npcs:{ ada:{ name:'Ada, as he remembers her', art:'crest:undead', fig:'elin' } },
  bosses:['Sir Osric, Keeper of Six Bells','Dame Hollis, Keeper of Seven','Sir Penn, Keeper of Eight','Dame Ruth, Keeper of Nine','Sir Cole, Keeper of Ten','Dame Iris, Keeper of Eleven','Sir Wynn, Keeper of Noon','Dame Alder, Keeper of One','Sir Lorne, Keeper of Two','King Aldous Vane'],
  join:'n: Aldous pays his soldiers in stolen daylight. The [foe] have come to warm their hands.',
  so:['King Aldous died one hour before his rescuers came. He steals daylight to live that hour again. Your lantern holds the last true dawn, and it burns memories.',
      'A hero has given up a memory to keep the lantern lit. After the tenth night there will be no morning.'],
  road:[
    { in:`v: You have so many mornings. I am only asking for one hour.`,
      out:`r: Shouldn't it be light by now?
c: It should. That's why the shrine-keeper gave us this. It was lit from the last true dawn.
r: There's no oil in it. What does it burn?
c: I asked her that. She changed the subject.` },
    { in:`b: Seven bells, all mine. Do you want to hear them ring?`,
      out:`n: Nobody can bear the quiet, so somebody starts to sing.
w: Bank the fire and bar the door. There's one more mile, there's always more.
s: That's not bad. Whose is it?
r: Mine. I wrote it on a flour sack.` },
    { in:`v: I could see their banners from the tower. One hour. I could count the horses.`,
      out:`r: So help was coming, and he died an hour too soon?
c: One hour. And he's stealing daylight until he can live it over again.
s: I'd almost let him have it.
c: It'd cost every morning there is. For everybody.` },
    { grim:1, in:`v: Your lantern is going out, isn't it? They always do.`,
      out:`r: This reminds me of the harvest fair. You remember, the pig got loose, and...
n: The flame leaps up, bright as noon.
r: ...Sorry, what was I saying?
s: Oh, no. So that's what it burns.
@first` },
    { grim:1, in:`v: You gave it something. I felt it. They say it doesn't hurt.`,
      out:`n: [burnt] tells a joke about a day you all shared, as if it had happened to a stranger.
n: Later, [shield] borrows a pencil and starts writing things down.` },
    { in:`n: Eleven bells. This is the hour when the king's little girl used to wake.`,
      out:`r: His little girl was with the rescuers, you know. She was riding out to him.
c: Don't you go feeling sorry for him.
w: Why, don't you?
c: ...Pass the bread.` },
    { grim:1, in:`v: I have noon now. You cannot imagine how warm it is.`,
      out:`s: The lantern's going again. Somebody has to feed it.
r: I'll do it. I was a very memorable child.
s: You'll do no such thing until we've talked about it.
@second` },
    { in:`v: Three more bells. Then I will be out of your way for ever.`,
      out:`w: Bank the fire and bar the door. There's one more mile...
(second=a) r: That's a good one. Did you make it up?
(second=a) w: No. A friend of mine did. Budge over, and I'll teach you.
(second=b) s: Don't stop singing. While I can hear you, I know where you are.` },
    { grim:1, in:`v: I can hear the horses. Listen. Can you hear the horses?`,
      out:`n: They tell each other everything, so that somebody will have it.
*deeds
s: Slower, slower, I've only the one pencil. ...There. Got it. All of it.` },
    { grim:1, in:`v: The tenth night. All my hours in a row. Stand aside, and let me have it.
c: You'd burn every tomorrow for one yesterday.
v: Yes. Wouldn't you?`,
      out:`n: [captain] throws the lantern. It breaks, and every hour he stole comes loose at once.
v: Oh. Oh, look at it.
n: The sun comes up. Aldous watches it over the hill, and then there is only a crown.
b1: It's morning. ...I still can't remember.
n: So [shield] opens the book, and begins to read.` } ],
  picks:{
    first:{ ask:'Who gives a memory to the flame?', hero:true, memory:true, fx:{ lives:2 }, say:`b1: Is that it? I don't feel any different.
n: Nobody can quite look at [burnt].` , o:{} },
    second:{ ask:'The flame is dying again.', o:{
      a:{ label:'[recruit] gives a song', fx:{ lives:2, range:1.04 }, say:`n: The light comes back. [recruit] starts to hum something, and stops, and frowns.`, act:g=>burnMemory(castHero('recruit')) },
      b:{ label:'Nobody else pays. March in the dark', fx:{ range:0.93, n:3, gold:30 }, say:`n: The light shrinks until it only covers everyone if they walk close. They walk close.` } } } },
  finish:(g)=>{ const T=folk(); for(const t of T) for(const d of t.deeds||[]) if(d.burn) d.by=(T.find(o=>o.uid===g.c?.shield&&o!==t)||T.find(o=>o!==t))?.look.name||'a friend'; },
  rumors:[['','"Bank the fire and bar the door... Everyone sings it now. Nobody\'s sure who wrote it. Somebody\'s always sure."']] },

welcome: { foe:'undead', dark:6, name:'The Welcome Dead', icon:'mug', hook:'The dead come home politely. Their families open the door.',
  villain:{ name:'Ilsabet Corr', art:{ sp:'human', cls:['cleric'], look:NPC_LOOK('#d8d2cc','#e8e4dc','long','#3a4a4a','#9fd8e8') }, fig:'ilsa' },
  npcs:{ rob:{ name:'Robin, who had a kite', art:'crest:undead', fig:'robin' }, l:{ lost:true }, vil:{ name:'A villager', art:{ sp:'halfling', cls:[], look:NPC_LOOK('#e8b88a','#8a5a2c','short','#6a4a2a','#5a3a1e') } } },
  bosses:['The Miller\'s Husband','The Captain\'s Daughter','Old Doctor Finch','The Smith\'s Two Sons','The Lighthouse Keeper','Grandmother Sand','The Drowned Choir','The Boy with the Kite','The Bride of Stormspire','Ilsabet Corr'],
  join:'n: Ilsabet has brought back someone they loved, too. The [foe] march to keep them.',
  so:['Ilsabet Corr is bringing the dead home. They are kind, and nobody wants them gone. But each one lives on years taken from its family.',
      'Somebody [captain] lost has walked into camp. [captain]\'s hair is turning grey.'],
  road:[
    { in:`v: You have buried people too. Tell me honestly that you would not open the door.`,
      out:`vil: Oh, please don't. He only came home on Sunday.
s: Ma'am, I'm sorry, but he's dead.
vil: I know he's dead! I sat up with him!` },
    { in:`b: Father says I mustn't be late for supper.
s: I don't want to do this one.`,
      out:`r: They remember everything. One of them told his wife where he'd left the good scissors.
s: And you, [captain]? If it was one of yours at the door?
@who
c: It was a long time ago.` },
    { in:`v: I lost a whole village to the fever. I held every hand. And I thought: never again.`,
      out:`r: Is it me, or is everybody round here terribly old?
w: That woman at the last farm, with the white hair. I asked her. She's thirty.` },
    { grim:1, in:`v: They are fed. They are warm. They are home. What do you want to save them from?`,
      out:`n: The smith's dead sons laugh at the table. Their sister is six. Her hair is white.
r: So that's how it's done. They live on years, and it's the family who pays.
s: And they don't know?
c: Would you want to be the one to say it?
@tell` },
    { grim:1, in:`n: The lighthouse keeper is dead. His wife still waves to him from the window.`,
      out:`n: Somebody walks up the beach, shoes in hand.
s: Stay back. Who's there?
l: Don't be silly. I've come to see [captain].
n: [captain] has already dropped the sword.` },
    { grim:1, in:`l: You've stopped taking honey.
c: I lost the taste for it.`,
      out:`l: Your friends don't care for me. They look at me as if I were a bill.
c: They look at everyone like that. It's the pay.
n: Nobody mentions [captain]'s grey hair. It was not there at the coast.` },
    { grim:1, in:`v: The whole town comes to hear the dead sing. Tell me I was wrong.`,
      out:`w: Somebody's got to say it, so I will. This is killing you, [captain].
c: I know. I've been counting since the beach.
l: ...I didn't know. I thought you were only tired.
@bye` },
    { grim:2, in:`(tell=a) n: Half the town stands in front of its dead with kitchen knives. The other half stands with you.
(!tell=a) n: The whole town stands in front of its dead with kitchen knives. Nobody told them the price.
v: I did not ask them to. They love them. That is all.`,
      out:`s: I knocked an old man down today. I helped him up, and he was younger than me.
(bye=b) n: In the morning there is no colour left in [captain]'s hair.
(bye=a) r: Do you ever wish you hadn't said goodbye?
(bye=a) c: About once an hour. Go to sleep.` },
    { grim:1, in:`v: I am so tired. Isn't it strange? I never seem to sleep.`,
      out:`r: I got close to Ilsabet today. It's a cold morning, and there's no breath when she talks.
s: You mean she's dead as well?
w: She gave away every year she had. I don't think she's noticed.` },
    { grim:1, in:`v: Put down the sword, and I will give them back to you. For ever.
c: ...`,
      out:`n: [captain] cannot say no.
l: Then I will. Let go of my hand, love. It's only a hand.
v: But I saved them. I held... whose hand is this?
s: It's yours, ma'am. Sit down. You've done enough.
n: Ilsabet closes her eyes. All along the road, chairs are suddenly empty.
n: That night the table has one place too many. After a while, [captain] reaches for the honey.` } ],
  picks:{
    who:{ ask:'Who did [captain] lose?', o:{ a:{ label:'A mother', lost:'mother' }, b:{ label:'A brother', lost:'brother' }, c:{ label:'An old teacher', lost:'teacher' }, d:{ label:'A sweetheart', lost:'sweetheart' } } },
    tell:{ ask:'Who do you tell?', o:{
      a:{ label:'Tell the whole town', fx:{ forts:1.3, hp:0.94 }, say:`n: Some of them put out their dead that night. Some of them bar the door to you.` },
      b:{ label:'Tell only the elders', fx:{ gold:35, hp:1.05 }, say:`n: The elders pay you, and wait for the right moment. Three more doors are opened that week.` } } },
    bye:{ ask:'Do you say goodbye now?', o:{
      a:{ label:'Say goodbye', fx:{ hp:0.95 }, say:`l: That's right. That's my brave one.
n: They walk back into the water, shoes in hand.`, act:(g,t)=>{ if(t) delete t.mark; } },
      b:{ label:'Just until it\'s over', fx:{ lives:3, n:3 }, say:`l: ...Only until it's over.
n: They keep the watch while others sleep. [captain]'s hands have begun to shake.`, act:(g,t)=>{ if(t) t.mark='aged'; } } } } },
  finish:(g,c)=>{ if(c.captain) delete c.captain.mark; },
  rumors:[['','"They keep a place empty at the long table now. Don\'t sit there. Nobody\'ll stop you. Just don\'t."']] },

// ---------------------------------------------------------------- dragons: the darkest road
hatchling: { foe:'dragonkin', dark:7, name:'The Hatchling', icon:'orb', hook:'You are raising a dragon. The cult shows what it could become.',
  villain:{ name:'Mother Sear', art:{ sp:'human', cls:['sorcerer'], look:NPC_LOOK('#c98a5e','#2b2118','long','#8a1f1a','#e87030') }, fig:'sear' },
  npcs:{ pet:{ pet:true, art:'crest:dragonkin', fig:'pet' }, kar:{ name:'Karrath', art:'dragonkin', fig:'karrath' } },
  bosses:['Cinder, from the Pit','Scab, from the Pit','Hush, from the Pit','Rivet, from the Pit','Gull, from the Pit','Thorn, from the Pit','Eel, from the Pit','Splinter, from the Pit','Tatter, from the Pit','Karrath the Red'],
  join:'n: Mother Sear has put a price on the hatchling. The [foe] have come to collect.',
  so:['You saved a dragon egg from Mother Sear, who raises dragons in a pit and feeds only the ones that win. In the Emberforge it hatched.',
      'The hatchling learns by watching you fight. A shepherd is missing. In the Drowned Temple you found the pit, and the little collars.'],
  road:[
    { in:`n: A cult wagon burns on the road. Something in it is still warm.
v: Keep it, then. In a month you will ask me where I buy the chains.`,
      out:`s: What have you got under your coat?
r: It's an egg. I just picked it up. I didn't think.
s: Then go and put it back.
r: It was in a cage, [shield]. Who puts an egg in a cage?` },
    { in:`b: Sister. Give. Give sister.
v: I taught it four words. It earned them.`,
      out:`s: That dragon had scars under its wings, all in neat rows. Somebody did that to it.
r: The egg was shaking the whole time you fought. I think it can hear.
s: Well, talk to it, then. Something cheerful.` },
    { in:`r: Why is that one so quiet?
v: It learned not to.`,
      out:`r: Ten hatched in her pit, and she only fed the one that won.
s: And ours would have been...
r: Number eleven.
n: Nobody says anything more about putting it back.` },
    { in:`n: In [recruit]'s pack, something goes tick. Tick.
v: It's time! Whoever it sees first, it will never stop trying to please.`,
      out:`n: The shell splits. Something small and furious falls out, sneezes a spark, and opens its eyes.
@first
g: Hello, you. Oh, you're so small.` },
    { in:`n: [pet] jumps off a sea cliff, flaps twice, and lands on [shieldAt].
v: Enjoy this part. It is short.`,
      out:`(inS=b) s: It's got my boot. Give me back my boot!
(inS=y) s: It's got our boot. We only have the two!
g: That means it likes you.
s: I liked it better as an egg.
(inS=b) n: When nobody is looking, [shield] gives it the other boot.
(inS=y) n: When nobody is looking, [shield] talks [shieldAt] out of the other boot.` },
    { grim:1, in:`v: It is watching you fight, dear. What do you suppose it is learning?`,
      out:`n: At dawn [pet] lays a shepherd's hat at [guardAt]'s feet. There is blood on its mouth.
r: That's a nice hat. ...Where's the rest of the shepherd?
n: It looks up, waiting to be told it did well.` },
    { grim:1, in:`n: Under the temple there is a pit. The collars hang on the wall in order of size.`,
      out:`n: [pet] sniffs the smallest collar, and hides behind the nearest leg.
s: I liked that shepherd. We can't have it wandering about at night.
g: So you'd put a chain on it. Here. In front of that wall.
s: I didn't say I'd enjoy it.
@chain` },
    { in:`(chain=a) n: [pet] lies at the end of its chain and watches the road.
(chain=b) n: [pet] walks at [guardAt]'s heel, very carefully.
kar: SEAR SAYS YOU TOOK THE LITTLE ONE.`,
      out:`r: Karrath went round and round over our camp last night. I didn't sleep a wink.
s: She could have burned us in our beds. Why didn't she?
g: I watched her. She was listening to the little one purr.` },
    { grim:2, in:`kar: GIVE IT TO ME. IT IS EASIER IF YOU ARE THE STRONG ONE.`,
      out:`c: I had the blade up, and she just made herself small. As if she was used to it.
n: [pet] ran and pressed its head to her side. Nobody had ever touched her kindly. She fled.` },
    { grim:1, in:`v: Burn it, Karrath. Then you may eat.
g: You don't have to do what she says.`,
      out:`n: Karrath falls. She drags herself round, and puts her great head in [guardAt]'s lap.
kar: THIS?
g: Yes. This. That's all it is. Close your eyes.
v: What a waste. Well. There's still the other one.
(chain=b) n: [pet] looks at Mother Sear. Then it looks at [guard], and walks away from her.
(chain=b) c: Take her alive. It's better than we are, so let's keep up.
(chain=a) n: [pet] does not look at [guard]. All that is left of Mother Sear is a scorch mark.
(chain=a) g: ...I taught it that.
(chain=b) n: It sleeps by the tavern fire now.
(chain=a) n: It sleeps by the tavern fire now. It never again lets a hand near its neck.` } ],
  picks:{
    first:{ ask:'Who does it see first?', hero:true, guard:true, name:['Ember','Biscuit','Sprat','Clinker'], o:{} },
    chain:{ ask:'Do you chain [pet] at night?', o:{
      a:{ label:'Chain it', fx:{ lives:4, n:3 }, say:`n: It cries for two nights. On the third it stops, which is worse.` },
      b:{ label:'Leave it free, and trust it', fx:{ breath:1, n:3, forts:1.25 }, say:`g: You stay with me. We don't do that. Do you understand?
n: The towns hear about the shepherd, and prices go up.` } } } },
  finish:g=>{ g.keep=g.pet; }, rumors:[['chain=b','"Mind the little dragon. It\'ll have your boot, but it brings it back."'],['!chain=b','"Mind the little dragon. Friendly enough. Just don\'t touch its neck."']] },

tithe: { foe:'dragonkin', dark:8, name:'The Ash Tithe', icon:'coin', hook:'Each town gives a tenth of its people to a dragon no one has seen.',
  villain:{ name:'Corvane Pell', art:{ sp:'human', cls:['wizard'], look:NPC_LOOK('#efd3b5','#4a4a4a','short','#3a3a4a','#6a7a8a') }, fig:'pell' },
  npcs:{ kid:{ name:'Scathe\'s last child', art:'crest:dragonkin', fig:'brat' }, eld:{ name:'The reeve of Millbrook', art:{ sp:'human', cls:[], look:NPC_LOOK('#d9a878','#b0aca4','short','#7a5a2a','#5a4a3a') } } },
  bosses:['First Collector','Second Collector','Third Collector','Fourth Collector','Fifth Collector','Sixth Collector','Seventh Collector','Eighth Collector','Ninth Collector','Scathe\'s Last Child'],
  join:'n: Pell has called in every debt he holds. The [foe] are working theirs off.',
  so:['Each autumn every town sends the dragon Scathe a tenth of its grain, its silver and its people. Corvane Pell keeps the books. One village refused.',
      'Scathe has been dead for thirty years. The people fed her young. The town leaders knew, and drew the lots only in the poor streets.'],
  road:[
    { in:`n: Four people stand on the green at Millbrook with their bags packed. The youngest holds a doll.
v: There is no need for swords. You are simply in arrears.`,
      out:`s: You can unpack those bags. Nobody's going to any dragon.
eld: You don't understand. It's only ever four. Now it will be all of us.
r: Only four? Which four did you pick last year?` },
    { in:`v: I have you down as a new account. How do you spell your names?`,
      out:`r: They shut the gates on us! Don't they know we saved Millbrook?
s: They know. That's why they're shut.
s: If Millbrook can say no, so could they. Any year they liked.` },
    { in:`v: Autumn quarter. I do so hate chasing people.`,
      out:`r: I'd an aunt who went to sea, when I was four. Nobody would ever talk about it.
s: Where was this?
r: Millbrook way.
s: That's a long way from the sea.` },
    { grim:1, in:`n: Pell keeps his ledgers here, by town and by year.
v: Please don't touch those. They are in order.`,
      out:`r: "Millbrook. Wheat, forty sacks. Silver, two hundred. Persons, four."
r: That's her name, there. That's my aunt. They told us she'd gone to sea.
n: In the next room lie thirty years of grain and silver. The dragon never touched it.
@silver` },
    { in:`n: Behind you, on Millbrook hill, somebody has lit a signal fire.
v: Now, that is going to be expensive for them.`,
      out:`s: One fire. It's not much of a rebellion.
c: It was none yesterday.
r: What I don't see is this. If the dragon never touched the silver, what's it all for?` },
    { in:`c: When did you last see your mother?
v: Do not question the collectors. They are hungry.`,
      out:`w: Did you see its ribs? I don't think that dragon's ever had a proper meal.
s: Don't make me sorry for it. I've still got its tooth in my boot.
n: There are three fires on the hills tonight.` },
    { grim:1, in:`v: You are not permitted down there. She is asleep.
c: Then we'll be quiet.`,
      out:`n: Old Scathe lies in the drowned nave. She has been dead for thirty years.
w: He fed them to her children.
n: Under the ledger are letters from every town. Their leaders have always known.
r: Look at the streets they lived in. Never once a daughter from the big houses.
@truth` },
    { grim:1, in:`(truth=a) n: There are fires on every hill. Some of them are signal fires.
(truth=b) n: Somebody talked. By noon the letters are being read in every square.
v: I am burning the towns in alphabetical order. It is only fair.`,
      out:`(truth=a) s: They've hanged the reeve at Millbrook.
(truth=a) c: Was that our doing?
(truth=a) s: All we did was read a letter out. So, yes.
(truth=b) r: Two days, you knew. Two days, and you never said a word.
(truth=b) c: I thought I could keep it from turning into this.
(truth=b) r: I expect that's what they said, too.` },
    { grim:1, in:`v: Four a year, from each town, for thirty years of peace. It is a very small number.
r: Say her name.`,
      out:`n: Pell could not say it. He asked for the page number.
(silver=a) n: Somebody from Millbrook has left a loaf outside the tent. It is still warm.
(!silver=a) r: These are good boots. They came out of that silver, didn't they? Don't answer.
s: You all right?
r: No.
s: No. Move over, then.` },
    { grim:1, in:`v: Everything I have. Every last one of them. There. You have made me untidy.
c: Whatever comes up that road, hold.`,
      out:`n: It is too many. Then the fires come down off the hills, and they are people.
n: The miller. The ferryman. The gatekeeper who shut you out. They stand in the line.
n: When it is over, Pell sits on the step, adding something up. Everyone is looking at him.
@pell
n: [captain] opens the first book, and reads the names aloud. All thirty years.
r: "Millbrook. Twelfth year." ...She used to do voices. She did a really good duck.` } ],
  picks:{
    silver:{ ask:'What happens to the silver?', o:{
      a:{ label:'Give it back', fx:{ forts:0.6 }, say:`n: Nobody thanks you. But in the morning there are people digging your ditches.` },
      b:{ label:'Spend it on the war', fx:{ gold:60 }, say:`r: That's what they were sold for.
c: I know. I'm going to make it buy something.` } } },
    truth:{ ask:'What do you do with the letters?', o:{
      a:{ label:'Read them out in every square', fx:{ hp:0.92, n:3, gold:-40 }, say:`n: By nightfall you have an army. By morning two towns are on fire, and no dragon was there.` },
      b:{ label:'Confront the leaders in private', fx:{ gold:45, lives:2 }, say:`c: You'll open your gates and pay for all of it. Or I read these aloud.
n: They pay. It feels like something Pell would do.` } } },
    pell:{ ask:'Who gets Corvane Pell?', o:{
      a:{ label:'A judge', say:`s: He gets a trial. A long one, with every name read into it.
v: That seems... thorough.` },
      b:{ label:'The crowd', say:`n: [captain] steps out of the way.
v: Now, let us be reasonable. I have kept excellent rec
n: Nobody speaks of it afterwards.` } } } },
  finish:()=>{}, rumors:[['pell=a','"Pell\'s trial is still going. They\'re up to the fourteenth year. He has to stand for each one."'],['pell=b','"We don\'t talk about what happened to Pell. Another drink?"']] },

chosen: { foe:'dragonkin', dark:9, name:'The Chosen', icon:'eye', hook:'The cult kneels to one of your own heroes.',
  villain:{ name:'Omber', art:'dragonkin', fig:'omber' }, npcs:{ tom:{ name:'Tomas, who was Chosen', art:'crest:dragonkin', fig:'tomas' } },
  bosses:['Tomas, who was Chosen','Ilse, who was Chosen','Old Peter, who was Chosen','Wen, who was Chosen','Sabine, who was Chosen','Little Ro, who was Chosen','Brother Anselm, who was Chosen','Kit, who was Chosen','Maud, who was Chosen','Omber'],
  join:'n: Omber has promised each of them a chosen one of their own. The [foe] have come to kneel.',
  so:['The cult says [captain] will rise in place of Omber, the dying dragon. Every dragon on this road was once a person the cult called chosen.',
      'Omber speaks in dreams. In the Drowned Temple there is a wall of names, and [captain]\'s is already on it.'],
  road:[
    { in:`n: The first rank of the cult walks out, stops in front of your party, and kneels.
v: They follow you so easily. Have you never wondered why?`,
      out:`r: They knelt to you! Did you see?
c: They were kneeling to somebody behind me.
s: [captain]. I was behind you. There was only me.` },
    { in:`v: They have waited such a long time to meet you.`,
      out:`s: You were out in the snow last night, with no boots on.
c: Was I? I don't remember that.
s: I said your name, and you looked at me as if I'd got it wrong.` },
    { grim:1, in:`v: Do not be frightened of this one. Peter was a carpenter. He had lovely hands.`,
      out:`n: The dying dragon finds [captain] with its eye. "Thank you," it says, in an old man's voice.
r: Did that dragon just say...
c: No.
r: Because I thought it said...
c: Leave it.` },
    { grim:1, in:`b: Are you the new one? Oh, you poor thing. Is anybody with you?
v: Hush, Wen.`,
      out:`n: In the dream something enormous is breathing. It knows [captain]'s name. It is very kind.
n: [captain] wakes with a mouth full of smoke. [shield] is awake, waiting to be told.
@told` },
    { grim:1, in:`(told=a) v: You told them! How brave. We'll see how long they stay.
(told=b) v: You haven't told them. That's all right. It can be ours.`,
      out:`r: This one's wearing a ring, look. Under the scale.
w: Then they were people. All of them. Every dragon we've put down.
s: How many is that?
c: Five. I've been counting.` },
    { grim:2, in:`n: It is the smallest dragon you have ever seen. It wants to go home.`,
      out:`s: How old do you think...
c: Don't.
n: [captain] washes off the blood. Under it, on the wrist, are three small scales.` },
    { grim:1, in:`n: Hundreds of names cover the temple wall. Beside each one, a second name is scratched out.`,
      out:`r: So these were the chosen. Who are the ones scratched out?
w: The friends who left them, I'd say.
n: The last name is [captain]'s. It has been there for years.
v: I would give you fire. All you need do is hold out your hand.
@gift` },
    { grim:1, in:`(gift=a) n: The scales have reached [captain]'s jaw. The others are careful not to look.
(gift=b) n: Everyone dreamed of the same kind voice.
v: Do ask them what they say when you are not there.`,
      out:`r: Why is it always [shield] in front? Why is it never me?
(downs=y) s: You want it? I've been on my back in the mud [downs] this march. Help yourself.
(downs=n) s: You want it? In front is where they keep the mud.
n: Somebody says, "We could just go." Nobody at the fire had spoken.` },
    { grim:1, in:`v: That was nearly all of them, my dear. Everyone who went before you.`,
      out:`c: Listen. If there comes a day when I don't know your names...
s: Then I know what to do. Don't make me say it at supper.
v: That one has already chosen the knife.` },
    { grim:1, in:`v: Shall I tell you a secret? There is no chosen blood. There never was.
v: I only ever pick the one the others would follow.`,
      out:`v: A leader who is loved, and then left, opens like a door. They always leave.
n: There are wings under [captain]'s skin, looking for the way out.
v: Look round. See who's still there.
(told=a&gift=b) *deeds
(told=a&gift=b) s: That's all of us. Your name's [captain], and you snore.
(told=a&gift=b) v: But they always
(told=a&gift=b) n: The door shuts. Omber was very old. In the end he weighs hardly anything.
(!told=a&gift=b) n: Some of them have come forward. Some are afraid, and have not moved.
(!told=a&gift=b) s: I'm here, [captain]. I've still got the knife, and I'm putting it down.
(!told=a&gift=b) n: It is only just enough. The fire goes out, and Omber goes with it.
(!told=a&gift=b) n: One of [captain]'s eyes is the colour it always was. The other is gold.
n: They stop at the temple. Beside each of the chosen, they carve a friend's name.` } ],
  picks:{
    told:{ ask:'Who does [captain] tell about the dreams?', o:{
      a:{ label:'Everyone', fx:{ gold:-20, lives:3 }, say:`n: [recruit] ties a cord on [captain]'s wrist, and one by one they all add a knot.
r: So you know which one's you.` },
      b:{ label:'Only [shield]', fx:{ gold:35 }, say:`s: The others should know.
c: The others should sleep. Promise me.` } } },
    gift:{ ask:'Omber holds out his fire.', o:{
      a:{ label:'Take it', fx:{ breath:1, n:3 }, say:`n: It feels like being forgiven. By dark the scales have reached the elbow.`, act:(g,t)=>{ if(t) t.mark='scales'; } },
      b:{ label:'Refuse', fx:{ hp:1.05, n:3, lives:2 }, say:`v: No? Then I shall have to ask your friends.` } } } },
  finish:(g,c)=>{ const t=c.captain; if(!t) return; if(g.p.told==='a' && g.p.gift==='b') delete t.mark; else t.mark='gold'; },
  rumors:[['told=a&gift=b','"There\'s a cord behind the bar, all over knots. Not for sale. Ask the Captain."'],['!told=a&gift=b','"Ever looked the Captain in the eye? The left one\'s all right."']] },
};

// ===================== FIRESIDE =====================
// After a region, one hero has something to say about what really happened there, and the player answers. The first row whose `when`
// holds wins (o = facts about the hero's region, see firesideFacts()). say = the line for their species, or one of a list that suits anybody; ask = [answer, their reply, reward]:
// a reply may be keyed by species too. 'hero' gives that hero INSIGHT.talk, 'all' shares it round the party.
const FIRESIDE = [
  { id:'grim', when:o=>o.grim&&!o.soul, say:{ human:'I keep thinking there was a quicker way. There wasn\'t, was there?', elf:'I have forgotten a great deal, on purpose. I would like you to remember today with me.', dwarf:'I dug a grave. It seemed wrong to leave it.', halfling:'Will you sit here till I\'m asleep? You needn\'t say anything.' },
    ask:[['I\'m not going anywhere.','...Good.','hero'],['Come in closer, all of you.','There\'s room. There\'s always room.','all']] },
  { id:'withinDark', when:o=>o.soul&&o.grim, say:{ human:'I saw all that through somebody else\'s eyes. It didn\'t make it any further away.', elf:'There were two of us to carry today. I do not think that one could have.', dwarf:'I\'d have dug the grave. Somebody had to lend me the hands.', halfling:'Can we leave the fire lit? I know I don\'t need it. I\'d just like it.' },
    ask:[['I\'m not going anywhere.',{ human:'Nor am I. I can promise that, now.', elf:'Good. Then there are two of us who are not.', dwarf:'Nor me.', halfling:'Me neither. Me neither.' },'hero'],['We\'ll keep the fire up for you.','...Thank you. All of you.','all']] },
  { id:'downed', when:o=>o.downs>1, say:{ human:'Knocked flat, [downsHere]. I don\'t have that many days to spend in ditches.', elf:'I was down [downsHere]. The last time, I thought about staying there.', dwarf:'Down [downsHere]. The shield\'s bent. I\'m not.', halfling:'Down [downsHere]! I heard you shouting to get up. It was you, wasn\'t it?' },
    ask:[['You got up every time.','I had to. Somebody was watching.','hero'],['Next time, we cover you.','I\'ll hold you to that. All of you.','all']] },
  { id:'fused', when:o=>o.fused, say:['[second] wants the window side. So do I.','I used [second]\'s hand today, not mine. It worked better.'],
    ask:[['Which one of you is hungry?','Both. That\'s the trouble.','hero'],['You carry it well.','We\'ll tell each other you said so.','all']] },
  { id:'boss', when:o=>o.boss, say:{ human:'I only hit it last. The rest of you hit it first.', elf:'That one had a name for itself. I thought I ought to learn it before I forgot.', dwarf:'It\'s dead. I checked.', halfling:'Did you see it go down? I had my eyes shut. Don\'t tell the others.' },
    ask:[['Tell it again. Slower.',{ human:'Well. It was THIS big. No. Bigger.', elf:'It was tall, and then it was not. I will do the voices tomorrow.', dwarf:'I hit it. It fell. ...I hit it again.', halfling:'Well. It was THIS big. No. BIGGER.' },'hero'],['To everyone who hit it first.','That\'s better. Pass that round.','all']] },
  { id:'rank', when:o=>o.up.rank, say:{ human:'Everyone moved over to make room for me. Nobody\'s ever done that.', elf:'My people take centuries over this. Today somebody looked at me as if I were new.', dwarf:'Somebody saluted me. I looked behind me.', halfling:'There\'s a light coming off me! I can\'t sleep! I\'m not complaining!' },
    ask:[['You earned every bit of it.','I keep waiting for someone to ask for it back.','hero'],['We all carried you there.','I know. I felt every hand.','all']] },
  { id:'calling', when:o=>o.up.cls, say:{ human:'I\'ve got a trade. Me. I always thought I\'d run out of time to find one.', elf:'My hands knew what to do before I did. I had forgotten that could happen.', dwarf:'I\'m good at it. That\'s all. I\'m good at it.', halfling:'I had a trade today! I kept telling people. I told a tree.' },
    ask:[['It suits you.','It does, doesn\'t it? I thought it might.','hero'],['Show the others.','Stand back, then. A bit further.','all']] },
  { id:'close', when:o=>o.lives<=8, say:{ human:'How many more like that have we got in us? I\'m asking.', elf:'I counted what got past us. I wish that I did not count things.', dwarf:'I missed two. By the bend. I\'ll not miss them again.', halfling:'It\'s over, and my hands won\'t stop. Look at them. Silly things.' },
    ask:[['We held. That\'s what counts.','Only just. But all right. We held.','hero'],['It was my plan. Blame me.','No. We\'ll all fix it.','all']] },
  { id:'new', when:o=>o.isNew, say:{ human:'Is it always that quick? I\'d only just worked out where to stand.', elf:'You sing while you work. All of you. Badly. Is that usual?', dwarf:'Which peg\'s mine?', halfling:'Is it always like that? Nobody mentioned the smell!' },
    ask:[['You did well today.',{ human:'Really? I mean. Yes. Naturally.', elf:'I know. But it is pleasant to be told.', dwarf:'Aye.', halfling:'Did I? Did I really? Say it again!' },'hero'],['You\'re one of us now.',{ human:'That was quick.', elf:'I see. I had better learn what you are all called.', dwarf:'Then I\'ll need a peg.', halfling:'Does that mean I get a blanket?' },'all']] },
  { id:'within', when:o=>o.soul, say:{   // a hero carried by another (together.js); a list is one line at a time
      human:['Do you know what I miss? Being late. I\'ve nowhere to be late to.','I can feel it when somebody\'s worried, you know. It\'s like weather.'],
      elf:['I had forgotten that two can be quiet together. It is not the same as being alone.','I was afraid of being forgotten in here. You said my name today. Twice.'],
      dwarf:['It\'s dry. It\'s warm. There\'s somebody on watch. I\'ve had worse rooms.','Don\'t ask if I\'m all right. I\'m all right.'],
      halfling:['I put my half of the supper out, and then I remembered! So somebody had better eat it.','Do you think Mum would still know me? I think she\'d know my voice.'] },
    ask:[['I\'m glad you\'re still here.',{ human:'So am I. I\'d always thought I\'d be the one to go.', elf:'Then I shall go on being here.', dwarf:'Aye. Well. Good.', halfling:'Say it again! I like it when you say it!' },'hero'],
      ['Pull up closer, all of you.',{ human:'Closer than this? Go on, then.', elf:'I am as near as anybody has ever been.', dwarf:'Can\'t get closer. You lot can.', halfling:'Ooh, is it a story? Is it a long one?' },'all']] },
  { id:'learned', when:o=>o.up.abil.length>0 || o.up.pot.length>0, say:{ human:'I tried the new thing. Please say somebody saw. I shan\'t have time to do it twice.', elf:'I tried something new today. That does not happen to me often.', dwarf:'It works. Took four hundred goes.', halfling:'I practised until the fire went out! And then in the dark! And then I fell over Odo!' },
    ask:[['I saw. It was brilliant.','Good. I\'m never doing it that well again.','hero'],['Teach us in the morning.','Early, then. Bring something you don\'t mind losing.','all']] },
  { id:'top', when:o=>o.top && o.n>2, say:{ human:'I think I pulled something. Worth it.', elf:'You were all watching me today. I did not dislike it.', dwarf:'Good day\'s work. I could eat a horse. Not yours.', halfling:'Somebody owes me a pudding. By my count, everybody does.' },
    ask:[['That was your day.','I\'ll think about it when I\'m old.','hero'],['Teach the others that trick.','Fine. Lesson one. Don\'t stand where I\'m standing.','all']] },
  { id:'clean', when:o=>o.lives>=20, say:{ human:'Not one got through. I don\'t know what to do with my evening.', elf:'Nobody passed. I have waited a long while to say that on this road.', dwarf:'Quiet day. I don\'t trust it.', halfling:'Not one got through! I keep looking behind us, in case!' },
    ask:[['Enjoy it.','I\'ll try. Give me a minute.','hero'],['Best line on the road.',{ human:'Don\'t say it out loud! Now we\'re done for.', elf:'The second best that I have seen. Do not ask.', dwarf:'It\'s straight. That\'s all.', halfling:'Don\'t say it out loud! Now we\'re done for!' },'all']] },
  { id:'any', when:()=>true, say:{ human:'What will you do after? When there\'s no more road?', elf:'A child waved in the last village. She will tell her grandchildren, and I shall hear about it.', dwarf:'Wheel\'s mended. Strap\'s mended. What else is broken?', halfling:'My feet hurt, and I miss my mum\'s kitchen, and I wouldn\'t be anywhere else. That\'s my report.' },
    ask:[['Sit down. Have some stew.','...It\'s the same stew.','hero'],['Same again tomorrow?','Wouldn\'t miss it.','all']] },
];

// ===================== THE GATE =====================
// The main character's own question, under every campaign and every story: the Watch keeps shutting people out, and once, after dark,
// somebody let one small child in. Who, and why only them? One row per phase (g.gate, kept in the story): dawn = said as the story begins, clue = at the fire of
// GATE_AT. The answer is Odo, the camp cook. GATE_LINK, per story: why = at the fire before the last battle, what this story has to do with that gate;
// entry = the last line of the story, what the Captain writes in the gate book. ECHO: at the next dawn, how the last story's choices turned out.
const GATE_AT=2, GATE_WHY=8, GATE_OPEN=2;   // GATE_OPEN = the row from which the Watch leaves its gate open at night
const GATE = [
  { dawn:`c: The Watch shuts its gate at dusk. I came after dark. So who let me in?`,
    clue:`n: The Watch keeps a book of everyone who ever came to the gate. [captain] is reading it by the fire.
c: "Turned away. Turned away. Turned away." Then me. "Let in, after dark."
c: Somebody's cut out the name of whoever did it.
odo: ...It's late, [captain]. Eat something.` },
  { dawn:`c: I found the pay list for the week I came. One gate guard fewer. One more cook.`,
    clue:`c: Odo. It was you on the gate that night.
odo: You were so cold. They had my badge off me by breakfast.
odo: The next one who knocked, I kept it shut. And the one after. I hear them, some nights.
c: ...Leave the pots, Odo. Come and sit with us.` },
  { dawn:`c: New rule. The gate stays open after dark. Somebody has to hold the road that leads to it.`,
    clue:`odo: Eleven knocked last night. I let them in. All of them.
c: How did it feel?
odo: Like putting something down.` },
  { dawn:`n: There is a lamp at the Watch's gate now, all night. Odo trims it himself.`,
    clue:`odo: I've left the old pages in the book. "Turned away." People ought to see those, too.
c: Leave mine next to them.` },
];
const GATE_LINK = {
  nib:{ why:`c: A goblin wrote to us for help, and we laughed for a week. I keep thinking about that.`,
    entry:`n: That night there is a new line in the gate book. "One king, small. Let in."` },
  treaty:{ why:`c: She knocked for twenty years, on paper. It's all in the gate book. "No reply sent."`,
    entry:`(sign=a) n: In the gate book, [captain] writes: "The clans of the Wildwood. Let in. Twenty years late."
(!sign=a) n: In the gate book, in [captain]'s own hand: "Oska Tallow. Turned away."` },
  foundling:{ why:`c: Everybody we ever turned away is in the gate book. Not him. They never even wrote it down.`,
    entry:`(truth=a) n: [captain] turns back to that winter in the gate book, and writes it in. "Wick. Let in."
(!truth=a) n: [captain] turns back to that winter in the gate book. "Wick. He knocked. I heard him."` },
  rollcall:{ why:`c: They turned the relief round because it was after dark. That's all. That's the whole reason.`,
    entry:`n: In the gate book, three hundred years late: "Warden Marrok. Home."` },
  nights:{ why:`c: His rescuers camped an hour short of him. They'd been told not to ride after dark. By us.`,
    entry:`n: [captain] strikes a line out of the Watch's rules. It is the one about riding after dark.` },
  welcome:{ why:`c: All my life I've wanted every gate open. And this is one I have to shut.`,
    entry:`n: In the gate book, in a shaky hand: "One guest. Stayed a while. I saw them to the door."` },
  hatchling:{ why:`c: We never let in anything with teeth. So it all went to her.`,
    entry:`(chain=b) n: In the gate book: "One dragon. Let in." Under it there is a small burnt footprint.
(!chain=b) n: In the gate book: "One dragon. Let in. On a chain." [captain] leaves that part in.` },
  tithe:{ why:`c: Nine of them ran, in thirty years. They came to our gate. It's in the book. "Not our quarrel."`,
    entry:`n: Then [captain] opens the gate book, and reads out nine more.` },
  chosen:{ why:`c: It picks people who were let in once, and never stopped being afraid of the door.`,
    entry:`(told=a&gift=b) n: In the gate book, beside "Let in by", they have all signed. It takes up the whole page.
(!told=a&gift=b) n: In the gate book, beside "Let in by", they sign. One of them holds the pen a long time first.` },
};
const ECHO = {   // checked against the picks of the story before
  nib:`n: The new law is holding. A very small committee sends its regards, and some jam.`,
  treaty:`(sign=a) n: There were owls in the Wildwood this spring. Somebody wrote to tell you.
(!sign=a) n: A letter has come from Oska's daughter. It is polite. It is numbered: one.`,
  foundling:`(truth=a) n: The Watch has a new night guard. He goes round the doors at third bell, and again at fourth.
(!truth=a) n: The light on the pass has not moved. [captain] looks for it every night.`,
  rollcall:`n: At dusk the Watch reads its roll. They wait a moment after the first name.`,
  nights:`n: The days are the right length again. Somebody in camp still stops at a joke, and cannot say why.`,
  welcome:`n: It is spring in the villages. There are fewer chairs. [captain] has started taking honey again.`,
  hatchling:`(chain=b) n: Something asleep on the tavern roof has grown. It answers to its name, if there is food.
(!chain=b) n: Something asleep by the tavern fire has grown. It still flinches when a chain rattles.`,
  tithe:`(pell=a) n: The trial has reached the second year of names. Nobody in the square has gone home.
(!pell=a) n: They have stopped saying Pell's name in Millbrook. They say all the others.`,
  chosen:`(told=a&gift=b) n: [captain] sleeps well now. The others still take it in turns to be sure.
(!told=a&gift=b) n: [captain] sleeps with one eye open. It is the gold one.`,
};

// ===================== THE MAIN CHARACTER =====================
// The hero picked at the start of a campaign leads every story (the Captain, `c`). These lines fit the story to their species.
// PROLOGUE plays once per campaign, before the first story: a name, then their ORIGINS, then `road`.
const PROLOGUE = {
  road:`s: Congratulations, Captain. I cook, Fenn runs messages, Marl drives. The heroes you'll have to find.`,
};
const ORIGINS = {
  human:`n: [captain] came to the Watch at five years old, on a grain cart, in somebody else's hat.`,
  elf:`n: [captain] was left at the Watch's gate at five years old, with a bow twice as tall.`,
  dwarf:`n: [captain] walked out of a fallen mine at five years old, and asked the Watch for a job.`,
  halfling:`n: [captain] was found asleep in the Watch's bread oven at five years old. Luckily, the fire was out.`,
};
// Per story: open = before the first region, for everyone; at = the region index whose campfire carries the species' own moment;
// then each species' [open, moment, ending].
const LEADS = {
nib:{ at:4, open:`n: A goblin has put on the king's crown for a joke. By law, that makes him king.`,
  human:[`c: I've queued for bread under two kings. Neither was this funny.`,
    `s: You'd make a decent king yourself, you know.
c: I'd make an ordinary one. That's all anybody wants.`,
    `c: You were never much of a king. You were a good one, though.`],
  elf:[`c: My people have outlived nine kings of this realm. None of them bit anybody.`,
    `c: I'll remember this when you're all gone. So do something worth remembering.`,
    `c: Nine kings and one goblin. I know which one my people will sing about.`],
  dwarf:[`c: Whoever wrote that law never had to make a crown.`,
    `c: That seal is cheap work. Vosk didn't even buy the boy a proper seal.`,
    `n: That winter [captain] makes him a very small crown out of a soup ladle. It fits.`],
  halfling:[`c: A king my size. I ought to be pleased. Why am I not pleased?`,
    `c: He writes the way I did, when I could only just reach the table.`,
    `n: There is a stool for him at the bar. [captain] made sure it was a low one.`] },
treaty:{ at:5, open:`n: Goblin scouts are in the Wildwood. They are not looting. They are measuring it.`,
  human:[`c: My sort built every fence in this forest. Did anybody ask whose forest it was?`,
    `c: That was winter grain. That isn't war. That's murder with a longer wait.`,
    `n: The page is copied out, and read aloud every spring to whoever is youngest.`],
  elf:[`c: I was always told my people planted these trees. Nobody said who helped.`,
    `c: Twenty years. My people call that an afternoon. I'm ashamed of that.`,
    `n: [captain] learns the treaty by heart. Paper burns. An elf will still know it in three hundred years.`],
  dwarf:[`c: Somebody out there is keeping a record. I respect that. It worries me.`,
    `c: If a dwarf clan broke a written word, we'd strike its name off the wall.`,
    `n: [captain] cuts all ten names into the Watch's gatepost, deep enough to put a thumb in.`],
  halfling:[`c: They wiped their feet at the mill. You don't burn a place after that.`,
    `n: A goblin child takes a bucket from [captain], and asks if [captain] is a grown-up.
c: Mostly.`,
    `c: It was never about the paper. It's always somebody's front door.`] },
foundling:{ at:8, open:`n: A horde has come down from the pass, and it marches in step. Somebody taught it how.`,
  human:[`n: [captain] once had a friend in the next bunk. There is still a candle end in that coat.`,
    `c: He looks older than me now. We've wasted most of our time.`,
    `c: I was a coward for one night. I've been making up for it ever since.`],
  elf:[`n: [captain] remembers every night in that barracks. The bunk. The candle. One night, most of all.`,
    `r: How long would you have remembered that door?
c: Do you know how long elves live?`,
    `n: In a hundred years only [captain] will remember that night. At least it has an ending now.`],
  dwarf:[`n: [captain] has broken one promise, ever. It was made to a friend who was afraid of the dark.`,
    `c: I told him I'd always leave a light on. He was seven. It still counts.`,
    `n: [captain] carries the bar down to the forge, and makes it into a pair of hinges.`],
  halfling:[`n: Two in that barracks couldn't reach the coat pegs. They used each other's bunks for ten years.`,
    `c: I couldn't reach the bar that night. That's what I tell people.
c: I was standing next to a chair.`,
    `n: The next morning there are two new pegs by the gate, both quite low down.`] },
rollcall:{ at:5, open:`n: The dead are walking on the forest road, in step. Some of them are wearing your coat.`,
  human:[`c: That coat's three hundred years old. What could anybody care about for that long?`,
    `c: Their families died waiting, and nobody even wrote it down.`,
    `n: [captain] stands the rest of that watch alone. It is only until morning.`],
  elf:[`c: I knew an old elf who had walked with the first Watch. She told me not to ask.`,
    `c: That old elf was in the relief company. She never sat with her back to a door.`,
    `c: I'll remember all four hundred. I think it's what I'm for.`],
  dwarf:[`c: There's an oath on the back of this badge. I never asked who said it first.`,
    `c: "Until relieved." There's no "unless" in it. I'd still be up there too.`,
    `n: Under the oath on the badge, [captain] scratches one more line. "And we will come for you."`],
  halfling:[`c: I've had to take this coat up four times. I never asked who wore it new.`,
    `c: That last week she ate boiled belt. And she still wrote, "Spirits good."`,
    `n: [captain] leaves a bowl of hot stew on the wall. In the morning it is empty.`] },
nights:{ at:5, open:`n: The sun was an hour late this morning. Somebody is stealing it.`,
  human:[`c: I've got sixty summers, if I'm careful. I'm not giving one to a dead man.`,
    `c: One more hour with her. I'd want it too.`,
    `c: Sixty summers. Well. This one's started.`],
  elf:[`c: I remember every sunrise I ever saw. I never thought I'd have to ration them.`,
    `c: If that lantern takes something of mine, I've got six hundred years to miss it.`,
    `n: Every year after that [captain] reads the book aloud, mistakes and all.`],
  dwarf:[`c: My people live half their lives without a sky. We need to know it's still up there.`,
    `c: My father's pick is in my pack. If I forget whose it was, tell me.`,
    `n: [captain] keeps every piece of the lantern, and spends all winter mending it.`],
  halfling:[`c: First it's an hour off the morning. Next it'll be breakfast.`,
    `c: If it takes any more of me, tell me about the bread oven. Make me sound bigger.`,
    `n: Breakfast that day goes on until four in the afternoon. [captain] insists.`] },
welcome:{ at:7, open:`n: In the forest villages people are laying an extra place at the table. They won't say why.`,
  human:[`c: Everybody I know has buried somebody. You'd think we'd be good at it.`,
    `c: I've maybe forty years left. I'd have given all of them.`,
    `c: They always took the crust. I never told them I wanted it.`],
  elf:[`c: I've been to a great many funerals. My friends keep having them.`,
    `c: I had hundreds of years to give. That's what frightens me.`,
    `n: It takes an elf a long time to finish missing somebody. [captain] decides that is all right.`],
  dwarf:[`c: We put our dead in stone, and carve the door shut. I thought that was for their sake.`,
    `c: We've a rune for grief, and one for stone. I've been using the one for stone.`,
    `n: In the spring [captain] carves a small door into the hillside. It looks a little bit open.`],
  halfling:[`c: You never turn anyone away from the table. It's the first thing we're taught.`,
    `c: I keep putting out one bowl too many.
s: I know. I keep washing it.`,
    `n: They lay that place every year now. You never turn anyone away from the table.`] },
hatchling:{ at:4, open:`n: The Dragon Cult is moving something in a cage, by night, with forty guards.`,
  human:[`c: My old sergeant said dragons are born wicked. She said it about recruits, too.`,
    `c: I've got about a year of being big enough to say no to it.`,
    `c: I won't live to see it grown. So teach the children its name.`],
  elf:[`c: My people have a song about dragons. It's short. Everyone in it is on fire.`,
    `c: It'll live a thousand years. I might meet it grown. I'd like it to be worth meeting.`,
    `n: A dragon lives a thousand years. [captain] means to be there for most of them.`],
  dwarf:[`c: Dragons took my people's halls and gold. I'm told I'm supposed to hate them.`,
    `n: It has curled up on the pay chest to guard it.
c: ...I'm only saying it has taste.`,
    `n: [captain] melts the smallest collar into nails, for the tavern's new door.`],
  halfling:[`c: When you're my size everything's a dragon, until you've shared your lunch with it.`,
    `n: It can look [captain] in the eye. It does this for an hour. Neither of them blinks.`,
    `n: By midsummer it is bigger than [captain]. It still tries to sit in the same lap.`] },
tithe:{ at:5, open:`n: In Millbrook they draw lots every autumn for who feeds the dragon. This year they sent for you.`,
  human:[`c: First they count the harvest. Then they count the people.`,
    `c: Five years old, on a grain cart, and nobody's name on me. I'd have been first.`,
    `n: In the last book, under Returned, [captain] writes one line. "One girl. One doll."`],
  elf:[`c: "Only thirty years," an old friend told me. She's an elf. She meant it kindly.`,
    `c: I rode this road one autumn. I remember thinking how quiet the towns were.`,
    `n: [captain] only has to hear the names once. Nobody can burn them now.`],
  dwarf:[`c: A debt is a sacred thing. So I'd like to see who signed this one.`,
    `c: Our old word for a false debt is the same as the word for poison.`,
    `n: [captain] cuts every name in stone. And at the bottom, very small: "Account closed."`],
  halfling:[`c: They'd forget to draw my name. I used to think that was lucky.`,
    `c: The little one at Millbrook asked if I was going too. I said, neither are you.`,
    `n: [captain] finds the girl with the doll asleep in the front row, and carries her home.`] },
chosen:{ at:4, open:`n: The Dragon Cult is asking after somebody at every inn. They leave no name. They leave flowers.`,
  human:[`c: Nobody's ever come looking for me. I used to wait at the window for it.`,
    `c: Be careful what you wait at windows for.`,
    `n: [captain] does not wait at windows any more. Everyone is already inside.`],
  elf:[`c: The note they left with me at the gate said, "Do not let them find this one."`,
    `c: "Do not let them find this one." I never once asked who "they" were.`,
    `n: [captain] keeps the note. It was only somebody who did not want to let go.`],
  dwarf:[`c: I was the only one who walked out of that mine. People said I was spared for something.`,
    `c: What if I wasn't spared? What if I was only put by for later?`,
    `c: Nobody spared me for anything. I just walked out.
s: And then you kept going back in for the rest of us.`],
  halfling:[`c: Lucky, they call me. You don't think somebody's been doing it on purpose?`,
    `c: What if it was never luck?`,
    `s: Lucky.
c: No. I've counted. It was you lot, every single time.`] },
};
// The first time a companion takes a part in the story: who they are (by species), and where they sit from now on.
const ARRIVALS = {
  human:`I was only passing through. I've been only passing through for years.`,
  elf:`I heard you coming from two valleys away.`,
  dwarf:`I'll stay until the job's done. What's the job?`,
  halfling:`Is there a second supper? I'll stay if there's a second supper.`,
};
const SEATS = {
  shield:`[shield] sits down on [captain]'s left. Odo looks relieved, and goes back to the pots.`,
  recruit:`[recruit] takes the late watch. For the first time in a week, Fenn goes to bed.`,
  sworn:`[sworn] sits down by the fire. Marl moves over without being asked.`,
};
// NEWCOMERS: told at the last campfire before the party limit grows (see PARTY), so the player knows somebody wants to join. One row
// for each extra place, in order: who of the camp crew (CREW) brings the news, what they say, and what the hooded stranger says. The
// player picks the species on the next map, so the stranger never gives theirs away. HOODS_OFF: what that hero says at the next fire.
const NEWCOMERS = [
  { crew:'recruit', news:`[captain], there's someone at the gate. They walked two days to find you.`, hello:`I heard you could use another pair of hands.` },
  { crew:'sworn',   news:`Somebody's been following the wagon since morning. They'd like a word.`,    hello:`I wanted to see if the stories were true. They are.` },
  { crew:'shield',  news:`I've put out an extra bowl. Someone keeps standing just outside the light.`, hello:`Is there still room at this fire?` },
  { crew:'recruit', news:`One more, [captain]. They won't come in until you say so.`,                  hello:`I know what's up that road. I'm coming anyway.` },
];
const HOODS_OFF = {
  human:`That was me under the hood. I nearly turned back twice.`,
  elf:`The hood was mine. I had been watching your fire for three nights.`,
  dwarf:`Aye, that was me in the hood. It's cold out there.`,
  halfling:`It was me in the hood! I was standing on a box.`,
};

// ===================== HEROES STEP FORWARD =====================
// RALLY: what a hero says on a new map (openScene), by the biggest thing they have earned since the last map; `any` is by species.
// [second] = the name of a hero merged into them, [boss] = the boss they face. CALLINGS: said on taking a first class, by class and species.
const RALLY = {
  rank:['I was good at this yesterday. Watch me today.','They\'ll need a bigger [boss].','I climbed a long way to stand on this road.'],
  last:['There is nothing above this but sky. Let them come.','I remember being afraid. I kept it, to be polite.'],
  fused:['Two of us are standing here. Count again.','[second] says left. I say right. We\'ll do both.','Whatever I was missing, [second] had it.'],
  cls:{
    fighter:['Somebody has to stand in front. I brought the hat for it.','Let them hit me. I\'d like to see how it goes.'],
    wizard:['I read the whole book. Even the part that says do not.','Everybody stand behind me. No, further.'],
    druid:['The road is about to get very cold.','The trees and I have talked it over. They\'re on our side.'],
    sorcerer:['It\'s been in my hands all morning. I have to put it somewhere.','You might want to let go of anything metal.'],
    cleric:['I\'ve got a light for everyone behind me. None for them.','Nobody falls today. I\'ve asked.'],
  },
  boss:['I\'ve put down one of these already.','Who\'s next? [boss]? Fine.','Last one was bigger. They\'re always bigger when you tell it.'],
  pot:['I found something I was saving. I\'m not saving it any more.','All those nights of practice, and now there\'s an audience.'],
  abil:['I\'ve got a new trick, and nobody to try it on. Oh, good.','Watch closely. I only learned this yesterday.'],
  lv:['Same road, same boots. Better at it.','I\'m not who they fought last time.'],
  isNew:['First day. Where do I stand? Here? Here.','They said there\'d be stew.'],
  any:{
    human:['We don\'t get long. Let\'s use it.','I\'ve got today. Today will do.'],
    elf:['I have seen this road empty. I shall see it empty again.','I will remember all of their names. Briefly.'],
    dwarf:['I said I\'d hold it. That\'s the end of the conversation.','Stone doesn\'t step back.'],
    halfling:['They never look down. That\'s how I get them.','Let\'s be quick. Something\'s in the oven.'],
  },
};
const CALLINGS = {
  fighter:{ human:'Give me the shield. Somebody has to go first.', elf:'A bow keeps them far away. I am tired of far away.', dwarf:'My people make armor. About time one of us wore it.', halfling:'It\'s the smallest helmet they had. It\'s perfect.' },
  wizard:{ human:'Elves take a century to learn this. I\'ve got until Tuesday.', elf:'My people take a century over this book. I have started at the end.', dwarf:'Fire I know. We grew up together.', halfling:'It\'s just cooking. Very fast cooking.' },
  druid:{ human:'I planted a seed this morning. It answered.', elf:'The forest asked again. This time I said yes.', dwarf:'Roots break stone. I respect that.', halfling:'My garden always did win prizes.' },
  sorcerer:{ human:'I didn\'t learn it. It just stopped hiding.', elf:'A storm is a song that lost its patience.', dwarf:'Struck by lightning twice, down a mine. I should have known.', halfling:'My hair\'s been doing this all week.' },
  cleric:{ human:'I asked for help. Something said: you do it.', elf:'I have watched so many suns come up. Now one watches me.', dwarf:'I gave my word to the light. It gave one back.', halfling:'If there\'s enough light for one, there\'s enough to go round.' },
};
