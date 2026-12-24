import { afterAll, beforeEach } from 'vitest';
import { prisma } from '../src/db.js';

// The cleanup below deletes every user, so never run it against a real database
const databaseName = new URL(process.env.DATABASE_URL ?? 'postgresql://unset').pathname.slice(1);
if (!databaseName.includes('test')) {
  throw new Error(`Refusing to run: "${databaseName}" is not a test database. Check DATABASE_URL in .env.test`);
}

beforeEach(async () => {
  await prisma.trade.deleteMany();
  await prisma.expense.deleteMany();
  await prisma.user.deleteMany(); // budgets are removed with their user
});

afterAll(async () => {
  await prisma.$disconnect();
});
