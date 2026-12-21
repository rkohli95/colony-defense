# Changelog

All notable changes to Warden's Watch (formerly Colony Defense). Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
New entries go under **Unreleased**; balance changes list old -> new values and the reason.

## [Unreleased]

### Added
- **Ascension**: a long road past Lv6, inspired by gacha-style awakenings but with no randomness or purchases. A hero's rank sets its level cap: Novice 6, **Adept 10, Exalted 14, Mythic 18, Ascendant 22** (`ASCENSION`). At the cap, Ascend (hero sheet, or the Train button, which turns into Ascend) costs sigils plus gold: 1 + 150, 2 + 300, 3 + 500, 4 + 800. Each rank adds a damage multiplier (x1.05 / 1.10 / 1.15 / 1.25), a rank-coloured aura on the map, rank stars with the level number, and a glow in the portrait. Ascendant is a transformation: a crown of light on the map and sun rays in the portrait.
  - **Sigils** (`SIGIL_GAIN`) are earned only by play: +2 per region cleared, +2 per Heroic laurel, +3 extra for the last region of a phase (11 a phase before laurels; one hero needs 10 to reach Ascendant). They are run state like gold: Retry and Heroic restore them with their snapshot, Dismiss refunds a hero's sigils, and multiclassing refunds the lower rank's.
  - **Potential board** (`POTENTIAL`, `POTENTIAL_COST`): four routes (Might, Swiftness, Reach, Fortune) of five nodes, bought with the hero's own **Insight** (`INSIGHT`: +1 per kill, +20 per boss, +3 per wave cleared, +10 per region). Rank N opens node N+1 on every route. Nodes cost 20 / 40 / 70 / 110 / 160 (1,600 for a full board). Capstones: Might +12% damage and +2 pierce; Swiftness attacks 10% faster and slows 10% harder; Reach +6% range, +1 chain and true sight; Fortune +5% crit and +1 gold per kill. Tap a node to read it, tap again to unlock. Multiclassing keeps the better of each route and returns Insight spent on the nodes that don't carry over.
  - New icons: `sigil`, `orb`. New events: `ascend`, `potential`, `sigils`.
  - Save format v2 (`MIGRATIONS[1]`): runs under way get the sigils they would have earned for regions and phases already finished, so maxed heroes can ascend right away.
- **🧭 Expedition** (F15), a roguelite mode from the tavern, apart from the campaign (built on the daily quest's side-mode plumbing). A fresh party with 250🪙 marches through all 4 regions in a shuffled order against a random faction, 8 waves each, gold carried leg to leg (+100🪙 per new leg). Waves run on one flat curve (global wave = leg x 8 + wave) and each leg multiplies enemy HP by **2.2** (`EXPEDITION.legHp`; leg 4 = x10.6) because boons stack every wave. Falling once ends the run; **Try again** starts a new one. Best waves cleared, runs and completions are kept in the profile (`P.expedition`).
  - After every cleared wave you **draft 1 of 3 boons** (`BOONS`), each a `mul` / `add` on `towerStats()` fields for every hero or one class or species, or an instant payout: Whetstones (+15% damage), War Drums (attack 10% faster), Spyglasses (+10% range), Lucky Charms (+8% crit), Blasting Powder (Wizard splash +30%), Rime Totems (Druid slow 20% stronger), Lodestones (Sorcerer +1 chain), Battle Hymns (Cleric aura +10% damage, +20% radius), Sworn Blades (Fighter +30% damage), Stonecutters (Dwarf +4 pierce), Elven Fletching (Elf +25% damage), Plunder (+120🪙), Rally the Line (+5 lives). Each has a draft cap (`max`).
  - Tuned with a scripted bot (places and trains, random boons, no powers or fusion), 8 runs each: legHp 1.5 cleared all 32 waves every run; 2.0 cleared 6 of 8; **2.2 averaged 23 waves with no clears (chosen)**; 2.4 averaged 22; 3.0 died in leg 3. A player using powers, targeting and multiclassing should finish some runs.
- `applyMods(st, mods)`: one modifier helper for abilities and boons.
- **📜 Daily quest** (F14), from the tavern. One quest per local calendar day, the same for every player: region, enemy faction, a twist and every wave (roles, traits and speed jitter) come from the date's seed. You start a fresh party with 300🪙 and the campaign is untouched (it isn't saved over, and 🍺 or the end card takes you straight back to it).
  - Difficulty runs on its own flat curve: global wave = wave + 3 (`DAILY.waveOffset`), so the borrowed region's place in the campaign doesn't matter. Region HP and hazards still apply. Tuned with a scripted bot (no powers, no fusion): it clears 15 of 21 sample days at +3, 20 of 21 at +2 and 9 of 21 at +4.
  - Twists (`DAILY.twists`): Clear skies, Forced march (enemies +20% speed), Iron rations (+25% enemy HP, +30% gold), Lean purse (-30% gold), Kinfolk only (one seeded species), Dead magic (no Warden powers), Thin line (10 lives).
  - Stars by share of starting lives kept: 90%+ = 3, 50%+ = 2, else 1. Best per day is kept for 30 days in the profile (`P.daily`).
  - **Streak** of days with a cleared quest; missing one day keeps it (`DAILY.grace`). Streaks unlock cosmetic cloaks for every hero's Sheet: **Dawnrunner** at 3 days, **Duskwarden** at 7.
  - Side-mode plumbing for this and the coming Expedition: `G.side`, `enterSide()`, `leaveSide()`, `sideSetup()`, `SIDE`. In a side mode nothing is saved, no renown or region stars are written, the tutorial and world map stay out of the way.
  - Wave rolls now go through `S.rand` (seeded in the daily, `Math.random` in the campaign).
