const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');
const { ensureOwnedBusiness } = require('../middleware/ownershipMiddleware');
const {
  parseTransactionCsv,
  cleanupUploadedFile,
} = require('../services/csvService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

function formatTransaction(doc) {
  return {
    id: doc._id.toString(),
    businessId: doc.businessId.toString(),
    transactionDate: doc.transactionDate,
    type: doc.type,
    category: doc.category,
    amount: doc.amount,
    currency: doc.currency,
    description: doc.description,
    referenceId: doc.referenceId,
    source: doc.source,
    isAnomaly: doc.isAnomaly,
    anomalyFlags: doc.anomalyFlags || [],
    createdAt: doc.createdAt,
  };
}

const listTransactions = asyncHandler(async (req, res) => {
  const {
    businessId,
    type,
    category,
    search,
    startDate,
    endDate,
    anomalyOnly,
    page = 1,
    limit = 25,
  } = req.query;

  await ensureOwnedBusiness(businessId, req.user._id);

  const filter = { businessId };
  if (type && ['INCOME', 'EXPENSE', 'REPAYMENT'].includes(type.toUpperCase())) {
    filter.type = type.toUpperCase();
  }
  if (category) {
    filter.category = { $regex: new RegExp(`^${category.trim()}$`, 'i') };
  }
  if (anomalyOnly === 'true') {
    filter.isAnomaly = true;
  }
  if (startDate || endDate) {
    filter.transactionDate = {};
    if (startDate) filter.transactionDate.$gte = new Date(startDate);
    if (endDate) filter.transactionDate.$lte = new Date(`${endDate}T23:59:59.999Z`);
  }
  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [
      { description: regex },
      { category: regex },
      { referenceId: regex },
    ];
  }

  const pageNum = Math.max(Number(page) || 1, 1);
  const limitNum = Math.min(Math.max(Number(limit) || 25, 1), 100);
  const skip = (pageNum - 1) * limitNum;

  const [items, total] = await Promise.all([
    Transaction.find(filter)
      .sort({ transactionDate: -1, createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Transaction.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      transactions: items.map(formatTransaction),
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    },
  });
});

const createTransaction = asyncHandler(async (req, res) => {
  const {
    businessId,
    transactionDate,
    type,
    category,
    amount,
    description,
    referenceId,
  } = req.body;

  await ensureOwnedBusiness(businessId, req.user._id);

  const tx = await Transaction.create({
    businessId,
    uploadedBy: req.user._id,
    transactionDate: new Date(transactionDate),
    type: type.toUpperCase(),
    category: category.trim(),
    amount: Number(amount),
    currency: 'INR',
    description: description.trim(),
    referenceId: referenceId.trim(),
    source: 'MANUAL',
  });

  res.status(201).json({
    success: true,
    data: {
      transaction: formatTransaction(tx),
    },
  });
});

const getTransactionById = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new AppError('Invalid transaction ID', 400, 'INVALID_ID');
  }

  const tx = await Transaction.findById(req.params.id);
  if (!tx) {
    throw new AppError('Transaction not found', 404, 'TRANSACTION_NOT_FOUND');
  }

  await ensureOwnedBusiness(tx.businessId, req.user._id);

  res.status(200).json({
    success: true,
    data: {
      transaction: formatTransaction(tx),
    },
  });
});

const updateTransaction = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new AppError('Invalid transaction ID', 400, 'INVALID_ID');
  }

  const tx = await Transaction.findById(req.params.id);
  if (!tx) {
    throw new AppError('Transaction not found', 404, 'TRANSACTION_NOT_FOUND');
  }

  await ensureOwnedBusiness(tx.businessId, req.user._id);

  const updatable = [
    'transactionDate',
    'type',
    'category',
    'amount',
    'description',
    'referenceId',
  ];
  for (const field of updatable) {
    if (req.body[field] !== undefined) {
      tx[field] =
        field === 'transactionDate'
          ? new Date(req.body[field])
          : field === 'amount'
          ? Number(req.body[field])
          : field === 'type'
          ? String(req.body[field]).toUpperCase()
          : req.body[field];
    }
  }

  await tx.save();

  res.status(200).json({
    success: true,
    data: {
      transaction: formatTransaction(tx),
    },
  });
});

const deleteTransaction = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new AppError('Invalid transaction ID', 400, 'INVALID_ID');
  }

  const tx = await Transaction.findById(req.params.id);
  if (!tx) {
    throw new AppError('Transaction not found', 404, 'TRANSACTION_NOT_FOUND');
  }

  await ensureOwnedBusiness(tx.businessId, req.user._id);
  await tx.deleteOne();

  res.status(200).json({
    success: true,
    data: {
      deleted: true,
      id: req.params.id,
    },
  });
});

const uploadTransactionsCsv = asyncHandler(async (req, res) => {
  const filePath = req.file?.path;
  try {
    if (!req.file) {
      throw new AppError('CSV file is required (field name: "file")', 400, 'FILE_REQUIRED');
    }

    const businessId = req.body.businessId;
    await ensureOwnedBusiness(businessId, req.user._id);

    const { validRows, rejectedRows } = await parseTransactionCsv(filePath);

    if (validRows.length === 0) {
      throw new AppError(
        'All rows in the uploaded CSV failed schema validation',
        422,
        'CSV_VALIDATION_FAILED',
        rejectedRows
      );
    }

    const docsToInsert = validRows.map((row) => ({
      ...row,
      businessId,
      uploadedBy: req.user._id,
    }));

    const inserted = await Transaction.insertMany(docsToInsert);

    res.status(201).json({
      success: true,
      data: {
        insertedCount: inserted.length,
        rejectedCount: rejectedRows.length,
        rejectedRows,
        transactionsPreview: inserted.slice(0, 5).map(formatTransaction),
      },
    });
  } finally {
    await cleanupUploadedFile(filePath);
  }
});

module.exports = {
  listTransactions,
  createTransaction,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  uploadTransactionsCsv,
};
