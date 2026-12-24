import crypto from 'node:crypto';
import { getSupabaseAdmin, requireAdmin } from './_lib/supabaseAdmin.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST required' });
  try {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    if (!cloudName || !apiKey || !apiSecret) {
      return res.status(503).json({ error: 'Cloudinary server configuration is incomplete.' });
    }

    const supabase = getSupabaseAdmin();
    const auth = await requireAdmin(req, res, supabase);
    if (!auth) return;

    const resourceType = ['image', 'video', 'raw', 'auto'].includes(req.body?.resourceType)
      ? req.body.resourceType : 'auto';
    const folder = 'arfan-website';
    const timestamp = Math.floor(Date.now() / 1000);
    const params = { folder, timestamp };
    const toSign = Object.keys(params).sort().map((key) => `${key}=${params[key]}`).join('&');
    const signature = crypto.createHash('sha1').update(`${toSign}${apiSecret}`).digest('hex');

    return res.status(200).json({ cloudName, apiKey, timestamp, signature, folder, resourceType });
  } catch (error) {
    return res.status(500).json({ error: error?.message || 'Unable to create upload signature.' });
  }
}
