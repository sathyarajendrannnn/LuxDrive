const request = require('supertest');
const app = require('../src/index');

describe('Cars routes', () => {
  test('GET /api/cars returns array', async () => {
    const res = await request(app).get('/api/cars');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  }, 10000);
});