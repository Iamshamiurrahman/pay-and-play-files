import { z } from 'zod';

const phone = z.string().trim().max(20).refine(value => value === '' || /^(?:\+?8801|01)[3-9][0-9]{8}$/.test(value.replace(/\s+/g, '')), 'Enter a valid Bangladesh phone number.');
export const profileSchema = z.object({ name: z.string().trim().min(2).max(80), phone, whatsapp: phone });