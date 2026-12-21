# Warden's Watch (working title; repo: colony-defense)

A fantasy tower defense game inspired by tabletop RPGs. The campaign goes region by region; clearing the last region resets the world to region 1 at a harder phase.

Use generic fantasy and the open SRD 5.1 (species, classes, monsters). Don't use Baldur's Gate 3 or other non-SRD names, characters, places or story.

## Core pillars (don't break these)
1. **Free placement**: heroes (towers) go anywhere that isn't the road or overlapping another hero. No fixed slots.
2. **Heroes grow**: each tower is a species (Human, Elf, Dwarf, Halfling) with base stats and a trait. Training raises its power every level; certain levels unlock a class pick, others an ability pick (see `UNLOCKS`).
3. **Multiclassing (fusion)**: two nearby heroes with different classes merge into a multiclass hero that keeps every effect (slow, splash, chain, aura) plus a synergy bonus. This is the main source of strategic depth.
4. **Region campaign with phases**: each region has its own map and rule modifier. Beat the last region and the world restarts at Phase N+1. The player picks the enemy faction at the start of each phase. **Progress carries over**: heroes (levels, classes, abilities, looks) and gold follow you into every new region and phase, so difficulty runs on one continuous curve (`globalWave()`) instead of resetting.
5. **Character sheet**: the map view stays generic top-down; opening a hero (Sheet button, or tap a selected hero) shows a portrait, stats and cosmetic customization (name, skin, hair, style, cloak).

