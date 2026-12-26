# Roadmap

Current plan: **M5 to M8** at the bottom, from the critical review of 2026-12-21 (product owner, product manager, architect, UX). Full write-up with evidence: [Warden's Watch: critical review and next backlog](https://claude.ai/artifact/VEsyRh12DFqsdXj6oxAfP6). Ravi said go on the P0 items on 2026-12-21: F19, F20, F21, F22, F23, F28, F29, F34 and F35 are done. See `PLAYTEST.md` to run a playtest.

## Phase 1: Playable core (done in POC, space theme)
- [x] Free placement on canvas
- [x] Fusion into 2-, 3- and 4-way hybrids
- [x] Upgrades and selling
- [x] Scaling waves with a boss wave, 3 maps with modifiers, speed toggle

## Phase 2: Make it feel good
- [ ] Playtest and rebalance (gold, wave scaling, multiclass synergy, class/ability balance): now M5 (F19, F20)
- [ ] Projectile polish per class (arrows, fire bolts, frost, lightning), hit sparks, screen shake on big hits
- [ ] Sound effects
- [x] Wave preview (show what's coming next)
- [x] Fusion (multiclass) preview before confirming

## Phase 2.5: Fantasy re-theme (done in POC)
- [x] Towers are species (Human, Elf, Dwarf, Halfling) with traits
- [x] Training levels (Lv1-6); Lv3 class pick, Lv5/Lv6 ability picks
- [x] Classes with damage types (Fighter, Wizard, Druid, Sorcerer, Cleric); multiclass names (Paladin, Ranger, Spellblade...)
- [x] Enemy factions chosen by the player (Goblin Horde, Restless Dead, Dragon Cult) with weaknesses/resistances and a boss
- [x] 10 regions with modifiers (4 at first), strongholds at 4, 7 and 10; clearing the world restarts it at Phase N+1
- [x] Character sheet with portrait and cosmetic customization

## Phase 3: Meta progression
- [x] Heroes and gold carry over between regions and phases (continuous difficulty curve)
- [x] Hero roster that survives a lost run, with renown (Hall of Legends)
- [x] Camp between regions: research tree that carries between regions (persistent upgrades)
- [x] Save progress (localStorage first)
- [x] World map screen: regions -> worlds, unlock flow, per-phase rewards (phase seal)
- [x] Star ratings per region (lives remaining) and a Heroic challenge for a laurel
- [~] Unlockable cosmetics (hats, cloaks, armor tints) earned by play, never sold as power (renown cloaks and badges done; hats and tints to come)

## Phase 4: Content depth
- [x] Campaign stories: nine stories cast with the player's own heroes, campfire talks and choices (`js/stories.js`, `js/story.js`)
- [x] Hero class skills: charge from attacks, tap to fire (Action Surge, Fireball, Ice Storm, Chain Lightning, Mass Cure)
- [x] Ascension: ranks raise the level cap to 22 (sigils from play), per-hero Potential board bought with Insight, Ascendant transformation look
- [ ] More species (Dragonborn, Gnome, Tiefling, Half-Orc) and classes (Rogue, Ranger, Bard, Warlock, Paladin as base classes)
- [x] Three abilities per class and per species, picked from at most four picture cards
- [ ] Lv-gated subclass picks
- [x] Enemy traits: shields, splitters, flyers that ignore the road, healers, invisible
- [ ] Necromancers raising the dead
- [x] Boss phases (each faction's boss changes tactics at 66% and 33% HP)
- [ ] More factions (Gnolls, Fiends, Giants)
- [x] Region hazards: fog, rockslides, terrain that blocks placement
- [ ] Dice feedback: visible d20 rolls on crits/procs

## Phase 5: Ship
- [ ] Move to a proper project structure (Vite + TypeScript, or a game engine) once the design is proven (deferred 2026-12-21: staying single-file)
- [x] Daily seeded quest with a forgiving streak
- [x] Expedition: roguelite mode with a boon draft after every wave
- [x] Settings and accessibility: volume, reduced motion, damage-type icons, large text, keyboard
- [ ] Deploy as a web app / PWA

## Review findings (2026-12-21)
A scripted bot that never casts powers, fires skills, multiclasses or changes targeting cleared Phases 1-3 (96 waves) with zero retries, 20 lives in 11 of 12 regions, and 12,367 unspent gold. Two heroes alone cleared Phase 2. The only wall was the Shadowcursed Moor fog. Hero power grows multiplicatively (levels x rank x Potential) against linear enemy HP; gold has no sink; placement and multiclassing are optional.

## M5: Challenge and decisions (next)
- [x] F19 Balance harness in the repo (lazy / typical / skilled bots, target bands, fails outside them)
- [x] F20 Difficulty curve that keeps pace with Ascension (typical bot ends regions on 10-16 lives)
- [x] F21 Fortifications: traps and barricades on the road as a gold sink
- [x] F22 Terrain that matters: high ground, shrines, sight-blocking thickets
- [x] F23 Party cap (Leadership) so multiclassing is how a full party grows *(needs Ravi's call)*
- [x] F24 Multiclass perks: one unique passive per pair
- [x] F25 Deterministic ability picks and free respec
- [x] F26 Phase mutators: each new phase adds a rule
- [x] F27 Wave pacing: faster spawns when the field clears, optional auto-start

## M6: Clarity and feel
- [x] F28 Phone layout pass: map fills the dead bands, hero bar with an overflow, no truncated Train
- [x] F29 After-action report: what leaked, where, top heroes, one suggested counter
- [x] F30 Threat preview in plain words
- [x] F31 Fewer meters: Ravi chose to keep renown and Insight separate (2026-12-21); the map HUD already shows only party, lives and gold, so nothing changed
- [x] F32 Character sheet in three tabs (Stats, Growth, Look)
- [x] F33 Just-in-time tips for late systems
- [x] F34 Local play stats (export as JSON) and a playtest kit; `tests/playtest.js` reads the exports next to the harness targets

## M7: Foundations
- [x] F35 CI on every pull request (tests + balance harness)
- [x] F36 Fixed-step, seeded simulation (replayable; daily identical on every device)
- [x] F37 Split the script into plain `<script src>` files, still no build (Ravi chose to split, 2026-12-22). Not yet: loading data.js and sim.js in Node for the harness (sim.js still touches the DOM at load)
- [x] F38 Save export and import
- [ ] F39 Hot-path cache for hero stats and auras
- [ ] F40 Installable web app (PWA) (replaces "Deploy as a web app / PWA" above)
- [ ] F45 Player sign-in and cloud saves (Ravi asked for it on 2026-12-26; proposed scope, details not settled). Optional "Continue with Google", guests still play straight away; progress follows the player across devices, and the game asks which save to keep when two disagree; sign out, delete account, privacy page. Later: Apple and email sign-in. Needs an accounts backend (Supabase suggested) and a one-time Google sign-in setup. Best after the story rewrite, which may change what is saved. Open: mainly to keep progress safe, or for social features such as leaderboards?

## M8: Content (after M5 targets are met)
- [x] F41 Remixed maps for Phase 2+: ten new roads with their own hazards and colours; Phases 3 and 4 mirror the first two sets
- [ ] F42 A faction that fights back (attacks or disables heroes; absorbs "Necromancers" and "More factions")
- [ ] F43 New classes and species (absorbs the Phase 4 items above), each pair with a perk
- [ ] F44 The Long Watch: endless mode with a local best

Parked: dice feedback (the crit d20 covers it), hats and armour tints, Vite + TypeScript (deferred).
