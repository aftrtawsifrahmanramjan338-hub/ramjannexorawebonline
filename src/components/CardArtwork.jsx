import React from 'react';

export const ICON_CATALOG = [
  {
    id: 'website',
    label: 'Website / Web',
    ribbon: 'WEB',
    keywords: ['web', 'website', 'site', 'html', 'css', 'landing', 'portfolio', 'template', 'ui', 'frontend', 'resource'],
  },
  {
    id: 'apk',
    label: 'APK / Mobile App',
    ribbon: 'APK',
    keywords: ['apk', 'android', 'app', 'mobile', 'builder', 'mod', 'ipa', 'ios', 'phone'],
  },
  {
    id: 'bot',
    label: 'Bot / Automation',
    ribbon: 'BOT',
    keywords: ['bot', 'telegram', 'discord', 'auto', 'automation', 'whatsapp', 'assistant', 'robot', 'spam', 'scraper'],
  },
  {
    id: 'security',
    label: 'Security / Lock',
    ribbon: 'SEC',
    keywords: ['security', 'secure', 'shield', 'protect', 'encrypt', 'lock', 'obfuscate', 'firewall', 'anti', 'guard', 'auth'],
  },
  {
    id: 'api',
    label: 'API / Key / Token',
    ribbon: 'API',
    keywords: ['api', 'key', 'token', 'endpoint', 'webhook', 'rest', 'graphql', 'json', 'sdk', 'authkey'],
  },
  {
    id: 'review',
    label: 'Review / Hosting',
    ribbon: 'REV',
    keywords: ['review', 'host', 'hosting', 'audit', 'check', 'verify', 'inspect', 'rating', 'feedback', 'guide'],
  },
  {
    id: 'pctools',
    label: 'PC Tools / Terminal',
    ribbon: 'PC',
    keywords: ['pc', 'windows', 'desktop', 'system', 'utility', 'terminal', 'cmd', 'software', 'exe', 'toolkit', 'laptop'],
  },
  {
    id: 'ai',
    label: 'AI / Neural',
    ribbon: 'AI',
    keywords: ['ai', 'gpt', 'llm', 'neural', 'smart', 'brain', 'prompt', 'chat', 'gemini', 'claude', 'ml', 'model'],
  },
  {
    id: 'code',
    label: 'Code / Script',
    ribbon: 'CODE',
    keywords: ['code', 'script', 'source', 'js', 'python', 'php', 'node', 'react', 'snippet', 'dev', 'github', 'repo'],
  },
  {
    id: 'cloud',
    label: 'Cloud / Server',
    ribbon: 'CLD',
    keywords: ['cloud', 'server', 'vps', 'deploy', 'vercel', 'netlify', 'render', 'cdn', 'domain', 'network'],
  },
  {
    id: 'database',
    label: 'Database / Vault',
    ribbon: 'DB',
    keywords: ['database', 'db', 'sql', 'mongo', 'supabase', 'firebase', 'data', 'storage', 'vault', 'backup'],
  },
  {
    id: 'game',
    label: 'Gaming / Mod',
    ribbon: 'GAME',
    keywords: ['game', 'gaming', 'ff', 'free fire', 'pubg', 'panel', 'hud', 'sensi', 'booster', 'fps', 'uid', 'play'],
  },
  {
    id: 'video',
    label: 'Video / Media',
    ribbon: 'VID',
    keywords: ['video', 'tutorial', 'media', 'youtube', 'tiktok', 'reel', 'stream', 'audio', 'music', 'course', 'edit'],
  },
  {
    id: 'rocket',
    label: 'Booster / Launch',
    ribbon: 'FAST',
    keywords: ['boost', 'rocket', 'speed', 'fast', 'turbo', 'launch', 'optimize', 'performance', 'growth'],
  },
  {
    id: 'diamond',
    label: 'VIP / Premium',
    ribbon: 'VIP',
    keywords: ['vip', 'pro', 'premium', 'exclusive', 'gold', 'elite', 'special', 'paid', 'bonus', 'gift'],
  },
  {
    id: 'download',
    label: 'Files / Archive',
    ribbon: 'FILE',
    keywords: ['file', 'download', 'zip', 'archive', 'pack', 'bundle', 'kit', 'asset', 'doc', 'pdf', 'drop'],
  },
];

export const ICON_STYLES = ICON_CATALOG.map((item) => item.id);

export const ICON_TO_CLASS = {
  website: 'card-resource',
  apk: 'apk-card',
  bot: 'bot-card',
  security: 'security-card',
  shield: 'security-card',
  api: 'api-card',
  review: 'review-card',
  pctools: 'pctools-card',
  terminal: 'pctools-card',
  ai: 'ai-card',
  code: 'code-card',
  cloud: 'cloud-card',
  database: 'db-card',
  game: 'game-card',
  video: 'video-card',
  rocket: 'rocket-card',
  diamond: 'diamond-card',
  download: 'download-card',
};

