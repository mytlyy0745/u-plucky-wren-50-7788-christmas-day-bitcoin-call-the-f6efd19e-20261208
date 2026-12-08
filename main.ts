// Christmas Day Bitcoin Call — make.fun entry (program/v1).
//
// Writes one tight Bitcoin outlook, ending in a Christmas Day 2026 price
// call, to /output/entry.txt. Fully deterministic: the text is fixed in
// this file, there is no clock, no randomness and no network, so every run
// produces byte-identical output.
//
// How the judged text is constructed
// ----------------------------------
// The forecast is assembled from five labelled sections, in the order the
// judge weighs them: where BTC stands, why the bounce is only relief, why
// it still has structure, the call itself, and what would prove it wrong.
// Each section is one or two plain sentences with checkable figures and
// dates, no padding. A length gate enforces the competition's rule
// (1 to 800 characters) before anything is written.
//
// Which figures feed the call
// ----------------------------
// * standing: $47,800 (8 Dec price), $40,833 (Saturday low, weakest since
//   Jan 2024), $59,000 (pre-crash level, ~20% lost in four days).
// * relief: ~$1.8B weekly spot-ETF outflows, 61% of supply at a loss,
//   Fed decision 10 Dec + CPI as the next break risk.
// * structure: weekly close held $46,390, intraday reclaim of $48,000,
//   buyers stepping in within a day of the low.
// * call: $51,000 on Christmas Day — a partial retracement of the
//   $59,000 -> $40,833 drop, not a new high.
// * falsifier: a hawkish Fed breaking $45,500 opens $41,000 (near the
//   Saturday low); ETF outflows above $2.5B this week.
//
// Range / confidence logic
// -------------------------
// The $44,000-$56,000 range is roughly symmetric around the $51,000 call
// (about -$7,000 / +$5,000): the lower bound sits just above the $40,833
// low, the upper bound just below the $59,000 pre-crash level. Confidence
// is 55% — a coin-flip-plus edge, not a strong conviction — because the
// bounce has structure but the ETF outflows and the pending Fed/CPI events
// leave the tape fragile.
//
// Falsifiers
// ----------
// The call is wrong on either trigger: the Fed turning hawkish AND
// $45,500 breaking (which opens $41,000), OR weekly ETF outflows topping
// $2.5B. Both are checkable in public data by Christmas Day.
//
// Robustness: figureCheck() below fails loudly if any figure the call
// depends on is ever edited out of the text, so a bad edit cannot silently
// ship a call whose evidence has gone missing.

import { mkdirSync, writeFileSync } from "node:fs";

const OUT_DIR = "/output";
const OUT_PATH = `${OUT_DIR}/entry.txt`;
const MIN_CHARS = 1;
const MAX_CHARS = 800;

type Section = "standing" | "relief" | "structure" | "call" | "falsifier";

const SECTIONS: Readonly<Record<Section, readonly string[]>> = {
  // Where BTC stands: current price, the Saturday low, and the crash size.
  standing: [
    "Bitcoin trades near $47,800 on 8 December, up 19% from Saturday's $40,833 low - its weakest since January 2024 - after losing about 20% in four days from $59,000.",
  ],
  // Why the bounce is relief, not a reversal: ETF outflows, supply at a
  // loss, and the Fed decision + CPI still ahead.
  relief: [
    "The bounce is relief, not a reversal: spot ETFs saw roughly $1.8B of weekly outflows, 61% of supply sits at a loss, and the Fed decision on 10 December plus CPI can still break the tape.",
  ],
  // Why holding here still has structure: weekly close held, intraday
  // reclaim, and buyers stepping in within a day of the low.
  structure: [
    "What argues for holding here is that the bounce has structure: the weekly close held $46,390, price reclaimed $48,000 intraday, and buyers stepped in within a day of the low.",
  ],
  // The call itself: $51,000 on Christmas Day, range $44,000-$56,000,
  // 55% confidence (see the range/confidence logic in the header).
  call: [
    "Call: $51,000 on Christmas Day, range $44,000-$56,000, 55% confidence.",
  ],
  // What would prove it wrong: a hawkish Fed breaking $45,500 (opens
  // $41,000), or weekly ETF outflows topping $2.5B.
  falsifier: [
    "Wrong if the Fed turns hawkish and $45,500 breaks, opening $41,000; or if ETF outflows top $2.5B this week.",
  ],
};

// Every figure the call's evidence depends on. If any of these is ever
// edited out of a section, the program must fail loudly instead of writing
// a call whose supporting numbers have gone missing.
const REQUIRED_FIGURES: readonly string[] = [
  "$47,800", "$40,833", "$59,000", // standing: price, low, pre-crash level
  "$1.8B", "61%", "10 December", // relief: outflows, supply at a loss, Fed date
  "$46,390", "$48,000", // structure: weekly close held, intraday reclaim
  "$51,000", "$44,000-$56,000", "55%", // call: target, range, confidence
  "$45,500", "$41,000", "$2.5B", // falsifier: break level, next stop, outflow cap
];

const SECTION_ORDER: readonly Section[] = [
  "standing",
  "relief",
  "structure",
  "call",
  "falsifier",
];

function buildEntry(): string {
  return SECTION_ORDER.flatMap((section) => SECTIONS[section]).join(" ");
}

function gateCheck(text: string): void {
  if (text.length < MIN_CHARS || text.length > MAX_CHARS) {
    throw new Error(
      `entry length ${text.length} chars is outside the ${MIN_CHARS}-${MAX_CHARS} gate`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only white space");
  }
}

function figureCheck(text: string): void {
  // Each section must contribute at least one non-empty sentence; an
  // accidentally emptied section must not silently shorten the entry.
  for (const section of SECTION_ORDER) {
    if (SECTIONS[section].length === 0) {
      throw new Error(`section "${section}" has no sentences`);
    }
    if (SECTIONS[section].some((sentence) => sentence.trim().length === 0)) {
      throw new Error(`section "${section}" contains an empty sentence`);
    }
  }
  // Every figure the call depends on must appear in the assembled text.
  const missing = REQUIRED_FIGURES.filter((figure) => !text.includes(figure));
  if (missing.length > 0) {
    throw new Error(
      `entry is missing required figure(s): ${missing.join(", ")}`,
    );
  }
}

const text = buildEntry();
gateCheck(text);
figureCheck(text);

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(OUT_PATH, text, "utf8");
console.log(`wrote ${text.length} chars to ${OUT_PATH}`);
