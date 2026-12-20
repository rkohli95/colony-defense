# Colony Defense

A space-colony tower defense game. Campaign goes planet by planet, then star system by star system.

## Core pillars (don't break these)
1. **Free placement**: towers go anywhere that isn't the enemy path or overlapping another tower. No fixed slots.
2. **Tower fusion**: two nearby towers with different elements merge into a hybrid that keeps every effect (slow, splash, chain) plus a synergy bonus. Fusion is the main source of strategic depth.
3. **Planet campaign**: each planet has its own map and a rule modifier (e.g. ice = faster enemies, magma = bigger splash). Planets are grouped into star systems.

## Current state
- `index.html`: single-file HTML5 canvas POC with no build step and no dependencies. Open it directly in a browser.
- World is a fixed 480x720 portrait space scaled to fit the screen. Mobile (touch) is a first-class target.
- Everything tunable lives in data tables at the top of the script: `ELEMENTS`, `FUSION_NAMES`, `ENEMIES`, `PLANETS`.
- Fusion math is in `towerStats()`; fuse rules in `canFuse()` / `fusedEls()`, preview in `previewFuse()`. Combat is in `fire()` / `hit()`. Wave composition is in `makeWave()`; waves are rolled one ahead into `S.nextQueue` so `renderNext()` previews exactly what spawns.

## Conventions
- Keep new content data-driven: adding a planet, tower element or enemy should mean editing a table, not game logic.
- Fusion name keys are the element ids sorted alphabetically and joined with `+`.
- Keep it runnable by opening one file until we deliberately move to a build setup (see ROADMAP.md).
- Prefer mastery-driven retention (unlocks, research, new planets) over dark patterns like energy timers or paywalled difficulty.

- Log every user-visible change in `CHANGELOG.md` under `## [Unreleased]` (Added / Changed / Fixed), including balance numbers with old -> new values.

## Working with me
- Ravi is technical (systems/data background). Be direct, skip basic explanations.
- When changing balance numbers, say what changed and why.
