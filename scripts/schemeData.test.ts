import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GENERATED_FILE, loadRecords, renderGenerated } from "./schemeData";

// Validates the real data files, so a bad record fails `npm test` as well as the build.
describe("data/schemes", () => {
  const { records, errors } = loadRecords();

  it("every record is valid", () => {
    expect(errors).toEqual([]);
  });

  it("shared/schemes.generated.ts is up to date", () => {
    expect(readFileSync(GENERATED_FILE, "utf8").replace(/\r\n/g, "\n")).toBe(renderGenerated(records));
  });
});
