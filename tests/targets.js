// Balance targets, shared by the harness (tests/balance.js checks its bots against them) and the playtest reader
// (tests/playtest.js prints them next to what real players did). Change a target here and both follow.
module.exports = {
  lives: [10, 16],       // average lives left after a clear (typical bot)
  retries: 2,            // most retries per region...
  retryRegions: 3,       // ...in the first regions of Phase 1; past them a player who never multiclasses is meant to get stuck
};
