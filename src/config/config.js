require('dotenv').config();
const path = require('path');

const config = Object.freeze({
  port: Number(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  apiPrefix: process.env.API_PREFIX || '/api/v1',
  storageFilePath: path.resolve(
    process.cwd(),
    process.env.STORAGE_FILE_PATH || 'storage/expenses.json'
  ),
});

module.exports = config;
