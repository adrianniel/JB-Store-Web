import { isMeasured, plural, quantityHint, readQuantity } from './quantity';

/*
 * Wholesale price by quantity: from 12 cans on, each can sells at the lower price. The server
 * decides the price of a sale; this is the same rule, so the counter shows it at once. Keep in
 * step with products/wholesale.ts on the server.
 */

/** From this quantity on, each unit sells at this price. */
export type WholesaleStep = { from: number; price: number };

export const MAX_WHOLESALE_STEPS = 5;

/** The wholesale price this quantity gets, or null when it is still the normal price. */
export const wholesalePrice = (
  steps: WholesaleStep[] | undefined,
  quantity: number,
): number | null =>
  (steps ?? []).reduce<number | null>(
    (price, step) => (quantity >= step.from ? step.price : price),
    null,
  );

/** "₱9.50 each from 12", for the lists and the price check. */
export const wholesaleNote = (steps: WholesaleStep[] | undefined) =>
  (steps ?? []).map((step) => `₱${step.price.toFixed(2)} from ${step.from}`).join(', ');

/** The wholesale prices as typed on the product form. */
export type WholesaleSetting = { on: boolean; steps: Array<{ from: string; price: string }> };

export const EMPTY_STEP = { from: '', price: '' };

export const wholesaleSettingOf = (steps?: WholesaleStep[]): WholesaleSetting => ({
  on: Boolean(steps?.length),
  steps: steps?.length
    ? steps.map((step) => ({ from: String(step.from), price: String(step.price) }))
    : [EMPTY_STEP],
});

/** The setting checked and ready for the server, or the problem to show. */
export function readWholesale(
  setting: WholesaleSetting,
  unit: string,
  normalPrice: number | null,
): WholesaleStep[] | string {
  if (!setting.on) return [];
  const typed = setting.steps.filter((step) => step.from.trim() || step.price.trim());
  if (!typed.length) return 'Type the wholesale quantity and its price, or untick it.';
  const steps: WholesaleStep[] = [];
  for (const step of typed) {
    const from = readQuantity(step.from, unit);
    if (from === null || from <= 1) {
      return `Type from how many ${plural(unit.toLowerCase())} the wholesale price starts: more than 1, and ${quantityHint(unit)}.`;
    }
    const price = Math.round(Number(step.price) * 100) / 100;
    if (!step.price.trim() || !(price > 0)) {
      return `Type the wholesale price for ${from} and up, like 9.50.`;
    }
    steps.push({ from, price });
  }
  steps.sort((a, b) => a.from - b.from);
  for (const [index, step] of steps.entries()) {
    const before = steps[index - 1];
    if (before?.from === step.from)
      return `There are two wholesale prices for ${step.from} and up.`;
    if (before && step.price >= before.price) {
      return `The price for ${step.from} and up must be lower than the price for ${before.from} and up.`;
    }
    if (!before && normalPrice !== null && step.price >= normalPrice) {
      return `The wholesale price must be lower than the selling price (₱${normalPrice.toFixed(2)}).`;
    }
  }
  return steps;
}

/** What to show in the quantity box: a dozen cans, ten kilos. */
export const wholesaleExample = (unit: string) => (isMeasured(unit) ? 'e.g. 10' : 'e.g. 12');
