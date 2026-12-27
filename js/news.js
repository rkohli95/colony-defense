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
const NEWS_DATES = ['December 25', 'December 26', 'December 27'];
const NEWS = {
  story:{ name:'Story', icon:'book', rows:[
    [3, 'Book One: ten chapters', 'Your first campaign is one story now, a chapter per region. Each chapter ends on what starts the next.'],
    [3, 'People talk during a battle', 'In Book One, a line or two shows in the strip above the map while the waves come. The fight goes on.'],
    [3, 'Read a chapter again', 'Open the realm map and tap Story. Every chapter you have reached is in the list.'],
    [2, 'Openings like a film', 'Every story opens with four painted shots and a narrator, then you name your hero.'],
    [2, 'Shorter scenes, at your pace', 'About half as long as before. A line waits for you: tap, or use the arrow, to go on.'],
    [2, 'Merged heroes stay in the story', 'They keep their voice and their friendship with you, and speak from the hero who carries them.'],
    [2, 'People react to your species', 'Villains and others have their own words for a human, an elf, a dwarf or a halfling.'],
    [3, 'Six stories: undead and dragons', 'Three for each of them, with their own villain, ten named bosses, choices and an ending.'],
    [1, 'You lead the story', 'Pick your main character at the start. The heroes you recruit take the other parts.'],
    [1, 'Painted scenes between regions', 'What happened at the fire, and what waits on the road ahead, all in animated paintings.'],
    [1, 'Friendships that can break', 'Against the undead and dragons, one companion becomes your friend. Your answers decide if it lasts.'],
    [1, 'Choices that come back', 'What you choose changes gold, lives or foes, and people remember it later, even in the next phase.'],
  ]},
  heroes:{ name:'Heroes and growth', icon:'star', rows:[
    [2, 'Skills go off by themselves', 'Heroes use a charged skill when it counts. Prefer to tap? Choose Manual in Settings or on a hero\'s sheet.'],
    [1, 'Four species, four play styles', 'Humans speed up allies, elves hit harder from afar, dwarves stagger foes, halflings strike twice.'],
    [1, 'A species twist on every skill', 'The same class skill does something extra for each species. The hero sheet says what.'],
    [1, 'Ascension', `Spend sigils from cleared regions to raise a hero's level cap, all the way to Lv${MAX_LEVEL}.`],
    [1, 'Potential: choose two paths', `A hero follows ${POTENTIAL_PATHS} paths, bought with the Insight it earns by fighting. Leave one between waves for a refund.`],
    [1, 'Abilities as picture cards', 'Up to four at a time, from the hero\'s own species and classes. Swap one for free between waves.'],
    [1, 'A party that grows', `You start with room for ${PARTY.base} heroes and end with ${PARTY.max}. Between regions, a stranger asks to join.`],
  ]},
  merge:{ name:'Multiclassing', icon:'rings', rows:[
    [2, 'A scene for the new hero', 'After a merge, the next story scene shows two heroes of light walking into one.'],
    [3, 'See what a merge gains', 'Drag one hero onto another: a card shows the new hero and what gets better, in big figures.'],
    [1, 'Up to five classes in one hero', `Two classes need both heroes at Lv${MERGE_RULES[2].level}, three Lv${MERGE_RULES[3].level}, four Lv${MERGE_RULES[4].level} and five Lv${MERGE_RULES[5].level}.`],
    [1, 'A perk for every pair', 'Each of the ten class pairs has its own bonus and its own page in the Codex.'],
    [1, 'Choose who leads', 'The lead keeps its name, species and look. The other brings a weaker form of its species\' gift.'],
  ]},
  looks:{ name:'Looks', icon:'palette', rows:[
    [1, 'Gear that grows', 'Helmets, armor and weapons get grander at every Ascension rank, on the map and in the portrait.'],
    [1, 'Each species wears it its way', 'Moon-silver for elves, dark iron for dwarves, the Watch\'s shield for humans, a frying pan for halflings.'],
    [1, 'Every multiclass has its look', 'Heroes with three classes, and those with four or five, get weapons, wings and halos of their own.'],
    [1, 'Every foe has its own body', 'Wolf riders ride, drakes walk on four legs, and bosses look as they do in the story.'],
  ]},
  battle:{ name:'Battle', icon:'swords', rows:[
    [1, 'Foes fight back', 'Raiders and bosses strike your heroes. Fighters draw the blows, and Clerics heal.'],
    [1, 'Outriders', 'From region 5, one fast, tough foe with a name rides ahead in some waves. Don\'t let it through.'],
    [1, 'Foes with tricks', 'Some fly, some are shielded, unseen or heal the others, and bosses change tactics when hurt.'],
    [1, 'Your own spells', 'Entangle roots a pack and Flame Strike burns one. They sit at the bottom left of the map.'],
    [1, 'Traps and barricades', `Spend gold on the road itself, up to ${FORT_MAX} at a time. Tap Forts.`],
    [1, 'Know what is coming', 'The strip at the top shows the next wave and how to answer it. Tap it for the full report.'],
    [3, 'Dismiss asks first', 'A small button beside Move. You see what you get back, and nobody leaves until you confirm.'],
    [1, 'Choose who heroes attack', 'First, last, strongest, raiders or closest: one tap beside the selected hero.'],
    [1, 'See who does the work', 'Tap the party flag for each hero\'s damage, control, support and healing.'],
  ]},
  campaign:{ name:'Campaign and maps', icon:'map', rows:[
    [2, 'Stars are easier to spend', 'The top bar shows how many you can spend on camp upgrades, such as cheaper training.'],
    [1, `${REGIONS.length} regions, three strongholds`, 'Take a stronghold for extra sigils, then choose the foe you face next.'],
    [1, 'New maps in Phase 2', 'Every region has a second road, and later phases mirror them all.'],
    [2, 'Foes come from the top or left', 'On every map, in every phase. A region you were in the middle of has turned, heroes and all.'],
    [1, 'Ground that matters', 'High ground, shrines and thickets help or hinder. Rockslides, fog, lava and deep water do worse.'],
    [1, 'Phase decrees', 'From Phase 2 you choose one extra rule for the whole phase, and it pays you more gold.'],
    [1, 'Stars and Heroic', `Earn up to three stars per region, then replay it with ${HEROIC.lives} lives for a laurel.`],
    [1, 'A fairer climb', 'Phase 1 is harder than it was, and Phase 2 is no longer a wall.'],
  ]},
  tavern:{ name:'At the tavern', icon:'mug', rows:[
    [1, 'Daily quest', 'One new quest a day, the same for everybody. Streaks unlock cloaks.'],
    [1, 'Expedition', `${EXPEDITION.legs} regions with a fresh party, and a boon to pick after every wave.`],
    [1, 'Practice lessons', 'Learn multiclassing or Ascension in about a minute. Find them under Advice.'],
    [1, 'Hall of Legends', 'Your most renowned heroes are kept here, even when a run is lost.'],
    [1, 'Your heroes at the table', 'The strongest sits in front, the barkeep has something new to say, and there are three pets.'],
  ]},
  controls:{ name:'Screen and controls', icon:'gear', rows:[
    [1, 'The whole map on screen', 'No more scrolling, on any phone.'],
    [1, 'Drag heroes to move them', 'Between waves, press and drag. Red ground is off limits.'],
    [1, 'Swipe between heroes', 'On the character sheet, swipe or tap a face to go to the next hero.'],
    [1, 'Auto-start waves', 'Let the next wave start by itself. Turn it on in Settings.'],
    [1, 'Take your progress with you', 'Settings has a save code that moves your game to another device.'],
  ]},
};
const newsLatest = () => Object.entries(NEWS).flatMap(([k,T])=>T.rows.filter(r=>r[0]===NEWS_DATES.length).map(r=>[k,r]));
// The last update seen, from a saved profile. One from before this page has seen everything but the latest update.
const cleanNews = v => Number.isInteger(v) ? Math.max(0,Math.min(v,NEWS_DATES.length)) : NEWS_DATES.length-1;
