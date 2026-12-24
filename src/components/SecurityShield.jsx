import React, { useEffect, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { useSite } from '../context/SiteContext';

export default function SecurityShield({ isAdminRoute = false }) {
  const { settings, isAdmin } = useSite();
  const [shieldTriggered, setShieldTriggered] = useState(false);

  const antiCopy = settings?.anti_copy_enabled !== false;
  const antiInspect = settings?.anti_inspect_enabled !== false;
  const bypassForAdmin = isAdminRoute && isAdmin;

  useEffect(() => {
    if (bypassForAdmin || (!antiCopy && !antiInspect)) {
      document.body.classList.remove('arfan-nocopy');
      setShieldTriggered(false);
      return;
    }

    if (antiCopy) {
      document.body.classList.add('arfan-nocopy');
    }

    const onContextMenu = (e) => {
      if (!antiCopy && !antiInspect) return;
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      e.preventDefault();
    };

    const onKeyDown = (e) => {
      const k = (e.key || '').toLowerCase();
      const ctrlOrMeta = e.ctrlKey || e.metaKey;

      // Block View-Source (Ctrl+U), Save Page (Ctrl+S), DevTools (F12, Ctrl+Shift+I/J/C, Cmd+Opt+I/J/C)
      const isDevShortcut =
        e.key === 'F12' ||
        (ctrlOrMeta && e.shiftKey && ['i', 'j', 'c', 'k'].includes(k)) ||
        (e.metaKey && e.altKey && ['i', 'j', 'c', 'u'].includes(k));

      const isCopyShortcut = ctrlOrMeta && ['u', 's'].includes(k);

      if ((antiInspect && isDevShortcut) || (antiCopy && isCopyShortcut)) {
        e.preventDefault();
        e.stopPropagation();
        if (isDevShortcut) setShieldTriggered(true);
      }
    };

    const onDragStart = (e) => {
      if (antiCopy) e.preventDefault();
    };

    let interval = null;
    let dismissedByUser = false;
    if (antiInspect) {
      const checkViewport = () => {
        if (dismissedByUser) return;
        // Only check docked DevTools on desktop viewports at normal zoom (avoid browser zoom / sidebar false positives)
        if (window.innerWidth < 1024) return;
        const dpr = window.devicePixelRatio || 1;
        if (dpr !== 1) return;
        const threshold = 280;
        const wDiff = window.outerWidth - window.innerWidth;
        const hDiff = window.outerHeight - window.innerHeight;
        if (wDiff > threshold && hDiff > threshold) {
          setShieldTriggered(true);
        }
      };
      interval = setInterval(checkViewport, 2500);
    }

    const onResume = () => {
      dismissedByUser = true;
      setShieldTriggered(false);
    };
    window.addEventListener('arfan-shield-resume', onResume);

    document.addEventListener('contextmenu', onContextMenu);
    document.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('dragstart', onDragStart);

    return () => {
      document.body.classList.remove('arfan-nocopy');
      document.removeEventListener('contextmenu', onContextMenu);
      document.removeEventListener('keydown', onKeyDown, true);
      document.removeEventListener('dragstart', onDragStart);
      window.removeEventListener('arfan-shield-resume', onResume);
      if (interval) clearInterval(interval);
    };
  }, [antiCopy, antiInspect, bypassForAdmin]);

  if (!shieldTriggered || bypassForAdmin) return null;

  return (
    <div className="fixed inset-0 z-[99999] bg-black/90 backdrop-blur-2xl flex items-center justify-center p-6 text-center select-none">
      <div className="max-w-md w-full rounded-3xl border border-[#6F9BFF]/50 bg-[#060d28]/90 p-8 shadow-[0_0_60px_rgba(111,155,255,0.35)] space-y-4">
        <div className="w-16 h-16 mx-auto rounded-full bg-[#6F9BFF]/15 border border-[#00F2FE]/60 flex items-center justify-center text-[#00F2FE]">
          <ShieldAlert size={30} />
        </div>
        <h2 className="font-['Orbitron'] text-xl font-black tracking-wider text-white">
          ARFAN SECURITY SHIELD
        </h2>
        <p className="text-sm text-[#C4D5FF]/80 leading-relaxed">
          Developer inspection and source-code copying are protected on this platform. Close DevTools to resume browsing.
        </p>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent('arfan-shield-resume'))}
          className="version-btn mx-auto"
        >
          Resume Session
        </button>
      </div>
    </div>
  );
}