export const CARD_ANIMATIONS = [
  { id: 'default', label: 'Default Conic Sweep', desc: 'Classic rotating blue-white light border' },
  { id: 'pulse-neon', label: 'Pulse Neon Aura', desc: 'Rhythmic cyan-blue neon glow pulse' },
  { id: 'orbit-spin', label: 'Fast Orbit Spin', desc: 'High-speed glowing border rotation' },
  { id: 'cyber-glow', label: 'Cyber Float Glow', desc: 'Soft floating hover with luminous aura' },
  { id: 'float-3d', label: 'Floating 3D Levitation', desc: 'Smooth 3D levitation and gentle scale' },
  { id: 'matrix-scan', label: 'Matrix Laser Scan', desc: 'Vertical laser beam sweeping across card' },
  { id: 'aurora-wave', label: 'Aurora Prism Border', desc: 'Multi-hue aurora gradient border sweep' },
  { id: 'electric-arc', label: 'Electric Lightning Arc', desc: 'High-voltage electric border surge' },
  { id: 'holo-shimmer', label: 'Hologram Glass Shimmer', desc: 'Diagonal holographic glass reflection' },
  { id: 'radar-ping', label: 'Radar Sonar Ping', desc: 'Expanding sonar rings from center icon' },
  { id: 'quantum-breathe', label: 'Quantum Core Breathe', desc: 'Deep breathing zoom on icon & core' },
  { id: 'glitch-cyber', label: 'Cyber Glitch Pulse', desc: 'Subtle cyberpunk chromatic flash' },
];

export function suggestIconForTitle(title = '') {
  const lower = String(title).toLowerCase().trim();
  if (!lower) return null;
  for (const item of ICON_CATALOG) {
    if (item.keywords.some((kw) => lower.includes(kw))) {
      return item;
    }
  }
  return null;
}

export const CardRings = () => (
  <>
    <span className="sec-glow" />
    <span className="sec-pulse" />
    <span className="sec-pulse sec-pulse-2" />
    <svg className="sec-ring sec-ring-a" viewBox="0 0 100 100" fill="none">
      <circle cx="50" cy="50" r="48" stroke="rgba(0, 242, 254, 0.45)" strokeWidth="1" strokeDasharray="1.5 5.5" strokeLinecap="round" />
      <circle cx="50" cy="2" r="2.4" fill="#00F2FE" />
    </svg>
    <svg className="sec-ring sec-ring-b" viewBox="0 0 100 100" fill="none">
      <circle cx="50" cy="50" r="44" stroke="rgba(56, 189, 248, 0.65)" strokeWidth="1.4" strokeDasharray="26 70 12 60" strokeLinecap="round" />
      <circle cx="50" cy="94" r="1.8" fill="#38BDF8" />
    </svg>
  </>
);

export const CardDots = () => (
  <>
    <i className="sec-dot d1" />
    <i className="sec-dot d2" />
    <i className="sec-dot d3" />
    <i className="sec-dot d4" />
  </>
);

