import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Mail, Lock, User, KeyRound, ShieldCheck, RefreshCw, CheckCircle2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useSite } from '../context/SiteContext';

export default function AuthModal({ open, onClose }) {
  const { refreshProfile, settings } = useSite();
  const [tab, setTab] = useState('signin'); // 'signin' | 'signup' | 'otp' | 'reset'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpToken, setOtpToken] = useState('');
  const [awaitingOtp, setAwaitingOtp] = useState(false);
  const [otpMode, setOtpMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  useEffect(() => {
    if (!open) return;
    setError('');
    setInfo('');
  }, [open, tab]);

  if (!open) return null;

  const handleSignIn = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setInfo('');
    try {
      if (!supabase) {
        throw new Error('Authentication backend is not configured yet.');
      }
      const { error: err } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (err) {
        if (err.message?.toLowerCase().includes('email not confirmed')) {
          setOtpMode('login');
          setAwaitingOtp(true);
          throw new Error('Your email is not OTP-verified yet. Click "Resend OTP" below to verify.');
        }
        throw err;
      }
      const prof = await refreshProfile();
      if (prof?.is_banned) {
        await supabase.auth.signOut();
        throw new Error('This account has been suspended.');
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSendBrevoOtp = async (e, modeOverride = null) => {
    e?.preventDefault();
    setLoading(true);
    setError('');
    setInfo('');
    const mode = modeOverride || (tab === 'signup' ? 'signup' : tab === 'reset' ? 'reset' : 'login');
    try {
      const res = await fetch('/api/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'send',
          email: email.trim(),
          fullName: fullName.trim(),
          password,
          mode,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not send OTP');
      setOtpMode(mode);
      setAwaitingOtp(true);
      setCooldown(60);
      setInfo(json.message || '6-digit OTP sent to your email via Brevo!');
    } catch (err) {
      setError(err.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyBrevoOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'verify',
          email: email.trim(),
          code: otpToken.trim(),
          mode: otpMode,
          password: otpMode === 'reset' ? password : '',
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Invalid or expired OTP');

      if (json.token_hash) {
        if (!supabase) throw new Error('Authentication backend is not configured yet.');
        const { error: sessErr } = await supabase.auth.verifyOtp({
          token_hash: json.token_hash,
          type: 'magiclink',
        });
        if (sessErr) throw sessErr;
      }
      await refreshProfile();
      setAwaitingOtp(false);
      onClose();
    } catch (err) {
      setError(err.message || 'Invalid or expired OTP code');
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <div className="modal-overlay active !z-[10030]" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content !max-w-[440px]">
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close auth modal">
          &times;
        </button>

        <div className="flex flex-col items-center text-center mb-5">
          <div className="w-12 h-12 rounded-full bg-[#6F9BFF]/20 border border-[#9DB8FF]/45 flex items-center justify-center text-[#00F2FE] mb-3 shadow-[0_0_20px_rgba(0,242,254,0.3)]">
            <ShieldCheck size={24} />
          </div>
          <h2 className="modal-title !mb-1">{settings.brand_name} ACCESS</h2>
          <p className="text-xs text-[#C4D5FF]/70">
            Instant 6-Digit Email OTP via Brevo Security
          </p>
        </div>

        {!awaitingOtp && (
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-white/[0.06] border border-white/15 mb-5">
            {[
              { id: 'signin', label: 'Sign In' },
              { id: 'signup', label: 'Sign Up' },
              { id: 'otp', label: 'Email OTP' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  tab === t.id
                    ? 'bg-gradient-to-r from-[#6F9BFF] to-[#00F2FE] text-[#050b24] shadow-[0_4px_14px_rgba(0,242,254,0.35)]'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}

        {error && (
          <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs text-rose-200 font-medium">
            {error}
          </div>
        )}

        {info && (
          <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs text-emerald-200 font-medium flex items-start gap-2">
            <CheckCircle2 size={16} className="flex-shrink-0 mt-0.5" />
            <span>{info}</span>
          </div>
        )}

        {awaitingOtp ? (
          <form onSubmit={handleVerifyBrevoOtp} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9DB8FF] mb-1">
                6-Digit OTP Code ({email})
              </label>
              <div className="relative">
                <KeyRound size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9DB8FF]" />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpToken}
                  onChange={(e) => setOtpToken(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.08] border border-white/25 text-white font-['Orbitron'] tracking-[0.35em] text-base outline-none focus:border-[#00F2FE]"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="download-btn !max-w-none !py-3 !text-xs"
            >
              {loading ? 'VERIFYING...' : 'VERIFY 6-DIGIT OTP'}
            </button>

            <div className="flex items-center justify-between pt-2 text-xs">
              <button
                type="button"
                onClick={() => setAwaitingOtp(false)}
                className="text-white/60 hover:text-white cursor-pointer bg-transparent border-0"
              >
                Change email
              </button>
              <button
                type="button"
                disabled={cooldown > 0 || loading}
                onClick={() => handleSendBrevoOtp(null, otpMode)}
                className="text-[#9DB8FF] hover:text-white cursor-pointer bg-transparent border-0 flex items-center gap-1 disabled:opacity-40"
              >
                <RefreshCw size={12} />
                {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
              </button>
            </div>
          </form>
        ) : tab === 'signin' ? (
          <form onSubmit={handleSignIn} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9DB8FF] mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9DB8FF]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.08] border border-white/25 text-white text-sm outline-none focus:border-[#00F2FE]"
                  required
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9DB8FF]">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setTab('reset')}
                  className="text-[11px] text-[#00F2FE] hover:underline bg-transparent border-0 cursor-pointer font-semibold"
                >
                  Forgot / Set Password?
                </button>
              </div>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9DB8FF]" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.08] border border-white/25 text-white text-sm outline-none focus:border-[#00F2FE]"
                  required
                />
              </div>
            </div>
            <button type="submit" disabled={loading} className="download-btn !max-w-none !py-3 !text-xs">
              {loading ? 'SIGNING IN...' : 'SIGN IN'}
            </button>
          </form>
        ) : tab === 'reset' ? (
          <form onSubmit={(e) => handleSendBrevoOtp(e, 'reset')} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9DB8FF] mb-1">
                Account Email
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9DB8FF]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.08] border border-white/25 text-white text-sm outline-none focus:border-[#00F2FE]"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9DB8FF] mb-1">
                New Password (min 6 chars)
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9DB8FF]" />
                <input
                  type="password"
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.08] border border-white/25 text-white text-sm outline-none focus:border-[#00F2FE]"
                  required
                />
              </div>
            </div>
            <button type="submit" disabled={loading} className="download-btn !max-w-none !py-3 !text-xs">
              {loading ? 'SENDING OTP...' : 'SEND RESET OTP & SET PASSWORD'}
            </button>
            <button
              type="button"
              onClick={() => setTab('signin')}
              className="w-full text-center text-xs text-white/60 hover:text-white bg-transparent border-0 cursor-pointer pt-1"
            >
              Back to Sign In
            </button>
          </form>
        ) : tab === 'signup' ? (
          <form onSubmit={(e) => handleSendBrevoOtp(e, 'signup')} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9DB8FF] mb-1">
                Full Name
              </label>
              <div className="relative">
                <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9DB8FF]" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.08] border border-white/25 text-white text-sm outline-none focus:border-[#00F2FE]"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9DB8FF] mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9DB8FF]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.08] border border-white/25 text-white text-sm outline-none focus:border-[#00F2FE]"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9DB8FF] mb-1">
                Password (min 6 chars)
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9DB8FF]" />
                <input
                  type="password"
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.08] border border-white/25 text-white text-sm outline-none focus:border-[#00F2FE]"
                  required
                />
              </div>
            </div>
            <button type="submit" disabled={loading} className="download-btn !max-w-none !py-3 !text-xs">
              {loading ? 'SENDING OTP...' : 'SIGN UP & SEND 6-DIGIT OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={(e) => handleSendBrevoOtp(e, 'login')} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9DB8FF] mb-1">
                Email for Brevo 6-Digit OTP
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9DB8FF]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.08] border border-white/25 text-white text-sm outline-none focus:border-[#00F2FE]"
                  required
                />
              </div>
            </div>
            <button type="submit" disabled={loading} className="download-btn !max-w-none !py-3 !text-xs">
              {loading ? 'SENDING...' : 'SEND 6-DIGIT OTP'}
            </button>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}
