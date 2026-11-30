import { describe, expect, it } from 'vitest';
import { orderReceipt, orderSceneText, orderStatus, type OrderView } from '@/figma/order-display';

const order: OrderView = {
  id: '12345678-abcd-4321-9123-123456789abc', product_name: 'Claude Pro', amount: 2190,
  status: 'pending', created_at: '2026-11-30T03:08:00Z', payment_method: 'nagad', downloadUrl: null,
};

describe('Real order presentation', () => {
  it('does not claim a pending manual payment was received', () => {
    expect(orderSceneText('Payment received', order)).toBe('Payment checking');
    expect(orderReceipt(order)).toContain('not proof of payment');
    expect(orderReceipt(order)).not.toContain('Payment verified.');
  });
  it('uses the database order identity and amount in receipts', () => {
    expect(orderReceipt(order)).toContain('12345678-abcd-4321-9123-123456789abc');
    expect(orderReceipt(order)).toContain('৳ 2,190');
    expect(orderSceneText('ORDER TL-1048', order)).toBe('ORDER 12345678');
  });
  it('does not claim delivery is ready for a paid order without a file', () => {
    expect(orderStatus({ ...order, status: 'paid' })).toBe('Delivery pending');
    expect(orderStatus({ ...order, status: 'paid', downloadUrl: 'https://5xtools.com/download' })).toBe('Download ready');
  });
  it('never displays sample credentials for unpaid orders', () => {
    expect(orderSceneText('Email: example@example.com\nPassword: sample', order)).toBe('Delivery is unavailable until payment is verified.');
  });
});