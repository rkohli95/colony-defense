# Changelog

All notable changes to Colony Defense. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
New entries go under **Unreleased**; balance changes list old -> new values and the reason.

## [Unreleased]

### Added
- Fusion preview: in fuse mode, every eligible tower shows the hybrid's name above it. Tapping one previews the result (name, level, DPS vs. the two towers' current combined DPS, range, effects) and draws a link; tap it again or press **Confirm fuse** to merge. Tapping empty space cancels.
- Wave preview: a strip under the HUD lists the next wave's enemies by type and count, its HP multiplier, and flags the boss wave.
- `name` field on each `ENEMIES` entry (used by the wave preview).
- `CHANGELOG.md`.

### Changed
- Waves are now rolled one wave ahead (`S.nextQueue`) so the preview always matches what spawns. Wave composition and balance are unchanged.
- Enemy HP scaling moved into `hpScale()` (same formula) so spawn and preview share it.

## [0.1.0] - 2026-12-20
Phase 1 proof of concept: free placement, 4 elements with 2/3/4-element fusion, upgrades and selling, 4 enemy types with a boss wave, 3 planets with modifiers, speed toggle.