- **Terrain hazards** (F16), one per region, announced on the region banner (⚠ line) and in the opening message. Data lives in each region's `hazards` (`blocks`, `fog`, `slides`) with kinds in `HAZARD_KINDS`:
  - Wildwood Grove: a **mill pond** in the middle meadow blocks placement.
  - Frostpeak Pass: a **crevasse** blocks placement, and **rockslides**: during a wave, every 16 s one of 4 gravel scree patches shows a ⚠ warning for 2 s, then stuns every hero within 46 for 3 s. Building on scree is allowed but risky.
  - Shadowcursed Moor: two **fog banks** over the road. Enemies inside fog can only be targeted by heroes that see invisible foes (Elves, Keen Eye, Cleric aura), so the Moor teaches the counter before invisible enemies arrive.
  - Emberforge Undercity: four **lava pools** cut the build space.
  - Placing and Move refuse hazards with a message naming them; carried-over and saved heroes standing in one are nudged to open ground. Map props avoid hazards. New event: `rockslide`.
- **⚙ Settings** (F17), from the HUD (replaces the 🔊 button; shows ⚙🔇 when muted) or the tavern. Saved per device in `wardens-watch:settings`:
  - Sound on/off and a **volume** slider (was fixed at 0.8).
  - **Motion**: Auto (follows the OS reduced-motion setting, as before), Full or Reduced. Reduced turns off screen shake, comic-word pops, the tumbling d20 and pulsing glows.
  - **Damage icons on the map** (on by default): each classed hero shows a small badge per damage type (`DTYPES`: ⚔ physical, 🔥 fire, ❄ cold, ⚡ lightning, ☀ radiant). The icons also appear everywhere damage types are named: wave preview weak/resist, Quest Board, class pick and Sheet.
  - **Large text** for the panel, messages, wave preview and cards.
  - Speed 1x / 2x / 3x.
- **Keyboard**: 1-4 pick a hero card, Space or Enter starts or calls the wave, M mutes, Esc cancels.
- **Tests** in `tests/` (headless Playwright, no install step): `node tests/run.js` runs a smoke test and a place-mode test.
- **Class skills** (`SKILLS`). Every attack charges each of a hero's classes by 1. When a skill is charged, a glowing bubble with its icon pops over the hero with a chime: tap it to fire. A selected hero shows its charging skills as rings. A multiclass hero has one skill per class and keeps each class's charge through the merge. Charge is saved with the run.
  - ⚔ **Action Surge** (Fighter, 30 attacks): attacks twice as fast for 4 s.
  - ☄ **Fireball** (Wizard, 12): 4x damage to everything within 70 of its best target in range.
  - ❄ **Ice Storm** (Druid, 18): a 55-radius storm on the road for 5 s that slows enemies by 70% and deals 0.6x damage every 0.5 s.
  - ⚡ **Chain Lightning** (Sorcerer, 16): 2x damage to up to 8 enemies in range.
  - ✚ **Mass Cure** (Cleric, 40): restores 2 lives, never above 20 (5 in a Heroic). It stays ready if lives are full.
  - Skills that need a target keep their charge if nothing is in range. The character sheet lists each skill with its charge.
