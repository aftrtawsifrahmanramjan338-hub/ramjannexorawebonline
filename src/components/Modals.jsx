import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Download,
  ExternalLink,
  Copy,
  Check,
  Palette,
  FileCode2,
  Server,
  Upload,
  Lock,
  Sparkles,
  Smartphone,
  Flame,
  CloudRain,
  Tv,
  Mail,
  Shield,
  LogIn,
  Play,
  Loader2,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { TelegramIcon, TikTokIcon, FacebookIcon, WhatsAppIcon } from './BrandIcons';

export function extractYoutubeId(url) {
  if (!url) return '';
  const m = String(url).match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([a-zA-Z0-9_-]{6,15})/
  );
  return m ? m[1] : '';
}

export function getThumbnailSrc(videoUrl, thumbnailUrl) {
  if (thumbnailUrl && thumbnailUrl.trim()) return thumbnailUrl.trim();
  const ytId = extractYoutubeId(videoUrl);
  if (ytId) return `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
  return '';
}

function VideoThumbnailCard({ videoUrl, thumbnailUrl, title = 'Video Tutorial' }) {
  const thumb = getThumbnailSrc(videoUrl, thumbnailUrl);
  const cleanLink = (videoUrl || '').trim();
  if (!thumb && !cleanLink) return null;

  if (!cleanLink && thumb) {
    return (
      <div className="resource-item !p-0 !block relative overflow-hidden border border-[#6F9BFF]/35">
        <div className="relative w-full aspect-video bg-[#050b24] overflow-hidden rounded-[14px]">
          <img
            src={thumb}
            alt={title}
            loading="lazy"
            className="w-full h-full object-cover block"
          />
          <span className="absolute bottom-2 right-2 px-2.5 py-0.5 rounded-full bg-black/70 border border-white/20 text-[10px] font-bold text-[#9DB8FF]">
            Preview
          </span>
        </div>
      </div>
    );
  }

  const href = /^https?:\/\//i.test(cleanLink) ? cleanLink : `https://${cleanLink}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="resource-item !p-0 !block relative overflow-hidden border border-[#6F9BFF]/35 group"
    >
      {thumb ? (
        <div className="relative w-full aspect-video bg-[#050b24] overflow-hidden rounded-[14px]">
          <img
            src={thumb}
            alt={title}
            loading="lazy"
            className="w-full h-full object-cover block group-hover:scale-[1.03] transition-transform duration-300"
          />
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[64px] h-[44px] rounded-[14px] flex items-center justify-center shadow-[0_6px_20px_rgba(0,0,0,0.65)] group-hover:scale-110 transition-transform"
            style={{ backgroundColor: 'rgba(255, 0, 0, 0.92)' }}
          >
            <svg viewBox="0 0 24 24" width="28" height="28" fill="#fff">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3 px-4 py-3">
          <div className="resource-icon !text-rose-400">
            <Play size={18} />
          </div>
          <div className="resource-text">
            <h4>Watch Video Tutorial</h4>
            <p>{cleanLink}</p>
          </div>
        </div>
      )}
    </a>
  );
}

export function triggerFileDownload(filename, content, mime = 'text/html') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return `${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}`;
}

function CopyBadge({ text, label }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };
  return (
    <button
      type="button"
      onClick={handleCopy}
      className="flex items-center justify-between w-full min-w-0 px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 hover:bg-white/[0.12] transition-colors cursor-pointer text-left overflow-hidden"
    >
      <div className="min-w-0 flex-1 overflow-hidden">
        {label && <div className="text-[10px] uppercase tracking-wider text-[#9DB8FF] font-bold">{label}</div>}
        <div className="text-xs font-mono text-white truncate">{text}</div>
      </div>
      <span className="ml-2 text-[#9DB8FF] flex items-center gap-1 text-[11px] font-bold flex-shrink-0">
        {copied ? <Check size={14} className="text-[#7FE3B8]" /> : <Copy size={14} />}
        {copied ? 'Copied' : 'Copy'}
      </span>
    </button>
  );
}

function ColorPickerBox() {
  const [open, setOpen] = useState(false);
  const [color, setColor] = useState('#00e5ff');
  return (
    <div className="rounded-2xl border border-white/20 bg-white/[0.06] overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-3 px-4 py-3 cursor-pointer text-left hover:bg-white/[0.06] transition-colors"
      >
        <div className="resource-icon">
          <Palette size={18} />
        </div>
        <div className="resource-text">
          <h4>Color Picker</h4>
          <p>Pick a color & copy HEX / RGB codes</p>
        </div>
        <span
          className="w-6 h-6 rounded-full border border-white/40 flex-shrink-0"
          style={{ background: color, boxShadow: `0 0 12px ${color}` }}
        />
      </button>
      {open && (
        <div className="px-4 pb-4 pt-2 border-t border-white/10 space-y-2.5">
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-12 h-10 rounded-lg bg-transparent border border-white/25 cursor-pointer"
            />
            <span className="text-xs text-white/70">Select custom accent color</span>
          </div>
          <CopyBadge label="HEX" text={color} />
          <CopyBadge label="RGB" text={hexToRgb(color)} />
        </div>
      )}
    </div>
  );
}

