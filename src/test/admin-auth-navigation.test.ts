import { describe, expect, it } from 'vitest';
import { isLegacyAdminAuthScreen } from '../admin-cms/auth-navigation';

describe('admin account navigation', () => {
  it('bypasses all obsolete demo account screens after real authentication', () => {
    expect(isLegacyAdminAuthScreen('sign-in')).toBe(true);
    expect(isLegacyAdminAuthScreen('verify-access')).toBe(true);
    expect(isLegacyAdminAuthScreen('reset-access')).toBe(true);
    expect(isLegacyAdminAuthScreen('overview')).toBe(false);
    expect(isLegacyAdminAuthScreen('products')).toBe(false);
  });
});