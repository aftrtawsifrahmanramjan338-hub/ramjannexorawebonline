import crypto from 'node:crypto';
import {
  getSupabaseAdmin,
  getClientIp,
  hashIp,
  consumeRateLimit,
  writeAuditLog,
} from './_lib/supabaseAdmin.js';

async function sendBrevoEmail({ toEmail, toName, code, purpose }) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = (process.env.BREVO_SENDER_EMAIL || process.env.ADMIN_MASTER_EMAIL || '').trim();
  if (!apiKey || !senderEmail) {
    throw new Error('BREVO_API_KEY or BREVO_SENDER_EMAIL is not configured on the server');
  }

  const subject =
    purpose === 'admin_setup'
      ? `${code} — ARFAN Admin Vault Verification Code`
      : `${code} — Your ARFAN Verification OTP`;

  const htmlContent = `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#030715;font-family:Inter,Arial,sans-serif;color:#eaf1ff;">
  <div style="max-width:480px;margin:32px auto;padding:28px;border-radius:20px;background:linear-gradient(165deg,#101d4a 0%,#060b20 100%);border:1px solid rgba(111,155,255,0.4);text-align:center;">
    <div style="display:inline-block;padding:6px 14px;border-radius:999px;background:rgba(0,242,254,0.12);border:1px solid rgba(0,242,254,0.4);color:#00F2FE;font-size:11px;font-weight:800;letter-spacing:2px;margin-bottom:16px;">
      ARFAN SECURITY OTP
    </div>
    <h1 style="margin:0 0 8px;font-size:22px;color:#ffffff;">Verification Code</h1>
    <p style="margin:0 0 22px;font-size:13px;color:#c4d5ff;line-height:1.6;">
      Use this 6-digit OTP code to verify your account. It expires in <b>10 minutes</b>.
    </p>
    <div style="margin:0 auto 22px;padding:16px 24px;border-radius:14px;background:rgba(0,0,0,0.45);border:1px solid rgba(157,184,255,0.35);font-family:monospace;font-size:32px;font-weight:900;letter-spacing:10px;color:#00F2FE;">
      ${code}
    </div>
    <p style="margin:0;font-size:11px;color:rgba(196,213,255,0.6);">
      If you did not request this code, safely ignore this email. Powered by ARFAN Security.
    </p>
  </div>
</body>
</html>`;

  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      'api-key': apiKey,
    },
    body: JSON.stringify({
      sender: { name: 'ARFAN Security', email: senderEmail },
      to: [{ email: toEmail, name: toName || toEmail.split('@')[0] }],
      subject,
      htmlContent,
      textContent: `Your ARFAN verification OTP code is: ${code} (valid for 10 minutes).`,
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Brevo email error (${res.status}): ${errText.slice(0, 180)}`);
  }
  return res.json();
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const supabase = getSupabaseAdmin();
    const ip = getClientIp(req);
    const ipKey = hashIp(ip);
    const { action, email, password, fullName, code, mode } = req.body || {};

    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const masterEmail = (process.env.ADMIN_MASTER_EMAIL || '').trim().toLowerCase();
    if (!masterEmail) {
      return res.status(500).json({ error: 'ADMIN_MASTER_EMAIL is not configured on the server.' });
    }

    if (action === 'send') {
      const [okPair, okEmail, okIp] = await Promise.all([
        consumeRateLimit(supabase, `otp-send:${ipKey}:${cleanEmail}`, 3, 300),
        consumeRateLimit(supabase, `otp-send-email:${cleanEmail}`, 3, 3600),
        consumeRateLimit(supabase, `otp-send-ip:${ipKey}`, 10, 3600),
      ]);
      if (!okPair || !okEmail || !okIp) {
        return res.status(429).json({ error: 'Too many OTP requests. Please wait before trying again.' });
      }

      const purpose = mode || 'login';

      if (purpose === 'admin_setup' && cleanEmail !== masterEmail) {
        return res.status(403).json({ error: 'Only the master admin email can perform First Setup.' });
      }

      // Check existing user/profile
      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('id, is_verified, is_banned')
        .ilike('email', cleanEmail)
        .maybeSingle();

      if (existingProfile?.is_banned) {
        return res.status(403).json({ error: 'This account has been suspended.' });
      }

      if (purpose === 'reset') {
        if (!existingProfile) {
          return res.status(404).json({ error: 'No account found with this email. Please Sign Up first.' });
        }
        if (!password || String(password).length < 6) {
          return res.status(400).json({ error: 'New password must be at least 6 characters.' });
        }
      } else if (purpose === 'signup' || purpose === 'admin_setup') {
        if (!password || String(password).length < 6) {
          return res.status(400).json({ error: 'Password must be at least 6 characters.' });
        }

        if (!existingProfile) {
          const { error: createErr } = await supabase.auth.admin.createUser({
            email: cleanEmail,
            password: String(password),
            email_confirm: false,
            user_metadata: {
              full_name: fullName?.trim() || (cleanEmail === masterEmail ? 'ARFAN Admin' : cleanEmail.split('@')[0]),
            },
          });
          if (createErr) throw createErr;
        } else if (!existingProfile.is_verified) {
          const { error: updErr } = await supabase.auth.admin.updateUserById(existingProfile.id, {
            password: String(password),
            user_metadata: {
              full_name: fullName?.trim() || (cleanEmail === masterEmail ? 'ARFAN Admin' : cleanEmail.split('@')[0]),
            },
          });
          if (updErr) throw updErr;
        } else {
          return res.status(400).json({
            error: 'Account already exists and is verified. Please switch to Login or Email OTP.',
          });
        }
      } else if (!existingProfile) {
        // Login OTP for new passwordless user -> auto-create unverified user
        const randPass = crypto.randomBytes(24).toString('hex');
        const { error: createErr } = await supabase.auth.admin.createUser({
          email: cleanEmail,
          password: randPass,
          email_confirm: false,
          user_metadata: { full_name: fullName?.trim() || cleanEmail.split('@')[0] },
        });
        if (createErr) throw createErr;
      }

      const otpCode = String(crypto.randomInt(100000, 999999));
      const { error: otpSaveErr } = await supabase.rpc('create_email_otp', {
        p_email: cleanEmail,
        p_code: otpCode,
        p_purpose: purpose,
        p_ttl_seconds: 600,
      });
      if (otpSaveErr) throw otpSaveErr;

      await sendBrevoEmail({
        toEmail: cleanEmail,
        toName: fullName,
        code: otpCode,
        purpose,
      });

      await writeAuditLog(supabase, {
        actorEmail: cleanEmail,
        action: 'brevo_otp_sent',
        targetType: 'auth',
        metadata: { purpose },
        ip,
      });

      return res.status(200).json({
        ok: true,
        message: `6-digit OTP sent to ${cleanEmail} via Brevo! Check inbox or spam.`,
      });
    }

    if (action === 'verify') {
      const allowed = await consumeRateLimit(supabase, `otp-verify:${ipKey}:${cleanEmail}`, 12, 300);
      if (!allowed) {
        return res.status(429).json({ error: 'Too many verification attempts. Please wait 5 minutes.' });
      }

      if (!code || String(code).trim().length < 6) {
        return res.status(400).json({ error: 'Please enter the 6-digit OTP code.' });
      }

      const { data: verifyRes, error: verifyErr } = await supabase.rpc('verify_email_otp', {
        p_email: cleanEmail,
        p_code: String(code).trim(),
      });
      if (verifyErr) throw verifyErr;

      if (!verifyRes?.ok) {
        return res.status(400).json({ error: verifyRes?.error || 'Invalid OTP code.' });
      }

      const { data: prof } = await supabase
        .from('profiles')
        .select('id, is_banned')
        .ilike('email', cleanEmail)
        .maybeSingle();

      if (!prof?.id) {
        return res.status(404).json({ error: 'Account record not found.' });
      }
      if (prof.is_banned) {
        return res.status(403).json({ error: 'This account has been suspended.' });
      }

      const updateAttrs = { email_confirm: true };
      if (verifyRes.purpose === 'reset' && password && String(password).length >= 6) {
        updateAttrs.password = String(password);
      }
      const { error: updUserErr } = await supabase.auth.admin.updateUserById(prof.id, updateAttrs);
      if (updUserErr) throw updUserErr;
      await supabase
        .from('profiles')
        .update({
          is_verified: true,
          ...(cleanEmail === masterEmail ? { role: 'admin' } : {}),
          last_seen_at: new Date().toISOString(),
        })
        .eq('id', prof.id);

      const { data: linkData, error: linkErr } = await supabase.auth.admin.generateLink({
        type: 'magiclink',
        email: cleanEmail,
      });
      if (linkErr) throw linkErr;

      await writeAuditLog(supabase, {
        actorId: prof.id,
        actorEmail: cleanEmail,
        action: 'brevo_otp_verified',
        targetType: 'auth',
        ip,
      });

      return res.status(200).json({
        ok: true,
        email: cleanEmail,
        token_hash: linkData?.properties?.hashed_token || null,
      });
    }

    return res.status(400).json({ error: 'Invalid OTP action' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'OTP server error' });
  }
}
