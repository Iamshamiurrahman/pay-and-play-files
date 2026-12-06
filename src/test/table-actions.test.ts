import { describe, expect, it } from 'vitest';
import { tableActions, noun } from '@/admin-cms/tableActions';

const row = (cells: string[]) => ({ id: 'X1', cells });

describe('admin table actions', () => {
  it('offers only the actions that change a row', () => {
    const coupon = row(['SAVE20', '20%', 'All products', '0 / ∞', 'Active', 'Edit']);
    const keys = tableActions('coupons').filter((a) => a.applies(coupon)).map((a) => a.label);
    expect(keys).toEqual(['Disable', 'Delete']);
  });

  it('can undo status changes and deletes', () => {
    const coupon = row(['SAVE20', '20%', 'All products', '0 / ∞', 'Active', 'Edit']);
    const disable = tableActions('coupons').find((a) => a.label === 'Disable')!;
    expect(disable.action(coupon)).toMatchObject({ type: 'record.save', cells: ['SAVE20', '20%', 'All products', '0 / ∞', 'Disabled'] });
    expect(disable.undo!(coupon)).toMatchObject({ cells: ['SAVE20', '20%', 'All products', '0 / ∞', 'Active'] });
    const del = tableActions('coupons').find((a) => a.key === 'delete')!;
    expect(del.undo!(coupon)).toEqual({ type: 'record.restore', entity: 'coupons', id: 'X1' });
  });

  it('protects records that cannot be removed', () => {
    const del = (e: string) => tableActions(e).find((a) => a.key === 'delete')!;
    expect(del('categories').applies(row(['AI', '', '3 products', '1', 'Published', 'Edit']))).toBe(false);
    expect(del('categories').applies(row(['AI', '', '0 products', '1', 'Published', 'Edit']))).toBe(true);
    expect(del('stock').applies(row(['ACC-1', 'Canva', '', '', 'Assigned', 'View']))).toBe(false);
    const trash = tableActions('orders').find((a) => a.key === 'delete')!;
    expect(trash.applies(row(['#A1\nPending', 'x', 'Canva', '৳ 990', 'Awaiting payment', 'View']))).toBe(true);
    expect(trash.applies(row(['#A1\nPaid', 'x', 'Canva', '৳ 990', 'Delivered', 'View']))).toBe(false);
    expect(trash.applies(row(['#A1\nPaid', 'x', 'Canva', '৳ 990', 'Awaiting delivery', 'View']))).toBe(false);
  });

  it('names counts naturally', () => {
    expect(noun('policies', 1)).toBe('1 policy');
    expect(noun('categories', 3)).toBe('3 categories');
  });
});
