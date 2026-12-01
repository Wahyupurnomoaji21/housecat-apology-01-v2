// Housecat Apology — one line, zero remorse.
//
// A cat knocks a full mug of coffee across the keyboard, says
// sorry in the first breath, and then spends the rest of the
// sentence explaining that the whole disaster was the human's
// fault: the mug was trespassing in the sunbeam, and the spacebar
// had been parched for weeks. One sentence, one period, 158
// characters, no cleanup offered.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The whole entry, kept as a single literal so nothing can drift
// apart at a join boundary: apology first, blame second, punchline
// last. Do not reword, re-punctuate, or re-split this string.
const ENTRY =
  "I'm sorry I knocked your coffee all over the keyboard, but the mug was squatting in my sunbeam like it paid rent, and the spacebar had been thirsty for weeks.";

// The grader hands us a directory through the environment; without
// it we fall back to an `output` folder next to this file. Both
// paths are built from import.meta.url, never from the process
// working directory, so the program works wherever it is launched.
function resolveOutputDir(): string {
  const fromEnv = (process.env.MAKEFUN_OUTPUT_DIR ?? "").trim();
  if (fromEnv.length > 0) {
    return fromEnv;
  }
  const here = dirname(fileURLToPath(import.meta.url));
  return join(here, "output");
}

// Local mirror of the competition gate: plain UTF-8 text, between
// 1 and 200 characters, not blank, single-spaced, and exactly one
// sentence — a single full stop sitting at the very end. Every
// violation is collected so a bad entry reports all of its
// problems at once.
function validateEntry(text: string): string[] {
  const violations: string[] = [];
  const length = [...text].length;

  if (length < 1 || length > 200) {
    violations.push(`entry is ${length} characters, must be 1-200`);
  }
  if (text.trim().length === 0) {
    violations.push("entry must not be only whitespace");
  }
  if (text.includes("  ")) {
    violations.push("entry must not contain double spaces");
  }
  const periodCount = text.split(".").length - 1;
  if (periodCount !== 1 || !text.endsWith(".")) {
    violations.push("entry must be exactly one sentence");
  }
  return violations;
}

// Write the entry, then read it back and refuse to finish unless
// the file on disk is byte-identical to the entry in memory.
function publishEntry(text: string, dir: string): void {
  mkdirSync(dir, { recursive: true });
  const destination = join(dir, "entry.txt");
  writeFileSync(destination, text, "utf8");

  const roundTripped = readFileSync(destination, "utf8");
  if (roundTripped !== text) {
    throw new Error("entry.txt differs from the entry text after writing");
  }
  if ([...roundTripped].length !== [...text].length) {
    throw new Error("entry.txt length differs from the entry text");
  }
}

function run(): void {
  const violations = validateEntry(ENTRY);
  if (violations.length > 0) {
    throw new Error(`invalid entry: ${violations.join("; ")}`);
  }
  publishEntry(ENTRY, resolveOutputDir());
}

run();
