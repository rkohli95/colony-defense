# Roadmap

## Phase 1: Playable core (done in POC, space theme)
- [x] Free placement on canvas
- [x] Fusion into 2-, 3- and 4-way hybrids
- [x] Upgrades and selling
- [x] Scaling waves with a boss wave, 3 maps with modifiers, speed toggle

## Phase 2: Make it feel good
- [ ] Playtest and rebalance (gold, wave scaling, multiclass synergy, class/ability balance)
- [ ] Projectile polish per class (arrows, fire bolts, frost, lightning), hit sparks, screen shake on big hits
- [ ] Sound effects
- [x] Wave preview (show what's coming next)
- [x] Fusion (multiclass) preview before confirming

## Phase 2.5: Fantasy re-theme (done in POC)
- [x] Towers are species (Human, Elf, Dwarf, Halfling) with traits
- [x] Training levels (Lv1-6); Lv3 class pick, Lv5/Lv6 ability picks
- [x] Classes with damage types (Fighter, Wizard, Druid, Sorcerer, Cleric); multiclass names (Paladin, Ranger, Spellblade...)
- [x] Enemy factions chosen by the player (Goblin Horde, Restless Dead, Dragon Cult) with weaknesses/resistances and a boss
- [x] 4 regions with modifiers; clearing the world restarts it at Phase N+1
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
- [x] Hero class skills: charge from attacks, tap to fire (Action Surge, Fireball, Ice Storm, Chain Lightning, Mass Cure)
- [x] Ascension: ranks raise the level cap to 22 (sigils from play), per-hero Potential board bought with Insight, Ascendant transformation look
- [ ] More species (Dragonborn, Gnome, Tiefling, Half-Orc) and classes (Rogue, Ranger, Bard, Warlock, Paladin as base classes)
- [ ] More abilities per class; Lv-gated subclass picks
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
