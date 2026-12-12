const { isDBConnected } = require('../config/db');
const AppError = require('../utils/AppError');

function requireDatabase(req, res, next) {
  if (!isDBConnected()) {
    return next(
      new AppError(
        'MongoDB is not connected. Configure MONGODB_URI in server/.env and ensure MongoDB is running.',
        503,
        'DATABASE_UNAVAILABLE'
      )
    );
  }
  return next();
}

module.exports = { requireDatabase };
