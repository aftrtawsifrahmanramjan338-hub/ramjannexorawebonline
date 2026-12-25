import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSite } from '../context/SiteContext';
import { TelegramIcon, FacebookIcon, TikTokIcon, WhatsAppIcon } from './BrandIcons';

let sharedAudioCtx = null;
function playCatChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedAudioCtx) sharedAudioCtx = new AudioCtx();
    if (sharedAudioCtx.state === 'suspended') sharedAudioCtx.resume();

    const ctx = sharedAudioCtx;
    const now = ctx.currentTime + 0.01;
    const dur = 0.52;
    const pitch = 1 + (Math.random() - 0.5) * 0.14;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.45, now + 0.06);
    master.gain.setValueAtTime(0.45, now + dur * 0.55);
    master.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    master.connect(ctx.destination);

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(520 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(980 * pitch, now + dur * 0.35);
    osc.frequency.exponentialRampToValueAtTime(560 * pitch, now + dur);

    const f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.Q.value = 5;
    f1.frequency.setValueAtTime(450, now);
    f1.frequency.linearRampToValueAtTime(900, now + dur * 0.7);

    const f2 = ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.Q.value = 7;
    f2.frequency.setValueAtTime(2600, now);
    f2.frequency.linearRampToValueAtTime(1300, now + dur * 0.8);

    const g1 = ctx.createGain();
    g1.gain.value = 1.1;
    const g2 = ctx.createGain();
    g2.gain.value = 0.8;

    osc.connect(f1).connect(g1).connect(master);
    osc.connect(f2).connect(g2).connect(master);
    osc.start(now);
    osc.stop(now + dur + 0.04);
  } catch {
    // Audio playback optional
  }
}

