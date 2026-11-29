// npm run data:build   validate data/schemes/*.json and write shared/schemes.generated.ts
// npm run data:check   validate, and fail if the generated file is out of date (used by `npm run build`)
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { GENERATED_FILE, loadRecords, renderGenerated } from "./schemeData";

const check = process.argv.includes("--check");
const { records, errors } = loadRecords();

if (errors.length > 0) {
  console.error(`Scheme data has ${errors.length} problem(s):\n${errors.map((e) => `  - ${e}`).join("\n")}`);
  process.exit(1);
}

const next = renderGenerated(records);
const current = existsSync(GENERATED_FILE) ? readFileSync(GENERATED_FILE, "utf8").replace(/\r\n/g, "\n") : "";
const approved = records.filter((r) => r.review_status === "approved").length;

if (check) {
  if (current !== next) {
    console.error("shared/schemes.generated.ts is out of date. Run `npm run data:build` and commit it.");
    process.exit(1);
  }
  console.log(`Scheme data OK: ${records.length} record(s), ${approved} approved.`);
} else {
  writeFileSync(GENERATED_FILE, next);
  console.log(`Wrote shared/schemes.generated.ts: ${approved} approved of ${records.length} record(s).`);
}
