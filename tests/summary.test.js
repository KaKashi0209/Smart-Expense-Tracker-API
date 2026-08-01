const request = require('supertest');
const { configureTestStorage, resetStorage, cleanupStorage } = require('./setupStorage');

const storagePath = configureTestStorage('test-summary.json');
const app = require('../src/app');

describe('Expense summary', () => {
  beforeEach(async () => {
    resetStorage(storagePath);
    await request(app)
      .post('/api/v1/expenses')
      .send({ title: 'Lunch', amount: 1500, category: 'Food', date: '2026-08-05' });
    await request(app)
      .post('/api/v1/expenses')
      .send({ title: 'Cab', amount: 1200, category: 'Travel', date: '2026-08-10' });
    await request(app)
      .post('/api/v1/expenses')
      .send({ title: 'Shoes', amount: 800, category: 'Shopping', date: '2026-08-15' });
    await request(app)
      .post('/api/v1/expenses')
      .send({ title: 'Old dinner', amount: 300, category: 'Food', date: '2026-07-20' });
  });
  afterAll(() => cleanupStorage(storagePath));

  test('returns the overall summary', async () => {
    const res = await request(app).get('/api/v1/expenses/summary');

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ total: 3800, count: 4 });
  });

  test('returns the summary filtered by category', async () => {
    const res = await request(app).get('/api/v1/expenses/summary').query({ category: 'Food' });

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ category: 'Food', total: 1800 });
  });

  test('returns the monthly summary', async () => {
    const res = await request(app)
      .get('/api/v1/expenses/summary/monthly')
      .query({ year: 2026, month: 8 });

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({
      month: '2026-08',
      total: 3500,
      count: 3,
      categories: { Food: 1500, Travel: 1200, Shopping: 800 },
    });
  });

  test('rejects a monthly summary request with a missing year', async () => {
    const res = await request(app).get('/api/v1/expenses/summary/monthly').query({ month: 8 });
    expect(res.status).toBe(400);
  });

  test('rejects a monthly summary request with an invalid month', async () => {
    const res = await request(app)
      .get('/api/v1/expenses/summary/monthly')
      .query({ year: 2026, month: 13 });

    expect(res.status).toBe(400);
  });
});