- **🗺 World map.** Tap the region name in the top bar, or **🗺 March on ▶** after a clear, to see the phase's four regions on a winding road with your stars and laurels, the region you're in and the next one unlocked. You now march to the next region (or the next phase) from the map.
- **Phase seal.** Clearing the last region of a phase seals it for **+2 research points** (`PHASE_SEAL`), once per phase, announced on the result card.
- **⛺ Camp research** (`RESEARCH`), opened from the world map. Spend research points (1 per star, 1 per laurel, 2 per phase seal) on 8 upgrades in 4 branches, 3 ranks each, costing 2/4/6 points per rank. Each rank is +8% except Barracks (5%), and no effect can pass **+25%** (`RESEARCH_CAP`). Research lives in the profile (`P.research`), so it survives New campaign, and refunds are free between waves.
  - Training: Drill Yard (training cost -8%/rank), Barracks (hero cost -5%/rank).
  - Fusion: Ritual Circle (multiclass cost -8%/rank), Shared Oaths (multiclass range +8%/rank).
  - Powers: Meditation (power cooldowns -8%/rank), Wild Magic Study (Flame Strike damage and Entangle root time +8%/rank).
  - Economy: War Chest (starting gold +8%/rank), Road Tolls (gold for marching to a new region +8%/rank).
- **Hero renown and the 🏅 Hall of Legends.** Heroes earn renown: 1 per kill, 25 per boss kill, 15 per cleared region, 30 per Heroic laurel (`RENOWN.gain`). Renown is cosmetic only and never adds power. Tiers (`RENOWN.tiers`) give a title shown on the character sheet, with a fanfare when a hero reaches one:
  - Recruit 0, **Blooded 40** (crimson and teal cloaks), **Veteran 120** (a pennant behind them on the map), **Champion 300** (gold and silver cloaks), **Legend 700** (gold crown on the map, laurel wreath on the portrait).
  - Locked cloak colours show with a 🔒 and the tier that unlocks them.
  - Multiclassing adds the joining hero's renown to the new hero's.
  - Renown never goes backwards: Retry keeps what the lost attempt earned.
  - The **Hall of Legends** (tavern) lists your 40 most renowned heroes with portraits. It is kept in the profile (`P.roster`), so a lost or abandoned run never erases them. A freshly placed hero (0 renown) can take up a legend of the same species from the character sheet, reclaiming their name, look and renown.
- **Boss phases.** Each faction's boss changes tactics at 66% and 33% HP. It shouts a line, a flashing ⚠ warns you for 1.5 s (`BOSS_WARN`), then it acts:
  - Hobgoblin Warlord: *"Rally to me!"* summons 5 Goblin Rabble, then *"Charge!"* doubles its speed for 2.5 s.
  - Wight: *"Rise, my servants!"* raises 3 Skeletons, then *"A ward of shadow!"* gains a shield worth 25% of its max HP.
  - Young Red Dragon: *"Fire breath!"* stops heroes within 110 from attacking for 2.5 s (💫), then *"The dragon takes wing!"* doubles its speed for 2.5 s.
  - Data-driven: `phases` on the boss unit in `FACTIONS`, acts in `BOSS_ACTS`.
- **Guided first region.** New players get one short prompt at a time at the top of the map in Phase 1, region 1, with a pulsing marker on the spot or a glow on the button: post a hero, start the wave, train, pick a class at Lv3, cast Entangle mid-wave, multiclass two classed heroes. Each step finishes when you do it (or are already past it) and never blocks play; the ✕ skips the rest. Runs once per profile (`TUTORIAL`, `P.tutorial`). Existing profiles count as returning players and skip it.
- **📖 Multiclass Codex** in the tavern: a page for each of the 10 two-class combinations plus Champion (3 classes) and Legend (4+). Undiscovered pages show the recipe and a silhouette; your first multiclass of each kind reveals the portrait and a line of lore, pays **25 gold** (`CODEX_REWARD`) and plays a fanfare. The multiclass preview marks combinations you haven't found yet with **📖 NEW!**. Pages are kept in the profile and survive New campaign.
- **Enemy traits** (`TRAITS`), one new trait per region in Phase 1, each announced with a "New foe" banner the first time you meet it and listed in the wave preview:
  - 🛡 **Shielded** (grunts and tanks, 30% from wave 5): a bubble soaking 60% of max HP before HP. Lightning breaks it x2.
  - 🪽 **Flying** (scouts, 60% from region 2): flies in a straight line to the exit at 75% speed, ignoring the road.
  - ✚ **Healer** (grunts, 12% from region 3): heals allies within 60 for 8% max HP every 2 s.
  - ✶ **Splitter** (tanks, 50% from region 3 wave 5): bursts into 2 swarm enemies when killed.
  - 👁 **Invisible** (scouts and grunts, 15% from region 4): drawn faded; only heroes that can see invisible can target it or chain to it (splash and spells still hit).
