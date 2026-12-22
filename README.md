# Warden's Watch (working title)

Fantasy tower defense with free placement, heroes that level into classes, and multiclassing. Repo name `colony-defense` is from the original space theme.

**Run:** open `index.html` in a browser (keep the `js/` folder beside it), or play at https://rkohli95.github.io/colony-defense/

**Play:** from the tavern, tap **Take a quest** and pick the enemy faction, pick a species card, then tap beside the road to post a hero. High ground (+15% range) and shrines (+10% damage) reward a good spot; thickets block sight. Tap **Start wave**. Select a hero and tap **Train**: Lv3 picks a class, later levels pick abilities, and past Lv6 heroes **Ascend** with sigils earned by clearing regions. Your party has a size cap (4, growing as you clear regions), so **Multiclass** two classed heroes (drag one onto the other) to make room and grow stronger. Between waves, drag a hero to move it. **Forts** swaps the hero cards for traps and barricades you build on the road with spare gold. The **...** button on a selected hero holds Target and Dismiss. Your spells sit bottom-left on the map. If the line falls, the after-action report says what got through and what would stop it. Heroes and gold carry into each new region and phase. Settings > Play stats exports your local stats for a playtest (see `PLAYTEST.md`).

See `CLAUDE.md` for design pillars and code layout, and `ROADMAP.md` for what's next. Tests: `node tests/run.js`; balance: `node tests/balance.js` (both run in CI on every PR).
