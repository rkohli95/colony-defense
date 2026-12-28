// Warden's Watch: the books of the saga, "The Walk". One book is one campaign against one foe: ten regions, ten chapters, each told by one person.
// Loaded after hearts.js; played by js/book.js, painted by js/saga-art.js and js/saga-scenes.js.
// ===================== BOOKS =====================
// BOOKS[id] = { foe, name, title, icon, open:[shots], ch:[ten chapters], broke, so, picks, rumors }
//   chapter  { title, by (who tells it), boss, card (the line that opens it), arrive:[shots], battle:[lines], fire:[shots] }
//   shot     [scene, options, words, more]. The scene is a key of Saga.S. more: tail = seconds of silence after its last word, d = before the first,
//            cut = no fade before it, title = [big, small] at the end, page = words on a letter (scene `letter`), if = a condition
//   words    one line per row, `who: text`, `(pick=a)` in front of what depends on a choice, `@pick` where one is made (the grammar of stories.js).
//            n = the teller, lettered into the picture: ` / ` starts a new row, *words* are large. Anyone else is a key of BOOK_FOLK and has a bubble.
//   battle   [wave, who, text, seconds after the wave began]
//   picks    [key] = { ask, o:{ a:{ label, say, fx }, b:{...} } }: fx as in story.js. Every pick is heard again in a later chapter (tested).
// A chapter ends on a turn, and the next one starts from it: BUT or THEREFORE, never "and then". turn = that link, for whoever writes the next line.
// LENGTH: a bubble is 18 words at most. A chapter takes a minute if nobody taps.
// The four leads are the player's own heroes when there is one of that species: bookCast() puts in their names and faces, so write the names as they are here.
const LEADS_OF_WALK = {   // species -> who they are in the story, and how they look until the player changes it
  human:{ id:'joss', name:'Joss', say:'Left at the gate, long ago', look:{ skin:'#c9a07a', hair:'#6b4423', style:'short', cloak:'#2a4f86', eyes:'#5a3a1e' } },
  elf:{ id:'ilveth', name:'Ilveth', say:'Never gets a fact wrong', look:{ skin:'#e8d0b8', hair:'#e8e4dc', style:'long', cloak:'#2f6b4a', eyes:'#4a7a5a' } },
  dwarf:{ id:'hesta', name:'Hesta', say:'Mends what others break', look:{ skin:'#d9a070', hair:'#b5551d', style:'braids', cloak:'#7a2e2e', eyes:'#5a3a1e' } },
  halfling:{ id:'rowan', name:'Rowan', say:'Bakes when he is worried', look:{ skin:'#d9a878', hair:'#a34a26', style:'short', cloak:'#b07a2c', eyes:'#5a3a1e' } },
};
const BOOK_FOLK = {   // everybody else who speaks. foe = a dark bubble
  oska:{ name:'Oska', foe:true }, nim:{ name:'Nim', foe:true }, vosk:{ name:'Vosk', foe:true }, brandt:{ name:'Officer Brandt' }, boss:{ foe:true },
};
const BOOKS = {
  house:{ foe:'goblins', name:'The House in the Wildwood', title:'Book One', icon:'book', hook:'Ten fires keep the winter behind the mountains. Every year somebody carries a light up the road.',
    so:['Rowan\'s family lives in a house that was taken from the goblins. Whenever a fire is lit, a goblin roof falls in.','Peace was one cup of tea away. Then Oska was shot, and Vosk took over her army.'],
    broke:['Go home. Please. Some of us would like to.','That\'s the sum done, then. You were late.'],   // until Oska dies, and after
    open:[
      ['road',{},`n: Ten fires stand on the road. / While they burn, / *the winter stays* / on the far side of the mountains.
n: On the night of the first snow / *they go out.* / All ten, every year.`,{ d:1.2, tail:1.8 }],
      ['lastfire',{},`n: One is left, at the Watch's gate. / Every year / *somebody carries it* / up the road.`,{ tail:.6 }],
      ['gate',{},`n: They call it the Walk. / This year / *it's the four of us.*`,{ d:2, title:['The House in the Wildwood','Book One'] }],
    ],
    ch:[
      { title:'The Third Step', by:'Rowan', boss:'Chief Hobb of the Millpond', card:'"To whoever lives / in our house. / *The third step is loose.* / It always was. / Please mind it."',
        turn:'Rowan is hiding something, THEREFORE he hurries everyone up the road.',
        arrive:[['thatch',{ gob:1 },`n: That's my family's house. / *Thatch End.* / The first of the ten fires / is at the bottom of our garden.
joss: A fire takes a day to catch. We hold the road until it does.
n: Then *the goblins* / came out of the trees.`,{ tail:1.4 }]],
        battle:[[3,'hesta','They\'re going round the barn. Who goes round a barn?',3],[8,'boss','Mind the house! Nobody touch the house!',5]],
        fire:[['catch',{},`joss: "Give it, it's gone. Take it, it follows." And then there's a bit that nobody remembers.
hesta: So hum it.`,{ d:1.9, tail:.9 }],
          ['kitchen',{},`n: They'd been inside. / Nothing broken. Nothing taken. / *They had wiped their feet.*`,{ tail:.6 }],
          ['stairs',{},`n: One was still there. A girl. / *She looked at me,* / and she ran.`,{ tail:1.2 }],
          ['stairs',{ run:1 },`n: I've lived in that house all my life, / and I still trip / on *the third step.*
n: *She stepped over it.*`,{ cut:1, d:.1, tail:1.4 }],
          ['thatch',{ lit:1, close:1 },`ilveth: Do you know her?
rowan: Never seen her before in my life.
n: That part / *was true.*`,{ tail:1 }]] },
      { title:'Good Walls', by:'Joss', boss:'Chief Marrow of the Snows', card:'"We built again this summer, / in stone. / *I put in a window,* / for no reason but the light."',
        turn:'They have won and something is wrong, BUT only the old woman seems to know what it is.',
        arrive:[['pass',{},`n: We thought they'd be camped on the pass. / *They'd built a town on it.*
hesta: Those are good walls.
joss: They're between us and the fire.`,{ tail:.7 }]],
        battle:[[2,'joss','They never go for us. They always go for the fire.',4],[8,'boss','Keep them off the hill! Keep it dark!',5]],
        fire:[['pass',{ fall:1 },`n: It caught at sunset. / *I was cheering.*
n: Then / *the roofs fell in.* / All of them, one after another.
joss: Well. Goblins can't build. Everybody knows that.
hesta: I looked at those joints this morning. They'd have stood two hundred years.`,{ hold:{ 1:2.6 }, tail:.5 }],
          ['count',{},`n: Down there an old woman / was going from door to door, / *counting.*
n: When she'd finished, she looked up. / Not at us. / *At the fire.*`,{ tail:1.2 }]] },
      { title:'Forty-Seven', by:'Oska', boss:'Chief Lantern-Eye', card:'"It is only that / I have a daughter now, / and she keeps asking me / *what colour the door is."*',
        turn:'Now the player knows what the fires do, BUT the heroes don\'t. THEREFORE that letter has to reach them.',
        arrive:[['raise',{},`n: This is house number / *forty-seven.* / I've heard the jokes, thank you.
nim: Will this one stay up, Mam?
oska: If that hill stays dark, it'll stay up till you're old.`,{ tail:.7 }]],
        battle:[[3,'oska','Never mind the walls! Hold the hill!',3],[8,'nim','Mam, they\'ve got the lantern! They\'re nearly at the top!',5]],
        fire:[['table',{},`n: *We'd just sat down.*
nim: Mam?
oska: Take your cup, love. Come outside.`,{ d:.3, gap:1.1, tail:.7 }],
          ['fold',{},`n: Three hundred years of this. / Not one roof of ours / *has ever seen a spring.*
nim: Let me kill them, Mam.
oska: No. Fetch me the paper.`,{ d:3, tail:.8 }],
          ['write',{},`n: Twenty letters I've sent / to that house in the Wildwood. / *This makes twenty-one.*`,{ tail:1.6 }]] },
      { title:'Whose Work', by:'Hesta', boss:'Vosk, Oska\'s captain', card:'"I went to see the fire at Emberforge. / *They put our mark* / on the underside, / where the rain can\'t get it."',
        turn:'The letter has arrived. THEREFORE Rowan has to talk.',
        arrive:[['square',{},`n: My clan forged the iron / for the ten fires. / I asked once *who cut the stone.* / Nobody knew.
joss: Does it matter?
hesta: I like to know whose work I'm standing on.`,{ tail:.6 }]],
        battle:[[3,'hesta','This one\'s a soldier. The others were farmers.',3],[8,'boss','Oska wants them alive. I\'ve stopped asking her why.',5]],
        fire:[['mark',{},`n: There's a mark on every stone. / *A little house,* / with its door open.
hesta: It's goblin work. All of it. They built the ten fires.
joss: Goblins can't build.
hesta: Say that once more and I'll drop you in the forge.`,{ tail:.4 }],
          ['square',{ page:1 },`n: One of their riders had dropped a letter. / It wasn't written / *in goblin.*
hesta: "To whoever lives in our house." There's a direction on it. ...Thatch End. The Wildwood.
n: Nobody said anything. / *We all looked at Rowan.*`,{ tail:1.2 }]] },
      { title:'Under the Bread Oven', by:'Rowan', boss:'Salt Nan', card:'"I am getting old. / I should only like / *to see the kitchen.* / I would bring / my own cup."',
        turn:'For the first time in three hundred years somebody has written back. THEREFORE they will meet.',
        arrive:[['beach',{},`n: Every time I opened my mouth, / *I said something* / *about lunch.*
ilveth: You may tell us now, or you may tell us after. But you will tell us.`,{ tail:.6 }]],
        battle:[[1,'rowan','After! I said after!',2],[5,'hesta','He\'s fighting like he wants to be hit.',4]],
        fire:[['drift',{},`n: They come every spring. / *Twenty letters.* / Gran kept them / under the bread oven.
joss: What do they say?
rowan: That it's their house. That when we moved in, the kettle was still warm.
hesta: And is it true?
rowan: All our doors are cut for somebody my height. I always thought that was lucky.
@answer`],
          ['letter',{ n:5, blue:1 },'',{ page:'"Come / *and talk."*', if:'answer=a', say:'Three words. It took me all night.' }],
          ['letter',{ n:5, blue:1 },'',{ page:'"It\'s our house / *now."*', if:'answer=b', say:'That\'s what Gran would have put. My hand shook so much I had to write it twice.' }],
          ['rider',{},`n: The answer came in an hour. / She must have been waiting / *by the road.*`,{ tail:1 }]] },
      { title:'A Table in the Sand', by:'Nim', boss:'Vosk, Oska\'s captain', card:{ 'answer=a':'"Yes. / Where? / *I will bring* / *the bread."*', 'answer=b':'"I know it is. / I should still like to see it. / Where? / *I will bring* / *the bread."*' },
        turn:'Peace was one cup of tea away, BUT Joss\'s letter killed it. THEREFORE Vosk has an army, and Nim has a name.',
        arrive:[['tea',{ end:5 },`n: Mam wore her good shawl. / *She'd been saving it* / for a house.
n: The small one had brought *our kettle.* / He couldn't look up.
oska: Leave me one fire dark, for one winter. I want to see a roof in the spring.
rowan: ...I think we could do that.
oska: Well. You'd better pour.
n: Then somebody up on the ridge / *let go of an arrow.*`,{ tail:.6 }]],
        battle:[[1,'vosk','THAT\'S what their word is worth! All of you, on me!',2],[2,'joss','Who shot? WHO SHOT?',3]],
        fire:[['fallen',{},`oska: It's smaller than my gran said.
n: She built forty-seven houses, / *and she died outside.*`,{ d:1.2, gap:.6, tail:1.6 }],
          ['coats',{},`n: There were riders on the ridge / in blue coats. / *The same as his.*
brandt: Commander's orders, lad. She got your letter. She says, well done.
joss: I only wrote to tell her about the talks. I was proud.
n: I was close enough / to hear him. / *He never saw me.*`,{ tail:1.4 }]] },
      { title:'What the Fire Eats', by:'Ilveth', boss:'Chief Eel of the Deep', card:'"Give it, it\'s gone. / Take it, it follows." / *There was a third line.* / Somebody has taken it out / with a chisel.',
        turn:'They know what they have been doing, BUT without the fires the valley freezes. THEREFORE there is no clean way to win.',
        arrive:[['temple',{},`n: I am four hundred and twelve years old. / I have walked past this wall twice, / *and not stopped to read it.*
n: That was not hurry. / I was afraid / *that I would understand it.*`,{ tail:.6 }]],
        battle:[[2,'hesta','They\'re not going for the fire any more. They\'re coming for us.',4],[5,'joss','I\'d come for us.',3]],
        fire:[['carving',{ sit:4 },`ilveth: No wood burns for a year. These fires were never fed on wood.
ilveth: They burn something that you cannot get back. The first Wardens took it.
rowan: They took their house.
ilveth: Not the house. Home. Any home, anywhere. It has been burning for three hundred years.
rowan: She sat there, and she let me pour. And every fire we lit was her roof.`,{ tail:.6 }],
          ['catch',{ cold:1 },`joss: The seventh is ready. The winter's six nights off.
@dark`],
          ['catch',{},`n: We lit it. / Behind us, a long way off / in the dark, / *we heard a roof go.*`,{ d:1.6, tail:1.2, if:'dark=a' }],
          ['shore',{},`n: By morning there was snow / on fields that had not seen it / *in three hundred years.*
n: And on the shore / one small roof / *was still standing.*`,{ tail:1.2, if:'dark=b' }]] },
      { title:'A Soldier\'s Sums', by:'Vosk', boss:'Chief Glass Annie', card:'"No more houses. / *No more paper.* / V."',
        turn:'Vosk can win by doing nothing, BUT he has lost the one person he was doing it for.',
        arrive:[['hollow',{},`n: Oska built things. / *I count things.* / Nine hundred of us left the forest. / Six hundred are still walking.
vosk: You'll ride in front tomorrow, so that they can all see you.
nim: I don't want to ride in front.
n: Nobody does. / *I was younger than her* / when I found that out.`,{ tail:.6 }]],
        battle:[[3,'vosk','Don\'t hold the hill. Let them have it. Make it cost.',3],[8,'nim','Those are Mam\'s people you\'re spending!',5]],
        fire:[['bandage',{},`vosk: Keep the tenth fire dark, and the winter comes over the wall. Then nobody's roof stands.
vosk: We'll all be the same.
nim: That's not the same as having a house.
n: No. / *It isn't.*`,{ tail:.8 }],
          ['hollow',{ gone:1 },`n: In the morning / her blanket was folded on the crate. / *She'd taken the kettle.*`,{ tail:1.4 }]] },
      { title:'The One Who Wrote It', by:'Joss', boss:'Chief High Wen', blue:1, card:'"You did right / to tell me about the talks, / *my dear boy.* / You always tell me."',
        turn:'Nim has every reason to let them fail, BUT she wants the house more than she wants revenge.',
        arrive:[['camp',{ alone:1 },`n: She raised me. / She taught me to write. / So I wrote to her, / *and she used it.*
joss: I haven't told the others. I keep waiting for a good moment.
rowan: There isn't one. I looked for years.`,{ tail:.7 }]],
        battle:[[3,'ilveth','Somebody is climbing up behind us. Alone.',3],[7,'hesta','One at a time, please!',4]],
        fire:[['camp',{},`nim: I've come about my mam's house.
nim: But first. Which of you wrote to them about the talks?
@tell`,{ d:1.3 }],
          ['camp',{ tea:1 },`(dark=a) nim: You lit the temple. I was under that roof when it went.
(dark=b) nim: There's a roof still up by the temple. You left that hill dark. So I'm here.
nim: Vosk only has to keep the tenth fire dark till midwinter. That's two nights.
nim: There's a back stair. Our people cut it. I'll show you, if you tell me one thing.
nim: What colour's the door?
rowan: Green.
n: She nodded, / *as if she was* / *writing it down.*`,{ tail:1.2 }]] },
      { title:'Mind the Step', by:'Rowan', boss:'Vosk', card:'"I hear / you still use the oven. / Good. / *A house goes cold* / *without one."*',
        turn:'The house has its people back, and Rowan has given up knowing the way there. The letter opens the next year.',
        arrive:[['wallend',{},`n: The winter was coming over the wall / *like milk* / coming up in a pan.
(tell=a) nim: Joss. You go in front. I've only got the one kettle.
(tell=b) joss: Nim. It was me. I wrote it.
(tell=b) nim: I know. I was there. Walk.
vosk: I've nothing against you, baker. I only need you to be late.`,{ tail:.6 }]],
        battle:[[4,'vosk','One more hour! Hold for ONE MORE HOUR!',3],[8,'nim','Vosk! She\'d have given them bread first, and you know it!',6]],
        fire:[['kneel',{},'@vosk'],
          ['tenth',{ give:4 },`joss: It won't take. I'm holding it right up, and it won't take.
ilveth: It has burned their home for three hundred years. There is nothing left of it.
rowan: Then it can have mine.
n: I thought about the kitchen. / I thought about the way back / from the mill in the dark, / *with my eyes shut.*
n: *And I gave it.*`,{ hold:{ 4:3.4 }, tail:.4 }],
          ['lane',{},`n: We walked back in the spring. / They tell me / *I was born round here.*
(vosk=a) nim: That's Vosk up there. He's holding the hammer by the wrong end.
(vosk=b) nim: I write to Vosk every week. He's not answered. Mam would say, give him twenty.
rowan: That's a nice house. Whose is it?
nim: It's this one, Rowan. Come on.`,{ tail:.6 }],
          ['door',{},`nim: Mind the third step. It's loose.`,{ d:1.6, tail:2 }],
          ['letter',{ n:9, blue:1 },'',{ page:'"Come home before the snow, / my dear boy. / *I am keeping your place* / *by the fire."*', say:'There was a letter on the kitchen table, for Joss.' }],
          ['black',{},'',{ title:['The House in the Wildwood','The end of Book One'] }]] },
    ],
    picks:{
      answer:{ ask:'Twenty letters, and never an answer. What does Rowan write?', o:{ a:{ label:'"Come and talk."' }, b:{ label:'"It\'s our house now."' } } },
      dark:{ ask:'The seventh fire is ready to light. What do you do?', o:{ a:{ label:'Light it' }, b:{ label:'Leave it dark' } } },
      tell:{ ask:'Joss has gone very still.', o:{ a:{ label:'Let him say it', say:'joss: I did. I was proud of it.\nn: She hit me with the kettle. / Then she sat down and cried, / *and Rowan made tea.*' },
        b:{ label:'Keep quiet', say:'n: Nobody spoke. / *She was looking* / *straight at me.*\nnim: I was there. I heard you. I only wanted to see if you\'d say.' } } },
      vosk:{ ask:'Vosk puts down his sword. "Do your sums," he says.', o:{ a:{ label:'Let him go', say:'vosk: ...You\'ll need builders. I\'m told I\'m no good at it.' }, b:{ label:'Give him to the Watch', say:'nim: He taught me to tie a bandage. I\'d like you to know that.' } } },
    },
    rumors:[['','They say there are goblins living in the Wildwood again. Good roofs. Straight ones.'],['','A baker came through who had forgotten where he lived. He seemed happy enough about it.'],['vosk=a','There\'s a big goblin up by Thatch End who can\'t hang a door to save his life.'],['dark=b','It snowed on the coast one winter. First time in three hundred years.']],
  },
};
const taleOf = id => STORIES[id]||BOOKS[id]||YEAR_BOOKS[id]||null;   // a story or a book by its id. It lives here because sim.js reads the saved profile with it as it loads
