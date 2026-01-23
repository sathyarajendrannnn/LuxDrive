const request = require('supertest');
const app = require('../src/index');

describe('Auth routes', () => {
  test('GET /health', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('ok', true);
  }, 10000);

  test('POST /api/auth/login with wrong creds returns 400', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'nope@x.com', password: 'wrong' });
    expect(res.statusCode).toBe(400);
  }, 10000);
});