# Changelog

All notable changes to Warden's Watch (formerly Colony Defense). Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
New entries go under **Unreleased**; balance changes list old -> new values and the reason.

## [Unreleased]

### Changed
- **Progress carries over between regions and phases.** Heroes (level, classes, abilities, looks) and leftover gold now follow you into the next region and into Phase N+1, plus +100 gold on entering each new region. Previously every region started from scratch with 200 + 100 x region gold.
- **Difficulty is one continuous curve** to match: enemy HP = `1 + 0.2 x (global wave - 1)`, where global wave counts every wave since the start (8 per region, 32 per phase). Replaces the per-region offset (region x 2 waves) and the Phase multiplier x1.6 -> x1.25 per phase on top of the curve. Wave size stops growing at global wave 24 (54 enemies + 48 swarm); HP keeps climbing. Example HP multipliers: region 4 wave 1 x3.08 -> x8.12; Phase 2 wave 1 x1.6 -> x9.25. Tuned with a no-multiclass greedy bot: clears Phase 1 for all factions, stalls in Phase 2 (Dragon Cult) or Phase 3 (others), so later phases need multiclassing.
- **Retry region** restores your heroes and gold as they were when you entered the region, instead of a fresh start.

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
