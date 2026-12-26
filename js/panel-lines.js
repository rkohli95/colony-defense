// Warden's Watch: the timing of every painted story panel, and the words that follow from how a region went. The engine is in panels.js, the art in panel-art.js.
// ===================== PANEL WORDS =====================
// PANEL_TIME: seconds from the moment a panel opens. The picture (panel-art.js), the bubbles and the sounds (panels.js) all read it.
//   say = the first bubble; word = the big caption; snd = [beat, sound in SFX] pairs.
const PANEL_TIME = {
  slide:0.45, gap:0.15, fade:0.5, lip:14, wait:10, base:0.8, perChar:0.034, min:1.5,   // fade = a cine shot goes out to black for this long; lip = px of the picture under the caption's plate; wait = a line moves on by itself after this long, unless the arrow or a tap does it sooner (the last line of a film waits for the player); base + perChar * length, at least min = how long somebody is seen talking
  healed:{ fire:0.3,  shadows:0.7, full:1.7, word:0.25, say:1.4, end:2.8, snd:[['fire','flameStrike'],['shadows','panelFire'],['full','fuseChord']] },
  hearts:{ word:0.4, say:1.3, end:3.0, snd:[['word','panelNight']] },
  vigil: { light:0.3, shadow:0.6, word:0.4, say:1.4, end:3.4, snd:[['light','flameStrike'],['shadow','panelLow']] },
  one:   { draw:0.2, meet:1.5, flash:1.7, name:2.3, say:5.0, end:5.0, snd:[['draw','panelNight'],['flash','fuseChord'],['name','laurel']] },
  // the opening of a story: four shots, one narrated line each. shot = the least a shot stays, however short its line
  beacons:{ first:1.1, gap:0.8, eyes:5.0, say:0.7, end:7.8, shot:7.8, snd:[['first','panelWind'],['eyes','panelLow']] },
  deed:  { light:0.3, act:1.6, say:0.9, end:7.4, shot:7.4, snd:[['light','flameStrike'],['act','panelLow']] },
  cost:  { walk:0.1, act:1.4, say:0.8, end:7.2, shot:7.2, snd:[['walk','panelWind'],['act','drums']] },
  gate:  { open:0.4, walk:1.2, title:7.0, say:0.9, end:10.2, shot:10.2, snd:[['open','stand'],['walk','panelWind'],['title','fuseChord']] },
  stranger:{ step:0.4, word:0.4, say:1.3, end:3.2, snd:[['step','panelNight']] },
  arrive:{ rise:0.45, march:0.6, roar:1.15, word:0.2, say:1.7, end:3.2, snd:[['rise','wave'],['march','drums'],['roar','boss']] },
  dawn:  { walk:0.2, word:0.5, say:1.9, end:3.4, snd:[['walk','panelWind']] },
  broke: { ridge:0.3, light:4.2, word:0.4, say:1.2, end:2.8, snd:[['ridge','panelLow'],['light','flameStrike']] },
  ending:{ word:0.5, say:1.7, end:3.4, snd:[['word','panelLow']] },
};
// A row is { when(f), w (weight), m (the hero it is about), say:[...] }. The heaviest row that fits is used, and its next line each time.
// A line is a short exchange, "c: ... | o: ...": people answer each other, they do not make speeches. f = panelFacts() in panels.js.
// Who: c the main character, m the hero the row is about, o another hero. If m is the main character, somebody else takes c's part.
// Text may use [nth] (first, second... time).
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
  healed:[[f=>f.joined,'You made room.'],[f=>f.grim,'Nobody slept.'],[f=>f.clean,'Nobody passed.'],[f=>f.close,'You barely held.'],[()=>true,'You held.']],
  stranger:[[()=>true,'Somebody came.']],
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
};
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
