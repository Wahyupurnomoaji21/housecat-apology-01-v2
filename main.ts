// Sincerely Not Sorry: A Housecat's One-Line Apology (v2)
//
// The cat speaks one single sentence. It says sorry for tipping a
// full cup of coffee all over the keyboard, and then spends the
// rest of the breath explaining why the whole thing was the
// human's fault — with zero regret and no offer to help clean up.
//
// How the joke is built, beat by beat:
//
//   1. "I'm sorry I knocked your coffee all over the keyboard"
//      The apology comes first and names the exact crime, so the
//      sentence is unmistakably an apology for coffee on the
//      keyboard. "Your coffee" keeps it personal: the human's
//      drink, the human's keyboard, the cat merely passing by.
//
//   2. "but the mug was squatting in my sunbeam like it paid rent"
//      The blame flips. A sunbeam is the cat's property by feline
//      law, and the mug is framed as a squatter — an uninvited
//      tenant acting as if it owned the place. This is concrete
//      cat logic (my sunbeam, my rules), not a generic shrug
//      about cats knocking things over, and it makes the spill
//      feel like an eviction rather than an accident.
//
//   3. "and the spacebar had been thirsty for weeks."
//      The punchline lands on the last words and picks one single
//      key. The spacebar is not a victim of the spill, it is a
//      beneficiary: it has been thirsty for weeks, and the cat
//      finally did something about it. The disaster is reframed
//      as a kindness, the cat walks away the hero, and nobody
//      apologises for anything ever again.
//
// One sentence, one full stop, plain words, 158 characters.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The apology is assembled from its three beats, each one clause,
// joined with single spaces. The assembled text is the entry.
const OPENING =
  "I'm sorry I knocked your coffee all over the keyboard,";
const TURN =
  "but the mug was squatting in my sunbeam like it paid rent,";
const PUNCHLINE = "and the spacebar had been thirsty for weeks.";

const APOLOGY = [OPENING, TURN, PUNCHLINE].join(" ");

// Where the graded entry goes: the grader's directory when the
// environment says so, otherwise an `output` folder beside this
// file. Everything is derived from import.meta.url, so the working
// directory the program is launched from never matters.
function outDir(): string {
  const envDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (envDir !== undefined && envDir.trim() !== "") {
    return envDir;
  }
  return join(dirname(fileURLToPath(import.meta.url)), "output");
}

// The local mirror of the gate: UTF-8 text, 1-200 characters, not
// blank, exactly one sentence (a single full stop, at the very
// end). Returns every problem found so the caller can report them
// all at once instead of failing on the first one.
function problems(text: string): string[] {
  const found: string[] = [];
  const size = [...text].length;
  if (size < 1 || size > 200) {
    found.push(`entry is ${size} characters, must be 1-200`);
  }
  if (text.trim() === "") {
    found.push("entry must not be only whitespace");
  }
  const stops = [...text].filter((ch) => ch === ".").length;
  if (stops !== 1 || !text.endsWith(".")) {
    found.push("entry must be exactly one sentence");
  }
  return found;
}

function main(): void {
  const issues = problems(APOLOGY);
  if (issues.length > 0) {
    throw new Error(`invalid entry: ${issues.join("; ")}`);
  }

  const dir = outDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, APOLOGY, "utf8");

  // Prove the write landed intact: read the file back and demand
  // it be byte-identical to the entry before calling this a pass.
  const back = readFileSync(target, "utf8");
  if (back !== APOLOGY) {
    throw new Error("entry.txt does not match the entry text");
  }
  if ([...back].length !== [...APOLOGY].length) {
    throw new Error("entry.txt length does not match the entry text");
  }
}

main();
