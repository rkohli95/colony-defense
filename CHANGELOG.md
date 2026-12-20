# Changelog

All notable changes to Warden's Watch (formerly Colony Defense). Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
New entries go under **Unreleased**; balance changes list old -> new values and the reason.

## [Unreleased]

### Changed
- **Cartoon hero portraits.** The character sheet portrait is redrawn as a layered SVG cartoon icon (replaces the flat canvas drawing): ink outlines, cel shading, expressive eyes with glints, brows, nose and an open smile, and a badge background tinted by the hero's class. Species have their own head shapes (Elf slim with long pointed ears, Dwarf broad with a big nose, beard and moustache, Halfling round with big ears and freckles). Every class has its own outfit and headgear (Fighter plumed helm and breastplate, Wizard starry hat and robe, Druid antlers and leaf wreath, Sorcerer circlet and glowing eyes, Cleric sun circlet and halo). Multiclass heroes layer each extra class's accessory (pauldrons, mage collar, leaf mantle, holy pendant) and backdrop, with one emblem badge per class. Art lives in the `SPECIES_ART` and `CLASS_ART` tables; rendering is `portraitSVG()`.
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
