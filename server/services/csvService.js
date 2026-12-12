const fs = require('fs');
const csv = require('csv-parser');
const AppError = require('../utils/AppError');

const REQUIRED_COLUMNS = [
  'transactionDate',
  'type',
  'category',
  'amount',
  'description',
  'referenceId',
];

const ALLOWED_TYPES = ['INCOME', 'EXPENSE', 'REPAYMENT'];

function validateRow(rawRow, rowNumber) {
  const transactionDateStr = String(rawRow.transactionDate || '').trim();
  const type = String(rawRow.type || '').trim().toUpperCase();
  const category = String(rawRow.category || '').trim();
  const amount = Number(rawRow.amount);
  const description = String(rawRow.description || '').trim();
  const referenceId = String(rawRow.referenceId || '').trim();

  if (!/^\d{4}-\d{2}-\d{2}$/.test(transactionDateStr)) {
    return { error: `Row ${rowNumber}: invalid transactionDate "${transactionDateStr}" (expected YYYY-MM-DD)` };
  }

  const parsedDate = new Date(`${transactionDateStr}T00:00:00.000Z`);
  if (Number.isNaN(parsedDate.getTime())) {
    return { error: `Row ${rowNumber}: unparseable date "${transactionDateStr}"` };
  }

  if (!ALLOWED_TYPES.includes(type)) {
    return { error: `Row ${rowNumber}: invalid type "${type}" (expected INCOME, EXPENSE, or REPAYMENT)` };
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    return { error: `Row ${rowNumber}: amount must be a positive number` };
  }

  if (!category || category.length < 2) {
    return { error: `Row ${rowNumber}: category must be at least 2 characters` };
  }

  if (!description) {
    return { error: `Row ${rowNumber}: description is required` };
  }

  if (!referenceId) {
    return { error: `Row ${rowNumber}: referenceId is required` };
  }

  return {
    value: {
      transactionDate: parsedDate,
      type,
      category,
      amount,
      currency: 'INR',
      description,
      referenceId,
      source: 'CSV_UPLOAD',
    },
  };
}

function parseTransactionCsv(filePath) {
  return new Promise((resolve, reject) => {
    const validRows = [];
    const rejectedRows = [];
    let headersChecked = false;
    let rowNumber = 1;

    const stream = fs.createReadStream(filePath);
    const parser = csv();

    stream
      .pipe(parser)
      .on('headers', (headers) => {
        const trimmed = headers.map((h) => h.trim());
        const missing = REQUIRED_COLUMNS.filter((col) => !trimmed.includes(col));
        headersChecked = true;
        if (missing.length > 0) {
          stream.destroy();
          parser.destroy();
          reject(
            new AppError(
              `Missing required CSV columns: ${missing.join(', ')}`,
              400,
              'INVALID_CSV_HEADERS',
              [{ requiredColumns: REQUIRED_COLUMNS, receivedColumns: trimmed }]
            )
          );
        }
      })
      .on('data', (row) => {
        rowNumber += 1;
        const result = validateRow(row, rowNumber);
        if (result.error) {
          rejectedRows.push({ rowNumber, reason: result.error });
        } else {
          validRows.push(result.value);
        }
      })
      .on('end', () => {
        if (!headersChecked) {
          return reject(
            new AppError('Uploaded CSV file is empty or unreadable', 400, 'EMPTY_CSV')
          );
        }
        return resolve({ validRows, rejectedRows });
      })
      .on('error', (err) => {
        reject(new AppError(`CSV parsing failed: ${err.message}`, 400, 'CSV_PARSE_ERROR'));
      });
  });
}

async function cleanupUploadedFile(filePath) {
  if (!filePath) return;
  try {
    await fs.promises.unlink(filePath);
  } catch {
    // Ignore cleanup errors if already removed
  }
}

module.exports = {
  REQUIRED_COLUMNS,
  parseTransactionCsv,
  cleanupUploadedFile,
};
