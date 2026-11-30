import { describe, expect, it } from 'vitest';
import { isLegacyAdminAuthScreen, signInDestination } from '../admin-cms/auth-navigation';

describe('admin account navigation', () => {
  it('keeps admin login and reset screens available, without a demo code screen', () => {
    expect(isLegacyAdminAuthScreen('sign-in')).toBe(false);
    expect(isLegacyAdminAuthScreen('verify-access')).toBe(true);
    expect(isLegacyAdminAuthScreen('reset-access')).toBe(false);
    expect(isLegacyAdminAuthScreen('overview')).toBe(false);
    expect(isLegacyAdminAuthScreen('products')).toBe(false);
  });
  it('keeps admin account entry on the fixed secret admin URL', () => {
    expect(signInDestination('/pv-panel-bc4b658d')).toBe('/pv-panel-bc4b658d/sign-in');
    expect(signInDestination('/pv-panel-bc4b658d/overview')).toBe('/pv-panel-bc4b658d/sign-in');
    expect(signInDestination('/pv-panel-bc4b658d-manage/orders')).toBe('/pv-panel-bc4b658d/sign-in');
  });
  it('does not send customer pages to admin login', () => {
    expect(signInDestination('/account/orders')).toBe('/auth');
    expect(signInDestination('/pv-panel-bc4b658d-other')).toBe('/auth');
  });
});