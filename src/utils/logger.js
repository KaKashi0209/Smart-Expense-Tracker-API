const LEVELS = { INFO: 'INFO', WARN: 'WARN', ERROR: 'ERROR' };

function log(level, message, meta = {}) {
  const entry = { timestamp: new Date().toISOString(), level, message, ...meta };
  const line = JSON.stringify(entry);
  if (level === LEVELS.ERROR) {
    console.error(line);
  } else {
    console.log(line);
  }
}

const logger = {
  info: (message, meta) => log(LEVELS.INFO, message, meta),
  warn: (message, meta) => log(LEVELS.WARN, message, meta),
  error: (message, meta) => log(LEVELS.ERROR, message, meta),
  stream: {
    write: (message) => log(LEVELS.INFO, message.trim()),
  },
};

module.exports = logger;
