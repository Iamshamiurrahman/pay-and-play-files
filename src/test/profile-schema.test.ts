import { describe, expect, it } from 'vitest';
import { profileSchema } from '@/lib/profile-schema';

describe('Customer profile data', () => {
  it('accepts name and Bangladesh contact numbers', () => {
    expect(profileSchema.parse({ name: 'Customer', phone: '01712345678', whatsapp: '+8801812345678' })).toEqual({ name: 'Customer', phone: '01712345678', whatsapp: '+8801812345678' });
  });
  it('does not accept arbitrary short phone numbers', () => {
    expect(profileSchema.safeParse({ name: 'Customer', phone: '123456', whatsapp: '' }).success).toBe(false);
  });
  it('does not accept a different user identity from browser input', () => {
    expect(profileSchema.parse({ name: 'Customer', phone: '', whatsapp: '', id: 'someone-else' })).not.toHaveProperty('id');
  });
});