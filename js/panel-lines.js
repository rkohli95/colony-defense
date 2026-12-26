// Warden's Watch: the timing of every painted story panel, and the words that follow from how a region went. The engine is in panels.js, the art in panel-art.js.
// ===================== PANEL WORDS =====================
// PANEL_TIME: seconds from the moment a panel opens. The picture (panel-art.js), the bubbles and the sounds (panels.js) all read it.
//   say = the first bubble; word = the big caption; snd = [beat, sound in SFX] pairs.
const PANEL_TIME = {
  slide:0.45, gap:0.15, lip:14, wait:10, base:0.8, perChar:0.034, min:1.5,   // lip = px of the picture under the caption's plate; wait = a line moves on by itself after this long, unless the arrow or a tap does it sooner (the last line of a film waits for the player); base + perChar * length, at least min = how long somebody is seen talking
  held:  { torch:0.45, leave:0.6, eyes:1.5, word:0.25,  say:1.3, end:3.0, snd:[['leave','panelWind'],['torch','flameStrike'],['eyes','drums']] },
  healed:{ fire:0.3,  shadows:0.7, full:1.7, word:0.25, say:1.4, end:2.8, snd:[['fire','flameStrike'],['shadows','panelFire'],['full','fuseChord']] },
  rose:  { step1:0.4, step2:0.95, step3:1.5, raise:1.75, word:0.5, say:2.1, end:3.4, snd:[['step1','place'],['step2','level'],['raise','laurel']] },
  they:  { wings:0.35, eyes:1.15, roar:1.4, word:0.5, say:1.9, end:3.4, snd:[['wings','drums'],['eyes','panelWind'],['roar','boss']] },
  hearts:{ word:0.4, say:1.3, end:3.0, snd:[['word','panelNight']] },
  vigil: { light:0.4, shadow:0.8, word:0.5, say:1.9, end:3.4, snd:[['light','flameStrike'],['shadow','panelLow']] },
  stranger:{ step:0.5, word:0.5, say:1.7, end:3.2, snd:[['step','panelNight']] },
  arrive:{ rise:0.45, march:0.6, roar:1.35, word:0.2, say:2.1, end:3.6, snd:[['rise','wave'],['march','drums'],['roar','boss']] },
  stand: { rise:0.3, raise:0.95, word:0.4, say:1.3, end:2.8, snd:[['rise','stand'],['raise','fuseChord']] },
  dawn:  { walk:0.2, word:0.5, say:1.9, end:3.4, snd:[['walk','panelWind']] },
  broke: { ridge:0.3, light:4.2, word:0.4, say:1.2, end:2.8, snd:[['ridge','panelLow'],['light','flameStrike']] },
  ending:{ word:0.5, say:1.7, end:3.4, snd:[['word','panelLow']] },
};
// A row is { when(f), w (weight), m (the hero it is about), say:[...] }. The heaviest row that fits is used, and its next line each time.
// A line is a short exchange, "c: ... | o: ...": people answer each other, they do not make speeches. f = panelFacts() in panels.js.
// Who: c the main character, m the hero the row is about, o another hero. If m is the main character, somebody else takes c's part.
// Text may use [c] [m] [o] (their names), [boss] [region] [next] [second] (who m merged with) [n] [lives] [kind].
// `say` may be keyed by species: that of the hero the row is about (m), or of the one who answers (o). A line that shows how somebody feels
// belongs in a keyed row, because no two species talk alike:
//   human     short and plain, always counting the time; asks things straight out
//   elf       exact and unhurried, remembers everything, never shortens a word (elvish(), below, sees to that in every scene)
//   dwarf     few words, mostly numbers and facts; never says what they feel, says what they will do about it
//   halfling  talks in a rush, of home and supper, and is the only one who says they were frightened
//   any       in a keyed row: lines that would suit any of the four, used as well
// WITHIN: a row with m = f.soul is about a hero who was merged into another (together.js) and speaks from inside. It must read right whoever carries
// them, c or somebody else, so say "somebody's heart", not "your heart". o is always a hero with a body of their own.
// MOOD: a region with `grim` in STORIES uses PANEL_GRIM instead of the tables here: nobody jokes beside a grave. grim:2 = nobody speaks at all.
// VOICE (Ravi: natural talk, with Ed Greenwood's dialogue as the inspiration, craft only: never his names, places or wording). Old
// friends round a fire: they tease, and mean it kindly. Never a speech or a slogan.
// LENGTH: three bubbles at most, 16 words a bubble. Heroes can be anyone: no gender, and no species except where the row is keyed by it.
const PANEL_WORDS = {
  broke:[[f=>f.tries>1,'It broke again.'],[()=>true,'The line broke.']],
  held:[[f=>f.grim===2,'Nobody spoke.'],[f=>f.clean,'Nobody passed.'],[f=>f.close,'You barely held.'],[()=>true,'You held.']],
  healed:[[f=>f.joined,'You made room.'],[f=>f.grim&&!f.over,'Nobody slept.'],[f=>f.downs>0||f.close,'You healed.'],[()=>true,'You rested.']],
  rose:[[f=>f.news==='fused'&&f.star.cls.length===2,'Two became one.'],[f=>f.news==='rank','You rose.'],[()=>true,'You grew.']],
  stranger:[[()=>true,'Somebody came.']],
  they:[[f=>f.over,'It is over.'],[f=>f.news==='fused','They became many.'],[()=>true,'So did they.']],
};
// The line fell (`broke`, before Retry): the villain says one thing, one hero answers, and you go again. f.tries = times it broke here.
const PANEL_BROKE = {
  villain:{
    nib:'We won? We won! Quick, somebody write down what we did.',
    treaty:'It gives me no joy, Warden. Go home. Let this be the end of it.',
    foundling:'You can stay down, you know. Nobody here would think less of you.',
    rollcall:'That is how mine went, too. On your feet. The watch is not over.',
    nights:'There. Now you know how quickly it goes.',
    welcome:'Hush. You tried so hard. Lie still, and I will come to you.',
    hatchling:'Get up, dear. The ones who stay down are no use to me.',
    tithe:'One road, lost. Sign here, please. No? Then I shall sign for you.',
    chosen:'They fell, and it was you they looked at. How heavy that must be.',
  },
  first:[
    { when:f=>f.solo, w:20, say:['c: Well. Nobody saw that but me. Once more.'] },
    { m:f=>f.downed, when:f=>f.downed, w:9, say:{
      human:['m: That was me, flat in the mud. It won\'t be me next time.'],
      elf:['m: I fell, and the road went with me. I should like to try that again.'],
      dwarf:['m: I went down. Line went with me. Won\'t happen twice.'],
      halfling:['m: I\'m sorry! I kept getting up, and they kept being there! Let me try again.'],
    } },
    { m:f=>f.soul, when:f=>f.soul&&f.n<2, w:9, say:{   // everybody is in one hero: the voice comes from inside
      human:['m: That was both of us. Up. I know which minutes we lost.'],
      elf:['m: I saw where it broke, through your eyes. Stand there this time.'],
      dwarf:['m: Still in one piece. Good. Go again.'],
      halfling:['m: I\'m still here! Are you still here? Good. Again, then.'],
    } },
    { when:()=>true, w:1, say:{
      human:['o: We lost it by minutes. I know which ones. Come on.','o: Everyone breathing? Then we\'ve got till morning to put it right.'],
      elf:['o: I saw where it broke. I will stand there this time.','o: I have lost better roads than this, and taken them back.'],
      dwarf:['o: Four gaps. I can mend four gaps.','o: Road\'s still there. So are we.'],
      halfling:['o: That was horrible! Is everyone here? Good. Then we\'re doing it again, properly.','o: I was so frightened I forgot to run away. So that\'s something.'],
    } },
  ],
  second:[
    { when:f=>f.solo, w:20, say:['c: Again, then.'] },
    { m:f=>f.soul, when:f=>f.soul&&f.n<2, w:9, say:{   // everybody is in one hero: the voice comes from inside
      human:['m: That\'s twice. Let me pick the spot.'],
      elf:['m: Twice is not yet a habit.'],
      dwarf:['m: Move one thing. Then again.'],
      halfling:['m: Right. Eat something. I can\'t, so you\'ll have to.'],
    } },
    { when:()=>true, w:1, say:{
      human:['o: That\'s twice. We do it differently now.'],
      elf:['o: Twice is not yet a habit.'],
      dwarf:['o: Move one thing. Then again.'],
      halfling:['o: Right. Supper first. Then them.'],
    } },
  ],
  won:[   // at the next fire, once it was held after all
    { m:f=>f.soul, when:f=>f.soul&&f.n<2, w:9, say:{   // everybody is in one hero: the voice comes from inside
      human:['m: [nth] time. I counted. | c: You had nothing else to do.'],
      elf:['m: We held it the [nth] time. | c: I was there.'],
      dwarf:['m: [nth] time. | c: You counted? | m: It\'s quiet in here.'],
      halfling:['m: We did it! [nth] go! | c: Not so loud. You\'re in my head.'],
    } },
    { when:()=>true, w:1, say:{
      human:['o: [nth] time. I counted. | c: Did you have to?'],
      elf:['o: We held it the [nth] time. | c: You\'ll remember that for ever, won\'t you? | o: The third bend in particular.'],
      dwarf:['o: [nth] time. | c: You counted? | o: I count everything.'],
      halfling:['o: We did it! [nth] go, but we did it! | c: Nobody has to know that. | o: ...I\'ve told the cook.'],
    } },
  ],
};
const NTH = ['','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'];
const PANEL_HELD = [   // on the road that was just held
  { when:f=>f.solo, w:20, say:[
    'c: Well held, everyone. ...Everyone being me.',
    'c: Nobody saw that. It was very good, and nobody saw it.',
  ] },
  { when:f=>f.close&&f.lives===1, w:11, say:[
    'c: One more of them, and we\'d have lost the gate. | o: There wasn\'t one more. | c: Say that again. Slowly.',
  ] },
  { when:f=>f.bossMC, w:10, say:{
    human:['o: You walked straight up to [boss]. Alone! | c: It seemed quicker. | o: Never do that again. It was magnificent.'],
    elf:['o: You walked up to [boss] alone. | c: It seemed quicker. | o: I have seen that done four times. You are the first to walk back.'],
    dwarf:['o: You went for [boss] on your own. | c: It seemed quicker. | o: Next time, two of us.'],
    halfling:['o: You went right up to [boss]! On your own! I couldn\'t look! | c: It seemed quicker. | o: Don\'t you ever do that again.'],
  } },
  { m:f=>f.soul, when:f=>f.soul&&f.close, w:6.2, say:{
    human:['m: That was near. Somebody\'s heart was going like a drum. | c: Whose? | m: I can\'t always tell, now.'],
    elf:['m: I thought that we were finished. Then I noticed I had thought "we". | c: And? | m: I have not said that in a long time.'],
    dwarf:['m: Two of us behind one shield. That\'s the right number. | c: Did it hurt? | m: Half each.'],
    halfling:['m: I was ever so frightened! And then I wasn\'t, because there\'s always somebody there now. | c: There is. | m: It\'s a bit squashed, mind.'],
  } },
  { m:f=>f.soul, when:f=>f.soul&&f.clean, w:5.4, say:{
    human:['c: Nobody got by, [m]. | m: I know. I was there. It just wasn\'t me with the sore feet.'],
    elf:['m: Nobody passed. I felt that last stroke from the inside. | c: Was it good? | m: It was a little early.'],
    dwarf:['c: Not one got past, [m]. | m: Aye. Left foot\'s too far forward. | c: ...We\'ll see to it.'],
    halfling:['m: Not one! And I could see EVERYTHING from up here! | c: You always could. | m: Not without a box!'],
  } },
  { m:f=>f.soul, when:f=>f.soul, w:4.2, say:{
    human:['c: Are you still in there, [m]? | m: Where would I go? I\'ve no boots on.',
      'm: I never did like this road. | c: You haven\'t got to walk it any more. | m: No. I miss the complaining.'],
    elf:['c: Is it strange in there, [m]? | m: I have lived in a good many houses. This one hums.',
      'm: I saw that blow coming. I said so. | c: I heard you. | m: Yes. That is the part I like.'],
    dwarf:['c: Anything to report, [m]? | m: Strap\'s loose. Third one down. | c: You can feel that?',
      'm: Good arm, this. Needs oil. | c: It\'s an arm. | m: Needs oil.'],
    halfling:['m: I waved to them! Did you see? I borrowed a hand! | c: So that\'s what that was.',
      'm: Can we stop for something to eat? | c: You can still get hungry? | m: I can still get BORED.'],
  } },
  { m:f=>f.bossBy, when:f=>f.bossBy, w:9, say:{
    human:['m: That\'s [boss] down. And I\'d planned a much better last word. | c: What did you say? | m: "Ha." It\'s been a long day.',
      'c: How did you bring down [boss]? | m: I stopped thinking about it. | c: We\'ll tell people it was skill.'],
    elf:['c: You brought down [boss]. | m: I had been watching the left knee since noon. | c: You might have told the rest of us.',
      'm: [boss] looked surprised. They always do. | c: How many have you seen? | m: Enough to be sorry about it.'],
    dwarf:['c: [boss] was twice your size! | m: Then. | c: And now?',
      'c: So, [boss]. Was it hard? | m: It was heavy. | c: That\'s all you\'ve got to say?'],
    halfling:['m: Did you see? I got [boss]! I had my eyes shut! | c: Don\'t tell people that. | m: I\'ve told four already.',
      'c: You dropped [boss]? You? | m: I know! My legs have gone all funny. Hold my arm a minute. | c: I\'ve got you.'],
    any:['c: You dropped [boss]? You? | m: Don\'t sound so surprised, [c]. | c: I\'m not surprised. I\'m delighted. It\'s the same face.',
      'm: If anybody asks, [boss] was bigger than that. | c: Bigger than what? | m: Than whatever they\'ve heard.',
      'c: So, [boss]. What was it like, close to? | m: I don\'t recommend it. The breath alone.',],
  } },
  { m:f=>f.downed, when:f=>f.downs>1, w:8, say:[
    'm: Down [n] times, by my count. | c: And up [n] times, by mine. | m: That\'s a kinder way to count it.',
  ] },
  { m:f=>f.downed, when:f=>f.downed, w:7, say:{
    human:['m: I only lay down for a bit. | c: You were flat on your back. | m: I was, wasn\'t I? How long?'],
    elf:['m: I fell. I had forgotten what the sky looks like from there. | c: Are you hurt? | m: Only embarrassed. Give me your hand.'],
    dwarf:['c: You went down. | m: I got up. | c: I\'m only asking if you\'re hurt.'],
    halfling:['m: You came back for me. I shouted, and you actually came. | c: Of course I came. | m: I know. I just wanted to say it out loud.'],
    any:['c: Let me see that arm. | m: It\'s the other one. | c: Let me see both of them.',
      'm: Who carried me? | c: We took turns. | m: ...All of you?'],
  } },
  { when:f=>f.close, w:6.5, say:{
    human:['o: We were down to [lives] at the gate. | c: I know. I was holding it. | o: How long have we got, till the next lot?',
      'c: Who\'s still on their feet? | o: That depends. Does leaning count? | c: Today it does.'],
    elf:['o: That was the nearest I have come in a very long time. | c: To losing? | o: To caring about it.',
      'c: We nearly lost that gate. | o: I have heard gates break, [c]. That one was about to. | c: I know. I heard it too.'],
    dwarf:['o: Bar\'s cracked. Two hinges gone. | c: But it held. | o: It held. I\'ll see to the hinges.',
      'c: How bad is it? | o: [lives] left at the gate. | c: Then we do it better tomorrow.'],
    halfling:['o: Are we alive? Pinch me. I was ever so frightened, [c]. | c: So was I. | o: Were you? You never looked it.',
      'o: That was too near. | c: I know how near it was. I was holding the gate. | o: Then you have the last of the honey cake.'],
  } },
  { m:f=>f.top, when:f=>f.share>.5, w:6, say:{
    human:['c: You might have left a few for the rest of us, [m]. | m: I was in a hurry. | c: You\'re always in a hurry.'],
    elf:['c: You did most of that by yourself. | m: I had the better view. | c: That was a compliment, [m].'],
    dwarf:['c: You did the work of three today. | m: Four. | c: ...Who\'s the fourth?'],
    halfling:['m: My arm\'s about to drop off! | c: Which one? | m: The one that did all the work. And look, not one of you\'s even sweating.'],
  } },
  { when:f=>f.traps>.15, w:5, say:[
    'o: Those spikes did half the work, you know. | c: Then go and thank the spikes. | o: I did. They were a bit sharp with me.',
  ] },
  { when:f=>f.clean, w:5, say:{
    human:['o: Not one got past! | c: Don\'t crow. It\'s bad luck. | o: One crow. A small one.',
      'c: It\'s very quiet. | o: Let\'s have supper before it notices.'],
    elf:['c: Count them again. | o: I have counted three times. Nobody passed. | c: Then count slower. I\'m enjoying it.',
      'o: Nobody passed. I shall remember today. | c: You remember every day. | o: This one I shall take out and look at.'],
    dwarf:['c: Did anybody get by? | o: None. | c: None at all?',
      'o: Good line today. | c: Was that praise? | o: It was a good line.'],
    halfling:['o: Not one! Not so much as a hat got past us! | c: Go on, then. Say it. | o: We\'re BRILLIANT!',
      'c: Nobody got by. | o: I know! I\'d a whole speech ready, in case we lost, and now I shan\'t need it.'],
  } },
  { when:f=>f.lost>5, w:3, say:{
    human:['c: Too many of them got through. | o: So what do we change? | c: Ask me in the morning.'],
    elf:['c: Too many of them got through. | o: Yes. I could tell you how many. | c: Please don\'t.'],
    dwarf:['c: We held it. It didn\'t feel like holding it. | o: There\'s a gap by the bend. I\'ll fill it.'],
    halfling:['o: You\'re scowling, [c]. | c: They got through, and there are farms down there. | o: I know. I keep thinking about the farms.'],
  } },
  { when:()=>true, w:1, say:{
    human:['o: There they go! Shall we chase them? | c: In these boots? | o: Oh, good. I was hoping you\'d say no.',
      'c: Is anybody hurt? The truth, mind. | o: Not enough to stop. | c: That isn\'t what I asked.'],
    elf:['o: So that is [region]. I came here once, when it was a field. | c: What was it like? | o: Quieter.',
      'c: A few slipped by us. | o: They will not get far. They are running, and it is uphill. | c: You looked?'],
    dwarf:['c: That\'s [region] held. Light the beacon. | o: Lit it. | c: I hadn\'t asked yet.',
      'o: I found a boot. | c: Is it one of ours? | o: Good boot. It is now.'],
    halfling:['o: Can you hear my knees knocking? | c: I thought that was drums. | o: Tell everyone it was drums.',
      'o: Somebody\'ll make a song out of this one! | c: And they\'ll get your name wrong. | o: They always do. I sing it anyway.'],
    any:['c: That\'s [region] held. Wave to the next hill. | o: They\'re waving back. | c: Then somebody\'s still up there. Good.',
      'c: Was that you shouting? | o: It was a battle cry. | c: It was my name.',
      'o: Your hands are bleeding. | c: Are they? | o: Hold still. You never look, do you?',],
  } },
];
const PANEL_REST = [   // only when the campaign story has nothing to say by this fire
  { m:f=>f.soul, when:f=>f.soul, w:4.2, say:{
    human:['m: What\'s for supper? | c: You can\'t taste it. | m: Then tell me about it. Slowly.'],
    elf:['m: Somebody ought to sit nearer to the fire. | c: You can feel it? | m: I can feel that one of us is cold.'],
    dwarf:['m: Fire wants another log. | c: I was about to say so. | m: Aye. I know.'],
    halfling:['m: Is that onions? Somebody tell me that\'s onions! | c: It\'s onions. | m: I KNEW it.'],
  } },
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
  rank:{
    human:['c: Look at you! When did that happen? | m: While I was busy. I\'d have liked to watch.'],
    elf:['c: You\'re glowing, [m]. There\'s a light. | m: My people take centuries over this. I am trying not to look pleased.'],
    dwarf:['c: Do we bow to you now, or will a nod do? | m: Nod.'],
    halfling:['c: You\'re glowing, [m]! | m: I know! It\'s murder trying to sleep. I can see my own feet all night.'],
  },
  fused:[
    'c: I keep putting out two bowls for you. | m: Well, don\'t stop! We\'re both hungry.',
    'c: So which of you do I thank? | m: Both. But [second] gets shy about it.',
    'c: Is it crowded in there? | m: Only when [second] starts singing.',
  ],
  boss:{
    human:['c: Weren\'t you frightened of [boss]? | m: There wasn\'t time. I\'ll do it later.'],
    elf:['c: Weren\'t you frightened of [boss]? | m: Yes. I had thought I was past that. It was almost nice.'],
    dwarf:['c: They\'ll be drinking to you for that one, [m]. | m: They can drink to the axe.'],
    halfling:['c: Weren\'t you frightened of [boss]? | m: Terrified! But you were all watching, and I\'d have never heard the end of it.'],
  },
  pot:{
    human:['c: You\'ve been practising at night. | m: When else is there?'],
    elf:['c: Where have you been hiding that? | m: In plain sight. I practise while the rest of you are asleep.'],
    dwarf:['c: You\'ve been practising at night. | m: Four hundred swings. Then bed.'],
    halfling:['c: You\'ve been practising. We could all hear you. | m: You said you were asleep! Oh, how embarrassing.'],
  },
  abil:{
    human:['c: Who taught you that? | m: Nobody had time. I made it up.'],
    elf:['c: Who taught you that? | m: Somebody you would have liked. I use it to remember them.'],
    dwarf:['c: Do that trick again, only slower. | m: No. It only works fast.'],
    halfling:['c: Do that trick again, only slower. | m: If I do it slower, my sleeve catches fire. Ask me how I know!'],
  },
  lv:{
    human:['c: You got up this hill faster than I did. | m: You stopped to admire the view. Four times.'],
    elf:['c: You\'re getting rather good at this. | m: I was always good at this. I am getting fond of it.'],
    dwarf:['c: You don\'t stand like you used to, [m]. | m: Better boots.'],
    halfling:['c: You\'re getting rather good at this. | m: Say it louder! They didn\'t hear you at the back!'],
  },
  isNew:{
    human:['c: That\'s your first road done. How was it? | m: Loud. When\'s the next one?'],
    elf:['c: Well, you\'re one of us now. | m: So I see. I had meant to keep my distance.'],
    dwarf:['c: Well, you\'re one of us now. | m: Where do I put my pack?'],
    halfling:['c: That\'s your first road done. How was it? | m: Horrible! Is there supper? I met everyone. I like everyone.'],
  },
  any:{
    human:['c: Rest your feet while you can. | m: If I sit down, I won\'t get up.'],
    elf:['c: It\'s the same old hill, isn\'t it? | m: Is it? I remember it being taller.'],
    dwarf:['c: Rest your feet while you can. | m: They\'re feet. They\'re for this.'],
    halfling:['c: You\'re quiet tonight. | m: Am I? I was thinking about my mum\'s kitchen. There\'s a warm step you can sit on.'],
    any:['c: You\'ve been stood there a while. | m: I can see tomorrow from here.',
      'c: Is there room on that rock? | m: There is if you don\'t talk.',
      'c: What are you looking at? | m: The way we came. It\'s longer than I thought.',
      'c: You\'ll catch cold up there. | m: Then bring the blanket, and come and look at this.'],
  },
  cls:{
    fighter:[
      'c: That\'s a great deal of steel you\'re wearing. | m: Somebody has to stand in front. It may as well be somebody shiny.',
    ],
    wizard:[
      'c: Don\'t tell me you read the whole book. | m: Even the page that said not to.',
    ],
    druid:[
      'c: You\'ve a leaf in your hair. | m: Leave it. Something\'s living under it.',
    ],
    sorcerer:[
      'c: Your hands are sparking again. | m: I know. Don\'t pass me the good cups.',
    ],
    cleric:[
      'c: I feel better just standing next to you. | m: That\'ll be the light. Stand as close as you like.',
    ],
  },
};
// Up the hill with nobody at the foot of it: whoever the hero carries answers from inside. By the species of who speaks; grim = in a dark place.
const PANEL_WITHIN = {
  human:{ any:'I pushed. You\'re welcome.', grim:'I\'ve got you. Keep going.' },
  elf:{ any:'I never climbed so high by myself. I would not have admitted that before.', grim:'I am here. Look at the light, not at the road.' },
  dwarf:{ any:'Good climb. Mind the drop.', grim:'Steady. I\'m here.' },
  halfling:{ any:'Look how HIGH we are! Don\'t look down! I looked down!', grim:'I\'m holding on. You hold on too.' },
};
// When the story is dark, the same moments without the jokes.
const PANEL_GRIM = {
  first:[
    { when:f=>f.solo, w:20, say:['c: Get up. There\'s nobody else to do it.'] },
    { m:f=>f.downed, when:f=>f.downed, w:9, say:{
      human:['m: I heard it break. I couldn\'t get up in time. Help me up now.'],
      elf:['m: I lay there and listened to them pass. I will not do that again.'],
      dwarf:['m: Should have held. Didn\'t. Give me your arm.'],
      halfling:['m: I couldn\'t get up. I tried and tried. Don\'t leave me here.'],
    } },
    { m:f=>f.soul, when:f=>f.soul&&f.n<2, w:9, say:{   // everybody is in one hero: the voice comes from inside
      human:['m: Get up. I can\'t do it for you. There are still people behind us.'],
      elf:['m: I know this quiet. Stand up, before it settles.'],
      dwarf:['m: I\'d give you my hand. Get up without it.'],
      halfling:['m: I\'m frightened too. I can feel your heart going. Come on.'],
    } },
    { when:()=>true, w:1, say:{
      human:['o: Don\'t look at the gate. Look at the road. We can still take it back.','o: Get up. Please. There are still people behind us.'],
      elf:['o: I know this quiet. Stand up, before it settles.','o: I will not carry this one as well. We go back.'],
      dwarf:['o: Give me your hand. We\'re not finished.','o: Up. We mourn it after.'],
      halfling:['o: I don\'t want to go back up there. I\'m going, though. I\'m going.','o: Hold on to me a minute. All right. All right, now.'],
    } },
  ],
  second:[
    { when:f=>f.solo, w:20, say:['c: Again.'] },
    { m:f=>f.soul, when:f=>f.soul&&f.n<2, w:9, say:{   // everybody is in one hero: the voice comes from inside
      human:['m: Once more. I\'m not leaving it like this.'],
      elf:['m: Again. I will not leave them this road.'],
      dwarf:['m: Up.'],
      halfling:['m: I\'m with you. I\'m always with you now. Go on.'],
    } },
    { when:()=>true, w:1, say:{
      human:['o: Once more. I\'m not leaving it like this.'],
      elf:['o: Again. I will not leave them this road.'],
      dwarf:['o: Up.'],
      halfling:['o: Stay close to me this time. Please.'],
    } },
  ],
  won:[
    { m:f=>f.soul, when:f=>f.soul&&f.n<2, w:9, say:{   // everybody is in one hero: the voice comes from inside
      human:['m: [nth] time. I counted. | c: So did I.'],
      elf:['m: I remember each time we lost it. | c: Remember this one as well.'],
      dwarf:['m: It held. | c: In the end. | m: That\'s when it counts.'],
      halfling:['m: I didn\'t think we could go back up there. | c: I had you with me.'],
    } },
    { when:()=>true, w:1, say:{
      human:['o: [nth] time. I counted. | c: So did I.'],
      elf:['o: I remember each time we lost it. | c: Remember this one as well.'],
      dwarf:['o: It held. | c: In the end. | o: That\'s when it counts.'],
      halfling:['o: I didn\'t think I could go back up there. | c: You went first. | o: I had my eyes shut.'],
    } },
  ],
  held:[
    { m:f=>f.soul, when:f=>f.soul, w:4.2, say:{
      human:['m: I keep looking for my own hands. | c: Are you all right? | m: Ask me tomorrow. I\'ll still be here.'],
      elf:['m: I felt that one fall. | c: I\'m sorry. | m: Do not be. It is better than feeling it alone.'],
      dwarf:['c: You\'re quiet, [m]. | m: Aye. | c: Stay close. | m: Can\'t do other.'],
      halfling:['m: I shut my eyes, and I could still see. | c: I\'d have spared you that. | m: I know. Keep talking to me.'],
    } },
    { when:f=>f.solo, w:20, say:['c: It\'s done. I\'d thought I would feel better about it.'] },
    { m:f=>f.bossBy, when:f=>f.bossBy, w:9, say:{
      human:['c: You finished it. | m: Somebody had to be quick about it.'],
      elf:['m: It is over. I shut its eyes. | c: Thank you.'],
      dwarf:['c: That was you, at the end. | m: Aye. | c: Are you all right?'],
      halfling:['m: That was me. I did that. | c: I know. Come and stand over here. | m: I don\'t want to talk about it, if that\'s all right.'],
      any:['c: You had the last of it today. | m: I\'d rather have had none of it.',
        'm: Don\'t let anyone cheer. | c: Nobody\'s cheering.',],
    } },
    { m:f=>f.downed, when:f=>f.downed, w:7, say:{
      human:['c: Can you stand? | m: Give me a minute. | c: Take two.'],
      elf:['c: I thought we\'d lost you. | m: So did I. I found that I minded.'],
      dwarf:['c: Can you stand? | m: I\'m standing. | c: You\'re holding on to me.'],
      halfling:['m: I thought nobody was coming. | c: I was coming. | m: I know. I know you were.'],
      any:['c: Lean on me. | m: You\'re hurt as well. | c: Then we\'ll lean on each other.'],
    } },
    { when:f=>f.close, w:6, say:{
      human:['c: How many got to the gate? | o: Don\'t count it tonight. | c: I have to.'],
      elf:['o: That was very nearly the end of us. | c: I know. | o: I wanted somebody to say it.'],
      dwarf:['c: How many left at the gate? | o: [lives]. | c: Close it up.'],
      halfling:['o: Is everyone here? Say you\'re all here. | c: We\'re all here. | o: Say it again.'],
    } },
    { when:()=>true, w:1, say:{
      human:['c: That\'s [region]. | o: Do you ever feel like we won? | c: Not today.','o: How much further is it? | c: Not far. | o: You said that yesterday.'],
      elf:['o: I shall not want to remember this one. | c: Can you choose? | o: No.','c: You\'ve gone quiet. | o: I am listening. There is nothing left out there.'],
      dwarf:['o: Road\'s clear. | c: And you? | o: Road\'s clear.','c: It\'s held. | o: Aye. | c: I don\'t much like what we\'re holding it against.'],
      halfling:['o: I don\'t want my supper. | c: You always want your supper. | o: I know.','o: Can we go somewhere else now? Anywhere. | c: Soon. Stay by me.'],
      any:['c: Leave the drum. | o: We always beat the drum, after. | c: Not here.',
        'c: Is everybody still with me? | o: We\'re with you. | c: Say if that changes. | o: It won\'t.',
        'o: I thought it would feel different, winning. | c: It used to.',],
    } },
  ],
  praise:{
    human:['c: You kept your head today. | m: I\'ll lose it later. When there\'s time.'],
    elf:['c: You\'ve changed, [m]. | m: Yes. I had stopped expecting to.'],
    dwarf:['c: I was glad you were next to me. | m: I\'ll be there tomorrow.'],
    halfling:['c: You were brave today. | m: I wasn\'t. I just didn\'t want to leave you there.'],
    any:['c: Stay where I can see you tomorrow. | m: I was going to say that to you.',
      'c: Have you slept? | m: Have you?',
      'c: It\'s cold up there. Come down. | m: In a while. I want to look at something that isn\'t burning.'],
  },
  answer:[
    { m:f=>f.soul, when:f=>f.over&&f.soul, w:18, say:{
      human:['m: So that\'s it. I thought I\'d see it with my own eyes. | c: You did. | m: I suppose I did.'],
      elf:['m: It is finished. I should like to sit down. | c: So would I. | m: Then we need only one chair.'],
      dwarf:['m: Road\'s quiet. | c: Shall we go in? | m: In a minute. I want to look.'],
      halfling:['m: Is it over? You\'re sure? | c: I\'m sure. | m: Then I\'m having a little cry. I\'ll need to borrow somebody\'s eyes.'],
    } },
    { m:f=>f.soul, when:f=>f.soul, w:1.5, say:{
      human:['m: I\'m still here. I thought you\'d want to know.'],
      elf:['m: I shall be awake. Say my name, if you want company.'],
      dwarf:['m: I said I\'d see this through. Still will.'],
      halfling:['m: Don\'t go quiet tomorrow, will you? I can\'t always see your face, now.'],
    } },
    { when:f=>f.over, w:19, say:{
      human:['o: So that\'s it. What do we do tomorrow? | c: Get up. See who else is up.'],
      elf:['o: Listen. | c: I can\'t hear anything. | o: No. I had forgotten what that was like.'],
      dwarf:['o: Road\'s quiet. | c: Shall we go in? | o: You go. I\'ll sit a while.'],
      halfling:['o: Is it really over? You\'re sure? | c: I\'m sure. | o: Then I\'m going to have a little cry. Don\'t mind me.'],
    } },
    { m:f=>f.weak, when:f=>f.weak, w:9, say:['m: Put me in front tomorrow. The light doesn\'t hurt them. It lets them rest.'] },
    { m:f=>f.chill, when:f=>f.chill, w:8, say:['m: Dragons can\'t stand the cold. Say the word, and I\'ll bring them winter.'] },
    { when:()=>true, w:1, say:{
      human:['o: Then we\'d better get there first.','o: I\'d sooner walk tonight than lie awake.'],
      elf:['o: I have seen roads like this one. Some of them did end.','o: They are waiting for us to stop. We shall have to disappoint them.'],
      dwarf:['o: Same as yesterday. We stand there. They don\'t get past.','o: I said I\'d see this through.'],
      halfling:['o: Can I walk next to you tomorrow? You needn\'t talk.','o: I\'m scared, [c]. I\'m still coming. I just wanted somebody to know.'],
      any:['o: There\'s a light on in [next]. | c: Then somebody\'s waiting for us.',
        'o: If I go quiet tomorrow, keep talking to me. | c: I will.',],
    } },
  ],
};
// The villain of the story answers how you did: clean (nobody passed), close (6 lives or fewer), else some.
// The first time each result happens it gets its own answer; after that it is road[n], for regions 2, 4, 6 and 8. After the other regions the villain is seen at home instead (VIGILS in hearts.js).
// After the bar: what the main character (c) or another hero (o) says back. Goblins may be laughed at; nobody laughs at the last three.
const PANEL_VILLAIN = {
  nib:      { clean:'Not a scratch on you. Now I shall have to start trying. | c: Take your time, Marshal. We\'ll be here.', some:'My scouts got through, you know. They speak highly of your kitchen. | o: They ate the kitchen?', close:'One more push and that gate is mine. By law. | c: By law, you\'ll wipe your feet first.',
    road:['A hat tax. My idea. You would be amazed what people will sign. | o: I\'d sign it, if he taxed yours first.','I let him choose the banners. It keeps him away from the army. | o: They were very nice banners.','He asked about you today. I told him you were a merchant. | o: A merchant! In those shoes?','Somebody has been leaving doors open. I shall find out who. | c: I shouldn\'t worry. It\'s only a draught.'] },
  treaty:   { clean:'You hold a road well, Warden. You hold it for thieves. | c: I hold it for whoever\'s behind me. You\'d do the same.', some:'Some of mine got past you. They went home. That is all we want. | c: Then I\'m glad they got home. I mean that.', close:'You are tired. So am I. Read the paper. | c: I\'ve read it, Oska. That\'s what\'s keeping me up.',
    road:['I have the paper with me. I always have the paper with me. | c: So have I, now. I made a copy.','You fight like someone who thinks it will be over soon. | c: And you fight like somebody who\'s stopped thinking so.','Do they tell you why you hold this road? Ask them. | c: I asked. They changed the subject.','The young ones want to burn it all. I am the patient one, Warden. | c: Then keep them patient one more day.'] },
  foundling:{ clean:'Good line. Who taught you that? Oh. We had the same teacher. | c: We did. He never liked my line, either.', some:'You left the gap by the ditch. You always leave the gap by the ditch. | c: And you always told me about it at breakfast.', close:'You\'re holding that gate very tight. You always were good at that. | c: ...I know what you mean, Wick.',
    road:['I walked your line last night. Nobody looked up. | c: I looked up. I just didn\'t call out.','Same bread, same bunks. Then only one of us got a door. | c: I know which side I was on.','They follow me because I go back for people. | c: So do I. I\'m late, that\'s all.','I had a speech ready for you. I keep changing the end. | c: So do I. Bring yours.'] },
  rollcall: { clean:'Well held. Who relieves you? | c: Nobody, Warden. We take it in turns.', some:'There are gaps in your line. I have people for gaps. | c: Not mine. Not yet.', close:'I know that sound. That is a line about to break. Close up. | c: Close up, all of you. ...She\'s right, you know.',
    road:['Somebody is walking about up there. Boots on, whoever it is. | o: She can hear us from there?','It is cold on the wall. It has been cold for some time. | o: Did nobody ever send her a blanket?','I can hear new voices. Good. We were short. | c: Nobody answer her.','Keep the fires low. They can see us from the hills. | c: ...Put it down a bit. Go on. She\'d know.'] },
  nights:   { clean:'You kept every hour. How careful you are. | c: Somebody has to be, with you about.', some:'You let a few minutes go. I have them here. | c: Those were somebody\'s.', close:'It is nearly dark where you are. I can tell. | c: Then we\'ll hold it in the dark.',
    road:['The days are getting shorter. Had you noticed? I had. | c: There are children who\'ve stopped asking when it\'s morning.','You hurry so. You have so much, and you hurry. | c: We hurry because you keep taking it.','It was only an hour. They were only an hour late. | c: I know. I\'m sorry. It still isn\'t yours.','It is nearly enough. I have counted it twice. | c: It\'ll never be enough. You know that.'] },
  welcome:  { clean:'You turned them all away. They had walked so far. | c: So had the people behind me.', some:'Some of them got home tonight. Listen. Someone is laughing. | o: I can hear it. I wish I couldn\'t.', close:'You are so tired. I have beds for all of you. | c: I know what your beds cost.',
    road:['I have set a place for each of you. There is no hurry. | c: Then put them away again. Please.','They do not hurt any more. I made sure of that first. | c: It\'s not them I\'m worried about.','You mend them, and they break again. I only mend them once. | o: Mending\'s the job. You just keep doing it.','I forget which of them I knew. They all hold my hand the same way. | o: She sounds worn out. Somebody should tell her.'] },
  hatchling:{ clean:'Lovely work, dear. That is just how I would raise one. | c: I\'m not your dear, and this isn\'t your pit.', some:'You let some go. Mine never let any go. | c: No. I\'ve seen the scars.', close:'It saw you nearly lose. It will remember that. | c: Good. It saw us get back up as well.',
    road:['It cries at night, I expect. Leave it a few days. They stop. | c: Did yours?','Love is only a longer chain. Mine are at least honest. | c: That\'s what people say when they\'re holding one.','You found the hat, then. I was so pleased for it. | c: How did you know about the hat?','One of them has to lose, dear. I have only ever kept winners. | c: You kept one. You buried the rest.'] },
  tithe:    { clean:'No losses. I shall have to enter that by hand. | c: Do. And press hard. I\'d like it to show.', some:'A few got through. I have marked them as a deposit. | c: They had names. Ask me for them.', close:'You are almost overdrawn. I did send a letter. | o: We used the letter to light the fire.',
    road:['Your town owes nobody this year. Would you like to nominate somebody? | c: Come and ask me that in person.','I looked you up. You were never entered. That can be put right. | o: What does he mean, put right?','The mothers write to me, you know. They ask if it was quick. I file them. | c: ...I\'m going to enjoy meeting you.','Nobody has ever asked to see the total. Please don\'t. | c: I\'m asking.'] },
  chosen:   { clean:'Not one got past you. Do you see now why they kneel? | c: Tell them to get up.', some:'You let a few go by. It is a heavy thing, being followed. | c: I\'m not leading them. We\'re all just going the same way.', close:'They nearly died for you tonight. They would do it again. | c: That\'s why it won\'t be for you.',
    road:['One of you is lying awake, wondering how to leave. Shall I say who? | o: ...Don\'t listen to it.','You talk in your sleep, [c]. I answer. We have such good talks. | o: Who have you been talking to?','I remember all their hands. Little Ro\'s were always cold. | c: Don\'t you say that name.','I am not your enemy. I am only what comes afterwards. | c: Then you can wait your turn.'] },
};
const PANEL_ANSWER = [   // then somebody else, about the road ahead and who is there to walk it
  { m:f=>f.soul, when:f=>f.over&&f.soul, w:18, say:{
    human:['m: So what do we do tomorrow? | c: Sleep late. | m: You do that. I\'ll listen to the birds.'],
    elf:['m: I thought that I would want to leave, when it was over. | c: Do you? | m: No. I looked for the door, and I did not want it.'],
    dwarf:['m: Job\'s done. | c: What now? | m: Sit down. Somebody\'s knees are tired.'],
    halfling:['m: We did it! Jump up and down! I can\'t, so you\'ll have to! | c: ...Was that enough? | m: Once more!'],
  } },
  { m:f=>f.soul, when:f=>f.soul, w:1.5, say:{
    human:['m: Go to sleep, [c]. Somebody ought to, and I can\'t.',
      'm: [next] tomorrow. I won\'t have to pack, at least.'],
    elf:['m: I will wake you if anything moves. I do not seem to sleep now.',
      'm: I know the road to [next]. Turn where I tell you.'],
    dwarf:['m: I\'ll take the watch. Don\'t need legs for it.',
      'm: [next]. I\'ll count the steps.'],
    halfling:['m: I\'ll listen out for them. I\'m ever so good at it, now there\'s nothing else to do.',
      'm: Is there a bakery on the way to [next]? I only want to smell it.'],
  } },
  { when:f=>f.over&&f.solo, w:20, say:[
    'c: Listen to that. Nothing at all. It\'s wonderful.',
  ] },
  { when:f=>f.over, w:19, say:{
    human:['o: So what do we do tomorrow? | c: Sleep. | o: And after that? No, really. What do people do?'],
    elf:['o: Listen to that. | c: I can\'t hear anything. | o: I know. I may stay for a while.'],
    dwarf:['o: Job\'s done. | c: You could go home. | o: I am home. Pass the bread.'],
    halfling:['o: We did it! We actually did it! | c: We did. | o: Can I write to everyone? I\'m going to write to everyone.'],
  } },
  { m:f=>f.weak, when:f=>f.weak, w:9, say:[
    'm: Put me in front tomorrow. The dead can\'t abide the light.',
  ] },
  { when:f=>f.foe==='undead'&&!f.weak, w:8, say:[
    'o: It\'s holy light they\'re afraid of, and all we\'ve got is a lantern.',
  ] },
  { m:f=>f.chill, when:f=>f.foe==='dragonkin'&&f.chill, w:8, say:[
    'm: Dragons can\'t stand the cold, and I\'ve been saving up a winter.',
  ] },
  { m:f=>f.muted, when:f=>f.muted, w:7, say:[
    'm: My fire won\'t bother a dragon. I\'ll need something else by morning.',
  ] },
  { when:f=>!f.heal&&f.downs>1, w:7, say:[
    'o: We keep falling over, [c], and not one of us can mend a sock.',
  ] },
  { when:f=>f.same&&f.n>2, w:6, say:[
    'o: [n] [kind] on one road. They\'ll think they\'re seeing double.',
  ] },
  { when:f=>f.plain&&f.n>1, w:6, say:[
    'o: Not one of us has a trade yet, [c]. Unless being stubborn counts.',
  ] },
  { when:f=>f.multis>1, w:5, say:[
    'o: Half of us used to be two people. No wonder we\'re short of spoons.',
  ] },
  { when:f=>f.next.stronghold, w:4.5, say:{
    human:['o: That\'s no camp, [c]. That\'s a fortress. Did anybody bring a ladder?'],
    elf:['o: I watched them build that fortress. I remember where they ran out of money.'],
    dwarf:['o: Good walls. Bad mortar. Give me a morning.'],
    halfling:['o: Big walls. Iron gate. Oh, I don\'t like that. Do we knock?'],
  } },
  { when:f=>f.kinds===4, w:4, say:{
    human:['o: Human, elf, dwarf and halfling. We can\'t even agree on breakfast.'],
    elf:['o: Four peoples and one frying pan. My grandmother would not believe it.'],
    dwarf:['o: Four peoples. One line. It\'ll hold.'],
    halfling:['o: One of every sort! We\'re practically a parade.'],
  } },
  { when:f=>f.fighters>1, w:3, say:[
    'o: We\'ve two shields in front. I mean to stand behind both of them.',
  ] },
  { when:f=>!f.slow&&!f.plain, w:3, say:[
    'o: They\'re quick, that lot. All we\'ve got to slow them down is bad language.',
  ] },
  { when:f=>f.n===2, w:3, say:[
    'o: Well, there\'s two of us. That\'s one for each side of the road.',
  ] },
  { when:()=>true, w:1, say:{
    human:['o: Is it [next] tomorrow, then? Let\'s start early.','o: Couldn\'t we go now? I\'d sooner walk than lie awake.'],
    elf:['o: [next]. I knew it when it had another name.','o: They are singing over there. They are flat.'],
    dwarf:['o: [next] tomorrow. I\'ve sharpened everything.','o: Four hours\' sleep. Then we go.'],
    halfling:['o: I can smell their cooking from here. They\'ve got bacon, [c]. It isn\'t fair.','o: Do you suppose they\'re saying the same about us? I hope they\'re worried.'],
    any:['o: I\'ve got a stone in my boot. I\'m calling it a lucky one.',
      'o: Well, that lot sound cheerful.',
      'o: Sleep first, [c]. I\'ll watch the road.',],
  } },
];
const KIND_NAMES = { human:'humans', elf:'elves', dwarf:'dwarves', halfling:'halflings' };
// ELVISH: an elf never shortens a word, in any scene of any story ("Don't you" -> "Do you not"). Anything quoted is left as it was written.
// 's and 'd each stand for two words: 's is "has" before a word in ELV_HAS, else "is"; 'd is "had" before "better", a noun ("I'd a plan") or a word in ELV_DONE, else "would".
const ELV_HAS='been|got|gone|come|had|taken|left|lost|given|made|sent|seen|done|asked|stopped|noticed|always been|ever done|cut out';
const ELV_DONE='had|been|got|made|seen|thought|planned|gone|come|taken|left|lost|said|forgotten|given|asked|told|met|done|worked|stopped|heard|known|found';
const elvRule = (who,next,to) => [new RegExp(`\\b(${who})'${to==='had'?'d':'s'} (?=(${next})\\b)`,'gi'),`$1 ${to} `];
const ELVISH = [[/\b(can|won|shan)'t\b/gi,(m,a)=>({can:'cannot',won:'will not',shan:'shall not'})[a.toLowerCase()].replace(/^./,x=>a[0]===a[0].toUpperCase()?x.toUpperCase():x)],
  [/\b(Does|Is|Was|Did)n't that\b/g,'$1 that not'],[/\b(\w+)n't (I|you|he|she|it|we|they|anybody|anyone|somebody)\b/g,'$1 $2 not'],[/n't\b/g,' not'],[/\bI'm\b/g,'I am'],[/'re\b/g,' are'],[/'ll\b/g,' will'],[/'ve\b/g,' have'],[/\b([Ll]et)'s\b/g,'$1 us'],
  elvRule('he|she','drawn','has'),elvRule('it|that|there|what|who|he|she|where|here|somebody|nobody|everybody|anybody',ELV_HAS,'has'),[/\b(it|that|there|what|who|he|she|where|here)'s\b/gi,'$1 is'],elvRule('somebody|nobody|everybody|anybody','a|an|the|not|always|on|in|at|here|there|\\w+ing','is'),
  elvRule('I|you|he|she|we|they',`(?:(?:only|already|never|just|always|only just) )?(?:${ELV_DONE})|better|an?`,'had'),[/\b(I|you|he|she|we|they)'d\b/gi,'$1 would']];
const elvish = t => t.split('"').map((x,i)=>i%2?x:ELVISH.reduce((a,[r,w])=>a.replace(r,w),x)).join('"');