export default function CatDock({ onOpenVideo }) {
  const { settings } = useSite();
  const [open, setOpen] = useState(false);
  const dockRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (dockRef.current && !dockRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const items = [
    {
      key: 'telegram',
      label: 'Telegram',
      cls: 'pc-dock-tg',
      href: settings.telegram_url,
      icon: <TelegramIcon className="w-[18px] h-[18px]" />,
    },
    ...(settings.whatsapp_url
      ? [
          {
            key: 'whatsapp',
            label: 'WhatsApp',
            cls: 'pc-dock-wa',
            href: settings.whatsapp_url,
            icon: <WhatsAppIcon className="w-[18px] h-[18px]" />,
          },
        ]
      : []),
    {
      key: 'facebook',
      label: 'Facebook',
      cls: 'pc-dock-fb',
      href: settings.facebook_url,
      icon: <FacebookIcon className="w-[16px] h-[16px]" />,
    },
    {
      key: 'tiktok',
      label: 'TikTok',
      cls: 'pc-dock-tt',
      href: settings.tiktok_url,
      icon: <TikTokIcon className="w-[17px] h-[17px]" />,
    },
    {
      key: 'video',
      label: 'Watch video',
      cls: 'pc-dock-play',
      onClick: () => {
        setOpen(false);
        onOpenVideo();
      },
      icon: (
        <svg viewBox="0 0 24 24" className="w-[15px] h-[15px] translate-x-[0.5px]" aria-hidden="true">
          <path fill="#fff" d="M8 5.6v12.8a1 1 0 0 0 1.52.86l10.3-6.4a1 1 0 0 0 0-1.72L9.52 4.74A1 1 0 0 0 8 5.6z" />
        </svg>
      ),
    },
  ];

  return (
    <div ref={dockRef} className="pc-dock" data-open={open ? '' : undefined}>
      <div className="pc-dock-social">
        <AnimatePresence>
          {open &&
            items.map((item, idx) => {
              const anim = {
                initial: { opacity: 0, y: 18, scale: 0.5 },
                animate: { opacity: 1, y: 0, scale: 1 },
                exit: { opacity: 0, y: 14, scale: 0.5, transition: { duration: 0.14 } },
                transition: { type: 'spring', stiffness: 520, damping: 26, delay: idx * 0.05 },
              };
              return item.href ? (
                <motion.a
                  key={item.key}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  title={item.label}
                  className={`pc-dock-btn ${item.cls}`}
                  {...anim}
                >
                  {item.icon}
                </motion.a>
              ) : (
                <motion.button
                  key={item.key}
                  type="button"
                  onClick={item.onClick}
                  aria-label={item.label}
                  title={item.label}
                  className={`pc-dock-btn ${item.cls}`}
                  {...anim}
                >
                  {item.icon}
                </motion.button>
              );
            })}
        </AnimatePresence>
      </div>

      <button
        type="button"
        onClick={() => {
          playCatChime();
          setOpen((v) => !v);
        }}
        aria-label={open ? 'Close shortcuts' : 'Open shortcuts'}
        className="pc-dock-main"
      >
        {/* Fire Effect: Open হলে চালু, Close হলে বন্ধ */}
        <AnimatePresence>
          {open && (
            <motion.svg
              key="cat-fire"
              viewBox="0 0 64 58"
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                overflow: 'visible',
                pointerEvents: 'none',
                zIndex: 0,
              }}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              transition={{ duration: 0.2 }}
            >
              {[0, 1, 2, 3, 4].map((i) => (
                <motion.path
                  key={i}
                  d={
                    i % 2 === 0
                      ? 'M0 0 Q-5 -9 0 -17 Q2 -11 5 -8 Q9 -17 8 -23 Q18 -10 10 0 Z'
                      : 'M0 0 Q-7 -10 -2 -19 Q1 -13 4 -11 Q8 -20 7 -26 Q16 -12 9 0 Z'
                  }
                  transform={`translate(${12 + i * 10}, 49)`}
                  fill={i % 2 === 0 ? '#ff5a00' : '#ffb000'}
                  stroke="#ffdd55"
                  strokeWidth="0.7"
                  animate={{
                    scaleY: [0.75, 1.25, 0.85],
                    scaleX: [1, 0.8, 1.1],
                    opacity: [0.75, 1, 0.8],
                    y: [0, -3, 0],
                  }}
                  transition={{
                    duration: 0.35 + i * 0.07,
                    repeat: Infinity,
                    repeatType: 'mirror',
                    ease: 'easeInOut',
                    delay: i * 0.06,
                  }}
                />
              ))}

              {[0, 1, 2, 3].map((i) => (
                <motion.circle
                  key={`spark-${i}`}
                  cx={13 + i * 13}
                  cy="35"
                  r="1.5"
                  fill="#ffe66d"
                  animate={{
                    cy: [35, 12, 28],
                    opacity: [0, 1, 0],
                    scale: [0.5, 1.4, 0.3],
                  }}
                  transition={{
                    duration: 0.8,
                    repeat: Infinity,
                    delay: i * 0.2,
                  }}
                />
              ))}
            </motion.svg>
          )}
        </AnimatePresence>

        <svg viewBox="0 0 64 58" className="pc-cat" aria-hidden="true">
          <defs>
            <linearGradient id="catFurArfan" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5a85f0" />
              <stop offset="0.55" stopColor="#3a63d6" />
              <stop offset="1" stopColor="#1a2f78" />
            </linearGradient>
            <radialGradient id="catCheekArfan" cx="0.5" cy="0.3" r="0.6">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.28" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path
            className="pc-cat-head"
            d="M7 27 L9.5 4.5 Q10 2 12.2 3.3 L26 13.2 Q32 11.8 38 13.2 L51.8 3.3 Q54 2 54.5 4.5 L57 27 Q59 39 49 47.5 Q41 54 32 54 Q23 54 15 47.5 Q5 39 7 27 Z"
            fill="url(#catFurArfan)"
            stroke="#9DB8FF"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <ellipse cx="32" cy="38" rx="22" ry="15" fill="url(#catCheekArfan)" />
          <path d="M12.8 9.5 L13.6 21 L23 14.6 Z" fill="#C4D5FF" opacity="0.85" />
          <path d="M51.2 9.5 L50.4 21 L41 14.6 Z" fill="#C4D5FF" opacity="0.85" />
          <g stroke="#9DB8FF" strokeWidth="1.6" strokeLinecap="round" opacity="0.8">
            <path d="M32 15.5 V21" />
            <path d="M26.5 16.8 L27.8 21.2" />
            <path d="M37.5 16.8 L36.2 21.2" />
          </g>
          <g className="pc-cat-eyes">
            <ellipse cx="21.5" cy="30" rx="5" ry="6" fill="#EAF1FF" />
            <ellipse cx="42.5" cy="30" rx="5" ry="6" fill="#EAF1FF" />
            <ellipse cx="22" cy="30.6" rx="2.6" ry="4.2" fill="#0a1440" />
            <ellipse cx="43" cy="30.6" rx="2.6" ry="4.2" fill="#0a1440" />
            <circle cx="23" cy="28.2" r="1.2" fill="#fff" />
            <circle cx="44" cy="28.2" r="1.2" fill="#fff" />
          </g>
          <g className="pc-cat-happy" fill="none" stroke="#EAF1FF" strokeWidth="2.4" strokeLinecap="round">
            <path d="M16.5 32 Q21.5 25 26.5 32" />
            <path d="M37.5 32 Q42.5 25 47.5 32" />
          </g>
          <path d="M29.6 37 H34.4 L32 40 Z" fill="#C4D5FF" stroke="#C4D5FF" strokeWidth="1" strokeLinejoin="round" />
          <path
            d="M32 40 Q29.5 44.5 25.5 42 M32 40 Q34.5 44.5 38.5 42"
            fill="none"
            stroke="#C4D5FF"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <g stroke="#DCE6FF" strokeWidth="1.1" strokeLinecap="round" opacity="0.85">
            <path d="M15 38 L3 35.5" />
            <path d="M15.5 42 L4 44.5" />
            <path d="M49 38 L61 35.5" />
            <path d="M48.5 42 L60 44.5" />
          </g>
        </svg>
      </button>
    </div>
  );
}import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSite } from '../context/SiteContext';
import { TelegramIcon, FacebookIcon, TikTokIcon, WhatsAppIcon } from './BrandIcons';

