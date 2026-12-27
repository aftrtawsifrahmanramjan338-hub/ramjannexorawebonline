import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home,
  Globe,
  BookOpen,
  Smartphone,
  Bot,
  ShieldCheck,
  KeyRound,
  Star,
  Monitor,
  WandSparkles,
  ArrowUpRight,
  ArrowRight,
  Send,
  MoreVertical,
  X,
  UserCheck,
  LogIn,
  LogOut,
  Lock,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import CatDock from './CatDock';
import { CircularVideoBadge } from './VideoModal';
import {
  VerifiedCheck,
  FacebookIcon,
  TikTokIcon,
  TelegramIcon,
  WhatsAppIcon,
} from './BrandIcons';

function openMotionStudio() {
  window.history.pushState({}, '', '/motion-studio');
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo(0, 0);
}

const NAV_ITEMS = [
  { name: 'Home', icon: Home },
  { name: 'Free Web', icon: Globe },
  { name: 'Free Course', icon: BookOpen },
  { name: 'APK', icon: Smartphone },
  { name: 'BOT', icon: Bot },
  { name: 'API', icon: KeyRound },
  { name: 'Review', icon: Star },
  { name: 'PC Tools', icon: Monitor },
];

const MOBILE_DRAWER_ITEMS = [
  { name: 'Home', label: 'Home', icon: Home },
  { name: 'Free Web', label: 'Free Website', icon: Globe },
  { name: 'Free Course', label: 'Free Course', icon: BookOpen },
  { name: 'APK', label: 'APK Building', icon: Smartphone },
  { name: 'BOT', label: 'Bot Making', icon: Bot },
  { name: 'Security', label: 'Security', icon: ShieldCheck },
  { name: 'API', label: 'API Key', icon: KeyRound },
  { name: 'Review', label: 'Review Project', icon: Star },
  { name: 'PC Tools', label: 'PC Tools', icon: Monitor },
];

function DesktopTopbar({ activeTab, onNavigate, onOpenVault }) {
  const { settings, user, profile, isAdmin, signOut, setAuthModalOpen } = useSite();
  const [scrolled, setScrolled] = useState(false);
  const [atTop, setAtTop] = useState(true);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 12);
      setAtTop(y < 140);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const current = atTop ? 'Home' : activeTab === 'Home' ? '' : activeTab;

  return (
    <motion.header
      initial={{ y: -28, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={`pc-topbar fixed top-0 inset-x-0 z-[300] ${scrolled ? 'is-scrolled' : ''}`}
    >
      <div className="relative w-full h-[54px] pl-3 pr-4 xl:pl-4 xl:pr-6 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('Home')}
          aria-label="Go to top"
          className="flex items-center gap-3 bg-transparent border-0 p-0 cursor-pointer text-left select-none group"
        >
          <span className="relative flex-shrink-0 w-[36px] h-[36px] rounded-full p-px bg-[rgba(157,184,255,0.30)] shadow-[0_4px_12px_rgba(0,0,0,0.35)] transition-transform duration-300 group-hover:scale-105">
            <img src={settings.avatar_url || '/avatar.png'} alt={settings.brand_name} width={36} height={36} className="block w-full h-full rounded-full object-cover" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="flex items-center gap-1.5">
              <span className="pc-brand-text font-black text-[0.9rem] text-white tracking-tight whitespace-nowrap">{settings.brand_name}</span>
              <VerifiedCheck />
            </span>
            <span className="pc-brand-text font-bold text-[0.46rem] tracking-[2.2px] uppercase text-[#9DB8FF] whitespace-nowrap mt-0.5">
              {settings.tagline}
            </span>
          </span>
        </button>

        <div className="flex items-center gap-2.5">
          <nav aria-label="Main" className="pc-navpill flex items-center">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = current === item.name;
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => onNavigate(item.name)}
                  className={`pc-navbtn ${isActive ? 'is-active' : ''}`}
                >
                  <Icon size={12} strokeWidth={2} className="pc-navicon hidden xl:block" />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={openMotionStudio}
            className="h-[34px] px-3 rounded-full border border-cyan-300/40 bg-[#07172b]/90 text-cyan-200 text-[11px] font-black flex items-center gap-1.5 whitespace-nowrap shadow-lg shadow-cyan-500/10 backdrop-blur-xl hover:bg-cyan-300/15 transition-colors"
            aria-label="Open Motion Studio"
          >
            <WandSparkles size={13} />
            <span>Motion Studio</span>
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={onOpenVault}
              className="h-[34px] px-3 rounded-full bg-gradient-to-r from-[#6F9BFF]/25 to-[#00F2FE]/25 border border-[#00F2FE]/50 text-[#00F2FE] text-[11px] font-bold flex items-center gap-1.5 cursor-pointer hover:brightness-125 transition-all"
              title="Open ARFAN Admin Vault"
            >
              <Lock size={12} />
              <span>Admin</span>
            </button>
          )}

          {user ? (
            <button
              type="button"
              onClick={signOut}
              title={`Signed in as ${profile?.email || user.email} — Click to sign out`}
              className="h-[30px] px-3 rounded-full bg-white/[0.06] border border-white/15 text-white/85 text-[11.5px] font-medium flex items-center gap-1.5 cursor-pointer hover:bg-white/[0.12] hover:text-white transition-all ml-1"
            >
              <UserCheck size={12} className={profile?.is_verified ? 'text-[#00F2FE]' : 'text-amber-300'} />
              <span className="max-w-[90px] truncate">{profile?.full_name || 'Account'}</span>
              <LogOut size={11} className="text-white/50 ml-0.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="h-[30px] px-3.5 rounded-full bg-white/[0.06] border border-white/15 text-[#cedcff]/90 text-[12px] font-medium flex items-center gap-1.5 cursor-pointer hover:bg-white/[0.14] hover:text-white transition-all ml-1"
            >
              <LogIn size={12} className="text-[#9DB8FF]" />
              <span>Login</span>
            </button>
          )}
        </div>
      </div>
    </motion.header>
  );
}

