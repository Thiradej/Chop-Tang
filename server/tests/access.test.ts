import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { loginAs } from './helpers.js';

describe('access to trades', () => {
  it('requires a session', async () => {
    const res = await request(app).get('/api/trades');

    expect(res.status).toBe(401);
  });

  it("keeps one user's trades away from another user", async () => {
    const userA = await loginAs('a@example.com');
    const userB = await loginAs('b@example.com');
    const created = await request(app)
      .post('/api/trades')
      .set('Cookie', userA)
      .send({ symbol: 'BTC', direction: 'Long', pnl: 1500, date: '2026-12-10', note: 'private' })
      .expect(201);
    const url = `/api/trades/${created.body.id}`;

    // There is no GET /trades/:id route today; this guards against adding one without an owner check.
    // PATCH is the route that returns a trade by id.
    const read = await request(app).get(url).set('Cookie', userB);
    const patched = await request(app).patch(url).set('Cookie', userB).send({ note: 'hacked' });
    const deleted = await request(app).delete(url).set('Cookie', userB);
    const listB = await request(app).get('/api/trades').set('Cookie', userB).expect(200);

    for (const res of [read, patched, deleted]) {
      expect(res.status).toBe(404);
      expect(res.body).toEqual({ error: 'Not found' });
    }
    expect(listB.body).toEqual([]);

    // A's trade is still there, unchanged
    const listA = await request(app).get('/api/trades').set('Cookie', userA).expect(200);
    expect(listA.body).toEqual([created.body]);
  });
});
