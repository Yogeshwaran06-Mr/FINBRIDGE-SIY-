const mongoose = require('mongoose');
const Business = require('../models/Business');
const AppError = require('../utils/AppError');

async function ensureOwnedBusiness(businessId, userId) {
  if (!businessId || !mongoose.Types.ObjectId.isValid(businessId)) {
    throw new AppError('Valid businessId is required', 400, 'INVALID_BUSINESS_ID');
  }

  const business = await Business.findById(businessId);
  if (!business) {
    throw new AppError('Business not found', 404, 'BUSINESS_NOT_FOUND');
  }

  if (business.ownerId.toString() !== userId.toString()) {
    throw new AppError(
      'You do not have permission to access this business',
      403,
      'FORBIDDEN'
    );
  }

  return business;
}

module.exports = { ensureOwnedBusiness };
