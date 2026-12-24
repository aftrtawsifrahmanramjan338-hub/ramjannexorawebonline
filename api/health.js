import { getSupabaseAdmin } from './_lib/supabaseAdmin.js';

export default async function handler(req, res) {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.from('site_settings').select('brand_name').eq('id', 1).maybeSingle();
    if (error) throw error;
    res.status(200).json({ ok: true, brand: data?.brand_name || 'ARFAN' });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
}
