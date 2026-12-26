import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// One Sentence: The Lie You Tell Yourself Every Morning
// Brief: one single sentence, at most 240 characters, no explanation and
// no second sentence. The judge picks the line a stranger would most
// recognize from their own life; specific remembered detail and a human
// voice win over slogans.
//
// Draft notes (kept out of the entry itself):
// - "five more minutes" alone is universal but generic; half the field
//   will snooze an alarm.
// - The laundry-chair and unanswered-text versions were specific, but
//   they describe chores, not the lie that gets you upright.
// - The surviving lie is the nightly bargain made over morning coffee:
//   not tired, just uncaffeinated, and tonight — bed by ten, phone
//   charging in the kitchen, no scrolling until one in the morning.
//   Everyone who has made that promise at 7 a.m. and broken it at
//   midnight recognizes it from the inside.
const ENTRY =
  "I'm not tired, I just need coffee — and tonight I swear I'll be in bed by ten, phone charging in the kitchen, instead of scrolling until one in the morning again.";

// Gate from the kit: /output/entry.txt must be UTF-8 text of 1 to 240
// characters, not only white space. The brief adds: one single sentence.
const MIN_CHARS = 1;
const MAX_CHARS = 240;

function validateEntry(entry: string): number {
  const chars = [...entry];
  if (chars.length < MIN_CHARS || chars.length > MAX_CHARS) {
    throw new Error(
      `entry is ${chars.length} characters, must be ${MIN_CHARS}-${MAX_CHARS}`,
    );
  }
  if (entry.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (entry.includes("\n") || entry.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  // Exactly one sentence-ending mark, and it must end the entry. This
  // also rules out abbreviations with internal periods sneaking in a
  // phantom second sentence.
  const terminators = entry.match(/[.!?]/g) ?? [];
  if (terminators.length !== 1 || !/[.!?]$/.test(entry)) {
    throw new Error("entry must be exactly one sentence");
  }
  return chars.length;
}

const charCount = validateEntry(ENTRY);

// Write into the output folder without ever deleting or recreating it:
// the grader mounts that folder as a volume. mkdir recursive is a no-op
// when it already exists.
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = `${outDir}/entry.txt`;
writeFileSync(outPath, ENTRY, "utf8");

// Read-back verification as raw bytes, so no encoding normalisation
// can hide a change between the entry and the file on disk.
function verifyReadBack(path: string, expected: string): void {
  const readBack = readFileSync(path);
  const expectedBytes = Buffer.from(expected, "utf8");
  if (!readBack.equals(expectedBytes)) {
    throw new Error("read-back mismatch: entry.txt does not match ENTRY");
  }
}

verifyReadBack(outPath, ENTRY);
console.log(
  `wrote ${charCount} characters to ${outPath} (verified byte-for-byte)`,
);
