import { z } from 'zod';

// Schéma de validation partagé entre le Frontend (React) et le Backend (Vercel API)
export const contactSchema = z.object({
  name: z
    .string()
    .min(2, 'Le nom doit contenir au moins 2 caractères.')
    .max(100, 'Le nom ne peut pas dépasser 100 caractères.')
    .trim(),
  email: z
    .string()
    .email('Veuillez entrer une adresse email valide.')
    .max(150, 'L\'email ne peut pas dépasser 150 caractères.')
    .trim()
    .toLowerCase(),
  subject: z
    .string()
    .min(5, 'Le sujet doit contenir au moins 5 caractères.')
    .max(150, 'Le sujet ne peut pas dépasser 150 caractères.')
    .trim(),
  message: z
    .string()
    .min(10, 'Le message doit contenir au moins 10 caractères.')
    .max(5000, 'Le message ne peut pas dépasser 5000 caractères.')
    .trim(),
  // Honeypot field (doit rester vide, caché via CSS côté client)
  _hp: z.string().max(0).optional().or(z.literal('')),
  // Cloudflare Turnstile token
  cfTurnstileResponse: z.string().min(1, 'La vérification anti-robot a échoué.'),
  // Temps de remplissage (en millisecondes) pour détecter les bots trop rapides
  timeToFill: z.number().min(2000, 'Remplissage suspect (trop rapide).').optional(),
});

export type ContactFormData = z.infer<typeof contactSchema>;
