// Warden's Watch: the words and the timing of the four story panels played after a region. The engine is in panels.js, the art in panel-art.js.
// ===================== PANEL WORDS =====================
// PANEL_TIME: seconds from the moment a panel opens. The picture (panel-art.js), the bubbles and the sounds (panels.js) all read it.
//   say = the first bubble; word = the big caption; snd = [beat, sound in SFX] pairs.
const PANEL_TIME = {
  slide:0.45, gap:0.15, base:0.8, perChar:0.034, min:1.5, tail:0.4,   // a bubble stays base + perChar * its length, at least min; tail = the breath before the next panel
  held:  { torch:0.45, leave:0.6, eyes:1.5, word:0.9,  say:1.3, end:3.0, snd:[['leave','panelWind'],['torch','flameStrike'],['eyes','drums']] },
  healed:{ fire:0.3,  shadows:0.7, full:1.7, word:0.9, say:1.4, end:2.8, snd:[['fire','flameStrike'],['shadows','panelFire'],['full','fuseChord']] },
  rose:  { step1:0.4, step2:0.95, step3:1.5, raise:1.75, word:1.6, say:2.1, end:3.4, snd:[['step1','place'],['step2','level'],['raise','laurel']] },
  they:  { wings:0.35, eyes:1.15, roar:1.4, word:1.5, say:1.9, end:3.4, snd:[['wings','drums'],['eyes','panelWind'],['roar','boss']] },
};
// A row is { when(f), w (weight), who, say:[...] }. The heaviest row that fits is used; its line changes from region to region.
// f = panelFacts() in panels.js. who: c the main character, m the hero the row is about (f.m, set by `m` on the row), o another hero.
// Text may use [captain] [boss] [region] [next] [name] (the hero the row is about) [n] [lives] [foe]. LENGTH: 14 words at most.
const PANEL_WORDS = {
  held:[[f=>f.clean,'Nobody passed.'],[f=>f.close,'You barely held.'],[()=>true,'You held.']],
  healed:[[f=>f.joined,'You made room.'],[f=>f.downs>0||f.close,'You healed.'],[()=>true,'You rested.']],
  rose:[[f=>f.news==='fused'&&f.star.cls.length===2,'Two became one.'],[f=>f.news==='rank','You rose.'],[()=>true,'You grew.']],
  they:[[f=>f.over,'It is over.'],[f=>f.news==='fused','They became many.'],[()=>true,'So did they.']],
};
const PANEL_HELD = [   // the main character looks at the road that was just held
  { when:f=>f.clean, w:5, say:['Not one got through. Go on, count again.','Nobody passed. Not one of them.','That\'s how it\'s supposed to look.'] },
  { when:f=>f.close&&f.lives===1, w:9, say:['One more and we\'d have lost it. One.'] },
  { when:f=>f.close, w:6, say:['Is everyone still standing? Good. So am I. Just.','[lives] left at the gate. I counted twice.','We can\'t do that again. We\'ll have to do that again.'] },
  { when:f=>f.lost>5, w:3, say:['Too many got past. We stand closer next time.','We held it. It didn\'t feel like holding it.','Next time I want the gap by the bend closed.'] },
  { when:()=>true, w:1, say:['A few slipped by. The road is still ours.','Another road held. Who\'s hurt? Tell me the truth.','I know who got past. I\'ll remember their hats.','That\'s one less road for them to stand on.','We did that. All of us. Look at it.','I keep thinking about the ones who slipped by.','My arm hurts. The road\'s still here, though.','Somebody will ask what we did today. Point at that.','[region]. I\'ll remember it by the blisters.','That\'s [region] held. Put the light up, let them see it.'] },
];
const PANEL_DEED = [   // and somebody answers, about what happened
  { m:f=>f.bossBy, when:f=>f.bossBy&&!f.bossMC, w:9, who:'m', say:['[boss] won\'t be getting up. I checked.','That was [boss]. I thought they\'d be taller.','I got [boss]. Somebody write that down. Spell it properly.','[boss] looked surprised. I was, too.'] },
  { when:f=>f.bossMC, w:9, who:'o', say:['I saw it. [captain] took down [boss] alone.','You walked right up to [boss]. Don\'t do that again. It was brilliant.'] },
  { m:f=>f.downed, when:f=>f.downed&&f.downs>1, w:8, who:'m', say:['Knocked down [n] times. Got up [n] times.','I fell [n] times. Somebody stood over me every time.'] },
  { m:f=>f.downed, when:f=>f.downed, w:7, who:'m', say:['I went down. You came back for me.','I only fell over once. I\'d like that written down.'] },
  { m:f=>f.top, when:f=>f.share>.5&&f.topMC, w:6, who:'o', say:['You did more than the rest of us together, [captain].'] },
  { m:f=>f.top, when:f=>f.share>.5, w:6, who:'m', say:['My arm hurts. That was mostly me, wasn\'t it?','Next time, leave some for me? No, wait. You did.'] },
  { when:f=>f.traps>.15, w:5, who:'o', say:['The spikes did half the work. Nobody thanks the spikes.'] },
  { when:f=>f.clean, w:4, who:'o', say:['I didn\'t even get my boots dirty.','They turned round. All of them. I could watch that again.','We should do it like that every time. Why don\'t we?'] },
  { when:f=>f.close, w:4, who:'o', say:['I stopped counting. I was too busy.','They were at the gate. I could hear them breathing.'] },
  { when:()=>true, w:1, who:'o', say:['They\'re running. Let them. They\'ll tell the others.','My hands are still shaking. Don\'t look at them.','So that\'s [region]. I pictured it with less screaming.','I found a boot. It isn\'t mine. It isn\'t anybody\'s.','Do we get to sit down now?','You looked scared, [captain]. It helped. I was, too.','Is that all of them? Tell me that\'s all of them.'] },
];
const PANEL_REST = [   // only when the campaign story has nothing to say by this fire
  { when:f=>f.solo, w:9, say:['Quiet, with only one of us.'] }, { when:f=>f.downs>0, w:5, say:['Sit. Drink that. You can be brave tomorrow.'] }, { when:()=>true, w:1, say:['Boots off. That\'s an order.','Nobody say anything. Just listen to how quiet it is.'] } ];
