// Warden's Watch: what changed in the game, for players (the "What's new" page).
// ===================== WHAT'S NEW =====================
// CHANGELOG.md is the full record for whoever works on the game; this is the short version for whoever plays it.
// NEWS_DATES has one date per update, oldest first. Update 1 is everything before this page existed.
// NEWS has the topics, each with rows [update, title, line]:
//   - Say what the game does NOW. When a feature changes again, rewrite its row and raise its update number; don't add a second
//     row, and drop a row whose feature is gone.
//   - Title up to 32 characters, line up to 125 (both checked by tests/news.test.js). Plain words, no code names, no spoilers.
//     Take numbers from the tables, so a balance change can't make a row wrong.
//   - A new update = one more date, and that number on the rows that are new. Leave out fixes nobody would notice.
// Rows of updates the player has not seen yet are tagged New, and the button in the tavern gets a dot (P.news = last update seen).
const NEWS_DATES = ['December 25', 'December 26', 'December 27', 'December 28', 'December 29', 'December 30', 'December 31', 'January 1'];
const NEWS = {
  story:{ name:'Story', icon:'book', rows:[
    [8, 'Bosses change the music', 'It stops when a boss steps on, comes back with war drums, lifts when they are nearly beaten, and ends on a chord.'],
    [7, 'Music', 'An old song follows the opening, and each of the thirty maps has a tune of its own. Settings has a switch.'],
    [7, 'Quieter battles', 'Shots, hits and falling foes are silent now, so you hear the music. Turn Battle sounds on in Settings.'],
    [6, 'Travel across the map', 'Watch your heroes walk or sail to each new region, from high above the known world. A tap skips it.'],
    [6, 'Bigger, clearer scenes', 'Larger words and larger people fill the picture, and nothing that is said covers a face.'],
    [6, 'A last stand on the bridge', 'The end of Book One is a new kind of fight. Nobody can win it. Hold on until everybody is across.'],
    [6, 'A healer joins you', 'The fifth hero of Book One brings the Light, starts a little behind, and trains at half price until they catch up.'],
    [5, 'A map of the known world', 'Clouds lie over every place your heroes have not been to. They part as the story moves on.'],
    [4, 'The Thousandth Year', 'A new story in three books and thirty chapters, with three endings. Every new game begins at the feast.'],
    [5, 'The history book', 'It lies open in the tavern and says what everybody believes. As your heroes learn more, tear off a page.'],
    [5, 'Notices with your names on', 'Tap the board in the tavern. Somebody asks for one of your heroes, and that hero brings something home to wear.'],
    [4, 'Four heroes you name', 'Each book has its own four. Tap a name to change it. All four are on the field from the first wave.'],
    [4, 'Your choices matter', 'Each answer shows what it does: weaker foes, more lives, longer range. Your side decides who joins as a fifth hero.'],
    [8, 'Two campaigns side by side', 'Start the new story and keep your older campaign. Both are in the tavern: tap one to go on with it.'],
    [5, 'The story goes on in battle', 'Your heroes talk in the bottom bar while the waves come. Tap to read it all. Some questions change that very battle.'],
    [3, 'Read a chapter again', 'Open the realm map and tap Story. Every chapter you have reached is in the list.'],
    [2, 'Shorter scenes, at your pace', 'About half as long as before. A line waits for you: tap, or use the arrow, to go on.'],
    [1, 'Painted scenes between regions', 'What happened at the fire, and what waits on the road ahead, all in animated paintings.'],
  ]},
  heroes:{ name:'Heroes and growth', icon:'star', rows:[
    [7, 'What Insight is', 'After the first battle, a hero hears the thrum more clearly. You choose where it leads: the first step of a path, free.'],
    [2, 'Skills go off by themselves', 'Heroes use a charged skill when it counts. Prefer to tap? Choose Manual in Settings or on a hero\'s sheet.'],
    [1, 'Four species, four play styles', 'Humans speed up allies, elves hit harder from afar, dwarves stagger foes, halflings strike twice.'],
    [1, 'A species twist on every skill', 'The same class skill does something extra for each species. The hero sheet says what.'],
    [4, 'Ascension', `Sigils from cleared regions raise a hero's level cap, up to Lv${MAX_LEVEL}. Missing some? In new games, pay the rest in gold.`],
    [1, 'Two paths for each hero', `A hero follows ${POTENTIAL_PATHS} paths, bought with the Insight it earns by fighting. Leave one between waves for a refund.`],
    [6, 'New abilities all the way', `In new games, a hero picks one at Lv${Object.keys(YEAR_UNLOCKS).slice(0,4).join(', ')}. Heroes in a saved game get the picks they missed.`],
    [1, 'Abilities as picture cards', 'Up to four at a time, from the hero\'s own species and classes. Swap one for free between waves.'],
  ]},
  merge:{ name:'Chords', icon:'rings', rows:[
    [4, 'Pick who learns first', 'Tap Chord, or drag the learner onto a teacher, and pick one ability. The teacher keeps it and stays.'],
    [4, 'The egg teaches', 'In Book Three nobody has a power at first. After each region, you choose who the egg teaches.'],
    [6, 'Up to five powers in one hero', `Two need both heroes at Lv${YEAR_CHORDS[2].level}, three Lv${YEAR_CHORDS[3].level}, four Lv${YEAR_CHORDS[4].level} and five Lv${YEAR_CHORDS[5].level}.`],
    [1, 'A perk for every pair', 'Each of the ten class pairs has its own bonus and its own page in the Codex.'],
  ]},
  looks:{ name:'Looks', icon:'palette', rows:[
    [1, 'Gear that grows', 'Helmets, armor and weapons get grander at every Ascension rank, on the map and in the portrait.'],
    [1, 'Each species wears it its way', 'Moon-silver for elves, dark iron for dwarves, the Watch\'s shield for humans, a frying pan for halflings.'],
    [1, 'Every combination has its look', 'Heroes with three classes, and those with four or five, get weapons, wings and halos of their own.'],
    [1, 'Every foe has its own body', 'Wolf riders ride, drakes walk on four legs, and bosses look as they do in the story.'],
  ]},
  battle:{ name:'Battle', icon:'swords', rows:[
    [7, 'A warning before a new foe', 'A card shows each new kind of foe before its first wave. Your heroes who can deal with it are marked on the map.'],
    [7, 'An answer to invisible foes', 'A Wizard can learn True Sight at any ability pick, and then hits foes that others can\'t see.'],
    [7, 'Two powers of your own', 'The round buttons on the map are yours to use; heroes use their skills by themselves. The first map now shows you how.'],
    [7, 'Everybody starts on the field', 'In new games your heroes stand spread out when a map begins. Drag them anywhere; the bar is for traps and stones.'],
    [7, 'Rune Stones', `Your heroes find them in the second chapter. Build one for each hero, beside the road. It copies the hero next to it.`],
    [6, 'Keg throwers', 'From the fifth map, big foes throw powder kegs at heroes who stand close together. Spread them out.'],
    [1, 'Foes fight back', 'Raiders and bosses strike your heroes. Fighters draw the blows, and Clerics heal.'],
    [1, 'Outriders', 'From region 5, one fast, tough foe with a name rides ahead in some waves. Don\'t let it through.'],
    [1, 'Foes with tricks', 'Some fly, some are shielded, unseen or heal the others, and bosses change tactics when hurt.'],
    [4, 'It takes the whole party', 'In new games, reach grows more slowly with levels, so no single hero covers the map. Grow all four.'],
    [1, 'Traps and barricades', `Spend gold on the road itself, up to ${FORT_MAX} at a time.`],
    [1, 'Know what is coming', 'The strip at the top shows the next wave and how to answer it. Tap it for the full report.'],
    [3, 'Dismiss asks first', 'A small button beside Move. You see what you get back, and nobody leaves until you confirm.'],
    [1, 'Choose who heroes attack', 'First, last, strongest, raiders or closest: one tap beside the selected hero.'],
    [1, 'See who does the work', 'Tap the party flag for each hero\'s damage, control, support and healing.'],
  ]},
  campaign:{ name:'Campaign and maps', icon:'map', rows:[
    [2, 'Stars are easier to spend', 'The top bar shows how many you can spend on camp upgrades, such as cheaper training.'],
    [4, `${REGIONS.length} maps in every book`, 'New places such as the east wall, the bridge and the Cradle. Three strongholds a book pay extra sigils.'],
    [4, 'After the third book', 'The road goes on without an end: pick your foe, and take the same party as far as it goes.'],
    [2, 'Foes come from the top or left', 'On every map, in every phase. A region you were in the middle of has turned, heroes and all.'],
    [1, 'Ground that matters', 'High ground, shrines and thickets help or hinder. Rockslides, fog, lava and deep water do worse.'],
    [1, 'Phase decrees', 'After the third book you choose one extra rule for each phase, and it pays you more gold.'],
    [1, 'Stars and Heroic', `Earn up to three stars per region, then replay it with ${HEROIC.lives} lives for a laurel.`],
  ]},
  tavern:{ name:'At the tavern', icon:'mug', rows:[
    [1, 'Daily quest', 'One new quest a day, the same for everybody. Streaks unlock cloaks.'],
    [1, 'Expedition', `${EXPEDITION.legs} regions with a fresh party, and a boon to pick after every wave.`],
    [1, 'Practice lessons', 'Learn Ascension in about a minute. Find it under Advice.'],
    [1, 'Hall of Legends', 'Your most renowned heroes are kept here, even when a run is lost.'],
    [1, 'Your heroes at the table', 'The strongest sits in front, the barkeep has something new to say, and there are three pets.'],
  ]},
  controls:{ name:'Screen and controls', icon:'gear', rows:[
    [1, 'The whole map on screen', 'No more scrolling, on any phone.'],
    [1, 'Drag heroes to move them', 'Between waves, press and drag. Red ground is off limits.'],
    [7, 'A bigger hero in the bar', 'Select a hero and tap their picture, now twice as large, to open the character sheet.'],
    [1, 'Swipe between heroes', 'On the character sheet, swipe or tap a face to go to the next hero.'],
    [1, 'Auto-start waves', 'Let the next wave start by itself. Turn it on in Settings.'],
    [1, 'Take your progress with you', 'Settings has a save code that moves your game to another device.'],
  ]},
};
const newsLatest = () => Object.entries(NEWS).flatMap(([k,T])=>T.rows.filter(r=>r[0]===NEWS_DATES.length).map(r=>[k,r]));
// The last update seen, from a saved profile. One from before this page has seen everything but the latest update.
const cleanNews = v => Number.isInteger(v) ? Math.max(0,Math.min(v,NEWS_DATES.length)) : NEWS_DATES.length-1;
