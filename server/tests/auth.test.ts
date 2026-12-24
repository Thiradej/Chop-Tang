import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { PASSWORD, loginAs, sessionCookie } from './helpers.js';

const email = 'a@example.com';

describe('POST /api/auth/register', () => {
  it('creates the user without returning the password', async () => {
    const res = await request(app).post('/api/auth/register').send({ email, password: PASSWORD, name: 'A' });

    expect(res.status).toBe(201);
    // Exact match: any extra field, such as password or passwordHash, fails the test
    expect(res.body).toEqual({ id: expect.any(Number), email, name: 'A' });
  });

  it('rejects an email that is already registered', async () => {
    await loginAs(email);
    const res = await request(app).post('/api/auth/register').send({ email, password: PASSWORD });

    expect(res.status).toBe(409);
  });
});

describe('POST /api/auth/login', () => {
  it('rejects a wrong password', async () => {
    await loginAs(email);
    const res = await request(app).post('/api/auth/login').send({ email, password: 'wrong-password' });

    expect(res.status).toBe(401);
    expect(sessionCookie(res)).toBeUndefined();
  });

  it('starts a working session with the right password', async () => {
    await request(app).post('/api/auth/register').send({ email, password: PASSWORD }).expect(201);
    const res = await request(app).post('/api/auth/login').send({ email, password: PASSWORD });

    expect(res.status).toBe(200);
    expect(res.get('Set-Cookie')?.[0]).toMatch(/^ct_session=[^;]+;.*HttpOnly/);
    const me = await request(app).get('/api/auth/me').set('Cookie', sessionCookie(res)!);
    expect(me.body.email).toBe(email);
  });
});
