/*
 * The product list and its stock. Starts empty: products are added with New product,
 * and stock arrives through Receive stock.
 */

import type { WholesaleStep } from './wholesale';

export type InventoryProduct = {
  /** Server id. Missing only on products made before the server held the catalog. */
  id?: number;
  barcode: string;
  product: string;
  /** Details / brand, e.g. "In tomato sauce / Sample". */
  detail: string;
  /** What one piece is sold as: Can, Kilo, Sack… */
  unit: string;
  /** Selling price as shown, e.g. "₱5.50". */
  price: string;
  stock: number;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
  category?: string;
  /** Latest cost per unit paid to the supplier (from Receive stock or the product form). */
  cost?: number;
  /** Scanned and sold at the Sales Counter before it was added; waits for Register. */
  unregistered?: boolean;
  /** Added without a selling price yet: the Sales Counter asks for the price when it is sold. */
  needsPrice?: boolean;
  /** No barcode of its own (code NB-000123): found by name. */
  noBarcode?: boolean;
  /** Also sold by piece: pieces in one unit (20 pieces a pack). */
  piecesPerUnit?: number;
  /** Price of one piece; missing: the Sales Counter asks for it. */
  piecePrice?: number;
  /** What one piece is called (Piece, Sachet); missing: "Piece". */
  pieceName?: string;
  /** Pieces left from opened units (not counted in stock). */
  loosePieces?: number;
  /** Lower prices from a set quantity on, smallest quantity first. */
  wholesale?: WholesaleStep[];
};

/** What one unit of stock is (the product form's and Receive stock's "Sold per"). */
export const UNITS = [
  'Piece',
  'Pack',
  'Sachet',
  'Can',
  'Bottle',
  'Jar',
  'Bar',
  'Tube',
  'Box',
  'Case',
  'Tray',
  'Dozen',
  'Kilo',
  'Liter',
  'Sack',
  'Bag',
  'Gallon',
  'Meter',
  'Foot',
  'Roll',
  'Sheet',
  'Length',
  'Bundle',
  'Pair',
  'Set',
];

/** Product categories the forms suggest; others can be typed. */
export const COMMON_CATEGORIES = [
  'Rice & grains',
  'Canned goods',
  'Drinks',
  'Snacks',
  'Cooking needs',
  'Household',
  'Personal care',
  'Nails & fasteners',
  'Tools',
  'Paint',
  'Electrical',
  'Plumbing',
  'Cement & building',
  'Other',
];

/** Food and drinks: the only stock worth asking an expiry date for. */
const EXPIRING_CATEGORIES = new Set(['Canned goods', 'Drinks', 'Snacks', 'Cooking needs']);
export const canExpire = (category?: string) => EXPIRING_CATEGORIES.has(category ?? '');

const INVENTORY_KEY = 'jbstore_inventory';

export function getInventory(): InventoryProduct[] {
  try {
    const stored = JSON.parse(localStorage.getItem(INVENTORY_KEY) ?? '[]') as InventoryProduct[];
    return stored.map((product) => ({ ...product, status: stockStatus(product.stock) }));
  } catch {
    return [];
  }
}
export function saveInventory(products: InventoryProduct[]) {
  localStorage.setItem(INVENTORY_KEY, JSON.stringify(products));
}

export function stockStatus(stock: number): InventoryProduct['status'] {
  const threshold = getLowStockThreshold();
  if (stock <= 0) return 'Out of Stock';
  if (stock <= threshold) return 'Low Stock';
  return 'In Stock';
}

/** A product is low on stock at this count or below. */
export function getLowStockThreshold(): number {
  try {
    const settings = JSON.parse(localStorage.getItem('jbstore_settings') ?? 'null') as {
      threshold?: string;
    } | null;
    const value = Number(settings?.threshold);
    return Number.isFinite(value) && value > 0 ? value : 5;
  } catch {
    return 5;
  }
}
