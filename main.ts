// BotArena bidding strategy — short note
// ---------------------------------------
// Cost is 3 points per capacity unit, so an order of `size` costs 3*size
// and the room above cost is ceiling - 3*size. When that room is empty
// (ceiling at or below cost) or the order is larger than the capacity
// left, no valid bid exists and the strategy passes. Otherwise it bids
// cost plus a share of the room. The share grows when capacity is scarce
// relative to the orders still to come (scarce capacity should earn a
// margin, not be spent cheaply early) and for larger orders, which tie
// up more of that capacity. It shrinks when the order is unusually
// profitable per unit (worth winning), when capacity would otherwise be
// wasted near the end of the duel, and from seat 2, because seat 1 wins
// equal bids so seat 2 must undercut to take an order. The result is
// always clamped into [cost + 1, ceiling]. Everything is a pure function
// of the five numbers on the line: no randomness, no clock, so two runs
// on the same input write identical bytes.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const COST_PER_UNIT = 3;
const ORDERS_PER_DUEL = 30;
// Average order size is 3 units, so the expected remaining demand after
// this order is roughly 3 units per order still to come.
const EXPECTED_SIZE = 3;

function clamp(value, low, high) {
  if (value < low) return low;
  if (value > high) return high;
  return value;
}

// Decide the move for one moment: a whole-number bid, or "pass".
function decide(order, size, ceiling, capacity, seat) {
  const cost = COST_PER_UNIT * size;
  const room = ceiling - cost;

  // No valid bid exists: the ceiling does not clear the cost, or the
  // order does not fit in the capacity left.
  if (room < 1 || size > capacity) return "pass";
  // Exactly one valid bid exists; take it.
  if (room === 1) return String(ceiling);

  const ordersLeft = ORDERS_PER_DUEL - order + 1; // including this one
  const ordersAfter = ordersLeft - 1;

  // If the capacity left could cover this order and every later order at
  // maximum size, capacity is not a constraint at all: bid the minimum
  // valid amount and simply take the order.
  if (capacity >= size + 5 * ordersAfter) return String(cost + 1);

  // Scarcity: how tight is the remaining capacity against the demand
  // still expected? 0 when capacity covers everything expected, rising
  // toward 1 when only a small slice of the remaining orders can be won.
  const expectedDemand = EXPECTED_SIZE * ordersLeft;
  const scarcity = clamp(1 - capacity / Math.max(expectedDemand, 1), 0, 1);

  // Profit density: room per capacity unit. A rich order is worth
  // bidding keener for; a thin one only at a fuller share of its room.
  const density = room / size;

  let share = 0.14;
  share += 0.36 * scarcity; // scarce capacity demands a margin
  share += 0.03 * (size - EXPECTED_SIZE); // big orders tie up capacity
  share -= 0.02 * clamp(density - 2, 0, 6); // rich orders: bid to win

  // Endgame waste: capacity that cannot plausibly be spent on the orders
  // after this one has no option value, so spend it cheaply now.
  const surplus = capacity - EXPECTED_SIZE * ordersAfter;
  if (surplus >= size) share -= 0.18;
  else if (surplus > 0) share -= 0.08;

  // Seat 1 wins equal bids, so from seat 2 shade the bid down a step to
  // actually take orders instead of tying and losing them.
  if (seat === 2) share -= 0.06;

  share = clamp(share, 0.05, 0.65);

  const markup = Math.max(1, Math.floor(room * share));
  const bid = clamp(cost + markup, cost + 1, ceiling);
  return String(bid);
}

function solve(text) {
  const lines = text.split("\n");
  const n = Number.parseInt(lines[0], 10);
  const answers = [];
  for (let i = 0; i < n; i++) {
    const parts = lines[i + 1].trim().split(/\s+/).map(Number);
    const [order, size, ceiling, capacity, seat] = parts;
    answers.push(decide(order, size, ceiling, capacity, seat));
  }
  return answers.join("\n") + "\n";
}

function main() {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const inputs = readdirSync(inputDir)
    .filter((name) => name.endsWith(".in"))
    .sort();
  mkdirSync(outputDir, { recursive: true });
  for (const name of inputs) {
    const text = readFileSync(join(inputDir, name), "utf8");
    const outName = name.slice(0, -".in".length) + ".out";
    writeFileSync(join(outputDir, outName), solve(text), "utf8");
  }
}

main();
