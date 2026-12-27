import { supabase } from './supabase.js';

export async function uploadMotionAsset(file, onProgress) {
  if (!file) throw new Error('ফাইল নির্বাচন করুন।');
  if (!supabase) throw new Error('Supabase সেটআপ করা নেই।');
  const { data: { session }, error } = await supabase.auth.getSession();
  if (error || !session?.access_token) throw new Error('Upload করতে আগে Login করুন।');
  const isImage = file.type.startsWith('image/');
  const isAudio = file.type.startsWith('audio/');
  const isVideo = file.type.startsWith('video/');
  const isSubtitle = /\.(srt|txt)$/i.test(file.name);
  if (!isImage && !isAudio && !isVideo && !isSubtitle) throw new Error('শুধু Image, Audio, Video, SRT বা TXT ফাইল আপলোড করুন।');
  if (file.size > 90 * 1024 * 1024) throw new Error('একটি ফাইল সর্বোচ্চ 90 MB হতে পারবে।');
  const resourceType = isImage ? 'image' : (isAudio || isVideo ? 'video' : 'raw');
  const signRes = await fetch('/api/motion-upload-signature', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
    body: JSON.stringify({ resourceType }),
  });
  const signed = await signRes.json().catch(() => ({}));
  if (!signRes.ok) throw new Error(signed.error || 'Upload অনুমোদন পাওয়া যায়নি।');
  const form = new FormData();
  form.append('file', file);
  form.append('api_key', signed.apiKey);
  form.append('timestamp', String(signed.timestamp));
  form.append('folder', signed.folder);
  form.append('signature', signed.signature);
  const response = await fetch(`https://api.cloudinary.com/v1_1/${signed.cloudName}/${resourceType}/upload`, { method: 'POST', body: form });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result?.error?.message || 'Cloudinary upload ব্যর্থ হয়েছে।');
  onProgress?.(100);
  return {
    name: file.name,
    kind: isImage ? 'image' : isAudio ? 'audio' : isVideo ? 'video' : 'subtitle',
    url: result.secure_url,
    publicId: result.public_id,
    resourceType: result.resource_type,
    bytes: result.bytes,
    format: result.format,
    duration: result.duration || null,
    width: result.width || null,
    height: result.height || null,
  };
}
