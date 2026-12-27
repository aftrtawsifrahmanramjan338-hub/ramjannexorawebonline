import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  LayoutDashboard,
  Palette,
  Layers,
  Package,
  KeyRound,
  Users,
  LogOut,
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  Edit3,
  Upload,
  Lock,
  Unlock,
  Ban,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Eye,
  EyeOff,
  Mail,
  Sparkles,
  Music2,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { uploadToCloudinary } from '../lib/cloudinary';
import { useSite } from '../context/SiteContext';
import {
  CardArtwork,
  CardRings,
  CardDots,
  ICON_CATALOG,
  ICON_TO_CLASS,
  CARD_ANIMATIONS,
  suggestIconForTitle,
} from './CardArtwork';

const MODAL_TYPES = [
  { value: 'versions', label: 'Website Versions List' },
  { value: 'bot_versions', label: 'Bot Versions List' },
  { value: 'apk_builder', label: 'APK Builder Tool' },
  { value: 'api_hub', label: 'API Key Hub' },
  { value: 'security_tool', label: 'HTML Security Tool' },
  { value: 'review_hosting', label: 'Review & Hosting' },
  { value: 'pc_tools', label: 'PC Tools' },
  { value: 'custom_link', label: 'Direct External Link' },
];

function AdminAuthGate({ onBackHome }) {
  const { user, profile, isAdmin, signOut, refreshProfile } = useSite();
  const [mode, setMode] = useState('signin'); // 'signin' | 'otp' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [awaitingOtp, setAwaitingOtp] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const sendBrevoOtp = async (otpMode, pass = '') => {
    const res = await fetch('/api/otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'send',
        email: email.trim(),
        fullName: 'ARFAN Admin',
        mode: otpMode,
        ...(pass ? { password: pass } : {}),
      }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Failed to send 6-digit OTP');
    setCooldown(60);
    setAwaitingOtp(true);
    setMsg(`6-digit OTP sent to ${email.trim()} via Brevo! Check Inbox or Spam.`);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErr('');
    setMsg('');
    try {
      if (!supabase) throw new Error('Backend database is not configured yet.');
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw error;
      await refreshProfile();
    } catch (e2) {
      setErr(e2.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErr('');
    setMsg('');
    try {
      await sendBrevoOtp('admin_setup', password);
    } catch (e2) {
      setErr(e2.message || 'Setup failed');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSend = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErr('');
    setMsg('');
    try {
      await sendBrevoOtp('login');
    } catch (e2) {
      setErr(e2.message || 'Could not send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErr('');
    try {
      const res = await fetch('/api/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'verify',
          email: email.trim(),
          code: otpCode.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Verification failed');

      const hash = json.token_hash || json.tokenHash;
      if (hash) {
        if (!supabase) throw new Error('Backend database is not configured yet.');
        const { error } = await supabase.auth.verifyOtp({
          token_hash: hash,
          type: 'magiclink',
        });
        if (error) throw error;
      }
      await refreshProfile();
      setAwaitingOtp(false);
    } catch (e2) {
      setErr(e2.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  if (user && !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 relative z-20">
        <div className="feature-card vault-card w-full max-w-md">
          <div className="border-wrapper"><div className="card-border-animation" /></div>
          <div className="card-inner !p-8 space-y-4 text-center">
            <AlertTriangle size={40} className="mx-auto text-amber-300" />
            <h2 className="font-['Orbitron'] text-lg font-black text-white">ACCESS RESTRICTED</h2>
            <p className="text-xs text-[#C4D5FF]/80 leading-relaxed">
              Signed in as <b>{user.email}</b>.
              {!profile?.is_verified
                ? ' Your email is not OTP-verified yet. Use Email OTP to verify your 6-digit code.'
                : ' This account does not have Administrator privileges.'}
            </p>
            <div className="flex gap-3 justify-center pt-2">
              <button type="button" onClick={onBackHome} className="back-btn !mt-0 text-xs">
                Home
              </button>
              <button type="button" onClick={signOut} className="version-btn text-xs">
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative z-20">
      <div className="feature-card vault-card w-full max-w-md">
        <div className="border-wrapper"><div className="card-border-animation" /></div>
        <div className="card-inner !p-7 space-y-5">
          <div className="flex items-center justify-between w-full">
            <button type="button" onClick={onBackHome} className="text-xs text-[#9DB8FF] hover:text-white flex items-center gap-1 cursor-pointer bg-transparent border-0">
              <ArrowLeft size={14} />
              <span>Site</span>
            </button>
            <span className="badge !mb-0">SECURED VAULT</span>
          </div>

          <div className="text-center space-y-1">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#6F9BFF]/20 border border-[#00F2FE]/50 flex items-center justify-center text-[#00F2FE] mb-2">
              <ShieldCheck size={28} />
            </div>
            <h1 className="font-['Orbitron'] text-xl font-black tracking-wider text-white">
              ARFAN ADMIN VAULT
            </h1>
            <p className="text-xs text-[#C4D5FF]/70">
              Full real-time control over sections, cards, versions & security
            </p>
          </div>

          {!awaitingOtp && (
            <div className="grid grid-cols-3 gap-1 w-full p-1 rounded-2xl bg-white/[0.06] border border-white/15">
              {[
                { id: 'signin', label: 'Login' },
                { id: 'otp', label: 'Email OTP' },
                { id: 'signup', label: 'First Setup' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => { setMode(m.id); setErr(''); setMsg(''); }}
                  className={`py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                    mode === m.id
                      ? 'bg-gradient-to-r from-[#6F9BFF] to-[#00F2FE] text-[#050b24]'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          )}

          {err && (
            <div className="w-full p-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs text-rose-200">
              {err}
            </div>
          )}
          {msg && (
            <div className="w-full p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs text-emerald-200">
              {msg}
            </div>
          )}

          {awaitingOtp ? (
            <form onSubmit={handleVerifyOtp} className="w-full space-y-3">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="6-digit OTP"
                className="w-full px-4 py-2.5 rounded-xl bg-white/[0.08] border border-white/25 text-white text-center font-['Orbitron'] tracking-[0.4em] text-base outline-none"
                required
              />
              <button type="submit" disabled={loading || otpCode.length < 6} className="download-btn !max-w-none !py-3 !text-xs">
                {loading ? 'VERIFYING...' : 'VERIFY 6-DIGIT OTP & UNLOCK'}
              </button>
              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  disabled={cooldown > 0 || loading}
                  onClick={async () => {
                    try {
                      setLoading(true);
                      await sendBrevoOtp(mode === 'signup' ? 'admin_setup' : 'login', mode === 'signup' ? password : '');
                    } catch (e2) {
                      setErr(e2.message);
                    } finally {
                      setLoading(false);
                    }
                  }}
                  className="text-[#9DB8FF] hover:text-white disabled:opacity-50 cursor-pointer bg-transparent border-0"
                >
                  {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend Code'}
                </button>
                <button
                  type="button"
                  onClick={() => setAwaitingOtp(false)}
                  className="text-white/60 hover:text-white cursor-pointer bg-transparent border-0"
                >
                  Back
                </button>
              </div>
            </form>
          ) : (
            <form
              onSubmit={mode === 'signin' ? handleLogin : mode === 'signup' ? handleSignUp : handleOtpSend}
              className="w-full space-y-3 text-left"
            >
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#9DB8FF] mb-1">
                  Admin Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.08] border border-white/25 text-white text-sm outline-none focus:border-[#00F2FE]"
                  required
                />
              </div>
              {mode !== 'otp' && (
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#9DB8FF] mb-1">
                    {mode === 'signup' ? 'Create Admin Password' : 'Password'}
                  </label>
                  <input
                    type="password"
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.08] border border-white/25 text-white text-sm outline-none focus:border-[#00F2FE]"
                    required
                  />
                </div>
              )}
              <button type="submit" disabled={loading} className="download-btn !max-w-none !py-3 !text-xs">
                {loading
                  ? 'AUTHENTICATING...'
                  : mode === 'signin'
                  ? 'ENTER ADMIN VAULT'
                  : mode === 'signup'
                  ? 'REGISTER ADMIN & SEND OTP'
                  : 'SEND 6-DIGIT OTP'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminVault({ onBackHome }) {
  const {
    settings,
    sections,
    cards,
    versions,
    apiEndpoints,
    toolCatalog,
    reloadSiteData,
    session,
    profile,
    isAdmin,
    signOut,
  } = useSite();

  const [tab, setTab] = useState('overview');
  const [overview, setOverview] = useState({ stats: {}, profiles: [], logs: [], storagePaths: {} });
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);

  // Settings form
  const [sForm, setSForm] = useState(settings);
  const [codeText, setCodeText] = useState('');
  const [exploreJson, setExploreJson] = useState('');

  // Section & Card forms
  const [secEdit, setSecEdit] = useState(null);
  const [cardEdit, setCardEdit] = useState(null);

  // Version form
  const [selectedCardId, setSelectedCardId] = useState('');
  const [verEdit, setVerEdit] = useState(null);
  const [verPass, setVerPass] = useState('');
  const [clearVerPass, setClearVerPass] = useState(false);
  const [pendingReleaseFile, setPendingReleaseFile] = useState(null);
  const [pendingThumbFile, setPendingThumbFile] = useState(null);
  const [uploadStage, setUploadStage] = useState('');
  const [motionMusic, setMotionMusic] = useState([]);
  const [motionMusicForm, setMotionMusicForm] = useState({ title: '', mood: 'energetic', audio_url: '', license_name: '', license_url: '', attribution: '', is_active: true });

  // API & Tool forms
  const [apiEdit, setApiEdit] = useState(null);
  const [toolEdit, setToolEdit] = useState(null);

  const notify = (text, ok = true) => {
    setToast({ text, ok });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    setSForm(settings);
    setCodeText(Array.isArray(settings.code_snippet_lines) ? settings.code_snippet_lines.join('\n') : '');
    setExploreJson(JSON.stringify(settings.explore_items || [], null, 2));
  }, [settings]);

  useEffect(() => {
    if (!selectedCardId && cards.length > 0) {
      const def = cards.find((c) => c.modal_type === 'versions') || cards[0];
      setSelectedCardId(def.id);
    }
  }, [cards, selectedCardId]);

  const callAdmin = useCallback(
    async (action, payload = {}, method = 'POST') => {
      const url = method === 'GET' ? `/api/admin?action=${encodeURIComponent(action)}` : '/api/admin';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session?.access_token}`,
        },
        ...(method === 'POST' ? { body: JSON.stringify({ action, payload }) } : {}),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Request failed');
      return json;
    },
    [session?.access_token]
  );

  const loadOverview = useCallback(async () => {
    if (!isAdmin || !session?.access_token) return;
    try {
      const data = await callAdmin('overview', {}, 'GET');
      setOverview(data);
    } catch (e) {
      notify(e.message, false);
    }
  }, [isAdmin, session?.access_token, callAdmin]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const loadMotionMusic = async () => {
    const { data, error } = await supabase.from('motion_music_library').select('*').order('created_at', { ascending: false });
    if (error) notify(error.message, false); else setMotionMusic(data || []);
  };
  useEffect(() => { if (tab === 'motion' && isAdmin) loadMotionMusic(); }, [tab, isAdmin]);
  const saveMotionMusic = async () => {
    try {
      if (!motionMusicForm.title.trim() || !motionMusicForm.audio_url.trim() || !motionMusicForm.license_name.trim()) throw new Error('Title, Audio URL এবং License Name দিতে হবে।');
      const payload = { ...motionMusicForm, created_by: profile?.id };
      const { error } = await supabase.from('motion_music_library').insert(payload);
      if (error) throw error;
      setMotionMusicForm({ title: '', mood: 'energetic', audio_url: '', license_name: '', license_url: '', attribution: '', is_active: true });
      await loadMotionMusic(); notify('Music track added.');
    } catch (e) { notify(e.message, false); }
  };
  const deleteMotionMusic = async (id) => {
    try { const { error } = await supabase.from('motion_music_library').delete().eq('id', id); if (error) throw error; await loadMotionMusic(); notify('Music track deleted.'); } catch (e) { notify(e.message, false); }
  };

  if (!isAdmin) {
    return <AdminAuthGate onBackHome={onBackHome} />;
  }

  const uploadToBucket = async (file, bucket) => {
    const meta = await callAdmin('upload_url', { bucket, fileName: file.name });
    const { error } = await supabase.storage.from(bucket).uploadToSignedUrl(meta.path, meta.token, file);
    if (error) throw error;
    return meta;
  };

  const handleSaveSettings = async (override = null) => {
    setBusy(true);
    try {
      let parsedExplore = sForm.explore_items;
      if (!override) {
        try {
          parsedExplore = JSON.parse(exploreJson);
        } catch {
          throw new Error('Explore Items JSON is invalid');
        }
      }
      const payload = override || {
        ...sForm,
        code_snippet_lines: codeText.split('\n').filter((l) => l.length > 0),
        explore_items: parsedExplore,
      };
      await callAdmin('save_settings', payload);
      await reloadSiteData();
      notify('Settings saved & synced live!');
    } catch (e) {
      notify(e.message, false);
    } finally {
      setBusy(false);
    }
  };

  const handleUploadAsset = async (e, field) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const meta = await uploadToCloudinary(file, { resourceType: field === 'video_url' ? 'video' : 'image' });
      const next = { ...sForm, [field]: meta.secure_url };
      setSForm(next);
      await callAdmin('save_settings', next);
      await reloadSiteData();
      notify(`${field === 'avatar_url' ? 'Logo/Avatar' : 'Video'} uploaded & updated live!`);
    } catch (err) {
      notify(err.message, false);
    } finally {
      setBusy(false);
    }
  };

  const handleUploadPrivateFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !verEdit) return;
    setBusy(true);
    try {
      const meta = await uploadToBucket(file, 'private-files');
      setVerEdit((prev) => ({
        ...prev,
        storage_path: meta.path,
        file_name: prev.file_name || file.name,
      }));
      notify(`Uploaded securely to Private Vault: ${file.name}`);
    } catch (err) {
      notify(err.message, false);
    } finally {
      setBusy(false);
    }
  };

  const handleUploadVersionThumbnail = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !verEdit) return;
    setBusy(true);
    try {
      const uploaded = await uploadToCloudinary(file, { resourceType: 'image' });
      setVerEdit((prev) => ({ ...prev, thumbnail_url: uploaded.secure_url }));
      notify(`Thumbnail uploaded: ${file.name}`);
    } catch (err) {
      notify(err.message, false);
    } finally {
      setBusy(false);
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'brand', label: 'Brand & Links', icon: Palette },
    { id: 'sections', label: 'Sections & Cards', icon: Layers },
    { id: 'versions', label: 'Versions & Files', icon: Package },
    { id: 'apis', label: 'APIs & Tools', icon: KeyRound },
    { id: 'motion', label: 'Motion Studio', icon: Music2 },
    { id: 'users', label: 'Users & Security', icon: Users },
  ];

  const toolList = Object.values(toolCatalog);

  return (
    <div className="min-h-screen relative z-20 text-white pb-20">
      {/* Topbar */}
      <header className="sticky top-0 z-50 backdrop-blur-2xl bg-[#040818]/85 border-b border-white/15 px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="px-3 py-1.5 rounded-full bg-white/[0.08] border border-white/20 text-xs font-bold text-[#9DB8FF] hover:text-white flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span>View Live Site</span>
          </button>
          <div className="flex items-center gap-2">
            <img src={settings.avatar_url || '/avatar.png'} alt={settings.brand_name} className="w-8 h-8 rounded-full border border-[#00F2FE]/60 object-cover" />
            <div>
              <div className="font-['Orbitron'] text-xs sm:text-sm font-black tracking-wider text-white">
                {settings.brand_name} ADMIN VAULT
              </div>
              <div className="text-[10px] text-[#00F2FE] font-mono">{profile?.email}</div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => { loadOverview(); reloadSiteData(); }}
            className="px-3 py-1.5 rounded-full bg-white/[0.07] border border-white/20 text-xs font-semibold text-white/80 hover:text-white flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw size={13} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button
            type="button"
            onClick={signOut}
            className="px-3 py-1.5 rounded-full bg-rose-500/15 border border-rose-400/40 text-xs font-bold text-rose-200 hover:bg-rose-500/25 flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut size={13} />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-[9999] px-4 py-3 rounded-2xl border backdrop-blur-xl shadow-2xl text-xs font-bold flex items-center gap-2 ${
            toast.ok
              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
              : 'bg-rose-500/20 border-rose-400/50 text-rose-200'
          }`}
        >
          {toast.ok ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
          <span>{toast.text}</span>
        </div>
      )}

      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 pt-6 space-y-6">
        {/* Nav Tabs */}
        <div className="flex flex-wrap gap-2 p-2 rounded-2xl bg-white/[0.04] border border-white/15 backdrop-blur-xl">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-all ${
                  active
                    ? 'bg-gradient-to-r from-[#6F9BFF] to-[#00F2FE] text-[#050b24] shadow-[0_6px_20px_rgba(0,242,254,0.3)]'
                    : 'text-white/75 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <Icon size={15} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { label: 'Total Users', val: overview.stats.totalUsers ?? 0 },
                { label: 'OTP Verified', val: overview.stats.verifiedUsers ?? 0 },
                { label: 'Sections', val: overview.stats.sectionsCount ?? sections.length },
                { label: 'Cards', val: overview.stats.cardsCount ?? cards.length },
                { label: 'Versions', val: overview.stats.versionsCount ?? versions.length },
                { label: 'Downloads', val: overview.stats.totalDownloads ?? 0 },
              ].map((st) => (
                <div key={st.label} className="p-4 rounded-2xl bg-white/[0.06] border border-white/15 backdrop-blur-xl">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#9DB8FF]">{st.label}</div>
                  <div className="text-2xl font-['Orbitron'] font-black text-white mt-1">{st.val}</div>
                </div>
              ))}
            </div>

            {/* Quick Security Controls */}
            <div className="p-5 rounded-3xl bg-white/[0.05] border border-white/15 backdrop-blur-xl space-y-4">
              <h2 className="font-['Orbitron'] text-sm font-black tracking-wider text-[#00F2FE]">
                INSTANT SECURITY & SITE CONTROLS
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { key: 'anti_inspect_enabled', label: 'Anti-Inspect / DevTools Lock', desc: 'Blocks F12 / Ctrl+Shift+I' },
                  { key: 'anti_copy_enabled', label: 'Anti-Copy / View-Source Block', desc: 'Blocks right-click, Ctrl+U, Ctrl+S' },
                  { key: 'community_popup_enabled', label: 'Community Welcome Popup', desc: 'Show Telegram popup to visitors' },
                  { key: 'maintenance_mode', label: 'Maintenance Mode', desc: 'Lock public site during updates' },
                ].map((tg) => {
                  const on = Boolean(sForm[tg.key]);
                  return (
                    <button
                      key={tg.key}
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        const next = { ...sForm, [tg.key]: !on };
                        setSForm(next);
                        handleSaveSettings(next);
                      }}
                      className={`p-4 rounded-2xl border text-left cursor-pointer transition-all ${
                        on
                          ? 'bg-[#6F9BFF]/15 border-[#00F2FE]/50'
                          : 'bg-white/[0.04] border-white/15 opacity-75'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-white">{tg.label}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${on ? 'bg-[#00F2FE] text-[#050b24]' : 'bg-white/15 text-white/60'}`}>
                          {on ? 'ON' : 'OFF'}
                        </span>
                      </div>
                      <p className="text-[11px] text-white/60">{tg.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Audit Logs */}
            <div className="p-5 rounded-3xl bg-white/[0.05] border border-white/15 backdrop-blur-xl space-y-3">
              <h2 className="font-['Orbitron'] text-sm font-black tracking-wider text-[#9DB8FF]">
                RECENT SECURITY & DOWNLOAD LOGS
              </h2>
              <div className="overflow-x-auto max-h-80 overflow-y-auto">
                <table className="w-full text-xs text-left">
                  <thead className="text-[10px] uppercase text-[#9DB8FF] border-b border-white/15">
                    <tr>
                      <th className="py-2 pr-3">Action</th>
                      <th className="py-2 pr-3">Actor</th>
                      <th className="py-2 pr-3">Details</th>
                      <th className="py-2">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {(overview.logs || []).map((lg) => (
                      <tr key={lg.id}>
                        <td className="py-2 pr-3 font-mono text-[#00F2FE]">{lg.action}</td>
                        <td className="py-2 pr-3 text-white/80">{lg.actor_email || 'Visitor'}</td>
                        <td className="py-2 pr-3 text-white/60 font-mono truncate max-w-[260px]">
                          {JSON.stringify(lg.metadata || {})}
                        </td>
                        <td className="py-2 text-white/50">{new Date(lg.created_at).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: BRAND & LINKS */}
        {tab === 'brand' && (
          <div className="p-6 rounded-3xl bg-white/[0.05] border border-white/15 backdrop-blur-xl space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-['Orbitron'] text-base font-black text-[#00F2FE]">
                BRANDING, LOGO & SOCIAL LINKS
              </h2>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleSaveSettings()}
                className="version-btn flex items-center gap-1.5"
              >
                <Save size={14} />
                <span>{busy ? 'Saving...' : 'Save All Changes'}</span>
              </button>
            </div>

            {/* Avatar & Video Upload */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-wrap items-center gap-3 p-4 rounded-2xl bg-white/[0.04] border border-white/15">
                <img src={sForm.avatar_url || '/avatar.png'} alt="Avatar" className="w-14 h-14 rounded-full border-2 border-[#00F2FE] object-cover" />
                <div className="flex-1 min-w-[160px] space-y-1">
                  <div className="text-xs font-bold text-white">Website Logo / Profile Avatar</div>
                  <input
                    type="text"
                    value={sForm.avatar_url || ''}
                    onChange={(e) => setSForm({ ...sForm, avatar_url: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg bg-black/40 border border-white/20 text-xs text-white/80 font-mono outline-none"
                  />
                </div>
                <label className="version-btn cursor-pointer flex items-center gap-1.5 text-xs">
                  <Upload size={14} />
                  <span>Upload</span>
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUploadAsset(e, 'avatar_url')} />
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-3 p-4 rounded-2xl bg-white/[0.04] border border-white/15">
                <div className="flex-1 min-w-[160px] space-y-1">
                  <div className="text-xs font-bold text-white">Official Video Asset (MP4 / WebM)</div>
                  <input
                    type="text"
                    placeholder="Optional MP4 URL or upload video"
                    value={sForm.video_url || ''}
                    onChange={(e) => setSForm({ ...sForm, video_url: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg bg-black/40 border border-white/20 text-xs text-white/80 font-mono outline-none"
                  />
                </div>
                <label className="version-btn cursor-pointer flex items-center gap-1.5 text-xs">
                  <Upload size={14} />
                  <span>Upload MP4</span>
                  <input type="file" accept="video/*" className="hidden" onChange={(e) => handleUploadAsset(e, 'video_url')} />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                ['brand_name', 'Brand Name'],
                ['tagline', 'Topbar Tagline'],
                ['hero_eyebrow', 'Hero Eyebrow Text'],
                ['role_text', 'Role / Subtitle'],
                ['telegram_url', 'Telegram Channel URL'],
                ['telegram_handle', 'Telegram Handle (@...)'],
                ['support_telegram_url', 'Support Admin Telegram URL'],
                ['support_telegram_handle', 'Support Handle (@...)'],
                ['tiktok_url', 'TikTok Profile URL'],
                ['tiktok_handle', 'TikTok Handle'],
                ['facebook_url', 'Facebook URL'],
                ['facebook_handle', 'Facebook Display Name'],
                ['whatsapp_url', 'WhatsApp URL / Channel (optional)'],
                ['whatsapp_handle', 'WhatsApp Label / Number'],
                ['video_title', 'Official Video Title'],
                ['video_url', 'Custom Video URL (MP4, optional)'],
                ['community_popup_title', 'Community Popup Title'],
                ['code_snippet_filename', 'Hero Code Window Filename'],
              ].map(([key, label]) => (
                <div key={key}>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#9DB8FF] mb-1">
                    {label}
                  </label>
                  <input
                    type="text"
                    value={sForm[key] || ''}
                    onChange={(e) => setSForm({ ...sForm, [key]: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-black/40 border border-white/20 text-sm text-white outline-none focus:border-[#00F2FE]"
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#9DB8FF] mb-1">
                  Hero Description
                </label>
                <textarea
                  rows={3}
                  value={sForm.description || ''}
                  onChange={(e) => setSForm({ ...sForm, description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-black/40 border border-white/20 text-sm text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#9DB8FF] mb-1">
                  Community Popup Message
                </label>
                <textarea
                  rows={3}
                  value={sForm.community_popup_subtitle || ''}
                  onChange={(e) => setSForm({ ...sForm, community_popup_subtitle: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-black/40 border border-white/20 text-sm text-white outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#9DB8FF] mb-1">
                  Mobile Code Window Lines (1 line per row)
                </label>
                <textarea
                  rows={5}
                  value={codeText}
                  onChange={(e) => setCodeText(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-black/40 border border-white/20 text-xs font-mono text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#9DB8FF] mb-1">
                  Explore 01-04 Pillars (JSON)
                </label>
                <textarea
                  rows={5}
                  value={exploreJson}
                  onChange={(e) => setExploreJson(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-black/40 border border-white/20 text-xs font-mono text-white outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SECTIONS & CARDS */}
        {tab === 'sections' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Sections Manager */}
            <div className="p-5 rounded-3xl bg-white/[0.05] border border-white/15 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-['Orbitron'] text-sm font-black text-[#00F2FE]">SECTIONS ({sections.length})</h2>
                <button
                  type="button"
                  onClick={() =>
                    setSecEdit({ title: '', subtitle: '', slug: '', layout_type: 'grid', animation_style: 'default', sort_order: sections.length + 1, is_published: true })
                  }
                  className="version-btn !py-1.5 !px-3 text-xs flex items-center gap-1"
                >
                  <Plus size={14} /> Add Section
                </button>
              </div>

              <div className="space-y-2.5">
                {sections.map((sec) => (
                  <div key={sec.id} className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/15 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white flex items-center gap-2">
                        <span>{sec.title}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-[#9DB8FF]">{sec.layout_type}</span>
                        {!sec.is_published && <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300">Hidden</span>}
                      </div>
                      <div className="text-xs text-white/55 truncate">{sec.subtitle}</div>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button type="button" onClick={() => setSecEdit(sec)} className="p-2 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer">
                        <Edit3 size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!confirm(`Delete section "${sec.title}" and all its cards?`)) return;
                          await callAdmin('delete_section', { id: sec.id });
                          await reloadSiteData();
                          notify('Section deleted');
                        }}
                        className="p-2 rounded-lg bg-rose-500/15 text-rose-300 hover:bg-rose-500/30 cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Cards Manager */}
            <div className="p-5 rounded-3xl bg-white/[0.05] border border-white/15 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-['Orbitron'] text-sm font-black text-[#00F2FE]">CARDS ({cards.length})</h2>
                <button
                  type="button"
                  onClick={() =>
                    setCardEdit({
                      section_id: sections[0]?.id || '',
                      title: '',
                      slug: '',
                      description: '',
                      badge_text: '100% Free',
                      corner_ribbon: 'NEW',
                      icon_style: 'website',
                      modal_type: 'versions',
                      external_url: '',
                      button_label: 'VIEW',
                      animation_style: 'default',
                      animation_speed: 3.5,
                      require_auth: false,
                      sort_order: cards.length + 1,
                      is_published: true,
                    })
                  }
                  className="version-btn !py-1.5 !px-3 text-xs flex items-center gap-1"
                >
                  <Plus size={14} /> Add Card
                </button>
              </div>

              <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
                {cards.map((c) => {
                  const sec = sections.find((s) => s.id === c.section_id);
                  return (
                    <div key={c.id} className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/15 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white flex items-center gap-2 flex-wrap">
                          <span>{c.title}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#6F9BFF]/20 text-[#9DB8FF]">{c.corner_ribbon}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#00F2FE]/15 text-[#00F2FE]">{c.icon_style || 'website'}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-200">{c.animation_style || 'default'}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-white/70">{sec?.title || 'Section'}</span>
                          {c.require_auth && <Lock size={12} className="text-[#00F2FE]" />}
                        </div>
                        <div className="text-xs text-white/55 truncate">{c.modal_type} · {c.description}</div>
                      </div>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <button type="button" onClick={() => setCardEdit(c)} className="p-2 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer">
                          <Edit3 size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!confirm(`Delete card "${c.title}"?`)) return;
                            await callAdmin('delete_card', { id: c.id });
                            await reloadSiteData();
                            notify('Card deleted');
                          }}
                          className="p-2 rounded-lg bg-rose-500/15 text-rose-300 hover:bg-rose-500/30 cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: VERSIONS & PRIVATE FILES */}
        {tab === 'versions' && (
          <div className="p-5 rounded-3xl bg-white/[0.05] border border-white/15 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 flex-wrap">
                <h2 className="font-['Orbitron'] text-sm font-black text-[#00F2FE]">VERSIONS & PRIVATE STORAGE</h2>
                <select
                  value={selectedCardId}
                  onChange={(e) => setSelectedCardId(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-black/50 border border-white/25 text-xs text-white outline-none"
                >
                  {cards.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} ({c.modal_type})
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => {
                  setVerPass('');
                  setClearVerPass(false);
                  setPendingReleaseFile(null);
                  setPendingThumbFile(null);
                  setUploadStage('');
                  setVerEdit({
                    card_id: selectedCardId,
                    version_code: '17.0',
                    title: 'Version 17.0',
                    description: 'New ARFAN resource',
                    heading: '',
                    tools: ['netlify', 'catbox'],
                    has_color_picker: false,
                    has_render_cmd: false,
                    wizard_type: '',
                    is_new: true,
                    require_auth: false,
                    file_name: 'ARFAN-New-Resource.html',
                    action_label: 'Download Main File',
                    action_desc: 'Get the final project file',
                    external_download_url: '',
                    video_url: '',
                    thumbnail_url: '',
                    sort_order: versions.filter((v) => v.card_id === selectedCardId).length + 1,
                    is_published: true,
                  });
                }}
                className="version-btn !py-1.5 !px-3 text-xs flex items-center gap-1"
              >
                <Plus size={14} /> Add Version
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {versions
                .filter((v) => v.card_id === selectedCardId)
                .map((v) => (
                  <div key={v.id} className="p-4 rounded-2xl bg-white/[0.04] border border-white/15 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-white flex items-center gap-1.5">
                          <span>{v.title}</span>
                          {v.is_new && <span className="badge-new">NEW</span>}
                          {v.has_password && <Lock size={12} className="text-amber-300" />}
                        </div>
                        <div className="text-xs text-white/60">{v.description}</div>
                      </div>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setVerPass('');
                            setClearVerPass(false);
                            setPendingReleaseFile(null);
                            setPendingThumbFile(null);
                            setUploadStage('');
                            setVerEdit({ ...v, storage_path: overview.storagePaths?.[v.id] || '' });
                          }}
                          className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                        >
                          <Edit3 size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!confirm(`Delete ${v.title}?`)) return;
                            await callAdmin('delete_version', { id: v.id });
                            await reloadSiteData();
                            notify('Version deleted');
                          }}
                          className="p-1.5 rounded-lg bg-rose-500/15 text-rose-300 hover:bg-rose-500/30 cursor-pointer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5 text-[10px]">
                      <span className="px-2 py-0.5 rounded-full bg-white/10 text-[#9DB8FF]">{v.download_count || 0} downloads</span>
                      {v.require_auth && <span className="px-2 py-0.5 rounded-full bg-[#00F2FE]/20 text-[#00F2FE]">OTP Login Req</span>}
                      {v.external_download_url && <span className="px-2 py-0.5 rounded-full bg-indigo-500/25 text-indigo-200">Direct / GitHub</span>}
                      {v.thumbnail_url && <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-200">Thumbnail</span>}
                      {overview.storagePaths?.[v.id] && <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">Private File</span>}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* TAB 5: APIs & TOOLS */}
        {tab === 'apis' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-5 rounded-3xl bg-white/[0.05] border border-white/15 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-['Orbitron'] text-sm font-black text-[#00F2FE]">API ENDPOINTS ({apiEndpoints.length})</h2>
                <button
                  type="button"
                  onClick={() => setApiEdit({ category: 'CUSTOM', title: '', slug: '', endpoint: 'https://api.arfan.dev/v1/', icon_type: 'fire', require_auth: false, sort_order: apiEndpoints.length + 1, is_published: true })}
                  className="version-btn !py-1.5 !px-3 text-xs flex items-center gap-1"
                >
                  <Plus size={14} /> Add API
                </button>
              </div>
              <div className="space-y-2.5">
                {apiEndpoints.map((a) => (
                  <div key={a.id} className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/15 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white">{a.category} · {a.title}</div>
                      <div className="text-[11px] font-mono text-[#9DB8FF] truncate">{a.endpoint}</div>
                    </div>
                    <div className="flex gap-1">
                      <button type="button" onClick={() => setApiEdit(a)} className="p-1.5 rounded-lg bg-white/10 cursor-pointer"><Edit3 size={13} /></button>
                      <button
                        type="button"
                        onClick={async () => {
                          await callAdmin('delete_endpoint', { id: a.id });
                          await reloadSiteData();
                          notify('API deleted');
                        }}
                        className="p-1.5 rounded-lg bg-rose-500/15 text-rose-300 cursor-pointer"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-3xl bg-white/[0.05] border border-white/15 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-['Orbitron'] text-sm font-black text-[#00F2FE]">TOOL CATALOG ({toolList.length})</h2>
                <button
                  type="button"
                  onClick={() => setToolEdit({ key: '', name: '', description: '', url: 'https://', action: '', color: '#00e5ff', sort_order: toolList.length + 1 })}
                  className="version-btn !py-1.5 !px-3 text-xs flex items-center gap-1"
                >
                  <Plus size={14} /> Add Tool
                </button>
              </div>
              <div className="space-y-2.5 max-h-[500px] overflow-y-auto">
                {toolList.map((t) => (
                  <div key={t.key} className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/15 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white">{t.name} <span className="text-white/40 font-mono">({t.key})</span></div>
                      <div className="text-[11px] text-white/60 truncate">{t.description || t.desc}</div>
                    </div>
                    <div className="flex gap-1">
                      <button type="button" onClick={() => setToolEdit({ ...t, description: t.description || t.desc })} className="p-1.5 rounded-lg bg-white/10 cursor-pointer"><Edit3 size={13} /></button>
                      <button
                        type="button"
                        onClick={async () => {
                          await callAdmin('delete_tool', { key: t.key });
                          await reloadSiteData();
                          notify('Tool deleted');
                        }}
                        className="p-1.5 rounded-lg bg-rose-500/15 text-rose-300 cursor-pointer"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB: MOTION GRAPHICS MANAGER */}
        {tab === 'motion' && (
          <div className="space-y-6">
            <div className="rounded-3xl border border-cyan-300/25 bg-cyan-300/[0.05] p-5 space-y-2">
              <h2 className="font-['Orbitron'] text-sm font-black text-[#00F2FE]">MOTION GRAPHICS MANAGER</h2>
              <p className="text-xs leading-6 text-[#C4D5FF]/80">Manage background music for Motion Studio. Add only tracks whose license permits your intended use. Keep the license name and source URL for verification; AI selection does not make unlicensed music copyright-free.</p>
              <a href="/motion-studio" target="_blank" rel="noreferrer" className="inline-flex rounded-lg bg-cyan-300 px-3 py-2 text-xs font-black text-slate-950">Open Motion Studio ↗</a>
            </div>
            <div className="rounded-3xl border border-white/15 bg-white/[0.05] p-5 space-y-3">
              <h3 className="text-xs font-black uppercase tracking-widest text-[#9DB8FF]">Add Licensed Music Track</h3>
              <div className="grid gap-3 md:grid-cols-2">
                <input value={motionMusicForm.title} onChange={(e) => setMotionMusicForm({ ...motionMusicForm, title: e.target.value })} placeholder="Track title" className="w-full rounded-xl border border-white/15 bg-black/30 px-3 py-2.5 text-sm text-white" />
                <select value={motionMusicForm.mood} onChange={(e) => setMotionMusicForm({ ...motionMusicForm, mood: e.target.value })} className="w-full rounded-xl border border-white/15 bg-[#0b1538] px-3 py-2.5 text-sm text-white"><option value="energetic">Energetic</option><option value="corporate">Corporate</option><option value="calm">Calm</option><option value="cinematic">Cinematic</option><option value="technology">Technology</option><option value="emotional">Emotional</option></select>
                <input value={motionMusicForm.audio_url} onChange={(e) => setMotionMusicForm({ ...motionMusicForm, audio_url: e.target.value })} placeholder="Public audio URL (https://...)" className="w-full rounded-xl border border-white/15 bg-black/30 px-3 py-2.5 text-sm text-white" />
                <input value={motionMusicForm.license_name} onChange={(e) => setMotionMusicForm({ ...motionMusicForm, license_name: e.target.value })} placeholder="License name (required)" className="w-full rounded-xl border border-white/15 bg-black/30 px-3 py-2.5 text-sm text-white" />
                <input value={motionMusicForm.license_url} onChange={(e) => setMotionMusicForm({ ...motionMusicForm, license_url: e.target.value })} placeholder="License/source URL" className="w-full rounded-xl border border-white/15 bg-black/30 px-3 py-2.5 text-sm text-white" />
                <input value={motionMusicForm.attribution} onChange={(e) => setMotionMusicForm({ ...motionMusicForm, attribution: e.target.value })} placeholder="Attribution / credit (if required)" className="w-full rounded-xl border border-white/15 bg-black/30 px-3 py-2.5 text-sm text-white" />
              </div>
              <label className="flex items-center gap-2 text-xs text-white/70"><input type="checkbox" checked={motionMusicForm.is_active} onChange={(e) => setMotionMusicForm({ ...motionMusicForm, is_active: e.target.checked })} /> Active / available for users</label>
              <button type="button" onClick={saveMotionMusic} className="rounded-xl bg-cyan-300 px-4 py-2.5 text-xs font-black text-slate-950">Add Music Track</button>
            </div>
            <div className="rounded-3xl border border-white/15 bg-white/[0.05] p-5">
              <div className="mb-3 flex items-center justify-between"><h3 className="text-xs font-black uppercase tracking-widest text-[#9DB8FF]">Music Library ({motionMusic.length})</h3><button type="button" onClick={loadMotionMusic} className="rounded-lg bg-white/10 px-3 py-2 text-xs">Refresh</button></div>
              <div className="space-y-2">{motionMusic.map((track) => <div key={track.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-black/20 p-3"><Music2 size={18} className="text-cyan-300"/><div className="min-w-0 flex-1"><div className="text-sm font-bold">{track.title} <span className="text-[10px] text-cyan-300">{track.mood}</span></div><div className="text-[10px] text-white/45">License: {track.license_name} · {track.is_active ? 'Active' : 'Inactive'}</div><a className="text-[10px] text-cyan-200 underline" href={track.audio_url} target="_blank" rel="noreferrer">Audio source</a></div><button type="button" onClick={() => deleteMotionMusic(track.id)} className="rounded-lg bg-rose-500/15 p-2 text-rose-200"><Trash2 size={14}/></button></div>)}{!motionMusic.length && <p className="text-xs text-white/45">No music track added yet.</p>}</div>
            </div>
          </div>
        )}

        {/* TAB 6: USERS & SECURITY */}
        {tab === 'users' && (
          <div className="space-y-6">
            <div className="p-5 rounded-3xl bg-white/[0.05] border border-white/15 space-y-3">
              <h2 className="font-['Orbitron'] text-sm font-black text-[#00F2FE]">
                REGISTERED USERS & OTP STATUS ({overview.profiles?.length || 0})
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="text-[10px] uppercase text-[#9DB8FF] border-b border-white/15">
                    <tr>
                      <th className="py-2 pr-3">Email</th>
                      <th className="py-2 pr-3">Name</th>
                      <th className="py-2 pr-3">OTP</th>
                      <th className="py-2 pr-3">Role</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {(overview.profiles || []).map((u) => (
                      <tr key={u.id}>
                        <td className="py-2.5 pr-3 font-mono text-white">{u.email}</td>
                        <td className="py-2.5 pr-3 text-white/80">{u.full_name}</td>
                        <td className="py-2.5 pr-3">
                          {u.is_verified ? (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">Verified</span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold">Pending</span>
                          )}
                        </td>
                        <td className="py-2.5 pr-3 font-bold text-[#9DB8FF]">{u.role}</td>
                        <td className="py-2.5 pr-3">
                          {u.is_banned ? (
                            <span className="text-rose-400 font-bold">Banned</span>
                          ) : (
                            <span className="text-emerald-300">Active</span>
                          )}
                        </td>
                        <td className="py-2.5 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await callAdmin('toggle_ban', { userId: u.id, isBanned: !u.is_banned });
                                await loadOverview();
                                notify(u.is_banned ? 'User unbanned' : 'User banned');
                              } catch (e) {
                                notify(e.message, false);
                              }
                            }}
                            className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Ban size={12} /> {u.is_banned ? 'Unban' : 'Ban'}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                const nextRole = u.role === 'admin' ? 'user' : 'admin';
                                await callAdmin('toggle_role', { userId: u.id, role: nextRole });
                                await loadOverview();
                                notify(`Role updated to ${nextRole}`);
                              } catch (e) {
                                notify(e.message, false);
                              }
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#6F9BFF]/20 text-[#9DB8FF] text-[11px] font-bold cursor-pointer"
                          >
                            {u.role === 'admin' ? 'Set User' : 'Make Admin'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="p-5 rounded-3xl bg-[#6F9BFF]/10 border border-[#6F9BFF]/35 space-y-2">
              <div className="flex items-center gap-2 text-xs font-['Orbitron'] font-bold text-[#00F2FE]">
                <Mail size={16} />
                <span>BREVO 6-DIGIT EMAIL OTP &amp; SECURITY ARCHITECTURE ACTIVE</span>
              </div>
              <p className="text-xs text-[#C4D5FF]/80 leading-relaxed">
                • Brevo REST API OTP is active (<b className="text-white">300 free emails/day</b> via Brevo SMTP) for User Sign Up, User OTP Login, and Admin Setup.<br />
                • All tables are locked with Supabase Row Level Security (RLS) and SHA-256 OTP hashes.<br />
                • Version passwords are bcrypt-hashed server-side and stored in an isolated secret table.<br />
                • Private files use 30-second signed URLs with brute-force rate limiting.<br />
                • Production builds strip all source maps and minify/mangle code; CSP &amp; X-Frame-Options headers block framing &amp; injection.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* SECTION EDITOR MODAL */}
      {secEdit && (
        <div className="modal-overlay active" onClick={(e) => e.target === e.currentTarget && setSecEdit(null)}>
          <div className="modal-content !max-w-md space-y-4">
            <button type="button" className="modal-close" onClick={() => setSecEdit(null)}>&times;</button>
            <h3 className="modal-title">{secEdit.id ? 'Edit Section' : 'New Section'}</h3>
            <div className="space-y-3">
              <input type="text" placeholder="Section Title (e.g. Premium Tools)" value={secEdit.title} onChange={(e) => setSecEdit({ ...secEdit, title: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/25 text-sm text-white outline-none" />
              <input type="text" placeholder="Subtitle" value={secEdit.subtitle || ''} onChange={(e) => setSecEdit({ ...secEdit, subtitle: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/25 text-sm text-white outline-none" />
              <select value={secEdit.layout_type} onChange={(e) => setSecEdit({ ...secEdit, layout_type: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-[#0b1538] border border-white/25 text-sm text-white outline-none">
                <option value="grid">4-Column Grid</option>
                <option value="standalone">Standalone Highlight</option>
              </select>
              <select value={secEdit.animation_style || 'default'} onChange={(e) => setSecEdit({ ...secEdit, animation_style: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-[#0b1538] border border-white/25 text-sm text-white outline-none">
                {CARD_ANIMATIONS.map((anim) => (
                  <option key={anim.id} value={anim.id}>
                    Section Anim: {anim.label}
                  </option>
                ))}
              </select>
              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={secEdit.is_published !== false} onChange={(e) => setSecEdit({ ...secEdit, is_published: e.target.checked })} />
                  Published
                </label>
                <input type="number" value={secEdit.sort_order} onChange={(e) => setSecEdit({ ...secEdit, sort_order: Number(e.target.value) })} className="w-20 px-2 py-1 rounded-lg bg-white/10 border border-white/25 text-white" />
              </div>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await callAdmin('save_section', secEdit);
                    await reloadSiteData();
                    setSecEdit(null);
                    notify('Section saved!');
                  } catch (e) { notify(e.message, false); }
                }}
                className="download-btn !max-w-none !py-2.5 !text-xs"
              >
                Save Section
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CARD EDITOR MODAL */}
      {cardEdit && (() => {
        const previewAnim = cardEdit.animation_style && cardEdit.animation_style !== 'default' ? `anim-${cardEdit.animation_style}` : '';
        const previewDur = `${cardEdit.animation_speed ?? 3.5}s`;
        const previewClass = ICON_TO_CLASS[cardEdit.icon_style] || 'card-resource';
        const matchedIcon = suggestIconForTitle(cardEdit.title);
        const activeAnimMeta = CARD_ANIMATIONS.find((a) => a.id === (cardEdit.animation_style || 'default')) || CARD_ANIMATIONS[0];

        return (
          <div className="modal-overlay active" onClick={(e) => e.target === e.currentTarget && setCardEdit(null)}>
            <div className="modal-content !max-w-4xl space-y-4">
              <button type="button" className="modal-close" onClick={() => setCardEdit(null)}>&times;</button>
              <h3 className="modal-title">{cardEdit.id ? 'Edit Card' : 'New Card'}</h3>

              <div className="grid grid-cols-1 lg:grid-cols-[1fr_270px] gap-5 items-start">
                {/* Left Controls */}
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <select value={cardEdit.section_id} onChange={(e) => setCardEdit({ ...cardEdit, section_id: e.target.value })} className="px-3 py-2 rounded-xl bg-[#0b1538] border border-white/25 text-white">
                      {sections.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
                    </select>
                    <input
                      type="text"
                      placeholder="Card Title (e.g. AI Bot, Game Mod)"
                      value={cardEdit.title}
                      onChange={(e) => {
                        const nextTitle = e.target.value;
                        const auto = !cardEdit.id ? suggestIconForTitle(nextTitle) : null;
                        setCardEdit((prev) => ({
                          ...prev,
                          title: nextTitle,
                          ...(auto && !prev._manualIcon ? { icon_style: auto.id, corner_ribbon: auto.ribbon } : {}),
                        }));
                      }}
                      className="px-3 py-2 rounded-xl bg-white/10 border border-white/25 text-white outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Corner Ribbon (e.g. WEB, VIP, AI)"
                      value={cardEdit.corner_ribbon}
                      onChange={(e) => setCardEdit({ ...cardEdit, corner_ribbon: e.target.value })}
                      className="px-3 py-2 rounded-xl bg-white/10 border border-white/25 text-white outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Badge (e.g. 100% Free)"
                      value={cardEdit.badge_text}
                      onChange={(e) => setCardEdit({ ...cardEdit, badge_text: e.target.value })}
                      className="px-3 py-2 rounded-xl bg-white/10 border border-white/25 text-white outline-none"
                    />
                    <select value={cardEdit.modal_type} onChange={(e) => setCardEdit({ ...cardEdit, modal_type: e.target.value })} className="px-3 py-2 rounded-xl bg-[#0b1538] border border-white/25 text-white">
                      {MODAL_TYPES.map((mt) => <option key={mt.value} value={mt.value}>{mt.label}</option>)}
                    </select>
                    <input
                      type="text"
                      placeholder="Button Label (default: VIEW)"
                      value={cardEdit.button_label || 'VIEW'}
                      onChange={(e) => setCardEdit({ ...cardEdit, button_label: e.target.value })}
                      className="px-3 py-2 rounded-xl bg-white/10 border border-white/25 text-white outline-none"
                    />
                  </div>

                  {matchedIcon && matchedIcon.id !== cardEdit.icon_style && (
                    <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-[#00F2FE]/10 border border-[#00F2FE]/35 text-[11px]">
                      <span className="text-[#C4D5FF] flex items-center gap-1.5">
                        <Sparkles size={13} className="text-[#00F2FE]" />
                        Name matches logo: <b className="text-white">{matchedIcon.label}</b> ({matchedIcon.ribbon})
                      </span>
                      <button
                        type="button"
                        onClick={() => setCardEdit((p) => ({ ...p, icon_style: matchedIcon.id, corner_ribbon: matchedIcon.ribbon }))}
                        className="px-2.5 py-0.5 rounded-lg bg-[#00F2FE]/25 text-[#00F2FE] font-bold cursor-pointer hover:bg-[#00F2FE]/35"
                      >
                        Apply Match
                      </button>
                    </div>
                  )}

                  {/* 16 Name-Matched Animated SVG Logo Picker */}
                  <div className="p-2.5 rounded-2xl bg-black/35 border border-white/15 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#9DB8FF]">
                      <span>Animated SVG Logo ({ICON_CATALOG.length} Styles)</span>
                      <span className="text-[10px] text-white/60 font-normal">Selected: {cardEdit.icon_style}</span>
                    </div>
                    <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 max-h-[146px] overflow-y-auto pr-1">
                      {ICON_CATALOG.map((item) => {
                        const active = cardEdit.icon_style === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            title={`${item.label} (${item.ribbon})`}
                            onClick={() =>
                              setCardEdit((prev) => ({
                                ...prev,
                                icon_style: item.id,
                                corner_ribbon: prev.id ? prev.corner_ribbon : item.ribbon,
                                _manualIcon: true,
                              }))
                            }
                            className={`flex flex-col items-center justify-center p-1.5 rounded-xl border transition-all cursor-pointer ${
                              active
                                ? 'bg-[#6F9BFF]/25 border-[#00F2FE] shadow-[0_0_12px_rgba(0,242,254,0.35)]'
                                : 'bg-white/[0.04] border-white/10 hover:bg-white/[0.1]'
                            }`}
                          >
                            <div className="w-8 h-8 relative">
                              <CardArtwork style={item.id} uid={`pick-${item.id}`} />
                            </div>
                            <span className="text-[9px] font-bold text-white/85 truncate w-full text-center mt-0.5">
                              {item.ribbon}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 12 Pre-Built Card Animations + Speed */}
                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_140px] gap-2.5 text-xs">
                    <div className="space-y-1">
                      <select
                        value={cardEdit.animation_style || 'default'}
                        onChange={(e) => setCardEdit({ ...cardEdit, animation_style: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-[#0b1538] border border-white/25 text-white outline-none"
                      >
                        {CARD_ANIMATIONS.map((anim) => (
                          <option key={anim.id} value={anim.id}>
                            Anim: {anim.label}
                          </option>
                        ))}
                      </select>
                      <div className="text-[10px] text-[#9DB8FF]/80 px-1">{activeAnimMeta.desc}</div>
                    </div>
                    <div className="flex flex-col justify-center px-3 py-1.5 rounded-xl bg-white/10 border border-white/25">
                      <div className="flex items-center justify-between text-[10px] text-white/75 mb-1">
                        <span>Speed</span>
                        <span className="font-mono text-[#00F2FE] font-bold">{cardEdit.animation_speed ?? 3.5}s</span>
                      </div>
                      <input
                        type="range"
                        step="0.2"
                        min="0.8"
                        max="10"
                        value={cardEdit.animation_speed ?? 3.5}
                        onChange={(e) => setCardEdit({ ...cardEdit, animation_speed: Number(e.target.value) })}
                        className="w-full accent-[#00F2FE] cursor-pointer"
                      />
                    </div>
                  </div>

                  <input
                    type="text"
                    placeholder="Short description"
                    value={cardEdit.description || ''}
                    onChange={(e) => setCardEdit({ ...cardEdit, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/25 text-xs text-white outline-none"
                  />
                  {cardEdit.modal_type === 'custom_link' && (
                    <input
                      type="text"
                      placeholder="External URL (https://...)"
                      value={cardEdit.external_url || ''}
                      onChange={(e) => setCardEdit({ ...cardEdit, external_url: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/25 text-xs text-white outline-none"
                    />
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input type="checkbox" checked={Boolean(cardEdit.require_auth)} onChange={(e) => setCardEdit({ ...cardEdit, require_auth: e.target.checked })} />
                      Require Login + OTP
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input type="checkbox" checked={cardEdit.is_published !== false} onChange={(e) => setCardEdit({ ...cardEdit, is_published: e.target.checked })} />
                      Published
                    </label>
                    <div className="flex items-center gap-1.5">
                      <span className="text-white/60">Order:</span>
                      <input type="number" value={cardEdit.sort_order} onChange={(e) => setCardEdit({ ...cardEdit, sort_order: Number(e.target.value) })} className="w-16 px-2 py-1 rounded-lg bg-white/10 border border-white/25 text-white" />
                    </div>
                  </div>
                </div>

                {/* Right Live Card Preview */}
                <div className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-black/45 border border-white/15">
                  <span className="text-[10px] font-['Orbitron'] tracking-widest uppercase text-[#00F2FE]">
                    LIVE CARD PREVIEW
                  </span>
                  <div className="scale-[0.82] origin-top -mb-14">
                    <div
                      className={`feature-card ${previewClass} ${previewAnim} relative`}
                      style={{ '--anim-dur': previewDur }}
                    >
                      <span className="corner-ribbon" data-ribbon={cardEdit.corner_ribbon || 'NEW'} />
                      <div className="border-wrapper">
                        <div className="card-border-animation" style={{ animationDuration: previewDur }} />
                      </div>
                      <div className="card-inner">
                        <span className="card-fx-overlay" aria-hidden="true" />
                        <div className="badge">{cardEdit.badge_text || '100% Free'}</div>
                        <h3 className="card-title">{cardEdit.title || 'New Card'}</h3>
                        <div className="sec-loader" aria-hidden="true">
                          <CardRings />
                          <CardArtwork style={cardEdit.icon_style || 'website'} uid="live-prev" />
                          <CardDots />
                        </div>
                        <span className="download-btn pointer-events-none">
                          <span>{cardEdit.button_label || 'VIEW'}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={async () => {
                  try {
                    const { _manualIcon, ...cleanCard } = cardEdit;
                    await callAdmin('save_card', cleanCard);
                    await reloadSiteData();
                    setCardEdit(null);
                    notify('Card saved!');
                  } catch (e) { notify(e.message, false); }
                }}
                className="download-btn !max-w-none !py-2.5 !text-xs"
              >
                Save Card
              </button>
            </div>
          </div>
        );
      })()}

      {/* VERSION EDITOR MODAL */}
      {verEdit && (
        <div className="modal-overlay active" onClick={(e) => e.target === e.currentTarget && setVerEdit(null)}>
          <div className="modal-content !max-w-lg space-y-3">
            <button type="button" className="modal-close" onClick={() => setVerEdit(null)}>&times;</button>
            <h3 className="modal-title">{verEdit.id ? `Edit ${verEdit.title}` : 'New Version'}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <input type="text" placeholder="Version Code (e.g. 17.0)" value={verEdit.version_code} onChange={(e) => setVerEdit({ ...verEdit, version_code: e.target.value })} className="px-3 py-2 rounded-xl bg-white/10 border border-white/25 text-white outline-none" />
              <input type="text" placeholder="Title (e.g. Version 17.0)" value={verEdit.title} onChange={(e) => setVerEdit({ ...verEdit, title: e.target.value })} className="px-3 py-2 rounded-xl bg-white/10 border border-white/25 text-white outline-none" />
              <input type="text" placeholder="File Name (e.g. ARFAN-V17.zip)" value={verEdit.file_name} onChange={(e) => setVerEdit({ ...verEdit, file_name: e.target.value })} className="px-3 py-2 rounded-xl bg-white/10 border border-white/25 text-white outline-none" />
              <select value={verEdit.wizard_type || ''} onChange={(e) => setVerEdit({ ...verEdit, wizard_type: e.target.value || null })} className="px-3 py-2 rounded-xl bg-[#0b1538] border border-white/25 text-white">
                <option value="">No Setup Wizard</option>
                <option value="bio">Bio Wizard</option>
                <option value="ai">AI Wizard</option>
                <option value="uid">UID Wizard</option>
                <option value="hosting">Hosting Wizard</option>
              </select>
            </div>
            <input type="text" placeholder="Description" value={verEdit.description} onChange={(e) => setVerEdit({ ...verEdit, description: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/25 text-xs text-white outline-none" />
            <input type="text" placeholder="GitHub / Direct Download URL (auto-filled after upload)" value={verEdit.external_download_url || ''} onChange={(e) => setVerEdit({ ...verEdit, external_download_url: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/25 text-xs text-white outline-none font-mono" />

            {/* Combined GitHub Release File + Supabase Thumbnail Uploader */}
            <div className="p-3 rounded-2xl bg-gradient-to-br from-[#6F9BFF]/15 to-[#00F2FE]/10 border border-[#00F2FE]/35 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#00F2FE]">GitHub Release File + Thumbnail Uploader</span>
                {uploadStage && <span className="text-[11px] font-mono text-amber-300">{uploadStage}</span>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <label className="flex flex-col gap-1 p-2.5 rounded-xl bg-black/40 border border-dashed border-[#00F2FE]/40 cursor-pointer hover:border-[#00F2FE]">
                  <span className="font-bold text-[#9DB8FF] flex items-center gap-1.5">
                    <Upload size={13} /> 1. Select Release File
                  </span>
                  <span className="text-[11px] text-white/70 truncate">
                    {pendingReleaseFile
                      ? `${pendingReleaseFile.name} (${(pendingReleaseFile.size / (1024 * 1024)).toFixed(2)} MB)`
                      : verEdit.file_name || 'ZIP, APK, EXE, HTML (GitHub Releases)'}
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = '';
                      if (!f) return;
                      setPendingReleaseFile(f);
                      setVerEdit((prev) => ({ ...prev, file_name: f.name }));
                    }}
                  />
                </label>

                <label className="flex flex-col gap-1 p-2.5 rounded-xl bg-black/40 border border-dashed border-[#9DB8FF]/40 cursor-pointer hover:border-[#9DB8FF]">
                  <span className="font-bold text-[#9DB8FF] flex items-center gap-1.5">
                    <Upload size={13} /> 2. Select Thumbnail
                  </span>
                  <span className="text-[11px] text-white/70 truncate">
                    {pendingThumbFile
                      ? `${pendingThumbFile.name} (ready)`
                      : verEdit.thumbnail_url
                      ? 'Uploaded to Supabase'
                      : 'PNG / JPG / WEBP (Supabase)'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = '';
                      if (!f) return;
                      setPendingThumbFile(f);
                    }}
                  />
                </label>
              </div>
            </div>

            {/* Video URL & Custom Thumbnail URL */}
            <div className="p-3 rounded-2xl bg-white/[0.05] border border-white/15 space-y-2 text-xs">
              <div className="font-bold text-[#9DB8FF]">Video Tutorial &amp; Thumbnail URL</div>
              <input
                type="text"
                placeholder="YouTube / TikTok / Video URL (e.g. https://youtu.be/...)"
                value={verEdit.video_url || ''}
                onChange={(e) => setVerEdit({ ...verEdit, video_url: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg bg-black/40 border border-white/20 text-white outline-none"
              />
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Thumbnail Image URL (auto-filled on upload)"
                  value={verEdit.thumbnail_url || ''}
                  onChange={(e) => setVerEdit({ ...verEdit, thumbnail_url: e.target.value })}
                  className="flex-1 min-w-0 px-3 py-1.5 rounded-lg bg-black/40 border border-white/20 text-white outline-none"
                />
                <label className="version-btn !py-1.5 !px-3 cursor-pointer flex items-center gap-1 flex-shrink-0">
                  <Upload size={13} />
                  <span>{busy ? '...' : 'Instant Img'}</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleUploadVersionThumbnail} />
                </label>
              </div>
            </div>

            {/* Private File Upload */}
            <div className="p-3 rounded-2xl bg-white/[0.05] border border-white/15 flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                <div className="font-bold text-[#00F2FE]">Private Vault File</div>
                <div className="text-[11px] text-white/60 truncate">{verEdit.storage_path || 'Uses dynamic template or external URL'}</div>
              </div>
              <label className="version-btn !py-1.5 !px-3 cursor-pointer flex items-center gap-1 flex-shrink-0">
                <Upload size={13} />
                <span>{busy ? 'Uploading...' : 'Upload Private File'}</span>
                <input type="file" className="hidden" onChange={handleUploadPrivateFile} />
              </label>
            </div>

            {/* Password Protection */}
            <div className="p-3 rounded-2xl bg-white/[0.05] border border-white/15 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#9DB8FF]">Password Protection {verEdit.has_password ? '(Active)' : '(Off)'}</span>
                {verEdit.has_password && (
                  <label className="flex items-center gap-1 text-rose-300 cursor-pointer">
                    <input type="checkbox" checked={clearVerPass} onChange={(e) => setClearVerPass(e.target.checked)} />
                    Remove Password
                  </label>
                )}
              </div>
              <input
                type="password"
                placeholder={verEdit.has_password ? 'Enter new password to change' : 'Optional lock password'}
                value={verPass}
                onChange={(e) => setVerPass(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-black/40 border border-white/20 text-white outline-none"
              />
            </div>

            {/* Tools selector */}
            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-2 rounded-xl bg-black/30 border border-white/10 text-[11px]">
              {toolList.map((t) => {
                const selected = Array.isArray(verEdit.tools) && verEdit.tools.includes(t.key);
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => {
                      const cur = Array.isArray(verEdit.tools) ? verEdit.tools : [];
                      setVerEdit({
                        ...verEdit,
                        tools: selected ? cur.filter((x) => x !== t.key) : [...cur, t.key],
                      });
                    }}
                    className={`px-2 py-1 rounded-lg border cursor-pointer ${
                      selected ? 'bg-[#00F2FE]/25 border-[#00F2FE] text-white' : 'bg-white/5 border-white/15 text-white/60'
                    }`}
                  >
                    {t.name}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-3 text-xs">
              <label className="flex items-center gap-1 cursor-pointer">
                <input type="checkbox" checked={Boolean(verEdit.is_new)} onChange={(e) => setVerEdit({ ...verEdit, is_new: e.target.checked })} /> NEW badge
              </label>
              <label className="flex items-center gap-1 cursor-pointer">
                <input type="checkbox" checked={Boolean(verEdit.require_auth)} onChange={(e) => setVerEdit({ ...verEdit, require_auth: e.target.checked })} /> OTP Login Req
              </label>
              <label className="flex items-center gap-1 cursor-pointer">
                <input type="checkbox" checked={Boolean(verEdit.has_color_picker)} onChange={(e) => setVerEdit({ ...verEdit, has_color_picker: e.target.checked })} /> Color Picker
              </label>
              <label className="flex items-center gap-1 cursor-pointer">
                <input type="checkbox" checked={Boolean(verEdit.has_render_cmd)} onChange={(e) => setVerEdit({ ...verEdit, has_render_cmd: e.target.checked })} /> Render Cmds
              </label>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  let updatedVer = { ...verEdit };

                  // 1. Upload Thumbnail to Supabase Storage if selected
                  if (pendingThumbFile) {
                    setUploadStage('Uploading Thumbnail to Supabase...');
                    const up = await callAdmin('upload_url', { bucket: 'public-assets', fileName: pendingThumbFile.name });
                    const { error: tErr } = await supabase.storage.from('public-assets').uploadToSignedUrl(up.path, up.token, pendingThumbFile);
                    if (tErr) throw tErr;
                    updatedVer.thumbnail_url = up.publicUrl;
                  }

                  // 2. Upload Release File to GitHub Releases via Vercel Serverless API (token stays server-side)
                  if (pendingReleaseFile) {
                    const DIRECT_LIMIT = 3.8 * 1024 * 1024;
                    let ghJson;
                    if (pendingReleaseFile.size <= DIRECT_LIMIT) {
                      setUploadStage('Uploading File to GitHub Releases...');
                      const ghRes = await fetch('/api/github-release', {
                        method: 'POST',
                        headers: {
                          Authorization: `Bearer ${session?.access_token}`,
                          'Content-Type': pendingReleaseFile.type || 'application/octet-stream',
                          'x-file-name': encodeURIComponent(pendingReleaseFile.name),
                          'x-file-type': pendingReleaseFile.type || 'application/octet-stream',
                        },
                        body: pendingReleaseFile,
                      });
                      ghJson = await ghRes.json();
                      if (!ghRes.ok) throw new Error(ghJson.error || 'GitHub upload failed');
                    } else {
                      setUploadStage('Staging large file...');
                      const up = await callAdmin('upload_url', { bucket: 'private-files', fileName: `staging-${pendingReleaseFile.name}` });
                      const { error: stErr } = await supabase.storage.from('private-files').uploadToSignedUrl(up.path, up.token, pendingReleaseFile);
                      if (stErr) throw stErr;

                      setUploadStage('Relaying to GitHub Releases...');
                      const ghRes = await fetch('/api/github-release', {
                        method: 'POST',
                        headers: {
                          Authorization: `Bearer ${session?.access_token}`,
                          'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                          storagePath: up.path,
                          fileName: pendingReleaseFile.name,
                          mimeType: pendingReleaseFile.type || 'application/octet-stream',
                        }),
                      });
                      ghJson = await ghRes.json();
                      if (!ghRes.ok) throw new Error(ghJson.error || 'GitHub large upload failed');
                    }

                    updatedVer.file_name = ghJson.fileName || pendingReleaseFile.name;
                    updatedVer.external_download_url = '';
                    updatedVer.storage_path = ghJson.storagePath || '';
                  }

                  setUploadStage('Saving metadata to Supabase...');
                  await callAdmin('save_version', {
                    ...updatedVer,
                    ...(verPass ? { password: verPass } : {}),
                    ...(clearVerPass ? { clear_password: true } : {}),
                  });
                  await reloadSiteData();
                  await loadOverview();
                  setPendingReleaseFile(null);
                  setPendingThumbFile(null);
                  setUploadStage('');
                  setVerEdit(null);
                  notify('File, Thumbnail & Version saved!');
                } catch (e) {
                  setUploadStage('');
                  notify(e.message, false);
                } finally {
                  setBusy(false);
                }
              }}
              className="download-btn !max-w-none !py-2.5 !text-xs"
            >
              {busy ? uploadStage || 'UPLOADING & SAVING...' : pendingReleaseFile || pendingThumbFile ? 'Upload File + Thumbnail & Save Version' : 'Save Version'}
            </button>
          </div>
        </div>
      )}

      {/* API EDITOR MODAL */}
      {apiEdit && (
        <div className="modal-overlay active" onClick={(e) => e.target === e.currentTarget && setApiEdit(null)}>
          <div className="modal-content !max-w-md space-y-3">
            <button type="button" className="modal-close" onClick={() => setApiEdit(null)}>&times;</button>
            <h3 className="modal-title">{apiEdit.id ? 'Edit API' : 'New API Endpoint'}</h3>
            <input type="text" placeholder="Category (e.g. FREE FIRE)" value={apiEdit.category} onChange={(e) => setApiEdit({ ...apiEdit, category: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/25 text-xs text-white outline-none" />
            <input type="text" placeholder="Title (e.g. UID CHECKER)" value={apiEdit.title} onChange={(e) => setApiEdit({ ...apiEdit, title: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/25 text-xs text-white outline-none" />
            <input type="text" placeholder="Endpoint URL" value={apiEdit.endpoint} onChange={(e) => setApiEdit({ ...apiEdit, endpoint: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/25 text-xs font-mono text-white outline-none" />
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input type="checkbox" checked={Boolean(apiEdit.require_auth)} onChange={(e) => setApiEdit({ ...apiEdit, require_auth: e.target.checked })} />
              Hide endpoint until user verifies Email OTP
            </label>
            <button
              type="button"
              onClick={async () => {
                await callAdmin('save_endpoint', apiEdit);
                await reloadSiteData();
                setApiEdit(null);
                notify('API saved!');
              }}
              className="download-btn !max-w-none !py-2.5 !text-xs"
            >
              Save API
            </button>
          </div>
        </div>
      )}

      {/* TOOL EDITOR MODAL */}
      {toolEdit && (
        <div className="modal-overlay active" onClick={(e) => e.target === e.currentTarget && setToolEdit(null)}>
          <div className="modal-content !max-w-md space-y-3">
            <button type="button" className="modal-close" onClick={() => setToolEdit(null)}>&times;</button>
            <h3 className="modal-title">Tool Editor</h3>
            <input type="text" placeholder="Unique Key (e.g. vercel)" value={toolEdit.key} onChange={(e) => setToolEdit({ ...toolEdit, key: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/25 text-xs text-white outline-none" />
            <input type="text" placeholder="Tool Name" value={toolEdit.name} onChange={(e) => setToolEdit({ ...toolEdit, name: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/25 text-xs text-white outline-none" />
            <input type="text" placeholder="Description" value={toolEdit.description} onChange={(e) => setToolEdit({ ...toolEdit, description: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/25 text-xs text-white outline-none" />
            <input type="text" placeholder="External URL" value={toolEdit.url || ''} onChange={(e) => setToolEdit({ ...toolEdit, url: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/25 text-xs text-white outline-none" />
            <button
              type="button"
              onClick={async () => {
                await callAdmin('save_tool', toolEdit);
                await reloadSiteData();
                setToolEdit(null);
                notify('Tool saved!');
              }}
              className="download-btn !max-w-none !py-2.5 !text-xs"
            >
              Save Tool
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