let sharedAudioCtx = null;
function playCatChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedAudioCtx) sharedAudioCtx = new AudioCtx();
    if (sharedAudioCtx.state === 'suspended') sharedAudioCtx.resume();

    const ctx = sharedAudioCtx;
    const now = ctx.currentTime + 0.01;
    const dur = 0.52;
    const pitch = 1 + (Math.random() - 0.5) * 0.14;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.45, now + 0.06);
    master.gain.setValueAtTime(0.45, now + dur * 0.55);
    master.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    master.connect(ctx.destination);

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(520 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(980 * pitch, now + dur * 0.35);
    osc.frequency.exponentialRampToValueAtTime(560 * pitch, now + dur);

    const f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.Q.value = 5;
    f1.frequency.setValueAtTime(450, now);
    f1.frequency.linearRampToValueAtTime(900, now + dur * 0.7);

    const f2 = ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.Q.value = 7;
    f2.frequency.setValueAtTime(2600, now);
    f2.frequency.linearRampToValueAtTime(1300, now + dur * 0.8);

    const g1 = ctx.createGain();
    g1.gain.value = 1.1;
    const g2 = ctx.createGain();
    g2.gain.value = 0.8;

    osc.connect(f1).connect(g1).connect(master);
    osc.connect(f2).connect(g2).connect(master);
    osc.start(now);
    osc.stop(now + dur + 0.04);
  } catch {
    // Audio playback optional
  }
}

