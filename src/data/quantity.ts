/*
 * Quantities the way the store sells them: whole cans and boxes, but any weight or length of
 * what is weighed or measured (0.35 kilo, 1.75 meters). Same rule as the server's.
 */

const MEASURED_UNITS = new Set(['kilo', 'meter', 'foot', 'liter']);

export const isMeasured = (unit?: string) => MEASURED_UNITS.has((unit ?? '').trim().toLowerCase());

/** Other ways to write a measured unit, so "kg" is weighed like "Kilo". Same list as the server's. */
const UNIT_WORDS: Record<string, string> = {
  kg: 'Kilo',
  kgs: 'Kilo',
  kilos: 'Kilo',
  kilogram: 'Kilo',
  kilograms: 'Kilo',
  m: 'Meter',
  meters: 'Meter',
  metre: 'Meter',
  metres: 'Meter',
  ft: 'Foot',
  feet: 'Foot',
  l: 'Liter',
  liters: 'Liter',
  litre: 'Liter',
  litres: 'Liter',
};
export const unitWord = (name: string) => UNIT_WORDS[name.trim().toLowerCase()] ?? name.trim();

/** Three decimals at most; also cleans up sums like 0.1 + 0.2. */
export const round3 = (value: number) => Math.round(value * 1000) / 1000;

/** What was typed, without the characters a quantity of this unit cannot have. */
export const cleanQuantity = (text: string, unit?: string) =>
  isMeasured(unit) ? text.replace(/[^\d.]/g, '') : text.replace(/\D/g, '');

/** The typed quantity, or null when it is not a real one for this unit. */
export function readQuantity(text: string, unit?: string): number | null {
  const value = Number(text);
  if (!text.trim() || !Number.isFinite(value) || value <= 0) return null;
  if (Number.isInteger(value)) return value;
  return isMeasured(unit) && round3(value) === value ? value : null;
}

/** What to type, for the message when readQuantity gives null. */
export const quantityHint = (unit?: string) =>
  isMeasured(unit)
    ? 'a number above 0, with up to 3 decimals (like 0.350)'
    : 'a whole number above 0';

/** Box → boxes, Foot → feet, Kilo → kilos. */
export function plural(word: string) {
  if (/\bfoot$/i.test(word)) return word.replace(/oo/i, 'ee');
  return /(x|s|ch|sh)$/i.test(word) ? `${word}es` : `${word}s`;
}

/** "3 cans", "1 box", "0.35 kilo". */
export const unitCount = (quantity: number, unit: string) =>
  `${quantity} ${quantity > 1 ? plural(unit.toLowerCase()) : unit.toLowerCase()}`;

/** Items in a sale: a weight or a length counts as one item, whatever its size. */
export const countItems = (lines: Array<{ quantity: number; unit?: string }>) =>
  lines.reduce((sum, line) => sum + (isMeasured(line.unit) ? 1 : line.quantity), 0);
