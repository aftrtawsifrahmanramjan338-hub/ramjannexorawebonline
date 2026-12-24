import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, X, Volume2, VolumeX, RotateCcw, RotateCw, Repeat } from 'lucide-react';
import { useSite } from '../context/SiteContext';

const TOTAL_DURATION = 42;

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
}

export function CircularVideoBadge({ small = false, playing = false, onOpen, asBadgeOnly = false }) {
  const { settings } = useSite();
  const brand = (settings.brand_name || 'ARFAN').toUpperCase();

  const inner = (
    <>
      <span className="border-wrapper" aria-hidden="true" style={{ borderRadius: '50%', padding: '2.5px' }}>
        <span className="card-border-animation" />
      </span>

      <div
        className={`badge-spin absolute inset-[5%] ${
          playing ? 'animate-[spin_7s_linear_infinite]' : 'animate-[spin_12s_linear_infinite]'
        }`}
      >
        <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible" aria-hidden="true">
          <path id={`badgePath-${small ? 's' : 'lg'}`} d="M 50, 50 m -38, 0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0" fill="none" />
          <text
            style={{
              fontSize: '7.4px',
              fontWeight: 800,
              fill: '#C4D5FF',
              letterSpacing: '0.4px',
              textTransform: 'uppercase',
            }}
          >
            <textPath href={`#badgePath-${small ? 's' : 'lg'}`} startOffset="0%" textLength="236" lengthAdjust="spacing">
              {`• ${brand} • FAVOURITE MUSIC • PLAY VIDEO •`}
            </textPath>
          </text>
        </svg>
      </div>

      <span aria-hidden="true" className="absolute inset-[24%] rounded-full border border-[#9DB8FF]/25 pointer-events-none" />

      <span className="absolute inset-[30%] rounded-full bg-gradient-to-br from-[#3a63d6] to-[#1a2f78] flex items-center justify-center shadow-[0_6px_16px_rgba(10,25,90,0.65),0_0_18px_rgba(80,120,255,0.55),0_0_0_1.5px_rgba(176,200,255,0.55),inset_0_1px_1px_rgba(255,255,255,0.4)] transition-transform duration-300 group-hover:scale-110">
        {playing ? (
          <span className="flex flex-col items-center justify-center gap-[6%] w-full h-full">
            <Pause fill="#fff" className="w-[38%] h-[38%] text-white" />
          </span>
        ) : (
          <Play fill="#fff" className="w-[46%] h-[46%] text-white ml-[6%]" />
        )}
      </span>
    </>
  );

  const cls = `group relative ${small ? 'w-16 h-16' : 'w-28 h-28 md:w-32 md:h-32'} rounded-full flex items-center justify-center bg-[#0a1330]/80 border border-[#9DB8FF]/35 shadow-[0_10px_30px_rgba(0,0,0,0.55),0_0_25px_rgba(111,155,255,0.22)] select-none`;

  if (asBadgeOnly) {
    return <span className={cls}>{inner}</span>;
  }

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Play ${brand} official video`}
      className={`${cls} cursor-pointer`}
    >
      {inner}
    </button>
  );
}

export function VideoModal({ open, onClose, playing, setPlaying }) {
  const { settings } = useSite();
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(0.75);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [loop, setLoop] = useState(true);
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const audioRef = useRef({ ctx: null, gain: null, timer: null });

  const hasCustomVideo = Boolean(settings.video_url && settings.video_url.trim().length > 0);

  const stopSynth = useCallback(() => {
    const a = audioRef.current;
    if (a.timer) {
      clearInterval(a.timer);
      a.timer = null;
    }
    if (a.gain && a.ctx) {
      try {
        a.gain.gain.setTargetAtTime(0.0001, a.ctx.currentTime, 0.05);
      } catch {}
    }
  }, []);

  const startSynth = useCallback(() => {
    if (hasCustomVideo) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const a = audioRef.current;
      if (!a.ctx) {
        a.ctx = new AudioCtx();
        a.gain = a.ctx.createGain();
        a.gain.gain.value = 0.0001;
        a.gain.connect(a.ctx.destination);
      }
      if (a.ctx.state === 'suspended') a.ctx.resume();
      const targetVol = muted ? 0.0001 : Math.max(0.0001, volume * 0.14);
      a.gain.gain.setTargetAtTime(targetVol, a.ctx.currentTime, 0.05);

      if (a.timer) clearInterval(a.timer);
      const notes = [220, 261.63, 329.63, 392, 440, 392, 329.63, 293.66];
      let step = 0;
      const playBeat = () => {
        if (!a.ctx || !a.gain) return;
        const now = a.ctx.currentTime;
        const osc = a.ctx.createOscillator();
        const env = a.ctx.createGain();
        osc.type = step % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(notes[step % notes.length], now);
        env.gain.setValueAtTime(0.001, now);
        env.gain.exponentialRampToValueAtTime(0.5, now + 0.04);
        env.gain.exponentialRampToValueAtTime(0.001, now + 0.36 / speed);
        osc.connect(env).connect(a.gain);
        osc.start(now);
        osc.stop(now + 0.4 / speed);
        step++;
      };
      playBeat();
      a.timer = setInterval(playBeat, 420 / speed);
    } catch {}
  }, [hasCustomVideo, muted, volume, speed]);

  useEffect(() => {
    if (hasCustomVideo && videoRef.current) {
      videoRef.current.volume = volume;
      videoRef.current.muted = muted;
      videoRef.current.playbackRate = speed;
      videoRef.current.loop = loop;
      if (open && playing) videoRef.current.play().catch(() => {});
      else videoRef.current.pause();
    } else {
      if (open && playing) startSynth();
      else stopSynth();
    }
    return () => stopSynth();
  }, [open, playing, hasCustomVideo, volume, muted, speed, loop, startSynth, stopSynth]);

  useEffect(() => {
    if (!open || !playing || hasCustomVideo) return;
    const iv = setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + 0.1 * speed;
        if (next >= TOTAL_DURATION) {
          if (loop) return 0;
          setPlaying(false);
          return TOTAL_DURATION;
        }
        return next;
      });
    }, 100);
    return () => clearInterval(iv);
  }, [open, playing, speed, loop, setPlaying, hasCustomVideo]);

  useEffect(() => {
    if (!open || hasCustomVideo) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = settings.avatar_url || '/avatar.png';

    let raf = 0;
    let lastDraw = 0;
    const isMobileViewport = typeof window !== 'undefined' && window.innerWidth < 768;
    const minFrameMs = isMobileViewport ? 42 : 16;

    const draw = (t) => {
      raf = requestAnimationFrame(draw);
      if (t - lastDraw < minFrameMs) return;
      lastDraw = t;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const bg = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.7);
      bg.addColorStop(0, playing ? 'rgba(58, 99, 214, 0.38)' : 'rgba(22, 42, 102, 0.25)');
      bg.addColorStop(1, '#040814');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const bars = 48;
      const baseR = w * 0.27;
      for (let i = 0; i < bars; i++) {
        const ang = (i / bars) * Math.PI * 2 + (playing ? t * 0.0008 * speed : 0);
        const amp = playing
          ? 10 + Math.abs(Math.sin(t * 0.006 * speed + i * 0.45)) * 26
          : 4 + Math.abs(Math.sin(i * 0.5)) * 6;
        const x1 = cx + Math.cos(ang) * baseR;
        const y1 = cy + Math.sin(ang) * baseR;
        const x2 = cx + Math.cos(ang) * (baseR + amp);
        const y2 = cy + Math.sin(ang) * (baseR + amp);
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(0, 242, 254, 0.85)' : 'rgba(111, 155, 255, 0.85)';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, baseR - 10, 0, Math.PI * 2);
      ctx.clip();
      if (img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, cx - (baseR - 10), cy - (baseR - 10), (baseR - 10) * 2, (baseR - 10) * 2);
      }
      ctx.restore();

      ctx.strokeStyle = 'rgba(157, 184, 255, 0.7)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, baseR - 10, 0, Math.PI * 2);
      ctx.stroke();

      const grad = ctx.createLinearGradient(0, h * 0.72, 0, h);
      grad.addColorStop(0, 'transparent');
      grad.addColorStop(1, 'rgba(0,0,0,0.65)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, h * 0.72, w, h * 0.28);

      ctx.fillStyle = 'rgba(220, 230, 255, 0.85)';
      ctx.font = '700 13px Orbitron, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText((settings.video_title || `${settings.brand_name} • SYNTHWAVE REEL`).toUpperCase(), cx, h - 22);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [open, playing, speed, hasCustomVideo, settings.avatar_url, settings.brand_name, settings.video_title]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === ' ') {
        e.preventDefault();
        setPlaying((p) => !p);
      } else if (e.key === 'ArrowLeft') setCurrentTime((t) => Math.max(0, t - 5));
      else if (e.key === 'ArrowRight') setCurrentTime((t) => Math.min(TOTAL_DURATION, t + 5));
      else if (e.key.toLowerCase() === 'm') setMuted((m) => !m);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, setPlaying]);

  const dur = hasCustomVideo && videoRef.current?.duration ? videoRef.current.duration : TOTAL_DURATION;
  const progressPct = (currentTime / Math.max(1, dur)) * 100;
  const speeds = [1, 1.5, 2];

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[10020] flex items-center justify-center p-3 sm:p-5 pointer-events-auto bg-black/55 backdrop-blur-sm overscroll-none">
          <div className="absolute inset-0" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 25 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 25 }}
            transition={{ type: 'spring', stiffness: 350, damping: 28 }}
            className="relative z-10 w-[calc(100vw-20px)] max-w-[360px] sm:max-w-[500px] lg:max-w-[560px] max-h-[90dvh] overflow-y-auto bg-[#070f2b]/95 sm:bg-white/[0.06] sm:backdrop-blur-2xl border border-white/25 rounded-[1.75rem] sm:rounded-[2.4rem] p-3.5 sm:p-7 shadow-[0_30px_90px_rgba(0,0,0,0.6),inset_0_1.5px_2px_rgba(255,255,255,0.25)] select-none text-white"
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.14]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full overflow-hidden border-[1.5px] border-[#9DB8FF] shadow-[0_0_12px_rgba(111,155,255,0.55)] flex-shrink-0">
                  <img src={settings.avatar_url || '/avatar.png'} alt={settings.brand_name} className="w-full h-full object-cover" />
                </div>
                <div className="text-left leading-tight">
                  <h3 className="m-0 text-[0.82rem] font-black text-white tracking-[0.14em] uppercase flex items-center gap-1.5">
                    <span>{settings.brand_name}</span>
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-[#00F2FE] flex-shrink-0" aria-hidden="true">
                      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-1.2 14.2l-3.5-3.5 1.4-1.4 2.1 2.1 5.3-5.3 1.4 1.4-6.7 6.7z" />
                    </svg>
                  </h3>
                  <p className="m-0 mt-0.5 text-[10px] text-[#9DB8FF] font-semibold tracking-[0.16em] uppercase">
                    Official Video
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/[0.08] hover:bg-white/[0.18] text-white flex items-center justify-center transition-all cursor-pointer border border-white/20 active:scale-90"
                title="Close (Esc)"
                aria-label="Close player"
              >
                <X size={16} />
              </button>
            </div>

            <div className="my-3 sm:my-4 relative flex justify-center">
              <div
                onClick={() => setPlaying((p) => !p)}
                className="w-full max-w-[280px] sm:max-w-[400px] lg:max-w-[440px] aspect-square vp-video-layer rounded-[1.6rem] sm:rounded-[2rem] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.45),0_0_0_1px_rgba(157,184,255,0.25)] bg-black/40 relative flex items-center justify-center cursor-pointer"
              >
                {hasCustomVideo ? (
                  <video
                    ref={videoRef}
                    src={settings.video_url}
                    playsInline
                    onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <canvas ref={canvasRef} width={440} height={440} className="w-full h-full block" />
                )}
                {!playing && (
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                    <div className="w-16 h-16 rounded-full flex items-center justify-center text-white border border-white/50 bg-gradient-to-br from-[#3a63d6] to-[#1a2f78] shadow-[0_0_28px_rgba(80,120,255,0.65),inset_0_1px_1px_rgba(255,255,255,0.4)] active:scale-95 transition-transform">
                      <Play size={26} fill="white" className="translate-x-[2px]" />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="mb-3 px-1">
              <input
                type="range"
                min="0"
                max={dur}
                step="0.1"
                value={currentTime}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setCurrentTime(val);
                  if (hasCustomVideo && videoRef.current) videoRef.current.currentTime = val;
                }}
                aria-label="Seek"
                className="vp-range w-full cursor-pointer"
                style={{
                  background: `linear-gradient(90deg, #6F9BFF 0%, #C4D5FF ${progressPct}%, rgba(255,255,255,0.16) ${progressPct}%)`,
                }}
              />
              <div className="mt-1.5 flex justify-between text-[11px] font-mono font-bold tabular-nums">
                <span className="text-[#C4D5FF]">{formatTime(currentTime)}</span>
                <span className="text-white/50">{formatTime(dur)}</span>
              </div>
            </div>

            <div className="vp-controls grid grid-cols-[1fr_auto_1fr] items-center gap-1 px-2.5 sm:px-4 py-2.5 sm:py-3">
              <div className="flex items-center gap-1.5 justify-self-start">
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  className="p-1 text-white/80 hover:text-white transition-colors cursor-pointer"
                  title={muted ? 'Unmute (M)' : 'Mute (M)'}
                >
                  {muted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={muted ? 0 : volume}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    setVolume(v);
                    if (v > 0 && muted) setMuted(false);
                  }}
                  aria-label="Volume"
                  className="vp-range vp-range-sm w-14 sm:w-24 cursor-pointer"
                  style={{
                    background: `linear-gradient(90deg, #9DB8FF ${(muted ? 0 : volume) * 100}%, rgba(255,255,255,0.2) ${
                      (muted ? 0 : volume) * 100
                    }%)`,
                  }}
                />
                <span className="hidden sm:block w-8 text-[10px] font-mono font-bold tabular-nums text-white/50">
                  {Math.round((muted ? 0 : volume) * 100)}%
                </span>
              </div>

              <div className="flex items-center gap-3 sm:gap-4 justify-self-center">
                <button
                  type="button"
                  onClick={() => {
                    const t = Math.max(0, currentTime - 5);
                    setCurrentTime(t);
                    if (hasCustomVideo && videoRef.current) videoRef.current.currentTime = t;
                  }}
                  className="relative w-8 h-8 rounded-full text-white/75 hover:text-white flex items-center justify-center cursor-pointer active:scale-90 transition-all"
                  title="Back 5 seconds"
                >
                  <RotateCcw size={20} />
                  <span className="absolute text-[7px] font-black leading-none mt-px">5</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className={`vp-playbtn w-12 h-12 sm:w-14 sm:h-14 rounded-full text-white flex items-center justify-center cursor-pointer active:scale-95 transition-transform ${
                    playing ? 'is-playing' : ''
                  }`}
                  title={playing ? 'Pause (Space)' : 'Play (Space)'}
                >
                  {playing ? <Pause size={20} fill="white" /> : <Play size={20} fill="white" className="translate-x-[1.5px]" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const t = Math.min(dur, currentTime + 5);
                    setCurrentTime(t);
                    if (hasCustomVideo && videoRef.current) videoRef.current.currentTime = t;
                  }}
                  className="relative w-8 h-8 rounded-full text-white/75 hover:text-white flex items-center justify-center cursor-pointer active:scale-90 transition-all"
                  title="Forward 5 seconds"
                >
                  <RotateCw size={20} />
                  <span className="absolute text-[7px] font-black leading-none mt-px">5</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5 justify-self-end">
                <button
                  type="button"
                  onClick={() => setSpeed((s) => speeds[(speeds.indexOf(s) + 1) % speeds.length])}
                  className="min-w-[38px] h-6 px-1.5 rounded-full text-[10.5px] font-black tabular-nums text-[#C4D5FF] bg-white/[0.07] border border-white/20 cursor-pointer active:scale-90 transition-transform"
                  title="Playback speed"
                >
                  {speed}x
                </button>
                <button
                  type="button"
                  onClick={() => setLoop((l) => !l)}
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-90 ${
                    loop ? 'text-white bg-[#6F9BFF]/30 border border-[#9DB8FF]/60' : 'text-white/55 hover:text-white border border-transparent'
                  }`}
                  title={loop ? 'Loop on' : 'Loop off'}
                >
                  <Repeat size={14} />
                </button>
              </div>
            </div>

            <div className="hidden sm:flex items-center justify-center gap-3 mt-3 text-[10px] font-semibold text-white/40">
              <span><kbd className="vp-kbd">Space</kbd> Play</span>
              <span><kbd className="vp-kbd">←</kbd><kbd className="vp-kbd">→</kbd> 5s</span>
              <span><kbd className="vp-kbd">M</kbd> Mute</span>
              <span><kbd className="vp-kbd">Esc</kbd> Close</span>
            </div>

            <div className="mt-3 sm:mt-4 pt-3 border-t border-white/10 flex items-center justify-center gap-1.5 flex-wrap">
              {['Website Dev', 'Software Dev', 'Windows Dev', 'Discord Bot'].map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 rounded-full bg-white/[0.05] border border-[#9DB8FF]/30 text-[10px] font-bold text-[#DCE6FF]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
