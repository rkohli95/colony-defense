// Warden's Watch: the two threads that run under every campaign story, as data. A friendship that grows, and the villain when nobody is
// watching. Loaded after stories.js; played by panels.js, painted by panel-scenes.js.
// ===================== HEARTS =====================
// After every second region (2, 4, 6, 8, 10) the main character sits on a wall with one companion. HEARTS[species] is that companion's own
// story in five parts, told in order, whatever region or foe it is. One friend per phase, and each species' story once in a campaign, so
// a new phase brings a new friend. G.heart = { uid, sp, n (parts heard), p:[answers], told:[species] }, saved with the run.
//   1 they let you in   2 they trust you with something   3 the war comes between you, through something you did and what you answered before
//   4 a chance to mend it   5 mended, or not. It stays broken only if parts 3 and 4 both got the second answer: (2=b&3=b)
//   cap  the caption; say = lines `m: ...` (the friend) or `c: ...` (you); `(1=a) m: ...` only if part 1 (from 0) got the first answer; & joins two, a leading ! negates the lot
//   ask  [your answer, what they say to it, reward]: 'hero' gives that hero INSIGHT.talk, 'all' shares it round the party. Every answer must be heard again in a later part (a test checks it).
//   inside  [words, words instead]: how the part goes once the friend was merged into another hero and has no hands or legs of their own (together.js).
//        The answers mean the same, and a part must also make sense if the merge came between two evenings
// VOICE as in panel-lines.js, each species its own; LENGTH: at most five short bubbles before the answer. No gender, no class.
const HEARTS = {
  human:[   // always about to leave, until there is somewhere they should have been
    { cap:'A packed bag.', say:`m: I never unpack. It saves time when I leave.
c: You've said that every night since you joined us.`,
      ask:[['Are you leaving?','Not tonight. My socks are wet.','hero'],['Use my peg. It\'s dry.','It\'s only a coat, [c]. Don\'t go reading things into it.','all']],
      inside:[[`m: I never unpack. It saves time when I leave.
c: You've said that every night since you joined us.`,`m: I never did unpack. Now I can't even lift the bag.
c: So you're staying?
m: Don't put it like that.`],[`Are you leaving?`,`Do you want to go?`],[`Not tonight. My socks are wet.`,`Not tonight. Ask me again some time.`],[`Use my peg. It's dry.`,`There's room for you here.`],[`It's only a coat, [c].`,`It's only till the spring, [c].`]] },
    { cap:'A letter.', say:`m: It's from my sister. I've carried it a month.
c: What does it say?
m: I don't know. I'm six harvests late home. I can guess.`,
      ask:[['Open it.','...In the morning. I\'ll do it in the morning.','hero'],['It\'ll keep.','That\'s what I tell it.','all']],
      inside:[[`Open it.`,`I'll open it for you.`],[`...In the morning. I'll do it in the morning.`,`...In the morning. Do it in the morning.`]] },
    { cap:'She said come soon.', say:`(1=a) m: It's open, like you said. "Come soon. There are fires on the hill."
(!1=a) m: It didn't keep, [c]. "Come soon. There are fires on the hill." That was a month ago.
c: The riders told me yesterday. I needed you here.
m: Yesterday? That's my sister, [c].`,
      ask:[['I was wrong. I\'m sorry.','...I can\'t talk to you tonight.','hero'],['You\'d have gone.','Yes! I would have gone! That was mine to choose.','all']] },
    { cap:'Packed again.', say:`(2=a) m: You said sorry. I'm trying to stay angry, and you've made it hard work.
(!2=a) m: I'm off in the morning. Don't make a speech.
(0=a) m: You asked me once if I was leaving. Ask me now.
(!0=a) m: You can have your peg back.
c: It's one night's ride to your sister.`,
      ask:[['Take my horse. Go now.','You\'ll be one short. ...I\'ll be back by morning. I swear it.','all'],['I can\'t spare you.','No. You never can.','hero']],
      inside:[[`and you've made it hard work.`,`and it's hard work from this close.`],[`m: I'm off in the morning. Don't make a speech.`,`m: I'd be gone by now, if I had the legs. Don't make a speech.`],[`You asked me once if I was leaving. Ask me now.`,`You asked me once about going. Ask me now.`],[`You can have your peg back.`,`You made room for me. I can't even walk out of it.`],[`Take my horse. Go now.`,`Then we ride. Now.`],[`You'll be one short. ...I'll be back by morning. I swear it.`,`You'd leave the wall? For me? ...We'll be back by morning. I swear it.`],[`I can't spare you.`,`I can't spare us.`]] },
    { cap:'Whose road it was.', say:`(3=a) m: She was sat in the road with a pitchfork. There's not a scratch on her.
(3=a) c: And you came back.
(3=a) m: I said I would. I've never done that before. Where's that peg?
(2=a&3=b) m: She's alive. She wants to meet you. I told her you said sorry.
(2=b&3=b) m: She's alive. I had to hear it from a stranger.
(2=b&3=b) c: I should have told you.
(2=b&3=b) m: Yes. I'll still stand next to you, [c]. I just won't tell you things.`,
      inside:[[`c: And you came back.`,`c: You could have stayed with her.`],[`m: I said I would. I've never done that before. Where's that peg?`,`m: I know. I've unpacked, [c]. I've never done that before.`],[`I'll still stand next to you, [c]. I just won't tell you things.`,`I'm not going anywhere, [c]. I just won't tell you things.`]] },
  ],
  elf:[   // has stopped learning names
    { cap:'No names.', say:`m: I do not learn names. You are all gone in a blink.
c: I'm [c].
m: I have just told you that I do not.`,
      ask:[['Then I\'ll learn yours, [m].','There. Now one of us is going to be sorry.','hero'],['So what do you call me?','The loud one. It is meant kindly.','all']] },
    { cap:'An old tune.', say:`m: You hum. I knew somebody who hummed like that. There is a town on his grave now.
c: What was his name?
m: That is the trouble. I cannot find it.`,
      ask:[['Hum it with me.','No, you do it. You get it wrong the same way he did.','hero'],['I\'m sorry.','Do not be. It is a very pleasant town.','all']] },
    { cap:'One bed is still full.', say:`(0=a) m: Wren has not woken up. You taught me to ask for names, and now I know hers.
(!0=a) m: The girl who carries our water has not woken up. I had to be told her name.
c: The healer says to wait.
m: You sent her back into that for a lantern. I heard you.`,
      ask:[['I did. It was my order.','Yes. ...Thank you for not dressing it up.','hero'],['Somebody had to go.','"Somebody." That is the word I used to use.','all']] },
    { cap:'What was written.', say:`m: I have written you all down. It is so that I keep you.
(2=a) m: On your page I put what you did to Wren. And that you said so.
(!2=a) m: Your page is blank. I do not know yet what you are.
c: What ought it to say?`,
      ask:[['Put the truth. All of it.','That will fill the page. ...It is a better page for it.','hero'],['Put that we won.','Everybody\'s page says that.','all']] },
    { cap:'Wren.', say:`m: Wren woke this morning. She asked for soup.
(3=a) m: She says you sat by her for three nights. You did not mention it.
(2=a&3=b) m: She is not angry with you. I have decided to try that myself.
(2=a&1=a) m: And I have his name. Corin. You still hum it wrong. Please do not stop.
(2=a&1=b) m: And I have his name. Corin. I would like you to have it too.
(2=b&3=a) m: Your page is full. I have started you another.
(2=b&3=b) m: She asked who sent her back. I said, "The Captain."
(2=b&3=b) c: You know my name.
(2=b&3=b) m: I do. I am trying not to use it.` },
  ],
  dwarf:[   // a key to a door that is gone
    { cap:'An iron key.', say:`c: What's that key for?
m: A door.
c: Which door?
m: One that's gone. Pass the oil.`,
      ask:[['Then why oil it?','It\'s a good key.','hero'],['Here\'s the oil.','You didn\'t ask. Good.','all']],
      inside:[[`c: What's that key for?`,`c: There's an iron key in your old pack. What's it for?`],[`One that's gone. Pass the oil.`,`One that's gone. The key wants oil.`],[`Here's the oil.`,`I'll see to it.`]] },
    { cap:'Forty years.', say:`m: Forty years I locked up. Every night.
c: And then?
m: One night I went to a wedding.`,
      ask:[['It wasn\'t your fault.','I know whose it was. I\'ve got the key.','hero'],['Was it a good wedding?','...Aye. It was. I danced.','all']] },
    { cap:'The back gate.', say:`c: You'd been round five times. I told you to sleep.
m: Aye. And at the sixth, they came in by the back gate. They broke Marl's arm.
(1=a) m: That first door, you said, wasn't my fault. This one's yours.
(!1=a) m: Last time I went dancing. This time I went to bed. Because you said.`,
      ask:[['I gave the order. It\'s mine.','Aye. It is.','hero'],['You can\'t stay awake for ever.','I can. I did it for forty years.','all']],
      inside:[[`You'd been round five times. I told you to sleep.`,`You'd been listening out since dusk. I told you to rest.`],[`Aye. And at the sixth, they came in`,`Aye. And at sixth bell, they came in`],[`This time I went to bed.`,`This time I shut my ears.`]] },
    { cap:'Nobody sleeps.', say:`(2=a) m: That was you going round last night. I counted. You missed a tent peg.
(!2=a) m: I've not slept since. Don't tell me to.
(0=a) c: You're still oiling that key.
(!0=a) c: I brought the oil.
m: It's what I've got.`,
      ask:[['Teach me the rounds.','Five times round. Check the peg twice. ...Mind that step.','hero'],['Get some rest. That\'s an order.','No.','all']],
      inside:[[`You're still oiling that key.`,`You still want that key oiled.`]] },
    { cap:'Two keys.', say:`(!2=b&3=b) m: Here. I cut the old key in two, and filed it to fit the back gate.
(!2=b&3=b) c: That was your door.
(!2=b&3=b) m: That door's gone. This one's got people behind it. That half's yours.
(3=a) m: You take the late round. I'm going to bed.
(2=b&3=b) m: Back gate's locked. I did it myself.
(2=b&3=b) c: I'd have helped you.
(2=b&3=b) m: Aye. Goodnight, Captain.`,
      inside:[[`m: Here. I cut the old key in two, and filed it to fit the back gate.`,`m: The old key. I had it cut in two, and filed to fit the back gate.`],[`That half's yours.`,`One half's yours.`],[`I'm going to bed.`,`I'm going to sleep.`],[`I did it myself.`,`I had Marl do it.`],[`I'd have helped you.`,`You could have asked me.`]] },
  ],
  halfling:[   // letters home, none of them true
    { cap:'"Dear Mum."', say:`m: "Dear Mum. The work's ever so dull, and nobody's thrown anything at me."
c: They threw an axe at you.
m: Well, I can't put THAT, can I? She'd never sleep again.`,
      ask:[['Tell her I said hello.','"My friend [c] says hello." There! Doesn\'t that look respectable?','hero'],['She ought to know.','Don\'t you dare. I mean it, [c]. Don\'t you dare.','all']] },
    { cap:'After.', say:`m: Do your hands do this? Afterwards? Look at them, they won't stop.
c: Every time.
m: Oh. Oh, good. I thought it was only me, and I didn't like to ask.`,
      ask:[['Hold this cup. It helps.','It\'s empty. ...It does help, though.','hero'],['Mine start before.','That\'s the nicest thing anybody\'s told me all week.','all']],
      inside:[[`m: Do your hands do this? Afterwards? Look at them, they won't stop.`,`m: Do yours do this? Afterwards? I've no hands of my own now, and they won't stop.`],[`Hold this cup. It helps.`,`I'll hold a cup for you. It helps.`]] },
    { cap:'She wrote to you.', say:`(0=a) m: Mum wrote to you. My friend who says hello. And you told her about the axe!
(!0=a) m: You wrote to my mum. I said don't you dare, and you told her about the axe!
c: You were nearly killed. I couldn't lie to her.
m: There was one place left where nobody was frightened for me. One, [c].`,
      ask:[['It wasn\'t mine to tell.','No. It wasn\'t. ...Would you go and sit somewhere else, please?','hero'],['She deserved the truth.','So she did. From me!','all']],
      inside:[[`...Would you go and sit somewhere else, please?`,`...Would you not talk to me for a bit, please?`]] },
    { cap:'No letter tonight.', say:`(2=a) m: I don't know what to put. I've only ever made it up. You'd better sit down.
(!2=a) m: What would I write for? I expect you've told her already.
(1=a) m: They're at it again, my hands. Where's that silly cup?
(!1=a) m: They're at it again, my hands. Did yours start before, today?
c: Every time.`,
      ask:[['Write her a true one. I\'ll stay.','All of it? Even the shaking? ...Budge up, then. Hold the ink.','hero'],['Tell her we\'re fine.','That\'s what I always put. It\'s lonely, isn\'t it? Being fine.','all']] },
    { cap:'Ninety miles.', say:`m: Mum's sent a pie. It's come ninety miles, and there's a boot print on it.
(!2=b&3=b) m: She says, "I knew, love. Nobody in accounts loses that many hats."
(!2=b&3=b) c: What will you tell her?
(3=a) m: Everything. I've got the hang of it. And that you're coming to supper.
(2=a&3=b) m: That you were sorry, and I was cross, and it's mended. And you're coming to supper.
(2=b&3=b) c: Is it good?
(2=b&3=b) m: There's a slice for you. She told me to. I'm not hungry, thanks.`,
      inside:[[`m: Everything. I've got the hang of it.`,`m: Everything. Even where I'm living now.`]] },
  ],
};
const HEART_AT = [1,3,5,7,9];   // region indexes with a part of a friendship; the climb plays after the others

