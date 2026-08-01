const { v4: uuidv4 } = require('uuid');

function createExpense({ title, amount, category, date }) {
  return {
    id: uuidv4(),
    title: title.trim(),
    amount: Number(amount),
    category: category.trim(),
    date,
  };
}

module.exports = { createExpense };
