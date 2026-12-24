import crypto from 'node:crypto';
import {
  getSupabaseAdmin,
  getClientIp,
  hashIp,
  consumeRateLimit,
  getAuthUser,
  writeAuditLog,
} from './_lib/supabaseAdmin.js';

function isSafeExternalUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return false;
    const host = u.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
      host.endsWith('.local') ||
      host.endsWith('.internal')
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const supabase = getSupabaseAdmin();
    const ip = getClientIp(req);
    const ipKey = hashIp(ip);
    const { action } = req.body || {};

    const allowed = await consumeRateLimit(supabase, `tools:${ipKey}:${action || 'x'}`, 25, 60);
    if (!allowed) {
      return res.status(429).json({ error: 'Too many requests. Please wait a minute.' });
    }

    const auth = await getAuthUser(req, supabase);

    if (action === 'apk_compile') {
      const appName = String(req.body?.appName || 'ARFAN App').replace(/[<>"]/g, '').trim().slice(0, 48) || 'ARFAN App';
      const packageId = String(req.body?.packageId || 'com.arfan.webapp').replace(/[^a-zA-Z0-9._]/g, '').slice(0, 64) || 'com.arfan.webapp';
      const themeColor = /^#[0-9a-fA-F]{6}$/.test(String(req.body?.themeColor || '')) ? req.body.themeColor : '#05070f';
      const rawIcon = String(req.body?.iconDataUrl || '');
      const iconDataUrl = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(rawIcon) ? rawIcon.slice(0, 400000) : '';

      const rawPages = Array.isArray(req.body?.pages) ? req.body.pages.slice(0, 10) : [];
      const pages = rawPages.length > 0
        ? rawPages.map((p, idx) => ({
            name: String(p?.name || `Page ${idx + 1}`).replace(/[<>"]/g, '').trim().slice(0, 24) || `Page ${idx + 1}`,
            html: String(p?.html || '').slice(0, 200000),
          }))
        : [{
            name: 'Home',
            html: String(req.body?.sourceHtml || '').slice(0, 350000),
          }];

      const defaultHtml = `<!DOCTYPE html><html><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:${themeColor};color:#fff;font-family:system-ui"><h1>${appName}</h1></body></html>`;
      const normalizedPages = pages.map((p) => ({
        name: p.name,
        html: p.html.trim() || defaultHtml,
      }));

      const manifestObj = {
        name: appName,
        short_name: appName.slice(0, 12),
        id: packageId,
        start_url: '.',
        display: 'standalone',
        orientation: 'portrait',
        background_color: themeColor,
        theme_color: themeColor,
        ...(iconDataUrl ? { icons: [{ src: iconDataUrl, sizes: '512x512', type: 'image/png' }] } : {}),
      };
      const manifestB64 = Buffer.from(JSON.stringify(manifestObj)).toString('base64');
      const pagesJson = JSON.stringify(normalizedPages).replace(/</g, '\\u003c');
      const navHtml = normalizedPages.length > 1
        ? `<nav id="app-tabs">${normalizedPages.map((p, i) => `<button class="tab${i === 0 ? ' active' : ''}" onclick="go(${i})">${p.name}</button>`).join('')}</nav>`
        : '';

      const webApkHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no" />
  <meta name="theme-color" content="${themeColor}" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  ${iconDataUrl ? `<link rel="icon" type="image/png" href="${iconDataUrl}" /><link rel="apple-touch-icon" href="${iconDataUrl}" />` : ''}
  <title>${appName}</title>
  <link rel="manifest" href="data:application/manifest+json;base64,${manifestB64}" />
  <style>
    *{box-sizing:border-box}
    html,body{margin:0;padding:0;width:100%;height:100%;background:${themeColor};overflow:hidden;display:flex;flex-direction:column;font-family:system-ui,sans-serif}
    iframe{flex:1;width:100%;height:100%;border:0}
    #app-tabs{display:flex;gap:6px;padding:8px 10px;background:#070d22;border-top:1px solid rgba(255,255,255,.15);overflow-x:auto}
    .tab{flex:1;min-width:72px;padding:8px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.06);color:#c4d5ff;font-weight:700;font-size:12px;cursor:pointer}
    .tab.active{background:linear-gradient(135deg,#3a63d6,#00f2fe);color:#040817;border-color:transparent}
  </style>
</head>
<body>
  <iframe id="view" sandbox="allow-scripts allow-forms allow-popups allow-modals"></iframe>
  ${navHtml}
  <script>
    var PAGES=${pagesJson};
    var view=document.getElementById('view');
    function go(i){
      view.srcdoc=PAGES[i]?.html||'';
      document.querySelectorAll('.tab').forEach(function(b,idx){b.classList.toggle('active',idx===i);});
    }
    go(0);
  </script>
</body>
</html>`;

      await writeAuditLog(supabase, {
        actorId: auth?.user?.id || null,
        actorEmail: auth?.profile?.email || null,
        action: 'tool_apk_compile',
        targetType: 'tool',
        metadata: { appName, packageId, pageCount: normalizedPages.length },
        ip,
      });

      return res.status(200).json({
        ok: true,
        fileName: `${appName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}-WebAPK.html`,
        manifestFileName: `${appName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}-AndroidManifest.json`,
        webApkHtml,
        manifestJson: JSON.stringify({ ...manifestObj, pageCount: normalizedPages.length, builder: 'ARFAN Backend Compiler' }, null, 2),
      });
    }

    if (action === 'security_encrypt') {
      const rawHtml = String(req.body?.html || '').slice(0, 350000);
      if (!rawHtml.trim()) {
        return res.status(400).json({ error: 'Please paste HTML code to encrypt.' });
      }
      const key = `ARFAN-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      const dataBytes = Buffer.from(rawHtml, 'utf8');
      const keyBytes = Buffer.from(key, 'utf8');
      const out = Buffer.allocUnsafe(dataBytes.length);
      for (let i = 0; i < dataBytes.length; i++) {
        out[i] = dataBytes[i] ^ keyBytes[i % keyBytes.length];
      }
      const payload = out.toString('base64');
      const protectedHtml = `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><script>document.addEventListener('contextmenu',function(e){e.preventDefault()});document.addEventListener('keydown',function(e){var k=(e.key||'').toUpperCase();if(e.key==='F12'||((e.ctrlKey||e.metaKey)&&e.shiftKey&&['I','J','C'].includes(k))||((e.ctrlKey||e.metaKey)&&(k==='U'||k==='S')))e.preventDefault();});</script></head><body><script>(function(){var p="${payload}",k="${key}",r=atob(p),b=new Uint8Array(r.length);for(var i=0;i<r.length;i++){b[i]=r.charCodeAt(i)^k.charCodeAt(i%k.length);}document.open();document.write(new TextDecoder().decode(b));document.close();})();</script></body></html>`;

      await writeAuditLog(supabase, {
        actorId: auth?.user?.id || null,
        actorEmail: auth?.profile?.email || null,
        action: 'tool_security_encrypt',
        targetType: 'tool',
        ip,
      });

      return res.status(200).json({
        ok: true,
        key,
        protectedHtml,
        fileName: 'ARFAN-Protected.html',
      });
    }

    if (action === 'api_test') {
      const endpointId = req.body?.endpointId;
      if (!endpointId) {
        return res.status(400).json({ error: 'Missing endpointId' });
      }
      const { data: ep, error: epErr } = await supabase
        .from('api_endpoints')
        .select('*')
        .eq('id', endpointId)
        .maybeSingle();
      if (epErr || !ep || !ep.is_published) {
        return res.status(404).json({ error: 'Endpoint not found' });
      }
      if (ep.require_auth && (!auth || !auth.profile?.is_verified)) {
        return res.status(403).json({ error: 'OTP-verified sign in required to test this endpoint.' });
      }

      let targetUrl = ep.endpoint;
      if (targetUrl.startsWith('/')) {
        const host = req.headers.host || 'localhost:3000';
        targetUrl = `https://${host}${targetUrl}`;
      }
      if (!isSafeExternalUrl(targetUrl)) {
        return res.status(400).json({ error: 'Invalid or restricted endpoint URL' });
      }

      const resp = await fetch(targetUrl, {
        headers: { accept: 'application/json, text/plain, */*' },
      });
      const text = await resp.text();
      return res.status(200).json({
        ok: resp.ok,
        status: resp.status,
        body: text.slice(0, 600),
      });
    }

    return res.status(400).json({ error: 'Unknown tool action' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Tool execution error' });
  }
}
