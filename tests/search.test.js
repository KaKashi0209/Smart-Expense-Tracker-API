const request = require('supertest');
const { configureTestStorage, resetStorage, cleanupStorage } = require('./setupStorage');

const storagePath = configureTestStorage('test-search.json');
const app = require('../src/app');

describe('Expense search', () => {
  beforeEach(async () => {
    resetStorage(storagePath);
    await request(app)
      .post('/api/v1/expenses')
      .send({ title: 'Lunch at cafe', amount: 250, category: 'Food', date: '2026-08-01' });
    await request(app)
      .post('/api/v1/expenses')
      .send({ title: 'Taxi ride', amount: 100, category: 'Travel', date: '2026-08-02' });
  });
  afterAll(() => cleanupStorage(storagePath));

  test('finds expenses by title, case-insensitive', async () => {
    const res = await request(app).get('/api/v1/expenses/search').query({ q: 'lunch' });

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].title).toBe('Lunch at cafe');
  });

  test('finds expenses by category, case-insensitive', async () => {
    const res = await request(app).get('/api/v1/expenses/search').query({ q: 'TRAVEL' });

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].category).toBe('Travel');
  });

  test('returns an empty array when nothing matches', async () => {
    const res = await request(app).get('/api/v1/expenses/search').query({ q: 'nonexistent' });

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(0);
  });

  test('rejects a search request without the q parameter', async () => {
    const res = await request(app).get('/api/v1/expenses/search');

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('VALIDATION_ERROR');
  });
});
