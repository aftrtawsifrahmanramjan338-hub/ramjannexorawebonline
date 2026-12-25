import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
export const ADMIN_PATH = import.meta.env.VITE_ADMIN_PATH || '/vault-admin';

export const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export const DEFAULT_SETTINGS = {
  id: 1,
  brand_name: 'RAMJAN',
  tagline: 'Official Website',
  hero_eyebrow: 'WELCOME DEVELOPER WEBSITE',
  role_text: 'Creative Developer · Video Creator',
  description: 'Free websites, APK building, bots and API keys — all in one place.',
  avatar_url: '/avatar.png',
  telegram_url: 'https://t.me/your_channel',
  telegram_handle: '@your_channel',
  support_telegram_url: 'https://t.me/your_support',
  support_telegram_handle: '@your_support',
  tiktok_url: 'https://www.tiktok.com/',
  tiktok_handle: '@your_tiktok',
  facebook_url: 'https://www.facebook.com/',
  facebook_handle: 'Official Page',
  whatsapp_url: '',
  whatsapp_handle: '',
  youtube_url: 'https://www.youtube.com/',
  youtube_handle: 'YouTube',
  video_title: 'Developer Preview',
  video_url: '',
  community_popup_enabled: true,
  community_popup_title: 'Join Community',
  community_popup_subtitle: 'Get instant project drops, source updates and direct support.',
  maintenance_mode: false,
  maintenance_message: 'We are upgrading servers. Back shortly!',
  anti_inspect_enabled: true,
  anti_copy_enabled: true,
  code_snippet_filename: 'app.js',
  code_snippet_lines: [
    'const dev = "CREATOR";',
    'const stack = ["Web", "APK", "Bots", "Security"];',
    'const status = "100% Free & Secured";',
    'export default { dev, stack, status };',
  ],
  explore_items: [
    { num: '01', title: 'Free Website', desc: 'build & host', target: 'Free Web' },
    { num: '02', title: 'APK Building', desc: 'apps for Android', target: 'APK' },
    { num: '03', title: 'Bot Making', desc: 'smart automation', target: 'BOT' },
    { num: '04', title: 'API Key', desc: 'instant access', target: 'API' },
  ],
};
