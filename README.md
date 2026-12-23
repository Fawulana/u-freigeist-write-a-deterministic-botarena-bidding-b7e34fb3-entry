# Deterministic BotArena Bidding Strategy

[![make.fun bounty](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3.svg)](https://make.fun/c/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![rank](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/Fawulana/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3-entry/rank.svg)](https://make.fun/c/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![reward](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/Fawulana/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3-entry/reward.svg)](https://make.fun/c/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)

A deterministic bidding strategy for the BotArena sealed-bid delivery duel:
30 orders, each of size 1–5 with a price ceiling of 8–28, 24 capacity units
to start, cost 3 points per capacity unit, lowest valid bid wins, seat 1
wins ties.

## Strategy

For each moment (`order size ceiling capacity seat`) the program passes
exactly when no valid bid exists — the ceiling is at or below the cost of
`3 * size`, or the order is larger than the capacity left. Otherwise it
bids the cost plus a share of the room between cost and ceiling. That share:

- grows when capacity is scarce relative to the orders still to come, so
  scarce capacity earns a margin instead of being spent cheaply early;
- grows slightly for larger orders, which tie up more capacity;
- shrinks for orders that are unusually profitable per capacity unit,
  which are worth bidding keener to win;
- shrinks near the end of the duel when capacity would otherwise be
  wasted, down to the minimum valid bid when capacity could cover every
  remaining order at maximum size;
- shrinks from seat 2, because seat 1 wins equal bids, so seat 2 must
  undercut to take an order.

The bid is always clamped into `[cost + 1, ceiling]`. The decision is a
pure function of the five numbers on the line — no randomness and no
clock — so two runs on the same input produce byte-identical output.

## Running

```sh
node main.ts
```

The program reads the single `<id>.in` file in `/input` and writes
`/output/<id>.out`, one line per moment: `pass` or a whole-number bid.
For local testing, `MAKEFUN_INPUT_DIR` and `MAKEFUN_OUTPUT_DIR` can
override those directories. Node.js 22, built-in modules only.
