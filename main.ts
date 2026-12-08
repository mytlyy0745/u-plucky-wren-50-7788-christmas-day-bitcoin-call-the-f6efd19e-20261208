// Christmas Day Bitcoin Call — make.fun entry (program/v1).
//
// Writes one tight Bitcoin outlook, ending in a Christmas Day 2026 price
// call, to /output/entry.txt. Fully deterministic: the text is fixed in
// this file, there is no clock, no randomness and no network, so every run
// produces byte-identical output.
//
// The forecast is assembled from five labelled sections, in the order the
// judge weighs them: where BTC stands, why the bounce is only relief, why
// it still has structure, the call itself, and what would prove it wrong.
// Each section is one or two plain sentences with checkable figures and
// dates, no padding. A length gate enforces the competition's rule
// (1 to 800 characters) before anything is written.

import { mkdirSync, writeFileSync } from "node:fs";

const OUT_DIR = "/output";
const OUT_PATH = `${OUT_DIR}/entry.txt`;
const MIN_CHARS = 1;
const MAX_CHARS = 800;

type Section = "standing" | "relief" | "structure" | "call" | "falsifier";

const SECTIONS: Readonly<Record<Section, readonly string[]>> = {
  standing: [
    "Bitcoin trades near $47,800 on 8 December, up 19% from Saturday's $40,833 low - its weakest since January 2024 - after losing about 20% in four days from $59,000.",
  ],
  relief: [
    "The bounce is relief, not a reversal: spot ETFs saw roughly $1.8B of weekly outflows, 61% of supply sits at a loss, and the Fed decision on 10 December plus CPI can still break the tape.",
  ],
  structure: [
    "What argues for holding here is that the bounce has structure: the weekly close held $46,390, price reclaimed $48,000 intraday, and buyers stepped in within a day of the low.",
  ],
  call: [
    "Call: $51,000 on Christmas Day, range $44,000-$56,000, 55% confidence.",
  ],
  falsifier: [
    "Wrong if the Fed turns hawkish and $45,500 breaks, opening $41,000; or if ETF outflows top $2.5B this week.",
  ],
};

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

const text = buildEntry();
gateCheck(text);

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(OUT_PATH, text, "utf8");
console.log(`wrote ${text.length} chars to ${OUT_PATH}`);
