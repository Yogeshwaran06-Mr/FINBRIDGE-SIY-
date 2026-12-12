const mongoose = require('mongoose');
const { connectDB } = require('../config/db');

async function verifyAtlasConnection() {
  console.log('[DB TEST] Checking MongoDB connection using server/.env...');
  const result = await connectDB();

  if (!result.connected) {
    console.error(`[DB TEST] Connection failed (${result.reason}).`);
    process.exitCode = 1;
    return;
  }

  try {
    await mongoose.connection.db.admin().command({ ping: 1 });
    console.log('[DB TEST] Ping succeeded. Database connection is healthy.');
  } finally {
    await mongoose.disconnect();
  }
}

verifyAtlasConnection();
