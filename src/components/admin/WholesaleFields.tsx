import { cleanQuantity, isMeasured, plural, unitCount } from '../../data/quantity';
import {
  EMPTY_STEP,
  MAX_WHOLESALE_STEPS,
  wholesaleExample,
  type WholesaleSetting,
} from '../../data/wholesale';

const peso = (value: number) =>
  `₱${value.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/*
 * "Lower price for a bigger quantity": from 12 cans on, ₱9.50 each instead of ₱10. The Sales
 * Counter gives it by itself. Used on the product form.
 */
export function WholesaleFields({
  unit,
  unitPrice,
  unitCost,
  value,
  onChange,
}: {
  unit: string;
  /** The normal selling price, to show what the customer saves. */
  unitPrice?: number;
  unitCost?: number;
  value: WholesaleSetting;
  onChange: (next: WholesaleSetting) => void;
}) {
  const whole = unit.toLowerCase();
  const setStep = (index: number, changes: Partial<WholesaleSetting['steps'][number]>) =>
    onChange({
      ...value,
      steps: value.steps.map((step, at) => (at === index ? { ...step, ...changes } : step)),
    });
  return (
    <div className="piece-sale">
      <label className={`product-form__nobarcode${value.on ? ' is-on' : ''}`}>
        <input
          type="checkbox"
          checked={value.on}
          onChange={(event) => onChange({ ...value, on: event.target.checked })}
        />
        <span>
          <strong>Has a wholesale price</strong>
          <small>
            A lower price per {whole} when the customer buys many. The Sales Counter gives it by
            itself once the quantity is reached.
          </small>
        </span>
      </label>
      {value.on && (
        <div className="wholesale-steps">
          {value.steps.map((step, index) => {
            const from = Number(step.from);
            const price = Number(step.price);
            const ready = from > 1 && price > 0;
            return (
              <div className="wholesale-step" key={index}>
                <label>
                  {`From how many ${plural(whole)}`}
                  <input
                    value={step.from}
                    onChange={(event) =>
                      setStep(index, { from: cleanQuantity(event.target.value, unit) })
                    }
                    placeholder={wholesaleExample(unit)}
                    inputMode={isMeasured(unit) ? 'decimal' : 'numeric'}
                  />
                </label>
                <label>
                  {`Price per ${whole}`}
                  <span className="product-form__money">
                    <i aria-hidden="true">₱</i>
                    <input
                      value={step.price}
                      onChange={(event) =>
                        setStep(index, { price: event.target.value.replace(/[^\d.]/g, '') })
                      }
                      placeholder="0.00"
                      inputMode="decimal"
                    />
                  </span>
                </label>
                {value.steps.length > 1 && (
                  <button
                    className="wholesale-step__remove"
                    type="button"
                    aria-label={`Remove wholesale price ${index + 1}`}
                    onClick={() =>
                      onChange({ ...value, steps: value.steps.filter((_, at) => at !== index) })
                    }
                  >
                    Remove
                  </button>
                )}
                {ready && (
                  <p
                    className={`piece-sale__compare${unitCost && price <= unitCost ? ' is-loss' : ''}`}
                  >
                    {unitCount(from, unit)}: <b>{peso(from * price)}</b>
                    {unitPrice && unitPrice > price ? ` instead of ${peso(from * unitPrice)}` : ''}
                    {unitCost
                      ? price > unitCost
                        ? `. Profit ${peso(price - unitCost)} per ${whole}`
                        : `. No profit: the cost is ${peso(unitCost)} per ${whole}`
                      : ''}
                  </p>
                )}
              </div>
            );
          })}
          {value.steps.length < MAX_WHOLESALE_STEPS && (
            <button
              className="wholesale-steps__add"
              type="button"
              onClick={() => onChange({ ...value, steps: [...value.steps, EMPTY_STEP] })}
            >
              + Another quantity
            </button>
          )}
        </div>
      )}
    </div>
  );
}
