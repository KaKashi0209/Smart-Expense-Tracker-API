const { Router } = require('express');
const controller = require('../controllers/expense.controller');
const validate = require('../middlewares/validation.middleware');
const {
  createExpenseValidator,
  listExpensesValidator,
  searchExpenseValidator,
  summaryValidator,
  monthlySummaryValidator,
  deleteExpenseValidator,
} = require('../validators/expense.validator');

const router = Router();

router.post('/', validate(createExpenseValidator), controller.createExpense);
router.get('/', validate(listExpensesValidator), controller.getExpenses);
router.get('/search', validate(searchExpenseValidator), controller.searchExpenses);
router.get('/summary/monthly', validate(monthlySummaryValidator), controller.getMonthlySummary);
router.get('/summary', validate(summaryValidator), controller.getSummary);
router.delete('/:id', validate(deleteExpenseValidator), controller.deleteExpense);

module.exports = router;
