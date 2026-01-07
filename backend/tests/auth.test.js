/**
 * Basic integration tests for auth endpoints.
 * - register -> 201
 * - login    -> 200 and sets cookies
 * - refresh  -> 200 (uses agent to persist cookies)
 *
 * Note: tests expect a running MongoDB pointed by MONGODB_URI env var.
 * Run with: NODE_ENV=test npm test
 */

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const User = require('../src/models/User');

describe('Auth endpoints', () => {
  const agent = request.agent(app);
  const unique = Date.now();
  const testUser = {
    email: `test${unique}@example.com`,
    username: `testuser${unique}`,
    password: 'strongpassword123',
  };

  beforeAll(async () => {
    // Ensure using test DB if provided
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      throw new Error('MONGODB_URI must be set for tests');
    }
    // connect if not already connected
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(uri, { dbName: `ecommerce_test_${unique}` });
    }
  }, 20000);

  afterAll(async () => {
    // cleanup created users
    try {
      await User.deleteMany({ email: new RegExp(`test${unique}@`) });
    } catch (e) {
      // ignore
    }
    await mongoose.disconnect();
  });

  test('register -> login -> refresh flow', async () => {
    // Register
    const reg = await agent.post('/api/auth/register').send(testUser).expect(201);
    expect(reg.body).toHaveProperty('message', 'User registered');
    expect(reg.body.user).toHaveProperty('email', testUser.email);

    // Login
    const login = await agent.post('/api/auth/login').send({
      email: testUser.email,
      password: testUser.password,
    }).expect(200);
    expect(login.body).toHaveProperty('message', 'Logged in');
    expect(login.body.user).toHaveProperty('email', testUser.email);
    // Cookies should be set
    const setCookie = login.headers['set-cookie'];
    expect(Array.isArray(setCookie)).toBe(true);
    // Should contain token and refreshToken cookies
    const cookiesCombined = setCookie.join(';');
    expect(cookiesCombined).toMatch(/token/);
    expect(cookiesCombined).toMatch(/refreshToken/);

    // Refresh (agent will send cookies automatically)
    const ref = await agent.post('/api/auth/refresh').expect(200);
    expect(ref.body).toHaveProperty('message', 'Token refreshed');

    // Logout
    const out = await agent.post('/api/auth/logout').expect(200);
    expect(out.body).toHaveProperty('message', 'Logged out');
  }, 30000);
});