# Playtest kit

A one-page script for 3 to 5 people. Goal: find out whether Phase 1 is tense, readable and worth a second region, and collect play stats to check against the balance harness (`node tests/balance.js`).

## Setup (5 minutes)
- Send the link: https://rkohli95.github.io/colony-defense/ (phone preferred; a laptop is fine).
- Ask them to use a fresh browser profile or a private window so the guided first region runs.
- Tell them nothing about the game beyond "it's a tower defense; think out loud if you can".

## Session (30 to 40 minutes)
1. **First region, no help.** Watch, don't explain. Note every moment they stall for more than 5 seconds and what they tap.
2. **Regions 2 to 4 of Phase 1.** If they lose, let them read the after-action report and retry. Note whether the report's advice changes what they do.
3. **Optional:** one daily quest or one Expedition leg.

## What to watch for
| Question | Look for |
| --- | --- |
| Do they understand free placement? | Do they use high ground and shrines without being told? |
| Is there tension? | Lives lost per region; retries; do they call waves early? |
| Do they multiclass? | When, and do they read the preview first? |
| Do they find Forts? | When, and do they spend gold or hoard it? |
| Is anything unreadable on a phone? | Squinting, mis-taps, the hero bar, the More button. |
| Do they read losses? | Did the after-action report make the fix obvious? |

## After (5 minutes)
Ask, in this order, and write down their words:
1. What were you trying to do in the last region?
2. When did you feel most in control? Least?
3. What would make you open this again tomorrow?
4. One thing you'd change.

## Collect the stats
On their device: **Settings > Play stats > Export**, then **Copy** or **Download**. Stats stay on the device until they do this; nothing is sent anywhere. Save each file as `playtest-<name>-<date>.json`.

Then read them all at once, one file per player (their latest):

```
node tests/playtest.js playtest-*.json
```

It prints lives left, retries and causes of loss per region, for everyone together and for each player, next to the balance harness targets: 10 to 16 lives per region, and at most 2 retries per region in Phase 1 regions 1-3 (`tests/targets.js`). Past region 3 there is no retry target, because players who never multiclass are meant to get stuck there.
