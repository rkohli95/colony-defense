// Warden's Watch: the campaign stories, as data. Loaded after data.js; the engine that plays them is in story.js.
// ===================== STORIES =====================
// One story runs one phase. The foe picked at the start of the phase decides which: its next unfinished story, lightest first
// (the order of this table). `dark` 1..9 is the intended intensity: goblins light, undead darker, dragons darkest.
//   villain    who speaks as `v`; art = a boss portrait (faction id), a crest, or a hero spec {sp, cls, look} (see NPC_LOOK)
//   npcs       other speakers, by the letter or word used in the lines
//   bosses     the boss of each region; the last one is the story's final boss, whatever army is on the road
//   join       said at regions 5 and 8 when the player picked another army: why it marches for this villain
//   so         the story so far, for the journal and for anyone who joins at region 5 or 8
//   road       ten { in, out }: `in` plays in the arrival scene, `out` around the campfire once the region is cleared
//   picks      choices, placed in `out` with a line `@key`; o.a, o.b...: label, say (lines that follow), fx (see STORY_FX in story.js)
//   act        on an option: (g, captain's hero) => {} when it is taken
//   finish     (g, cast) => {} once, when the ending has been read; rumors = [condition, tavern line] from then on
// A line is `who: text`. who: n narrator, v villain, b this region's boss (dropped if another army marches), c the main character, s Shield, r Recruit,
// w Sworn (companions; until one joins, the camp crew in CREW speaks the part), g guardian, or an npc. Extra conditions: multi, downs, sp. `(key=a) who: text` shows only after that pick; & joins two, a leading ! negates the lot.
// `*deeds` and `*hall` are filled in from the player's own heroes. Text may use [captain] [shield] [recruit] [sworn] [second] [guard]
// [villain] [region] [foe] [pet] [lost]. Heroes can be anyone: never give them a gender, a species or a class here.
const NPC_LOOK = (skin,hair,style,cloak,eyes) => ({ skin, hair, style, cloak, eyes });
const STORIES = {
// ---------------------------------------------------------------- goblins: adventure
nib: { foe:'goblins', dark:1, name:'King Nib the First', icon:'castle', hook:'A goblin stole the crown. By law, he is now king.',
  villain:{ name:'Marshal Vosk', art:'goblins' },
  npcs:{ nib:{ name:'King Nib', art:'crest:goblins' }, tam:{ name:'Old Tamsel, chamberlain', art:{ sp:'human', cls:[], look:NPC_LOOK('#e8c39e','#d8d4cc','short','#5a3a6a','#5a6a7a') } } },
  bosses:['The Baroness of Shouting','The Duke of Ice, Probably','The Earl of Fog and Other Fog','The Count of Things That Burn','The Admiral of One Boat','The Viscount of All This Sand','The Marquess of Damp','The Lord High Glitterer','The Baron of Up','Marshal Vosk'],
  join:'n: The royal treasury has hired new soldiers. The [foe] march under a very small crown.',
  so:['A goblin called Nib stole the crown, and the law says he is king. Marshal Vosk rules through him and hands every fort to his own captains. You are outlaws.',
      'Nib is a prisoner in his own palace. He writes to you in terrible handwriting, and the old chamberlain Tamsel smuggles the letters out.'],
  road:[
    { in:`nib: We, the King, declare you very arrested. Is that right? Vosk, is that how you say it?
v: Perfectly put, Majesty. Baroness? Shout at them.`,
      out:`n: A herald leaves a scroll on a stick and runs for it. It is still wet.
r: "By order of King Nib the First, hats are taxed." There's a drawing of a hat, in case we were unsure.
c: Yesterday he abolished Tuesday.
s: I liked Tuesday.
c: Somebody clever is standing behind that throne. Watch what happens while we're laughing.` },
    { in:`b: I am the Duke of this! All of this! What is it? It's cold!
c: Another new title. That's the second fort this week.`,
      out:`r: The old duke of the pass left in the night. Nobody fought him. A letter came with the king's seal on it.
s: So Vosk isn't taking forts. He's being given them.
c: One signature at a time. And the king can't read.` },
    { in:`n: A decree is nailed to every dead tree. The fog now belongs to the crown.
v: You are fighting the law, you know. I find that very funny.`,
      out:`s: That decree had a second page. Look at the hand. Neat. Careful. Every fort from here to the sea.
r: And in the corner, really small, there's a drawing of a goblin. In a cage.
c: ...Is he smiling?
r: No.` },
    { in:`v: The forge is mine, the forts are mine, and the realm finds it all terribly amusing.
c: Then we'll stop laughing.`,
      out:`n: Behind the forge stands the royal tax wagon, full to the top with coins and confiscated hats.
r: We are already outlaws.
s: That's bread money. I know what it weighs.
@wagon` },
    { in:`n: A gull drops a letter on your camp. It smells of jam. HELP, it says. PLEASE. YOURS, THE KING.
v: Do enjoy the seaside. My admiral has a boat.`,
      out:`r: "Dear outlaws. I did not know being king was this. I am not let out. There is a man who watches me eat."
c: It could be bait.
(multi=y) w: I don't think so. I know what it's like to share one life with somebody else. This is someone with no room left in theirs.
(multi=n) w: I don't think so. Nobody could fake handwriting that bad.
s: And who's carrying letters out of a locked palace?` },
    { in:`tam: You did not see me. Eleven years I have poured the Marshal's wine. He has never once looked at my hands.
v: Something is leaking in my palace. I will find it.`,
      out:`n: That night there is a masked ball at the governor's tent. [captain] goes as a wine merchant.
v: You dance well for a merchant.
c: You smile well for a regent.
v: To the king, then.
c: To the crown.
n: Behind the throne the chamberlain rests two fingers on the rim of a cup, then three. Second stair. Third door.` },
    { in:`v: The king has asked me to say that he is very happy. He would say so himself, but he is busy being happy.
c: Not for much longer.`,
      out:`tam: There is a way under the palace. The king drew you a map. I am afraid it is mostly drawings of birds.
s: One old servant's word, and a map with a duck on it.
r: It's a good duck.
@letters` },
    { in:`v: The jokes are over. In three days there will be a coronation. A proper one, with a proper head.
c: He's done pretending. Good. So are we.`,
      out:`n: Something small falls out of a tree and lands in the stew.
nib: Hello. I am the King. I escaped. I bit a man.
c: Majesty.
nib: You don't have to. I only put it on because Grubb said I wouldn't.
s: Sit down, lad. Have some bread. Nobody's going to watch you eat.` },
    { in:`nib: That's him! That's the one who holds the pen!
v: There you are, little majesty. You have something of mine on your head.`,
      out:`nib: I could run. I'm good at it. I've been thinking about it all day.
r: Nobody would blame you.
nib: But he's giving everyone's houses away, and he's doing it with my name.
w: That's the trouble with a name. Once you've got one, you have to look after it.
nib: ...Can I hold a sword? A small one?` },
    { in:`v: Kneel, all of you. This is a coronation.
nib: No! I'm the king, and I say NO!`,
      out:`n: Vosk is beaten, but he has Nib by the collar, and a blade.
v: The crown, or the goblin. Quickly.
nib: You want it? Go and GET it!
n: The crown goes up, over Vosk, over everyone, and [captain] catches it without thinking. The hall goes silent. By a very old law, whoever wears it rules.
s: Oh, no.
c: I'm not wearing it. I'm only... holding it near my head.
tam: One decree, if it please you. The law allows it. Then we can all go home.
@decree
n: The crown goes back to Nib, who gives it to the baker, who gives it to a committee. Hats are free again. So is Tuesday.
nib: Can I still come to the tavern?
c: Majesty, there's a stool with your name on it.` } ],
  picks:{
    wagon:{ ask:'What happens to the tax wagon?', o:{
      a:{ label:'Rob it properly', fx:{ gold:50, hp:1.06 }, say:`r: We're rich! And we have so many hats.
n: Vosk doubles the guard on the coast road.` },
      b:{ label:'Give it back to the villages', fx:{ forts:0.6 }, say:`s: Thank you. I mean it.
n: By morning there are carpenters on the coast road, building you barricades and refusing to say why.` } } },
    letters:{ ask:'Do you trust the king?', o:{
      a:{ label:'Take the secret road', fx:{ hp:0.94 }, say:`c: We follow the duck.
n: The tunnel comes out behind Vosk's lines, exactly where the duck said.` },
      b:{ label:'Take the long way round', fx:{ gold:40 }, say:`c: I believe the letter. I don't believe the man who let it through.
n: The long road is dull, safe, and full of dropped royal silver.` } } },
    decree:{ ask:'What is your one decree?', text:['Tuesday counts double.','Nobody guards a door alone.','Goblins may also be bakers.'], o:{} } },
  finish:g=>{ g.keep=g.decree; },
  rumors:[['','"The King was in last night. Bit the barman, said sorry, tipped well."']] },

treaty: { foe:'goblins', dark:2, name:'The Wildwood Treaty', icon:'scroll', hook:'The horde has a legal claim to the land. The Watch signed it.',
  villain:{ name:'Oska Tallow', art:'goblins' },
  npcs:{ d:{ name:'Oska\'s daughter', art:'crest:goblins' }, off:{ name:'Crown officer', art:{ sp:'human', cls:['fighter'], look:NPC_LOOK('#e8b88a','#3a2a1c','short','#1f4f8a','#4a6a8a') } } },
  bosses:['Chief Hobb Quickthumb','Chief Marrow of the Snows','Chief Lantern-Eye','Chief Coalbiter','Chief Salt Nan','Chief Dry Tom','Chief Eel','Chief Glass Annie','Chief High Wen','Oska Tallow'],
  join:'n: Oska has found others the crown cheated. The [foe] have brought papers of their own.',
  so:['Twenty years ago the goblin clans fought beside the realm and were promised the Wildwood. They never got it. Oska Tallow carries the treaty, and one of the signatures is the Watch\'s.',
      'The realm\'s own copy of the treaty has the promise scratched out. Oska is owed, and she knows it. She means to sit in the capital until somebody signs.'],
  road:[
    { in:`v: I fought for this road before you could lift a sword. Ask your Watch what they paid me.
n: The horde does not burn the mill. It stops, and measures it.`,
      out:`r: This fell off one of the riders. It isn't a map.
c: Read it out.
r: "In thanks for blood given at the Citadel, the Wildwood, to the clans, for ever." Then thumbprints. Ten of them. Then a seal.
s: Whose seal?
r: ...Ours.` },
    { in:`b: I signed third! Third from the top! Look for a big thumb!
c: They keep telling us where to look.`,
      out:`s: My old captain never talked about the Citadel. I thought it was the battle that bothered them.
r: Maybe it was the part after.
c: One page doesn't make it true.
s: No. But you've folded it very carefully.` },
    { in:`v: Twenty winters I sent letters. Polite ones. I paid a priest to do the spelling.
c: Nobody told us about any letters.`,
      out:`r: Found them. Twenty letters, in the ruined post house. Nobody even broke the wax.
w: Read me the last one.
r: "To the Watch. I am getting old. I would like to see the trees again. Please advise."
c: Put them somewhere dry.` },
    { in:`v: That forge armed the men who drove us out. Go on in. Read the order book.
s: I don't like how sure she sounds.`,
      out:`n: The order book is where Oska said it would be. Four hundred spears, to clear the Wildwood. Signed for the crown. Countersigned by the Watch.
s: We held the pen.
c: Someone did. Twenty years ago.
s: It was our pen.
@order` },
    { in:`off: The crown sends its compliments, and two hundred men. Do try to keep up.
v: So they do read letters. They just needed the right one.`,
      out:`s: We hold the road. That's the job. It's a short job. I like that about it.
r: And if it's their road?
n: Nobody answers. [shield] stirs a stew that does not need it.
c: There was an old soldier at the barracks, when I was small. A goblin carried him two miles with an arrow in her leg. He never learned her name. He was sorry about that all his life.
n: [captain] puts a finger on the page, third line down. "Oska Tallow, who walks with a limp."
s: Oh, hells.` },
    { in:`n: There is smoke behind the goblin lines. The crown's men have set fire to the clans' winter grain.
v: You see? You see what it is worth, their paper?`,
      out:`n: [shield] puts everything down, picks up a bucket, and walks across the road.
r: Where are you going? That's the enemy!
s: That's a fire.
n: After a moment the goblins make room in the line. The buckets go hand to hand until dawn, and nobody says anything at all.` },
    { in:`v: They keep their copy down there, in the wet. I would like you to see it. I would like someone to.
c: And then?
v: Then we will fight. I did come all this way.`,
      out:`r: It's the same treaty. Same thumbs. But look, someone's scratched out the promise.
w: Not even neatly.
s: The clans have no grain now, and it's a long winter.
@grain` },
    { in:`v: I believed in that paper for twenty years. I am too old for another twenty.
c: It was real, Oska. I've seen both copies.
v: I know it was real, child. I was there.`,
      out:`c: If she'd only asked for what she's owed, I'd have walked in there beside her.
r: She did only ask. Twenty times.
s: So what do we do when we've won?
c: I've been trying not to think about winning.` },
    { in:`d: My mother says you put out our fire. She says it changes nothing. She said it twice.
v: Get back in line, girl.`,
      out:`s: She fights like someone who doesn't want to go home without it.
w: She hasn't got a home to go to. That's what the paper's for.
c: Tomorrow the witnesses speak at the Citadel. Old soldiers and old goblins, in the same room. Get them there alive.` },
    { in:`v: I will sit in that chair until somebody signs. You may try to move me.
c: I'm sorry it has to be this way round.
v: So am I. Mind your left.`,
      out:`n: Oska Tallow sits down on the steps, because the leg has finally had enough. She holds out the treaty. It has been folded so often that the light comes through.
v: Well, Warden. You have the pen now.
@sign` } ],
  picks:{
    order:{ ask:'What do you do with the order book?', o:{
      a:{ label:'Publish it', fx:{ gold:-35, hp:0.93 }, say:`c: Nail it up in every town. With the seal showing.
n: The crown stops your pay. Two whole clans pack up and go home, because somebody finally said it out loud.` },
      b:{ label:'Bury it for now', fx:{ gold:45, hp:1.06 }, say:`c: Not yet. If this comes out in the middle of a war, people die.
s: People are dying now.
n: The crown is grateful, and sends gold. Word reaches Oska anyway.` } } },
    grain:{ ask:'The clans are starving. Do you share?', o:{
      a:{ label:'Feed them', fx:{ gold:-40, lives:3 }, say:`s: I'll drive the cart.
n: In the morning there is a small carved thumb on your supply chest. The clans will let some of your people pass.` },
      b:{ label:'Send them back to Oska', fx:{ gold:20, hp:1.06 }, say:`c: We can't feed both sides of a war.
n: Hungry soldiers fight hard. You will meet them again.` } } },
    sign:{ ask:'Do you sign the treaty?', o:{
      a:{ label:'Sign it', say:`n: [captain] signs. The pen scratches in the quiet. Oska reads the name, then reads it again, and folds the page one last time.
v: Twenty years. You people do take your time.
s: Let me help you up. It's two miles to the gate, and I hear I owe someone a carry.
n: That spring there are goblin banners in the Wildwood, and a great deal of very bad singing.` },
      b:{ label:'Refuse', say:`c: I can't give away the Wildwood. There are people living there now.
v: There were people living there then.
n: Her daughter picks up the page, folds it small, and tucks it into her belt.
d: I'll see you in twenty years.` } } } },
  finish:()=>{}, rumors:[['sign=a','"Goblin banners in the Wildwood now. Best jam in the realm, too."'],['sign=b','"Oska\'s girl was in. Paid in full, drank nothing, and counted the years on her fingers."']] },

foundling: { foe:'goblins', dark:3, name:'The Foundling', icon:'fire', hook:'The warlord grew up in the Watch, one bunk from you.',
  villain:{ name:'Wick', art:'goblins' }, npcs:{ old:{ name:'The old commander', art:{ sp:'dwarf', cls:['fighter'], look:NPC_LOOK('#d9a066','#c8c8c8','braids','#4a4a5a','#5a5a5a') } } },
  bosses:['Harl the Unclaimed','Sister Knock','Bent Tobias','The Twins','Shoreless Jon','Mags No-Name','Deepwater Pell','Little Ox','Vane of the Ledge','Wick'],
  join:'n: Wick takes in anyone who was ever shut out. Tonight the [foe] sit at his fire.',
  so:['The Watch once found a hobgoblin baby in the snow and named him Wick. He grew up beside [captain], and vanished the night Frostpeak burned. Now he leads the horde, and he knows every drill you know.',
      'On the night of the fire the gates were shut with Wick still outside, because the old commander would not open them for a hobgoblin. [captain] heard him knocking.'],
  road:[
    { in:`v: Still guarding the left side first? They never did teach you anything new.
n: The horde moves in ranks. It wheels on a whistle. It is your whistle.`,
      out:`s: They went for the weak side. Every single time. As if they'd read the manual.
r: Their orders aren't even signed. Look. Just a little drawing. A candle.
n: [captain] takes the page, and does not give it back.
c: Get some sleep. All of you.` },
    { in:`n: Frostpeak barracks is a black shell. One bunk still stands, with two names cut into the post.
v: You kept the bunk. I didn't think anyone would keep the bunk.`,
      out:`r: Two names. One's yours. Who's Wick?
c: The Watch found a baby in the snow, up by the pass. A hobgoblin. The cook wouldn't leave him there. He had the bunk by mine for ten years.
s: Had?
c: He was afraid of the dark. So we saved him the candle ends. That's all the name ever meant.` },
    { in:`v: Third bell, change the watch. Fourth bell, check the ford. You see, I still do the rounds.
c: Wick. That's enough.
v: Oh, you do remember.`,
      out:`s: You knew it was him. From the first day.
c: From the candle.
s: You might have said.
c: I might have. I was hoping to be wrong. I've been hoping it since the pass burned.` },
    { in:`v: You always did drop back to the bridge. Come out and meet me on it.
s: Don't you dare.`,
      out:`n: High cut, low cut, turn. [captain] knows the third stroke before it comes. They learned it together, in a cold yard, with sticks.
n: Wick rolls off the bind and comes up laughing, and there it is: the left side, open by a hand's width. He has dropped that elbow since he was seven.
c: Elbow.
n: The laughter goes out of his face. For one breath he is a boy in a borrowed coat.
v: No blades, then. You and me, tomorrow night. Just to talk.
@meet` },
    { in:`(meet=a) v: You came without a sword. You always were an idiot. I'll go easy on the first wave.
(meet=b) v: I waited. I had them cook and everything.
b: He took me in when the sea spat me out. Who did you ever take in?`,
      out:`r: The prisoners won't say a word against him. One of them was thrown out for a stutter. One for a bad eye.
w: He's collecting them. Everyone who ever had a door shut on them.
s: And what door was shut on him?
n: [captain] gets up and checks a lock that is already locked.` },
    { in:`v: Ask your Captain about the gate. Go on. I'll wait.
s: What gate?`,
      out:`r: "What gate?" It's not a hard question.
c: There was a fire. The gates were shut.
r: And he was inside?
n: The fire pops. It is some time before anyone notices that [captain] has gone to stand the first watch, and the second, and the third.` },
    { in:`old: I would give the same order today. You do not open a gate for one of them.
v: There he is. Hello, sir. Do you know, you taught me everything.`,
      out:`c: He was outside. When the gates were shut, he was still outside.
n: Only [shield] is awake to hear it.
c: He knocked. I was on the other side of the door. The commander told me to keep quiet, so I kept quiet. He knocked for a long time.
s: How old were you?
c: Old enough to lift the bar.
@truth` },
    { in:`(truth=a) v: You told them. I didn't think you would. ...It doesn't change the plan.
(truth=b) v: They don't know? Oh, that's sad. Listen, all of you! Ask who heard me knock!
v: Every gate the Watch owns. Off the hinges. Then nobody can shut one.`,
      out:`(truth=b) r: You let us call him a monster. For a hundred miles.
(truth=b) c: Yes.
(truth=b) s: I knew. I should have said it for you. That's on me.
(truth=a) r: I don't think he wants to win. I think he wants somebody to answer.
(truth=a) c: So do I.
w: He's heading for the school. The Watch's foundlings. It's the last gate left.` },
    { in:`n: In the middle of the storm a horn sounds, and the horde stops dead. There are children on the road.
v: Nobody moves until they're across. NOBODY MOVES.`,
      out:`r: He called it off. He was winning, and he called it off, and he stood in the road till the last one was over.
s: I'd have followed that. If he'd come to my village first, I would have followed him.
c: I know. So would I. I had ten years' head start.` },
    { in:`v: Last gate. Are you going to keep quiet for this one too?
c: No. I'm going to knock some sense into you, and then I'm going to open it.`,
      out:`n: Wick is on his knees in the snow, outside a closed gate. He looks up at it, and he does not knock.
n: [captain] walks past him, puts both hands under the bar, and lifts. It is not even heavy. That is the worst part.
c: It's open. It's open, Wick. I'm sorry it took me so long.
(truth=a) v: ...Is it still the same bunk?
(truth=a) s: Same bunk. We'll need a longer blanket.
(truth=a) n: He comes in stamping the snow off his boots, as if he had only been out to check the ford. Somebody has left a candle lit.
(truth=b) n: Wick looks through the open gate for a long time. At the yard. At the window.
(truth=b) v: It's a good gate. You should leave it like that.
(truth=b) n: He goes back into the snow. But the candle is gone from the window, and there is a light on the pass that night, and the next.` } ],
  picks:{
    meet:{ ask:'Do you meet Wick, unarmed?', o:{
      a:{ label:'Go, and leave the sword', fx:{ lives:-2, hp:0.92 }, say:`n: They share a loaf on the bridge. They talk about the cook, and a dog they both remember. Nobody mentions the gate.
v: I'm going to take the coast next. I'm telling you because you brought bread.` },
      b:{ label:'Refuse', fx:{ gold:35, hp:1.06 }, say:`c: I can't. If I sit down with him I won't get up again.
n: Across the river a fire burns until morning, with one person beside it. Then the orders go out, and they are not kind.` } } },
    truth:{ ask:'Does [captain] tell the others?', o:{
      a:{ label:'Tell them everything', fx:{ gold:-25, lives:3 }, say:`n: It takes four sentences. Nobody shouts. That would have been easier.
r: You were a child.
c: So was he.
n: In the morning everyone is still there. [captain] had not been sure of that.` },
      b:{ label:'Keep it quiet', fx:{ gold:25 }, say:`c: They need to trust me. Just until it's over.
s: That's what the commander thought.` } } } },
  finish:()=>{}, rumors:[['truth=a','"Big hobgoblin on the Watch now. Checks the ford at fourth bell. Leaves a candle in the window."'],['!truth=a','"There\'s a light up on the pass at night. The Watch leaves the gate open for it."']] },

// ---------------------------------------------------------------- undead: grief and dread
rollcall: { foe:'undead', dark:4, name:'The Last Roll Call', icon:'book', hook:'The first Warden died at her post. She is still holding it.',
  villain:{ name:'Edda Marrok', art:'undead' }, npcs:{},
  bosses:['Warden Ashby of the Grove','Warden Corr of the Pass','Warden Lisle of the Moor','Warden Brandt of the Forge','Warden Teague of the Coast','Warden Amari of the Dunes','Warden Sorrel of the Temple','Warden Quist of the Hollow','Warden Hale of the Spire','Edda Marrok, First Warden'],
  join:'n: Edda\'s oath calls up whoever once fought on this road. The [foe] have come to stand their turn.',
  so:['Edda Marrok was the first Warden. She swore to hold the road until she was relieved, and died before anyone came. Every dusk she reads the roll of her Watch, and the dead answer. She thinks you are the invaders.',
      'Relief was sent, three hundred years ago, and turned back at the ford. The Watch wrote Edda off and never told anyone. Now she reads out your heroes\' names, one each night.'],
  road:[
    { in:`v: Halt. This road is held. Go back to whoever sent you, and tell them we are still here.
n: The dead do not howl. They dress their ranks, and wait for the order.`,
      out:`r: They saluted. When that big one went down, they all stopped and saluted.
s: That's our salute. Hand to the collar. We only do it for our own.
c: Look at the buckle. That's a Watch buckle.
r: It's three hundred years old.` },
    { in:`b: The pass is held. By whose authority do you come?
c: By the Watch's.
b: Then you are a liar. We are the Watch.`,
      out:`s: Warden Corr. There's a statue at the academy. I used to eat my lunch under it.
r: What did it say on the statue?
s: "Held the pass until relieved."
n: Nobody can think who it was that relieved him.` },
    { in:`n: Dusk on the Moor. Far away, a woman's voice is reading a list of names. After every name, something answers.
v: Ashby. Corr. Lisle. Lisle?`,
      out:`r: She read four hundred names. I counted. I couldn't stop counting.
w: And they all answered?
r: Every one. She waited for each. As if she had all night.
n: There is frost on the inside of the tents in the morning.` },
    { in:`v: They have broken Lisle and Corr. Close up. Close up. We hold.
c: She thinks she's the last thing between us and the realm.`,
      out:`n: The roll begins at dusk, as always. It ends differently.
v: ...Brandt. Teague. [shield].
n: The silence after the name goes on and on. She is waiting for an answer.
s: That's me. That's my name. How does she have my name?
@answer` },
    { in:`(answer=a) v: There is a voice missing from the wall. I heard it. It is close.
(answer=b) v: Absent without leave. Mark it down.
b: The tide is the only thing that has relieved me in three hundred years.`,
      out:`s: Woke up with frost on my hands. Doesn't hurt. That's what bothers me.
(multi=y) r: She read out [sworn] last night. And [second], straight after.
(multi=y) w: Two names, one bed. We both woke up.
(multi=n) r: She read out [sworn] last night.
(multi=n) w: I heard. I put my head under the blanket, like a child.
c: Nobody answers her. Whatever she asks, nobody answers.` },
    { in:`v: [recruit]. That is a new hand. Somebody show them where the blankets are.
r: ...She sounded kind.`,
      out:`r: I've been in the old records. Relief was sent. A whole company. They got as far as the ford.
c: And?
r: Someone decided the road was already lost. So they went home. There's a note about not telling the families twice.
s: They wrote her off. She's been waiting for people who were a day's march away.` },
    { in:`n: The watch-book of the temple is still on its stand, above the waterline. The hand is Edda's.
v: The road is quiet, so they will make good time.`,
      out:`r: "Fourteenth. Seven on the wall. Relief is promised by the new moon." Then, "New moon. Four."
r: "Second of Frostfall. I am on the wall. No sign yet. The ferrymen say snow at the ford, which would explain it."
n: There are a great many pages after that. The writing does not change, but the ink does. It goes brown, and then it goes a colour that is not ink.
s: Close it. Gently.
@wall` },
    { in:`v: Quist, take the left. Quist? ...I had forgotten. Quist is dead. Take the left anyway.
c: She knows. Some part of her knows.`,
      out:`c: We've put her down twice now, and she gets up. The oath won't let her fall.
w: Then it's no good fighting her.
c: No. What did she swear, exactly?
r: "To hold until relieved."
n: [captain] says it over again, quietly, as if it were a door and there might be a handle somewhere.` },
    { in:`v: I have read them all now. All but one. It is a short list, Captain.
c: I know. I've been listening for it.`,
      out:`s: You're the only one she hasn't called.
c: She's saving it. A good officer reads the commander last.
s: What are you going to do?
c: What somebody should have done three hundred years ago. Is my collar straight?` },
    { in:`v: Last roll. Stand up straight, all of you. They may come tonight.
c: They're here, Warden. They came.`,
      out:`n: At the gates of the Citadel, Edda Marrok opens the book and reads the roll for the last time. Nobody answers. Her dead are all lying down.
v: Is there no one? Is there no one on the wall?
*hall
n: The first Warden looks along the line, at all those faces, and goes down on one knee as though a string had been cut.
c: Warden Marrok. I have the watch. I relieve you.
n: Her hand comes up to her collar. It is a perfect salute.
v: I stand relieved.
n: All down the long road, in ten different regions, the dead lie down at their posts and sleep.` } ],
  picks:{
    answer:{ ask:'Edda is waiting. Does [shield] answer?', o:{
      a:{ label:'"Present."', fx:{ hp:0.93, lives:-1 }, say:`s: Present.
n: Out in the dark something lets go of a breath it has held for a very long time. The dead stand easy. But she knows where you are now.` },
      b:{ label:'Stay silent', fx:{ gold:30 }, say:`n: [shield] bites down on it. It is the hardest thing in the world not to answer to your name.
v: Absent, then.
n: She sounds sorry.` } } },
    wall:{ ask:'What do you do with the truth?', o:{
      a:{ label:'Carve their names on the wall', fx:{ gold:-45, hp:0.92 }, say:`n: Four hundred names. It takes every mason in the valley, and [shield] cuts the last one by hand.
n: That night some of the dead come to look. They find themselves, and they go home.` },
      b:{ label:'Keep the shame quiet', fx:{ gold:40, hp:1.05 }, say:`c: The Watch is all that's holding this realm together. Not now.
r: That's what the note said. More or less.` } } } },
  finish:()=>{ P.roster['tale:edda']={ name:'Edda Marrok', sp:'human', cls:['fighter'], look:NPC_LOOK('#e8c39e','#d8d4cc','long','#1f4f8a','#5a8aa8'), phase:G.phase, renown:1000 }; },
  rumors:[['','"They read the roll at dusk now, up at the Watch. Edda Marrok\'s name comes first. Everybody answers."']] },

nights: { foe:'undead', dark:5, name:'Ten Nights', icon:'hourglass', hook:'A dead king steals daylight. Your lantern burns memories.',
  villain:{ name:'King Aldous Vane', art:'undead' }, npcs:{},
  bosses:['Sir Osric, Keeper of Six Bells','Dame Hollis, Keeper of Seven','Sir Penn, Keeper of Eight','Dame Ruth, Keeper of Nine','Sir Cole, Keeper of Ten','Dame Iris, Keeper of Eleven','Sir Wynn, Keeper of Noon','Dame Alder, Keeper of One','Sir Lorne, Keeper of Two','King Aldous Vane'],
  join:'n: Aldous pays his soldiers in stolen daylight. The [foe] have come to warm their hands.',
  so:['King Aldous died one hour before his rescuers came. He is stealing daylight to live that hour again. Your party carries the last lantern lit from a true dawn, and it burns only memories.',
      'A hero has given up a memory to keep the lantern lit. The nights are longer now. After the tenth there will be no morning.'],
  road:[
    { in:`v: You have so many mornings. I am only asking for one hour.
n: The sun came up late today. Nobody in the village will talk about it.`,
      out:`r: It should be light by now.
s: It'll be light when it's light.
c: The shrine-keeper gave us this. Lit from the last true dawn. She said keep it burning, and don't ask it for anything.
r: What does it burn? There's no oil in it.
c: She wouldn't say.` },
    { in:`n: Two hours of grey, and then the dark again. The lantern makes a small gold room in the snow.
b: Seven bells, all mine. Do you want to hear them ring?`,
      out:`n: Somebody starts a song, because nobody can bear the quiet.
w: Bank the fire and bar the door. There's one more mile, there's always more.
s: And who'll be there when the mile is done?
r: All of us, love, or none, or none.
c: Who wrote that?
r: I did. On a flour sack. I've been unbearable about it ever since.` },
    { in:`v: I could see their banners from the tower. Did you know that? One hour. I could count the horses.
c: He's not raving. He's grieving.`,
      out:`r: So he died with help on the way. Close enough to see.
s: That'd do it.
c: Every day he takes a little more. He's saving up to live that hour again.
r: And when he's got enough?
c: Then there's one good hour, for one man. And nothing after it, for anybody.` },
    { in:`n: Even the forge-light looks thin. The lantern gutters, catches, and gutters again.
v: It is going out, isn't it? They always do.`,
      out:`n: The flame is the size of a fingernail. [recruit] cups both hands round it and says, without meaning to, "Remember the harvest fair?"
n: The flame leaps up. It is beautiful. It is bright as noon.
r: Remember... what was I saying?
c: Oh, no.
s: That's what it burns.
n: Someone will have to feed it, properly, if it is going to last to the sea.
@first` },
    { in:`n: The tide comes in black. The sun is a red line, and then it is not there.
v: You gave it something. I felt it. Did it hurt? They say it doesn't hurt.`,
      out:`n: [burnt] tells a joke at supper. It is a good joke. It is about a day that everyone here was there for, and [burnt] tells it as if it had happened to a stranger.
n: Nobody laughs quite quickly enough.
b1: What? What did I say?
s: Nothing. It's a good one. Tell it again.
n: Later, [shield] borrows a pencil, and starts writing things down.` },
    { in:`b: Eleven bells. This is the hour when the king's little girl used to wake.
c: He had a daughter?
b: He had an hour with her. That is the one he wants.`,
      out:`r: That's why the relief came so late. It's in the song they sing about him. She was with them. She was riding out to him.
w: So she saw it. She was an hour away, and she saw.
c: Don't feel sorry for him.
w: Don't you?
c: I didn't say that.` },
    { in:`v: Noon. I have noon now. You cannot imagine how warm it is.
n: Down in the drowned hall the lantern is a blue bead, no bigger than a tear.`,
      out:`s: It's going again.
r: I'll do it. I've got loads. I was a very memorable child.
c: No. We talk about it first.
@second` },
    { in:`n: The crystals ring in the dark. By the lantern you can see each other, and not much else.
v: Three more bells. Then I will be out of your way for ever.`,
      out:`w: Bank the fire and bar the door. There's one more mile...
(second=a) n: They all come in on the last line, as they have at every camp since the Wildwood. All but [recruit].
(second=a) r: That's nice. Did you make it up?
(second=a) n: [sworn]'s mouth stays open a moment.
(second=a) w: No. A friend did. Budge over, and I'll teach you.
(second=b) n: They all come in on the last line. In the dark, you can hear exactly who is still there.
(second=b) s: Everyone sing. Keep singing. That way I'll know if one of you stops.` },
    { in:`n: It is noon on Stormspire, and there are stars.
v: I can hear the horses. Listen. Can you hear the horses?`,
      out:`n: One by one, by lantern light, they tell each other everything. So that somebody else will have it, if it has to go.
*deeds
s: Got it. I've got it all. Next.
c: You've filled the whole book.
s: Then I'll write smaller.` },
    { in:`v: The tenth night. All my hours in a row. Stand aside, and let me have it.
c: You'd burn every tomorrow there is for one yesterday.
v: Yes. Wouldn't you?`,
      out:`n: [captain] looks at the lantern, and at the book in [shield]'s coat, and throws.
n: The glass breaks at the king's feet. Every hour he ever stole comes loose at once: ten thousand mornings, all of them gold.
v: Oh. Oh, look at it.
n: The sun comes up. It is an ordinary one, a little cloudy. Aldous Vane watches it all the way over the hill, and then there is only a crown on the step.
b1: It's morning. ...I still can't remember.
n: No. It doesn't come back by itself. So [shield] opens the book, and clears a dry throat, and begins to read.
n: It takes all day. One detail in each is slightly wrong. Nobody mentions it.` } ],
  picks:{
    first:{ ask:'Who gives a memory to the flame?', hero:true, memory:true, fx:{ lives:2 }, say:`n: It does not hurt. That is the worst thing about it. A page goes blank, and the light comes up golden to the tent walls.
b1: Is that it? I don't feel any different.
n: Nobody can quite look at [burnt].` , o:{} },
    second:{ ask:'The flame is dying again.', o:{
      a:{ label:'[recruit] gives a song', fx:{ lives:2, range:1.04 }, say:`r: It's only one thing. I've picked something small.
n: The light comes back. [recruit] looks pleased, and hums something, and stops, and frowns.`, act:g=>burnMemory(castHero('recruit')) },
      b:{ label:'Nobody else pays. March in the dark', fx:{ range:0.93, n:3, gold:30 }, say:`c: We go on with what we have. I'll walk in front.
n: The gold room shrinks until it only just covers everyone, if they walk close. They walk close.` } } } },
  finish:(g)=>{ for(const t of S.towers) for(const d of t.deeds||[]) if(d.burn) d.by=(G.story.c?.shield&&S.towers.find(o=>o.uid===G.story.c.shield&&o!==t)||S.towers.find(o=>o!==t))?.look.name||'a friend'; },
  rumors:[['','"Bank the fire and bar the door... Everyone sings it now. Nobody\'s sure who wrote it. Somebody\'s always sure."']] },

welcome: { foe:'undead', dark:6, name:'The Welcome Dead', icon:'mug', hook:'The dead come home politely. Their families open the door.',
  villain:{ name:'Ilsabet Corr', art:{ sp:'human', cls:['cleric'], look:NPC_LOOK('#d8d2cc','#e8e4dc','long','#3a4a4a','#9fd8e8') } },
  npcs:{ l:{ lost:true }, vil:{ name:'A villager', art:{ sp:'halfling', cls:[], look:NPC_LOOK('#e8b88a','#8a5a2c','short','#6a4a2a','#5a3a1e') } } },
  bosses:['The Miller\'s Husband','The Captain\'s Daughter','Old Doctor Finch','The Smith\'s Two Sons','The Lighthouse Keeper','Grandmother Sand','The Drowned Choir','The Boy with the Kite','The Bride of Stormspire','Ilsabet Corr'],
  join:'n: Ilsabet has brought back someone they loved, too. The [foe] march to keep them.',
  so:['Ilsabet Corr is bringing the dead home. They are kind, they remember everything, and the towns do not want them gone. But every returned soul lives on years taken from the family that let it in.',
      'Somebody [captain] lost has walked into camp. [captain]\'s hair is turning grey.'],
  road:[
    { in:`v: You have buried people too. Tell me honestly that you would not open the door.
n: The dead come down the forest road in their good clothes. They wipe their feet.`,
      out:`vil: Please. Please don't. He only came home on Sunday.
s: Ma'am, he's dead.
vil: I know he's dead! I sat with him! Do you think I don't know that?
n: She stands there with her apron in her hands. Behind her, on the table, there are two plates.` },
    { in:`b: Father says I mustn't be late for supper.
s: I don't want to do this one.
n: Nobody does.`,
      out:`r: They remember everything. The one at the ford told his wife where he'd left the good scissors.
s: And if it was yours at the door? Whoever it was?
n: [captain] looks into the fire for a while.
@who
c: It was a long time ago.
n: It is not said like something that was a long time ago.` },
    { in:`v: I lost a whole village to the fever. Ninety-one. I held every hand. And I thought: no. Not again. Not anybody.
c: She means it. She isn't lying.`,
      out:`r: Has anyone else noticed how old everyone is?
w: The woman at the last farm said she was thirty.
r: That's what I mean.
n: You think of her hands on the gate, spotted and thin. You think of how pleased she looked.` },
    { in:`v: They are fed. They are warm. They are home. What exactly do you want to save them from?
s: I'd like to know what they're fed on.`,
      out:`n: In the smith's house the two dead sons are laughing at the table. Their little sister is asleep by the fire. She is six. Her hair is white.
r: It's years. They live on years. They take them from whoever let them in.
s: And the youngest have the most to give.
c: Do they know? The dead ones? Do they know what they're doing?
n: One of the sons has seen you looking. He has stopped laughing.
@tell` },
    { in:`b: I kept the light for forty years. My wife still waves from the window. Let me go up and wave back.
c: ...Go on. We'll wait for you to come down.`,
      out:`n: Somebody is walking up the beach toward the camp, slowly, with their shoes in their hand.
s: Stay back. I mean it. Who's there?
l: Don't be silly. I've come to see [captain].
n: [captain] has already dropped the sword.` },
    { in:`l: You've stopped taking honey.
c: I lost the taste for it.
v: You see? It is not such a terrible thing.`,
      out:`l: Your friends are very kind. They look at me the way one looks at a bill.
n: [captain] laughs, too loudly. It is exactly what they would have said. That is the worst of it.
n: [recruit] talks brightly about the weather. Everyone has seen it, and everyone has agreed not to say it. [captain] has gone grey at the temples since the coast.` },
    { in:`n: The Drowned Choir sings every evening, and the whole town goes down to the water to listen. They go down slowly now. They use sticks.
v: Listen to that, and tell me I was wrong.`,
      out:`w: I'm going to say it, since nobody else will. It's killing you.
c: I know.
w: You know?
c: I can count, [sworn]. I've been counting since the beach.
l: ...I didn't. I didn't know. I thought you were only tired.
@bye` },
    { in:`n: The people of the hollow have taken up spades and kitchen knives. They stand in front of their dead, and they will not move.
v: I did not ask them to. They love them. That is all.`,
      out:`s: I had to push an old man over today. He weighed nothing at all. He was younger than me.
(bye=b) l: You should sleep. I'll sit up.
(bye=b) n: They sit up together instead. In the morning there is no colour left in [captain]'s hair.
(bye=a) r: Do you ever wish you hadn't? Said goodbye?
(bye=a) c: Every hour. Go to sleep.` },
    { in:`b: Is it raining? It was raining on the day. I had flowers.
v: I am so tired. Isn't it strange? I never seem to sleep.`,
      out:`r: I got close to Ilsabet today. Close enough to hear. There's no breath. She talks, and there's no breath.
w: She's given it all away. Every year she had.
c: When?
w: Days ago. I don't think she's noticed.` },
    { in:`v: Put down the sword, and I will give them back to you. Not for a season. For ever.
c: ...
v: You need only not say no.`,
      out:`n: [captain] does not say no. [captain] does not say anything.
l: Then I will.
(bye=a) n: They are standing at the edge of the light, the way they looked on the day you said goodbye. They have come a long way to say it again.
l: Let go of my hand, love. There. It's only a hand.
v: But I saved them. I saved all of them. I held... whose hand is this?
s: It's yours, ma'am. Sit down. You've done enough.
n: Ilsabet looks at her own still fingers, and understands, and closes her eyes.
n: All along the road chairs are suddenly empty. People come out of their houses and look at you. There is no cheering.
n: That night there is one place too many at the table, and nobody clears it. They all sit down around it. After a while, [captain] reaches for the honey.` } ],
  picks:{
    who:{ ask:'Who did [captain] lose?', o:{ a:{ label:'A mother', lost:'mother' }, b:{ label:'A brother', lost:'brother' }, c:{ label:'An old teacher', lost:'teacher' }, d:{ label:'A sweetheart', lost:'sweetheart' } } },
    tell:{ ask:'Who do you tell?', o:{
      a:{ label:'Tell the whole town', fx:{ forts:1.3, hp:0.94 }, say:`n: Some of them put out their dead that night, and weep, and bar the door. Some of them bar the door to you.` },
      b:{ label:'Tell only the elders', fx:{ gold:35, hp:1.05 }, say:`n: The elders thank you, and pay you, and say they will choose the right moment. Three more doors are opened before the week is out.` } } },
    bye:{ ask:'Do you say goodbye now?', o:{
      a:{ label:'Say goodbye', fx:{ hp:0.95 }, say:`l: That's right. That's my brave one.
n: They walk back into the water, shoes in hand. [captain] stands there until the tide has taken the footprints too.`, act:(g,t)=>{ if(t) delete t.mark; } },
      b:{ label:'Just until it\'s over', fx:{ lives:3, n:3 }, say:`c: Three more. Only until it's over. Please.
l: ...Only until it's over.
n: They mend the camp's cloaks by firelight, and keep the watch while others sleep. [captain]'s hands have begun to shake.`, act:(g,t)=>{ if(t) t.mark='aged'; } } } } },
  finish:(g,c)=>{ if(c.captain) delete c.captain.mark; },
  rumors:[['','"They keep a place empty at the long table now. Don\'t sit there. Nobody\'ll stop you. Just don\'t."']] },

// ---------------------------------------------------------------- dragons: the darkest road
hatchling: { foe:'dragonkin', dark:7, name:'The Hatchling', icon:'orb', hook:'You are raising a dragon. The cult shows what it could become.',
  villain:{ name:'Mother Sear', art:{ sp:'human', cls:['sorcerer'], look:NPC_LOOK('#c98a5e','#2b2118','long','#8a1f1a','#e87030') } },
  npcs:{ pet:{ pet:true, art:'crest:dragonkin' }, kar:{ name:'Karrath', art:'dragonkin' } },
  bosses:['Cinder, from the Pit','Scab, from the Pit','Hush, from the Pit','Rivet, from the Pit','Gull, from the Pit','Thorn, from the Pit','Eel, from the Pit','Splinter, from the Pit','Tatter, from the Pit','Karrath the Red'],
  join:'n: Mother Sear has put a price on the hatchling. The [foe] have come to collect.',
  so:['You carry an egg out of a burning cult wagon. Mother Sear raised its brothers and sisters in a pit and fed them only after they fought. In the Emberforge it hatched, and looked at one of your heroes.',
      'The hatchling learns by watching, and what it watches is you, killing things. A shepherd is missing. In the Drowned Temple you found the pit, and the little collars.'],
  road:[
    { in:`v: Keep it, then. Feed it. Love it. In a month you will be asking me where I buy the chains.
n: There is a cult wagon burning on the road, and something in it is warm in a way that fire is not.`,
      out:`r: It's an egg. I just picked it up. I didn't think.
s: Put it back.
r: Back where? It was in a cage, [shield]. Somebody put an egg in a cage.
c: ...Wrap it in something.` },
    { in:`b: Hhhh. Sister. Give. Give sister.
c: Did that dragon just speak?
v: I taught it four words. It earned them.`,
      out:`s: It had scars under the wings. Old ones, all in rows. Somebody did that with a ruler, near enough.
r: The egg moved. While you were fighting. I think it could hear.
c: Keep it by the fire.
r: I have been keeping it in my shirt.` },
    { in:`n: The cult hunts by scent. The ward stones hum around your camp, and one by one they are going quiet.
b: ...
r: Why doesn't that one make any noise?
v: It learned not to.`,
      out:`c: How many did she have? In this pit?
r: The prisoner said ten hatched. She put them in the dark, and she only fed the one that won.
s: And the egg?
r: Was going to be number eleven.
n: Nobody says anything about putting it back.` },
    { in:`n: The heat of the forge comes up through the floor. In [recruit]'s pack, something goes tick. Tick.
v: Oh, it's time! How lovely. Whoever it sees first, it will never stop trying to please.`,
      out:`n: It happens in the middle of the fighting. The shell splits. Something wet and red and furious falls out onto the hot stones, and sneezes a spark, and opens its eyes.
@first
g: Hello. Hello, you. Oh, you're so small.
n: It climbs up inside the cloak, turns round twice, and goes to sleep on a beating heart.` },
    { in:`n: [pet] steals a fish. [pet] steals a boot. [pet] jumps off a sea cliff, flaps twice, and lands on [shield].
v: Enjoy this part. It is short.`,
      out:`s: It's in my bedroll again.
g: It likes you.
s: It's got my boot.
g: It likes you a lot.
n: Later, when they think nobody is looking, [shield] gives it the other boot.` },
    { in:`n: When you raise a shield, [pet] raises a wing. When you strike, [pet] strikes the sand.
v: It is watching you work, dear. What do you suppose it is learning?`,
      out:`n: [pet] comes back at dawn, very pleased, and lays something at [guard]'s feet, the way a cat would. It is a shepherd's hat.
r: Where's the shepherd?
n: There is blood on its mouth. It looks up, waiting to be told that it did well. It did exactly what it has seen you do.
g: ...Come here. Come here. It's not your fault. Come here.` },
    { in:`n: Under the temple there is a pit. The collars hang on the wall in order of size.
b: This place. No. No. Not this place.
v: Every one of them walked in on its own four feet. Hunger is such a good teacher.`,
      out:`n: The smallest collar would fit round [guard]'s wrist. [pet] sniffs it, and gets behind the nearest leg, and will not come out.
s: I liked that shepherd. I bought cheese from him. I'm only going to say this once. We can't let it wander about at night.
g: You want to chain it. In here. In front of that wall.
s: I want nobody else's hat.
@chain` },
    { in:`(chain=a) n: [pet] doesn't bring anyone boots now. It lies at the end of the chain and watches the road.
(chain=b) n: [pet] walks at [guard]'s heel, very carefully, as if it might break something by being there.
kar: SEAR SAYS YOU TOOK THE LITTLE ONE.`,
      out:`r: That was her. Karrath. She was over us the whole night. She could have burned the camp.
c: Why didn't she?
r: She was sniffing. Like she was trying to remember something.
g: She was listening to it purr.` },
    { in:`kar: GIVE IT TO ME. IT IS EASIER IF YOU ARE THE STRONG ONE. I WILL TEACH IT.
g: She thinks she's being kind.`,
      out:`n: [captain] had the opening. Everyone saw it. The blade was up, and Karrath was not turning to bite. She was pulling her head down against her shoulder, making herself small.
c: She was waiting for it. She knew how to stand for it. She's done it so often that she knows how to stand.
n: [pet] had run to her then, right across the field, and pressed its head against her side. And Karrath, who had never once been touched except to be hurt, set fire to the whole hill in fright.` },
    { in:`v: Burn it, Karrath. Then you may eat.
kar: ...
v: Karrath.
g: You don't have to. Do you hear me? You don't have to do what she says.`,
      out:`n: She falls across the steps of the Citadel, and it takes a long time. The collar went on when she was small. Nobody ever loosened it. It has grown into her neck, and it will not come off.
n: Then she does something odd. She drags herself round, and puts her great ruined head in [guard]'s lap. She has seen the little one do it. She wanted to know what it was like.
kar: THIS?
g: Yes. This. That's all it is. You're all right. Close your eyes.
n: [guard] does it quickly, and well, and then sits there for some time.
v: What a waste. Well. There's still the other one.
n: [pet] turns round.
(chain=b) n: It looks at Mother Sear. It looks at [guard]. And then it does the hardest thing any of them has ever seen a dragon do, and walks away from her.
(chain=b) c: Take her. Alive. It's better than we are, so let's keep up.
(chain=a) n: It does not look at [guard]. It does not look at anyone. It is over very fast, and there is nothing left on the step but a scorch mark in the shape of a woman.
(chain=a) g: ...I taught it that.
n: You take the last little one home. It sleeps by the tavern fire.
(chain=a) n: It never again lets a hand come near its neck.` } ],
  picks:{
    first:{ ask:'Who does it see first?', hero:true, guard:true, name:['Ember','Biscuit','Sprat','Clinker'], o:{} },
    chain:{ ask:'Do you chain [pet] at night?', o:{
      a:{ label:'Chain it', fx:{ lives:4, n:3 }, say:`n: It does not fight. It thinks it is a game until the lock clicks.
n: It cries for two nights. On the third it stops, which is worse.` },
      b:{ label:'Leave it free, and trust it', fx:{ breath:1, n:3, forts:1.25 }, say:`g: You stay with me. Every night. We don't do that. Do you understand? We don't do that.
n: It puts its head in [guard]'s lap. You can't tell what it understands. The towns hear about the shepherd, and prices go up.` } } } },
  finish:g=>{ g.keep=g.pet; }, rumors:[['chain=b','"Mind the little dragon. It\'ll have your boot, but it brings it back."'],['!chain=b','"Mind the little dragon. Friendly enough. Just don\'t touch its neck."']] },

tithe: { foe:'dragonkin', dark:8, name:'The Ash Tithe', icon:'coin', hook:'Each town gives a tenth of its people to a dragon no one has seen.',
  villain:{ name:'Corvane Pell', art:{ sp:'human', cls:['wizard'], look:NPC_LOOK('#efd3b5','#4a4a4a','short','#3a3a4a','#6a7a8a') } },
  npcs:{ eld:{ name:'The reeve of Millbrook', art:{ sp:'human', cls:[], look:NPC_LOOK('#d9a878','#b0aca4','short','#7a5a2a','#5a4a3a') } } },
  bosses:['First Collector','Second Collector','Third Collector','Fourth Collector','Fifth Collector','Sixth Collector','Seventh Collector','Eighth Collector','Ninth Collector','Scathe\'s Last Child'],
  join:'n: Pell has called in every debt he holds. The [foe] are working theirs off.',
  so:['Each autumn every town sends the great dragon Scathe a tenth of all it has: grain, silver, and people, drawn by lot. Corvane Pell keeps the books. One village refused, and you stood on its road.',
      'Scathe has been bones for thirty years. The people went to feed her starving young. The town leaders knew. They kept paying, because the lots were only drawn in the poor streets.'],
  road:[
    { in:`v: There is no need for swords. You are simply in arrears.
n: Four people stand on the green at Millbrook with their bags packed. The youngest is holding a doll. Nobody has told her how far it is.`,
      out:`s: Unpack those bags. Nobody's going anywhere.
eld: You don't understand what you've done. It's four. It's only ever four. Now it will be all of us.
r: Only?
eld: Don't you look at me like that. You'll be gone by Friday.
c: No. We won't.` },
    { in:`v: I have you down as a new account. May I ask how you spell your names?
b: HUNGRY.
v: Yes, yes. After.`,
      out:`n: The next town has shut its gates against you. There are archers on the wall, and they are crying.
r: We saved Millbrook. Don't they know?
s: They know. That's why it's shut. If we can say no, then they could have said no. Every year. All those years.
n: Nobody opens the gate.` },
    { in:`n: On the moor road there is a milestone with a groove worn into it, at the height of a hand. This is where people looked back.
v: Autumn quarter. I do so hate chasing people.`,
      out:`r: My aunt went to sea when I was four. She used to do voices. My mother cried for a week, and then we never talked about it.
s: Where did you grow up?
r: Millbrook way.
n: [shield] opens their mouth, and closes it again, and puts another log on.` },
    { in:`n: The old smiths' hall has nine pillars and hooks for the harvest garlands. Pell keeps his ledgers here, by town and by year, bound in good green calf.
v: Please don't touch those. They are in order.`,
      out:`r: "Millbrook. Eleventh year. Wheat, forty sacks. Silver, two hundred and six. Persons, four."
r: "Twelfth year. Wheat, thirty-eight sacks. A poor harvest. Allowance made. Persons, four." They gave them a discount. On the wheat.
n: The finger moves down the column, and stops.
r: That's my aunt. They told us she'd gone to sea.
n: There is a column headed Returned. There is nothing in it. In the next room the grain is still in its sacks, thirty years of it, rotted black. Nobody ever even ate it.
@silver` },
    { in:`n: Behind you, on Millbrook hill, somebody has lit a fire. It is the first signal fire in thirty years.
v: Now, that is going to be expensive for them.`,
      out:`c: One fire. Look at that.
s: One village.
c: It was none yesterday.
r: The grain rotted, [captain]. The silver's still in its boxes. If she didn't want the grain, and she didn't want the silver, then what was it for?` },
    { in:`b: Mother is hungry. Mother is always hungry. We bring, and bring.
c: When did you last see your mother?
b: ...We bring.`,
      out:`w: Did you see its ribs? It's been starving its whole life.
s: I'm not going to feel sorry for it. I've read what it eats.
w: I didn't ask you to. I only said, did you see.
n: Two fires on the hills tonight. Three.` },
    { in:`v: You are not permitted down there. That is a private audience. She is asleep.
c: Then we'll be quiet.`,
      out:`n: Old Scathe lies in the drowned nave with her head on her claws. The water goes in and out between her ribs. She has been dead for thirty years.
r: There's nobody here. All those people. He was sending them to NOBODY.
w: Not to nobody. She had children.
n: Under the ledger there is a bundle of letters. The town seals are on them. Every town. They have known for twenty years.
s: Then why? Why in every hell would they keep...
r: Look where the names come from. Tanner Row. Ferry Steps. The Low Street. It was never anybody's daughter from the hill.
@truth` },
    { in:`(truth=a) n: There are fires on every hill. Some of them are signal fires.
(truth=b) n: Somebody talked. By noon the letters are being read in every square, and your name is on the lips of the people who were not told.
v: I am burning them in alphabetical order. I have sent you the list. It is only fair.`,
      out:`(truth=a) s: They hanged the reeve at Millbrook. From the garland hooks.
(truth=a) c: Did we do that?
(truth=a) s: We read a letter out.
(truth=b) r: You knew for two days. You sat there and ate your supper, and you knew.
(truth=b) c: I thought I could stop it from turning into this.
(truth=b) r: That's what they thought.
w: Ashford's gone. Then it's Barrow. Then Calder. We can't be in all of them.` },
    { in:`v: Do you know what the lie was worth? Thirty years without a war. I did the sum. Four a year, from each. It is a very small number.
r: Say her name.
v: I beg your pardon?
r: You wrote it down so neatly. Say it.`,
      out:`n: Pell could not say it. He asked for the page number.
s: You all right?
r: No.
s: No. Move over, then.
n: They sit with their backs together, so that each has something to lean on, and watch the hills. There used to be nine fires. There are seven.` },
    { in:`v: Everything I have. Every last one of them. There, now. You have made me untidy.
c: Hold. Whatever comes up that road, hold.`,
      out:`n: It is too many. Everybody can see that it is too many. And then the fires come down off the hills, and up the road behind you, and they are people. The miller. The ferryman. The gatekeeper who shut you out.
n: They do not cheer. They just walk up, and stand in the line, and somebody passes along a spade.
n: When it is over, Corvane Pell is sitting on the step with a ledger in his lap, adding something up. The whole road is looking at him.
@pell
n: There is no feast. [captain] opens the first green book, and starts to read the names aloud. All of them. All thirty years.
n: Some time after midnight [shield]'s voice gives out, and [recruit] takes the page.
r: "Millbrook. Twelfth year." ...She did voices. She did a really good duck.
n: It takes until morning.` } ],
  picks:{
    silver:{ ask:'What happens to the silver?', o:{
      a:{ label:'Give it back', fx:{ forts:0.6 }, say:`n: Nobody thanks you. An old man counts his out twice, and then asks, very quietly, whether there was a list.
n: But there are people on the coast road in the morning, digging your ditches.` },
      b:{ label:'Spend it on the war', fx:{ gold:60 }, say:`r: That's what they were sold for.
c: I know. I'm going to make it buy something.` } } },
    truth:{ ask:'What do you do with the letters?', o:{
      a:{ label:'Read them out in every square', fx:{ hp:0.92, n:3, gold:-40 }, say:`n: You have never heard a crowd make that sound. By nightfall you have an army. By morning, two of the towns are on fire, and no dragon was there.` },
      b:{ label:'Confront the leaders in private', fx:{ gold:45, lives:2 }, say:`eld: We were going to stop. Every year, we said, this is the last year.
c: You'll open your gates, and send your guards, and pay for all of it. Or I read these aloud.
n: They open the gates. It feels a good deal like something Pell would do.` } } },
    pell:{ ask:'Who gets Corvane Pell?', o:{
      a:{ label:'A judge', say:`s: He gets a trial. A long one, with every name read into it. I want him to have to sit there.
v: That seems... thorough.
n: The crowd lets him through. It is a very near thing.` },
      b:{ label:'The crowd', say:`n: [captain] steps out of the way.
v: Now, let us be reasonable. I have kept excellent rec
n: Nobody speaks of it afterwards. But for years the people who were on that road will not quite meet each other's eyes.` } } } },
  finish:()=>{}, rumors:[['pell=a','"Pell\'s trial is still going. They\'re up to the fourteenth year. He has to stand for each one."'],['pell=b','"We don\'t talk about what happened to Pell. Another drink?"']] },

chosen: { foe:'dragonkin', dark:9, name:'The Chosen', icon:'eye', hook:'The cult kneels to one of your own heroes.',
  villain:{ name:'Omber', art:'dragonkin' }, npcs:{},
  bosses:['Tomas, who was Chosen','Ilse, who was Chosen','Old Peter, who was Chosen','Wen, who was Chosen','Sabine, who was Chosen','Little Ro, who was Chosen','Brother Anselm, who was Chosen','Kit, who was Chosen','Maud, who was Chosen','Omber'],
  join:'n: Omber has promised each of them a chosen one of their own. The [foe] have come to kneel.',
  so:['The cult says [captain] carries the blood of Omber, the dying dragon, and will rise in his place. Every dragon on this road was once a person the cult called chosen.',
      'Omber speaks in dreams. In the Drowned Temple there is a wall of names, and [captain]\'s is already on it.'],
  road:[
    { in:`v: They follow you so easily. Have you never wondered why?
n: The first rank of the cult walks out onto the road, stops in front of your party, and kneels.`,
      out:`r: They were kneeling to you.
c: They were kneeling to somebody behind me.
s: There was nobody behind you.
r: "Majesty." That's what they said. Do we have to call you Majesty?
c: Go to bed, [recruit].
n: Everybody laughs. [captain] is the last one to stop, and the last one to fall asleep.` },
    { in:`n: A kobold walks up to [captain] with its arms open. It walks onto the sword. It is smiling.
v: They have waited such a long time to meet you.`,
      out:`s: You're not sleeping.
c: I'm sleeping.
s: You were standing in the snow last night. No boots. I said your name, and you looked at me like I'd got it wrong.
c: ...What did you do?
s: Said it again.` },
    { in:`v: Do not be frightened of this one. Peter was a carpenter. He had lovely hands.
c: Who is Peter?`,
      out:`n: The dragon is dying in the mud. Its eye rolls round, and finds [captain], and is suddenly not a dragon's eye at all.
n: "Thank you," it says. It has an old man's voice. A country voice.
r: Did it just...
c: No.
r: But it said...
c: I said no.` },
    { in:`b: Is it you? Are you the new one? Oh, you poor thing. Is anybody with you?
v: Hush, Wen.`,
      out:`n: In the dream there is a warm dark place, and something enormous breathing. It knows [captain]'s name. It knows what [captain] is afraid of. It is very kind about it.
n: [captain] wakes with a mouth full of smoke. [shield] is sitting there, wide awake, waiting to be told.
@told` },
    { in:`(told=a) v: You told them! How brave. We'll see how long they stay.
(told=b) v: You haven't told them. That's all right. It can be ours.
b: I had a sister. She said she'd wait. Did you pass her, on the road?`,
      out:`r: This one had a ring on. Under the scale. A little tin one. It had grown round it.
w: They were people. All of them. Every dragon we've put down since the Wildwood.
s: How many?
w: I haven't been counting. Has anybody been counting?
c: Five.` },
    { in:`b: I'm not supposed to talk. I want to go home now. I've been good.
n: It is the smallest dragon you have ever seen.`,
      out:`n: Nobody eats.
s: How old do you think...
c: Don't.
n: [captain] goes a little way off to wash the blood away. It takes a long time. Under the blood, along the inside of the wrist, there are three small scales. They do not wash off.` },
    { in:`v: Come and see what I have made for you.
n: On the temple wall there are names, hundreds of them, and beside every one, a second name, scratched out.`,
      out:`r: These are the chosen. And these are... friends? Husbands? "Left her at the ford." "Left him on the second night." They all left.
w: Or they were made to.
n: At the end of the bottom row is [captain]'s name. It has been there for years. The edges of the letters are worn smooth, as if someone had been touching them.
v: You could end this quickly. I would give you fire. All you need do is hold out your hand.
@gift` },
    { in:`(gift=a) n: The scales have reached [captain]'s jaw. The others are being careful not to look.
(gift=b) n: Everyone slept badly. Everyone dreamed of the same kind voice.
v: Do ask them, sometime, what they say when you are not there.`,
      out:`r: You never put me in front. Not once. You put [shield] in front.
(downs=y) s: You want to be in front? I've been on my back in the mud [downs] this march.
(downs=n) s: You want to be in front? In front is where the mud is.
w: Has anybody asked what any of this costs the rest of us?
r: We could go. We could just go. Nobody would blame us.
n: There is a silence. Each of them is wondering which of those things they had really meant to say. One of them was not said by anyone who was there.` },
    { in:`b: He was good to me at first. They were all still with me, at first.
v: Nine. That's all of them, my dear. That's everyone who went before you.`,
      out:`c: Say it back to me.
s: If you stop knowing our names.
c: And?
s: I'm not saying the rest. You know I'll do it. You wouldn't have asked [recruit].
c: [recruit] would have cried.
s: Aye. Well. I've stood on your left since the Wildwood. You might have picked someone who liked you less.
n: [captain] smiles. The firelight catches in both eyes, and stays there a little too long, like a cat's.
v: That one is lying to you. That one has already chosen the knife.` },
    { in:`v: There you are. Shall I tell you a secret? There is no blood. There never was.
c: What?
v: I only ever choose the one the others would follow.`,
      out:`v: A leader who is loved, and then left. It opens you up like a door. I have done it so many times. They always leave.
n: [captain] cannot answer. The fire has reached the throat. There are wings under the skin, looking for the way out.
v: Look round. Go on. Look, and see who's still there.
(told=a&gift=b) n: [captain] looks round.
(told=a&gift=b) *deeds
(told=a&gift=b) s: That's everyone. That's all of us. You can count us if you like. Your name's [captain], and you snore.
(told=a&gift=b) n: And the door, which had been open since the Wildwood, shuts.
(told=a&gift=b) v: But they always
(told=a&gift=b) n: He was a very old dragon. In the end he weighs hardly anything.
(!told=a&gift=b) n: [captain] looks round. Some of them have come forward. Some of them have not moved. They were never told, or they had seen the scales, and they are afraid.
(!told=a&gift=b) s: I'm here. [captain]. I'm still on your left. I've still got the knife, and I'm putting it down. Do you see? I'm putting it down.
(!told=a&gift=b) n: It is enough. It is only just enough. The fire goes out by inches, and Omber goes out with it.
(!told=a&gift=b) c: Is it over?
(!told=a&gift=b) n: One of [captain]'s eyes is the colour it always was. The other one is gold.
(!told=a&gift=b) v: Nearly.
n: On the way home they stop at the temple. It takes four days to do properly. Beside each of the chosen, where a name had been scratched out, they carve a new one. There are not enough of them to go round, so they use their own names over and over.` } ],
  picks:{
    told:{ ask:'Who does [captain] tell about the dreams?', o:{
      a:{ label:'Everyone', fx:{ gold:-20, lives:3 }, say:`n: It comes out badly, and in the wrong order. When it is done, [recruit] gets up, walks round the fire, and ties a bit of cord on [captain]'s wrist.
r: So you know which one's you.
n: One by one they all tie a knot in it.` },
      b:{ label:'Only [shield]', fx:{ gold:35 }, say:`s: The others should know.
c: The others should sleep. Promise me.
n: [shield] promises, and ties a cord on [captain]'s wrist, with one knot in it.` } } },
    gift:{ ask:'Omber holds out his fire.', o:{
      a:{ label:'Take it', fx:{ breath:1, n:3 }, say:`n: It does not burn. It feels like being forgiven.
n: [captain] can hold the end of the road alone now, if it comes to that. The scales have reached the elbow by dark.`, act:(g,t)=>{ if(t) t.mark='scales'; } },
      b:{ label:'Refuse', fx:{ hp:1.05, n:3, lives:2 }, say:`c: No.
v: No? Then I shall have to ask your friends.
n: That night everybody talks in their sleep.` } } } },
  finish:(g,c)=>{ const t=c.captain; if(!t) return; if(g.p.told==='a' && g.p.gift==='b') delete t.mark; else t.mark='gold'; },
  rumors:[['told=a&gift=b','"There\'s a cord behind the bar, all over knots. Not for sale. Ask the Captain."'],['!told=a&gift=b','"Ever looked the Captain in the eye? The left one\'s all right."']] },
};

