import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { Resend } from 'resend';

// ── Schéma de validation inline (évite l'import cross-module src/ -> api/ qui
//    casse le moduleResolution node16 de Vercel avec l'erreur TS2835) ─────────
const contactSchema = z.object({
  name: z.string().min(2).max(100).trim(),
  email: z.string().email().max(150).trim().toLowerCase(),
  subject: z.string().min(5).max(150).trim(),
  message: z.string().min(10).max(5000).trim(),
  _hp: z.string().max(0).optional().or(z.literal('')),
  cfTurnstileResponse: z.string().min(1, 'La vérification anti-robot a échoué.'),
  timeToFill: z.number().optional(),
});

// ── Fonction simple pour échapper le HTML (évite isomorphic-dompurify qui peut crasher Vercel) ──
function escapeHtml(unsafe: string) {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// ── Singleton : instancié une seule fois au démarrage du module ──────────────
// Évite de re-créer l'instance à chaque requête (gain de ~50-100ms).
let resend: Resend | null = null;
function getResend(): Resend {
  if (!resend) {
    const key = process.env.RESEND_API_KEY;
    if (!key) throw new Error('RESEND_API_KEY manquante dans les variables d\'environnement.');
    resend = new Resend(key);
  }
  return resend;
}

// ── Vérification Cloudflare Turnstile (isolée pour être parallélisée) ────────
async function verifyTurnstile(token: string, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY || '1x0000000000000000000000000000000AA';
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ secret, response: token, remoteip: ip }),
  });
  const data = await res.json();
  return data.success === true;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // 1. Méthode autorisée
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const data = req.body;

    // 2. Validation stricte avec Zod (CPU-bound, ultra-rapide)
    const validationResult = contactSchema.safeParse(data);
    if (!validationResult.success) {
      return res.status(400).json({
        error: 'Données invalides',
        details: validationResult.error.format(),
      });
    }

    const { name, email, subject, message, _hp, cfTurnstileResponse, timeToFill } = validationResult.data;

    // 3. Honeypot check (synchrone, pas de coût réseau)
    if (_hp) {
      console.warn('Bot détecté via Honeypot');
      return res.status(200).json({ success: true });
    }

    // 4. Time-to-fill check (synchrone, pas de coût réseau)
    if (timeToFill && timeToFill < 2000) {
      console.warn('Bot détecté via Time-to-fill');
      return res.status(200).json({ success: true });
    }

    // 5. ⚡ PARALLÉLISATION : Turnstile (réseau) + Sanitization (CPU) en même temps
    // Au lieu d'attendre Turnstile PUIS sanitize, on fait les deux simultanément.
    const ip = (req.headers['x-forwarded-for'] as string) || '';
    const [turnstileOk, sanitizedName, sanitizedEmail, sanitizedSubject, sanitizedMessage] =
      await Promise.all([
        verifyTurnstile(cfTurnstileResponse, ip),
        Promise.resolve(escapeHtml(name)),
        Promise.resolve(escapeHtml(email)),
        Promise.resolve(escapeHtml(subject)),
        Promise.resolve(escapeHtml(message)),
      ]);

    if (!turnstileOk) {
      console.error('Turnstile verification failed');
      return res.status(400).json({ error: 'La validation anti-robot a échoué.' });
    }

    // 6. Envoi via le singleton Resend (déjà initialisé, pas de coût supplémentaire)
    const fromEmail = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';
    const toEmail = process.env.RESEND_TO_EMAIL || 'fayette0103@gmail.com';

    const { error: resendError } = await getResend().emails.send({
      from: `Portfolio Contact <${fromEmail}>`,
      to: [toEmail],
      replyTo: sanitizedEmail,
      subject: `[Portfolio] ${sanitizedSubject}`,
      html: `
        <!DOCTYPE html>
        <html lang="fr">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Nouveau message - Portfolio</title>
        </head>
        <body style="margin:0;padding:0;background-color:#080c10;font-family:'Courier New',Courier,monospace;">
          
          <!-- Outer wrapper -->
          <table width="100%" border="0" cellspacing="0" cellpadding="0" bgcolor="#080c10" style="background-color:#080c10;padding:40px 20px;">
            <tr>
              <td align="center">
                <table width="600" border="0" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;">
                  
                  <!-- ═══ HEADER ═══ -->
                  <tr>
                    <td style="background-color:#0d1117;border:1px solid #0d9488;border-bottom:3px solid #0d9488;border-radius:8px 8px 0 0;padding:0;overflow:hidden;">
                      <!-- Top accent bar -->
                      <table width="100%" border="0" cellspacing="0" cellpadding="0">
                        <tr>
                          <td bgcolor="#0d9488" height="3" style="background:linear-gradient(90deg,#0d9488,#06b6d4,#0d9488);font-size:0;line-height:0;">&nbsp;</td>
                        </tr>
                        <tr>
                          <td style="padding:8px 24px;background-color:#111827;">
                            <span style="color:#4b5563;font-size:11px;font-family:'Courier New',monospace;letter-spacing:2px;">// incoming_transmission.ts</span>
                          </td>
                        </tr>
                      </table>
                      <!-- Main Header Content -->
                      <table width="100%" border="0" cellspacing="0" cellpadding="0">
                        <tr>
                          <td style="padding:30px 40px 35px 40px;text-align:center;background-color:#0d1117;">
                            <!-- Badge -->
                            <table border="0" cellspacing="0" cellpadding="0" align="center" style="margin-bottom:20px;">
                              <tr>
                                <td style="background-color:#042f2e;border:1px solid #0d9488;border-radius:100px;padding:5px 16px;">
                                  <span style="color:#2dd4bf;font-size:11px;font-family:'Courier New',monospace;font-weight:700;letter-spacing:3px;">● MESSAGE REÇU</span>
                                </td>
                              </tr>
                            </table>
                            <!-- Title -->
                            <h1 style="margin:0;font-size:28px;font-weight:700;font-family:'Courier New',monospace;letter-spacing:3px;">
                              <span style="color:#0d9488;">&lt;/&gt;</span>
                              <span style="color:#f0fdf4;"> NOUVEAU CONTACT</span>
                            </h1>
                            <p style="margin:14px 0 0 0;color:#4b5563;font-size:12px;font-family:'Courier New',monospace;letter-spacing:1px;">
                              portfolio.ousmane-faye.dev &mdash; Canal sécurisé
                            </p>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>

                  <!-- ═══ BODY ═══ -->
                  <tr>
                    <td style="background-color:#0d1117;border-left:1px solid #0d9488;border-right:1px solid #0d9488;padding:36px 40px;">
                      
                      <!-- Section label -->
                      <p style="margin:0 0 12px 0;color:#0d9488;font-size:11px;font-family:'Courier New',monospace;letter-spacing:3px;text-transform:uppercase;">// expéditeur</p>
                      
                      <!-- Sender card -->
                      <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color:#111827;border:1px solid #1f2937;border-radius:6px;overflow:hidden;">
                        <!-- Name row -->
                        <tr>
                          <td width="35%" style="padding:14px 20px;border-bottom:1px solid #1f2937;color:#6b7280;font-size:13px;font-family:'Courier New',monospace;">nom</td>
                          <td width="65%" style="padding:14px 20px;border-bottom:1px solid #1f2937;color:#f0fdf4;font-size:14px;font-weight:700;font-family:'Courier New',monospace;">${sanitizedName}</td>
                        </tr>
                        <!-- Email row -->
                        <tr>
                          <td style="padding:14px 20px;border-bottom:1px solid #1f2937;color:#6b7280;font-size:13px;font-family:'Courier New',monospace;">email</td>
                          <td style="padding:14px 20px;border-bottom:1px solid #1f2937;">
                            <a href="mailto:${sanitizedEmail}" style="color:#0d9488;font-size:14px;font-family:'Courier New',monospace;text-decoration:none;font-weight:700;">${sanitizedEmail}</a>
                          </td>
                        </tr>
                        <!-- Subject row -->
                        <tr>
                          <td style="padding:14px 20px;color:#6b7280;font-size:13px;font-family:'Courier New',monospace;">sujet</td>
                          <td style="padding:14px 20px;color:#f0fdf4;font-size:14px;font-weight:700;font-family:'Courier New',monospace;">${sanitizedSubject}</td>
                        </tr>
                      </table>

                      <!-- Spacer -->
                      <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin:28px 0;">
                        <tr>
                          <td height="1" bgcolor="#1f2937" style="font-size:0;line-height:0;background-color:#1f2937;">&nbsp;</td>
                        </tr>
                      </table>
                      
                      <!-- Section label -->
                      <p style="margin:0 0 12px 0;color:#0d9488;font-size:11px;font-family:'Courier New',monospace;letter-spacing:3px;text-transform:uppercase;">// message.body</p>

                      <!-- Message card -->
                      <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color:#111827;border:1px solid #1f2937;border-left:3px solid #0d9488;border-radius:0 6px 6px 0;">
                        <tr>
                          <td style="padding:24px;">
                            <p style="margin:0 0 8px 0;color:#4b5563;font-size:11px;font-family:'Courier New',monospace;letter-spacing:1px;">const message = \`</p>
                            <p style="margin:0 0 8px 0;color:#d1fae5;font-size:15px;font-family:'Courier New',monospace;line-height:1.8;white-space:pre-wrap;">${sanitizedMessage}</p>
                            <p style="margin:0;color:#4b5563;font-size:11px;font-family:'Courier New',monospace;">\`;</p>
                          </td>
                        </tr>
                      </table>

                      <!-- CTA Button -->
                      <table border="0" cellspacing="0" cellpadding="0" style="margin-top:28px;" width="100%">
                        <tr>
                          <td align="center">
                            <a href="mailto:${sanitizedEmail}?subject=Re: ${sanitizedSubject}" style="display:inline-block;background-color:#0d9488;color:#ffffff;font-family:'Courier New',monospace;font-size:13px;font-weight:700;letter-spacing:2px;text-decoration:none;padding:13px 32px;border-radius:4px;text-transform:uppercase;">
                              → Répondre à ${sanitizedName}
                            </a>
                          </td>
                        </tr>
                      </table>

                    </td>
                  </tr>

                  <!-- ═══ FOOTER ═══ -->
                  <tr>
                    <td style="background-color:#080c10;border:1px solid #0d9488;border-top:1px solid #1f2937;border-radius:0 0 8px 8px;padding:20px 40px;text-align:center;">
                      <p style="margin:0 0 6px 0;color:#374151;font-size:11px;font-family:'Courier New',monospace;letter-spacing:1px;">
                        // Transmis via le formulaire sécurisé de votre portfolio
                      </p>
                      <p style="margin:0;color:#1f2937;font-size:11px;font-family:'Courier New',monospace;">
                        &copy; ${new Date().getFullYear()} Ousmane Faye — Portfolio
                      </p>
                    </td>
                  </tr>

                </table>
              </td>
            </tr>
          </table>

        </body>
        </html>
      `,
    });

    if (resendError) {
      console.error('Erreur Resend:', resendError);
      return res.status(500).json({ error: `Erreur Resend: ${resendError.message}` });
    }

    // 8. Succès
    return res.status(200).json({ success: true, message: 'Message envoyé avec succès.' });
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({ error: 'Une erreur interne est survenue.' });
  }
}
