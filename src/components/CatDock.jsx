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
        style={{ position: 'relative', overflow: 'visible' }}
      >
        {/* Dragon Fire Effect */}
        <AnimatePresence>
          {open && (
            <motion.svg
              key="dragon-fire"
              viewBox="0 0 64 58"
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: '-8px',
                width: 'calc(100% + 16px)',
                height: 'calc(100% + 16px)',
                overflow: 'visible',
                pointerEvents: 'none',
                zIndex: 0,
              }}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              transition={{ duration: 0.2 }}
            >
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <motion.path
                  key={i}
                  d="M0 0 Q-7 -10 -2 -19 Q2 -12 4 -9 Q10 -20 7 -28 Q19 -12 10 0 Z"
                  transform={`translate(${5 + i * 10}, 53)`}
                  fill={i % 2 === 0 ? '#ff4b00' : '#ffae00'}
                  stroke="#ffe36b"
                  strokeWidth="0.7"
                  animate={{
                    scaleY: [0.7, 1.35, 0.8],
                    scaleX: [1, 0.8, 1.1],
                    opacity: [0.75, 1, 0.8],
                    y: [0, -4, 0],
                  }}
                  transition={{
                    duration: 0.35 + i * 0.06,
                    repeat: Infinity,
                    repeatType: 'mirror',
                    ease: 'easeInOut',
                    delay: i * 0.07,
                  }}
                />
              ))}

              {[0, 1, 2, 3, 4].map((i) => (
                <motion.circle
                  key={`spark-${i}`}
                  cx={8 + i * 12}
                  cy="35"
                  r="1.5"
                  fill="#fff2a0"
                  animate={{
                    cy: [35, 8, 25],
                    opacity: [0, 1, 0],
                    scale: [0.5, 1.5, 0.3],
                  }}
                  transition={{
                    duration: 0.8,
                    repeat: Infinity,
                    delay: i * 0.16,
                  }}
                />
              ))}
            </motion.svg>
          )}
        </AnimatePresence>

        {/* Blue Dragon Character */}
        <motion.svg
          viewBox="0 0 64 58"
          className="pc-cat"
          aria-hidden="true"
          style={{ position: 'relative', zIndex: 1, overflow: 'visible' }}
          animate={open ? { y: [0, -2, 0], rotate: [0, -2, 2, 0] } : { y: 0, rotate: 0 }}
          transition={{ duration: 0.7, repeat: open ? Infinity : 0 }}
        >
          <defs>
            <linearGradient id="dragonFurRamjan" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#75e6ff" />
              <stop offset="0.45" stopColor="#2589e8" />
              <stop offset="1" stopColor="#123b91" />
            </linearGradient>
            <linearGradient id="dragonHornRamjan" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="1" stopColor="#8bcfff" />
            </linearGradient>
            <radialGradient id="dragonGlowRamjan">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.45" />
              <stop offset="1" stopColor="#65dfff" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Dragon horns */}
          <path d="M15 19 Q5 11 9 1 Q17 7 22 14 Z" fill="url(#dragonHornRamjan)" stroke="#4aa9ff" strokeWidth="1" />
          <path d="M49 19 Q59 11 55 1 Q47 7 42 14 Z" fill="url(#dragonHornRamjan)" stroke="#4aa9ff" strokeWidth="1" />

          {/* Side fins */}
          <path d="M9 25 Q-1 15 3 10 Q12 13 17 22 Z" fill="#2377d5" stroke="#8adfff" strokeWidth="1.2" />
          <path d="M55 25 Q65 15 61 10 Q52 13 47 22 Z" fill="#2377d5" stroke="#8adfff" strokeWidth="1.2" />

          {/* Dragon head */}
          <path
            d="M10 23 Q12 12 24 13 Q32 8 40 13 Q52 12 54 23 L57 34 Q56 46 45 50 Q32 57 19 50 Q8 44 7 34 Z"
            fill="url(#dragonFurRamjan)"
            stroke="#9beaff"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />

          {/* Forehead scales */}
          <path d="M32 14 L27 22 L32 20 L37 22 Z" fill="#b6f2ff" opacity="0.9" />
          <path d="M23 17 L25 22 L28 18 Z M41 17 L39 22 L36 18 Z" fill="#70cfff" />

          {/* Dragon eyes */}
          <ellipse cx="21.5" cy="30" rx="5.2" ry="6" fill="#fff2a8" />
          <ellipse cx="42.5" cy="30" rx="5.2" ry="6" fill="#fff2a8" />
          <ellipse cx="22.5" cy="30" rx="1.7" ry="4.5" fill="#10204a" />
          <ellipse cx="41.5" cy="30" rx="1.7" ry="4.5" fill="#10204a" />
          <circle cx="23" cy="28" r="1" fill="#fff" />
          <circle cx="42" cy="28" r="1" fill="#fff" />

          {/* Snout */}
          <path d="M20 38 Q32 31 44 38 Q46 48 32 49 Q18 48 20 38 Z" fill="#58b5ec" stroke="#b2edff" strokeWidth="1" />
          <ellipse cx="27" cy="40" rx="1.6" ry="1.2" fill="#123b78" />
          <ellipse cx="37" cy="40" rx="1.6" ry="1.2" fill="#123b78" />

          {/* Mouth */}
          <path d="M25 45 Q32 50 39 45" fill="none" stroke="#123b78" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M29 46 L30 49 L32 46 L34 49 L35 46" fill="#fff" />

          {/* Cheek glow */}
          <ellipse cx="32" cy="34" rx="22" ry="18" fill="url(#dragonGlowRamjan)" />

          {/* Dragon neck scales */}
          <path d="M25 51 L28 55 L32 51 L36 55 L39 51" fill="none" stroke="#a5efff" strokeWidth="1.5" strokeLinecap="round" />

          {/* Whisker-like dragon details */}
          <g stroke="#a5eaff" strokeWidth="1.1" strokeLinecap="round">
            <path d="M15 39 L5 37" />
            <path d="M49 39 L59 37" />
          </g>
        </motion.svg>
      </button>
    </div>
  );
}
