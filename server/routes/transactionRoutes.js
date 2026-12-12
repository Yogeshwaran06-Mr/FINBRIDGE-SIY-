const express = require('express');
const { body, query } = require('express-validator');
const {
  listTransactions,
  createTransaction,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  uploadTransactionsCsv,
} = require('../controllers/transactionController');
const { protect } = require('../middleware/authMiddleware');
const { requireDatabase } = require('../middleware/dbReadyMiddleware');
const { uploadCsvMiddleware } = require('../middleware/uploadMiddleware');
const { handleValidationErrors } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(requireDatabase, protect);

const TX_TYPES = ['INCOME', 'EXPENSE', 'REPAYMENT'];

router.get(
  '/',
  [
    query('businessId').isMongoId().withMessage('Valid businessId query parameter is required'),
    query('type').optional().isIn(TX_TYPES).withMessage('Invalid transaction type'),
    query('startDate').optional().isISO8601().withMessage('startDate must be valid ISO date'),
    query('endDate').optional().isISO8601().withMessage('endDate must be valid ISO date'),
  ],
  handleValidationErrors,
  listTransactions
);

router.post(
  '/',
  [
    body('businessId').isMongoId().withMessage('Valid businessId is required'),
    body('transactionDate')
      .isISO8601()
      .withMessage('Valid transactionDate (YYYY-MM-DD) is required'),
    body('type')
      .trim()
      .toUpperCase()
      .isIn(TX_TYPES)
      .withMessage(`type must be one of: ${TX_TYPES.join(', ')}`),
    body('category')
      .trim()
      .isLength({ min: 2, max: 60 })
      .withMessage('category must be 2 to 60 characters'),
    body('amount')
      .isFloat({ gt: 0 })
      .withMessage('amount must be a number greater than 0'),
    body('description')
      .trim()
      .isLength({ min: 1, max: 250 })
      .withMessage('description is required (max 250 chars)'),
    body('referenceId')
      .trim()
      .isLength({ min: 1, max: 80 })
      .withMessage('referenceId is required (max 80 chars)'),
  ],
  handleValidationErrors,
  createTransaction
);

// Must appear before '/:id'
router.post('/upload', uploadCsvMiddleware.single('file'), uploadTransactionsCsv);

router.get('/:id', getTransactionById);

router.put(
  '/:id',
  [
    body('transactionDate')
      .optional()
      .isISO8601()
      .withMessage('Valid transactionDate (YYYY-MM-DD) is required'),
    body('type')
      .optional()
      .trim()
      .toUpperCase()
      .isIn(TX_TYPES)
      .withMessage(`type must be one of: ${TX_TYPES.join(', ')}`),
    body('category')
      .optional()
      .trim()
      .isLength({ min: 2, max: 60 })
      .withMessage('category must be 2 to 60 characters'),
    body('amount')
      .optional()
      .isFloat({ gt: 0 })
      .withMessage('amount must be greater than 0'),
    body('description')
      .optional()
      .trim()
      .isLength({ min: 1, max: 250 })
      .withMessage('description cannot exceed 250 chars'),
    body('referenceId')
      .optional()
      .trim()
      .isLength({ min: 1, max: 80 })
      .withMessage('referenceId cannot exceed 80 chars'),
  ],
  handleValidationErrors,
  updateTransaction
);

router.delete('/:id', deleteTransaction);

module.exports = router;
