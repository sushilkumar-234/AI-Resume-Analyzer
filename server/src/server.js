import app from './app.js';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { logger } from './utils/logger.js';

async function start() {
  await connectDB();

  const server = app.listen(env.port, () => {
    logger.info(`API running on http://localhost:${env.port}`);
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      logger.error(`Port ${env.port} is already in use. Check the existing backend before starting another instance.`);
    } else {
      logger.error(`Backend startup error: ${error.message}`);
    }
    process.exitCode = 1;
  });

  const shutdown = () => {
    logger.info('Shutting down backend...');
    server.close(() => process.exit(0));
  };

  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

start().catch((error) => {
  logger.error(`Backend could not start: ${error.message}`);
  process.exit(1);
});
