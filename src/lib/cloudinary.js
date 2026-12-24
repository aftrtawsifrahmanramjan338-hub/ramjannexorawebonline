import { supabase } from './supabase.js';

/** Uploads a file to Cloudinary using a short-lived signature from the admin-only API. */
export async function uploadToCloudinary(file, { resourceType = 'auto', onProgress } = {}) {
  if (!file) throw new Error('Choose a file first.');
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  if (sessionError || !session?.access_token) throw new Error('Please sign in again.');

  const signResponse = await fetch('/api/cloudinary-signature', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({ resourceType }),
  });
  const signed = await signResponse.json().catch(() => ({}));
  if (!signResponse.ok) throw new Error(signed.error || 'Could not authorize Cloudinary upload.');

  const form = new FormData();
  form.append('file', file);
  form.append('api_key', signed.apiKey);
  form.append('timestamp', String(signed.timestamp));
  form.append('folder', signed.folder);
  form.append('signature', signed.signature);

  const uploadResponse = await fetch(`https://api.cloudinary.com/v1_1/${signed.cloudName}/${signed.resourceType}/upload`, {
    method: 'POST',
    body: form,
    onUploadProgress: onProgress,
  });
  const result = await uploadResponse.json().catch(() => ({}));
  if (!uploadResponse.ok) throw new Error(result.error?.message || 'Cloudinary upload failed.');
  return {
    public_id: result.public_id,
    secure_url: result.secure_url,
    resource_type: result.resource_type,
    format: result.format,
    bytes: result.bytes,
    width: result.width || null,
    height: result.height || null,
    created_at: result.created_at,
  };
}
