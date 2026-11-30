export const ADMIN_LOGIN_PATH = '/pv-panel-bc4b658d/sign-in';
export function signInDestination(pathname: string): '/pv-panel-bc4b658d/sign-in' | '/auth' {
  return pathname === '/pv-panel-bc4b658d' || pathname.startsWith('/pv-panel-bc4b658d/') || pathname === '/pv-panel-bc4b658d-manage' || pathname.startsWith('/pv-panel-bc4b658d-manage/') ? ADMIN_LOGIN_PATH : '/auth';
}
export function isLegacyAdminAuthScreen(slug: string): boolean {
  return ['verify-access'].includes(slug);
}