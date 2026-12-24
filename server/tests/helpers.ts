import request from 'supertest';
import { app } from '../src/app.js';

export const PASSWORD = 'correct-horse-battery';

// The session token is sent as an httpOnly cookie, not in the response body.
// Returns "ct_session=<token>", ready for .set('Cookie', ...)
export function sessionCookie(res: request.Response): string | undefined {
  const cookies = (res.get('Set-Cookie') ?? []) as string[];
  return cookies.find((c) => c.startsWith('ct_session='))?.split(';')[0];
}

export async function loginAs(email: string): Promise<string> {
  await request(app).post('/api/auth/register').send({ email, password: PASSWORD }).expect(201);
  const res = await request(app).post('/api/auth/login').send({ email, password: PASSWORD }).expect(200);
  const cookie = sessionCookie(res);
  if (!cookie) throw new Error('Login did not set a session cookie');
  return cookie;
}
