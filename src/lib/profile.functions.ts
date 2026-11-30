import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { profileSchema } from './profile-schema';

export const getMyProfile = createServerFn({ method: 'GET' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from('profiles').select('name,phone,whatsapp').eq('id', context.userId).maybeSingle();
    if (error) throw new Error('Could not load your profile. Please try again.');
    return { name: data?.name ?? '', phone: data?.phone ?? '', whatsapp: data?.whatsapp ?? '', email: String(context.claims['email'] ?? '') };
  });

export const saveMyProfile = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => profileSchema.parse(data))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.from('profiles').upsert({ id: context.userId, ...data, updated_at: new Date().toISOString() });
    if (error) throw new Error('Could not save your profile. Please try again.');
    return { ...data, email: String(context.claims['email'] ?? '') };
  });