export default function CatDock({ onOpenVideo }) {
  const { settings } = useSite();
  const [open, setOpen] = useState(false);
  const dockRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (dockRef.current && !dockRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const items = [
    {
      key: 'telegram',
      label: 'Telegram',
      cls: 'pc-dock-tg',
      href: settings.telegram_url,
      icon: <TelegramIcon className="w-[18px] h-[18px]" />,
    },
    ...(settings.whatsapp_url
      ? [
          {
            key: 'whatsapp',
            label: 'WhatsApp',
            cls: 'pc-dock-wa',
            href: settings.whatsapp_url,
            icon: <WhatsAppIcon className="w-[18px] h-[18px]" />,
          },
        ]
      : []),
    {
      key: 'facebook',
      label: 'Facebook',
      cls: 'pc-dock-fb',
      href: settings.facebook_url,
      icon: <FacebookIcon className="w-[16px] h-[16px]" />,
    },
    {
      key: 'tiktok',
      label: 'TikTok',
      cls: 'pc-dock-tt',
      href: settings.tiktok_url,
      icon: <TikTokIcon className="w-[17px] h-[17px]" />,
    },
    {
      key: 'video',
      label: 'Watch video',
      cls: 'pc-dock-play',
      onClick: () => {
        setOpen(false);
        onOpenVideo();
      },
      icon: (
        <svg viewBox="0 0 24 24" className="w-[15px] h-[15px] translate-x-[0.5px]" aria-hidden="true">
          <path fill="#fff" d="M8 5.6v12.8a1 1 0 0 0 1.52.86l10.3-6.4a1 1 0 0 0 0-1.72L9.52 4.74A1 1 0 0 0 8 5.6z" />
        </svg>
      ),
    },
  ];

  return (
    <div ref={dockRef} className="pc-dock" data-open={open ? '' : undefined}>
      <div className="pc-dock-social">
        <AnimatePresence>
          {open &&
            items.map((item, idx) => {
              const anim = {
                initial: { opacity: 0, y: 18, scale: 0.5 },
                animate: { opacity: 1, y: 0, scale: 1 },
                exit: { opacity: 0, y: 14, scale: 0.5, transition: { duration: 0.14 } },
                transition: { type: 'spring', stiffness: 520, damping: 26, delay: idx * 0.05 },
              };
              return item.href ? (
                <motion.a
                  key={item.key}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  title={item.label}
                  className={`pc-dock-btn ${item.cls}`}
                  {...anim}
                >
                  {item.icon}
                </motion.a>
              ) : (
                <motion.button
                  key={item.key}
                  type="button"
                  onClick={item.onClick}
                  aria-label={item.label}
                  title={item.label}
                  className={`pc-dock-btn ${item.cls}`}
                  {...anim}
                >
                  {item.icon}
                </motion.button>
              );
            })}
        </AnimatePresence>
      </div>

      <button
        type="button"
        onClick={() => {
          playCatChime();
          setOpen((v) => !v);
        }}
        aria-label={open ? 'Close shortcuts' : 'Open shortcuts'}
        className="pc-dock-main"
      >
        <svg viewBox="0 0 64 58" className="pc-cat" aria-hidden="true">
          <defs>
            <linearGradient id="catFurArfan" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5a85f0" />
              <stop offset="0.55" stopColor="#3a63d6" />
              <stop offset="1" stopColor="#1a2f78" />
            </linearGradient>
            <radialGradient id="catCheekArfan" cx="0.5" cy="0.3" r="0.6">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.28" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path
            className="pc-cat-head"
            d="M7 27 L9.5 4.5 Q10 2 12.2 3.3 L26 13.2 Q32 11.8 38 13.2 L51.8 3.3 Q54 2 54.5 4.5 L57 27 Q59 39 49 47.5 Q41 54 32 54 Q23 54 15 47.5 Q5 39 7 27 Z"
            fill="url(#catFurArfan)"
            stroke="#9DB8FF"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <ellipse cx="32" cy="38" rx="22" ry="15" fill="url(#catCheekArfan)" />
          <path d="M12.8 9.5 L13.6 21 L23 14.6 Z" fill="#C4D5FF" opacity="0.85" />
          <path d="M51.2 9.5 L50.4 21 L41 14.6 Z" fill="#C4D5FF" opacity="0.85" />
          <g stroke="#9DB8FF" strokeWidth="1.6" strokeLinecap="round" opacity="0.8">
            <path d="M32 15.5 V21" />
            <path d="M26.5 16.8 L27.8 21.2" />
            <path d="M37.5 16.8 L36.2 21.2" />
          </g>
          <g className="pc-cat-eyes">
            <ellipse cx="21.5" cy="30" rx="5" ry="6" fill="#EAF1FF" />
            <ellipse cx="42.5" cy="30" rx="5" ry="6" fill="#EAF1FF" />
            <ellipse cx="22" cy="30.6" rx="2.6" ry="4.2" fill="#0a1440" />
            <ellipse cx="43" cy="30.6" rx="2.6" ry="4.2" fill="#0a1440" />
            <circle cx="23" cy="28.2" r="1.2" fill="#fff" />
            <circle cx="44" cy="28.2" r="1.2" fill="#fff" />
          </g>
          <g className="pc-cat-happy" fill="none" stroke="#EAF1FF" strokeWidth="2.4" strokeLinecap="round">
            <path d="M16.5 32 Q21.5 25 26.5 32" />
            <path d="M37.5 32 Q42.5 25 47.5 32" />
          </g>
          <path d="M29.6 37 H34.4 L32 40 Z" fill="#C4D5FF" stroke="#C4D5FF" strokeWidth="1" strokeLinejoin="round" />
          <path
            d="M32 40 Q29.5 44.5 25.5 42 M32 40 Q34.5 44.5 38.5 42"
            fill="none"
            stroke="#C4D5FF"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <g stroke="#DCE6FF" strokeWidth="1.1" strokeLinecap="round" opacity="0.85">
            <path d="M15 38 L3 35.5" />
            <path d="M15.5 42 L4 44.5" />
            <path d="M49 38 L61 35.5" />
            <path d="M48.5 42 L60 44.5" />
          </g>
        </svg>
      </button>
    </div>
  );
}
