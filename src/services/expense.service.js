const repository = require('../repositories/expense.repository');
const { createExpense } = require('../models/expense.model');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

const SORTABLE_FIELDS = ['date', 'amount'];
const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

function matchesCategory(expense, category) {
  return expense.category.trim().toLowerCase() === category.trim().toLowerCase();
}

function sortExpenses(expenses, sort, order) {
  if (!SORTABLE_FIELDS.includes(sort)) return expenses;
  const direction = order === 'desc' ? -1 : 1;
  return [...expenses].sort((a, b) => {
    if (sort === 'amount') return (a.amount - b.amount) * direction;
    return (new Date(a.date) - new Date(b.date)) * direction;
  });
}

function paginate(expenses, page = DEFAULT_PAGE, limit = DEFAULT_LIMIT) {
  const totalItems = expenses.length;
  const totalPages = Math.max(Math.ceil(totalItems / limit), 1);
  const start = (page - 1) * limit;
  const items = expenses.slice(start, start + limit);
  return { items, pagination: { page, limit, totalItems, totalPages } };
}

function roundCurrency(value) {
  return Math.round(value * 100) / 100;
}

async function createNewExpense(payload) {
  const expense = createExpense(payload);
  const created = await repository.insert(expense);
  logger.info('Expense created', { id: created.id });
  return created;
}

async function listExpenses({ category, sort, order, page = DEFAULT_PAGE, limit = DEFAULT_LIMIT }) {
  let expenses = await repository.findAll();
  if (category) expenses = expenses.filter((expense) => matchesCategory(expense, category));
  expenses = sortExpenses(expenses, sort, order);
  return paginate(expenses, page, limit);
}

async function searchExpenses(term) {
  const expenses = await repository.findAll();
  const needle = term.toLowerCase();
  return expenses.filter(
    (expense) =>
      expense.title.toLowerCase().includes(needle) || expense.category.toLowerCase().includes(needle)
  );
}

async function getSummary(category) {
  const expenses = await repository.findAll();

  if (category) {
    const filtered = expenses.filter((expense) => matchesCategory(expense, category));
    const total = roundCurrency(filtered.reduce((sum, expense) => sum + expense.amount, 0));
    return { category, total };
  }

  const total = roundCurrency(expenses.reduce((sum, expense) => sum + expense.amount, 0));
  return { total, count: expenses.length };
}

async function getMonthlySummary(year, month) {
  const expenses = await repository.findAll();
  const monthKey = `${year}-${String(month).padStart(2, '0')}`;
  const monthlyExpenses = expenses.filter((expense) => expense.date.startsWith(monthKey));

  const categories = {};
  let total = 0;
  for (const expense of monthlyExpenses) {
    total += expense.amount;
    categories[expense.category] = roundCurrency((categories[expense.category] || 0) + expense.amount);
  }

  return { month: monthKey, total: roundCurrency(total), count: monthlyExpenses.length, categories };
}

async function deleteExpense(id) {
  const removed = await repository.removeById(id);
  if (!removed) {
    throw ApiError.notFound('Expense not found');
  }
  logger.info('Expense deleted', { id });
  return removed;
}

module.exports = {
  createNewExpense,
  listExpenses,
  searchExpenses,
  getSummary,
  getMonthlySummary,
  deleteExpense,
};
