const app = require('./app');
const config = require('./config/config');
const logger = require('./utils/logger');

const server = app.listen(config.port, () => {
  logger.info(`Server started on port ${config.port}`, { env: config.nodeEnv });
});

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled promise rejection', { reason: reason instanceof Error ? reason.message : reason });
  server.close(() => process.exit(1));
});

module.exports = server;
