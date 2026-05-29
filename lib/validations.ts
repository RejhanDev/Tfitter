import { z } from 'zod';
import { PASSWORD_MIN_LENGTH } from '@/lib/password';

export const passwordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Min. ${PASSWORD_MIN_LENGTH} Zeichen`)
  .regex(/[A-Z]/, 'Mind. 1 Grossbuchstabe')
  .regex(/[a-z]/, 'Mind. 1 Kleinbuchstabe')
  .regex(/[0-9]/, 'Mind. 1 Zahl')
  .regex(/[^A-Za-z0-9]/, 'Mind. 1 Sonderzeichen');

export const registerSchema = z.object({
  email: z.string().email('Ungültige Email'),
  username: z
    .string()
    .min(3, 'Min. 3 Zeichen')
    .max(20, 'Max. 20 Zeichen')
    .regex(/^[a-zA-Z0-9_]+$/, 'Nur Buchstaben, Zahlen und _'),
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const tweetSchema = z.object({
  content: z
    .string()
    .min(1, 'Tfeet darf nicht leer sein')
    .max(280, 'Max. 280 Zeichen'),
});
