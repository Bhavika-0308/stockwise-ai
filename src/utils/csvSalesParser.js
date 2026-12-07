import Papa from 'papaparse';

export const REQUIRED_CSV_COLUMNS = [
  'product_name',
  'category',
  'date',
  'quantity_sold',
  'current_stock',
  'unit_price',
  'minimum_stock',
];

export const SAMPLE_CSV_CONTENT = [
  REQUIRED_CSV_COLUMNS.join(','),
  'Whole Milk (1L),Dairy,2026-11-10,24,18,3.49,30',
  'Basmati Rice (5kg),Pantry,2026-11-10,8,42,14.50,15',
  'Sourdough Bread,Bakery,2026-11-11,19,14,4.25,25',
  'Sparkling Water (6-Pack),Beverages,2026-11-11,15,26,5.99,35',
].join('\n');

/**
 * Normalizes a header or cell key for consistent column lookup.
 */
function normalizeHeader(header) {
  return String(header || '')
    .trim()
    .toLowerCase();
}

/**
 * Validates and normalizes a date string to YYYY-MM-DD, or returns null if invalid.
 */
export function parseValidDate(rawValue) {
  const trimmed = String(rawValue || '').trim();
  if (!trimmed) return null;

  // Prefer strict YYYY-MM-DD validation when ISO format is provided
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]);
    const day = Number(isoMatch[3]);
    const dt = new Date(Date.UTC(year, month - 1, day));
    if (
      dt.getUTCFullYear() === year &&
      dt.getUTCMonth() === month - 1 &&
      dt.getUTCDate() === day
    ) {
      return trimmed;
    }
    return null;
  }

  // Fallback for standard date formats like MM/DD/YYYY
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const day = String(parsed.getDate()).padStart(2, '0');
  if (year < 1900 || year > 2100) return null;
  return `${year}-${month}-${day}`;
}

export function buildSaleDedupeKey(productName, normalizedDate) {
  return `${String(productName || '').trim().toLowerCase()}__${normalizedDate}`;
}

/**
 * Parses a CSV File using PapaParse and validates headers, field values, and duplicates.
 */
export function parseAndValidateSalesCsv(file, existingKeys = new Set()) {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: 'greedy',
      transformHeader: normalizeHeader,
      complete: (results) => {
        const fields = (results.meta?.fields || []).map(normalizeHeader);
        const missingColumns = REQUIRED_CSV_COLUMNS.filter(
          (col) => !fields.includes(col)
        );

        if (missingColumns.length > 0) {
          resolve({
            headerError: `Missing required column(s): ${missingColumns.join(', ')}`,
            totalRows: 0,
            validRecords: [],
            rowErrors: [],
          });
          return;
        }

        const rows = results.data || [];
        const validRecords = [];
        const rowErrors = [];
        const seenInFile = new Set();

        rows.forEach((rawRow, idx) => {
          const rowNumber = idx + 2; // Row 1 is CSV header
          const reasons = [];

          const productName = String(rawRow.product_name ?? '').trim();
          const category = String(rawRow.category ?? '').trim();
          const rawDate = String(rawRow.date ?? '').trim();
          const rawQty = String(rawRow.quantity_sold ?? '').trim();
          const rawCurrentStock = String(rawRow.current_stock ?? '').trim();
          const rawUnitPrice = String(rawRow.unit_price ?? '').trim();
          const rawMinStock = String(rawRow.minimum_stock ?? '').trim();

          if (!productName) reasons.push('product_name is empty');
          if (!category) reasons.push('category is empty');

          const normalizedDate = parseValidDate(rawDate);
          if (!rawDate) {
            reasons.push('date is empty');
          } else if (!normalizedDate) {
            reasons.push(`date "${rawDate}" is invalid (use YYYY-MM-DD)`);
          }

          const numericChecks = [
            { raw: rawQty, label: 'quantity_sold' },
            { raw: rawCurrentStock, label: 'current_stock' },
            { raw: rawUnitPrice, label: 'unit_price' },
            { raw: rawMinStock, label: 'minimum_stock' },
          ];

          const parsedNumbers = {};
          numericChecks.forEach(({ raw, label }) => {
            if (raw === '') {
              reasons.push(`${label} is empty`);
              return;
            }
            const num = Number(raw);
            if (!Number.isFinite(num)) {
              reasons.push(`${label} "${raw}" is not a valid number`);
              return;
            }
            if (num < 0) {
              reasons.push(`${label} cannot be negative (${num})`);
              return;
            }
            parsedNumbers[label] = num;
          });

          if (reasons.length === 0) {
            const dedupeKey = buildSaleDedupeKey(productName, normalizedDate);

            if (seenInFile.has(dedupeKey)) {
              reasons.push(
                `duplicate record in CSV for "${productName}" on ${normalizedDate}`
              );
            } else if (existingKeys.has(dedupeKey)) {
              reasons.push(
                `record already exists in Firestore for "${productName}" on ${normalizedDate}`
              );
            } else {
              seenInFile.add(dedupeKey);
              validRecords.push({
                rowNumber,
                product_name: productName,
                category,
                date: normalizedDate,
                quantity_sold: parsedNumbers.quantity_sold,
                current_stock: parsedNumbers.current_stock,
                unit_price: parsedNumbers.unit_price,
                minimum_stock: parsedNumbers.minimum_stock,
              });
            }
          }

          if (reasons.length > 0) {
            rowErrors.push({
              rowNumber,
              productName: productName || '(Missing product name)',
              message: reasons.join('; '),
            });
          }
        });

        resolve({
          headerError: '',
          totalRows: rows.length,
          validRecords,
          rowErrors,
        });
      },
      error: (err) => {
        reject(err);
      },
    });
  });
}
