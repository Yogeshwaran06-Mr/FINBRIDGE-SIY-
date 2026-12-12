const express = require('express');
const { body, query } = require('express-validator');
const {
  getSummary,
  getHealth,
  getForecast,
  getAlerts,
  simulateScenario,
} = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');
const { requireDatabase } = require('../middleware/dbReadyMiddleware');
const { handleValidationErrors } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(requireDatabase, protect);

const requireBusinessQuery = [
  query('businessId')
    .isMongoId()
    .withMessage('Valid businessId query parameter is required'),
  handleValidationErrors,
];

router.get(
  '/summary',
  [
    query('businessId').isMongoId().withMessage('Valid businessId query parameter is required'),
    query('days')
      .optional()
      .isInt({ min: 1, max: 365 })
      .withMessage('days must be between 1 and 365'),
    handleValidationErrors,
  ],
  getSummary
);

router.get('/health', requireBusinessQuery, getHealth);

router.get(
  '/forecast',
  [
    query('businessId').isMongoId().withMessage('Valid businessId query parameter is required'),
    query('horizonDays')
      .optional()
      .isInt({ min: 7, max: 90 })
      .withMessage('horizonDays must be between 7 and 90'),
    handleValidationErrors,
  ],
  getForecast
);

router.get('/alerts', requireBusinessQuery, getAlerts);

router.post(
  '/simulate',
  [
    body('businessId').isMongoId().withMessage('Valid businessId is required'),
    body('incomeChangePercent')
      .optional()
      .isFloat({ min: -90, max: 200 })
      .withMessage('incomeChangePercent must be between -90 and 200'),
    body('salesChangePct')
      .optional()
      .isFloat({ min: -90, max: 200 })
      .withMessage('salesChangePct must be between -90 and 200'),
    body('expenseChangePercent')
      .optional()
      .isFloat({ min: -90, max: 200 })
      .withMessage('expenseChangePercent must be between -90 and 200'),
    body('expenseChangePct')
      .optional()
      .isFloat({ min: -90, max: 200 })
      .withMessage('expenseChangePct must be between -90 and 200'),
    body('receivableDelayDays')
      .optional()
      .isInt({ min: 0, max: 60 })
      .withMessage('receivableDelayDays must be between 0 and 60'),
    body('paymentDelayDays')
      .optional()
      .isInt({ min: 0, max: 60 })
      .withMessage('paymentDelayDays must be between 0 and 60'),
    body('additionalMonthlyEmi')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('additionalMonthlyEmi must be >= 0'),
    body('newEmi')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('newEmi must be >= 0'),
    handleValidationErrors,
  ],
  simulateScenario
);

module.exports = router;
