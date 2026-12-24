import {
  getSupabaseAdmin,
  getClientIp,
  requireAdmin,
  writeAuditLog,
} from './_lib/supabaseAdmin.js';

export const config = {
  api: {
    bodyParser: false,
  },
};

const MAX_FILE_BYTES = 50 * 1024 * 1024; // 50 MB hard cap
const ALLOWED_EXT = new Set([
  '.zip', '.rar', '.7z', '.tar', '.gz',
  '.apk', '.aab', '.html', '.htm', '.js', '.mjs', '.ts', '.css', '.json', '.txt', '.md', '.pdf',
  '.png', '.jpg', '.jpeg', '.webp', '.svg', '.exe', '.msi', '.bat', '.sh', '.py', '.bin',
]);

function safeDecodeName(val) {
  const s = String(val || 'asset.bin');
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

function getFileExt(name) {
  const idx = String(name || '').lastIndexOf('.');
  return idx >= 0 ? String(name).slice(idx).toLowerCase() : '';
}

async function readRawBody(req, maxBytes = MAX_FILE_BYTES) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = typeof chunk === 'string' ? Buffer.from(chunk) : chunk;
    total += buf.length;
    if (total > maxBytes) {
      const err = new Error('Payload exceeds maximum allowed file size (50 MB).');
      err.statusCode = 413;
      throw err;
    }
    chunks.push(buf);
  }
  return Buffer.concat(chunks);
}

