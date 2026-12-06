import { describe, expect, it } from 'vitest';
import { actionAreas, can, mayRun, roleFor, SCREEN_AREA } from '@/lib/admin-roles';

describe('admin roles', () => {
  it('keeps everyone an owner until an owner is saved', () => {
    expect(roleFor('a@x.com', {})).toBe('Owner');
    expect(roleFor('A@x.com', { 'a@x.com': 'Support' })).toBe('Support');
    expect(roleFor('b@x.com', { 'a@x.com': 'Owner' })).toBe('Admin');
    expect(roleFor('b@x.com', { 'a@x.com': 'Editor' })).toBe('Owner');
  });

  it('limits payment settings and the team to owners', () => {
    expect(can('Owner', 'payment-settings')).toBe(true);
    expect(can('Admin', 'payment-settings')).toBe(false);
    expect(can('Admin', 'team')).toBe(false);
    expect(SCREEN_AREA[39]).toBe('payment-settings');
  });

  it('checks each action against the role', () => {
    expect(mayRun('Support', { type: 'order.deliver' })).toBe(true);
    expect(mayRun('Support', { type: 'product.save' })).toBe(false);
    expect(mayRun('Editor', { type: 'record.save', entity: 'policies' })).toBe(true);
    expect(mayRun('Editor', { type: 'record.save', entity: 'coupons' })).toBe(false);
    expect(mayRun('Admin', { type: 'team.invite' })).toBe(false);
    expect(mayRun('Support', { type: 'ui.save', settings: {} } as never)).toBe(true);
    expect(actionAreas({ type: 'ui.save', group: 'store' })).toEqual(['website', 'settings']);
    expect(mayRun('Manager', { type: 'something.new' })).toBe(false);
    expect(mayRun('Editor', { type: 'product.visibility' })).toBe(true);
    expect(mayRun('Manager', { type: 'order.trash' })).toBe(true);
    expect(mayRun('Support', { type: 'order.trash' })).toBe(false);
    expect(mayRun('Manager', { type: 'trash.purge', entity: 'orders' })).toBe(true);
    expect(mayRun('Editor', { type: 'trash.purge', entity: 'faqs' })).toBe(true);
    expect(mayRun('Editor', { type: 'trash.purge', entity: 'orders' })).toBe(false);
    expect(mayRun('Support', { type: 'product.visibility' })).toBe(false);
    expect(mayRun('Editor', { type: 'record.restore', entity: 'faqs' })).toBe(true);
    expect(mayRun('Support', { type: 'record.restore', entity: 'coupons' })).toBe(false);
  });
});
