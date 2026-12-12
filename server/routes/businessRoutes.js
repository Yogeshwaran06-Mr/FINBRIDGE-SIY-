const express = require('express');
const { body } = require('express-validator');
const {
  listBusinesses,
  createBusiness,
  getBusinessById,
  updateBusiness,
} = require('../controllers/businessController');
const { protect } = require('../middleware/authMiddleware');
const { requireDatabase } = require('../middleware/dbReadyMiddleware');
const { handleValidationErrors } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(requireDatabase, protect);

const BUSINESS_TYPES = ['RETAIL', 'WHOLESALE', 'MANUFACTURING', 'SERVICES', 'OTHER'];

router.get('/', listBusinesses);

router.post(
  '/',
  [
    body('businessName')
      .trim()
      .isLength({ min: 2, max: 120 })
      .withMessage('Business name must be between 2 and 120 characters'),
    body('businessType')
      .optional()
      .isIn(BUSINESS_TYPES)
      .withMessage(`businessType must be one of: ${BUSINESS_TYPES.join(', ')}`),
    body('monthlyFixedObligations')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('monthlyFixedObligations must be >= 0'),
    body('cashReserveBalance')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('cashReserveBalance must be >= 0'),
    body('activeLoanCount')
      .optional()
      .isInt({ min: 0 })
      .withMessage('activeLoanCount must be a non-negative integer'),
  ],
  handleValidationErrors,
  createBusiness
);

router.get('/:id', getBusinessById);

router.put(
  '/:id',
  [
    body('businessName')
      .optional()
      .trim()
      .isLength({ min: 2, max: 120 })
      .withMessage('Business name must be between 2 and 120 characters'),
    body('businessType')
      .optional()
      .isIn(BUSINESS_TYPES)
      .withMessage(`businessType must be one of: ${BUSINESS_TYPES.join(', ')}`),
    body('monthlyFixedObligations')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('monthlyFixedObligations must be >= 0'),
    body('cashReserveBalance')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('cashReserveBalance must be >= 0'),
    body('activeLoanCount')
      .optional()
      .isInt({ min: 0 })
      .withMessage('activeLoanCount must be a non-negative integer'),
  ],
  handleValidationErrors,
  updateBusiness
);

module.exports = router;
