const path = require('path');
const fs = require('fs');

// Gives each test file its own isolated storage file so parallel/independent
// test runs never clash on shared state.
function configureTestStorage(fileName) {
  const storagePath = path.join(__dirname, '../storage', fileName);
  process.env.STORAGE_FILE_PATH = storagePath;
  process.env.NODE_ENV = 'test';
  return storagePath;
}

function resetStorage(storagePath) {
  fs.mkdirSync(path.dirname(storagePath), { recursive: true });
  fs.writeFileSync(storagePath, '[]', 'utf-8');
}

function cleanupStorage(storagePath) {
  if (fs.existsSync(storagePath)) fs.rmSync(storagePath);
}

module.exports = { configureTestStorage, resetStorage, cleanupStorage };
