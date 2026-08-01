const request = require('supertest');
const { configureTestStorage, resetStorage, cleanupStorage } = require('./setupStorage');

const storagePath = configureTestStorage('test-expense.json');
const app = require('../src/app');

describe('Expense creation and listing', () => {
  beforeEach(() => resetStorage(storagePath));
  afterAll(() => cleanupStorage(storagePath));

  const validExpense = { title: 'Lunch', amount: 250, category: 'Food', date: '2026-08-01' };

  test('creates an expense with a valid payload', async () => {
    const res = await request(app).post('/api/v1/expenses').send(validExpense);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toMatchObject(validExpense);
    expect(res.body.data.id).toBeDefined();
  });

  test('rejects a payload with a missing title', async () => {
    const res = await request(app)
      .post('/api/v1/expenses')
      .send({ ...validExpense, title: '' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toBe('VALIDATION_ERROR');
  });

  test('rejects a payload with a non-positive amount', async () => {
    const res = await request(app)
      .post('/api/v1/expenses')
      .send({ ...validExpense, amount: 0 });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('VALIDATION_ERROR');
  });

  test('rejects a payload with an invalid date', async () => {
    const res = await request(app)
      .post('/api/v1/expenses')
      .send({ ...validExpense, date: 'not-a-date' });

    expect(res.status).toBe(400);
  });

  test('rejects a payload missing category', async () => {
    const { category, ...payload } = validExpense;
    const res = await request(app).post('/api/v1/expenses').send(payload);

    expect(res.status).toBe(400);
  });

  test('lists all expenses', async () => {
    await request(app).post('/api/v1/expenses').send(validExpense);
    await request(app)
      .post('/api/v1/expenses')
      .send({ ...validExpense, title: 'Taxi', category: 'Travel', amount: 100 });

    const res = await request(app).get('/api/v1/expenses');

    expect(res.status).toBe(200);
    expect(res.body.data.items).toHaveLength(2);
    expect(res.body.data.pagination.totalItems).toBe(2);
  });

  test('filters expenses by category', async () => {
    await request(app).post('/api/v1/expenses').send(validExpense);
    await request(app)
      .post('/api/v1/expenses')
      .send({ ...validExpense, title: 'Taxi', category: 'Travel', amount: 100 });

    const res = await request(app).get('/api/v1/expenses').query({ category: 'Food' });

    expect(res.status).toBe(200);
    expect(res.body.data.items).toHaveLength(1);
    expect(res.body.data.items[0].category).toBe('Food');
  });

  test('sorts expenses by amount descending', async () => {
    await request(app)
      .post('/api/v1/expenses')
      .send({ ...validExpense, amount: 100 });
    await request(app)
      .post('/api/v1/expenses')
      .send({ ...validExpense, amount: 500 });

    const res = await request(app).get('/api/v1/expenses').query({ sort: 'amount', order: 'desc' });

    expect(res.body.data.items[0].amount).toBe(500);
    expect(res.body.data.items[1].amount).toBe(100);
  });

  test('paginates results', async () => {
    for (let i = 0; i < 15; i += 1) {
      // eslint-disable-next-line no-await-in-loop
      await request(app)
        .post('/api/v1/expenses')
        .send({ ...validExpense, title: `Expense ${i}` });
    }

    const res = await request(app).get('/api/v1/expenses').query({ page: 2, limit: 10 });

    expect(res.body.data.items).toHaveLength(5);
    expect(res.body.data.pagination).toEqual({ page: 2, limit: 10, totalItems: 15, totalPages: 2 });
  });

  test('rejects an invalid sort field', async () => {
    const res = await request(app).get('/api/v1/expenses').query({ sort: 'invalid' });
    expect(res.status).toBe(400);
  });
});
