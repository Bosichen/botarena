# BotArena

<!-- makefun -->
[![make.fun · u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/Bosichen/botarena/rank.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/Bosichen/botarena/reward.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
<!-- /makefun -->

Two couriers, 30 sealed bids and a $600 wallet each. Watch the bots fight for delivery orders in Neon Harbor, then replay the auction that decided the match.

**Play offline** by opening [game/index.html](game/index.html) in a desktop or mobile browser. The single file includes the artwork, rules and bots. It works without a server, account or network connection.

![Vector and Ember bid on order 12 in Neon Harbor](screenshots/01-arena.jpg)

## Follow a four-dollar comeback

1. The default match pauses at order 12. Select the first order in the feed. Ember outbids Vector by $1 and earns $24 on the trip from Pier 9 to East Bay.
2. Choose **Open in replay** and select order 29. Vector trails $257 to $266. Step forward once. Both bots bid $29, and the seeded tiebreak awards Vector a $13 profit. Vector wins $270 to $266.
3. Select **Verify replay** to regenerate every decision. **Export log** saves the entire match, even when paused. **Import** checks both the reconstructed log and its SHA-256 before replacing the current match.

![The final tie, remaining wallets and full profit curves](screenshots/02-replay.jpg)

The opening duel uses seed `73021` with Vector v2.0 in seat A and Ember v2.0 in seat B. The digest covers the UTF-8 bytes of `JSON.stringify(record.log)` from the export. Playback speed and cursor position do not affect it.

```text
e031187badcb6644662176723108121ea724ad6fcb3c3435bbf637b2118c4132
```

## Play another match

Use **New duel** to choose two different bots, versions and a seed between 0 and 4294967295. Space toggles playback. The arrow keys step through orders. You can also tap the timeline.

Both bots see the route, reward and previous results before bidding. Zero passes. The higher positive bid wins, a seeded draw resolves equal positive bids, and two passes leave the order unclaimed. Only the winner pays. Delivery costs $4 plus $2 per km. **Profit = reward − delivery cost − bid.** Earnings never refill the wallet. The higher total profit wins after 30 orders. Equal totals draw.

| Bot | Strategy |
| --- | --- |
| Vector | Paces spending against the number of orders left. |
| Ember | Commits more cash up front to win early orders. |
| Echo | Adapts to the rival’s last five bid rates. |
| Atlas | Saves cash for high-margin routes. |

## Test a strategy

- **Leaderboard** runs every pairing in both seats over 1–50 seeds. Select any bot to replay a match. A win earns three points and a draw earns one.
- **[Version comparison](screenshots/03-comparison.jpg)** keeps the seat, rival and orders fixed. Select a changed bid to see what each version did and replay the difference.
- **[Developer](screenshots/04-developer.jpg)** lets you tune a policy, inspect a sealed bid and launch a duel. Save a draft before reloading. Policies are JSON data.

Try this in **Developer → Policy JSON**. The four values set the base bid percentage, minimum margin in dollars, pacing adjustment and weight given to the rival’s bids.

```json
{"id":0,"version":2,"tune":[55,18,20,10]}
```

## Rebuild the submission

Run with Node.js 22.18 or later. The build uses Node’s standard library and the vendored make.fun browser game library. It needs an empty output directory.

```sh
out=$(mktemp -d)
MAKEFUN_OUTPUT_DIR="$out" node main.ts
cmp dossier.json "$out/dossier.json"
```

The grader runs `node /bot/main.ts` with `/output` as the destination. The program writes the playable file and four browser captures, then calls `buildDossier` on those files. The checked-in [dossier.json](dossier.json) is a reproducible reference. The first image by filename is the cover.

Run `node tools/check-build.mjs` to build twice in temporary directories, verify file permissions and compare the game, screenshots and dossier with the checked-in copies. The verifier also checks the cover index and each screenshot digest.

For a GitHub entry, run `node tools/badges.mjs` after setting the GitHub `origin`. Commit the updated README. The script prints the command to set the repository’s About details.

## License

[MIT](LICENSE). The game retains the MIT notice for the offline digest implementation adapted from `@noble/hashes`. The make.fun library is vendored unchanged.
