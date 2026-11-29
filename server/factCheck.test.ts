import { describe, expect, it } from "vitest";
import { asciiDigits, unsupportedNumbers } from "./factCheck";

const source = "Annual family income up to ₹2,50,000. Yours: ₹0. Deadline 2026-10-31. At least 50%.";

describe("unsupportedNumbers", () => {
  it("passes numbers that are in the source, however they're grouped", () => {
    expect(unsupportedNumbers("Your family income limit is ₹250000 and you have ₹0.", source)).toEqual([]);
    expect(unsupportedNumbers("Apply by 31-10-2026 with 50% marks.", source)).toEqual([]);
  });

  it("flags numbers the source doesn't have", () => {
    expect(unsupportedNumbers("You get ₹12,000 a year.", source)).toEqual(["12000"]);
    expect(unsupportedNumbers("The limit is ₹2.5 lakh.", source)).toEqual(["2.5"]);
  });

  it("reads Devanagari and Kannada digits", () => {
    expect(asciiDigits("₹२,५०,००० / ೫೦%")).toBe("₹2,50,000 / 50%");
    expect(unsupportedNumbers("आय सीमा ₹२,५०,००० है", source)).toEqual([]);
    expect(unsupportedNumbers("ಮೊತ್ತ ₹೧೨,೦೦೦", source)).toEqual(["12000"]);
  });

  it("allows single digits for list numbering", () => {
    expect(unsupportedNumbers("Step 1: register. Step 2: apply.", source)).toEqual([]);
  });
});
