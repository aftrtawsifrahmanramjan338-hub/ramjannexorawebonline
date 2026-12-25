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
          <path
            fill="#fff"
            d="M8 5.6v12.8a1 1 0 0 0 1.52.86l10.3-6.4a1 1 0 0 0 0-1.72L9.52 4.74A1 1 0 0 0 8 5.6z"
          />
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
                exit: {
                  opacity: 0,
                  y: 14,
                  scale: 0.5,
                  transition: { duration: 0.14 },
                },
                transition: {
                  type: 'spring',
                  stiffness: 520,
                  damping: 26,
                  delay: idx * 0.05,
                },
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
        {/* Shinchan Character */}
        <motion.svg
          viewBox="0 0 64 64"
          className="pc-cat"
          aria-hidden="true"
          style={{
            position: 'relative',
            zIndex: 1,
            overflow: 'visible',
            filter: 'drop-shadow(0px 2px 5px rgba(255,80,40,0.35))',
          }}
          animate={
            open
              ? {
                  y: [0, -4, 0],
                  rotate: [0, -5, 5, 0],
                  scale: [1, 1.07, 1],
                }
              : {
                  y: [0, -3, 0],
                  rotate: [0, -9, 9, -5, 5, 0],
                }
          }
          transition={{
            duration: open ? 0.65 : 1.15,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <defs>
            <linearGradient id="shinchanSkinRamjan" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffe0a0" />
              <stop offset="100%" stopColor="#e9a75e" />
            </linearGradient>

            <linearGradient id="shinchanShirtRamjan" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff3838" />
              <stop offset="100%" stopColor="#bd101c" />
            </linearGradient>

            <linearGradient id="shinchanShortsRamjan" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffdf42" />
              <stop offset="100%" stopColor="#e5a900" />
            </linearGradient>
          </defs>

          {/* Legs */}
          <path
            d="M23 46 L22 55 Q22 59 26 59 L30 59 L31 47 Z"
            fill="url(#shinchanSkinRamjan)"
          />
          <path
            d="M37 46 L39 55 Q40 59 44 58 L47 57 L43 46 Z"
            fill="url(#shinchanSkinRamjan)"
          />

          {/* Socks */}
          <path d="M22 54 L30 54 L31 59 L23 60 Z" fill="#f2f2f2" />
          <path d="M39 54 L45 53 L47 58 L40 60 Z" fill="#f2f2f2" />

          {/* Shoes */}
          <path
            d="M22 58 Q16 57 16 61 Q16 63 26 63 L31 62 L30 59 Z"
            fill="#f5bd20"
          />
          <path
            d="M40 58 Q42 56 46 57 Q53 58 53 62 Q53 64 42 63 L39 62 Z"
            fill="#f5bd20"
          />

          {/* Yellow Shorts */}
          <path
            d="M19 39 L45 39 L47 50 Q44 53 35 51 L32 49 L29 52 Q21 53 17 49 Z"
            fill="url(#shinchanShortsRamjan)"
          />

          {/* Shirt Body */}
          <path
            d="M19 25 Q23 22 32 23 Q42 22 46 26 L48 44 Q42 48 32 46 Q22 48 16 44 Z"
            fill="url(#shinchanShirtRamjan)"
            stroke="#a90d18"
            strokeWidth="0.6"
          />

          {/* Left Arm */}
          <motion.g
            animate={
              open
                ? { rotate: [-12, 12, -12] }
                : { rotate: [-5, 5, -5] }
            }
            transition={{
              duration: open ? 0.45 : 0.8,
              repeat: Infinity,
            }}
            style={{ transformOrigin: '20px 28px' }}
          >
            <path
              d="M20 28 Q14 25 11 18 L7 19 Q7 29 17 34 L22 33 Z"
              fill="url(#shinchanShirtRamjan)"
            />
            <path
              d="M7 19 Q3 15 5 12 Q8 10 10 14 L13 18 Q13 22 9 22 Z"
              fill="url(#shinchanSkinRamjan)"
            />
          </motion.g>

          {/* Right Arm */}
          <path
            d="M44 28 Q51 28 53 37 L49 41 Q43 39 42 34 Z"
            fill="#e52a2c"
          />
          <ellipse cx="49" cy="40" rx="4" ry="4" fill="url(#shinchanSkinRamjan)" />

          {/* Head */}
          <path
            d="M13 19 Q11 7 23 6 Q30 2 41 7 Q52 10 51 22 Q51 35 42 38 Q31 43 20 36 Q11 31 13 19 Z"
            fill="url(#shinchanSkinRamjan)"
            stroke="#d69553"
            strokeWidth="0.7"
          />

          {/* Hair */}
          <path
            d="M13 20 Q8 13 15 8 Q20 1 27 5 Q31 1 38 5 Q47 3 51 13 L49 19 Q44 15 40 15 Q34 12 30 15 Q23 12 18 18 Z"
            fill="#17110f"
          />

          {/* Eyebrows */}
          <path
            d="M18 17 Q23 13 27 17"
            fill="none"
            stroke="#17110f"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M36 17 Q42 13 46 17"
            fill="none"
            stroke="#17110f"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Eyes */}
          <ellipse cx="23" cy="23" rx="5.1" ry="6" fill="#17110f" />
          <ellipse cx="41" cy="23" rx="5.1" ry="6" fill="#17110f" />
          <ellipse cx="24" cy="23" rx="2.5" ry="3.2" fill="#fff" />
          <ellipse cx="42" cy="23" rx="2.5" ry="3.2" fill="#fff" />

          {/* Nose */}
          <ellipse cx="32" cy="30" rx="2" ry="1.4" fill="#d88f55" />

          {/* Happy Mouth */}
          <motion.path
            d={open ? "M26 32 Q32 42 39 32" : "M28 33 Q32 37 37 33"}
            fill="#8f1715"
            stroke="#8f1715"
            strokeWidth="1.2"
            strokeLinecap="round"
            animate={
              open
                ? { scaleY: [1, 1.2, 1] }
                : { scaleY: [1, 0.9, 1] }
            }
            transition={{ duration: 0.5, repeat: Infinity }}
          />

          {/* Cheeks */}
          <ellipse cx="17" cy="29" rx="3" ry="1.5" fill="#f58d83" opacity="0.7" />
          <ellipse cx="47" cy="29" rx="3" ry="1.5" fill="#f58d83" opacity="0.7" />

        </motion.svg>
      </button>
    </div>
  );
}
