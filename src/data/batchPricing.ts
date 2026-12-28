import type { InventoryBatch } from './operationsStore';
import { round3 } from './quantity';
import { wholesalePrice, type WholesaleStep } from './wholesale';

/** The parts of a product the pricing needs (a Sales Counter item or a product list row). */
type InventoryProduct = {
  id?: number;
  barcode: string;
  price: string;
  unregistered?: boolean;
  /** Sold by piece: one price per piece, whatever the batch. */
  byPiece?: boolean;
  /** Sold from one batch the cashier picked: that batch's price. */
  batchId?: number;
  /** Lower prices from a set quantity on. */
  wholesale?: WholesaleStep[];
};

/**
 * What a quantity of a product costs the customer, the way the server prices a sale: units
 * come from the batches that expire first (expired ones are never sold), and each batch sells
 * at its own price, or at the product's price when it has none. With enough units in the sale
 * each sells at the wholesale price, unless its batch is cheaper. Keep in step with
 * SalesService.create on the server.
 */
export type PricePart = { quantity: number; price: number };

const toAmount = (price: string) => Number(price.replace(/[₱,]/g, '')) || 0;

function today() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate(),
  ).padStart(2, '0')}`;
}

/** The product's sellable batches, in the order they leave the shelf. */
export function sellableBatches(product: InventoryProduct, batches: InventoryBatch[]) {
  const day = today();
  return batches
    .filter(
      (batch) =>
        (product.id !== undefined && batch.productId !== undefined
          ? batch.productId === product.id
          : batch.barcode === product.barcode) &&
        batch.stock > 0 &&
        (!batch.expiry || batch.expiry >= day),
    )
    .sort((a, b) => {
      if (a.expiry && b.expiry && a.expiry !== b.expiry) return a.expiry.localeCompare(b.expiry);
      if (a.expiry && !b.expiry) return -1;
      if (!a.expiry && b.expiry) return 1;
      return Number(a.id) - Number(b.id);
    });
}

export function priceParts(
  product: InventoryProduct,
  quantity: number,
  batches: InventoryBatch[],
  /** All units of this product in the sale, when its batches are on separate lines. */
  inSale = quantity,
): PricePart[] {
  const base = toAmount(product.price);
  if (product.unregistered || product.byPiece) return [{ quantity, price: base }];
  const wholesale = wholesalePrice(product.wholesale, inSale) ?? Infinity;
  if (product.batchId) return [{ quantity, price: Math.min(base, wholesale) }];
  const parts: PricePart[] = [];
  let left = quantity;
  for (const batch of sellableBatches(product, batches)) {
    if (left <= 0) break;
    const used = Math.min(batch.stock, left);
    const price = Math.min(batch.sellingPrice ?? base, wholesale);
    const last = parts[parts.length - 1];
    if (last && last.price === price) last.quantity = round3(last.quantity + used);
    else parts.push({ quantity: used, price });
    left = round3(left - used);
  }
  // More than the batches on file (the counter refuses it anyway): show the product price.
  if (left > 0) parts.push({ quantity: left, price: Math.min(base, wholesale) });
  return parts;
}

/**
 * The batches to pick from at the Sales Counter: only when they sell at different prices,
 * so the cashier chooses which one (and at what price) the customer gets.
 */
export function batchChoices(
  product: InventoryProduct & { needsPrice?: boolean },
  batches: InventoryBatch[],
) {
  if (product.unregistered || product.byPiece || product.batchId) return [];
  const base = product.needsPrice ? null : toAmount(product.price);
  const sellable = sellableBatches(product, batches);
  const prices = new Set(sellable.map((batch) => batch.sellingPrice ?? base));
  return prices.size > 1 ? sellable : [];
}

/** Each part is rounded to centavos, as the server saves it. */
export const lineAmount = (
  product: InventoryProduct,
  quantity: number,
  batches: InventoryBatch[],
  inSale = quantity,
) =>
  priceParts(product, quantity, batches, inSale).reduce(
    (sum, part) => sum + Math.round(part.price * part.quantity * 100) / 100,
    0,
  );

/** The price of the next unit sold: the first batch's, or the product's. */
export const nextUnitPrice = (product: InventoryProduct, batches: InventoryBatch[]) =>
  priceParts(product, 1, batches)[0]?.price ?? toAmount(product.price);
