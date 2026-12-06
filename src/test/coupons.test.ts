import { describe, expect, it } from 'vitest';
import { dhakaDay, quoteCoupon, usageCell, type CouponRecord, type CouponUse } from '@/lib/coupons';

const coupon = (data: Record<string, string>, status = 'Active'): CouponRecord => ({
  id: 'c1',
  cells: [data['Coupon code'] ?? 'SAVE20', data['Discount value'] ?? '', data['Eligible category'] ?? 'All products', '0 / ∞', status],
  data,
});
const canva = { slug: 'canva', price: 990, quantity: 1, category: 'Design & Creative' };
const chatgpt = { slug: 'chatgpt', price: 2500, quantity: 1, category: 'AI Assistants' };
const now = Date.UTC(2026, 11, 6, 6); // 6 Dec 2026, 12:00 in Dhaka

describe('coupons', () => {
  it('reads admin dates as Bangladesh calendar days', () => {
    expect(dhakaDay('1 Dec 2026')).toBe(Date.UTC(2026, 10, 30, 18));
    expect(dhakaDay('2026-12-01')).toBe(dhakaDay('Dec 1, 2026'));
    expect(dhakaDay('')).toBeNull();
    expect(dhakaDay('soon')).toBeNull();
  });

  it('applies a percentage with a cap, only to the eligible category', () => {
    const c = coupon({ 'Coupon code': 'CREATE20', 'Discount type': 'Percentage', 'Discount value': '20%', 'Maximum discount (BDT)': '150', 'Eligible category': 'Design & Creative' });
    const q = quoteCoupon([c], ' create20 ', [canva, chatgpt], [], { now });
    expect(q).toMatchObject({ ok: true, code: 'CREATE20', discount: 150, lines: { canva: 150 } });
    expect(quoteCoupon([c], 'CREATE20', [chatgpt], [], { now })).toMatchObject({ ok: false });
  });

  it('applies a fixed amount and splits it across products so the parts add up', () => {
    const c = coupon({ 'Discount type': 'Fixed amount', 'Discount value': '101' });
    const q = quoteCoupon([c], 'SAVE20', [canva, chatgpt], [], { now });
    expect(q.ok && q.discount).toBe(101);
    expect(q.ok && Object.values(q.lines).reduce((a, b) => a + b, 0)).toBe(101);
  });

  it('never brings the total under the PayStation minimum', () => {
    const c = coupon({ 'Discount type': 'Fixed amount', 'Discount value': '5000' });
    const q = quoteCoupon([c], 'SAVE20', [canva], [], { now });
    expect(q.ok && q.discount).toBe(980);
  });

  it('checks status, dates, minimum order and usage limits', () => {
    const base = { 'Discount type': 'Percentage', 'Discount value': '10' };
    expect(quoteCoupon([coupon(base, 'Disabled')], 'SAVE20', [canva], [], { now })).toEqual({ ok: false, message: 'This coupon code is not valid.' });
    expect(quoteCoupon([coupon(base)], 'NOPE', [canva], [], { now }).ok).toBe(false);
    expect(quoteCoupon([coupon({ ...base, Starts: '7 Dec 2026' })], 'SAVE20', [canva], [], { now }).ok).toBe(false);
    expect(quoteCoupon([coupon({ ...base, Ends: '6 Dec 2026' })], 'SAVE20', [canva], [], { now }).ok).toBe(true);
    expect(quoteCoupon([coupon({ ...base, Ends: '5 Dec 2026' })], 'SAVE20', [canva], [], { now }).ok).toBe(false);
    expect(quoteCoupon([coupon({ ...base, 'Minimum order (BDT)': '1000' })], 'SAVE20', [canva], [], { now }).ok).toBe(false);

    const paid: CouponUse = { code: 'SAVE20', email: 'a@x.com', discount: 99, at: '2026-12-01T00:00:00Z', paid: true };
    const oldHold: CouponUse = { code: 'SAVE20', email: 'b@x.com', discount: 99, at: '2026-12-01T00:00:00Z' };
    const limited = coupon({ ...base, 'Total usage limit': '2', 'Limit per customer': '1' });
    expect(quoteCoupon([limited], 'SAVE20', [canva], [paid, oldHold], { now }).ok).toBe(true);
    expect(quoteCoupon([limited], 'SAVE20', [canva], [paid, oldHold], { now, email: 'A@x.com' })).toEqual({ ok: false, message: 'You have already used this coupon.' });
    expect(quoteCoupon([limited], 'SAVE20', [canva], [paid, { ...paid, email: 'c@x.com' }], { now }).ok).toBe(false);
  });

  it('shows usage as used / limit', () => {
    expect(usageCell(3, '50')).toBe('3 / 50');
    expect(usageCell(3, '')).toBe('3 / ∞');
  });
});