- **Species counters:** Dwarves deal x2 to shields; Elves deal +50% to flyers and see invisible foes. Clerics, heroes inside a Cleric aura and the **Keen Eye** ability also see invisible.
- Barkeep rumors about the new traits.

- **Star ratings.** Clearing a region shows a card where up to 3 stars land one by one with a chime: 3 stars at 18+ lives left, 2 at 10+, 1 otherwise (`STAR_RULES`). Your best per region per phase is kept and shown on the region banner and as a total in the tavern.
- **Heroic challenge.** After clearing a region, **⚔ Heroic** replays it with your current party, 5 lives and enemy HP x1.3 (`HEROIC`). Win for a laurel 🏅 (counts as a star in the total); lose and **Back to camp** returns you to the cleared region with nothing lost. Each region's laurel can be earned once per phase.
- **Profile** (`wardens-watch:profile`): stars and laurels are stored separately from the run and survive **New campaign**. This is where Camp research will spend them later.
- **Warden powers.** Two spells sit in the bottom-left corner of the map. Tap one, then tap the map to cast; tap the button again to cancel. A range circle follows your finger while aiming, and a cooldown sweep shows the seconds left.
  - 🌿 **Entangle:** roots every enemy within 60 for 2.5 s (bosses 1.25 s). Cooldown 20 s.
  - 🔥 **Flame Strike:** 120 fire damage x the current wave's HP scale to everything within 50, ignoring armor (so it one-shots grunts at any wave; Dragon Cult resists it). Cooldown 60 s.
  - Both start ready in every region. Calling a wave early takes 5 s off both cooldowns (`POWER_EARLY_CUT`).
  - Defined in the `POWERS` table, so new spells are table edits. Barkeep's advice mentions them.
- **Sound.** Every sound is synthesized with Web Audio (no audio files): a different shot per damage type (physical thunk, fire whoosh, cold chime, lightning zap, radiant ring), kills, crits, leaks, placing a hero, level-ups, multiclassing, wave horn, a coin jingle when calling early, a boss rumble, and short tunes for clearing a wave, clearing a region and losing. The same sound plays at most once every 50 ms so 3x speed stays listenable. Tunable in `SFX`.
- **🔊 / 🔇 mute button** in the HUD, remembered between visits (`wardens-watch:settings`). Audio starts after your first tap, as browsers require.
- **Screen shake** when an enemy leaks (0.25 s, 4 px), a boss arrives (0.4 s, 5 px) or a boss dies (0.5 s, 6 px). Off when the device asks for reduced motion. Tunable in `SHAKE`.
- **Targeting priority.** Select a hero and tap **🎯** to cycle what it shoots: **First** (furthest along the road, the old behaviour and still the default), **Last** (furthest back), **Strong** (most HP left) or **Close** (nearest). Saved with the hero and kept through multiclassing and region changes. Data-driven in `TARGETING`.
- **Call the next wave early.** While a wave is on the field, the wave button becomes **Call early +X🪙**. Calling pays 5 gold + 1 per enemy of the latest wave still queued or alive (`CALL_EARLY_BASE`, `CALL_EARLY_PER_ENEMY`), and the next wave joins the field right away. The wave preview moves on to the wave after.
  - The boss wave (wave 8) can't be called early.
  - Every wave still pays its own clear bonus (20 + 5 x wave) when the field clears, so calling early never costs the normal reward.
  - Enemies keep their own wave's HP when waves overlap (before, HP was read from the current wave number at spawn time; no effect on normal play).
  - Resuming a save made during overlapping waves restarts from the first wave of that run of calls.
