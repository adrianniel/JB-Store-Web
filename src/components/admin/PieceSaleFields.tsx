import { isMeasured, plural, unitWord } from '../../data/quantity';

/*
 * "Can also be sold by the kilo": a sack of rice sold whole or by weight, a roll of wire by the
 * meter, a pack of 20 one piece at a time. Stock stays counted in whole units (sacks); each way
 * has its own price.
 * Used on the product form and on Receive stock.
 */

export type PieceSetting = { on: boolean; perUnit: string; name: string; price: string };

type WithPieces = { piecesPerUnit?: number; piecePrice?: number; pieceName?: string };

export const pieceSettingOf = (product?: WithPieces | null): PieceSetting => ({
  on: Boolean(product?.piecesPerUnit),
  perUnit: product?.piecesPerUnit ? String(product.piecesPerUnit) : '',
  name: product?.pieceName ?? '',
  price: product?.piecePrice ? String(product.piecePrice) : '',
});

export type PieceFields = {
  piecesPerUnit: number | null;
  piecePrice: number | null;
  pieceName: string | null;
};

/** A kilo or a meter is sold in any part of it, so it has no pieces. */
export const pieceSettingFor = (setting: PieceSetting, unit: string): PieceSetting =>
  isMeasured(unit) ? { ...setting, on: false } : setting;

/** The setting checked and ready for the server, or the problem to show. */
export function readPieceSetting(setting: PieceSetting): PieceFields | string {
  if (!setting.on) return { piecesPerUnit: null, piecePrice: null, pieceName: null };
  const perUnit = Number(setting.perUnit);
  if (!Number.isInteger(perUnit) || perUnit < 2) {
    const name = plural((unitWord(setting.name) || 'piece').toLowerCase());
    return `Type how many ${name} are in one whole unit: a whole number, 2 or more.`;
  }
  const price = Number(setting.price);
  if (setting.price.trim() !== '' && !(price > 0)) {
    return `Type the price per ${(unitWord(setting.name) || 'piece').toLowerCase()} as a number, like 6.50, or leave it blank.`;
  }
  return {
    piecesPerUnit: perUnit,
    piecePrice: setting.price.trim() ? Math.round(price * 100) / 100 : null,
    pieceName: unitWord(setting.name) || null,
  };
}

/** True when the setting differs from what the product has now. */
export function pieceSettingChanged(setting: PieceSetting, product?: WithPieces | null) {
  const before = pieceSettingOf(product);
  return (
    setting.on !== before.on ||
    (setting.on &&
      (Number(setting.perUnit) !== Number(before.perUnit) ||
        unitWord(setting.name) !== before.name ||
        Number(setting.price || 0) !== Number(before.price || 0)))
  );
}

const PIECE_NAMES = ['Kilo', 'Meter', 'Foot', 'Liter', 'Piece', 'Sachet', 'Pack', 'Bottle', 'Can'];
/** What a whole unit is usually opened into. */
const OPENED_INTO: Record<string, string> = {
  Sack: 'Kilo',
  Bag: 'Kilo',
  Roll: 'Meter',
  Length: 'Meter',
  Gallon: 'Liter',
};
/** "by the kilo" for a weight or a length, "by piece" or "by sachet" for what is counted. */
const soldBy = (name: string) =>
  isMeasured(name) ? `by the ${name.toLowerCase()}` : `by ${name.toLowerCase()}`;
/** Units that are already single pieces: a product counted in these is not split further. */
const SMALL_UNITS = ['Piece'];

export function PieceSaleFields({
  unit,
  unitPrice,
  value,
  onChange,
  onProductForm = false,
}: {
  /** The whole unit the stock is counted in (Sachet, Box, Bottle). */
  unit: string;
  /** Price of one whole unit, to compare with the pieces bought one by one. */
  unitPrice?: number;
  value: PieceSetting;
  onChange: (next: PieceSetting) => void;
  /** On the product form, where Sold per can be changed right above. */
  onProductForm?: boolean;
}) {
  const set = (changes: Partial<PieceSetting>) => onChange({ ...value, ...changes });
  const usual = OPENED_INTO[unit] ?? 'Piece';
  const pieceName = unitWord(value.name) || (value.on ? 'Piece' : usual);
  const piece = pieceName.toLowerCase();
  const whole = unit.toLowerCase();
  const perUnit = Number(value.perUnit);
  const price = Number(value.price);
  const allPieces = perUnit >= 2 && price > 0 ? perUnit * price : null;
  if (isMeasured(unit)) {
    return (
      <p className="product-form__hint">
        Sold by any weight or length: type 0.35 or 1.75 {plural(whole)} at the Sales Counter. The
        price is for one {whole}.
      </p>
    );
  }
  return (
    <div className="piece-sale">
      <label className={`product-form__nobarcode${value.on ? ' is-on' : ''}`}>
        <input
          type="checkbox"
          checked={value.on}
          onChange={(event) =>
            set({
              on: event.target.checked,
              // A sack is opened into kilos: filled in, and still free to change.
              ...(event.target.checked && !value.name.trim() ? { name: usual } : {}),
            })
          }
        />
        <span>
          <strong>Can also be sold {soldBy(pieceName)}</strong>
          <small>
            {isMeasured(pieceName)
              ? `Sell the whole ${whole}, or any amount from an open one, like 0.35 or 1.5 ${plural(piece)}.`
              : `Sell the whole ${whole}, or one ${piece} at a time.`}{' '}
            Stock stays counted per {whole}; the system opens the next one when it is needed.
          </small>
        </span>
      </label>
      {value.on && SMALL_UNITS.includes(unit) && (
        <p className="pos-notice piece-sale__warn" role="alert">
          This product is counted per <b>{whole}</b>, which is already the smallest piece. Change{' '}
          <b>Sold per</b> {onProductForm ? 'above' : 'in Edit product'} to what the stock comes in
          (Pack, Box or Roll), then set the {plural(whole)} inside it here.
        </p>
      )}
      {value.on && (
        <div className="product-form__grid product-form__grid--three">
          <label>
            Also sold by
            <input
              list="piece-sale-names"
              value={value.name}
              onChange={(event) => set({ name: event.target.value.slice(0, 40) })}
              placeholder="e.g. Kilo, Piece, Sachet"
            />
            <datalist id="piece-sale-names">
              {PIECE_NAMES.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </label>
          <label>
            {`How many ${plural(piece)} in one ${whole}`}
            <input
              value={value.perUnit}
              onChange={(event) => set({ perUnit: event.target.value.replace(/\D/g, '') })}
              placeholder={isMeasured(pieceName) ? 'e.g. 25 or 50' : 'e.g. 20'}
              inputMode="numeric"
            />
          </label>
          <label>
            {`Price per ${piece} (optional)`}
            <span className="product-form__money">
              <i aria-hidden="true">₱</i>
              <input
                value={value.price}
                onChange={(event) => set({ price: event.target.value.replace(/[^\d.]/g, '') })}
                placeholder="0.00"
                inputMode="decimal"
              />
            </span>
          </label>
          {allPieces !== null && (
            <p className="piece-sale__compare">
              {perUnit} {plural(piece)} {isMeasured(pieceName) ? 'sold loose' : 'one by one'}:{' '}
              <b>₱{allPieces.toFixed(2)}</b>
              {unitPrice ? (
                <>
                  {' '}
                  · one whole {whole}: <b>₱{unitPrice.toFixed(2)}</b>
                </>
              ) : null}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