function NotepadEditor({ onClose, brandName = 'ARFAN' }) {
  const [content, setContent] = useState(
    `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <title>${brandName} Workspace</title>\n</head>\n<body>\n  <h1>Hello from ${brandName} Browser Notepad!</h1>\n</body>\n</html>`
  );
  const [saveOpen, setSaveOpen] = useState(false);
  const [fileName, setFileName] = useState('arfan-project');
  const lineCount = content.split('\n').length;

  const handleUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setContent(String(ev.target?.result || ''));
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-[10050] bg-[#020718]/95 backdrop-blur-2xl flex flex-col text-white">
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/15 bg-white/[0.06]">
        <button type="button" onClick={onClose} className="back-btn !mt-0 !py-1.5 !px-4 text-xs">
          BACK
        </button>
        <div className="font-['Orbitron'] text-xs sm:text-sm font-bold tracking-widest text-[#9DB8FF]">
          {brandName} NOTEPAD
        </div>
        <div className="flex items-center gap-2">
          <label className="back-btn !mt-0 !py-1.5 !px-3 text-xs cursor-pointer flex items-center gap-1.5">
            <Upload size={13} />
            <span>Upload</span>
            <input type="file" accept=".txt,.html,.js,.json,.css" onChange={handleUpload} className="hidden" />
          </label>
          <button
            type="button"
            onClick={() => setSaveOpen(true)}
            className="version-btn !py-1.5 !px-4 !text-xs"
          >
            SAVE
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden font-mono text-xs sm:text-sm">
        <div className="w-11 py-4 px-2 text-right text-white/40 bg-white/[0.03] border-r border-white/10 select-none overflow-hidden">
          {Array.from({ length: lineCount }, (_, i) => (
            <div key={i} className="leading-6">
              {i + 1}
            </div>
          ))}
        </div>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          spellCheck={false}
          className="flex-1 bg-transparent text-[#f0f6ff] p-4 leading-6 resize-none outline-none"
        />
      </div>

      {saveOpen && (
        <div className="fixed inset-0 z-[10100] bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl border border-white/25 bg-[#0a1438] p-6 space-y-4 shadow-2xl">
            <h3 className="font-['Orbitron'] text-base font-black tracking-wider">SAVE FILE</h3>
            <p className="text-xs text-white/65">Enter file name (extension .txt will be added if omitted)</p>
            <input
              type="text"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.08] border border-white/25 text-white text-sm outline-none"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setSaveOpen(false)} className="back-btn !mt-0 text-xs">
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const clean = fileName.trim() || 'arfan-note';
                  const finalName = clean.includes('.') ? clean : `${clean}.txt`;
                  triggerFileDownload(finalName, content, 'text/plain');
                  setSaveOpen(false);
                }}
                className="version-btn text-xs"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ProjectWizard({ version, onComplete, onClose }) {
  const { settings } = useSite();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({
    siteName: settings.brand_name || 'ARFAN',
    username: settings.telegram_handle || '@your_channel',
    apiKey: '',
  });

  const steps =
    version.wizard_type === 'bio'
      ? [
          { key: 'username', title: 'STEP 1: USERNAME', desc: 'Enter your username (starts with @)' },
          { key: 'siteName', title: 'STEP 2: FULL NAME', desc: 'Enter your display name' },
        ]
      : [
          { key: 'siteName', title: 'STEP 1: WEBSITE NAME', desc: 'Enter your website / brand name' },
          { key: 'apiKey', title: 'STEP 2: API KEY', desc: 'Enter API Key (optional for demo)' },
        ];

  const current = steps[step];

  return (
    <div className="fixed inset-0 z-[10100] bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-3xl border border-white/25 bg-[#0a1438] p-6 space-y-4 shadow-2xl">
        <h3 className="font-['Orbitron'] text-base font-black tracking-wider text-white">{current.title}</h3>
        <p className="text-xs text-white/70">{current.desc}</p>
        <input
          type="text"
          value={answers[current.key] || ''}
          onChange={(e) => setAnswers((prev) => ({ ...prev, [current.key]: e.target.value }))}
          placeholder="Type here..."
          className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.08] border border-white/25 text-white text-sm outline-none"
        />
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="back-btn !mt-0 text-xs">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              if (step + 1 < steps.length) setStep((s) => s + 1);
              else {
                onComplete(version, answers);
                onClose();
              }
            }}
            className="version-btn text-xs"
          >
            {step + 1 < steps.length ? 'Next' : 'Generate & Download'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function MainModal({ activeCard, initialVersion = null, onClose, onSwitchModalType }) {
  const {
    settings,
    cards,
    versions,
    toolCatalog,
    apiEndpoints,
    session,
    isVerified,
    setAuthModalOpen,
  } = useSite();

  const [selectedVer, setSelectedVer] = useState(initialVersion);
  const [unlockedIds, setUnlockedIds] = useState({});
  const [unlockedPasswords, setUnlockedPasswords] = useState({});
  const [passInput, setPassInput] = useState('');
  const [passErr, setPassErr] = useState('');
  const [verifyingPass, setVerifyingPass] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);
  const [dlError, setDlError] = useState('');
  const [notepadOpen, setNotepadOpen] = useState(false);
  const [wizardVer, setWizardVer] = useState(null);

  // Dev Yasin 1:1 APK Builder state (Icon + up to 10 HTML pages)
  const [apkName, setApkName] = useState(`${settings.brand_name || 'ARFAN'} App`);
  const [apkPkg, setApkPkg] = useState('com.arfan.webapp');
  const [apkTheme, setApkTheme] = useState('#05070f');
  const [apkIconPreview, setApkIconPreview] = useState('');
  const [apkIconName, setApkIconName] = useState('');
  const [apkPages, setApkPages] = useState([{ name: 'Home', fileName: 'index.html', html: '' }]);
  const [apkBuilding, setApkBuilding] = useState(false);
  const [apkResult, setApkResult] = useState(null);
  const [apkErr, setApkErr] = useState('');

  // API Hub live tester state
  const [apiTestResult, setApiTestResult] = useState({});
  const [apiTestingId, setApiTestingId] = useState(null);

  // Security Obfuscator state
  const [secInput, setSecInput] = useState(`<h1>Protected by ${settings.brand_name || 'ARFAN'} Security</h1>`);
  const [secOutput, setSecOutput] = useState('');
  const [secKey, setSecKey] = useState('');
  const [secLoading, setSecLoading] = useState(false);
  const [secErr, setSecErr] = useState('');

  useEffect(() => {
    setSelectedVer(initialVersion || null);
    setPassInput('');
    setPassErr('');
    setDlError('');
    setApkResult(null);
    setApkErr('');
    setSecOutput('');
    setSecErr('');
  }, [activeCard, initialVersion]);

  // Sync ?version-X.X URL like Dev Yasin
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (selectedVer?.version_code) {
      window.history.replaceState({}, '', `${window.location.pathname}?version-${selectedVer.version_code}`);
    } else if (activeCard && window.location.search.includes('version-')) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [selectedVer, activeCard]);

  useEffect(() => {
    if (!activeCard) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeCard, onClose]);

  if (!activeCard) return null;

  const modalType = activeCard.modal_type;
  const cardVersions = versions.filter((v) => v.card_id === activeCard.id && v.is_published);

  const handleServerUnlock = async (ver) => {
    setVerifyingPass(true);
    setPassErr('');
    try {
      const res = await fetch('/api/download', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({
          versionId: ver.id,
          password: passInput.trim(),
          verifyOnly: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        if (json.code === 'AUTH_REQUIRED' || json.code === 'OTP_REQUIRED') {
          setAuthModalOpen(true);
        }
        throw new Error(json.error || 'Verification failed');
      }
      setUnlockedIds((prev) => ({ ...prev, [ver.id]: true }));
      setUnlockedPasswords((prev) => ({ ...prev, [ver.id]: passInput.trim() }));
      setPassInput('');
    } catch (err) {
      setPassErr(err.message || 'Incorrect password');
    } finally {
      setVerifyingPass(false);
    }
  };

  const handleSecureDownload = async (ver, customConfig = null) => {
    setDlError('');
    if ((ver.require_auth || activeCard.require_auth) && !isVerified) {
      setDlError('Please sign in & verify your email OTP to download.');
      setAuthModalOpen(true);
      return;
    }

    setDownloadingId(ver.id);
    try {
      const res = await fetch('/api/download', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({
          versionId: ver.id,
          password: unlockedPasswords[ver.id] || '',
          customConfig: customConfig ? { ...customConfig, wizardType: ver.wizard_type } : null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        if (json.code === 'AUTH_REQUIRED' || json.code === 'OTP_REQUIRED') {
          setAuthModalOpen(true);
        }
        throw new Error(json.error || 'Download failed');
      }

      if (json.mode === 'signed_url' || json.mode === 'external_url') {
        window.location.assign(json.url);
      } else if (json.mode === 'generated') {
        triggerFileDownload(json.fileName || ver.file_name, json.content, json.mime || 'text/html');
      }
    } catch (err) {
      setDlError(err.message || 'Download error');
    } finally {
      setDownloadingId(null);
    }
  };

  const renderToolItem = (toolKeyOrObj) => {
    const t = typeof toolKeyOrObj === 'string' ? toolCatalog[toolKeyOrObj] : toolKeyOrObj;
    if (!t) return null;
    const key = t.key || t.name;

    if (t.action === 'notepad') {
      return (
        <button key={key} type="button" onClick={() => setNotepadOpen(true)} className="resource-item">
          <div className="resource-icon"><FileCode2 size={18} /></div>
          <div className="resource-text">
            <h4>{t.name}</h4>
            <p>{t.desc || t.description}</p>
          </div>
        </button>
      );
    }
    if (t.action === 'hosting') {
      return (
        <button
          key={key}
          type="button"
          onClick={() => {
            const target = cards.find((c) => c.modal_type === 'review_hosting');
            if (target) onSwitchModalType(target);
          }}
          className="resource-item"
        >
          <div className="resource-icon"><Server size={18} /></div>
          <div className="resource-text">
            <h4>{t.name}</h4>
            <p>{t.desc || t.description}</p>
          </div>
        </button>
      );
    }
    if (t.action === 'api') {
      return (
        <button
          key={key}
          type="button"
          onClick={() => {
            const target = cards.find((c) => c.modal_type === 'api_hub');
            if (target) onSwitchModalType(target);
          }}
          className="resource-item"
        >
          <div className="resource-icon"><Sparkles size={18} /></div>
          <div className="resource-text">
            <h4>{t.name}</h4>
            <p>{t.desc || t.description}</p>
          </div>
        </button>
      );
    }
    if (t.action === 'apk') {
      return (
        <button
          key={key}
          type="button"
          onClick={() => {
            const target = cards.find((c) => c.modal_type === 'apk_builder');
            if (target) onSwitchModalType(target);
          }}
          className="resource-item"
        >
          <div className="resource-icon"><Smartphone size={18} /></div>
          <div className="resource-text">
            <h4>{t.name}</h4>
            <p>{t.desc || t.description}</p>
          </div>
        </button>
      );
    }
    if (t.action === 'security') {
      return (
        <button
          key={key}
          type="button"
          onClick={() => {
            const target = cards.find((c) => c.modal_type === 'security_tool');
            if (target) onSwitchModalType(target);
          }}
          className="resource-item"
        >
          <div className="resource-icon"><Shield size={18} /></div>
          <div className="resource-text">
            <h4>{t.name}</h4>
            <p>{t.desc || t.description}</p>
          </div>
        </button>
      );
    }
    const rawUrl = (t.url || '').trim();
    const safeUrl = rawUrl ? (/^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`) : '#';
    return (
      <a
        key={key}
        href={safeUrl}
        target={rawUrl ? '_blank' : undefined}
        rel="noopener noreferrer"
        onClick={(e) => { if (!rawUrl) e.preventDefault(); }}
        className="resource-item"
      >
        <div className="resource-icon"><ExternalLink size={18} /></div>
        <div className="resource-text">
          <h4>{t.name}</h4>
          <p>{t.desc || t.description}</p>
        </div>
      </a>
    );
  };

  const isVersionListModal = modalType === 'versions' || modalType === 'bot_versions';

  return createPortal(
    <>
      <div className="modal-overlay active" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div className="modal-content">
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close modal">
            &times;
          </button>

          {/* 1. VERSIONS / BOT VERSIONS LIST */}
          {isVersionListModal && !selectedVer && (
            <div>
              <h2 className="modal-title">{activeCard.title}</h2>
              <div className="versions-list">
                {cardVersions.length === 0 ? (
                  <p className="text-center text-xs text-white/60 py-6">
                    No versions published yet. Add one from the Admin Vault!
                  </p>
                ) : (
                  cardVersions.map((v) => (
                    <div key={v.id} className="version-item">
                      <div className="version-info">
                        <h3>
                          {v.title}
                          {v.is_new && <span className="badge-new">NEW</span>}
                          {v.has_password && <Lock size={12} className="inline ml-1.5 text-[#9DB8FF]" />}
                        </h3>
                        <p>{v.description}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setPassErr('');
                          setDlError('');
                          setSelectedVer(v);
                        }}
                        className="version-btn"
                      >
                        VIEW
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* VERSION PASSWORD GATE (Verified server-side via bcrypt!) */}
          {isVersionListModal && selectedVer && selectedVer.has_password && !unlockedIds[selectedVer.id] && (
            <div>
              <h2 className="modal-title">Enter Password</h2>
              <div className="flex flex-col items-center gap-4 text-center py-2">
                <div className="w-12 h-12 rounded-full bg-white/10 border border-white/25 flex items-center justify-center text-[#9DB8FF]">
                  <Lock size={22} />
                </div>
                <p className="text-sm text-[#d2e6ffcc]">
                  Please enter the secret password to unlock <b>{selectedVer.title}</b> resources.
                </p>
                <input
                  type="password"
                  value={passInput}
                  onChange={(e) => setPassInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleServerUnlock(selectedVer)}
                  placeholder="•••••"
                  className="w-full max-w-[280px] px-4 py-3 rounded-xl bg-white/10 border border-white/30 text-center text-white font-['Orbitron'] tracking-[0.25em] outline-none"
                />
                {passErr && <p className="text-xs font-semibold text-rose-300">{passErr}</p>}
                <div className="flex gap-3">
                  <button type="button" className="back-btn !mt-0" onClick={() => setSelectedVer(null)}>
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={verifyingPass}
                    className="version-btn"
                    onClick={() => handleServerUnlock(selectedVer)}
                  >
                    {verifyingPass ? 'Checking...' : 'Unlock'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* VERSION DETAILS */}
          {isVersionListModal && selectedVer && (!selectedVer.has_password || unlockedIds[selectedVer.id]) && (
            <div>
              <h2 className="modal-title">{selectedVer.heading || `V${selectedVer.version_code}`}</h2>
              <div className="resources-list">
                {(Array.isArray(selectedVer.tools) ? selectedVer.tools : []).map((k) => renderToolItem(k))}
                {selectedVer.has_render_cmd && (
                  <div className="rounded-2xl border border-white/20 bg-white/[0.06] p-3.5 space-y-2">
                    <div className="text-xs font-['Orbitron'] font-bold text-[#9DB8FF]">Render Commands</div>
                    <CopyBadge label="Build Command" text="npm install" />
                    <CopyBadge label="Start Command" text="npm start" />
                  </div>
                )}
                {selectedVer.has_color_picker && <ColorPickerBox />}
                <div className="section-divider" />

                {dlError && (
                  <div className="px-3 py-2.5 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs text-rose-200 flex items-center justify-between gap-2">
                    <span>{dlError}</span>
                    {!isVerified && (
                      <button
                        type="button"
                        onClick={() => setAuthModalOpen(true)}
                        className="px-2.5 py-1 rounded-lg bg-white/15 text-white font-bold flex items-center gap-1 cursor-pointer flex-shrink-0"
                      >
                        <LogIn size={12} />
                        <span>Login</span>
                      </button>
                    )}
                  </div>
                )}

                {selectedVer.external_download_url && !(selectedVer.require_auth || activeCard.require_auth) && !selectedVer.wizard_type ? (
                  <a
                    href={/^https?:\/\//i.test(selectedVer.external_download_url.trim()) ? selectedVer.external_download_url.trim() : `https://${selectedVer.external_download_url.trim()}`}
                    download={selectedVer.file_name || undefined}
                    rel="noopener noreferrer"
                    onClick={() => {
                      fetch('/api/download', {
                        method: 'POST',
                        keepalive: true,
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          versionId: selectedVer.id,
                          password: unlockedPasswords[selectedVer.id] || '',
                        }),
                      }).catch(() => {});
                    }}
                    className="resource-item"
                  >
                    <div className="resource-icon"><Download size={18} /></div>
                    <div className="resource-text">
                      <h4 style={{ color: '#9DB8FF' }}>
                        {selectedVer.action_label || 'Download Main File'}
                      </h4>
                      <p>{selectedVer.action_desc || `Download ${selectedVer.file_name}`}</p>
                    </div>
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled={downloadingId === selectedVer.id}
                    onClick={() => {
                      if (selectedVer.wizard_type) setWizardVer(selectedVer);
                      else handleSecureDownload(selectedVer);
                    }}
                    className="resource-item"
                  >
                    <div className="resource-icon"><Download size={18} /></div>
                    <div className="resource-text">
                      <h4 style={{ color: '#9DB8FF' }}>
                        {downloadingId === selectedVer.id ? 'Preparing Secure Link...' : selectedVer.action_label || 'Download Main File'}
                      </h4>
                      <p>
                        {selectedVer.require_auth && !isVerified
                          ? 'Login + OTP verified account required'
                          : selectedVer.wizard_type
                          ? 'Customize & generate your project'
                          : selectedVer.action_desc || `Download ${selectedVer.file_name}`}
                      </p>
                    </div>
                  </button>
                )}

                <VideoThumbnailCard
                  videoUrl={selectedVer.video_url}
                  thumbnailUrl={selectedVer.thumbnail_url}
                  title={selectedVer.title}
                />
              </div>
              <button type="button" className="back-btn" onClick={() => setSelectedVer(null)}>
                Back
              </button>
            </div>
          )}

          {/* 3. APK BUILDER MODAL (Dev Yasin 1:1 UI + Backend Compiler) */}
          {modalType === 'apk_builder' && (
            <div>
              <h2 className="modal-title">{settings.brand_name} App Builder</h2>
              <div className="resources-list">
                <p className="text-xs text-center text-[#d6e2ffb8] mb-1">
                  Multi-Page HTML-to-WebAPK &amp; Custom Icon Compiler
                </p>

                {!apkResult ? (
                  <div className="space-y-3 p-3.5 rounded-2xl bg-white/[0.05] border border-white/15">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9DB8FF] mb-1.5">
                        Application Name
                      </label>
                      <div className="animated-input-wrapper">
                        <input
                          type="text"
                          value={apkName}
                          onChange={(e) => setApkName(e.target.value)}
                          placeholder="e.g. ARFAN Store"
                          className="w-full px-3.5 py-2.5 text-sm text-white outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9DB8FF] mb-1">
                          Package ID
                        </label>
                        <input
                          type="text"
                          value={apkPkg}
                          onChange={(e) => setApkPkg(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/20 text-xs font-mono text-white outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9DB8FF] mb-1">
                          Theme Color
                        </label>
                        <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-black/40 border border-white/20">
                          <input
                            type="color"
                            value={apkTheme}
                            onChange={(e) => setApkTheme(e.target.value)}
                            className="w-7 h-6 rounded bg-transparent border-0 cursor-pointer"
                          />
                          <span className="text-xs font-mono text-white/80">{apkTheme}</span>
                        </div>
                      </div>
                    </div>

                    {/* App Icon PNG Upload (Resized cleanly to 512px) */}
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9DB8FF] mb-1">
                        Application Icon (Optional)
                      </label>
                      <label className="flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl bg-white/[0.05] border border-dashed border-white/30 cursor-pointer text-xs hover:border-[#6F9BFF]">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {apkIconPreview ? (
                            <img src={apkIconPreview} alt="App Icon" className="w-8 h-8 rounded-lg object-cover border border-white/30 flex-shrink-0" />
                          ) : (
                            <Upload size={16} className="text-[#9DB8FF] flex-shrink-0" />
                          )}
                          <span className="truncate text-white/80">
                            {apkIconName || 'Upload PNG / JPG Asset (Max 5MB)'}
                          </span>
                        </div>
                        <span className="text-[#00F2FE] font-bold flex-shrink-0">Browse</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            setApkIconName(file.name);
                            const reader = new FileReader();
                            reader.onload = (ev) => {
                              const img = new Image();
                              img.onload = () => {
                                const c = document.createElement('canvas');
                                const max = 256;
                                const scale = Math.min(1, max / Math.max(img.width, img.height));
                                c.width = Math.max(1, Math.round(img.width * scale));
                                c.height = Math.max(1, Math.round(img.height * scale));
                                c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
                                setApkIconPreview(c.toDataURL('image/png', 0.9));
                              };
                              img.src = String(ev.target?.result || '');
                            };
                            reader.readAsDataURL(file);
                          }}
                        />
                      </label>
                    </div>

                    {/* Multi-page HTML Uploads (Max 10) */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-[#9DB8FF]">
                          Source Code Pages ({apkPages.length}/10)
                        </label>
                        {apkPages.length < 10 && (
                          <button
                            type="button"
                            onClick={() =>
                              setApkPages((p) => [...p, { name: `Page ${p.length + 1}`, fileName: 'page.html', html: '' }])
                            }
                            className="text-[11px] font-bold text-[#00F2FE] hover:underline cursor-pointer bg-transparent border-0"
                          >
                            + Add More Pages
                          </button>
                        )}
                      </div>
                      {apkPages.map((pg, idx) => (
                        <div key={idx} className="p-2.5 rounded-xl bg-black/35 border border-white/15 space-y-2">
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={pg.name}
                              onChange={(e) => {
                                const val = e.target.value;
                                setApkPages((prev) => prev.map((x, i) => (i === idx ? { ...x, name: val } : x)));
                              }}
                              placeholder="Page Name"
                              className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-white/[0.06] border border-white/15 text-xs text-white outline-none"
                            />
                            {apkPages.length > 1 && (
                              <button
                                type="button"
                                onClick={() => setApkPages((prev) => prev.filter((_, i) => i !== idx))}
                                className="px-2 py-1 rounded-lg bg-rose-500/20 text-rose-300 text-[10px] font-bold cursor-pointer border-0"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                          <label className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-white/[0.05] border border-dashed border-white/25 cursor-pointer text-[11px]">
                            <span className="truncate text-white/75 min-w-0">
                              {pg.fileName} {pg.html ? `(${Math.max(1, Math.round(pg.html.length / 1024))} KB)` : '(optional default)'}
                            </span>
                            <span className="text-[#9DB8FF] font-bold flex-shrink-0">Upload HTML</span>
                            <input
                              type="file"
                              accept=".html,.htm"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                const reader = new FileReader();
                                reader.onload = (ev) => {
                                  const txt = String(ev.target?.result || '');
                                  setApkPages((prev) =>
                                    prev.map((x, i) => (i === idx ? { ...x, fileName: file.name, html: txt } : x))
                                  );
                                };
                                reader.readAsText(file);
                              }}
                            />
                          </label>
                        </div>
                      ))}
                    </div>

                    {apkErr && <p className="text-xs text-rose-300 text-center">{apkErr}</p>}

                    <button
                      type="button"
                      disabled={apkBuilding}
                      onClick={async () => {
                        setApkBuilding(true);
                        setApkResult(null);
                        setApkErr('');
                        try {
                          const res = await fetch('/api/tools', {
                            method: 'POST',
                            headers: {
                              'Content-Type': 'application/json',
                              ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
                            },
                            body: JSON.stringify({
                              action: 'apk_compile',
                              appName: apkName,
                              packageId: apkPkg,
                              themeColor: apkTheme,
                              iconDataUrl: apkIconPreview,
                              pages: apkPages.map((p) => ({ name: p.name, html: p.html })),
                            }),
                          });
                          const json = await res.json();
                          if (!res.ok) throw new Error(json.error || 'Compilation failed');
                          setApkResult(json);
                        } catch (err) {
                          setApkErr(err.message);
                        } finally {
                          setApkBuilding(false);
                        }
                      }}
                      className="download-btn !max-w-none mt-1"
                    >
                      <Smartphone size={17} />
                      <span>{apkBuilding ? 'COMPILING ON SERVER...' : 'COMPILE APPLICATION'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-400/40 text-center space-y-3">
                    {apkIconPreview && (
                      <img src={apkIconPreview} alt="App Icon" className="w-14 h-14 rounded-2xl mx-auto border border-white/30 object-cover" />
                    )}
                    <div className="font-['Orbitron'] text-sm font-black text-emerald-300">BUILD COMPLETE</div>
                    <div className="text-xs text-white/80 break-words">
                      Your package <b>{apkName}</b> ({apkPages.length} {apkPages.length === 1 ? 'page' : 'pages'}) has been compiled securely on the backend.
                    </div>
                    <div className="flex flex-wrap justify-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => triggerFileDownload(apkResult.fileName, apkResult.webApkHtml, 'text/html')}
                        className="version-btn text-xs"
                      >
                        Download WebAPK (.html)
                      </button>
                      <button
                        type="button"
                        onClick={() => triggerFileDownload(apkResult.manifestFileName, apkResult.manifestJson, 'application/json')}
                        className="back-btn !mt-0 text-xs"
                      >
                        Manifest JSON
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setApkResult(null)}
                      className="text-[11px] text-[#9DB8FF] hover:underline bg-transparent border-0 cursor-pointer"
                    >
                      Build Another App
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 4. API KEY HUB MODAL (Backend Proxy Tester) */}
          {modalType === 'api_hub' && (
            <div>
              <h2 className="modal-title">API Key Hub</h2>
              <div className="resources-list">
                <p className="text-xs text-center text-[#d6e2ffb8] mb-1">
                  Live backend endpoints powered by {settings.brand_name}
                </p>
                {apiEndpoints.filter((a) => a.is_published).map((api) => {
                  const Icon =
                    api.icon_type === 'fire'
                      ? Flame
                      : api.icon_type === 'weather'
                      ? CloudRain
                      : api.icon_type === 'anime'
                      ? Tv
                      : Mail;
                  const locked = api.require_auth && !isVerified;
                  const testRes = apiTestResult[api.id];
                  return (
                    <div key={api.id} className="p-3 rounded-2xl bg-white/[0.06] border border-white/20 space-y-2 min-w-0">
                      <div className="flex items-center justify-between gap-2 min-w-0">
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <div className="resource-icon"><Icon size={18} /></div>
                          <div className="min-w-0 flex-1">
                            <div className="text-[10px] tracking-[0.18em] text-[#9DB8FF] font-bold truncate">{api.category}</div>
                            <div className="text-sm font-['Orbitron'] font-bold text-white truncate">{api.title} API</div>
                          </div>
                        </div>
                        {!locked && (
                          <button
                            type="button"
                            disabled={apiTestingId === api.id}
                            onClick={async () => {
                              setApiTestingId(api.id);
                              try {
                                const res = await fetch('/api/tools', {
                                  method: 'POST',
                                  headers: {
                                    'Content-Type': 'application/json',
                                    ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
                                  },
                                  body: JSON.stringify({ action: 'api_test', endpointId: api.id }),
                                });
                                const json = await res.json();
                                setApiTestResult((prev) => ({
                                  ...prev,
                                  [api.id]: { ok: res.ok && json.ok, status: json.status || res.status, body: json.body || json.error || '' },
                                }));
                              } catch (err) {
                                setApiTestResult((prev) => ({
                                  ...prev,
                                  [api.id]: { ok: false, status: 'NET', body: err.message },
                                }));
                              } finally {
                                setApiTestingId(null);
                              }
                            }}
                            className="px-2.5 py-1 rounded-full bg-[#00F2FE]/15 border border-[#00F2FE]/45 text-[#00F2FE] text-[10px] font-bold flex items-center gap-1 cursor-pointer flex-shrink-0"
                          >
                            {apiTestingId === api.id ? <Loader2 size={11} className="animate-spin" /> : <Play size={11} />}
                            <span>Test</span>
                          </button>
                        )}
                      </div>
                      {locked ? (
                        <button
                          type="button"
                          onClick={() => setAuthModalOpen(true)}
                          className="w-full py-2 rounded-xl bg-white/[0.08] border border-white/20 text-xs font-bold text-[#9DB8FF] flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Lock size={13} />
                          <span>Sign in &amp; Verify OTP to reveal endpoint</span>
                        </button>
                      ) : (
                        <>
                          <CopyBadge text={api.endpoint} />
                          {testRes && (
                            <div className={`p-2 rounded-xl text-[10px] font-mono break-all border ${testRes.ok ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-200' : 'bg-amber-500/10 border-amber-400/30 text-amber-200'}`}>
                              <div>HTTP {testRes.status}</div>
                              <div className="opacity-85 mt-0.5">{testRes.body}</div>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5. SECURITY MODAL (Backend Hardened XOR + Anti-Inspect) */}
          {modalType === 'security_tool' && (
            <div>
              <h2 className="modal-title">Security V1.0</h2>
              <div className="resources-list">
                <div className="p-3.5 rounded-2xl bg-white/[0.05] border border-white/15 space-y-2.5 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 text-xs font-['Orbitron'] font-bold text-[#9DB8FF]">
                      <Shield size={16} />
                      <span>Backend XOR + Anti-Inspect Guard</span>
                    </div>
                    {secKey && <span className="text-[10px] font-mono text-[#00F2FE]">Key: {secKey}</span>}
                  </div>
                  <textarea
                    rows={4}
                    value={secInput}
                    onChange={(e) => setSecInput(e.target.value)}
                    placeholder="Paste your HTML source code..."
                    className="w-full p-2.5 rounded-xl bg-black/45 border border-white/20 text-xs font-mono text-white outline-none"
                  />
                  {secErr && <p className="text-xs text-rose-300">{secErr}</p>}
                  <button
                    type="button"
                    disabled={secLoading}
                    onClick={async () => {
                      setSecLoading(true);
                      setSecErr('');
                      try {
                        const res = await fetch('/api/tools', {
                          method: 'POST',
                          headers: {
                            'Content-Type': 'application/json',
                            ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
                          },
                          body: JSON.stringify({ action: 'security_encrypt', html: secInput }),
                        });
                        const json = await res.json();
                        if (!res.ok) throw new Error(json.error || 'Encryption failed');
                        setSecKey(json.key);
                        setSecOutput(json.protectedHtml);
                      } catch (err) {
                        setSecErr(err.message);
                      } finally {
                        setSecLoading(false);
                      }
                    }}
                    className="download-btn !max-w-none !py-2.5 !text-xs"
                  >
                    {secLoading ? 'ENCRYPTING ON SERVER...' : 'ENCRYPT & HARDEN HTML'}
                  </button>
                  {secOutput && (
                    <div className="space-y-2 min-w-0">
                      <CopyBadge label="Hardened Output" text={secOutput} />
                      <button
                        type="button"
                        onClick={() => triggerFileDownload('ARFAN-Protected.html', secOutput, 'text/html')}
                        className="version-btn w-full text-xs"
                      >
                        Download Protected HTML
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 6. REVIEW / HOSTING MODAL */}
          {modalType === 'review_hosting' && (
            <div>
              <h2 className="modal-title">Reviews & Hosting</h2>
              <div className="resources-list">
                <a href={settings.support_telegram_url || settings.telegram_url} target="_blank" rel="noopener noreferrer" className="resource-item">
                  <div className="resource-icon"><Server size={18} /></div>
                  <div className="resource-text">
                    <h4 style={{ color: '#9DB8FF' }}>Contact {settings.brand_name} Support ({settings.support_telegram_handle || '@your_support'})</h4>
                    <p>Submit project review or get direct support</p>
                  </div>
                </a>
                <a href="https://www.netlify.com/" target="_blank" rel="noopener noreferrer" className="resource-item">
                  <div className="resource-icon"><ExternalLink size={18} /></div>
                  <div className="resource-text">
                    <h4>Free Hosting (Netlify)</h4>
                    <p>Deploy static HTML sites free in seconds</p>
                  </div>
                </a>
                <a href="https://render.com/" target="_blank" rel="noopener noreferrer" className="resource-item">
                  <div className="resource-icon"><ExternalLink size={18} /></div>
                  <div className="resource-text">
                    <h4>Free Bot & App Hosting (Render)</h4>
                    <p>Run Node.js bots & APIs 24/7</p>
                  </div>
                </a>
              </div>
            </div>
          )}

          {/* 7. PC TOOLS MODAL */}
          {modalType === 'pc_tools' && (
            <div>
              <h2 className="modal-title">{activeCard.title}</h2>
              <div className="resources-list">
                {renderToolItem('notepad')}
                {renderToolItem('github')}
                {renderToolItem('render')}
                {cardVersions.length > 0 && (
                  <>
                    <div className="section-divider" />
                    {cardVersions.map((v) => (
                      <React.Fragment key={v.id}>
                        <VideoThumbnailCard
                          videoUrl={v.video_url}
                          thumbnailUrl={v.thumbnail_url}
                          title={v.title}
                        />
                        {v.external_download_url && !(v.require_auth || activeCard.require_auth) ? (
                          <a
                            href={/^https?:\/\//i.test(v.external_download_url.trim()) ? v.external_download_url.trim() : `https://${v.external_download_url.trim()}`}
                            download={v.file_name || undefined}
                            rel="noopener noreferrer"
                            onClick={() => {
                              fetch('/api/download', {
                                method: 'POST',
                                keepalive: true,
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ versionId: v.id }),
                              }).catch(() => {});
                            }}
                            className="resource-item"
                          >
                            <div className="resource-icon"><Download size={18} /></div>
                            <div className="resource-text">
                              <h4 style={{ color: '#9DB8FF' }}>{v.action_label || v.title}</h4>
                              <p>{v.description}</p>
                            </div>
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSecureDownload(v)}
                            className="resource-item"
                          >
                            <div className="resource-icon"><Download size={18} /></div>
                            <div className="resource-text">
                              <h4 style={{ color: '#9DB8FF' }}>{v.action_label || v.title}</h4>
                              <p>{v.description}</p>
                            </div>
                          </button>
                        )}
                      </React.Fragment>
                    ))}
                  </>
                )}
                {cardVersions.length === 0 && (
                  <>
                    <div className="section-divider" />
                    <button
                      type="button"
                      onClick={() =>
                        triggerFileDownload(
                          'ARFAN-PC-Toolkit.html',
                          `<!DOCTYPE html><html><body style="background:#000;color:#9db8ff;font-family:sans-serif;padding:40px"><h1>${settings.brand_name} PC Tools</h1><p>Developer Utility Pack</p></body></html>`
                        )
                      }
                      className="resource-item"
                    >
                      <div className="resource-icon"><Download size={18} /></div>
                      <div className="resource-text">
                        <h4 style={{ color: '#9DB8FF' }}>Download Main File</h4>
                        <p>Get the final PC Tools project file</p>
                      </div>
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {notepadOpen && <NotepadEditor brandName={settings.brand_name} onClose={() => setNotepadOpen(false)} />}
      {wizardVer && (
        <ProjectWizard
          version={wizardVer}
          onComplete={(ver, answers) => handleSecureDownload(ver, answers)}
          onClose={() => setWizardVer(null)}
        />
      )}
    </>,
    document.body
  );
}

export function CommunityPopup({ suppressAutoOpen = false }) {
  const { settings } = useSite();
  const [visible, setVisible] = useState(false);
  const [neverShow, setNeverShow] = useState(false);

  useEffect(() => {
    if (!settings.community_popup_enabled || suppressAutoOpen) return;
    try {
      if (localStorage.getItem('arfanHidePopup')) return;
    } catch {}
    const t = setTimeout(() => setVisible(true), 2400);
    return () => clearTimeout(t);
  }, [settings.community_popup_enabled, suppressAutoOpen]);

  if (!visible || !settings.community_popup_enabled || suppressAutoOpen) return null;

  const close = () => {
    if (neverShow) {
      try {
        localStorage.setItem('arfanHidePopup', 'true');
      } catch {}
    }
    setVisible(false);
  };

  return createPortal(
    <div
      id="tg-popup-overlay"
      onClick={(e) => e.target === e.currentTarget && close()}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9990,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '12px',
      }}
    >
      <div id="tg-popup-box" className="feature-card community-popup-card relative">
        <div className="border-wrapper" style={{ borderRadius: '24px' }}>
          <div className="card-border-animation" />
        </div>

        <div className="card-inner flex flex-col justify-center items-center text-center">
          <button
            id="tg-popup-close"
            type="button"
            onClick={close}
            aria-label="Close community popup"
            style={{
              position: 'absolute',
              top: '15px',
              right: '15px',
              background: 'transparent',
              border: 'none',
              fontSize: '28px',
              cursor: 'pointer',
              lineHeight: 1,
              zIndex: 20,
            }}
          >
            &times;
          </button>

          <div className="circle circle-bottom" />
          <div className="circle circle-right" />

          <div className="icon-wrapper">
            <TelegramIcon className="w-[26px] h-[26px]" />
          </div>

          <h3 className="card-title">{settings.community_popup_title || 'Join Community'}</h3>

          <p>
            {settings.community_popup_subtitle}
          </p>
          <p>
            যেকোনো প্রজেক্ট বানাতে গিয়ে কোনো সমস্যায় পড়েছেন? আমাদের টেলিগ্রাম কমিউনিটিতে জয়েন করুন অথবা সাপোর্টে ({settings.support_telegram_handle || '@your_support'}) মেসেজ দিন।
          </p>

          <div className="grid grid-cols-2 gap-2 w-full mb-3.5 relative z-[2]">
            <a href={settings.telegram_url} target="_blank" rel="noopener noreferrer" className="btn-tg !p-[5px]">
              <span className="btn-tg_lg !py-[9px] !px-[6px]">
                <span className="btn-tg_sl" />
                <span className="btn-tg_text !text-[0.72rem]">
                  <TelegramIcon className="w-3.5 h-3.5" />
                  <span>TELEGRAM</span>
                </span>
              </span>
            </a>
            <a href={settings.tiktok_url} target="_blank" rel="noopener noreferrer" className="btn-tg !p-[5px]">
              <span className="btn-tg_lg !py-[9px] !px-[6px]">
                <span className="btn-tg_sl" />
                <span className="btn-tg_text !text-[0.72rem]">
                  <TikTokIcon className="w-3.5 h-3.5" />
                  <span>TIKTOK</span>
                </span>
              </span>
            </a>
            <a
              href={settings.facebook_url}
              target="_blank"
              rel="noopener noreferrer"
              className={`btn-tg !p-[5px] ${!settings.whatsapp_url ? 'col-span-2' : ''}`}
            >
              <span className="btn-tg_lg !py-[9px] !px-[6px]">
                <span className="btn-tg_sl" />
                <span className="btn-tg_text !text-[0.72rem]">
                  <FacebookIcon className="w-3.5 h-3.5" />
                  <span>FACEBOOK</span>
                </span>
              </span>
            </a>
            {settings.whatsapp_url && (
              <a href={settings.whatsapp_url} target="_blank" rel="noopener noreferrer" className="btn-tg !p-[5px]">
                <span className="btn-tg_lg !py-[9px] !px-[6px]">
                  <span className="btn-tg_sl" />
                  <span className="btn-tg_text !text-[0.72rem]">
                    <WhatsAppIcon className="w-3.5 h-3.5" />
                    <span>WHATSAPP</span>
                  </span>
                </span>
              </a>
            )}
          </div>

          <label className="relative z-[2] flex items-center justify-center gap-2 text-[0.78rem] text-[#c4d5ffb3] hover:text-white cursor-pointer select-none">
            <input
              id="tg-popup-never-show"
              type="checkbox"
              checked={neverShow}
              onChange={(e) => setNeverShow(e.target.checked)}
            />
            <span>Don&apos;t show this again</span>
          </label>
        </div>
      </div>
    </div>,
    document.body
  );
}