- **Save and resume.** Your run is saved in the browser (`localStorage`, key `wardens-watch:save:v1`) and survives a reload or closing the tab. Reopening the game lands in the tavern with **Return to the fight** and the region, wave, phase and faction shown underneath.
  - Saved: phase, faction, game speed, selected species, region, wave, lives, gold, region state, and every hero (species, classes, abilities, level, position, gold spent, name and look). Enemies and effects are not saved.
  - Between waves the live state is saved. If the game closes mid-wave, the snapshot from that wave's start is kept, so resuming restarts the wave.
  - Saves happen at every wave end, region change, defeat, class/ability pick and trip to the tavern, when the page is hidden or closed, and every 5 s as a backstop.
  - A class or ability pick that was open when the game closed reappears on resume, as does the faction pick at the start of a new phase.
  - Saves carry a version number with a `MIGRATIONS` table for future format changes. An unreadable or newer save is ignored with a note in the tavern instead of crashing; unknown species, classes and abilities in a save are dropped.
  - **New campaign** deletes the save.
  - The **Retry region** snapshot (heroes and gold on entering the region) is saved too, so a retry after a reload still brings your heroes back.

### Fixed
- **Tapping a hero is much easier.** The tap target was a 20-unit circle on the hero's base (about 12 px on a phone), while the figure is drawn well above it. It now covers the whole figure (24 wide, 56 up, 20 down; `HERO_HIT`), grows on small screens so it never drops under about 40 px tall, and picks the nearest figure when two overlap.

### Changed
- Max hero level 6 -> 22 (through Ascension). The level curve is unchanged (+30% damage, +5% range per level).
- New ability pick at **Lv12** (`UNLOCKS`), so single-class heroes eventually hold all four of their abilities.
- Training past Lv6 costs +10% more per level above 6 (`TRAIN_LATE`; Lv10 -> 11 is x1.4, Lv21 -> 22 is x2.5). Why: Lv7-22 add 4.5x base damage on top of rank and Potential bonuses, so gold has to stay a real choice against posting new heroes and multiclassing.
- **No emoji anywhere in the game.** Every emoji was replaced with a custom cartoon SVG icon from the same set (about 40 new: mute, wave, target, leaf, fire, snow, bolt, sun, comet, cross, wing, burst, boom, eye, pick, anvil, rune, rings, hourglass, sparkle, bag, dagger, drum, spyglass, clover, crystal, storm, notes, bow, lock, tree, peak, ruin, chart, palette, warn, stun, fleur). This covers the HUD (tavern, settings, wave, lives, gold), the bottom bar, hero cards, the message line, the wave preview, the character sheet (tabs, level pips, damage tiles, effect chips, skills, cloak locks), settings, Camp research, boons, world map nodes and stars, Warden power buttons, skill bubbles, damage badges and trait marks on the map, stun marks, rockslide warnings, region banners, result cards and floating text.
  - Data tables (`POWERS`, `RESEARCH`, `BOONS`, `DTYPES`, `SKILLS`, `TRAITS`) now name an icon (`icon:'fire'`) instead of holding an emoji.
  - Text that names an icon uses `{icon}` tokens (`+20{coin}`): `rich()` / `setRich()` render them in the DOM and `fillRich()` on the canvas, where icons are drawn as cached images (`drawIc()`). Messages are escaped, so a hero's name can't inject markup.
  - Plain typographic marks (★ in star ratings, ● ○ research pips, ✓, →) stay as text.
