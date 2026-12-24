import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

export function getSupabaseAdmin() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error('Missing server Supabase configuration');
  }
  return createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function hashIp(ip) {
  return crypto.createHash('sha256').update(String(ip || 'unknown')).digest('hex').slice(0, 24);
}

export async function consumeRateLimit(supabaseAdmin, key, maxHits = 20, windowSeconds = 60) {
  const { data, error } = await supabaseAdmin.rpc('consume_rate_limit', {
    p_key: key,
    p_max_hits: maxHits,
    p_window_seconds: windowSeconds,
  });
  if (error) return true; // Fail open only on transient DB RPC glitch
  return Boolean(data);
}

export async function getAuthUser(req, supabaseAdmin) {
  const authHeader = req.headers.authorization || req.headers.Authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  const { data: userData, error: userErr } = await supabaseAdmin.auth.getUser(token);
  if (userErr || !userData?.user) return null;

  const user = userData.user;
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (!profile || profile.is_banned) return null;
  return { user, profile };
}

export async function requireAdmin(req, res, supabaseAdmin) {
  const auth = await getAuthUser(req, supabaseAdmin);
  if (!auth) {
    res.status(401).json({ error: 'Authentication required' });
    return null;
  }
  if (auth.profile.role !== 'admin' || !auth.profile.is_verified || auth.profile.is_banned) {
    res.status(403).json({ error: 'Admin privileges required' });
    return null;
  }
  return auth;
}

export async function writeAuditLog(supabaseAdmin, { actorId = null, actorEmail = null, action, targetType = null, targetId = null, metadata = {}, ip = '' }) {
  try {
    await supabaseAdmin.from('audit_logs').insert({
      actor_id: actorId,
      actor_email: actorEmail,
      action,
      target_type: targetType,
      target_id: targetId ? String(targetId) : null,
      metadata,
      ip_hash: hashIp(ip),
    });
  } catch {
    // Non-blocking audit log
  }
}

