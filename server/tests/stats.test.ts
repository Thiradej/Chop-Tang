import { describe, expect, it } from 'vitest';
// The calculations live in the frontend; the API only stores the raw records
import { inMonth, spentByCategory, tradeStats } from '../../client/src/lib/stats';

const tradesWithPnl = (...pnls: number[]) =>
  pnls.map((pnl, i) => ({ id: i + 1, symbol: 'BTC', direction: 'Long' as const, pnl, date: '2026-12-10' }));

describe('trade stats', () => {
  it('gives a 75% win rate for 3 wins and 1 loss', () => {
    expect(tradeStats(tradesWithPnl(100, 50, 25, -80)).winRate).toBe(75);
  });

  it('gives a win rate of 0, not NaN, with no trades', () => {
    expect(tradeStats([]).winRate).toBe(0);
  });

  it('adds up profits and losses', () => {
    expect(tradeStats(tradesWithPnl(1500, -400, 250, -900)).totalPnl).toBe(450);
  });
});

describe('monthly spending', () => {
  it('leaves out expenses from other months', () => {
    const expense = (id: number, amount: number, date: string) => ({ id, label: 'Lunch', category: 'Food', amount, date });
    const expenses = [
      expense(1, 999, '2026-11-30'),
      expense(2, 100, '2026-12-01'),
      expense(3, 200, '2026-12-31'),
      expense(4, 999, '2027-01-01'),
      expense(5, 999, '2025-12-15'),
    ];
    expect(spentByCategory(inMonth(expenses, '2026-12'))).toEqual({ food: 300 });
  });
});