- **Start wave is the bar's main action**: a gold button with a play icon, the widest in its row, that glows while the next wave is waiting on you (steady glow under reduced motion). While a wave runs it shows Call early in gold, and dims when there's nothing to press. The button grew by about 2 px so the phone map still fills the screen width.
- **Home screen redesign**: one clear primary action and a thumb-zone menu instead of eight competing buttons.
  - A single gold **Take a quest / Continue** button with the run's region, wave and phase on its second line.
  - **Daily quest** and **Expedition** are two mode cards with live status (streak or today's stars; best expedition waves).
  - **Advice, Codex, Hall and Settings** sit in a dock of round, labelled icon buttons (50 px, nothing truncated at 360 px wide).
  - **New campaign** moved out of the main menu into Settings (Campaign section, still two taps), since it throws away a run.
  - The barkeep's rumor moved off the table art into a speech bubble at the top of **Barkeep's Advice**.
  - The tavern scene now scales to the space above the menu (`TAVERN_FOLD`), so the party at the table is no longer hidden behind buttons.
- **Pop-ups redesigned**: every modal sits in a carved wooden frame with brass rivets around a parchment (or dark, for the class pick and character sheet) panel, with a red ribbon banner for the title, a short pop-in (off under reduced motion), and a gold primary button distinct from the wood secondary ones (46 px tall).
  - Dismissable modals (Expedition, Daily, Codex, Hall, Advice, Settings, world map, Camp, character sheet) get a round **✕** on the frame corner and also close on a backdrop tap or Esc. Required choices (faction, class, ability, boon) have no ✕ and ignore the backdrop. Redundant "Not now" / "Close" buttons are gone.
  - Expedition and Daily cards use icon fact rows and stat tiles instead of paragraphs.
  - Quest board and other choice cards wrap their text instead of cutting it off.
- **Icon set** (`ICONS`, `ic()`): cartoon inline-SVG icons with ink outlines (play, scroll, compass, book, medal, mug, gear, map, tent, star, shield, dice, coin, heart, flag, close) replace emoji on the home screen and modal titles.
- **Character sheet overhaul.** The sheet now opens on a **📊 Stats** tab that leads with six stat tiles (DPS, damage per hit with hits per second, range, crit, damage type icons, targeting), each with the next level's value where training changes it. Below: effect chips (slow, splash, chain, aura, pierce, blessed, sees invisible, trait bonuses), class chips, abilities (with the upcoming ability picks), skills with a charge bar, and the species trait. Level pips in the header mark the class (⚜) and ability (★) unlocks. Cosmetics moved to a **🎨 Look** tab, and the sheet remembers which tab you used last. **Train** and **🎯 Target** buttons sit at the bottom of the sheet, so you can level a hero without closing it.
- **Bigger map on phones.** The map now fills the screen width (no wood on the sides) whenever that hides at most 25% of its height (`VIEW_MAX_CROP`); drag the map up or down (or scroll the wheel) to see the rest, and chevrons on the edge show there's more. Power buttons and the tutorial prompt stay on the visible part. Desktop windows still show the whole map. A tap now acts on release, so a drag never posts or selects.
- **Compact controls.** The hero cards and the selected hero's actions share one row: select a hero and the cards swap for **✕ · Train · Multiclass · Sheet · Dismiss**, and ✕ (or Esc, or tapping open ground) brings the cards back. Move and Target only show with a hero selected. The top bar is one line (wave shows as 🌊 3/8), the wave preview is one scrollable line, and buttons, padding and the message line are smaller. On a 393x640 phone the controls went from about 300 px to under 200 px, and the map from about 0.52x to 0.82x scale.
- **Dismiss takes two taps** (the button reads **Confirm +N🪙** after the first), so a hero is never lost to a stray tap.
- **Placing a hero is now an explicit mode you can back out of.** Tapping a hero card lights it and shows **✕ Cancel** in place of its cost; tap it again, press **Esc**, or right-click to cancel. Tapping an existing hero while placing selects it (Train, Multiclass, Sheet work again) and leaves place mode. A successful post ends place mode; a failed one (road, too close, not enough gold) keeps it. Tapping empty ground with no card lit no longer posts a hero, so stray taps never spend gold. On desktop a ghost range circle follows the pointer, green where the spot is legal and red where it isn't. Esc and right-click also cancel Move, Multiclass and power aiming, or drop the selection. The first tutorial prompt now says to tap a hero card first and lights the cards.
- Species buttons now grey out by the researched hero cost instead of the base cost.
- The wave button after a region clear reads **🗺 March on ▶** (was "March to next region ▶") and opens the world map. After a world clear it reads **🗺 Onward to Phase N ▶**. Losing a Heroic attempt now shows **Leave Heroic** (was "Back to camp") so it isn't confused with the Camp.
- **First / Last targeting** now compares progress toward the exit (distance / route length) instead of distance walked, so flyers on their shorter route rank correctly. Identical for road walkers. **Strong** counts shield + HP.
- **Crits roll a natural 20.** The floating "CRIT!" text is replaced by a small gold d20 that tumbles up and lands showing 20.
- **Progress carries over between regions and phases.** Heroes (level, classes, abilities, looks) and leftover gold now follow you into the next region and into Phase N+1, plus +100 gold on entering each new region. Previously every region started from scratch with 200 + 100 x region gold.
- **Difficulty is one continuous curve** to match: enemy HP = `1 + 0.2 x (global wave - 1)`, where global wave counts every wave since the start (8 per region, 32 per phase). Replaces the per-region offset (region x 2 waves) and the Phase multiplier x1.6 -> x1.25 per phase on top of the curve. Wave size stops growing at global wave 24 (54 enemies + 48 swarm); HP keeps climbing. Example HP multipliers: region 4 wave 1 x3.08 -> x8.12; Phase 2 wave 1 x1.6 -> x9.25. Tuned with a no-multiclass greedy bot: clears Phase 1 for all factions, stalls in Phase 2 (Dragon Cult) or Phase 3 (others), so later phases need multiclassing.
- **Retry region** restores your heroes and gold as they were when you entered the region, instead of a fresh start.
- **Background is now a tavern.** The page behind the game is a dark plank wall with warm firelight, the HUD and the bottom panel are wooden boards with a brass trim line, and the area around the map shows floorboards instead of flat black (the map canvas now clears to transparent).
- **The faction pick is now "The Quest Board"**: a parchment notice with each faction as a pinned bounty. Same choices and data as before.
- **Cartoon hero portraits.** The character sheet portrait is redrawn as a layered SVG cartoon icon (replaces the flat canvas drawing): ink outlines, cel shading, expressive eyes with glints, brows, nose and an open smile, and a badge background tinted by the hero's class. Species have their own head shapes (Elf slim with long pointed ears, Dwarf broad with a big nose, beard and moustache, Halfling round with big ears and freckles). Every class has its own outfit and headgear (Fighter plumed helm and breastplate, Wizard starry hat and robe, Druid antlers and leaf wreath, Sorcerer circlet and glowing eyes, Cleric sun circlet and halo). Multiclass heroes layer each extra class's accessory (pauldrons, mage collar, leaf mantle, holy pendant) and backdrop, with one emblem badge per class. Art lives in the `SPECIES_ART` and `CLASS_ART` tables; rendering is `portraitSVG()`.
- **Cartoon map art.** The map is redrawn in a hand-drawn cartoon style: painted grass with tufts and region details (flowers, snow drifts, mushrooms, ember cracks), a dirt road with an ink edge, grassy lips and pebbles (cobblestones in Emberforge), bushy outlined trees, boulders, twisted dead trees and animated braziers. Static layers are painted once per region into an offscreen canvas. Region palettes live in `REGION_ART`.
- **Heroes on the map** now stand on stone posts (gold rim when multiclassed, a class-colour band per class) with species features, hair, cloak, class headgear and a held weapon (spear, bow, axe or sling before a class), and turn to face their target with a small attack kick. Level shown as gold stars. Drawn at 1.3x so they read on phones (`SPECIES_FIG`, `CLASS_FIG`).
- **Enemies** are outlined chibi walkers that face their direction of travel and bob as they walk, with faction looks (`UNIT_ART`: goblin ears, hollow undead eyes, kobold snouts, horns and wings), armour pads, clubs for tanks, a crown and cape for bosses, frost under slowed enemies, and an outlined HP bar that goes green -> yellow -> red.
- **Effects:** attacks now show a projectile per damage type (arrow, fire bolt, ice shard, jagged lightning, radiant beam), splash hits are outlined explosion puffs, and kills and splashes can pop comic words (POW!, ZAP!, BOOM!...; throttled to one every 0.35s). Region title is a parchment ribbon. Shot fx lifetime 0.12s -> 0.16s, splash fx 0.25s -> 0.3s (visual only).
- Buttons, HUD and dialogs restyled with chunky outlined bevels to match. Portrait outlines thickened (2.2 -> 2.6).
- **Fantasy re-theme.** Space colony -> fantasy realm (working title *Warden's Watch*). Credits -> gold, planets -> regions, colony -> the line. Generic fantasy / SRD 5.1 only.
- **Towers are now species heroes** (replaces the 4 elements). `SPECIES`: Human 50g (range 105, 0.5s, 11 dmg, training -20% cost), Elf 60g (135, 0.35s, 8), Dwarf 70g (85, 0.9s, 20, ignores 4 armor), Halfling 45g (95, 0.3s, 6, 20% crit x2). Base single-target DPS is ~22-24 vs. old Laser's 28, since effects now come from classes.
- **Upgrades -> Training, max level 3 -> 6.** Damage +30%/level (was +40%), range +5%/level (was +8%). Cost `0.6 x base x level` -> `0.5 x base x level` (to offset 6 levels).
- **Fusion -> Multiclassing.** Needs two heroes that both have a class and together add a new one. Cost 50 -> 60. Same math as before (average rate, sum each class's DPS, synergy +15% per class, keep every effect). Merged hero keeps the selected hero's species and look, both heroes' abilities, and the higher level.
- **Boss wave:** 3 extra tanks (690 base HP) -> 1 faction boss (900-1000 base HP, armor 4-6). A boss that leaks costs 5 lives instead of 1.
- **Region difficulty step:** each region starts 3 -> 2 waves further up the HP curve, because there are now 4 regions instead of 3. The last region's wave 1 starts at the same HP multiplier as the old last planet (x3.08).
- Elements' effects moved onto classes unchanged: Wizard = old Plasma splash 55, Druid = old Cryo slow 50%, Sorcerer = old Tesla chain 3.
- Waves are now rolled one wave ahead (`S.nextQueue`) so the preview always matches what spawns. Wave composition and balance are unchanged.
- Enemy HP scaling moved into `hpScale()` (same formula) so spawn and preview share it.

### Added
- **Move** button: reposition a selected hero for free between waves. Heroes whose spot lands on the new road are nudged to the nearest legal spot automatically.
- **Tavern home screen.** The game now opens in a tavern drawn in the map's cartoon style: a swinging *Warden's Watch* sign, a stone hearth with animated fire and embers, hanging lanterns, a moonlit window with a distant watchtower, a quest board with wanted posters, barrels, a sleeping cat, and a party raising mugs around a table. Your four highest-level heroes take the seats once a run is under way; default patrons fill empty seats. A barkeep rumor (gameplay hint) rotates on each visit. Buttons: **Take a quest** (starts a run) / **Return to the fight**, **Barkeep's advice** (how to play on a parchment card), and **New campaign** (needs two taps, only while a run is in progress).
- 🍺 button in the HUD goes back to the tavern; the game is paused while you are there.
- Scene content is data-driven: `TAVERN_ART` (palette, sign text), `TAVERN_PATRONS`, `TAVERN_SEATS`, `TAVERN_RUMORS`. `drawHero()` takes a `bare` option (no post or stars) and a `mug` held item for patrons.
- **Eye colour** customization on the character sheet (`LOOKS.eyes`, 7 colours). New heroes roll a random eye colour.
- The class pick shows the hero's portrait wearing each class.
- **Classes** (`CLASSES`, picked at Lv3): Fighter (physical, 30% faster), Wizard (fire, slow splash bolts), Druid (cold, slow), Sorcerer (lightning, chain), Cleric (radiant, aura: heroes within 80 deal +15%).
- **Multiclass names** (`MULTICLASS_NAMES`): Paladin, Ranger, Spellblade, Battlemage, Oracle, Zealot, Theurge, Stormcaller, Hexwarden, Arcanist; 3 classes = Champion, 4+ = Legend.
- **Abilities** (`ABILITIES`, pick 1 of 3 at Lv5 and Lv6): two per class plus Sharpshooter and Keen Eye for anyone.
- **Enemy factions** (`FACTIONS`), chosen at the start of each phase: Goblin Horde (no resistances), Restless Dead (weak radiant, resist cold), Dragon Cult (resist fire; dragon boss weak to cold). Weak = x1.5 damage, resist = x0.5.
- **Regions** (`REGIONS`): Wildwood Grove (none), Frostpeak Pass (enemies +20% speed), Shadowcursed Moor (new map, hero range -15%), Emberforge Undercity (tougher, splash +40%). Each has its own ground, road and scenery.
- **World phases:** clearing the last region restarts at region 1 as Phase N+1 with enemy HP x1.6 per phase.
- **Character sheet** (Sheet button or tap a selected hero): portrait with species features and class headgear, editable name, stats, damage types, abilities, next unlock, and cosmetic customization (skin, hair colour, hair style, cloak). Map tokens reflect cloak and hair.
- Floating "CRIT!" text; the Train button shows a star when the next level unlocks a pick; the wave preview lists the faction's weaknesses and resistances.
- The game pauses while a pick or sheet is open.
- Fusion preview: in fuse mode, every eligible tower shows the hybrid's name above it. Tapping one previews the result (name, level, DPS vs. the two towers' current combined DPS, range, effects) and draws a link; tap it again or press **Confirm fuse** to merge. Tapping empty space cancels.
- Wave preview: a strip under the HUD lists the next wave's enemies by type and count, its HP multiplier, and flags the boss wave.
- `CHANGELOG.md`.

## [0.1.0] - 2026-12-20
Phase 1 proof of concept: free placement, 4 elements with 2/3/4-element fusion, upgrades and selling, 4 enemy types with a boss wave, 3 planets with modifiers, speed toggle.
