// Cheap guard against invented facts: every number in the AI's text must already be in the verified input.
// Amounts, percentages, dates and years are the facts most likely to be made up, and they are all numbers.

// Zero code points of the digit sets used for Indian languages (plus ASCII and Arabic-Indic for Urdu).
const ZEROS = [0x30, 0x660, 0x6f0, 0x966, 0x9e6, 0xa66, 0xae6, 0xb66, 0xbe6, 0xc66, 0xce6, 0xd66];

/** Converts any of those digits to ASCII, so "₹२,५०,०००" and "₹2,50,000" compare equal. */
export function asciiDigits(text: string): string {
  return text.replace(/\p{Nd}/gu, (ch) => {
    const cp = ch.codePointAt(0)!;
    const zero = ZEROS.find((z) => cp >= z && cp <= z + 9);
    return zero === undefined ? ch : String(cp - zero);
  });
}

/** Numbers in the text, with digit-group commas removed ("2,50,000" → "250000"). */
export function numbersIn(text: string): Set<string> {
  const found = asciiDigits(text).match(/\d[\d,]*(?:\.\d+)?/g) ?? [];
  return new Set(found.map((n) => n.replace(/,/g, "").replace(/\.0+$/, "")));
}

/** Numbers in `output` that aren't in `source`. Single digits are allowed (list numbering, "step 1"). */
export function unsupportedNumbers(output: string, source: string): string[] {
  const allowed = numbersIn(source);
  return [...numbersIn(output)].filter((n) => !allowed.has(n) && !/^\d$/.test(n));
}
