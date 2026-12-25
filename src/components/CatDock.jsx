import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSite } from '../context/SiteContext';
import {
  TelegramIcon,
  FacebookIcon,
  TikTokIcon,
  WhatsAppIcon
} from './BrandIcons';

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

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.35, now + 0.06);
    master.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    master.connect(ctx.destination);

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(900, now + dur * 0.4);
    osc.frequency.exponentialRampToValueAtTime(600, now + dur);

    osc.connect(master);
    osc.start(now);
    osc.stop(now + dur);
  } catch {}
}

function ShinchanCharacter({ open }) {
  return (
    <motion.svg
      viewBox="0 0 100 120"
      className="pc-cat"
      aria-hidden="true"
      style={{
        position: 'relative',
        zIndex: 1,
        overflow: 'visible',
        filter: 'drop-shadow(0px 3px 5px rgba(0,0,0,0.3))'
      }}
      animate={
        open
          ? {
              y: [0, -5, 0],
              rotate: [0, -3, 3, 0],
              scale: [1, 1.08, 1]
            }
          : {
              y: [0, -5, 0, -3, 0],
              rotate: [0, -8, 8, -7, 7, 0],
              scale: [1, 1.04, 1]
            }
      }
      transition={{
        duration: open ? 0.7 : 1.1,
        repeat: Infinity,
        ease: 'easeInOut'
      }}
    >
      <defs>
        <linearGradient id="shinSkin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffe6b4" />
          <stop offset="55%" stopColor="#f5c58b" />
          <stop offset="100%" stopColor="#d99158" />
        </linearGradient>

        <linearGradient id="shinRed" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff5550" />
          <stop offset="100%" stopColor="#c90019" />
        </linearGradient>

        <linearGradient id="shinYellow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffe45a" />
          <stop offset="100%" stopColor="#e8a900" />
        </linearGradient>

        <radialGradient id="shinCheek">
          <stop offset="0%" stopColor="#ff7777" stopOpacity=".65" />
          <stop offset="100%" stopColor="#ff7777" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="shinHair" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#30221c" />
          <stop offset="100%" stopColor="#090707" />
        </linearGradient>
      </defs>

      {/* Legs */}
      <path d="M35 91 L34 105 Q33 111 39 112 L45 111 L47 94Z"
        fill="url(#shinSkin)" />
      <path d="M58 92 L61 105 Q61 111 68 111 L73 108 L68 92Z"
        fill="url(#shinSkin)" />

      {/* Socks */}
      <path d="M34 103 L45 104 L46 112 L35 113Z" fill="#f7f7f7" />
      <path d="M60 103 L70 102 L74 110 L63 113Z" fill="#f7f7f7" />

      {/* Shoes */}
      <path d="M35 110 Q25 108 25 115 Q26 119 43 118 L49 116 L46 111Z"
        fill="#f5c323" stroke="#d59c00" strokeWidth=".8" />
      <path d="M63 110 Q73 107 80 113 Q84 118 73 119 L60 117 L59 112Z"
        fill="#f5c323" stroke="#d59c00" strokeWidth=".8" />

      {/* Shorts */}
      <path
        d="M29 76 Q49 72 70 77 L75 96 Q67 101 53 97 L48 93 L43 98 Q31 100 25 94Z"
        fill="url(#shinYellow)"
        stroke="#d69b00"
        strokeWidth=".8"
      />

      {/* Shirt */}
      <path
        d="M29 48 Q39 42 50 45 Q66 42 72 50
           L79 81 Q70 87 52 84 Q35 87 22 81Z"
        fill="url(#shinRed)"
        stroke="#a90b19"
        strokeWidth="1"
      />

      {/* Shirt details */}
      <path d="M39 47 Q50 54 62 46"
        fill="none" stroke="#ff9b8a" strokeWidth="1.3" opacity=".6" />

      {/* Left arm */}
      <motion.g
        style={{ transformOrigin: '30px 53px' }}
        animate={open
          ? { rotate: [-5, 12, -5] }
          : { rotate: [-30, 25, -30] }
        }
        transition={{
          duration: open ? .55 : .65,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
      >
        <path
          d="M29 53 Q19 54 17 66 L9 65 Q5 52 23 45Z"
          fill="url(#shinRed)"
        />
        <path
          d="M10 65 Q3 61 5 54 Q8 50 12 56
             L17 61 Q18 68 10 70Z"
          fill="url(#shinSkin)"
        />
        {/* Fingers */}
        <path d="M7 55 Q2 48 4 43 Q8 40 10 48Z"
          fill="url(#shinSkin)" />
        <path d="M12 55 Q12 45 16 44 Q20 45 16 55Z"
          fill="url(#shinSkin)" />
      </motion.g>

      {/* Right arm */}
      <path d="M70 52 Q83 56 84 69 L77 77 Q69 74 66 65Z"
        fill="url(#shinRed)" />
      <ellipse cx="77" cy="76" rx="6" ry="6"
        fill="url(#shinSkin)" />

      {/* Head */}
      <path
        d="M19 31
           Q14 14 29 11
           Q40 3 54 10
           Q75 7 83 24
           Q91 43 80 59
           Q72 72 52 73
           Q28 72 18 57
           Q11 45 19 31Z"
        fill="url(#shinSkin)"
        stroke="#d59b68"
        strokeWidth="1"
      />

      {/* Hair */}
      <path
        d="M17 34
           Q8 23 18 13
           Q27 2 40 9
           Q51 1 62 9
           Q79 3 85 23
           L81 35
           Q74 24 64 23
           Q55 17 47 23
           Q36 17 27 28Z"
        fill="url(#shinHair)"
      />

      {/* Hair shine */}
      <path d="M23 15 Q32 5 41 12"
        fill="none" stroke="#675047" strokeWidth="2"
        strokeLinecap="round" opacity=".65" />

      {/* Eyebrows */}
      <path d="M25 30 Q35 23 43 29"
        fill="none" stroke="#130d0b"
        strokeWidth="5" strokeLinecap="round" />
      <path d="M55 29 Q68 22 75 30"
        fill="none" stroke="#130d0b"
        strokeWidth="5" strokeLinecap="round" />

      {/* Eyes */}
      <ellipse cx="35" cy="43" rx="9" ry="11" fill="#130e0c" />
      <ellipse cx="65" cy="43" rx="9" ry="11" fill="#130e0c" />

      <ellipse cx="36" cy="42" rx="4.2" ry="5.2" fill="#fff" />
      <ellipse cx="66" cy="42" rx="4.2" ry="5.2" fill="#fff" />

      <circle cx="34" cy="39" r="1.5" fill="#fff" />
      <circle cx="64" cy="39" r="1.5" fill="#fff" />

      {/* Nose */}
      <ellipse cx="50" cy="53" rx="2.5" ry="1.7"
        fill="#d18c5e" />

      {/* Cheeks */}
      <ellipse cx="23" cy="53" rx="10" ry="6"
        fill="url(#shinCheek)" />
      <ellipse cx="77" cy="53" rx="10" ry="6"
        fill="url(#shinCheek)" />

      {/* Mouth */}
      {open ? (
        <motion.path
          d="M40 56 Q50 72 62 56 Q60 75 49 75 Q39 71 40 56Z"
          fill="#781516"
          stroke="#a33b32"
          strokeWidth="1"
          animate={{ scaleY: [1, .85, 1] }}
          transition={{ duration: .45, repeat: Infinity }}
          style={{ transformOrigin: '50px 65px' }}
        />
      ) : (
        <path
          d="M42 59 Q50 65 59 59"
          fill="none"
          stroke="#873b2e"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      )}

      {/* Teeth when happy */}
      {open && (
        <path d="M43 59 Q50 64 58 59 L56 63 L45 63Z"
          fill="#fff" />
      )}

    </motion.svg>
  );
}

export default function CatDock({ onOpenVideo }) {
  const { settings } = useSite();
  const [open, setOpen] = useState(false);
  const dockRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    const onDown = (e) => {
      if (dockRef.current && !dockRef.current.contains(e.target)) {
        setOpen(false);
      }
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
      ? [{
          key: 'whatsapp',
          label: 'WhatsApp',
          cls: 'pc-dock-wa',
          href: settings.whatsapp_url,
          icon: <WhatsAppIcon className="w-[18px] h-[18px]" />,
        }]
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
        <svg viewBox="0 0 24 24"
          className="w-[15px] h-[15px]"
          aria-hidden="true">
          <path fill="#fff"
            d="M8 5.6v12.8a1 1 0 0 0 1.52.86l10.3-6.4a1 1 0 0 0 0-1.72L9.52 4.74A1 1 0 0 0 8 5.6z" />
        </svg>
      ),
    },
  ];

  return (
    <div ref={dockRef}
      className="pc-dock"
      data-open={open ? '' : undefined}>

      <div className="pc-dock-social">
        <AnimatePresence>
          {open && items.map((item, idx) => {
            const anim = {
              initial: { opacity: 0, y: 18, scale: 0.5 },
              animate: { opacity: 1, y: 0, scale: 1 },
              exit: { opacity: 0, y: 14, scale: 0.5 },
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
          setOpen(v => !v);
        }}
        aria-label={open ? 'Close shortcuts' : 'Open shortcuts'}
        className="pc-dock-main"
        style={{
          position: 'relative',
          overflow: 'visible'
        }}
      >
        <ShinchanCharacter open={open} />
      </button>
    </div>
  );
}
