const service = require('../services/expense.service');
const ApiResponse = require('../utils/ApiResponse');

// Controllers stay thin - they translate HTTP <-> service calls only.

async function createExpense(req, res) {
  const expense = await service.createNewExpense(req.body);
  ApiResponse.send(res, 201, 'Expense created successfully', expense);
}

async function getExpenses(req, res) {
  const { category, sort, order, page, limit } = req.query;
  const result = await service.listExpenses({
    category,
    sort,
    order,
    page: page !== undefined ? Number(page) : undefined,
    limit: limit !== undefined ? Number(limit) : undefined,
  });
  ApiResponse.send(res, 200, 'Expenses fetched successfully', result);
}

async function searchExpenses(req, res) {
  const results = await service.searchExpenses(req.query.q.trim());
  ApiResponse.send(res, 200, 'Search results fetched successfully', results);
}

async function getSummary(req, res) {
  const category = req.query.category ? req.query.category.trim() : undefined;
  const summary = await service.getSummary(category);
  ApiResponse.send(res, 200, 'Summary fetched successfully', summary);
}

async function getMonthlySummary(req, res) {
  const { year, month } = req.query;
  const summary = await service.getMonthlySummary(Number(year), Number(month));
  ApiResponse.send(res, 200, 'Monthly summary fetched successfully', summary);
}

async function deleteExpense(req, res) {
  await service.deleteExpense(req.params.id);
  res.status(204).send();
}

module.exports = {
  createExpense,
  getExpenses,
  searchExpenses,
  getSummary,
  getMonthlySummary,
  deleteExpense,
};