async function ensureRepoPrivateAndRelease({ owner, repo, tag, token }) {
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'ARFAN-Serverless-Uploader',
  };

  // Enforce private visibility on the asset repository
  await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
    method: 'PATCH',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ private: true }),
  }).catch(() => {});

  const getRes = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/releases/tags/${encodeURIComponent(tag)}`,
    { headers }
  );
  if (getRes.ok) {
    return getRes.json();
  }

  const createRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/releases`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      tag_name: tag,
      name: `ARFAN Assets (${tag})`,
      body: 'Automated private binary asset storage for ARFAN Developer Hub',
      draft: false,
      prerelease: false,
    }),
  });

  if (createRes.ok) {
    return createRes.json();
  }

  const errTxt = await createRes.text().catch(() => '');
  const commitsRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/commits?per_page=1`, { headers });
  if (commitsRes.status === 409) {
    const initRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/README.md`, {
      method: 'PUT',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Initialize ARFAN private assets repository',
        content: Buffer.from(`# ${repo}\n\nAutomated private release asset storage for ARFAN Developer Hub.\n`).toString('base64'),
      }),
    });
    if (initRes.ok) {
      const retryRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/releases`, {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tag_name: tag,
          name: `ARFAN Assets (${tag})`,
          body: 'Automated private binary asset storage for ARFAN Developer Hub',
          draft: false,
          prerelease: false,
        }),
      });
      if (retryRes.ok) return retryRes.json();
    }
  }

  throw new Error(`GitHub Release init failed (${createRes.status}): ${errTxt.slice(0, 220)}`);
}

async function deleteExistingAssetIfPresent({ owner, repo, release, assetName, token }) {
  const existing = (release.assets || []).find((a) => a.name === assetName);
  if (!existing) return;
  await fetch(`https://api.github.com/repos/${owner}/${repo}/releases/assets/${existing.id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'ARFAN-Serverless-Uploader',
    },
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const supabase = getSupabaseAdmin();
    const auth = await requireAdmin(req, res, supabase);
    if (!auth) return;

    const token = process.env.GITHUB_TOKEN;
    const rawRepo = String(process.env.GITHUB_REPO || '').trim();
    const repoSlug = rawRepo
      .replace(/^https?:\/\/github\.com\//i, '')
      .replace(/\.git$/i, '')
      .replace(/^\/+|\/+$/g, '');
    const tag = String(process.env.GITHUB_RELEASE_TAG || 'arfan-assets').trim();

    if (!token || !repoSlug || !repoSlug.includes('/')) {
      return res.status(503).json({
        error: 'Server GitHub config missing. Set GITHUB_TOKEN and GITHUB_REPO (owner/repo) in Vercel Environment Variables.',
      });
    }

    const [owner, repo] = repoSlug.split('/').map((s) => s.trim());
    const ip = getClientIp(req);
    const contentType = String(req.headers['content-type'] || '').toLowerCase();

    let fileBuffer = null;
    let rawName = '';
    let mimeType = 'application/octet-stream';
    let stagingStoragePath = '';

    if (contentType.includes('application/json')) {
      const raw = await readRawBody(req, 128 * 1024);
      const body = JSON.parse(raw.toString('utf8') || '{}');
      stagingStoragePath = String(body.storagePath || '').trim();
      rawName = String(body.fileName || 'asset.bin').trim();
      mimeType = String(body.mimeType || 'application/octet-stream');

      if (!stagingStoragePath) {
        return res.status(400).json({ error: 'Missing storagePath for large file relay.' });
      }

      const { data: blobData, error: dlErr } = await supabase.storage
        .from('private-files')
        .download(stagingStoragePath);
      if (dlErr || !blobData) {
        throw new Error(`Staging file download failed: ${dlErr?.message || 'not found'}`);
      }
      fileBuffer = Buffer.from(await blobData.arrayBuffer());
    } else {
      rawName = safeDecodeName(req.headers['x-file-name'] || req.query?.fileName || 'asset.bin');
      mimeType = String(req.headers['x-file-type'] || 'application/octet-stream');
      fileBuffer = await readRawBody(req, 4 * 1024 * 1024);
    }

    if (!fileBuffer || fileBuffer.length === 0) {
      return res.status(400).json({ error: 'Empty file buffer.' });
    }
    if (fileBuffer.length > MAX_FILE_BYTES) {
      return res.status(413).json({ error: 'File exceeds maximum 50 MB limit.' });
    }

    const safeBase = rawName.replace(/[^a-zA-Z0-9._-]+/g, '-') || 'asset.bin';
    const ext = getFileExt(safeBase);
    if (!ALLOWED_EXT.has(ext)) {
      return res.status(400).json({ error: `Disallowed file extension: ${ext || 'none'}` });
    }

    const uniqueAssetName = `${Date.now()}-${safeBase}`;
    const release = await ensureRepoPrivateAndRelease({ owner, repo, tag, token });
    await deleteExistingAssetIfPresent({ owner, repo, release, assetName: uniqueAssetName, token });

    const uploadBase = String(release.upload_url || '').replace(/\{.*\}$/, '') ||
      `https://uploads.github.com/repos/${owner}/${repo}/releases/${release.id}/assets`;

    const ghRes = await fetch(`${uploadBase}?name=${encodeURIComponent(uniqueAssetName)}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'ARFAN-Serverless-Uploader',
        'Content-Type': mimeType || 'application/octet-stream',
        'Content-Length': String(fileBuffer.length),
      },
      body: fileBuffer,
    });

    const ghJson = await ghRes.json().catch(() => ({}));
    if (!ghRes.ok || !ghJson?.id) {
      throw new Error(ghJson?.message || `GitHub asset upload failed (${ghRes.status})`);
    }

    if (stagingStoragePath) {
      await supabase.storage.from('private-files').remove([stagingStoragePath]).catch(() => {});
    }

    const storagePath = `gh-asset:${ghJson.id}`;

    await writeAuditLog(supabase, {
      actorId: auth.user.id,
      actorEmail: auth.profile.email,
      action: 'github_release_upload',
      targetType: 'release_asset',
      targetId: String(ghJson.id),
      metadata: { repo: repoSlug, tag, fileName: safeBase, size: fileBuffer.length, storagePath },
      ip,
    });

    return res.status(200).json({
      ok: true,
      assetId: ghJson.id,
      storagePath,
      fileName: safeBase,
      assetName: ghJson.name,
      size: ghJson.size || fileBuffer.length,
      releaseTag: tag,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({ error: err.message || 'GitHub Release upload failed' });
  }
}