function MobileDrawer({ activeTab, onSelect, onOpenVault }) {
  const { settings, user, profile, isAdmin, signOut, setAuthModalOpen } = useSite();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        className="w-9 h-9 rounded-full bg-transparent border-0 flex items-center justify-center text-white/90 hover:text-white cursor-pointer active:scale-95"
      >
        <MoreVertical size={20} />
      </button>
      {createPortal(
        <AnimatePresence>
          {open && (
            <div className="fixed inset-0 z-[500] flex justify-end">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setOpen(false)}
                className="absolute inset-0 bg-black/65 backdrop-blur-sm"
              />
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                className="relative z-10 w-[265px] h-full bg-[#070d26]/95 backdrop-blur-2xl border-l border-white/20 flex flex-col text-white shadow-2xl"
              >
                <div className="flex items-center gap-2.5 px-3.5 py-3.5 border-b border-white/15">
                  <div className="w-9 h-9 rounded-full overflow-hidden border border-white/80 flex-shrink-0">
                    <img src={settings.avatar_url || '/avatar.png'} alt={settings.brand_name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="font-black text-[0.92rem] tracking-tight whitespace-nowrap">{settings.brand_name}</span>
                      <VerifiedCheck className="w-3.5 h-3.5" />
                    </div>
                    <span className="font-bold text-[0.48rem] tracking-[1.4px] uppercase text-[#9DB8FF] whitespace-nowrap">
                      {settings.tagline}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close menu"
                    className="ml-auto w-7 h-7 rounded-full bg-white/[0.12] border border-white/25 flex items-center justify-center cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                </div>

                <nav className="flex-1 overflow-y-auto px-2.5 py-2.5 flex flex-col gap-1">
                  {MOBILE_DRAWER_ITEMS.map((item, idx) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.name;
                    return (
                      <motion.button
                        key={item.name}
                        type="button"
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.04 + idx * 0.03 }}
                        onClick={() => {
                          setOpen(false);
                          onSelect(item.name);
                        }}
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-[0.8rem] font-bold cursor-pointer text-left ${
                          isActive ? 'bg-white/[0.16] text-white border border-white/35' : 'text-white/80 border border-transparent'
                        }`}
                      >
                        <Icon size={16} className={isActive ? 'text-[#9DB8FF]' : 'text-white/60'} />
                        <span>{item.label}</span>
                        {isActive && <span className="w-1.5 h-1.5 rounded-full bg-[#6F9BFF] shadow-[0_0_8px_#6F9BFF] ml-auto" />}
                      </motion.button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      openMotionStudio();
                    }}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[0.8rem] font-black text-cyan-200 border border-cyan-300/30 bg-cyan-300/[0.08] text-left"
                  >
                    <WandSparkles size={16} />
                    <span>Motion Studio</span>
                    <ArrowUpRight size={14} className="ml-auto" />
                  </button>

                  <div className="my-2 border-t border-white/10 pt-2 space-y-1.5">
                    {(settings.whatsapp_url || settings.support_telegram_url) && (
                      <div className="grid grid-cols-2 gap-1.5 pb-1">
                        {settings.whatsapp_url && (
                          <a
                            href={settings.whatsapp_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-[#25D366]/15 border border-[#25D366]/35 text-[#7fe3b8] text-[11px] font-bold no-underline"
                          >
                            <WhatsAppIcon className="w-3.5 h-3.5" />
                            <span>WhatsApp</span>
                          </a>
                        )}
                        {settings.support_telegram_url && (
                          <a
                            href={settings.support_telegram_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-[#229ED9]/15 border border-[#229ED9]/35 text-[#9DB8FF] text-[11px] font-bold no-underline"
                          >
                            <TelegramIcon className="w-3.5 h-3.5" />
                            <span>Support</span>
                          </a>
                        )}
                      </div>
                    )}
                    {user ? (
                      <>
                        <div className="px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs">
                          <div className="font-bold text-white truncate">{profile?.full_name || user.email}</div>
                          <div className="text-[10px] text-[#00F2FE]">{profile?.is_verified ? 'OTP Verified' : 'Pending Verification'}</div>
                        </div>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => {
                              setOpen(false);
                              onOpenVault();
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-[#00F2FE]/15 border border-[#00F2FE]/40 text-[#00F2FE] text-xs font-bold cursor-pointer"
                          >
                            <Lock size={14} />
                            <span>Open Admin Vault</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setOpen(false);
                            signOut();
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-white/[0.06] text-white/75 text-xs font-bold cursor-pointer"
                        >
                          <LogOut size={14} />
                          <span>Sign Out</span>
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setOpen(false);
                          setAuthModalOpen(true);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl bg-gradient-to-r from-[#6F9BFF] to-[#00F2FE] text-[#050b24] text-xs font-black cursor-pointer"
                      >
                        <LogIn size={14} />
                        <span>Login / Sign Up (Free OTP)</span>
                      </button>
                    )}
                  </div>
                </nav>

                <div className="px-3 py-2.5 border-t border-white/15 text-center text-[8px] font-bold tracking-wider uppercase text-white/50">
                  {settings.role_text}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
}

export function MobileScrollThumb() {
  const trackRef = useRef(null);
  const thumbRef = useRef(null);

  useEffect(() => {
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!track || !thumb) return;
    let raf = 0;
    let hideTimer = 0;

    const update = () => {
      raf = 0;
      const docH = document.documentElement.scrollHeight;
      const winH = window.innerHeight;
      const max = Math.max(1, docH - winH);
      const trackH = track.clientHeight;
      const thumbH = Math.max(40, Math.min(trackH, (trackH * winH) / Math.max(docH, 1)));
      const p = Math.min(1, Math.max(0, window.scrollY / max));
      thumb.style.height = `${thumbH}px`;
      thumb.style.transform = `translate3d(0, ${(trackH - thumbH) * p}px, 0)`;
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
      if (document.documentElement.scrollHeight - window.innerHeight > 8) {
        track.classList.add('is-on');
        clearTimeout(hideTimer);
        hideTimer = setTimeout(() => track.classList.remove('is-on'), 1200);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      clearTimeout(hideTimer);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={trackRef} className="m-scroll" aria-hidden="true">
      <div ref={thumbRef} className="m-scroll-thumb" />
    </div>
  );
}

function TabletHeader({ activeTab, onNavigate, onOpenVault }) {
  const { user, profile, isAdmin, signOut, setAuthModalOpen } = useSite();
  return (
    <header className="nav-in relative z-50 w-full pt-5 px-3 flex items-center justify-center gap-2 flex-wrap pointer-events-auto">
      <nav className="relative overflow-hidden flex items-center gap-1 bg-white/[0.08] border border-white/20 p-1.5 rounded-full shadow-[0_12px_30px_rgba(0,0,0,0.3),inset_0_1px_1.5px_rgba(255,255,255,0.25)]">
        <div className="nav-shimmer absolute inset-y-0 w-20 bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.name;
          return (
            <button
              key={item.name}
              type="button"
              onClick={() => onNavigate(item.name)}
              className={`relative px-3 py-1.5 text-xs font-semibold rounded-full transition-colors duration-300 cursor-pointer flex items-center gap-1.5 ${
                isActive ? 'text-white bg-white/[0.14] border border-white/25' : 'text-white/70 hover:text-white'
              }`}
            >
              <Icon size={12.5} className={isActive ? 'text-[#9DB8FF]' : 'text-white/60'} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>
      <button
        type="button"
        onClick={openMotionStudio}
        className="h-9 px-3 rounded-full border border-cyan-300/40 bg-[#07172b]/90 text-cyan-200 text-xs font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        aria-label="Open Motion Studio"
      >
        <WandSparkles size={14} />
        <span>Motion Studio</span>
      </button>
      {isAdmin && (
        <button
          type="button"
          onClick={onOpenVault}
          className="h-9 px-3 rounded-full bg-[#00F2FE]/20 border border-[#00F2FE]/50 text-[#00F2FE] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Lock size={12} />
          <span>Admin</span>
        </button>
      )}
      {user ? (
        <button
          type="button"
          onClick={signOut}
          className="h-9 px-3 rounded-full bg-white/[0.08] border border-white/20 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <UserCheck size={13} className={profile?.is_verified ? 'text-[#00F2FE]' : 'text-amber-300'} />
          <span>Sign Out</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setAuthModalOpen(true)}
          className="h-9 px-3.5 rounded-full bg-white/[0.09] border border-white/25 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <LogIn size={12} className="text-[#9DB8FF]" />
          <span>Login</span>
        </button>
      )}
    </header>
  );
}

export default function HeroSection({ activeTab, onNavigate, isDesktop, isTablet, onOpenVideo, videoPlaying, onOpenVault }) {
  const { settings } = useSite();
  const pillars = Array.isArray(settings.explore_items) && settings.explore_items.length > 0
    ? settings.explore_items
    : [
        { num: '01', title: 'Free Website', desc: 'build & host', target: 'Free Web' },
        { num: '02', title: 'APK Building', desc: 'apps for Android', target: 'APK' },
        { num: '03', title: 'Bot Making', desc: 'smart automation', target: 'BOT' },
        { num: '04', title: 'API Key', desc: 'instant access', target: 'API' },
      ];

  const codeLines = Array.isArray(settings.code_snippet_lines) && settings.code_snippet_lines.length > 0
    ? settings.code_snippet_lines
    : ['const dev = "RAMJAN";', 'const free = true;'];

  if (isDesktop) {
    const containerVars = {
      hidden: { opacity: 0 },
      visible: { opacity: 1, transition: { staggerChildren: 0.14, delayChildren: 0.2 } },
    };
    const itemVars = {
      hidden: { y: 22, opacity: 0 },
      visible: { y: 0, opacity: 1, transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } },
    };

    return (
      <div className="relative w-full text-white">
        <DesktopTopbar activeTab={activeTab} onNavigate={onNavigate} onOpenVault={onOpenVault} />
        <CatDock onOpenVideo={onOpenVideo} />

        <div className="pc-hero relative z-20 w-full px-[5.2vw] h-screen min-h-[760px] flex flex-col pt-[54px]">
          <motion.div
            variants={containerVars}
            initial="hidden"
            animate="visible"
            className="flex-1 flex flex-col justify-center max-w-[900px]"
          >
            <motion.p variants={itemVars} className="pc-kicker mb-9">
              <span className="pc-kicker-dot" />
              {settings.hero_eyebrow}
            </motion.p>

            <motion.div
              variants={{
                hidden: { y: 40, opacity: 0, filter: 'blur(16px)' },
                visible: { y: 0, opacity: 1, filter: 'blur(0px)', transition: { duration: 1.3, ease: [0.16, 1, 0.3, 1] } },
              }}
            >
              <h1 className="pc-hero-title text-[6.6rem] xl:text-[9rem] 2xl:text-[10.6rem] leading-[0.88] font-light tracking-[-0.055em] -ml-[0.4rem]">
                {settings.brand_name}
              </h1>
            </motion.div>

            <motion.h2
              variants={itemVars}
              className="mt-7 text-[2.3rem] xl:text-[3rem] leading-[1.1] text-[#C4D5FF]/80"
              style={{ fontFamily: "'Instrument Serif', Georgia, serif", fontStyle: 'italic', fontWeight: 400 }}
            >
              {settings.role_text}
            </motion.h2>

            <motion.p variants={itemVars} className="mt-6 text-[1.02rem] leading-relaxed text-[#C4D5FF]/55 max-w-[460px]">
              {settings.description}
            </motion.p>

            <motion.div variants={itemVars} className="mt-11 flex items-center gap-7">
              <a
                href={settings.telegram_url}
                target="_blank"
                rel="noopener noreferrer"
                className="pc-cta-white group inline-flex items-center gap-3 h-[54px] pl-6 pr-2 rounded-full no-underline font-semibold text-[0.93rem] whitespace-nowrap"
              >
                <span className="w-7 h-7 rounded-full bg-[#229ED9] flex items-center justify-center">
                  <TelegramIcon className="w-4 h-4" />
                </span>
                Join Telegram Channel
                <span className="pc-cta-white-arrow w-10 h-10 rounded-full flex items-center justify-center transition-transform duration-300 group-hover:rotate-45">
                  <ArrowUpRight size={17} strokeWidth={2.4} />
                </span>
              </a>

              <button
                type="button"
                onClick={() => onNavigate('PC Tools')}
                className="pc-link inline-flex items-center gap-2 text-[0.93rem] font-medium text-white/80 hover:text-white cursor-pointer bg-transparent border-0 p-0 whitespace-nowrap"
              >
                <span className="pc-link-text">Free PC tools</span>
                <ArrowRight size={17} />
              </button>
            </motion.div>
          </motion.div>

          <motion.div variants={containerVars} initial="hidden" animate="visible" className="grid grid-cols-4 gap-x-10 pb-10">
            {pillars.map((item) => (
              <motion.button
                key={item.num}
                variants={itemVars}
                type="button"
                onClick={() => onNavigate(item.target)}
                className="pc-row group relative text-left cursor-pointer bg-transparent border-0 pt-6 pb-2"
              >
                <span aria-hidden="true" className="pc-row-line" />
                <div className="flex items-center gap-5">
                  <span className="pc-row-n inline-block w-8" style={{ fontFamily: "'Orbitron', sans-serif" }}>
                    {item.num}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="pc-row-name block text-[1.4rem] xl:text-[1.55rem] font-medium tracking-tight leading-tight">
                      {item.title}
                    </span>
                    <span className="pc-row-sub block mt-1 text-[0.85rem]">{item.desc}</span>
                  </span>
                  <ArrowUpRight size={20} className="pc-row-arrow flex-shrink-0" />
                </div>
              </motion.button>
            ))}
          </motion.div>
        </div>
      </div>
    );
  }

  // Mobile & Tablet View
  return (
    <div className="min-h-screen min-h-[100dvh] w-full bg-transparent text-white flex flex-col font-sans relative overflow-x-clip">
      {!isTablet && (
        <nav className="nav-in fixed top-0 left-0 right-0 z-[100] w-full px-3 py-1.5 flex items-center justify-between gap-2 m-topbar">
          <a href="#top" className="flex items-center gap-2 no-underline group select-none min-w-0 flex-1 overflow-hidden">
            <div className="relative w-[36px] h-[36px] rounded-full overflow-hidden border-[1.5px] border-white/90 shadow-[0_0_8px_rgba(111,155,255,0.45)] flex-shrink-0">
              <img src={settings.avatar_url || '/avatar.png'} alt={settings.brand_name} className="w-full h-full object-cover" />
            </div>
            <div className="flex flex-col justify-center min-w-0 flex-1">
              <div className="flex items-center gap-1 min-w-0">
                <span className="font-black text-[0.98rem] text-white tracking-tight truncate drop-shadow-sm">{settings.brand_name}</span>
                <VerifiedCheck className="w-4 h-4 flex-shrink-0" />
              </div>
              <span className="font-bold text-[0.52rem] tracking-[1.6px] uppercase text-[#9DB8FF] truncate">
                {settings.tagline}
              </span>
            </div>
          </a>
          <div className="flex-shrink-0">
            <MobileDrawer activeTab={activeTab} onSelect={onNavigate} onOpenVault={onOpenVault} />
          </div>
        </nav>
      )}

      {isTablet && (
        <TabletHeader
          activeTab={activeTab}
          onNavigate={onNavigate}
          onOpenVault={onOpenVault}
        />
      )}

      <main className="m-hero flex-1 relative z-20 w-full max-w-[1360px] mx-auto px-3 sm:px-4 flex flex-col items-center justify-center overflow-x-clip">
        {!isTablet ? (
          <div className="flex flex-col w-full relative pt-[84px] pb-8 px-1.5 min-h-[100dvh] text-left">
            <div className="absolute -top-10 inset-x-0 h-[320px] overflow-hidden pointer-events-none">
              <div
                className="w-full h-full"
                style={{
                  background: 'radial-gradient(closest-side, rgba(70,110,255,0.20) 0%, rgba(70,110,255,0.06) 55%, rgba(70,110,255,0) 100%)',
                }}
              />
            </div>

            <div className="relative flex flex-col min-h-[calc(100dvh-112px)] min-w-0">
              <div className="hero-in relative flex items-center gap-2 min-w-0" style={{ animationDelay: '0.08s' }}>
                <span className="w-1.5 h-1.5 rounded-full bg-[#6F9BFF] shadow-[0_0_8px_#6F9BFF] animate-pulse flex-shrink-0" />
                <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#9DB8FF] truncate">
                  {settings.hero_eyebrow}
                </span>
                <span className="flex-1 h-px bg-gradient-to-r from-[#6F9BFF]/50 to-transparent" />
              </div>

              <div className="hero-in relative mt-4 select-none min-w-0" style={{ animationDelay: '0.16s' }}>
                <h1 className="m-0 flex items-center gap-2 text-[clamp(2.7rem,15vw,4.1rem)] leading-[0.98] font-light tracking-[-0.04em] bg-gradient-to-b from-white via-white to-[#9DB8FF] bg-clip-text text-transparent break-words max-w-full">
                  {settings.brand_name}
                </h1>
                <p
                  className="m-0 mt-2 text-[clamp(1.25rem,5.8vw,1.6rem)] leading-tight italic bg-gradient-to-r from-[#C4D5FF] via-[#9DB8FF] to-[#6F9BFF] bg-clip-text text-transparent"
                  style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
                >
                  {settings.role_text}
                </p>
                <p className="m-0 mt-3.5 max-w-[21rem] text-[0.84rem] leading-[1.65] text-white/60">{settings.description}</p>
              </div>

              <div className="hero-in relative mt-5" style={{ animationDelay: '0.26s' }}>
                <a
                  href={settings.telegram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative overflow-hidden w-full flex items-center gap-3 pl-2 pr-1.5 py-1.5 rounded-full no-underline text-white cursor-pointer border border-white/25 active:scale-[0.97] transition-transform"
                  style={{
                    background: 'linear-gradient(135deg, rgba(58,99,214,0.9) 0%, rgba(22,40,108,0.95) 100%)',
                    boxShadow: '0 10px 28px rgba(30,60,160,0.5), inset 0 1px 1px rgba(255,255,255,0.32)',
                  }}
                >
                  <span className="cta-shine" aria-hidden="true" />
                  <span className="relative w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 bg-[#229ED9]/35 border border-white/30">
                    <TelegramIcon className="w-5 h-5" />
                  </span>
                  <span className="relative flex-1 min-w-0 leading-tight text-left">
                    <span className="block text-[0.9rem] font-semibold tracking-wide truncate">Join Telegram Channel</span>
                    <span className="block text-[0.68rem] font-medium text-white/60 truncate">{settings.telegram_handle}</span>
                  </span>
                  <span className="relative w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#1a2f78] flex-shrink-0">
                    <ArrowUpRight size={18} strokeWidth={2.4} />
                  </span>
                </a>
              </div>

              <div className="relative mt-4 grid grid-cols-2 gap-2.5">
                {[
                  { cls: 'social-card-yt', href: settings.facebook_url, name: 'Facebook', handle: settings.facebook_handle || 'ARFAN Official', bg: '#1877F2', icon: <FacebookIcon /> },
                  { cls: 'social-card-tt', href: settings.tiktok_url, name: 'TikTok', handle: settings.tiktok_handle || '@dev_arfan', bg: '#010101', icon: <TikTokIcon /> },
                ].map((s) => (
                  <a
                    key={s.name}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${s.cls} group flex items-center gap-2 p-2.5 rounded-[1.1rem] bg-white/[0.06] no-underline select-none relative overflow-hidden active:scale-[0.96] cursor-pointer min-w-0`}
                  >
                    <span className="relative w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 border border-white/90" style={{ background: s.bg }}>
                      {s.icon}
                    </span>
                    <span className="relative flex-1 min-w-0 leading-tight">
                      <span className="block text-[0.8rem] font-bold text-white truncate">{s.name}</span>
                      <span className="block text-[0.65rem] font-medium text-white/55 truncate">{s.handle}</span>
                    </span>
                    <ArrowUpRight size={14} className="relative text-[#9DB8FF] flex-shrink-0 hidden sm:block" />
                  </a>
                ))}
              </div>

              <div className="hero-in relative mt-4" style={{ animationDelay: '0.44s' }}>
                <button
                  type="button"
                  onClick={onOpenVideo}
                  className="w-full text-left relative overflow-hidden rounded-[1.3rem] pl-3 pr-4 py-3 flex items-center gap-3.5 cursor-pointer active:scale-[0.985] transition-transform border border-white/10"
                  style={{
                    background:
                      'radial-gradient(70% 140% at 12% 50%, rgba(80,120,255,0.20) 0%, rgba(80,120,255,0) 70%), linear-gradient(160deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.015) 60%, rgba(255,255,255,0.04) 100%)',
                    boxShadow: '0 10px 26px rgba(0,0,0,0.32), inset 0 1px 1px rgba(255,255,255,0.14)',
                  }}
                >
                  <div className="border-wrapper" style={{ borderRadius: '1.3rem', padding: '1.5px' }}>
                    <div className="card-border-animation" />
                  </div>
                  <div className="relative flex-shrink-0">
                    <CircularVideoBadge small asBadgeOnly playing={videoPlaying} />
                  </div>
                  <div className="relative flex-1 min-w-0 leading-tight">
                    <div className="flex items-center gap-1.5 text-[9.5px] font-semibold tracking-[0.22em] uppercase text-[#9DB8FF]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#6F9BFF] animate-ping" />
                      <span>Official Video</span>
                    </div>
                    <div className="mt-1.5 text-[1rem] font-medium tracking-tight text-white truncate">Watch this video</div>
                    <div className="mt-0.5 text-[0.72rem] text-white/55 truncate">Tap anywhere to play</div>
                  </div>
                </button>
              </div>

              <div className="mt-auto pt-4 pb-1 select-none min-w-0 w-full">
                <div
                  className="relative overflow-hidden rounded-[1.2rem] border border-white/[0.16] w-full max-w-full"
                  style={{
                    background:
                      'radial-gradient(80% 90% at 100% 0%, rgba(80,120,255,0.20) 0%, rgba(80,120,255,0) 65%), linear-gradient(160deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 100%)',
                    boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.18), 0 12px 28px rgba(0,0,0,0.35)',
                  }}
                >
                  <div className="flex items-center gap-1.5 px-3.5 h-9 border-b border-white/10 bg-white/[0.03]">
                    <span className="w-2 h-2 rounded-full bg-[#9DB8FF]/70" />
                    <span className="w-2 h-2 rounded-full bg-[#6F9BFF]/55" />
                    <span className="w-2 h-2 rounded-full bg-white/25" />
                    <span className="ml-auto text-[10px] font-semibold tracking-[0.12em] text-white/45 font-mono truncate">
                      {settings.code_snippet_filename || 'arfan.js'}
                    </span>
                  </div>
                  <div className="px-3.5 py-3 text-[0.72rem] leading-[1.7] whitespace-pre font-mono overflow-x-auto max-w-full">
                    {codeLines.map((ln, idx) => (
                      <div key={idx}>
                        <span className="text-white/25 mr-2">{idx + 1}</span>
                        <span className="text-[#DCE6FF]">{ln}</span>
                        {idx === codeLines.length - 1 && (
                          <span className="code-cursor inline-block w-[7px] h-[1em] -mb-[2px] ml-1 bg-[#9DB8FF]" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 pb-1 flex flex-col items-center gap-1.5 text-white/40">
                <span className="text-[9px] font-semibold tracking-[0.3em] uppercase">Scroll</span>
                <span className="scroll-cue block w-px h-5 bg-gradient-to-b from-[#9DB8FF] to-transparent" />
              </div>
            </div>

            <div className="hero-in relative mt-8" style={{ animationDelay: '0.5s' }}>
              <div className="flex items-center gap-3 mb-1">
                <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-white/45">Explore</span>
                <span className="flex-1 h-px bg-white/10" />
              </div>
              {pillars.map((item) => (
                <button
                  key={item.num}
                  type="button"
                  onClick={() => onNavigate(item.target)}
                  className="group w-full flex items-center gap-4 py-3.5 bg-transparent border-0 border-b border-white/10 text-left cursor-pointer active:bg-white/[0.04] transition-colors"
                >
                  <span className="inline-block w-7 text-[0.62rem] font-bold tracking-[0.12em] text-[#6F9BFF]" style={{ fontFamily: "'Orbitron', sans-serif" }}>
                    {item.num}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-[1.02rem] font-medium tracking-tight text-white">{item.title}</span>
                    <span className="block text-[0.7rem] text-white/45">{item.desc}</span>
                  </span>
                  <ArrowUpRight size={17} className="text-[#9DB8FF] flex-shrink-0" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Tablet Hero */
          <div className="relative w-full max-w-[1240px] mx-auto px-4 flex flex-col items-center justify-center py-12 min-h-[760px]">
            <div className="hero-in w-full flex flex-col items-center select-none relative z-10 space-y-2 md:space-y-3">
              <div className="w-full flex justify-center relative z-10 -translate-x-[3%]">
                <h1 className="text-[clamp(3.2rem,11vw,7.2rem)] font-black leading-[0.86] text-[#9DB8FF] m-0 uppercase font-display text-3d-shadow tracking-tight">
                  WELCOME
                </h1>
              </div>
              <div className="w-full flex justify-center relative z-20">
                <h1 className="text-[clamp(2.9rem,9.8vw,6.6rem)] font-black leading-[0.86] text-white m-0 uppercase tracking-tighter font-display text-3d-shadow">
                  DEVELOPER
                </h1>
              </div>
              <div className="w-full flex justify-center relative z-10 translate-x-[3%]">
                <h1 className="text-[clamp(3.2rem,11vw,7.2rem)] font-black leading-[0.86] text-white m-0 uppercase font-display text-3d-shadow tracking-tight">
                  WEBSITE
                </h1>
              </div>
            </div>

            <div className="mt-10 flex items-center justify-center gap-6 z-40">
              <a
                href={settings.facebook_url}
                target="_blank"
                rel="noopener noreferrer"
                className="social-card-yt w-52 aspect-[1/1.15] bg-white/[0.08] rounded-[2.2rem] p-5 flex flex-col items-center justify-center hover:scale-105 transition-transform no-underline"
              >
                <div className="w-16 h-16 bg-[#1877F2] rounded-full flex items-center justify-center mb-3 border-2 border-white/95">
                  <FacebookIcon className="w-8 h-8" />
                </div>
                <p className="font-extrabold text-lg flex items-center gap-1.5 glow-text-white">
                  <span>{settings.brand_name}</span>
                  <VerifiedCheck />
                </p>
                <p className="text-sm text-white/90 font-bold mt-0.5">{settings.facebook_handle || 'Facebook'}</p>
              </a>

              <CircularVideoBadge playing={videoPlaying} onOpen={onOpenVideo} />

              <a
                href={settings.tiktok_url}
                target="_blank"
                rel="noopener noreferrer"
                className="social-card-tt w-52 aspect-[1/1.15] bg-white/[0.08] rounded-[2.2rem] p-5 flex flex-col items-center justify-center hover:scale-105 transition-transform no-underline"
              >
                <div className="w-16 h-16 bg-[#010101] rounded-full flex items-center justify-center mb-3 border-2 border-white/95">
                  <TikTokIcon className="w-8 h-8" />
                </div>
                <p className="font-extrabold text-lg flex items-center gap-1.5 glow-text-white">
                  <span>{settings.brand_name}</span>
                  <VerifiedCheck />
                </p>
                <p className="text-sm text-white/90 font-bold mt-0.5">{settings.tiktok_handle}</p>
              </a>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