## Current state
- `index.html`: single-file HTML5 canvas POC with no build step and no dependencies. Open it directly in a browser.
- World is a fixed 480x720 portrait space scaled to fit the screen. Mobile (touch) is a first-class target.
- Everything tunable lives in data tables at the top of the script: `SPECIES`, `CLASSES`, `MULTICLASS_NAMES`, `ABILITIES`, `FACTIONS`, `REGIONS`, `LOOKS`, `TAVERN_ART`, `TAVERN_RUMORS`, `SPECIES_ART`, `CLASS_ART`, `REGION_ART`, `SPECIES_FIG`, `CLASS_FIG`, `UNIT_ART`, plus constants (`UNLOCKS`, `MAX_LEVEL`, `HP_PER_WAVE`, `PHASE_HP`, `WAVE_SIZE_CAP`, `START_GOLD`, `REGION_GOLD`, `WEAK_MULT`, `RESIST_MULT`, `CALL_EARLY_BASE`, `CALL_EARLY_PER_ENEMY`), `SFX` and `SHAKE` (sound and screen shake), `POWERS` (player spells: `root`, `dmg`, `dtype`, `r`, `cd`; cast in `castPower()`, buttons drawn by `drawPowers()`), boss `phases` on each faction's boss unit with `BOSS_ACTS` (summon, shield, dash, breath) and `BOSS_WARN`, `TUTORIAL` (guided first region: steps with `text`, `point`, `done` event, `ready` / `skip` gates; progress in `P.tutorial`), `CODEX_LORE` / `CODEX_REWARD` (multiclass codex pages; discovery is a `fuse` listener), `TRAITS` (enemy traits: unlock global wave `from`, eligible `roles`, `chance`; counters via species/ability `traitMul` and `sees`), `STAR_RULES` and `HEROIC` (region ratings and the post-clear challenge), `RESEARCH` / `RESEARCH_CAP` / `PHASE_SEAL` (Camp research: each upgrade has `branch`, `eff`, `per`, rank `cost`; read effects with `R(eff)`; cost helpers `upCost`, `placeCost`, `fuseCost`, `fuseRange`, `powerCd`; points from `researchLeft()`), `RENOWN` (cosmetic hero renown: `gain` per kill/boss/region/laurel, `tiers` with title and cloak/badge unlocks, `hallMax`), and `TARGETING` (hero target priorities, each a `score(enemy, hero)`).
- Hero math is in `towerStats()` (species base -> class DPS/effects -> multiclass synergy -> abilities -> cleric aura). Level-ups and unlock picks: `train()`, `chooseClass()`, `chooseAbility()`. Multiclass rules: `canFuse()` / `fusedCls()` / `fusedHero()`, preview in `previewFuse()`. Combat is in `fire()` / `hit()` (damage types vs. enemy `weak` / `resist`). Wave composition is in `makeWave()` (roles: scout, grunt, tank, swarm, boss); waves are rolled one ahead into `S.nextQueue` so `renderNext()` previews exactly what spawns.
- `P` is the forever profile (`wardens-watch:profile`, survives New campaign): best stars and laurels keyed `"phase:region"`, traits seen (`P.seen`), codex pages found (`P.codex`) and research ranks (`P.research`), phase seals (`P.seals`), the Hall of Legends (`P.roster`, keyed by hero `uid`, best renown and look; `syncRoster()` writes it on region clear, loss and New campaign). Separate from the run save (`wardens-watch:save:v1`) and settings (`wardens-watch:settings`).
- State: `G` persists across regions (phase, faction, speed, selected species); `S` is per-region and rebuilt by `loadRegion(i, carry)`. `carry` = `{gold, towers}` from `carryOver()` (next region/phase) or `S.start` (the snapshot Retry restores). Heroes whose old spot is illegal on the new map are nudged by `freeSpot()`; the Move button repositions a hero between waves (`canStand()`).
- Game events go through a tiny bus: code calls `emit('kill', {e})` etc., and feedback subscribes with `on()` (sound and shake in the SOUND & FEEDBACK section). Hook new feedback, achievements or tutorials onto events instead of adding calls inside combat code. Events: shot, kill, crit, leak, wave, boss, place, level, fuse, clear, regionClear, lost, power, newTrait, shieldBreak, classPick, bossPhase, bossAct, renown. `kill` carries `t`, the hero who landed the blow (via `st.src`), when there is one. Wave queue entries are `{role, traits, n}`.
- Portraits are layered cartoon SVG from `portraitSVG(t)` (character sheet and class pick); head shapes per species in `SPECIES_ART`, outfit/headgear/accessory/backdrop/emblem per class in `CLASS_ART`. Map art is in the MAP ART section: `terrainLayer()` paints ground, road and props once per region (palettes in `REGION_ART`), `drawHero()` / `drawEnemy()` draw figures (looks in `SPECIES_FIG`, `CLASS_FIG`, `UNIT_ART`), `drawFx()` draws projectiles, explosions and comic words (`COMIC`).
- The game opens on a tavern home screen (`showHome()` / `leaveHome()`, `G.home` pauses the game; `G.started` marks a run in progress). The scene is in the TAVERN section: `paintTavern()` paints the static layer once (cached by visible width and pixel density), `drawTavern()` animates fire, candles, lanterns, the sign and the party. It fits the screen height and extends past x 0..480, so keep key art inside x 75..405. Tables: `TAVERN_ART`, `TAVERN_PATRONS`, `TAVERN_SEATS`, `TAVERN_RUMORS`.

## Conventions
- Keep new content data-driven: adding a species, class, ability, enemy faction or region should mean editing a table, not game logic.
- Multiclass name keys are the class ids sorted alphabetically and joined with `+`.
- Ability effects are expressed as `mul` / `add` on `towerStats()` fields (dmg, rate, range, splash, slow, chain, crit, auraR, auraDmg).
- Keep it runnable by opening one file until we deliberately move to a build setup (see ROADMAP.md).
- Prefer mastery-driven retention (unlocks, research, new regions) over dark patterns like energy timers or paywalled difficulty.
- Customization is cosmetic only; never sell power.

- Log every user-visible change in `CHANGELOG.md` under `## [Unreleased]` (Added / Changed / Fixed), including balance numbers with old -> new values.

## Working with me
- Ravi is technical (systems/data background). Be direct, skip basic explanations.
- When changing balance numbers, say what changed and why.