export function CardArtwork({ style, uid = 'x' }) {
  switch (style) {
    case 'apk':
      return (
        <svg className="sec-art" viewBox="0 0 100 110" fill="none">
          <defs>
            <linearGradient id={`apkS-${uid}`} x1="0" y1="0" x2="100" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" />
              <stop offset="1" stopColor="#38BDF8" />
            </linearGradient>
            <linearGradient id={`apkF-${uid}`} x1="0" y1="0" x2="0" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" stopOpacity="0.25" />
              <stop offset="1" stopColor="#0038FF" stopOpacity="0.08" />
            </linearGradient>
          </defs>
          <g className="apk-cube apk-el">
            <path d="M50 28L78 43V74L50 90L22 74V43Z" fill={`url(#apkF-${uid})`} stroke={`url(#apkS-${uid})`} strokeWidth="3" strokeLinejoin="round" />
            <path d="M50 28L78 43L50 58L22 43Z" fill="rgba(255,255,255,0.16)" />
            <path d="M22 43L50 58L78 43M50 58V90" stroke="rgba(255,255,255,0.45)" strokeWidth="1.6" strokeLinejoin="round" />
            <circle cx="36" cy="72" r="2.2" fill="#00F2FE" />
            <circle cx="64" cy="72" r="2.2" fill="#38BDF8" />
          </g>
          <g className="apk-arrow apk-el">
            <path d="M50 4V26M41 18L50 27L59 18" stroke="#fff" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <rect x="28" y="98" width="44" height="4.5" rx="2.25" fill="rgba(255,255,255,0.14)" />
          <rect className="apk-fill apk-el" x="28" y="98" width="44" height="4.5" rx="2.25" fill={`url(#apkS-${uid})`} />
        </svg>
      );
    case 'bot':
      return (
        <svg className="sec-art" viewBox="0 0 100 110" fill="none">
          <defs>
            <linearGradient id={`botS-${uid}`} x1="0" y1="0" x2="100" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" />
              <stop offset="1" stopColor="#38BDF8" />
            </linearGradient>
            <linearGradient id={`botF-${uid}`} x1="0" y1="0" x2="0" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" stopOpacity="0.25" />
              <stop offset="1" stopColor="#0038FF" stopOpacity="0.08" />
            </linearGradient>
          </defs>
          <g className="bot-body bot-el">
            <path d="M50 26V15" stroke={`url(#botS-${uid})`} strokeWidth="3" strokeLinecap="round" />
            <circle className="bot-beacon bot-el" cx="50" cy="11" r="4.2" fill="#00F2FE" />
            <rect x="14" y="42" width="8" height="16" rx="3.5" fill={`url(#botS-${uid})`} />
            <rect x="78" y="42" width="8" height="16" rx="3.5" fill={`url(#botS-${uid})`} />
            <rect x="22" y="26" width="56" height="48" rx="15" fill={`url(#botF-${uid})`} stroke={`url(#botS-${uid})`} strokeWidth="3" />
            <rect x="29" y="33" width="42" height="34" rx="10" fill="rgba(0, 26, 153, 0.35)" opacity="0.9" />
            <g className="bot-eyes bot-el">
              <rect className="bot-eye bot-el" x="37" y="41" width="7" height="11" rx="3.5" fill="#00F2FE" />
              <rect className="bot-eye bot-el" x="56" y="41" width="7" height="11" rx="3.5" fill="#00F2FE" />
            </g>
            <rect className="bot-bar b1 bot-el" x="37.1" y="55" width="3" height="8" rx="1.5" fill="#fff" />
            <rect className="bot-bar b2 bot-el" x="42.8" y="55" width="3" height="8" rx="1.5" fill="#fff" />
            <rect className="bot-bar b3 bot-el" x="48.5" y="55" width="3" height="8" rx="1.5" fill="#fff" />
            <rect className="bot-bar b4 bot-el" x="54.2" y="55" width="3" height="8" rx="1.5" fill="#fff" />
            <rect className="bot-bar b5 bot-el" x="59.9" y="55" width="3" height="8" rx="1.5" fill="#fff" />
            <rect x="34" y="78" width="32" height="16" rx="8" fill={`url(#botF-${uid})`} stroke={`url(#botS-${uid})`} strokeWidth="2.4" />
            <circle cx="50" cy="86" r="2.6" fill="#00F2FE" />
          </g>
          <path className="bot-spark bot-el" d="M88 16v8M84 20h8" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'security':
    case 'shield':
      return (
        <svg className="sec-shield-svg" viewBox="0 0 100 110" fill="none">
          <defs>
            <linearGradient id={`secGS-${uid}`} x1="14" y1="8" x2="86" y2="102" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" />
              <stop offset="1" stopColor="#38BDF8" />
            </linearGradient>
            <linearGradient id={`secGF-${uid}`} x1="50" y1="8" x2="50" y2="102" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" stopOpacity="0.25" />
              <stop offset="1" stopColor="#0038FF" stopOpacity="0.08" />
            </linearGradient>
            <linearGradient id={`secGB-${uid}`} x1="0" y1="-20" x2="0" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" stopOpacity="0" />
              <stop offset="1" stopColor="#00F2FE" stopOpacity="0.65" />
            </linearGradient>
            <clipPath id={`secC-${uid}`}>
              <path d="M50 8 C60 15 74 19 86 20 V52 C86 76 71 92 50 102 C29 92 14 76 14 52 V20 C26 19 40 15 50 8 Z" />
            </clipPath>
          </defs>
          <path d="M50 8 C60 15 74 19 86 20 V52 C86 76 71 92 50 102 C29 92 14 76 14 52 V20 C26 19 40 15 50 8 Z" fill={`url(#secGF-${uid})`} />
          <g clipPath={`url(#secC-${uid})`}>
            <g stroke="rgba(0, 242, 254, 0.2)" strokeWidth="0.8">
              <path d="M14 32H86M14 46H86M14 60H86M14 74H86M14 88H86" />
              <path d="M32 8V102M50 8V102M68 8V102" />
            </g>
            <g className="sec-scan">
              <rect x="0" y="-20" width="100" height="20" fill={`url(#secGB-${uid})`} />
              <rect x="0" y="-0.8" width="100" height="1.8" fill="#ffffff" opacity="0.95" />
            </g>
          </g>
          <path className="sec-shield-line" d="M50 8 C60 15 74 19 86 20 V52 C86 76 71 92 50 102 C29 92 14 76 14 52 V20 C26 19 40 15 50 8 Z" stroke={`url(#secGS-${uid})`} strokeWidth="3" strokeLinejoin="round" />
          <g className="sec-lock">
            <path className="sec-shackle" d="M42 54V47a8 8 0 0 1 16 0V54" stroke="#ffffff" strokeWidth="3.6" strokeLinecap="round" fill="none" />
            <rect x="37" y="54" width="26" height="21" rx="5" fill="#ffffff" />
            <circle cx="50" cy="63" r="3" fill="rgba(0, 26, 153, 0.35)" />
            <rect x="48.8" y="64" width="2.4" height="6" rx="1.2" fill="rgba(0, 26, 153, 0.35)" />
          </g>
        </svg>
      );
    case 'api':
      return (
        <svg className="sec-art" viewBox="0 0 100 110" fill="none">
          <defs>
            <linearGradient id={`apS-${uid}`} x1="18" y1="14" x2="82" y2="90" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" />
              <stop offset="1" stopColor="#38BDF8" />
            </linearGradient>
            <linearGradient id={`apF-${uid}`} x1="0" y1="14" x2="0" y2="90" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" stopOpacity="0.25" />
              <stop offset="1" stopColor="#0038FF" stopOpacity="0.10" />
            </linearGradient>
            <linearGradient id={`apK-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="1" stopColor="#00F2FE" />
            </linearGradient>
          </defs>
          <g transform="translate(0 3)">
            <polygon points="50,14 82,33 82,71 50,90 18,71 18,33" fill={`url(#apF-${uid})`} stroke={`url(#apS-${uid})`} strokeWidth="2.4" strokeLinejoin="round" />
            <path className="api-trace" d="M50 14 L82 33 L82 71 L50 90 L18 71 L18 33 Z" pathLength="100" stroke="#00F2FE" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            <g transform="rotate(45 50 52)">
              <circle cx="38" cy="52" r="10" fill="none" stroke={`url(#apK-${uid})`} strokeWidth="4.2" />
              <circle cx="38" cy="52" r="3" fill="#00F2FE" />
              <rect x="47" y="49.4" width="26" height="5.2" rx="2.6" fill={`url(#apK-${uid})`} />
              <rect x="61" y="54" width="5" height="8.5" rx="2" fill={`url(#apK-${uid})`} />
              <rect x="68" y="54" width="5" height="12" rx="2" fill="#00F2FE" />
            </g>
            <line x1="3" y1="52" x2="17" y2="52" stroke="rgba(0, 242, 254, 0.35)" strokeWidth="1.5" strokeLinecap="round" />
            <circle className="api-pkt api-in i1 api-el" cx="4" cy="52" r="2.3" fill="#00F2FE" />
            <line x1="83" y1="52" x2="97" y2="52" stroke="rgba(0, 242, 254, 0.35)" strokeWidth="1.5" strokeLinecap="round" />
            <circle className="api-pkt api-out o1 api-el" cx="84" cy="52" r="2.3" fill="#fff" />
          </g>
        </svg>
      );
    case 'review':
      return (
        <svg className="sec-art" viewBox="0 0 100 110" fill="none">
          <defs>
            <linearGradient id={`rvS-${uid}`} x1="0" y1="0" x2="100" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" />
              <stop offset="1" stopColor="#38BDF8" />
            </linearGradient>
            <linearGradient id={`rvF-${uid}`} x1="0" y1="0" x2="0" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" stopOpacity="0.25" />
              <stop offset="1" stopColor="#0038FF" stopOpacity="0.08" />
            </linearGradient>
          </defs>
          <rect x="20" y="12" width="52" height="72" rx="8" fill={`url(#rvF-${uid})`} stroke={`url(#rvS-${uid})`} strokeWidth="3" />
          <rect x="29" y="22" width="20" height="4.5" rx="2.25" fill="#00F2FE" />
          <rect className="rv-line l1" x="29" y="32" width="34" height="3.6" rx="1.8" fill="#fff" opacity="0.85" />
          <rect className="rv-line l2" x="29" y="40" width="28" height="3.6" rx="1.8" fill="#fff" opacity="0.85" />
          <rect className="rv-line l3" x="29" y="48" width="32" height="3.6" rx="1.8" fill="#fff" opacity="0.85" />
          <g transform="translate(35 68)">
            <polygon className="rv-star s1 rv-el" points="0,-5.2 1.29,-1.78 4.95,-1.61 2.09,0.68 3.06,4.21 0,2.2 -3.06,4.21 -2.09,0.68 -4.95,-1.61 -1.29,-1.78" fill="#00F2FE" />
          </g>
          <g transform="translate(46 68)">
            <polygon className="rv-star s2 rv-el" points="0,-5.2 1.29,-1.78 4.95,-1.61 2.09,0.68 3.06,4.21 0,2.2 -3.06,4.21 -2.09,0.68 -4.95,-1.61 -1.29,-1.78" fill="#00F2FE" />
          </g>
          <g transform="translate(57 68)">
            <polygon className="rv-star s3 rv-el" points="0,-5.2 1.29,-1.78 4.95,-1.61 2.09,0.68 3.06,4.21 0,2.2 -3.06,4.21 -2.09,0.68 -4.95,-1.61 -1.29,-1.78" fill="#00F2FE" />
          </g>
          <g className="rv-check rv-el">
            <circle cx="26" cy="86" r="11" fill="rgba(0, 26, 153, 0.35)" stroke={`url(#rvS-${uid})`} strokeWidth="2.4" />
            <path d="M20.5 86.2l4 4 7.2-8" stroke="#00F2FE" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <g className="rv-glass rv-el">
            <circle cx="72" cy="66" r="14" fill="rgba(0, 242, 254, 0.18)" stroke="#38BDF8" strokeWidth="3.5" />
            <path d="M82.5 76.5L94 88" stroke="#38BDF8" strokeWidth="5.5" strokeLinecap="round" />
          </g>
        </svg>
      );
    case 'pctools':
    case 'terminal':
      return (
        <svg className="sec-art" viewBox="0 0 100 110" fill="none">
          <defs>
            <linearGradient id={`pcS-${uid}`} x1="0" y1="0" x2="100" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" />
              <stop offset="1" stopColor="#38BDF8" />
            </linearGradient>
            <linearGradient id={`pcF-${uid}`} x1="0" y1="0" x2="0" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" stopOpacity="0.25" />
              <stop offset="1" stopColor="#0038FF" stopOpacity="0.08" />
            </linearGradient>
            <linearGradient id={`pcSh-${uid}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.4" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <clipPath id={`pcSc-${uid}`}>
              <rect x="20" y="28" width="60" height="38" rx="3" />
            </clipPath>
          </defs>
          <g className="pc-body pc-el">
            <rect x="12" y="20" width="76" height="54" rx="8" fill={`url(#pcF-${uid})`} stroke={`url(#pcS-${uid})`} strokeWidth="3" />
            <rect x="20" y="28" width="60" height="38" rx="3" fill="rgba(0, 26, 153, 0.35)" />
            <g clipPath={`url(#pcSc-${uid})`}>
              <rect className="pc-shimmer" x="-30" y="28" width="30" height="38" fill={`url(#pcSh-${uid})`} />
            </g>
            <rect className="pc-line l1 pc-el" x="26" y="35" width="30" height="3.4" rx="1.7" fill="#00F2FE" />
            <rect className="pc-line l2 pc-el" x="26" y="43" width="42" height="3.4" rx="1.7" fill="#fff" opacity="0.85" />
            <rect className="pc-line l3 pc-el" x="26" y="51" width="24" height="3.4" rx="1.7" fill="#fff" opacity="0.6" />
            <rect className="pc-cursor pc-el" x="53" y="50" width="3" height="6" rx="1" fill="#00F2FE" />
            <path d="M44 74V84M56 74V84" stroke={`url(#pcS-${uid})`} strokeWidth="3" strokeLinecap="round" />
            <rect x="32" y="84" width="36" height="6" rx="3" fill={`url(#pcF-${uid})`} stroke={`url(#pcS-${uid})`} strokeWidth="2.4" />
          </g>
          <circle cx="82" cy="78" r="15" fill="rgba(0, 26, 153, 0.55)" stroke={`url(#pcS-${uid})`} strokeWidth="2.4" />
          <g className="pc-gear pc-el">
            <path
              d="M82 66.5V70M82 86V89.5M70.5 78H74M90 78H93.5M73.9 69.9L76.4 72.4M87.6 83.6L90.1 86.1M90.1 69.9L87.6 72.4M76.4 83.6L73.9 86.1"
              stroke="#fff"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle cx="82" cy="78" r="7.5" fill={`url(#pcF-${uid})`} stroke="#00F2FE" strokeWidth="2.4" />
            <circle cx="82" cy="78" r="2.6" fill="#00F2FE" />
          </g>
          <path className="pc-spark pc-el" d="M14 12v8M10 16h8" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'ai':
      return (
        <svg className="sec-art" viewBox="0 0 100 110" fill="none">
          <defs>
            <linearGradient id={`aiS-${uid}`} x1="12" y1="14" x2="88" y2="96" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" />
              <stop offset="1" stopColor="#38BDF8" />
            </linearGradient>
            <linearGradient id={`aiF-${uid}`} x1="0" y1="0" x2="0" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" stopOpacity="0.28" />
              <stop offset="1" stopColor="#0038FF" stopOpacity="0.08" />
            </linearGradient>
          </defs>
          <g className="ai-core ai-el">
            <circle cx="50" cy="54" r="28" fill={`url(#aiF-${uid})`} stroke={`url(#aiS-${uid})`} strokeWidth="2.6" strokeDasharray="6 4" />
            <line x1="50" y1="54" x2="32" y2="38" stroke="#38BDF8" strokeWidth="2" />
            <line x1="50" y1="54" x2="68" y2="38" stroke="#38BDF8" strokeWidth="2" />
            <line x1="50" y1="54" x2="32" y2="70" stroke="#38BDF8" strokeWidth="2" />
            <line x1="50" y1="54" x2="68" y2="70" stroke="#38BDF8" strokeWidth="2" />
            <circle className="ai-node n1 ai-el" cx="32" cy="38" r="4.5" fill="#00F2FE" />
            <circle className="ai-node n2 ai-el" cx="68" cy="38" r="4.5" fill="#00F2FE" />
            <circle className="ai-node n3 ai-el" cx="32" cy="70" r="4.5" fill="#38BDF8" />
            <circle className="ai-node n4 ai-el" cx="68" cy="70" r="4.5" fill="#38BDF8" />
            <circle cx="50" cy="54" r="10.5" fill="rgba(0, 26, 153, 0.65)" stroke="#fff" strokeWidth="2.4" />
            <path className="ai-spark ai-el" d="M50 46L52.2 51.8L58 54L52.2 56.2L50 62L47.8 56.2L42 54L47.8 51.8Z" fill="#fff" />
          </g>
          <path className="bot-spark bot-el" d="M84 18v8M80 22h8" stroke="#00F2FE" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'code':
      return (
        <svg className="sec-art" viewBox="0 0 100 110" fill="none">
          <defs>
            <linearGradient id={`cdS-${uid}`} x1="0" y1="0" x2="100" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" />
              <stop offset="1" stopColor="#38BDF8" />
            </linearGradient>
            <linearGradient id={`cdF-${uid}`} x1="0" y1="0" x2="0" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" stopOpacity="0.26" />
              <stop offset="1" stopColor="#0038FF" stopOpacity="0.08" />
            </linearGradient>
          </defs>
          <g className="code-win code-el">
            <rect x="12" y="20" width="76" height="68" rx="10" fill={`url(#cdF-${uid})`} stroke={`url(#cdS-${uid})`} strokeWidth="2.8" />
            <path d="M13 35H87" stroke="rgba(0, 242, 254, 0.45)" strokeWidth="1.5" />
            <circle cx="22" cy="27.5" r="2.2" fill="#fff" />
            <circle cx="30" cy="27.5" r="2.2" fill="#00F2FE" />
            <circle cx="38" cy="27.5" r="2.2" fill="#38BDF8" />
            <path className="code-bracket l code-el" d="M34 48L24 58L34 68" stroke="#fff" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
            <path className="code-bracket r code-el" d="M66 48L76 58L66 68" stroke="#fff" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
            <path className="code-slash code-el" d="M55 44L45 72" stroke="#00F2FE" strokeWidth="3.6" strokeLinecap="round" />
            <rect className="pc-line l1 pc-el" x="24" y="76" width="52" height="3.5" rx="1.75" fill="#00F2FE" opacity="0.8" />
          </g>
        </svg>
      );
    case 'cloud':
      return (
        <svg className="sec-art" viewBox="0 0 100 110" fill="none">
          <defs>
            <linearGradient id={`clS-${uid}`} x1="0" y1="0" x2="100" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" />
              <stop offset="1" stopColor="#38BDF8" />
            </linearGradient>
            <linearGradient id={`clF-${uid}`} x1="0" y1="0" x2="0" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" stopOpacity="0.28" />
              <stop offset="1" stopColor="#0038FF" stopOpacity="0.1" />
            </linearGradient>
          </defs>
          <g className="cloud-body cloud-el">
            <path
              d="M28 72H73C81.8 72 88 65.4 88 57C88 49.4 82.4 43.2 75 42.2C73 29.8 62.4 20.5 49.5 20.5C37.2 20.5 27 29.2 24.6 40.8C16.8 42.2 11 49 11 57C11 65.3 18.6 72 28 72Z"
              fill={`url(#clF-${uid})`}
              stroke={`url(#clS-${uid})`}
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </g>
          <g className="cloud-up cloud-el">
            <path d="M40 62V44M34 50L40 43L46 50" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <g className="cloud-dn cloud-el">
            <path d="M60 44V62M54 56L60 63L66 56" stroke="#00F2FE" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <line x1="28" y1="84" x2="72" y2="84" stroke="rgba(0, 242, 254, 0.35)" strokeWidth="2.5" strokeLinecap="round" />
          <circle className="api-pkt api-in i1 api-el" cx="30" cy="84" r="3" fill="#fff" />
        </svg>
      );
    case 'database':
      return (
        <svg className="sec-art" viewBox="0 0 100 110" fill="none">
          <defs>
            <linearGradient id={`dbS-${uid}`} x1="0" y1="0" x2="100" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" />
              <stop offset="1" stopColor="#38BDF8" />
            </linearGradient>
            <linearGradient id={`dbF-${uid}`} x1="0" y1="0" x2="0" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" stopOpacity="0.26" />
              <stop offset="1" stopColor="#0038FF" stopOpacity="0.08" />
            </linearGradient>
          </defs>
          <g className="db-stack db-el">
            <ellipse cx="50" cy="26" rx="30" ry="10" fill={`url(#dbF-${uid})`} stroke={`url(#dbS-${uid})`} strokeWidth="2.8" />
            <path d="M20 26V46C20 51.5 33.4 56 50 56C66.6 56 80 51.5 80 46V26" fill={`url(#dbF-${uid})`} stroke={`url(#dbS-${uid})`} strokeWidth="2.8" />
            <path d="M20 46V66C20 71.5 33.4 76 50 76C66.6 76 80 71.5 80 66V46" fill={`url(#dbF-${uid})`} stroke={`url(#dbS-${uid})`} strokeWidth="2.8" />
            <path d="M20 66V86C20 91.5 33.4 96 50 96C66.6 96 80 91.5 80 86V66" fill={`url(#dbF-${uid})`} stroke={`url(#dbS-${uid})`} strokeWidth="2.8" />
            <circle className="db-led l1 db-el" cx="31" cy="41" r="2.6" fill="#fff" />
            <circle className="db-led l2 db-el" cx="31" cy="61" r="2.6" fill="#00F2FE" />
            <circle className="db-led l3 db-el" cx="31" cy="81" r="2.6" fill="#38BDF8" />
            <rect x="40" y="39.5" width="24" height="3" rx="1.5" fill="rgba(255,255,255,0.65)" />
            <rect x="40" y="59.5" width="24" height="3" rx="1.5" fill="rgba(0,242,254,0.8)" />
            <rect x="40" y="79.5" width="24" height="3" rx="1.5" fill="rgba(255,255,255,0.65)" />
          </g>
        </svg>
      );
    case 'game':
      return (
        <svg className="sec-art" viewBox="0 0 100 110" fill="none">
          <defs>
            <linearGradient id={`gmS-${uid}`} x1="0" y1="0" x2="100" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" />
              <stop offset="1" stopColor="#38BDF8" />
            </linearGradient>
            <linearGradient id={`gmF-${uid}`} x1="0" y1="0" x2="0" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" stopOpacity="0.28" />
              <stop offset="1" stopColor="#0038FF" stopOpacity="0.08" />
            </linearGradient>
          </defs>
          <g className="game-pad game-el">
            <path d="M50 28V16" stroke={`url(#gmS-${uid})`} strokeWidth="2.6" strokeLinecap="round" />
            <path
              d="M27 32H73C81 32 87 39 89 51L91 72C92 81 84 87 77 83L65 73H35L23 83C16 87 8 81 9 72L11 51C13 39 19 32 27 32Z"
              fill={`url(#gmF-${uid})`}
              stroke={`url(#gmS-${uid})`}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path d="M29 45V61M21 53H37" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" />
            <circle className="game-btn b1 game-el" cx="68" cy="47" r="3.4" fill="#00F2FE" />
            <circle className="game-btn b2 game-el" cx="76" cy="54" r="3.4" fill="#fff" />
            <circle className="game-btn b3 game-el" cx="68" cy="61" r="3.4" fill="#38BDF8" />
            <circle className="game-btn b4 game-el" cx="60" cy="54" r="3.4" fill="#fff" />
          </g>
        </svg>
      );
    case 'video':
      return (
        <svg className="sec-art" viewBox="0 0 100 110" fill="none">
          <defs>
            <linearGradient id={`vdS-${uid}`} x1="0" y1="0" x2="100" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" />
              <stop offset="1" stopColor="#38BDF8" />
            </linearGradient>
            <linearGradient id={`vdF-${uid}`} x1="0" y1="0" x2="0" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" stopOpacity="0.28" />
              <stop offset="1" stopColor="#0038FF" stopOpacity="0.08" />
            </linearGradient>
          </defs>
          <rect x="12" y="24" width="76" height="56" rx="12" fill={`url(#vdF-${uid})`} stroke={`url(#vdS-${uid})`} strokeWidth="2.8" />
          <circle className="vid-ring vid-el" cx="50" cy="52" r="18" stroke="#00F2FE" strokeWidth="2" strokeDasharray="4 4" />
          <path className="vid-play vid-el" d="M44 41L63 52L44 63Z" fill="#fff" stroke="#00F2FE" strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="20" y="88" width="60" height="4" rx="2" fill="rgba(255,255,255,0.18)" />
          <rect className="apk-fill apk-el" x="20" y="88" width="60" height="4" rx="2" fill="#00F2FE" />
        </svg>
      );
    case 'rocket':
      return (
        <svg className="sec-art" viewBox="0 0 100 110" fill="none">
          <defs>
            <linearGradient id={`rkS-${uid}`} x1="0" y1="0" x2="100" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" />
              <stop offset="1" stopColor="#38BDF8" />
            </linearGradient>
            <linearGradient id={`rkF-${uid}`} x1="0" y1="0" x2="0" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" stopOpacity="0.28" />
              <stop offset="1" stopColor="#0038FF" stopOpacity="0.08" />
            </linearGradient>
          </defs>
          <g className="rocket-ship rocket-el">
            <path d="M50 12C64 26 68 46 64 68H36C32 46 36 26 50 12Z" fill={`url(#rkF-${uid})`} stroke={`url(#rkS-${uid})`} strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M36 52L22 68L36 68Z" fill={`url(#rkF-${uid})`} stroke={`url(#rkS-${uid})`} strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M64 52L78 68L64 68Z" fill={`url(#rkF-${uid})`} stroke={`url(#rkS-${uid})`} strokeWidth="2.4" strokeLinejoin="round" />
            <circle cx="50" cy="40" r="7.5" fill="rgba(0, 26, 153, 0.55)" stroke="#fff" strokeWidth="2.4" />
            <path className="rocket-flame rocket-el" d="M42 72L50 96L58 72Z" fill="#00F2FE" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
          </g>
          <path className="bot-spark bot-el" d="M20 24v8M16 28h8" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
          <path className="pc-spark pc-el" d="M82 28v8M78 32h8" stroke="#00F2FE" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'diamond':
      return (
        <svg className="sec-art" viewBox="0 0 100 110" fill="none">
          <defs>
            <linearGradient id={`dmS-${uid}`} x1="0" y1="0" x2="100" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" />
              <stop offset="1" stopColor="#38BDF8" />
            </linearGradient>
            <linearGradient id={`dmF-${uid}`} x1="0" y1="0" x2="0" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" stopOpacity="0.32" />
              <stop offset="1" stopColor="#0038FF" stopOpacity="0.08" />
            </linearGradient>
          </defs>
          <g className="dia-gem dia-el">
            <polygon points="28,24 72,24 88,46 50,92 12,46" fill={`url(#dmF-${uid})`} stroke={`url(#dmS-${uid})`} strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M12 46H88M28 24L38 46L50 92L62 46L72 24M38 46L50 24L62 46" stroke="rgba(255,255,255,0.65)" strokeWidth="1.6" strokeLinejoin="round" />
          </g>
          <path className="dia-star s1 dia-el" d="M84 18v10M79 23h10" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
          <path className="dia-star s2 dia-el" d="M18 76v8M14 80h8" stroke="#00F2FE" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'download':
      return (
        <svg className="sec-art" viewBox="0 0 100 110" fill="none">
          <defs>
            <linearGradient id={`dlS-${uid}`} x1="0" y1="0" x2="100" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" />
              <stop offset="1" stopColor="#38BDF8" />
            </linearGradient>
            <linearGradient id={`dlF-${uid}`} x1="0" y1="0" x2="0" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" stopOpacity="0.28" />
              <stop offset="1" stopColor="#0038FF" stopOpacity="0.08" />
            </linearGradient>
          </defs>
          <path d="M14 32C14 27.6 17.6 24 22 24H40L48 34H78C82.4 34 86 37.6 86 42V78C86 82.4 82.4 86 78 86H22C17.6 86 14 82.4 14 78V32Z" fill={`url(#dlF-${uid})`} stroke={`url(#dlS-${uid})`} strokeWidth="2.8" strokeLinejoin="round" />
          <g className="dl-arrow dl-el">
            <path d="M50 42V69M40 59L50 70L60 59" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <rect x="30" y="75" width="40" height="4" rx="2" fill="#00F2FE" opacity="0.85" />
        </svg>
      );
    case 'website':
    default:
      return (
        <svg className="sec-art" viewBox="0 0 100 110" fill="none">
          <defs>
            <linearGradient id={`fwS-${uid}`} x1="0" y1="0" x2="100" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" />
              <stop offset="1" stopColor="#38BDF8" />
            </linearGradient>
            <linearGradient id={`fwF-${uid}`} x1="0" y1="0" x2="0" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00F2FE" stopOpacity="0.25" />
              <stop offset="1" stopColor="#0038FF" stopOpacity="0.08" />
            </linearGradient>
            <linearGradient id={`fwSh-${uid}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.45" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <clipPath id={`fwH-${uid}`}>
              <rect x="22" y="47" width="56" height="18" rx="4" />
            </clipPath>
          </defs>
          <g className="fw-win fw-el">
            <rect x="12" y="20" width="76" height="70" rx="10" fill={`url(#fwF-${uid})`} stroke={`url(#fwS-${uid})`} strokeWidth="3" />
            <path d="M13.5 38H86.5" stroke="rgba(0, 242, 254, 0.45)" strokeWidth="1.4" />
            <circle cx="22" cy="29" r="2.3" fill="#fff" opacity="0.95" />
            <circle cx="30" cy="29" r="2.3" fill="#fff" opacity="0.65" />
            <circle cx="38" cy="29" r="2.3" fill="#fff" opacity="0.4" />
            <rect x="47" y="25" width="30" height="8" rx="4" fill="rgba(255,255,255,0.16)" />
            <rect x="22" y="47" width="56" height="18" rx="4" fill="rgba(0, 242, 254, 0.22)" />
            <g clipPath={`url(#fwH-${uid})`}>
              <rect className="fw-shimmer" x="-30" y="47" width="30" height="18" fill={`url(#fwSh-${uid})`} />
            </g>
            <rect className="fw-l1 fw-el" x="22" y="71" width="46" height="4.5" rx="2.25" fill="#fff" opacity="0.85" />
            <rect className="fw-l2 fw-el" x="22" y="79" width="30" height="4.5" rx="2.25" fill="#fff" opacity="0.55" />
            <path className="fw-cursor" d="M64 66l0 11 3-3 2.4 5.2 2-.9-2.4-5.1 4.4-.3z" fill="#fff" stroke="rgba(0, 26, 153, 0.35)" strokeWidth="1.2" strokeLinejoin="round" />
          </g>
          <circle cx="82" cy="24" r="12" fill="rgba(0, 26, 153, 0.35)" stroke={`url(#fwS-${uid})`} strokeWidth="2.4" />
          <circle cx="82" cy="24" r="12" fill={`url(#fwF-${uid})`} />
          <path d="M70.5 24H93.5M73 17.5H91M73 30.5H91" stroke="rgba(255,255,255,0.55)" strokeWidth="1" fill="none" />
          <ellipse className="fw-mer fw-el" cx="82" cy="24" rx="5.5" ry="11.6" stroke="#fff" strokeWidth="1.3" fill="none" />
          <ellipse className="fw-mer fw-mer2 fw-el" cx="82" cy="24" rx="5.5" ry="11.6" stroke="rgba(0, 242, 254, 0.9)" strokeWidth="1.1" fill="none" />
        </svg>
      );
  }
}
