const config = require('../config/config');
const fileStorage = require('../utils/fileStorage');

// Thin persistence layer. Holds no business logic - that belongs in the service.

async function readExpenses() {
  return fileStorage.readJSON(config.storageFilePath, []);
}

async function writeExpenses(expenses) {
  return fileStorage.writeJSON(config.storageFilePath, expenses);
}

async function findAll() {
  return readExpenses();
}

async function insert(expense) {
  const expenses = await readExpenses();
  expenses.push(expense);
  await writeExpenses(expenses);
  return expense;
}

async function removeById(id) {
  const expenses = await readExpenses();
  const index = expenses.findIndex((expense) => expense.id === id);
  if (index === -1) return null;
  const [removed] = expenses.splice(index, 1);
  await writeExpenses(expenses);
  return removed;
}

module.exports = { readExpenses, writeExpenses, findAll, insert, removeById };