const PANEL_PRAISE = {   // to the hero who has grown the most, by what is new (heroNews in heroes.js). [name] = that hero
  rank:['Look at you, [name]. When did that happen?','I remember when that cloak was too long for you.'],
  fused:['I keep setting out two bowls. It\'s one now, isn\'t it?','Which of you do I thank? Both. Right.'],
  cls:['So that\'s what you were all along, [name].','It suits you. I mean it.'],
  boss:['They\'ll sing about that one, [name].','You put [boss] down. You. I was there.'],
  pot:['You\'ve been practising. We could hear you.'], abil:['Do that again. Slower. I want to see it.'],
  lv:['You didn\'t used to stand like that, [name].','You came up this hill faster than I did.'], isNew:['You\'re one of us now. Sorry about that.'], any:['Same hill, [name]. It looks smaller now.'],
};
// The villain of the story answers how you did: clean (nobody passed), close (6 lives or fewer), else some.
// The first time each result happens it gets its own answer; after that he says road[n], the line for the nth road since the start.
const PANEL_VILLAIN = {
  nib:      { clean:'Not a scratch on you. Now I shall have to start trying.', some:'My scouts got through, you know. They speak highly of your kitchen.', close:'One more push and that gate is mine. By law.',
    road:['A hat tax. My idea. You would be amazed what people will sign.','His Majesty is drawing on the maps again. I use the good ones.','I let him choose the banners. It keeps him away from the army.','You keep walking towards us. Nobody has ever done that on purpose.','He asked about you today. I told him you were a merchant.','I have a crown that fits me. I had it measured.','Somebody has been leaving doors open. I shall find out who.','One road left, and I am standing on it.'] },
  treaty:   { clean:'You hold a road well, Warden. You hold it for thieves.', some:'Some of mine got past you. They went home. That is all we want.', close:'You are tired. So am I. Read the paper.',
    road:['I have the paper with me. I always have the paper with me.','My people sleep in ditches beside land with their name on it.','You fight like someone who thinks it will be over soon.','My mother planted those trees. She is buried under one.','Do they tell you why you hold this road? Ask them.','I had more hair when I wrote the first letter.','The young ones want to burn it all. I am the patient one, Warden.','One more road. Bring something to write with.'] },
  foundling:{ clean:'Good line. Who taught you that? Oh. We had the same teacher.', some:'You left the gap by the ditch. You always leave the gap by the ditch.', close:'I could hear you holding the gate shut. You\'re good at that.',
    road:['I walked your line last night. Nobody looked up.','I still wake at third bell. Do you?','Same bread, same bunks. Then only one of us got a door.','I know where you\'ll stand tomorrow. You know I know.','They follow me because I go back for people.','You could still ask me how long I knocked.','I had a speech ready for you. I keep changing the end.','One more road. I\'ll leave a light on. That\'s what we said, isn\'t it?'] },
  rollcall: { clean:'Well held. Who relieves you?', some:'There are gaps in your line. I have people for gaps.', close:'I know that sound. That is a line about to break. Close up.',
    road:['Somebody is walking about up there. Boots on, whoever it is.','Two hundred names. I have not dropped one.','It is cold on the wall. It has been cold for some time.','Who gave the order to stand down? Nobody gave the order.','I can hear new voices. Good. We were short.','The relief is late. They will have had trouble on the road.','Keep the fires low. They can see us from the hills.','One name left. I will not start without it.'] },
  nights:   { clean:'You kept every hour. How careful you are.', some:'You let a few minutes go. I have them here.', close:'It is nearly dark where you are. I can tell.',
    road:['The days are getting shorter. Had you noticed? I had.','I keep them in jars. The mornings are the loudest.','You hurry so. You have so much, and you hurry.','Your lantern looks smaller from here.','It was only an hour. They were only an hour late.','I have forgotten the queen\'s voice. I have not forgotten the bell.','It is nearly enough. I have counted it twice.','One more night, and then I shall see them come over the hill.'] },
  welcome:  { clean:'You turned them all away. They had walked so far.', some:'Some of them got home tonight. Listen. Someone is laughing.', close:'You are so tired. I have beds for all of you.',
    road:['I have set a place for each of you. There is no hurry.','A boy came home to his mother today. You would have stopped him.','They do not hurt any more. I made sure of that first.','I was a healer, you know. I still am.','You mend them, and they break again. I only mend them once.','Someone you miss has been asking after you.','I forget which of them I knew. They all hold my hand the same way.','The table is nearly full. Come in out of the cold.'] },
  hatchling:{ clean:'Lovely work, dear. That is just how I would raise one.', some:'You let some go. Mine never let any go.', close:'It saw you nearly lose. It will remember that.',
    road:['It will want meat soon, dear. Then it will want more.','Karrath was sweet once, too. She slept in my hood.','Love is only a longer chain. Mine are at least honest.','How big is it now? No, don\'t tell me. I\'ll see.','It will do anything you ask. That is what should frighten you.','Mine has stopped looking at me. They do, in the end.','One of them has to lose, dear. I have only ever kept winners.','Bring it to me. It ought to meet its family.'] },
  tithe:    { clean:'No losses. I shall have to enter that by hand.', some:'A few got through. I have marked them as a deposit.', close:'You are almost overdrawn. I did send a letter.',
    road:['You have been moved to a different ledger. It is a thinner one.','A tenth is very fair. I have seen what happens at a fifth.','You are costing me a great deal of ink.','Every name is in here. I write them all myself. In my best hand.','She is a light sleeper. Do keep your voice down.','I was a tenth once. I was very good with numbers.','Nobody has ever asked to see the total. Please don\'t.','Your account closes on the next road. I have ruled the line.'] },
  chosen:   { clean:'Not one got past you. Do you see now why they kneel?', some:'You let a few go by. It is a heavy thing, being followed.', close:'They nearly died for you tonight. They would do it again.',
    road:['One of you doesn\'t sleep any more. Ask who.','I never push. I only leave the door open.','They look at your fire and count who is looking back.','You are kind to them. That will make it so much easier.','I have had many hands. I remember every one of them.','Someone will let you down soon. Someone always does.','I am not your enemy. I am only what comes afterwards.','One road left. Come alone, if you can bear to.'] },
};
const PANEL_ANSWER = [   // the party answers: what the next road needs, from who is standing there
  { when:f=>f.over&&f.solo, w:20, who:'c', say:['Listen to that. Nothing. It\'s wonderful.'] },
  { when:f=>f.over, w:19, who:'o', say:['So what do we do tomorrow? ...No, really. What do people do?','Is it always this quiet? I think I like it.'] },
  { m:f=>f.weak, when:f=>f.weak, w:9, who:'m', say:['The dead can\'t stand the light. Good. I brought plenty.','I said a few words over the last lot. I\'ll say them again.'] },
  { when:f=>f.foe==='undead'&&!f.weak, w:8, who:'o', say:['They fear holy light, and not one of us carries any.','You can\'t frighten the dead. We\'ll have to break them.'] },
  { m:f=>f.chill, when:f=>f.foe==='dragonkin'&&f.chill, w:8, who:'m', say:['Dragons hate the cold. I\'ve been saving some.','I can make it snow on them. Just say when.'] },
  { m:f=>f.muted, when:f=>f.muted, w:7, who:'m', say:['Fire won\'t bother them. The rest of you may have to.'] },
  { when:f=>f.solo, w:7, who:'c', say:['There\'s only me. They don\'t know that.'] },
  { when:f=>f.same&&f.n>2, w:6, who:'o', say:['Look at us. [n] [kind], and not one sensible person.','[n] [kind] on one road. They\'ll think they\'re seeing double.'] },
  { when:f=>f.kinds===4, w:4, who:'o', say:['Human, elf, dwarf, halfling. They\'ve only got one plan. We\'ve got four.','Four peoples, one fire. My mother would never believe it.'] },
  { when:f=>f.plain&&f.n>1, w:6, who:'o', say:['None of us has a trade yet. We\'re just stubborn.','We don\'t even know what we\'re good at yet. Neither do they.'] },
  { when:f=>f.multis>1, w:5, who:'o', say:['Half of us used to be two people. Let them count that.'] },
  { when:f=>!f.heal&&f.downs>1, w:7, who:'o', say:['We keep falling over, and none of us can mend a wound.'] },
  { when:f=>f.fighters>1, w:3, who:'o', say:['Two shields in front. That\'s practically a wall.'] },
  { when:f=>!f.slow&&!f.plain, w:3, who:'o', say:['They\'re quick, and we\'ve nothing to slow them down.','They run, and we stand still. One day that\'ll matter.'] },
  { when:f=>f.n===2, w:3, who:'o', say:['There are two of us. That\'s one each side of the road.'] },
  { when:f=>f.next.stronghold, w:4, who:'c', say:['That\'s not a camp. That\'s a fortress. Right.','That gate opens from the inside. We\'ll have to be rude.'] },
  { when:()=>true, w:1, who:'c', say:['[next], then. Stay close to me.','They\'ve been busy. So have we.','I can smell their fires from here.','It\'s a long road. Good. I like roads.','I\'d rather go now than think about it.'] },
];
const KIND_NAMES = { human:'humans', elf:'elves', dwarf:'dwarves', halfling:'halflings' };
