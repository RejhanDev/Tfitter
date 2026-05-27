import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email('Ungültige Email'),
  username: z
    .string()
    .min(3, 'Min. 3 Zeichen')
    .max(20, 'Max. 20 Zeichen')
    .regex(/^[a-zA-Z0-9_]+$/, 'Nur Buchstaben, Zahlen und _'),
  password: z
    .string()
    .min(8, 'Min. 8 Zeichen')
    .regex(/[A-Z]/, 'Mind. 1 Grossbuchstabe')
    .regex(/[0-9]/, 'Mind. 1 Zahl'),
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