// ===================== FIRESIDE =====================
// After a region, one hero has something to say about what really happened there, and the player answers. The first row whose `when`
// holds wins (o = facts about the hero's region, see firesideFacts()). say = one of these is picked; ask = [answer, their reply, reward]:
// 'hero' gives that hero INSIGHT.talk, 'all' shares it round the party.
const FIRESIDE = [
  { id:'downed', when:o=>o.downs>1, say:['Knocked flat, [downsHere]. I could draw you that ditch from memory.','I heard somebody shouting to get up. I think it was me.'],
    ask:[['You got up every time.','I had to. Somebody was watching.','hero'],['Next time, we cover you.','I\'ll hold you to that. All of you.','all']] },
  { id:'fused', when:o=>o.fused, say:['It\'s strange, being two people. [second] wants the window side. So do I.','I reached for my sword today with the wrong hand. [second]\'s hand. It worked better.'],
    ask:[['Which one of you is hungry?','Both. That\'s the trouble. That\'s exactly the trouble.','hero'],['You carry it well.','We\'ll tell each other you said so.','all']] },
  { id:'boss', when:o=>o.boss, say:['Everyone\'s being very quiet around me. I only hit it last. The rest of you hit it first.','Did you see it go down? I had my eyes shut. Don\'t tell the others.'],
    ask:[['Tell it again. Slower.','Well. It was THIS big. No. Bigger.','hero'],['To everyone who hit it first.','That\'s better. Pass that round.','all']] },
  { id:'rank', when:o=>o.up.rank, say:['Everyone moved over to make room for me tonight. Nobody has ever moved over before.','There\'s a light coming off me. I can\'t sleep. Can you see it from there?'],
    ask:[['You earned every bit of it.','I keep waiting for someone to ask for it back.','hero'],['We all carried you there.','I know. I felt every hand.','all']] },
  { id:'calling', when:o=>o.up.cls, say:['I had a trade today. I kept telling people. I told a tree.','My hands knew what to do before I did. Is that what it\'s always like?'],
    ask:[['It suits you.','It does, doesn\'t it? I thought it might.','hero'],['Show the others.','Stand back, then. Further. A bit further.','all']] },
  { id:'close', when:o=>o.lives<=8, say:['That was close. I counted what got past us. I wish I hadn\'t.','My hands won\'t stop. Look at that. It\'s over, and they won\'t stop.'],
    ask:[['We held. That\'s what counts.','Only just. But all right. We held.','hero'],['It was my plan. Blame me.','No. We all stood on it. We\'ll all fix it.','all']] },
  { id:'new', when:o=>o.isNew, say:['Is it always like that? Nobody mentioned the smell.','I\'ve never slept outside before. Which one of these noises is normal?'],
    ask:[['You did well today.','Really? I mean. Yes. Naturally.','hero'],['You\'re one of us now.','Does that mean I get a blanket?','all']] },
  { id:'learned', when:o=>o.up.abil.length>0 || o.up.pot.length>0, say:['I tried the new thing. Did you see? Please say somebody saw.','I practised until the fire went out. Then I practised in the dark.'],
    ask:[['I saw. It was brilliant.','Good. I\'m never doing it that well again.','hero'],['Teach us in the morning.','Early, then. Bring something you don\'t mind losing.','all']] },
  { id:'top', when:o=>o.top && o.n>2, say:['I think I pulled something. Worth it.','Somebody owes me a drink. By my count, everybody does.'],
    ask:[['That was your day.','I\'ll have it framed.','hero'],['Teach the others that trick.','Fine. Lesson one. Don\'t stand where I\'m standing.','all']] },
  { id:'clean', when:o=>o.lives>=20, say:['Not one got through. I keep looking behind us, in case.','Quiet day. I don\'t trust it.'],
    ask:[['Enjoy it.','I\'ll enjoy it when I\'m old.','hero'],['Best line on the road.','Don\'t say it out loud! Now we\'re done for.','all']] },
  { id:'any', when:()=>true, say:['Do you ever think about what you\'ll do after? When there\'s no more road?','My feet hurt. I thought you ought to have the full report.','Somebody in the last village waved. I waved back. That\'s all. It was nice.'],
    ask:[['Sit down. Have some stew.','Is it the same stew? ...It\'s the same stew.','hero'],['Same again tomorrow?','Wouldn\'t miss it.','all']] },
];