export function generateProjectHtmlServer(title, desc, custom = {}) {
  const siteName = String(custom.siteName || 'ARFAN Project').replace(/[<>]/g, '');
  const username = String(custom.username || '@your_channel').replace(/[<>]/g, '');
  const apiKey = String(custom.apiKey || 'DEMO-ARFAN-KEY').replace(/[<>]/g, '');
  const safeTitle = String(title || 'Resource').replace(/[<>]/g, '');
  const safeDesc = String(desc || '').replace(/[<>]/g, '');
  const wizard = custom.wizardType || '';

  if (wizard === 'bio') {
    return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/><title>${siteName} — Bio Link</title>
<style>*{box-sizing:border-box;margin:0;padding:0}body{min-height:100vh;background:radial-gradient(circle at 50% 0%,#142c78,#040817 65%,#000);color:#fff;font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;padding:24px}.card{width:100%;max-width:420px;background:rgba(255,255,255,0.06);border:1px solid rgba(157,184,255,0.35);border-radius:28px;padding:32px;text-align:center;backdrop-filter:blur(16px)}.av{width:88px;height:88px;border-radius:50%;margin:0 auto 14px;background:linear-gradient(135deg,#00f2fe,#3a63d6);display:flex;align-items:center;justify-content:center;font-size:32px;font-weight:900;border:2px solid #fff}h1{font-size:1.5rem;margin-bottom:4px}.handle{color:#9db8ff;font-size:.9rem;margin-bottom:22px}.link{display:block;padding:14px 18px;margin-bottom:12px;border-radius:14px;background:rgba(111,155,255,0.16);border:1px solid rgba(157,184,255,0.35);color:#fff;text-decoration:none;font-weight:700}.link:hover{background:rgba(0,242,254,0.25)}</style></head>
<body><div class="card"><div class="av">${siteName.slice(0, 1).toUpperCase()}</div><h1>${siteName}</h1><div class="handle">${username}</div>
<a class="link" href="https://t.me/" target="_blank">Telegram Channel</a>
<a class="link" href="https://www.tiktok.com/@dev_arfan" target="_blank">TikTok Profile</a>
<a class="link" href="https://www.facebook.com" target="_blank">Facebook Page</a>
</div></body></html>`;
  }

  if (wizard === 'ai') {
    return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/><title>${siteName} — AI Assistant</title>
<style>*{box-sizing:border-box;margin:0;padding:0}body{min-height:100vh;background:#040817;color:#eaf1ff;font-family:system-ui,sans-serif;display:flex;flex-direction:column;max-width:720px;margin:0 auto;padding:18px}header{padding:14px 18px;border-radius:16px;background:rgba(255,255,255,0.06);border:1px solid rgba(157,184,255,0.3);font-weight:800;margin-bottom:14px}#log{flex:1;min-height:360px;overflow:auto;padding:16px;border-radius:16px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.12);margin-bottom:12px}.msg{margin-bottom:10px;padding:10px 14px;border-radius:12px;background:rgba(111,155,255,0.15)}.row{display:flex;gap:8px}input{flex:1;padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,0.25);background:#0a1330;color:#fff}button{padding:12px 20px;border-radius:12px;border:0;background:linear-gradient(135deg,#00f2fe,#3a63d6);color:#040817;font-weight:800;cursor:pointer}</style></head>
<body><header>${siteName} AI</header><div id="log"><div class="msg">Hello! Ask anything. (Key configured: ${apiKey ? apiKey.slice(0, 8) + '***' : 'Demo Mode'})</div></div>
<div class="row"><input id="q" placeholder="Ask AI..."/><button onclick="ask()">Send</button></div>
<script>async function ask(){const i=document.getElementById('q'),l=document.getElementById('log'),v=i.value.trim();if(!v)return;i.value='';l.innerHTML+='<div class="msg"><b>You:</b> '+v+'</div>';const key=${JSON.stringify(apiKey)};if(!key||key==='DEMO-ARFAN-KEY'){l.innerHTML+='<div class="msg"><b>AI:</b> Add your free Google AI Studio Gemini key to enable live replies!</div>';return;}try{const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key='+encodeURIComponent(key),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[{parts:[{text:v}]}]})});const d=await r.json();const t=d?.candidates?.[0]?.content?.parts?.[0]?.text||'No response';l.innerHTML+='<div class="msg"><b>AI:</b> '+t+'</div>';}catch(e){l.innerHTML+='<div class="msg">Error: '+e.message+'</div>';}}</script></body></html>`;
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${siteName} — ${safeTitle}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      background: radial-gradient(circle at 50% 0%, #102568 0%, #050816 55%, #000 100%);
      color: #eaf1ff;
      font-family: system-ui, -apple-system, sans-serif;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }
    .card {
      width: 100%;
      max-width: 520px;
      background: rgba(255,255,255,0.06);
      border: 1px solid rgba(157,184,255,0.35);
      border-radius: 24px;
      padding: 32px;
      backdrop-filter: blur(16px);
      box-shadow: 0 24px 60px rgba(0,0,0,0.6), 0 0 40px rgba(111,155,255,0.2);
      text-align: center;
    }
    .badge {
      display: inline-block;
      padding: 6px 14px;
      border-radius: 999px;
      background: rgba(111,155,255,0.2);
      border: 1px solid rgba(157,184,255,0.5);
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 1px;
      margin-bottom: 16px;
    }
    h1 { font-size: 2rem; margin-bottom: 10px; }
    p { color: rgba(214,226,255,0.75); line-height: 1.6; margin-bottom: 20px; }
    .meta {
      background: rgba(0,0,0,0.35);
      border: 1px solid rgba(255,255,255,0.12);
      border-radius: 14px;
      padding: 14px;
      font-family: monospace;
      font-size: 13px;
      text-align: left;
      color: #9db8ff;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">POWERED BY ARFAN</div>
    <h1>${siteName}</h1>
    <p>${safeTitle} — ${safeDesc}</p>
    <div class="meta">
      <div>Creator: ${username}</div>
      <div>Config Key: ${apiKey ? apiKey.slice(0, 14) + '***' : 'Configured'}</div>
      <div>Status: Verified ARFAN Official Build</div>
    </div>
  </div>
</body>
</html>`;
}
