import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { loginAs } from './helpers.js';

// Each request has exactly one problem, and the response must name that field
describe('input validation', () => {
  it('rejects an expense with a negative amount', async () => {
    const cookie = await loginAs('a@example.com');
    const res = await request(app)
      .post('/api/expenses')
      .set('Cookie', cookie)
      .send({ label: 'Lunch', category: 'Food', amount: -50, date: '2026-12-10' });

    expect(res.status).toBe(400);
    expect(Object.keys(res.body.issues)).toEqual(['amount']);
  });

  it('rejects a trade without a symbol', async () => {
    const cookie = await loginAs('a@example.com');
    const res = await request(app)
      .post('/api/trades')
      .set('Cookie', cookie)
      .send({ direction: 'Long', pnl: 100, date: '2026-12-10' });

    expect(res.status).toBe(400);
    expect(Object.keys(res.body.issues)).toEqual(['symbol']);
  });
});