// ===================== THE MAIN CHARACTER =====================
// The hero picked at the start of a campaign leads every story (the Captain, `c`). These lines fit the story to their species.
// PROLOGUE plays once per campaign, before the first story: `start`, then their ORIGINS, then `road`.
const PROLOGUE = {
  start:`n: A little before sunrise, somebody is early.`,
  road:`n: This morning the Watch made [captain] a Captain, and handed over a map, a wagon, and a road with nobody on it.
s: I do the stew. That's Fenn, who runs messages, and Marl, who drives. The heroes you'll have to find yourself.
c: Then we'd better go and find some.`,
};
const ORIGINS = {
  human:`n: [captain] came to the Watch at five years old, on the back of a grain cart, wearing somebody else's hat.
n: Humans don't get long. [captain] has never seen the point of waiting for someone older to do it.`,
  elf:`n: [captain] was left at the Watch's gate at five years old, with a bow twice as tall and a note in Elvish that nobody could read.
n: An elf never forgets anything. It is meant to be a gift.`,
  dwarf:`n: [captain] walked out of a fallen mine at five years old, alone, and asked the first person in a Watch coat what the job was.
n: A dwarf gives their word once. [captain] gave it that day.`,
  halfling:`n: [captain] was found asleep in the Watch's bread oven at five years old. It was lucky, everyone said, that the fire was out.
n: Halflings are lucky. People say so because they have never had to count what it costs.`,
};
// Per story: open = before the first region, for everyone; at = the region index whose campfire carries the species' own moment;
// then each species' [open, moment, ending].
const LEADS = {
nib:{ at:4, open:`n: In the capital a goblin has put the crown on for a joke. By a very old law, that makes him king.`,
  human:[`c: I've queued for bread under two kings. Neither of them was this funny.`,
    `s: You'd make a decent king yourself, you know.
c: I'd make an ordinary one. That's all anybody's ever asking for.`,
    `nib: What were you, before you were a hero?
c: Ordinary.
nib: Me too!`],
  elf:[`c: My people have outlived nine kings of this realm. I don't believe any of them bit anybody.`,
    `r: Will you still remember this, when we're all old?
c: I'll remember it when you're all gone. So do something worth remembering.
r: ...I'll wear the good hat.`,
    `c: Nine kings and one goblin. I know which of them my people are going to sing about.`],
  dwarf:[`c: Whoever wrote that law never had to make a crown.`,
    `c: That seal is cast, not cut. Cheap work. Vosk didn't even buy the boy a proper seal.
s: You're angrier about the seal than the forts.
c: It's the same thing.`,
    `n: That winter [captain] makes a very small crown out of a soup ladle. It is beautifully made. It fits.`],
  halfling:[`c: A king my size. I ought to be pleased. Why am I not pleased?`,
    `c: He writes the way I did, when I could only just reach the table.
r: You want to save him.
c: I want to get him a lower chair.`,
    `n: It is a low stool. [captain] made sure of that.`] },
treaty:{ at:5, open:`n: Goblin scouts are crossing the Wildwood. They are not looting. They are reading the milestones, and writing things down.`,
  human:[`c: My sort built every fence in this forest. Did anybody ask whose forest it was?`,
    `c: That was winter grain. That isn't war. That's murder with a longer wait.`,
    `n: Neither Oska nor [captain] has all that many years to spare. So the page is copied out, and read aloud every spring, to whoever is youngest.`],
  elf:[`c: These trees remember who planted them. I was always told it was us. Nobody said who helped.`,
    `c: Twenty years. My people call that an afternoon. I'm ashamed of how often I've said so.`,
    `n: [captain] learns the whole treaty by heart, thumbprints and all. Paper burns. An elf will still be able to say it in three hundred years.`],
  dwarf:[`c: Somebody out there is keeping a record. I respect that. It worries me.`,
    `c: If one of our clans broke a written word, we'd strike its name off the wall.
s: And if it's the Watch's word?
c: Then I'd want to know who's holding the chisel.`,
    `n: [captain] cuts all ten names into the gatepost of the Watch, deep enough to put a thumb in. Nobody gave permission. Nobody ever asks about it.`],
  halfling:[`c: They stopped at the mill and wiped their feet. You don't burn a place after you've wiped your feet.`,
    `n: A goblin child takes the last bucket from [captain], looks again, and asks if [captain] is a grown-up.
c: Mostly.
n: It is the first time in days that anyone on that road has laughed.`,
    `s: All that way, for a bit of paper.
c: It wasn't the paper. It never is. It's always somebody's front door.`] },
foundling:{ at:8, open:`n: A horde has come down from the pass, and it marches in step. Somebody taught it how.`,
  human:[`n: [captain] slept ten years in a cold barracks, with one friend in the next bunk. There is still a candle end in that old coat pocket.`,
    `c: He looks older than me now. They don't get long either, hobgoblins. We've wasted most of it.`,
    `c: I was a coward once, for about as long as it takes to burn a candle. I've been making up for it ever since.
s: I think that's it made up.`],
  elf:[`n: [captain] remembers every night of ten years in that barracks. The cold. The next bunk. The candle. One night, most of all.`,
    `r: How long would you have gone on remembering that door?
c: Do you know how long elves live?
r: ...Oh.`,
    `n: In a hundred years nobody but [captain] will remember that night. It will be a different memory by then. It has an ending now.`],
  dwarf:[`n: [captain] has broken one promise, ever. It was made in a barracks, in the dark, to a friend who was afraid of it.`,
    `c: I told him I'd always leave a light on. He was seven. That's an oath. It still counts.`,
    `n: [captain] takes the bar off its brackets, carries it down to the forge, and makes it into a pair of hinges.`],
  halfling:[`n: There were two in that barracks who couldn't reach the coat pegs. They hung their coats on each other's bunks for ten years.`,
    `c: I couldn't reach the bar that night. That's what I've always told people.
s: And?
c: I was standing next to a chair.`,
    `n: The next morning there are two new pegs by the gate. They are both quite low down.`] },
rollcall:{ at:5, open:`n: The dead are walking on the forest road. They are in step. Some of them are wearing your coat.`,
  human:[`c: That coat's three hundred years old. That's ten of me, end to end. What could anybody care about for that long?`,
    `c: They'd have had families. Everyone who was waiting for them died waiting, and nobody even wrote it down.`,
    `n: [captain] stands the rest of that watch alone. It is only until morning. That is all that anybody's is.`],
  elf:[`c: My grandmother walked this road with the first Watch. She never told me how it ended. She told me not to ask.`,
    `c: My grandmother was in that relief company.
r: She turned back?
c: She lived two hundred more years. She never once sat with her back to a door.`,
    `c: I'll remember all four hundred. It's no trouble. I think it's what I'm for.`],
  dwarf:[`c: There's an oath on the back of this badge. I've read it every morning. I never asked who said it first.`,
    `c: "Until relieved." There's no "unless" in it. I've checked. I'd still be up there too.`,
    `n: [captain] turns the badge over, and under the old oath scratches one more line. "And we will come for you."`],
  halfling:[`c: This coat came down to me from somebody, and to them from somebody. I've had to take it up four times. I never asked who wore it new.`,
    `c: I looked up what she had for supper, that last week. Boiled belt. And she still wrote, "Spirits good."`,
    `n: Before they march home [captain] leaves a bowl of hot stew on the wall. In the morning it is empty. It was probably a fox.`] },
nights:{ at:5, open:`n: The sun has been late four days running. This morning it was late by an hour. Somebody is taking it.`,
  human:[`c: I've got sixty summers, if I'm careful. I'm not giving one of them to a dead man.`,
    `c: One more hour with her. I'd want it too. I don't get so many more than he did.`,
    `c: Sixty summers. Well. This one's started.`],
  elf:[`c: I can remember every sunrise I ever saw. I never thought I'd have to ration them.`,
    `c: If that lantern takes something of mine, I've got six hundred years left to not remember it in.`,
    `n: After that it is [captain] who keeps the book, and reads it out every year, mistakes and all.`],
  dwarf:[`c: My people live half their lives without a sky. You'd think I wouldn't mind. But you only go down because you know it's up there.`,
    `c: My father's pick is in my pack. If I forget whose it was, somebody tell me it was a good pick.`,
    `n: The broken lantern goes into [captain]'s pack, every piece. It takes all winter to mend. Nobody needs to light it. They just like to have it there.`],
  halfling:[`c: First it's an hour off the morning. Next it'll be breakfast. I'm drawing the line here.`,
    `c: If it takes any more of me, tell me the one about the bread oven. Make me sound bigger.`,
    `n: Breakfast that day goes on until four in the afternoon. [captain] insists.`] },
welcome:{ at:7, open:`n: In the forest villages people have started laying an extra place at the table. They do not want to talk about it.`,
  human:[`c: Everybody I know has buried somebody. You'd think that by now we'd be good at it.`,
    `c: I'd have given all of it, you know. I've maybe forty years left. I wouldn't even have counted them out.`,
    `c: They always took the crust. I never told them I wanted it.`],
  elf:[`c: I've been to a great many funerals, for my age. My friends keep having them.`,
    `c: I had hundreds of years to give. It could have gone on for ages before anyone noticed. That's what frightens me.`,
    `n: It takes an elf a very long time to finish missing somebody. [captain] decides that this is all right.`],
  dwarf:[`c: We put our dead in stone, and carve the door shut from the outside. I always thought that was for their sake.`,
    `c: We've a rune for grief, and one for stone. I've been using the one for stone.`,
    `n: In the spring [captain] carves a small plain door into the hillside. It is only rock. But it is carved to look a little bit open.`],
  halfling:[`c: You never turn anyone away from the table. It's the first thing we're taught. It might be the only thing.`,
    `c: I keep putting out one bowl too many.
s: I know. I keep washing it.`,
    `n: They lay that place every year now. You never turn anyone away from the table.`] },
hatchling:{ at:4, open:`n: There is smoke on the forest road. The Dragon Cult is moving something in a cage, by night, with forty swords to guard it.`,
  human:[`c: My old sergeant used to say dragons are born wicked. She said it about recruits, too.`,
    `c: How big does it get?
r: The book says a barn.
c: Then I've got about a year of being big enough to say no to it.`,
    `c: I won't live to see it grown. So everybody has to learn its name. Everybody. Teach the children.`],
  elf:[`c: My people have a song about the last time dragons were young. It's short. Everyone in it is on fire.`,
    `c: It'll live a thousand years. I'm the only one here who might meet it grown. I'd like it to be somebody worth meeting.`,
    `n: A dragon lives a thousand years. [captain] means to be there for most of them. Somebody should be.`],
  dwarf:[`c: Dragons took my people's halls, and their gold, and most of their beards. I'm told I'm supposed to hate them.`,
    `n: [captain] finds it curled around the pay chest, guarding it. It hisses at everyone else.
c: ...I'm only saying it has taste.`,
    `n: [captain] melts the smallest collar down. It makes eleven nails. They go into the new door of the tavern, where people come in.`],
  halfling:[`c: When you're my size everything's a dragon, until you've shared your lunch with it.`,
    `n: It has worked out that [captain] is the only one it can look in the eye. It does this for an hour. Neither of them blinks.`,
    `n: By midsummer it is bigger than [captain]. It still tries to sit in the same lap.`] },
tithe:{ at:5, open:`n: It is autumn. In Millbrook they are drawing lots on the green, as they do every year. This year somebody has sent for the Watch.`,
  human:[`c: First they count the harvest. Then they count the people. I've noticed that about counting.`,
    `c: Five years old, on a grain cart, and nobody's name on me. I'd have been first on that list.`,
    `n: In the last book, in the column headed Returned, [captain] writes one line. "One girl. One doll."`],
  elf:[`c: I asked an old friend how long this has gone on. "Only thirty years," she said. She's an elf. She meant it kindly.`,
    `c: I rode this road one autumn. I remember it exactly. I remember thinking how quiet the towns were.`,
    `n: [captain] only has to hear them once. The books could burn now. The names are somewhere that Pell could never have reached.`],
  dwarf:[`c: Where I'm from a debt is a sacred thing. So I'd like to see this one. I'd like to see who signed it.`,
    `c: We have an old word for a false debt. It's the same as the word for poison.`,
    `n: [captain] cuts the stone. Every name, both sides, deep. And at the bottom, very small, in Dwarvish: "Account closed."`],
  halfling:[`c: They'd draw my name last, I expect. People forget that we're there. I used to think that was lucky.`,
    `c: The little one at Millbrook asked if I was going too. She thought I was six. I said no. Then I said, neither are you.`,
    `n: [captain] finds the girl with the doll asleep in the front row, and carries her home. It is not far. Nobody had ever told her that.`] },
chosen:{ at:4, open:`n: For a month the Dragon Cult has been asking after somebody, at every inn on the road. They never leave a name. They leave flowers.`,
  human:[`c: Nobody's ever come looking for me. I used to wait at the window for it.`,
    `c: I always wanted somebody to come for me. You should be careful what you wait at windows for.`,
    `n: Nobody ever did come to the window for [captain]. It turns out that they had been on the same side of it the whole time.`],
  elf:[`c: That note they left with me, at the gate. I could read it, when I was older. It said, "Do not let them find this one."`,
    `c: "Do not let them find this one." All these years, and I never once asked who "they" were.`,
    `n: [captain] still has the note. It was never about dragons. It was only somebody who did not want to let go.`],
  dwarf:[`c: I was the only one who walked out of that mine. People said I must have been spared for something. I never liked how they said it.`,
    `c: What if I wasn't spared? What if I was only put by for later?`,
    `c: Nobody spared me for anything. I just walked out.
s: And then you kept going back in for the rest of us.`],
  halfling:[`c: Lucky, they call me. The oven. The bridge. That time with the bull. You don't think somebody's been doing it on purpose?`,
    `c: What if it was never luck?`,
    `s: Lucky.
c: No. I've counted, now. It was you lot, every single time.`] },
};
// The first time a companion takes a part in the story: who they are (by species), and where they sit from now on.
const ARRIVALS = {
  human:`I was only passing through. I've been only passing through for years.`,
  elf:`I heard you coming from two valleys away. I wanted to see who was making all that noise on purpose.`,
  dwarf:`I'll stay until the job's done. What's the job?`,
  halfling:`Is there a second supper? I'll stay if there's a second supper.`,
};
const SEATS = {
  shield:`[shield] sits down on [captain]'s left, and stays there. Odo looks relieved, and goes back to the pots.`,
  recruit:`[recruit] takes the watch that nobody wants. For the first time in a week, Fenn goes to bed.`,
  sworn:`[sworn] sits a little way out of the light. Marl moves over without being asked.`,
};

