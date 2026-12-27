import React, { useState, useEffect, useCallback } from 'react';
import BackgroundShader from './components/BackgroundShader';
import LightningCursor from './components/LightningCursor';
import HeroSection, { MobileScrollThumb } from './components/HeroSection';
import ResourceSection from './components/ResourceSection';
import { VideoModal } from './components/VideoModal';
import { MainModal, CommunityPopup } from './components/Modals';
import AuthModal from './components/AuthModal';
import AdminVault from './components/AdminVault';
import MotionGraphicsMaker from './components/MotionGraphicsMaker';
import SecurityShield from './components/SecurityShield';
import { useSite } from './context/SiteContext';
import { ADMIN_PATH } from './lib/supabase';

function useMedia(query) {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(query).matches : false
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

const NAV_TARGET = {
  'free web': {
    card: 'Free Web',
    el: 'card-free-website',
    fallbackEl: 'resource-section'
  },
  versions: {
    card: 'Free Web',
    el: 'card-free-website',
    fallbackEl: 'resource-section'
  },
  'free-website': {
    card: 'Free Web',
    el: 'card-free-website',
    fallbackEl: 'resource-section'
  },
  'free websites': {
    card: 'Free Web',
    el: 'card-free-website',
    fallbackEl: 'resource-section'
  },
  apk: { card: 'APK', el: 'card-apk' },
  'apk-building': { card: 'APK', el: 'card-apk' },
  'apk building': { card: 'APK', el: 'card-apk' },
  bot: { card: 'BOT', el: 'card-bot' },
  bots: { card: 'BOT', el: 'card-bot' },
  'bot-making': { card: 'BOT', el: 'card-bot' },
  'bot making': { card: 'BOT', el: 'card-bot' },
  security: { card: 'Security', el: 'card-security' },
  api: { card: 'API', el: 'card-api' },
  apis: { card: 'API', el: 'card-api' },
  'api-key': { card: 'API', el: 'card-api' },
  'security & apis': { card: 'Security', el: 'card-security' },
  review: { card: 'Review', el: 'card-review' },
  'review-project': { card: 'Review', el: 'card-review' },
  'pc tools': { card: 'PC Tools', el: 'card-pctools' },
  'pc-tools': { card: 'PC Tools', el: 'card-pctools' },
  'free-course': {
    card: 'Free Course',
    el: 'card-free-course',
    fallbackEl: 'resource-section'
  },
  'free course': {
    card: 'Free Course',
    el: 'card-free-course',
    fallbackEl: 'resource-section'
 }
};
export default function App() {
  const { settings, cards, versions, isVerified, isAdmin, authModalOpen, setAuthModalOpen } = useSite();
  const isDesktop = useMedia('(min-width: 1024px)');
  const isTablet = useMedia('(min-width: 640px)');
  const [activeTab, setActiveTab] = useState('Home');
  const [highlightedCard, setHighlightedCard] = useState(null);
  const [activeCard, setActiveCard] = useState(null);
  const [initialVersion, setInitialVersion] = useState(null);
  const [videoOpen, setVideoOpen] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [pathname, setPathname] = useState(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  useEffect(() => {
    const onPop = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Support Dev Yasin style deep-links e.g. ?version-5.0 or ?card=apk
  useEffect(() => {
    if (typeof window === 'undefined' || !cards.length) return;
    const search = window.location.search || '';
    const vMatch = search.match(/version-([0-9.]+)/i);
    if (vMatch && versions.length) {
      const code = vMatch[1];
      const ver = versions.find((v) => String(v.version_code) === code && v.is_published);
      if (ver) {
        const parentCard = cards.find((c) => c.id === ver.card_id && c.is_published);
        if (parentCard) {
          setActiveCard(parentCard);
          setInitialVersion(ver);
          return;
        }
      }
    }
    const params = new URLSearchParams(search);
    const cardSlug = params.get('card');
    if (cardSlug) {
      const target = cards.find((c) => c.slug === cardSlug && c.is_published);
      if (target) setActiveCard(target);
    }
  }, [cards, versions]);

  const isVaultRoute = pathname.startsWith(ADMIN_PATH);
  const isMotionStudioRoute = pathname === '/motion-studio';

  const goVault = useCallback(() => {
    window.history.pushState({}, '', ADMIN_PATH);
    setPathname(ADMIN_PATH);
    window.scrollTo({ top: 0 });
  }, []);

  const goHome = useCallback(() => {
    window.history.pushState({}, '', '/');
    setPathname('/');
    window.scrollTo({ top: 0 });
  }, []);

  const handleNavigate = useCallback(
    (tab) => {
      setActiveTab(tab);
      const key = String(tab || '').trim().toLowerCase();
      if (!key || key === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const target = NAV_TARGET[key];
      let el = target
        ? document.getElementById(target.el) || (target.fallbackEl && document.getElementById(target.fallbackEl))
        : null;

      if (!el) {
        const matchedCard = cards.find(
          (c) =>
            c.slug.toLowerCase() === key ||
            c.title.toLowerCase() === key ||
            c.modal_type.toLowerCase() === key
        );
        if (matchedCard) {
          el = document.getElementById(`card-${matchedCard.slug}`) || document.getElementById('resource-section');
        } else {
          el = document.getElementById(`card-${key}`) || document.getElementById('resource-section');
        }
      }

      if (el) {
        const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 90);
        window.scrollTo({ top, behavior: 'smooth' });
      }
      if (target?.card) {
        setHighlightedCard(target.card);
        setTimeout(() => setHighlightedCard(null), 1500);
      }
    },
    [cards]
  );

  const handleOpenCard = useCallback(
    (card) => {
      if (card.require_auth && !isVerified) {
        setAuthModalOpen(true);
        return;
      }
      if (card.modal_type === 'custom_link' && card.external_url) {
        const raw = card.external_url.trim();
        const url = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
        window.open(url, '_blank', 'noopener,noreferrer');
        return;
      }
      setActiveCard(card);
    },
    [isVerified, setAuthModalOpen]
  );

  const handleOpenVideo = useCallback(() => {
    setVideoOpen(true);
    setVideoPlaying(true);
  }, []);

  const handleCloseVideo = useCallback(() => {
    setVideoOpen(false);
    setVideoPlaying(false);
  }, []);

  if (settings.maintenance_mode && !isAdmin && !isVaultRoute && !isMotionStudioRoute) {
    return (
      <div className="w-full min-h-screen bg-black text-white flex items-center justify-center p-6 relative overflow-hidden">
        <BackgroundShader isDesktop={isDesktop} />
        <div className="feature-card vault-card max-w-md w-full relative z-20">
          <div className="border-wrapper"><div className="card-border-animation" /></div>
          <div className="card-inner !p-8 text-center space-y-4">
            <img src={settings.avatar_url || '/avatar.png'} alt={settings.brand_name} className="w-16 h-16 rounded-full mx-auto border-2 border-[#00F2FE] object-cover" />
            <h1 className="font-['Orbitron'] text-xl font-black text-white">{settings.brand_name} MAINTENANCE</h1>
            <p className="text-sm text-[#C4D5FF]/80">{settings.maintenance_message}</p>
            <button type="button" onClick={goVault} className="back-btn text-xs">
              Admin Access
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isMotionStudioRoute) return (<>
    <MotionGraphicsMaker onBack={goHome} />
    <AuthModal open={authModalOpen} onClose={() => setAuthModalOpen(false)} />
  </>);

  return (
    <div id="top" className="w-full min-h-screen bg-black text-white flex flex-col relative overflow-x-clip">
      <BackgroundShader isDesktop={isDesktop} />
      {isDesktop && <LightningCursor />}
      <SecurityShield isAdminRoute={isVaultRoute} />

      {isVaultRoute ? (
        <AdminVault onBackHome={goHome} />
      ) : (
        <>
          {!isDesktop && <MobileScrollThumb />}

          <div className="fixed right-4 top-4 z-[80]">
            <button type="button" onClick={() => { window.history.pushState({}, '', '/motion-studio'); setPathname('/motion-studio'); window.scrollTo(0, 0); }} className="rounded-full border border-cyan-300/40 bg-[#07172b]/90 px-4 py-2 text-xs font-black text-cyan-200 shadow-lg shadow-cyan-500/10 backdrop-blur-xl hover:bg-cyan-300/15">✦ Motion Studio</button>
          </div>
          <div className="relative z-30">
            <HeroSection
              activeTab={activeTab}
              onNavigate={handleNavigate}
              isDesktop={isDesktop}
              isTablet={isTablet}
              onOpenVideo={handleOpenVideo}
              videoPlaying={videoPlaying}
              onOpenVault={goVault}
            />
          </div>

          <div className="relative z-10 pb-16">
            <ResourceSection highlightedCard={highlightedCard} onOpenCard={handleOpenCard} />
          </div>

          <VideoModal
            open={videoOpen}
            onClose={handleCloseVideo}
            playing={videoPlaying}
            setPlaying={setVideoPlaying}
          />

          <MainModal
            activeCard={activeCard}
            initialVersion={initialVersion}
            onClose={() => {
              setActiveCard(null);
              setInitialVersion(null);
              if (window.location.search.includes('version-') || window.location.search.includes('card=')) {
                window.history.replaceState({}, '', window.location.pathname);
              }
            }}
            onSwitchModalType={(nextCard) => {
              setInitialVersion(null);
              setActiveCard(nextCard);
            }}
          />

          <CommunityPopup suppressAutoOpen={Boolean(activeCard || videoOpen || authModalOpen)} />
        </>
      )}

      <AuthModal open={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </div>
  );
}
