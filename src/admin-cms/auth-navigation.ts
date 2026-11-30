// These exported Figma frames are previews, not a second authentication system.
export function isLegacyAdminAuthScreen(slug: string): boolean {
  return ['sign-in', 'verify-access', 'reset-access'].includes(slug);
}