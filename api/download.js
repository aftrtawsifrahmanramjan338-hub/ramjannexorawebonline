import {
  getSupabaseAdmin,
  getClientIp,
  hashIp,
  consumeRateLimit,
  getAuthUser,
  writeAuditLog,
  generateProjectHtmlServer,
} from './_lib/supabaseAdmin.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const supabase = getSupabaseAdmin();
    const ip = getClientIp(req);
    const ipKey = hashIp(ip);
    const { versionId, password, customConfig, verifyOnly } = req.body || {};

    if (!versionId) {
      return res.status(400).json({ error: 'Missing versionId' });
    }

    // Rate limit against brute force (max 15 requests per 60s per IP+version)
    const allowed = await consumeRateLimit(supabase, `dl:${ipKey}:${versionId}`, 15, 60);
    if (!allowed) {
      return res.status(429).json({ error: 'Too many attempts. Please wait 60 seconds and try again.' });
    }

    const { data: version, error: vErr } = await supabase
      .from('versions')
      .select('*, cards(id, title, require_auth, is_published)')
      .eq('id', versionId)
      .maybeSingle();

    if (vErr || !version || !version.is_published || !version.cards?.is_published) {
      return res.status(404).json({ error: 'Resource not found' });
    }

    const auth = await getAuthUser(req, supabase);
    if (version.require_auth || version.cards?.require_auth) {
      if (!auth) {
        return res.status(401).json({ error: 'Please sign in to access this resource.', code: 'AUTH_REQUIRED' });
      }
      if (!auth.profile.is_verified) {
        return res.status(403).json({ error: 'Please verify your email OTP first.', code: 'OTP_REQUIRED' });
      }
    }

    if (version.has_password) {
      const { data: validPass, error: passErr } = await supabase.rpc('check_version_password', {
        p_version_id: versionId,
        p_password: String(password || ''),
      });
      if (passErr || !validPass) {
        await writeAuditLog(supabase, {
          actorId: auth?.user?.id || null,
          actorEmail: auth?.profile?.email || null,
          action: 'version_password_failed',
          targetType: 'version',
          targetId: versionId,
          ip,
        });
        return res.status(403).json({ error: 'Incorrect password', code: 'INVALID_PASSWORD' });
      }
    }

    if (verifyOnly) {
      return res.status(200).json({ ok: true, unlocked: true });
    }

    // Fetch storage path securely
    const { data: secret } = await supabase
      .from('version_secrets')
      .select('storage_path')
      .eq('version_id', versionId)
      .maybeSingle();

    await supabase.rpc('increment_version_download', { p_version_id: versionId });
    await writeAuditLog(supabase, {
      actorId: auth?.user?.id || null,
      actorEmail: auth?.profile?.email || null,
      action: 'resource_download',
      targetType: 'version',
      targetId: versionId,
      metadata: { title: version.title, fileName: version.file_name },
      ip,
    });

    if (secret?.storage_path) {
      if (secret.storage_path.startsWith('gh-asset:')) {
        const assetId = secret.storage_path.slice('gh-asset:'.length).trim();
        const ghToken = process.env.GITHUB_TOKEN;
        const rawRepo = String(process.env.GITHUB_REPO || '').trim()
          .replace(/^https?:\/\/github\.com\//i, '')
          .replace(/\.git$/i, '')
          .replace(/^\/+|\/+$/g, '');

        if (!ghToken || !rawRepo || !assetId) {
          return res.status(503).json({ error: 'Private release storage not configured.' });
        }

        const assetRes = await fetch(
          `https://api.github.com/repos/${rawRepo}/releases/assets/${encodeURIComponent(assetId)}`,
          {
            method: 'GET',
            redirect: 'manual',
            headers: {
              Authorization: `Bearer ${ghToken}`,
              Accept: 'application/octet-stream',
              'X-GitHub-Api-Version': '2022-11-28',
              'User-Agent': 'ARFAN-Serverless-Downloader',
            },
          }
        );

        const signedLocation = assetRes.headers.get('location');
        if (signedLocation) {
          return res.status(200).json({
            mode: 'signed_url',
            url: signedLocation,
            fileName: version.file_name,
          });
        }

        if (!assetRes.ok) {
          return res.status(502).json({ error: `Private asset fetch failed (${assetRes.status})` });
        }

        const buf = Buffer.from(await assetRes.arrayBuffer());
        return res.status(200).json({
          mode: 'generated',
          content: buf.toString('utf8'),
          fileName: version.file_name || 'ARFAN-Resource.html',
          mime: 'application/octet-stream',
        });
      }

      const { data: signed, error: signErr } = await supabase.storage
        .from('private-files')
        .createSignedUrl(secret.storage_path, 30, {
          download: version.file_name || true,
        });

      if (signErr || !signed?.signedUrl) {
        return res.status(500).json({ error: 'Could not generate secure download link' });
      }

      return res.status(200).json({
        mode: 'signed_url',
        url: signed.signedUrl,
        fileName: version.file_name,
      });
    }

    if (version.external_download_url) {
      return res.status(200).json({
        mode: 'external_url',
        url: version.external_download_url,
        fileName: version.file_name,
      });
    }

    const content = generateProjectHtmlServer(version.title, version.description, customConfig || {});
    return res.status(200).json({
      mode: 'generated',
      content,
      fileName: version.file_name || 'ARFAN-Resource.html',
      mime: version.file_name?.endsWith('.js') ? 'text/javascript' : 'text/html',
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Server error' });
  }
}
