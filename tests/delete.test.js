const request = require('supertest');
const { configureTestStorage, resetStorage, cleanupStorage } = require('./setupStorage');

const storagePath = configureTestStorage('test-delete.json');
const app = require('../src/app');

describe('Expense deletion', () => {
  beforeEach(() => resetStorage(storagePath));
  afterAll(() => cleanupStorage(storagePath));

  test('deletes an existing expense', async () => {
    const createRes = await request(app)
      .post('/api/v1/expenses')
      .send({ title: 'Lunch', amount: 250, category: 'Food', date: '2026-08-01' });
    const { id } = createRes.body.data;

    const deleteRes = await request(app).delete(`/api/v1/expenses/${id}`);
    expect(deleteRes.status).toBe(204);
    expect(deleteRes.body).toEqual({});

    const listRes = await request(app).get('/api/v1/expenses');
    expect(listRes.body.data.items).toHaveLength(0);
  });

  test('returns 404 for a non-existent id', async () => {
    const res = await request(app).delete('/api/v1/expenses/123e4567-e89b-12d3-a456-426614174000');

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toBe('RESOURCE_NOT_FOUND');
  });

  test('returns 400 for a malformed id', async () => {
    const res = await request(app).delete('/api/v1/expenses/not-a-uuid');

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('VALIDATION_ERROR');
  });
});
