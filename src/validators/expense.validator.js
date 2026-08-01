const { body, query, param } = require('express-validator');

const createExpenseValidator = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('amount')
    .notEmpty()
    .withMessage('Amount is required')
    .bail()
    .isFloat({ gt: 0 })
    .withMessage('Amount must be a number greater than 0'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('date').isISO8601().withMessage('Date must be a valid ISO 8601 date'),
];

// Note: query-string sanitizers (trim/toInt) are intentionally not used here.
// Express 5 exposes req.query as a read-only getter that re-parses the raw
// query string on every access, so sanitizer mutations don't persist through
// to the controller. These chains validate only; numeric/string normalization
// of query values happens explicitly where the value is consumed.
const listExpensesValidator = [
  query('category').optional().notEmpty().withMessage('Category cannot be empty'),
  query('sort').optional().isIn(['date', 'amount']).withMessage('Sort must be "date" or "amount"'),
  query('order').optional().isIn(['asc', 'desc']).withMessage('Order must be "asc" or "desc"'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
];

const searchExpenseValidator = [
  query('q').notEmpty().withMessage('Search query "q" is required'),
];

const summaryValidator = [
  query('category').optional().notEmpty().withMessage('Category cannot be empty'),
];

const monthlySummaryValidator = [
  query('year')
    .notEmpty()
    .withMessage('Year is required')
    .bail()
    .isInt({ min: 1970, max: 9999 })
    .withMessage('Year must be a valid 4-digit year'),
  query('month')
    .notEmpty()
    .withMessage('Month is required')
    .bail()
    .isInt({ min: 1, max: 12 })
    .withMessage('Month must be between 1 and 12'),
];

const deleteExpenseValidator = [param('id').isUUID().withMessage('Expense id must be a valid UUID')];

module.exports = {
  createExpenseValidator,
  listExpensesValidator,
  searchExpenseValidator,
  summaryValidator,
  monthlySummaryValidator,
  deleteExpenseValidator,
};
