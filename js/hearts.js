// Warden's Watch: the two threads that run under every campaign story, as data. A friendship that grows, and the villain when nobody is
// watching. Loaded after stories.js; played by panels.js, painted by panel-scenes.js.
// ===================== HEARTS =====================
// After every second region (2, 4, 6, 8, 10) the main character sits on a wall with one companion. HEARTS[species] is that companion's own
// story in five parts, told in order, whatever region or foe it is. One friend per phase, and each species' story once in a campaign, so
// a new phase brings a new friend. G.heart = { uid, sp, n (parts heard), p:[answers], told:[species] }, saved with the run.
//   cap  the caption; say = lines `m: ...` (the friend) or `c: ...` (you); `(1=a) m: ...` only if part 1 (from 0) got the first answer
//   ask  [your answer, what they say to it, reward], as in FIRESIDE. They remember what you said.
// VOICE and LENGTH as in panel-lines.js: at most four short bubbles before the answer. No gender, no class: only the species is known.
const HEARTS = {
  human:[   // always about to leave
    { cap:'A packed bag.', say:`m: I never unpack. It saves time when I leave.
c: You've said that every night since you joined us.`,
      ask:[['Are you leaving?','Not tonight. My socks are wet.','hero'],['Use my peg. It\'s dry.','It\'s only a coat, [c]. Don\'t go reading things into it.','all']] },
    { cap:'A letter.', say:`m: It's from my sister. I've carried it for two years.
c: What does it say?
m: I don't know. I've only carried it.`,
      ask:[['Shall I read it to you?','No. ...Not yet. But thank you.','hero'],['It\'ll keep.','That\'s what I tell it.','all']] },
    { cap:'Six harvests.', say:`m: I said I'd be back by harvest. Then I was late. Then it got easier to be later.
c: How late are you?
m: Six harvests.`,
      ask:[['Write to her.','And say what? "Sorry about the wheat"?','hero'],['You always come back for us.','You lot never give me time to get lost.','all']] },
    { cap:'She said six.', say:`(1=a) m: You offered to read it, once. Go on, then.
(!1=a) m: You said it would keep. It's kept long enough. Here.
c: "Dear idiot. The door's never locked. Supper's at six."
m: ...She always did say six.`,
      ask:[['Go home. We\'ll manage.','I will. After this. I\'d like to tell her how it ended.','hero'],['Stay. Please.','You\'ve never said please before. All right.','all']] },
    { cap:'Unpacked.', say:`m: I wrote to her. She's coming here, and she's bringing the good chairs.
c: Where's your bag?
m: I've no idea. Isn't that something?` },
  ],
  elf:[   // has stopped learning names
    { cap:'No names.', say:`m: I don't learn names, as a rule. You'll all be gone in a blink.
c: I'm [c].
m: I've just told you I don't.`,
      ask:[['Then I\'ll learn yours, [m].','There. Now one of us is going to be sorry.','hero'],['So what do you call me?','The loud one. It\'s affectionate.','all']] },
    { cap:'An old tune.', say:`m: I knew somebody who hummed like you do. He's under a hill now. There's a town on it.
c: What was his name?
m: That's the trouble. I can't find it.`,
      ask:[['Hum it with me.','No, you do it. You get it wrong the same way he did.','hero'],['I\'m sorry.','Don\'t be. It\'s a very nice town.','all']] },
    { cap:'One grey hair.', say:`m: You've a grey hair. There. It wasn't there last week.
c: That's the job, that is.
m: Well, stop it. I mean it. Stop getting older.`,
      ask:[['I\'ll do my best.','See that you do. I\'ve only just got used to you.','hero'],['You could look away.','I did that last time.','all']] },
    { cap:'What was written.', say:`m: I've written you all down. Every name, and what you were like.
c: What did you put for me?
(0=a) m: "[c]. Learned my name first."
(!0=a) m: "[c]. The loud one." And then I crossed out "loud".`,
      ask:[['Put that I snore.','That\'s on the first page.','hero'],['Read it to them, one day.','I\'ll read it to everybody.','all']] },
    { cap:'A name.', say:`m: Corin.
c: Who's Corin?
m: The one who hummed. It came back to me this morning, when you all started singing.` },
  ],
  dwarf:[   // a key to a door that is gone
    { cap:'An iron key.', say:`c: What's that key for?
m: A door.
c: Which door?
m: One that isn't there any more. Pass the oil.`,
      ask:[['Then why oil it?','Because it\'s a good key.','hero'],['Here\'s the oil.','You didn\'t ask. I like that in a person.','all']] },
    { cap:'Forty years.', say:`m: I locked up every night. Forty years, and I never missed one.
c: And then?
m: And then one night I went to a wedding.`,
      ask:[['It wasn\'t your fault.','I know whose fault it was. I\'ve still got the key.','hero'],['Was it a good wedding?','...It was, you know. I danced.','all']] },
    { cap:'The rounds.', say:`c: That's four times you've been round the camp.
m: Five. That tent peg's loose, and you sleep with your back to the dark.`,
      ask:[['Sit down. I\'ll go round.','You\'ll miss the peg. ...Go on, then.','hero'],['We\'ll go round together.','You talk too much for a guard. Come on.','all']] },
    { cap:'Cut to fit.', say:`(1=a) m: You said it wasn't my fault. I've been turning that over.
(!1=a) m: You asked about the wedding. Nobody ever asks about the wedding.
c: That's your key! You've cut it down!
m: I made it fit something that's still here. The strongbox. There are two.`,
      ask:[['Who has the other one?','You do. It\'s in your boot. You ought to check your boots.','hero'],['What\'s in the box?','Nothing yet. That\'s the point of a box.','all']] },
    { cap:'An open gate.', say:`m: I left the gate open last night.
c: On purpose?
m: Everybody I'd lock it for was already inside. So I went to bed.` },
  ],
  halfling:[   // letters home, none of them true
    { cap:'"Dear Mum."', say:`m: "Dear Mum. The work is dull, and nobody has thrown anything at me."
c: They threw an axe at you.
m: That's not a thing you tell a mother.`,
      ask:[['Tell her I said hello.','"My friend [c] says hello." There. Now it sounds respectable.','hero'],['What does she think you do?','Accounts.','all']] },
    { cap:'After.', say:`m: Do your hands do this? Afterwards?
c: Every time.
m: Oh. I thought it was only me.`,
      ask:[['Hold this cup. It helps.','It\'s empty. ...It does help, though.','hero'],['Mine start before.','That\'s the nicest thing anybody\'s told me all week.','all']] },
    { cap:'Ninety miles.', say:`m: She's sent a pie. It's come ninety miles, and it's got a boot print on it.
c: Is it good?
m: It's home, [c]. I can't eat it, and I can't not.`,
      ask:[['Share it out.','A slice for everybody. She\'d like that.','hero'],['Keep it a bit longer.','It\'ll go off. ...One more night, then.','all']] },
    { cap:'The true one.', say:`m: I've written her a real one. The axe. The shaking. All of it.
c: How does it end?
(0=a) m: "My friend [c] says hello." You started that.
(!0=a) m: "I am not in accounts." She'll need to sit down.`,
      ask:[['Send it.','I already have. I\'ve been sick twice.','hero'],['She\'ll be proud.','She\'ll be furious. And then she\'ll be proud.','all']] },
    { cap:'She knew.', say:`m: She wrote back! "I know, love. I've known since the first one."
m: "Nobody in accounts loses that many hats."
c: What will you tell her?
m: That we won. And that you're coming to supper.` },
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
  { with:'d', cap:'Two miles.', say:`v: I carried one of theirs, once. Two miles, with an arrow in me.
d: What did he say?
v: That he would never forget it.` },
  { with:'d', cap:'One bucket.', say:`d: One of them came across the road to us. With a bucket.
v: I saw. Don't tell me it was kind. I've a battle in the morning.` },
  { with:'d', cap:'If they say no.', say:`d: What if they won't sign?
v: Then you write the next letter. Your spelling is better.
d: ...I'll need more paper.` } ],
foundling:[   // he was left outside, so he lets everybody in
  { with:'pim', cap:'He lights a candle.', say:`pim: Why d'you always light one? It isn't even dark.
v: It was, once. Go to sleep, Pim.` },
  { with:'pim', cap:'Third bell.', say:`pim: Who taught you to go round the doors at night?
v: A friend. We took it in turns to be brave.
pim: Whose turn is it now?` },
  { with:'pim', cap:'One loaf too many.', say:`pim: Is the Captain the one who left you out there?
v: The Captain was a child. So was I.
pim: Then who are we cross with?` },
  { with:'pim', cap:'How long he knocked.', say:`pim: How long did you knock for?
v: Until somebody came.
pim: Who came?
v: Nobody, Pim. That's why I came for you.` },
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
hatchling:[   // she loved one dragon, and then she won with it
  { with:'kar', cap:'The smallest collar.', say:`v: This one was yours, dear. Look. Two fingers wide.
kar: SMALL.
v: Yes. You were no use to anybody.` },
  { with:'kar', cap:'The other ten.', say:`kar: WHERE OTHERS?
v: You know where, dear. You won. I was so proud of you.
kar: NOT PROUD. HUNGRY.` },
  { with:'kar', cap:'An old song.', say:`v: I used to sing to you, when you slept in my hood. It made you slow.
kar: SING.
v: No, dear.` },
  { with:'kar', cap:'What was her name?', say:`kar: LITTLE ONE HAS NAME.
v: They will be sorry for that, later.
kar: WHAT MINE WAS? BEFORE?` },
  { with:'kar', cap:'Where it touched her.', say:`kar: PUT ITS HEAD HERE. LITTLE ONE.
v: It was cold, dear. That's all that was.
kar: NOT COLD.` } ],
tithe:[   // he was sent up the hill himself, at nine, and made himself useful
  { with:'kid', cap:'Supper, itemised.', say:`v: One sheep. Do chew. I have to write down what's left.
kid: MORE.
v: It isn't the quarter day.` },
  { with:'kid', cap:'A boy with a bag.', say:`v: I was nine. I had a bag, and a clean shirt. Your mother was going to eat me.
kid: DID NOT.
v: I told her where they kept the sheep.` },
  { with:'kid', cap:'A light on a hill.', say:`kid: WHAT LIGHT?
v: That is Millbrook. They have stopped being afraid. It is very bad for the figures.` },
  { with:'kid', cap:'She doesn\'t wake.', say:`kid: MOTHER UP TODAY?
v: Not today. Eat while it's quiet.
kid: YOU ALWAYS SAY.` },
  { with:'kid', cap:'One name.', say:`v: They asked me for one name. I had the page, and the line. I could not say it.
kid: WHAT NAME YOURS?
v: ...I don't believe I ever wrote it down.` } ],
chosen:[   // he was the first of them
  { with:'tom', cap:'He keeps them.', say:`tom: You told me it wouldn't hurt.
v: I told you that you wouldn't mind. You don't, do you?
tom: No. That's what hurts.` },
  { with:'tom', cap:'Peter\'s chair.', say:`v: Peter made me a chair. I could not sit in it. Look at the size of me.
tom: You kept it, though.
v: I keep everything.` },
  { with:'tom', cap:'Too late.', say:`tom: This one has friends.
v: You all had friends, Tomas.
tom: Mine came back for me. I'd already forgotten who they were.` },
  { with:'tom', cap:'The oldest name.', say:`tom: There's a name at the very bottom of that wall. It's worn nearly flat.
v: That was the first one they chose.
tom: It's yours.` },
  { with:'tom', cap:'Five round a fire.', say:`v: There were five of us. I went for wood. When I got back, there was only the fire.
tom: And if theirs don't leave?
v: Everybody leaves, Tomas. ...Don't they?` } ],
};
// The villain's side of the last scene: who stands with them there, and the caption.
const ENDINGS = { nib:{ with:'nib', cap:'The last joke.' }, treaty:{ with:'d', cap:'Somebody signs.' }, foundling:{ cap:'The gate.' }, rollcall:{ with:'per', cap:'I relieve you.' }, nights:{ cap:'One more morning.' }, welcome:{ with:'l', cap:'Only a hand.' }, hatchling:{ with:'kar', cap:'This.' }, tithe:{ cap:'The total.' }, chosen:{ cap:'See who is still there.' } };
