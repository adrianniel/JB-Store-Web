/** A batch number as printed on the box: letters, numbers and "-" only, kept in capitals. */
export const cleanBatch = (value: string) =>
  value
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, 60);

/** Stock received without a batch number is kept under this one. */
export const NO_BATCH = 'NO-BATCH';

/** "Batch LOT-2501", or "No batch no." for what has none (most grocery and hardware items). */
export const batchLabel = (lot: string) => (lot === NO_BATCH ? 'No batch no.' : `Batch ${lot}`);