// ===================== HEROES STEP FORWARD =====================
// RALLY: what a hero says in the muster (heroes.js), by the biggest thing they have earned since the last map; `any` is by species.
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
    elf:['I\'ve seen this road empty. I\'ll see it empty again.','I will remember all of their names. Briefly.'],
    dwarf:['I said I\'d hold it. That\'s the end of the conversation.','Stone doesn\'t step back.'],
    halfling:['They never look down. That\'s how I get them.','Let\'s be quick. Something\'s in the oven.'],
  },
};
const CALLINGS = {
  fighter:{ human:'Give me the shield. Somebody has to go first.', elf:'A bow keeps them far away. I\'m tired of far away.', dwarf:'My people make armor. About time one of us wore it.', halfling:'It\'s the smallest helmet they had. It\'s perfect.' },
  wizard:{ human:'Elves take a century to learn this. I\'ve got until Tuesday.', elf:'I read this book when I was ninety. I understand it now.', dwarf:'Fire I know. We grew up together.', halfling:'It\'s just cooking. Very fast cooking.' },
  druid:{ human:'I planted a seed this morning. It answered.', elf:'The forest asked again. This time I said yes.', dwarf:'Roots break stone. I respect that.', halfling:'My garden always did win prizes.' },
  sorcerer:{ human:'I didn\'t learn it. It just stopped hiding.', elf:'A storm is a song that lost its patience.', dwarf:'Struck by lightning twice, down a mine. I should have known.', halfling:'My hair\'s been doing this all week.' },
  cleric:{ human:'I asked for help. Something said: you do it.', elf:'I have watched so many suns come up. Now one watches me.', dwarf:'I gave my word to the light. It gave one back.', halfling:'If there\'s enough light for one, there\'s enough to go round.' },
};
