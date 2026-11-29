// npm run review:scheme <id>
// Prints a record next to its source text (data/sources/<id>.txt) so a person can verify it before approving.
// Flags: rule quotes not found in the source, list items not found word-for-word, numbers not in the
// source, and fields the source doesn't state. It never changes the record.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { numbersIn } from "../server/factCheck";
import { unknownFields } from "../shared/recordFields";
import { SchemeRecordSchema, type SchemeRecord } from "../shared/schemeRecord";
import { normalise as norm, SCHEMES_DIR, sourcePath } from "./schemeData";

const id = process.argv[2];
if (!id || !/^[a-z0-9-]+$/.test(id)) {
  console.error("Usage: npm run review:scheme <id>   (e.g. npm run review:scheme nsp-post-matric-sc)");
  process.exit(1);
}

const file = join(SCHEMES_DIR, `${id}.json`);
if (!existsSync(file)) {
  console.error(`No record at data/schemes/${id}.json`);
  process.exit(1);
}

let raw: unknown;
try {
  raw = JSON.parse(readFileSync(file, "utf8"));
} catch (e) {
  console.error(`data/schemes/${id}.json is not valid JSON: ${(e as Error).message}`);
  process.exit(1);
}
const parsed = SchemeRecordSchema.safeParse(raw);
const record = (parsed.success ? parsed.data : raw) as SchemeRecord;

const source = existsSync(sourcePath(id)) ? readFileSync(sourcePath(id), "utf8") : "";
const lines = source.split(/\r?\n/);
const normSource = norm(source);

/** 1-based line numbers of the source where `text` appears (whitespace and case ignored). */
function findInSource(text: string): number[] {
  const needle = norm(text);
  if (!needle || !normSource.includes(needle)) return [];
  const hits = lines.flatMap((l, i) => (norm(l).includes(needle) ? [i + 1] : []));
  return hits.length ? hits : [0]; // 0: found, but spans several lines
}
const where = (hits: number[]) =>
  hits.length === 0 ? "NOT FOUND in source" : hits[0] === 0 ? "found (across lines)" : `found, line ${hits.join(", ")}`;

const out: string[] = [];
const say = (s = "") => out.push(s);
const bar = (title: string) => say(`\n=== ${title} ${"=".repeat(Math.max(0, 70 - title.length))}`);

bar(`${id} (${(raw as { review_status?: string }).review_status ?? "?"})`);
say(
  parsed.success
    ? "Schema: valid"
    : `Schema: INVALID\n${parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n")}`,
);
say(
  source
    ? `Source text: data/sources/${id}.txt (${lines.length} lines)`
    : `Source text: MISSING (data/sources/${id}.txt). It can't be approved without it.`,
);
if (source) say(`Source header: ${lines.slice(0, 3).join(" | ")}`);

bar("Fields");
for (const [key, value] of Object.entries(record)) {
  if (["rules", "benefits", "documents", "how_to_apply"].includes(key)) continue;
  say(`${key.padEnd(24)} ${value === null ? "null (not stated, flagged)" : JSON.stringify(value)}`);
}

bar("Eligibility rules (mandatory decides the verdict)");
for (const [key, rule] of Object.entries(record.rules ?? {})) {
  for (const r of Array.isArray(rule) ? rule : [rule]) {
    const { source_quote, mandatory, ...values } = r as { source_quote: string; mandatory: boolean } & Record<string, unknown>;
    say(`- ${key}${"id" in values ? `.${values.id}` : ""} [${mandatory ? "MANDATORY" : "optional"}] ${JSON.stringify(values)}`);
    say(`    quote: "${source_quote}"`);
    const hits = findInSource(source_quote);
    say(`    ${where(hits)}`);
    if (hits[0] > 0) say(`    source: ${lines[hits[0] - 1].trim()}`);
  }
}

for (const key of ["benefits", "documents", "how_to_apply"] as const) {
  bar(key);
  const items = record[key] ?? [];
  if (items.length === 0) say("(empty: not stated, flagged)");
  for (const item of items)
    say(`- ${item}\n    ${where(findInSource(item))}${findInSource(item).length ? "" : " word-for-word: check the meaning matches"}`);
}

bar("Checks");
const recordNumbers = numbersIn(
  JSON.stringify({
    ...record,
    id: "",
    last_verified: "",
    deadline_verified_on: "",
    source_url: "",
    official_url: "",
    guideline_url: "",
    grievance_url: "",
  }),
);
const sourceNumbers = numbersIn(source);
const missingNumbers = [...recordNumbers].filter((n) => !sourceNumbers.has(n) && !/^\d$/.test(n));
say(
  missingNumbers.length
    ? `Numbers in the record but not in the source: ${missingNumbers.join(", ")}`
    : "Every number in the record appears in the source.",
);
if (parsed.success) {
  const unknown = unknownFields(record);
  say(unknown.length ? `Not stated (null/empty): ${unknown.join(", ")}` : "No unknown fields.");
}
say(
  record.deadline_verified_on
    ? `Deadline marked verified on ${record.deadline_verified_on}.`
    : "Deadline: unverified (shown as 'Deadline not verified').",
);
say(`\nTo approve: set "review_status": "approved" in data/schemes/${id}.json, then npm run data:build.`);

console.log(out.join("\n"));
