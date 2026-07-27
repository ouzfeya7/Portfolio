import type { VercelRequest, VercelResponse } from '@vercel/node';
import { contactSchema } from '../src/lib/validations/contact';
import DOMPurify from 'isomorphic-dompurify';
import { Resend } from 'resend';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // 1. CORS & Méthode autorisée
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const data = req.body;

    // 2. Validation stricte avec Zod
    const validationResult = contactSchema.safeParse(data);
    if (!validationResult.success) {
      return res.status(400).json({
        error: 'Données invalides',
        details: validationResult.error.errors,
      });
    }

    const { name, email, subject, message, _hp, cfTurnstileResponse, timeToFill } = validationResult.data;

    // 3. Honeypot check
    if (_hp) {
      console.warn('Bot détecté via Honeypot');
      return res.status(200).json({ success: true, message: 'Message envoyé.' });
    }

    // 4. Time-to-fill check
    if (timeToFill && timeToFill < 2000) {
      console.warn('Bot détecté via Time-to-fill');
      return res.status(200).json({ success: true, message: 'Message envoyé.' });
    }

    // 5. Cloudflare Turnstile Verification
    const TURNSTILE_SECRET = process.env.TURNSTILE_SECRET_KEY || '1x0000000000000000000000000000000AA';
    const turnstileResult = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        secret: TURNSTILE_SECRET,
        response: cfTurnstileResponse,
        remoteip: req.headers['x-forwarded-for'] as string || '',
      }),
    });

    const turnstileOutcome = await turnstileResult.json();
    if (!turnstileOutcome.success) {
      console.error('Turnstile verification failed', turnstileOutcome);
      return res.status(400).json({ error: 'La validation anti-robot a échoué.' });
    }

    // 6. Sanitization contre XSS
    const sanitizedName = DOMPurify.sanitize(name);
    const sanitizedEmail = DOMPurify.sanitize(email);
    const sanitizedSubject = DOMPurify.sanitize(subject);
    const sanitizedMessage = DOMPurify.sanitize(message);

    // 7. Envoi d'email sécurisé via Resend
    const resendApiKey = process.env.RESEND_API_KEY;
    
    if (!resendApiKey) {
      console.error('Resend API Key is missing on the server');
      return res.status(500).json({ error: 'Erreur de configuration serveur (Clé API manquante).' });
    }

    const resend = new Resend(resendApiKey);

    // On utilise une adresse certifiée par le domaine (ex: contact@votre-domaine.com) pour éviter le spam.
    // Par défaut 'onboarding@resend.dev' marche si vous n'avez pas encore lié de domaine, mais n'envoie qu'à vous-même.
    const fromEmail = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';
    const toEmail = process.env.RESEND_TO_EMAIL || 'fayette0103@gmail.com';

    const { error: resendError } = await resend.emails.send({
      from: `Portfolio Contact <${fromEmail}>`,
      to: [toEmail],
      replyTo: sanitizedEmail,
      subject: `[Portfolio] ${sanitizedSubject}`,
      html: `
        <div style="font-family: sans-serif; padding: 20px; color: #333;">
          <h2 style="color: #0d9488;">Nouveau message de : ${sanitizedName}</h2>
          <p><strong>Email :</strong> <a href="mailto:${sanitizedEmail}">${sanitizedEmail}</a></p>
          <hr style="border: 1px solid #eee; margin: 20px 0;" />
          <div style="white-space: pre-wrap; font-size: 16px;">
            ${sanitizedMessage}
          </div>
        </div>
      `,
    });

    if (resendError) {
      console.error('Erreur Resend:', resendError);
      return res.status(500).json({ error: 'Une erreur est survenue lors de l\'envoi via Resend.' });
    }

    // 8. Succès
    return res.status(200).json({ success: true, message: 'Message envoyé avec succès.' });
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({ error: 'Une erreur interne est survenue.' });
  }
}
