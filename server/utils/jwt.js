const jwt = require('jsonwebtoken');
const config = require('../config/env');
const AppError = require('./AppError');

function getJwtSecret() {
  if (!config.jwtSecret) {
    throw new AppError(
      'JWT_SECRET is not configured in server/.env',
      500,
      'SERVER_CONFIG_ERROR'
    );
  }
  return config.jwtSecret;
}

function signToken(payload) {
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: config.jwtExpiresIn,
  });
}

function verifyToken(token) {
  return jwt.verify(token, getJwtSecret());
}

module.exports = { signToken, verifyToken };
