// Warden's Watch: the words and the timing of the four story panels played after a region. The engine is in panels.js, the art in panel-art.js.
// ===================== PANEL WORDS =====================
// PANEL_TIME: seconds from the moment a panel opens. The picture (panel-art.js), the bubbles and the sounds (panels.js) all read it.
//   say = the first bubble; word = the big caption; snd = [beat, sound in SFX] pairs.
const PANEL_TIME = {
  slide:0.45, gap:0.15, lip:14, base:0.8, perChar:0.034, min:1.5, tail:0.4,   // lip = px of the picture under the caption's plate; a bubble stays base + perChar * its length, at least min; tail = the breath before the next panel
  held:  { torch:0.45, leave:0.6, eyes:1.5, word:0.25,  say:1.3, end:3.0, snd:[['leave','panelWind'],['torch','flameStrike'],['eyes','drums']] },
  healed:{ fire:0.3,  shadows:0.7, full:1.7, word:0.25, say:1.4, end:2.8, snd:[['fire','flameStrike'],['shadows','panelFire'],['full','fuseChord']] },
  rose:  { step1:0.4, step2:0.95, step3:1.5, raise:1.75, word:0.5, say:2.1, end:3.4, snd:[['step1','place'],['step2','level'],['raise','laurel']] },
  they:  { wings:0.35, eyes:1.15, roar:1.4, word:0.5, say:1.9, end:3.4, snd:[['wings','drums'],['eyes','panelWind'],['roar','boss']] },
};
// A row is { when(f), w (weight), m (the hero it is about), say:[...] }. The heaviest row that fits is used, and its next line each time.
// A line is a short exchange, "c: ... | o: ...": people answer each other, they do not make speeches. f = panelFacts() in panels.js.
// Who: c the main character, m the hero the row is about, o another hero. If m is the main character, somebody else takes c's part.
// Text may use [c] [m] [o] (their names), [boss] [region] [next] [second] (who m merged with) [n] [lives] [kind].
// VOICE (Ravi: natural talk, with Ed Greenwood's dialogue as the inspiration, craft only: never his names, places or wording). Old
// friends round a fire: they tease, dodge, change the subject to supper, and mean it kindly. Warm and wry, never a speech or a slogan.
// LENGTH: three bubbles at most, 16 words a bubble. Heroes can be anyone: no gender, no species.
const PANEL_WORDS = {
  held:[[f=>f.clean,'Nobody passed.'],[f=>f.close,'You barely held.'],[()=>true,'You held.']],
  healed:[[f=>f.joined,'You made room.'],[f=>f.downs>0||f.close,'You healed.'],[()=>true,'You rested.']],
  rose:[[f=>f.news==='fused'&&f.star.cls.length===2,'Two became one.'],[f=>f.news==='rank','You rose.'],[()=>true,'You grew.']],
  they:[[f=>f.over,'It is over.'],[f=>f.news==='fused','They became many.'],[()=>true,'So did they.']],
};
const PANEL_HELD = [   // on the road that was just held
  { when:f=>f.solo, w:20, say:[
    'c: Well held, everyone. ...Everyone being me.',
    'c: I ought to hire somebody, if only to have someone to complain to.',
    'c: Nobody saw that. It was very good, and nobody saw it.',
  ] },
  { when:f=>f.close&&f.lives===1, w:11, say:[
    'c: One more of them. One, and we\'d have lost the gate. | o: Aye, but there wasn\'t one more. | c: Say that again. Slowly.',
  ] },
  { when:f=>f.bossMC, w:10, say:[
    'o: You walked straight up to [boss]. Alone! | c: It seemed quicker. | o: Never do that again. It was magnificent.',
  ] },
  { m:f=>f.bossBy, when:f=>f.bossBy, w:9, say:[
    'm: That\'s [boss] down, and I\'d planned a much better last word. | c: Why, what did you say? | m: "Ha." It\'s been a long day.',
    'c: You dropped [boss]? You? | m: Don\'t sound so surprised, [c]. | c: I\'m not surprised. I\'m delighted. It\'s the same face.',
    'c: [boss] was twice your size! | m: Only to begin with. | c: Sit down. I\'ll find the good bottle.',
    'm: If anybody asks, [boss] was bigger than that. | c: Bigger than what? | m: Than whatever they\'ve heard.',
    'c: How did you bring down [boss]? | m: I shut my eyes and swung. | c: We\'ll tell people it was skill.',
    'm: I had a good look at [boss], close to. | c: And? | m: I don\'t recommend it. The breath alone.',
    'c: So, [boss]. Was it hard? | m: You were standing right there! | c: I had my hands over my eyes.',
  ] },
  { m:f=>f.downed, when:f=>f.downs>1, w:8, say:[
    'm: Down [n] times, by my count. | c: And up [n] times, by mine. | m: That\'s a kinder way to count it.',
    'c: Don\'t get up. You\'ve fallen over [n] times today. | m: I\'ve had a very good look at the sky. | c: Then have a good look at this soup.',
  ] },
  { m:f=>f.downed, when:f=>f.downed, w:7, say:[
    'm: I only fell over the once. | c: You were flat on your back, snoring. | m: Resting, [c]. There\'s an art to it.',
    'm: You came back for me. | c: Well, you owe me four silver. | m: And here I was, getting misty.',
  ] },
  { when:f=>f.close, w:6.5, say:[
    'o: Are we alive? Somebody pinch me. | c: You\'ve an arrow in your hat. | o: Ah. I thought there was a draught.',
    'c: Who\'s still on their feet? | o: That depends. Does leaning count? | c: Today it does. Help me shut this gate.',
    'o: That was too near, [c]. | c: I know how near it was. I was holding the gate. | o: Then you\'ll want this flask more than I do.',
    'o: We were down to [lives] at the gate. I counted twice. | c: What did you get the first time? | o: I\'d rather not say.',
  ] },
  { m:f=>f.top, when:f=>f.share>.5, w:6, say:[
    'c: You might have left a few for the rest of us, [m]. | m: I looked round, and you were all admiring. | c: We were catching our breath. Admiringly.',
    'm: My arm\'s about to drop off. | c: Which one? | m: The one that did all the work today.',
  ] },
  { when:f=>f.traps>.15, w:5, say:[
    'o: Those spikes did half the work, you know. | c: Then go and thank the spikes. | o: I did. They were a bit sharp with me.',
  ] },
  { when:f=>f.clean, w:5, say:[
    'c: Count them again. | o: I\'ve counted three times, [c]. Nobody got by. | c: Then count slower. I\'m enjoying it.',
    'o: Not one! Not so much as a hat got past us! | c: Don\'t crow. It\'s bad luck. | o: Let me have one crow. A small one.',
    'c: It\'s very quiet. That\'s never happened before. | o: Should we be worried? | c: We should have supper. Then we\'ll worry.',
    'o: I\'d a whole speech ready, in case we lost. | c: Well, keep it for next time. | o: It\'s a very good speech, [c].',
  ] },
  { when:f=>f.lost>5, w:3, say:[
    'c: Too many of them got through. | o: They came round that bend like beer from a barrel. | c: Then next time we\'ll stand nearer the tap.',
    'o: You\'re scowling, [c]. | c: We held it. It didn\'t feel like holding it. | o: It never does, till somebody buys you a drink for it.',
  ] },
  { when:()=>true, w:1, say:[
    'o: There they go! Shall we chase them? | c: In these boots? | o: Oh, good. I was hoping you\'d say no.',
    'c: Is anybody hurt? The truth, mind. | o: Only my pride, and that\'s an old wound. | c: Then sit down before it opens again.',
    'o: So that\'s [region]. I\'d pictured it with less screaming. | c: Most of that was you. | o: It\'s a battle cry, [c]. It\'s traditional.',
    'o: I found a boot. Is it yours? | c: Does it look like one of mine? | o: No, it\'s much nicer. I\'m keeping it.',
    'c: A few slipped by us. | o: They\'ll find the next town empty and the tavern shut. | c: Poor devils. Nobody deserves that.',
    'o: Can you hear my knees knocking? | c: I thought that was drums. | o: Tell everyone it was drums.',
    'c: That\'s [region] held. Light the beacon. | o: What with? You sat on the tinderbox. | c: Then wave something.',
    'o: Somebody\'ll make a song out of this one. | c: And they\'ll get your name wrong. | o: They always do. I\'ve stopped correcting them.',
  ] },
];
const PANEL_REST = [   // only when the campaign story has nothing to say by this fire
  { when:f=>f.solo, w:9, say:[
    'c: It\'s a quiet fire with one. I\'ve already heard all my stories.',
  ] },
  { when:f=>f.downs>0, w:5, say:[
    'c: Here, drink this. | o: What\'s in it? | c: Don\'t ask, and don\'t breathe in.',
  ] },
  { when:()=>true, w:1, say:[
    'c: Boots off, everybody. | o: You\'ll be sorry you said that. | c: ...Boots back on, everybody.',
    'o: Who made this stew? | c: Why, what\'s wrong with it? | o: Nothing! That\'s how I knew it wasn\'t you.',
  ] },
];
const PANEL_PRAISE = {   // a friend (c) calls up the hill to the hero who has grown the most (m), by what is new (heroNews in heroes.js)
  rank:[
    'c: Look at you! When did that happen? | m: Somewhere between the first lot of mud and the second.',
    'c: I knew you when that cloak dragged on the floor. | m: You kept treading on it.',
    'c: Do we bow to you now, or will a nod do? | m: A nod will do. And you carry the tent.',
    'c: You\'re glowing, [m]. I mean it, there\'s a light. | m: I know. It\'s murder trying to sleep.',
  ],
  fused:[
    'c: I keep putting out two bowls for you. | m: Well, don\'t stop! We\'re both hungry.',
    'c: So which of you do I thank? | m: Both. But [second] gets shy about it.',
    'c: Is it crowded in there? | m: Only when [second] starts singing.',
  ],
  boss:[
    'c: They\'ll be drinking to you for that one, [m]. | m: Then I hope they\'re buying.',
    'c: Weren\'t you frightened of [boss]? | m: Terrified! But the door was further away.',
  ],
  pot:[
    'c: You\'ve been practising at night. We could all hear you. | m: You said you were asleep!',
    'c: Where have you been hiding that? | m: Behind your snoring, mostly.',
  ],
  abil:[
    'c: Do that trick again, only slower. | m: If I do it slower, my sleeve catches fire.',
    'c: Who on earth taught you that? | m: They asked me not to say.',
  ],
  lv:[
    'c: You got up this hill faster than I did. | m: You stopped to admire the view. Four times.',
    'c: You didn\'t use to stand like that, [m]. | m: It\'s the new boots. They won\'t let me slouch.',
    'c: You\'re getting rather good at this. | m: Say it louder. They didn\'t hear you at the back.',
  ],
  isNew:[
    'c: That\'s your first road done. How was it? | m: I was told there\'d be stew.',
    'c: Well, you\'re one of us now. Sorry about that. | m: I\'ve been in worse company. Not often.',
  ],
  any:[
    'c: It\'s the same old hill, isn\'t it? | m: Is it? I remember it being taller.',
    'c: Rest your feet while you can. | m: My feet stopped talking to me at the last bridge.',
  ],
  cls:{
    fighter:[
      'c: That\'s a great deal of steel you\'re wearing. | m: Somebody has to stand in front. I may as well be shiny.',
      'c: Can you see anything out of that helmet? | m: I can see where you\'re hiding.',
    ],
    wizard:[
      'c: Don\'t tell me you read the whole book. | m: Even the page that said not to.',
      'c: How far back should I stand? | m: Further. No, a bit further than that.',
    ],
    druid:[
      'c: You\'ve a leaf in your hair. | m: Leave it. Something\'s living under it.',
      'c: Are you arguing with that tree? | m: It started it.',
    ],
    sorcerer:[
      'c: Your hands are sparking again. | m: I know. Don\'t pass me the good cups.',
      'c: Did it hurt, the lightning? | m: Only the first time. Mind the kettle.',
    ],
    cleric:[
      'c: I feel better just standing next to you. | m: That\'ll be the light. Or you\'ve finally eaten something.',
      'c: Put in a good word for me up there, would you? | m: I did. They asked for a second opinion.',
    ],
  },
};
// The villain of the story answers how you did: clean (nobody passed), close (6 lives or fewer), else some.
// The first time each result happens it gets its own answer; after that he says road[n], the line for the nth road since the start.
// After the bar: what the main character (c) or another hero (o) says back.
const PANEL_VILLAIN = {
  nib:      { clean:'Not a scratch on you. Now I shall have to start trying. | c: Take your time, Marshal. We\'ll be here.', some:'My scouts got through, you know. They speak highly of your kitchen. | o: They ate the kitchen?', close:'One more push and that gate is mine. By law. | c: By law, you\'ll wipe your feet first.',
    road:['A hat tax. My idea. You would be amazed what people will sign. | o: I\'d sign it, if he taxed yours first.','His Majesty is drawing on the maps again. I use the good ones. | c: Then you\'ll know the way home.','I let him choose the banners. It keeps him away from the army. | o: They were very nice banners.','You keep walking towards us. Nobody has ever done that on purpose. | c: We took a wrong turn, and liked it.','He asked about you today. I told him you were a merchant. | o: A merchant! In those shoes?','I have a crown that fits me. I had it measured. | o: Who measures their own head?','Somebody has been leaving doors open. I shall find out who. | c: I shouldn\'t worry. It\'s only a draught.','One road left, and I am standing on it. | c: Then kindly stand somewhere else.'] },
  treaty:   { clean:'You hold a road well, Warden. You hold it for thieves. | c: I hold it for whoever\'s behind me. You\'d do the same.', some:'Some of mine got past you. They went home. That is all we want. | c: Then I\'m glad they got home. I mean that.', close:'You are tired. So am I. Read the paper. | c: I\'ve read it, Oska. That\'s what\'s keeping me up.',
    road:['I have the paper with me. I always have the paper with me. | o: She\'ll wear it out, at this rate.','My people sleep in ditches beside land with their name on it. | c: I know. I\'ve walked past them.','You fight like someone who thinks it will be over soon. | c: I fight like someone who wants supper.','My mother planted those trees. She is buried under one. | o: ...Which one? We\'ll camp somewhere else.','Do they tell you why you hold this road? Ask them. | c: I asked. They changed the subject.','I had more hair when I wrote the first letter. | o: I had more hair when we started this march.','The young ones want to burn it all. I am the patient one, Warden. | c: Then keep them patient one more day.','One more road. Bring something to write with. | c: I\'ll bring a pen. I\'m promising nothing.'] },
  foundling:{ clean:'Good line. Who taught you that? Oh. We had the same teacher. | c: We did. He never liked my line, either.', some:'You left the gap by the ditch. You always leave the gap by the ditch. | c: And you always told me about it at breakfast.', close:'I could hear you holding the gate shut. You\'re good at that. | c: ...I heard you too, Wick.',
    road:['I walked your line last night. Nobody looked up. | c: I looked up. I just didn\'t call out.','I still wake at third bell. Do you? | c: Every night. I lie there and listen for the ford.','Same bread, same bunks. Then only one of us got a door. | c: I know which side I was on, Wick.','I know where you\'ll stand tomorrow. You know I know. | c: And I know you never could stand still.','They follow me because I go back for people. | c: So do I. I\'m late, that\'s all.','You could still ask me how long I knocked. | c: I know how long. I counted.','I had a speech ready for you. I keep changing the end. | c: So does mine. Bring them both.','One more road. I\'ll leave a light on. That\'s what we said, isn\'t it? | c: That\'s what we said.'] },
  rollcall: { clean:'Well held. Who relieves you? | c: Nobody, Warden. We take it in turns to nap.', some:'There are gaps in your line. I have people for gaps. | o: She\'s not having me. I\'ve plans.', close:'I know that sound. That is a line about to break. Close up. | c: Close up, all of you. ...She\'s right, you know.',
    road:['Somebody is walking about up there. Boots on, whoever it is. | o: I\'m taking my boots off, very quietly.','Two hundred names. I have not dropped one. | c: I believe you, Warden.','It is cold on the wall. It has been cold for some time. | o: You\'d think somebody would\'ve sent up a blanket.','Who gave the order to stand down? Nobody gave the order. | c: I wish I could tell you that somebody did.','I can hear new voices. Good. We were short. | o: Nobody say anything. Nobody cough.','The relief is late. They will have had trouble on the road. | c: They had trouble, Warden. That\'s one word for it.','Keep the fires low. They can see us from the hills. | o: ...Should we? Put the fire down a bit?','One name left. I will not start without it. | c: Then wait for me, Warden. I\'m coming up.'] },
  nights:   { clean:'You kept every hour. How careful you are. | c: Somebody has to, with you about.', some:'You let a few minutes go. I have them here. | c: Keep them. I wasn\'t using them well.', close:'It is nearly dark where you are. I can tell. | o: It\'s nearly dark, and it\'s nearly noon. I hate this.',
    road:['The days are getting shorter. Had you noticed? I had. | c: We\'d noticed. The cockerel\'s very upset.','I keep them in jars. The mornings are the loudest. | o: He keeps mornings in jars. Like pickles.','You hurry so. You have so much, and you hurry. | c: We hurry because you keep taking it.','Your lantern looks smaller from here. | c: It looks big enough from here.','It was only an hour. They were only an hour late. | c: I know. I\'m sorry. It still isn\'t yours.','I have forgotten the queen\'s voice. I have not forgotten the bell. | o: Don\'t look at me like that. I\'m not crying.','It is nearly enough. I have counted it twice. | c: It\'ll never be enough. You know that.','One more night, and then I shall see them come over the hill. | c: And after that, nobody sees anything.'] },
  welcome:  { clean:'You turned them all away. They had walked so far. | c: They\'d walked far enough. That was the point.', some:'Some of them got home tonight. Listen. Someone is laughing. | o: I can hear it. I wish I couldn\'t.', close:'You are so tired. I have beds for all of you. | o: What sort of beds? ...I\'m only asking.',
    road:['I have set a place for each of you. There is no hurry. | c: That\'s kind. We\'ve eaten.','A boy came home to his mother today. You would have stopped him. | c: And how old does she look this morning?','They do not hurt any more. I made sure of that first. | c: It\'s not them I\'m worried about.','I was a healer, you know. I still am. | c: Then you know when to let go of a hand.','You mend them, and they break again. I only mend them once. | o: Mending\'s the job. You just keep doing it.','Someone you miss has been asking after you. | c: Don\'t. Don\'t you dare.','I forget which of them I knew. They all hold my hand the same way. | o: She sounds worn out. Somebody should tell her.','The table is nearly full. Come in out of the cold. | c: Give us a minute. It\'s a long road down.'] },
  hatchling:{ clean:'Lovely work, dear. That is just how I would raise one. | c: I\'m not your dear, and this isn\'t your pit.', some:'You let some go. Mine never let any go. | c: No. I\'ve seen the collars.', close:'It saw you nearly lose. It will remember that. | c: Good. It saw us get back up as well.',
    road:['It will want meat soon, dear. Then it will want more. | o: It had my supper. Does that count?','Karrath was sweet once, too. She slept in my hood. | c: What did you do to her, Sear?','Love is only a longer chain. Mine are at least honest. | c: That\'s what people say when they\'re holding one.','How big is it now? No, don\'t tell me. I\'ll see. | o: Bigger than my patience.','It will do anything you ask. That is what should frighten you. | c: It frightens me every day. That\'s why I\'m careful.','Mine has stopped looking at me. They do, in the end. | c: I wonder why.','One of them has to lose, dear. I have only ever kept winners. | c: You kept one. You buried the rest.','Bring it to me. It ought to meet its family. | c: It\'s met them. It\'s sitting on my foot.'] },
  tithe:    { clean:'No losses. I shall have to enter that by hand. | c: Do. And press hard, I\'d like it to show.', some:'A few got through. I have marked them as a deposit. | o: A deposit! Can he do that?', close:'You are almost overdrawn. I did send a letter. | o: We used the letter to light the fire.',
    road:['You have been moved to a different ledger. It is a thinner one. | o: Is a thinner one better or worse?','A tenth is very fair. I have seen what happens at a fifth. | c: Then you give them your tenth.','You are costing me a great deal of ink. | c: Good. I\'ll stand you another bottle.','Every name is in here. I write them all myself. In my best hand. | c: Then you\'ll have no trouble reading them out.','She is a light sleeper. Do keep your voice down. | o: Why are we whispering? Why am I whispering?','I was a tenth once. I was very good with numbers. | c: Then you, of all people, should know better.','Nobody has ever asked to see the total. Please don\'t. | c: I\'m asking.','Your account closes on the next road. I have ruled the line. | c: Then I\'ll come and settle it in person.'] },
  chosen:   { clean:'Not one got past you. Do you see now why they kneel? | o: Nobody\'s kneeling. I dropped a spoon.', some:'You let a few go by. It is a heavy thing, being followed. | c: I\'m not leading them. We\'re all just going the same way.', close:'They nearly died for you tonight. They would do it again. | c: That\'s why it won\'t be for you.',
    road:['One of you doesn\'t sleep any more. Ask who. | o: It\'s me. I don\'t sleep. It\'s the snoring.','I never push. I only leave the door open. | c: Then I\'ll shut it. There\'s a draught.','They look at your fire and count who is looking back. | o: I was counting the sausages, if you must know.','You are kind to them. That will make it so much easier. | c: You say that as if it were a fault.','I have had many hands. I remember every one of them. | c: Then give them back.','Someone will let you down soon. Someone always does. | o: I\'ve let everyone down since breakfast. They\'re still here.','I am not your enemy. I am only what comes afterwards. | c: Then you can wait your turn.','One road left. Come alone, if you can bear to. | o: Alone? Not likely. Who\'d carry the pot?'] },
};
const PANEL_ANSWER = [   // then somebody else, about the road ahead and who is there to walk it
  { when:f=>f.over&&f.solo, w:20, say:[
    'c: Listen to that. Nothing at all. It\'s wonderful.',
  ] },
  { when:f=>f.over, w:19, say:[
    'o: So what do we do tomorrow? | c: Sleep. | o: And after that? No, really. What do people do?',
    'o: Listen to that. | c: I can\'t hear anything. | o: I know! Isn\'t it lovely?',
  ] },
  { m:f=>f.weak, when:f=>f.weak, w:9, say:[
    'm: Put me in front tomorrow. The dead can\'t abide the light.',
    'm: I\'ve a blessing saved up for this lot. It\'s rather a loud one.',
  ] },
  { when:f=>f.foe==='undead'&&!f.weak, w:8, say:[
    'o: It\'s holy light they\'re afraid of, and all we\'ve got is a lantern.',
    'o: You can\'t frighten the dead. I\'ve tried pulling faces.',
  ] },
  { m:f=>f.chill, when:f=>f.foe==='dragonkin'&&f.chill, w:8, say:[
    'm: Dragons can\'t stand the cold, and I\'ve been saving up a winter.',
    'm: Say the word, and I\'ll make it snow on every one of them.',
  ] },
  { m:f=>f.muted, when:f=>f.muted, w:7, say:[
    'm: My fire won\'t bother a dragon. I\'ll hold the coats.',
  ] },
  { when:f=>!f.heal&&f.downs>1, w:7, say:[
    'o: We keep falling over, [c], and not one of us can mend a sock.',
  ] },
  { when:f=>f.same&&f.n>2, w:6, say:[
    'o: [n] [kind] on one road. They\'ll think they\'re seeing double.',
    'o: We\'re all [kind], [c]. So who\'s going to be the sensible one?',
  ] },
  { when:f=>f.plain&&f.n>1, w:6, say:[
    'o: Not one of us has a trade yet, [c]. Unless being stubborn counts.',
    'o: We\'ve no idea what we\'re good at. But then, neither have they.',
  ] },
  { when:f=>f.multis>1, w:5, say:[
    'o: Half of us used to be two people. No wonder we\'re short of spoons.',
  ] },
  { when:f=>f.next.stronghold, w:4.5, say:[
    'o: That\'s no camp, [c]. That\'s a fortress. Did anybody bring a ladder?',
    'o: Big walls, iron gate. Do we knock?',
  ] },
  { when:f=>f.kinds===4, w:4, say:[
    'o: Human, elf, dwarf and halfling. We can\'t even agree on breakfast.',
    'o: Four peoples and one frying pan. If we can live with that, we can manage them.',
    'o: I\'ve counted heads. One of every sort. We\'re practically a parade.',
  ] },
  { when:f=>f.fighters>1, w:3, say:[
    'o: We\'ve two shields in front. I mean to stand behind both of them.',
  ] },
  { when:f=>!f.slow&&!f.plain, w:3, say:[
    'o: They\'re quick, that lot. All we\'ve got to slow them down is bad language.',
    'o: Can any of us run that fast? No? Then we\'d better hit harder.',
  ] },
  { when:f=>f.n===2, w:3, say:[
    'o: Well, there\'s two of us. That\'s one for each side of the road.',
  ] },
  { when:()=>true, w:1, say:[
    'o: Is it [next] tomorrow, then? I\'ll wash my other shirt.',
    'o: I can smell their cooking from here. They\'ve got bacon, [c].',
    'o: Couldn\'t we go now? I\'d sooner walk than lie awake.',
    'o: Well, that lot sound cheerful.',
    'o: Do you suppose they\'re saying the same about us?',
    'o: I\'ve got a stone in my boot. I\'m calling it a lucky one.',
    'o: It\'s a long road. Wake me when there\'s breakfast.',
  ] },
];
const KIND_NAMES = { human:'humans', elf:'elves', dwarf:'dwarves', halfling:'halflings' };