// ===================== VIGILS =====================
// After regions 1, 3, 5, 7 and 9 the last panel is the villain at home, seen by the player and by none of the heroes: what they want, and who
// they are kind to. with = who sits there (an npc of the story). Lines: `v: ...` the villain, or the npc's key. Tell what it cost them, never
// excuse it. Three bubbles at most. What they lost is the shadow on the wall (LOST in panel-scenes.js).
const VIGILS = {
nib:[   // he carried the crown for three kings, and nobody learned his name
  { with:'nib', cap:'Supper with the king.', say:`nib: Is it a good law? The one about hats?
v: It is a wonderful law, Majesty. Eat your jam.` },
  { with:'nib', cap:'The man with the cushion.', say:`v: I carried that crown for three kings. On a cushion. Not one of them learned my name.
nib: I know your name. It's Vosk.
v: ...Go to bed, Majesty.` },
  { with:'nib', cap:'Jam on the letter.', say:`nib: If I wasn't the king, would you still have supper with me?
v: If you were not the king, I would not have to.
nib: Oh.` },
  { with:'nib', cap:'It was only to see.', say:`nib: You've been trying on my crown.
v: I was seeing if it was clean.
nib: It does fit. You look sad in it.` },
  { with:'tam', cap:'One small plate.', say:`tam: Shall I clear the little plate, my lord?
v: Leave it, Tamsel.
tam: ...Eleven years, my lord. I didn't think you knew my name.` } ],
treaty:[   // she only wants to hear the owls again
  { with:'d', cap:'The same old box.', say:`d: You could leave the letters at home for once.
v: I could leave the leg at home, too. We're both coming.` },
  { with:'d', cap:'Owls.', say:`d: What was it like, the Wildwood?
v: Loud. There were owls, all night long. I used to complain about them.
v: I'd give my other leg for one owl.` },
  { with:'d', cap:'The winter grain.', say:`d: Well, there's grain enough till spring. That's one thing they can't refuse us.
v: Nobody said refuse. Who's guarding it?
d: Guarding it from what?` },
  { with:'d', cap:'One bucket.', say:`d: They burned our bread. And one of them came across the road with a bucket.
(grain=a) v: And then they fed us. Don't tell me it was kind. I've a battle in the morning.
(!grain=a) v: And then they sent us home hungry. Remember both, when you're older.` },
  { with:'d', cap:'If they say no.', say:`d: What if they won't sign?
v: Then you write the next letter. Your spelling is better.
d: ...I'll need more paper.` } ],
foundling:[   // he was left outside, so he lets everybody in
  { with:'pim', cap:'He lights a candle.', say:`pim: Why d'you always light one? It isn't even dark.
v: It was, once. Go to sleep, Pim.` },
  { with:'pim', cap:'Third bell.', say:`pim: Who taught you to go round the doors at night?
v: A friend. We took it in turns to be brave.
pim: Whose turn is it now?` },
  { with:'pim', cap:'Somebody he knows.', say:`pim: Do you know the Captain, then?
v: Better than anybody.
pim: So why don't they come and say hello?` },
  { with:'pim', cap:'How long he knocked.', say:`pim: How long did you knock for?
v: Until my hand stopped. There was somebody on the other side. I could hear them breathing.
pim: Why didn't they open it?
v: Go to sleep, Pim.` },
  { with:'pim', cap:'Who goes in first.', say:`pim: If they open the gate, do we go in?
v: You do. You go in first, and you don't look back.
pim: And you?
v: I'll see to the candle.` } ],
rollcall:[   // she looks after them; they have not the heart to tell her
  { with:'per', cap:'All quiet.', say:`per: It's a quiet night, Warden.
v: They are all quiet, Perrin. That is what worries me.` },
  { with:'per', cap:'One button short.', say:`v: You have lost a button, Perrin.
per: Yes, Warden. Some time ago, Warden.
v: Then stand at the back. I will find you a new one.` },
  { with:'per', cap:'One blanket.', say:`per: You have it, Warden. I don't feel the cold now.
v: Nonsense. You are shaking.
per: That's you, Warden.` },
  { with:'per', cap:'By the new moon.', say:`v: They will come at the new moon. They gave their word.
per: Yes, Warden. ...Shall I read you the list again?
v: Please. It helps.` },
  { with:'per', cap:'He nearly told her.', say:`per: Warden? What if nobody's coming?
v: Then somebody will be sorry to have missed you. Stand easy, Perrin.` } ],
nights:[   // the girl is only what he remembers of her, and he is forgetting
  { with:'ada', cap:'A jar of morning.', say:`v: This one was a Tuesday. Somebody was baking. Can you smell it?
ada: It isn't ours, Papa.` },
  { with:'ada', cap:'From the tower.', say:`ada: Did you see me, Papa? I had the white horse.
v: I saw you. I waved. I don't think you saw.` },
  { with:'ada', cap:'Somebody\'s birthday.', say:`ada: Whose birthday is in that one?
v: I don't know. I didn't look.
ada: You used to look, Papa.` },
  { with:'ada', cap:'What she called him.', say:`v: You had a name for me. A silly one. What was it?
ada: You have to say it, Papa. I only know what you know.` },
  { with:'ada', cap:'Before the last bell.', say:`ada: When you have your hour, what will you say to me?
v: I have had three hundred years to get it right.
ada: Just say hello, Papa.` } ],
welcome:[   // she sits up with everybody but herself
  { with:'rob', cap:'A place by the window.', say:`rob: Is that one for me, miss?
v: No, love, you've got yours. That's for whoever comes next.` },
  { with:'rob', cap:'Every hand.', say:`rob: Do you remember all of us?
v: Every one. You had cold feet, and you asked me about the wind.
rob: Was there any?` },
  { with:'rob', cap:'She\'ll have some later.', say:`rob: You never eat, miss.
v: I'll have something later.
rob: You said that yesterday. And in the winter.` },
  { with:'rob', cap:'His mother\'s hair.', say:`rob: Mum's hair has gone all white. Is that because of me?
v: ...Go and fly your kite, love.
rob: There isn't any wind, miss.` },
  { cap:'A kite on a chair.', say:`v: He's only late. He's always late, that one.
v: I'll keep it warm for him.` } ],
hatchling:[   // she is never angry, and that is what is wrong with her
  { with:'kar', cap:'The smallest collar.', say:`v: This was yours, dear. Two fingers wide.
kar: SMALL.
v: I have made one for the new one. I had to guess the size.` },
  { with:'kar', cap:'The other nine.', say:`kar: WHERE OTHERS?
v: You know where, dear. You were hungry, and I only opened the door.
kar: ...STILL HUNGRY.` },
  { with:'kar', cap:'Manners.', say:`kar: SING. LIKE BEFORE.
v: What do we say, dear?
kar: PLEASE.
v: No.` },
  { with:'kar', cap:'What was her name?', say:`kar: LITTLE ONE HAS NAME. WHAT MINE WAS?
v: Names are for the ones we mean to keep, dear.` },
  { with:'kar', cap:'Where it touched her.', say:`kar: PUT ITS HEAD HERE. LITTLE ONE.
v: Show me where. Hold still. I'll have it burned clean by morning.
kar: NO. MINE.` } ],
tithe:[   // he was sent up the hill himself, at nine, and made himself useful
  { with:'kid', cap:'Supper, itemised.', say:`kid: MORE.
v: On the quarter day. There will be four. The small one has a doll. Mind the stuffing.` },
  { with:'kid', cap:'A boy with a bag.', say:`v: I was nine. I had a bag, and a clean shirt. Your mother was going to eat me.
kid: DID NOT.
v: I told her about a boy who was fatter. That was the first name I ever wrote down.` },
  { with:'kid', cap:'A light on a hill.', say:`v: That is Millbrook. They have stopped being afraid.
kid: BAD?
v: Very. Fear is so much cheaper than soldiers. You will have to go down there.` },
  { with:'kid', cap:'She doesn\'t wake.', say:`kid: MOTHER UP TODAY?
v: Not today. Eat while it's quiet.
kid: YOU ALWAYS SAY.` },
  { with:'kid', cap:'One name.', say:`v: They wanted a name. I had the page, and the line. They cried. It was most irregular.
kid: WHAT NAME YOURS?
v: ...Do you know, I never wrote it down.` } ],
chosen:[   // he was the first of them, and he keeps the voices
  { with:'tom', cap:'He has found somebody.', say:`tom: Is it that one?
v: I think so. See how the others stand a little closer, without noticing.
tom: ...Poor thing.` },
  { with:'tom', cap:'He keeps the voices.', say:`tom: So Peter's gone.
v: I still have him. Listen. "Are you warm enough, love?"
tom: Don't. He used to say that to his wife.` },
  { with:'tom', cap:'Too late.', say:`tom: This one has friends.
v: You all had friends, Tomas.
tom: Mine came back for me. I'd already forgotten who they were.` },
  { with:'tom', cap:'Practice.', say:`tom: Who are you being now?
v: The one who sits up with the Captain. "We could just go." Is that right? A little lower?
tom: ...That's right. That's them exactly.` },
  { with:'tom', cap:'Five round a fire.', say:`v: There were five of us. I went for wood. When I got back, there was only the fire.
tom: And if theirs don't leave?
v: Everybody leaves, Tomas. I make sure of it.` } ],
};
// The villain's side of the last scene: who stands with them there, and the caption.
const ENDINGS = { nib:{ with:'nib', cap:'The last joke.' }, treaty:{ with:'d', cap:'Somebody signs.' }, foundling:{ cap:'The gate.' }, rollcall:{ with:'per', cap:'I relieve you.' }, nights:{ cap:'One more morning.' }, welcome:{ with:'l', cap:'Only a hand.' }, hatchling:{ with:'kar', cap:'This.' }, tithe:{ cap:'The total.' }, chosen:{ cap:'See who is still there.' } };
