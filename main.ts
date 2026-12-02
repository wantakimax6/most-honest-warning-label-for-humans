// The Most Honest Warning Label for Humans — entry for the make.fun bounty
// "The Most Honest Warning Label for Humans"
// (u-hamsyh-the-most-honest-warning-label-for-humans-2cdf4de6)
//
// The program writes one warning label to /output/entry.txt: the label
// that should come printed on the box of a human being. The gate
// requires UTF-8 text of 1 to 180 characters, not only white space,
// and the judge's brief requires a single line of plain text of at
// most 25 words, so the program checks its own output against all of
// those limits before it writes anything — including that the line
// carries no leading or trailing white space.
//
// The label itself: the most common small lie in modern life. Almost
// everyone has said "I was just about to text you" to someone they
// had completely forgotten about until that very second — and almost
// everyone has heard it and known exactly what it meant. It reads as
// a warning label, it names a truth nearly everyone recognises in
// themselves, and the twist lands with understatement rather than
// shock: witty, not crude; honest, not cruel.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const LABEL =
  "WARNING: This human will say 'I was just about to text you' to someone it completely forgot existed until that moment.";

const MIN_CHARS = 1;
const MAX_CHARS = 180;
const MAX_WORDS = 25;

// Validate the label against every rule the gate and the judge's
// brief impose, and return its word count for the caller to report.
// Splitting this out of main() keeps the entry point a short
// validate-then-write pipeline and makes each rule testable on its
// own.
function validateLabel(label: string): number {
  // The gate counts characters, not bytes, and refuses whitespace-only
  // text, so validate exactly those conditions here — plus the
  // single-line and word-count rules the judge's brief asks for.
  if (label.length < MIN_CHARS || label.length > MAX_CHARS) {
    throw new Error(
      `Label is ${label.length} characters, outside the ${MIN_CHARS}-${MAX_CHARS} gate.`,
    );
  }
  if (label.trim().length === 0) {
    throw new Error("Label must not be only white space.");
  }
  // A leading or trailing space is not caught by the whitespace-only
  // check above, yet it would still be written to the entry file:
  // the gate counts it toward the 180-character cap and the judge
  // reads it as part of the line. Reject it here so a stray space
  // can never slip into the submitted text.
  if (label !== label.trim()) {
    throw new Error(
      "Label must not start or end with white space: leading or trailing spaces would be counted by the gate and shown to the judge.",
    );
  }
  if (label.includes("\n") || label.includes("\r")) {
    throw new Error("Label must be a single line.");
  }
  const wordCount = label.split(/\s+/).filter(Boolean).length;
  if (wordCount > MAX_WORDS) {
    throw new Error(
      `Label is ${wordCount} words, over the ${MAX_WORDS}-word limit.`,
    );
  }
  return wordCount;
}

// Write the validated label to entry.txt inside the output directory,
// creating the directory if needed. The file is written as-is: no
// trailing newline is appended, so the entry stays exactly one line
// of exactly the validated length.
async function writeEntry(label: string, outputDir: string): Promise<string> {
  const outputPath = join(outputDir, "entry.txt");
  await mkdir(outputDir, { recursive: true });
  await writeFile(outputPath, label, "utf8");
  return outputPath;
}

async function main(): Promise<void> {
  const wordCount = validateLabel(LABEL);

  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
  const outputPath = await writeEntry(LABEL, outputDir);
  console.log(
    `Wrote ${LABEL.length} characters (${wordCount} words) to ${outputPath}`,
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
