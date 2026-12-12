const app = require('./app');
const { connectDB } = require('./config/db');
const config = require('./config/env');

async function startServer() {
  await connectDB();

  const server = app.listen(config.port, () => {
    console.log(
      `[SERVER] FinBridge SIY API listening on http://localhost:${config.port} (${config.nodeEnv})`
    );
  });

  const shutdown = () => {
    console.log('[SERVER] Shutting down gracefully...');
    server.close(() => process.exit(0));
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer();
