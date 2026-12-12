const express = require('express');
const { body } = require('express-validator');
const { register, login, getProfile } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { requireDatabase } = require('../middleware/dbReadyMiddleware');
const { handleValidationErrors } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(requireDatabase);

router.post(
  '/register',
  [
    body('fullName')
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Full name must be between 2 and 100 characters'),
    body('email').trim().isEmail().withMessage('Valid email address is required'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters long'),
    body('phone')
      .optional({ values: 'falsy' })
      .matches(/^[0-9+\-\s]{10,15}$/)
      .withMessage('Phone number must be 10 to 15 digits'),
  ],
  handleValidationErrors,
  register
);

router.post(
  '/login',
  [
    body('email').trim().isEmail().withMessage('Valid email address is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  handleValidationErrors,
  login
);

router.get('/profile', protect, getProfile);

module.exports = router;
