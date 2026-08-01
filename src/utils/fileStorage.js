const fs = require('fs/promises');
const path = require('path');

/**
 * Generic JSON file persistence helper. Not domain-specific, so any
 * repository can reuse it for its own storage file.
 */

const writeQueues = new Map();

// Serializes writes per file path so concurrent requests never interleave.
function enqueueWrite(filePath, task) {
  const previous = writeQueues.get(filePath) || Promise.resolve();
  const next = previous.then(task, task);
  writeQueues.set(filePath, next.catch(() => {}));
  return next;
}

async function ensureFile(filePath, defaultValue) {
  try {
    await fs.access(filePath);
  } catch {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(defaultValue, null, 2), 'utf-8');
  }
}

async function readJSON(filePath, defaultValue = []) {
  await ensureFile(filePath, defaultValue);
  const raw = await fs.readFile(filePath, 'utf-8');
  return raw.trim() ? JSON.parse(raw) : defaultValue;
}

async function writeJSON(filePath, data) {
  return enqueueWrite(filePath, async () => {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    const tempFilePath = path.join(path.dirname(filePath), `.${path.basename(filePath)}.${process.pid}.${Math.random().toString(36).slice(2)}.tmp`);
    await fs.writeFile(tempFilePath, JSON.stringify(data, null, 2), 'utf-8');
    await fs.rename(tempFilePath, filePath);
  });
}

module.exports = { readJSON, writeJSON };
