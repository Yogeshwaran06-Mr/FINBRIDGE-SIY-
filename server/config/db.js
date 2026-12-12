const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

let listenersRegistered = false;

function sanitizeErrorMessage(message = '') {
  // Never leak credentials if a connection string appears in an error message
  return String(message).replace(/mongodb(\+srv)?:\/\/[^@\s]+@/gi, 'mongodb$1://<redacted>@');
}

function normalizeMongoUri(rawUri) {
  const trimmed = String(rawUri).trim();
  const qIdx = trimmed.indexOf('?');
  if (qIdx === -1) return trimmed;

  // Preserve scheme, credentials, host, and database path untouched
  const baseUri = trimmed.slice(0, qIdx);
  const queryString = trimmed.slice(qIdx + 1);
  const keptParams = [];
  let removedCompressors = false;

  for (const part of queryString.split('&')) {
    if (!part) continue;
    const eqIdx = part.indexOf('=');
    const rawKey = eqIdx === -1 ? part : part.slice(0, eqIdx);
    const rawVal = eqIdx === -1 ? '' : part.slice(eqIdx + 1);
    const cleanKey = rawKey.trim();
    const cleanVal = rawVal.trim();

    if (!cleanKey) continue;
    if (cleanKey.toLowerCase() === 'compressors') {
      removedCompressors = true;
      continue;
    }

    keptParams.push(eqIdx === -1 ? cleanKey : `${cleanKey}=${cleanVal}`);
  }

  if (removedCompressors) {
    console.info('[DB] Removed unsupported/unnecessary "compressors" URI option.');
  }

  return keptParams.length > 0 ? `${baseUri}?${keptParams.join('&')}` : baseUri;
}

function registerConnectionListeners() {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on('error', (err) => {
    console.error(`[DB] MongoDB runtime error: ${sanitizeErrorMessage(err.message)}`);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[DB] MongoDB connection disconnected.');
  });
}

async function connectDB(uri = process.env.MONGODB_URI) {
  if (!uri || !String(uri).trim()) {
    console.warn(
      '[DB] MONGODB_URI is not configured in server/.env. Copy server/.env.example to server/.env and set your MongoDB Atlas connection string.'
    );
    return { connected: false, reason: 'MONGODB_URI_MISSING' };
  }

  registerConnectionListeners();

  try {
    mongoose.set('strictQuery', true);
    const cleanUri = normalizeMongoUri(uri);
    const conn = await mongoose.connect(cleanUri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(
      `[DB] MongoDB connected successfully: ${conn.connection.host}/${conn.connection.name}`
    );
    return {
      connected: true,
      host: conn.connection.host,
      database: conn.connection.name,
    };
  } catch (error) {
    const safeReason = sanitizeErrorMessage(error.message);
    console.error(`[DB] MongoDB connection failed: ${safeReason}`);
    console.warn(
      '[DB] Server will continue running without database persistence. Check Atlas IP whitelist, credentials, and MONGODB_URI in server/.env.'
    );
    return { connected: false, reason: safeReason };
  }
}

function isDBConnected() {
  return mongoose.connection.readyState === 1;
}

module.exports = { connectDB, isDBConnected };
