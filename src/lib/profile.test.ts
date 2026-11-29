import { describe, expect, it } from "vitest";
import { EMPTY_STUDENT } from "../../shared/studentOptions";
import { parseStoredConfirmations, parseStoredStudent } from "./profile";

describe("parseStoredStudent", () => {
  it("keeps valid answers, including 0 and false", () => {
    const stored = { ...EMPTY_STUDENT, level_of_study: "ug", disability_pct: 0, other_scholarship: false, minority: "none" };
    expect(parseStoredStudent(stored)).toEqual(stored);
  });

  it("drops unknown keys", () => {
    expect(parseStoredStudent({ ...EMPTY_STUDENT, aadhaar_number: "1234" })).toEqual(EMPTY_STUDENT);
  });

  it("fills keys missing from older saves with null", () => {
    expect(parseStoredStudent({ level_of_study: "pg" })).toEqual({ ...EMPTY_STUDENT, level_of_study: "pg" });
  });

  it("resets on anything invalid", () => {
    expect(parseStoredStudent({ ...EMPTY_STUDENT, level_of_study: "college" })).toEqual(EMPTY_STUDENT);
    expect(parseStoredStudent({ ...EMPTY_STUDENT, previous_marks_pct: 140 })).toEqual(EMPTY_STUDENT);
    expect(parseStoredStudent("junk")).toEqual(EMPTY_STUDENT);
  });
});

describe("parseStoredConfirmations", () => {
  it("keeps boolean answers under valid ids and drops the rest", () => {
    expect(parseStoredConfirmations({ "nsp-x": { recognised: true, bad: "yes" }, "Bad.Id": { a: true }, empty: {} })).toEqual({
      "nsp-x": { recognised: true },
    });
    expect(parseStoredConfirmations([1, 2])).toEqual({});
  });
});
