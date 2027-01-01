import React, { useEffect, useState } from 'react';
import { useStageSync } from '../hooks/useStageSync';

const BG_PRESET_STYLES: Record<string, string> = {
  black: '#000000',
  'olive-glow': 'radial-gradient(circle at 50% 35%, #2b3a24 0%, #11180e 55%, #050705 100%)',
  'midnight-blue': 'radial-gradient(circle at 50% 30%, #16284c 0%, #0a1326 60%, #04070f 100%)',
  'warm-amber': 'radial-gradient(circle at 50% 35%, #42280e 0%, #1d1206 60%, #080502 100%)',
  'deep-crimson': 'radial-gradient(circle at 50% 35%, #43131b 0%, #1e080c 60%, #080304 100%)',
  'aurora-motion': 'linear-gradient(-45deg, #06130d, #133829, #1c2c4c, #0a1a14)',
  'amber-wave': 'linear-gradient(-45deg, #1b0d03, #4a280a, #2d1807, #0d0602)',
  'ocean-drift': 'linear-gradient(-45deg, #040b18, #0f294a, #0e3a42, #050914)',
};

const MOTION_PRESETS = new Set(['aurora-motion', 'amber-wave', 'ocean-drift']);

function formatCountdown(msRemaining: number) {
  const totalSec = Math.max(0, Math.ceil(msRemaining / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function LiveOutput() {
  const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const roomId = urlParams?.get('room') || 'main-hall';
  const isStageDisplay = urlParams?.get('view') === 'stage';

  const { state } = useStageSync(roomId, false);
  const theme = state.theme || 'default';

  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!isStageDisplay && !state.countdownActive) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [isStageDisplay, state.countdownActive]);

  // Tema overlay: latar HTML/body dibuat transparan penuh agar bisa ditumpuk di atas kamera (OBS/vMix Browser Source)
  useEffect(() => {
    if (theme !== 'lower-third' && theme !== 'text-overlay') return;
    const els = [document.documentElement, document.body, document.getElementById('root')];
    const prev = els.map((el) => (el ? el.style.background : ''));
    els.forEach((el) => el && el.style.setProperty('background', 'transparent', 'important'));
    return () => {
      els.forEach((el, i) => {
        if (!el) return;
        el.style.removeProperty('background');
        el.style.background = prev[i];
      });
    };
  }, [theme]);

  const isLowerThird = theme === 'lower-third';
  const isTextOverlay = theme === 'text-overlay';
  const isTransparent = isLowerThird || isTextOverlay;
  const isGold = theme === 'amber-gold';
  const isTickerVisible = Boolean(state.tickerActive && state.tickerText && state.mode !== 'BLACKOUT');
  const isCountdownVisible = Boolean(state.countdownActive && state.countdownTarget && state.mode !== 'BLACKOUT');
  const remainingMs = state.countdownTarget ? state.countdownTarget - now : 0;

  if (isStageDisplay) {
    const clockStr = new Date(now).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    return (
      <div className="w-screen h-screen bg-zinc-950 text-white select-none overflow-hidden flex flex-col p-6 sm:p-8 gap-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <span className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider ${
              state.mode === 'LIVE' ? 'bg-red-600 text-white' : 'bg-zinc-800 text-zinc-400'
            }`}>
              {state.mode}
            </span>
            <span className="text-sm sm:text-base font-bold text-zinc-200 truncate max-w-[50vw]">
              {state.title || 'Monitor Mimbar (Stage Display)'}
            </span>
            {state.totalSlides > 0 && (
              <span className="text-xs font-mono text-zinc-400 bg-white/5 px-2.5 py-1 rounded-full border border-white/10">
                Slide {state.slideIndex + 1}/{state.totalSlides}
              </span>
            )}
          </div>
          <div className="flex items-center gap-4">
            {isCountdownVisible && (
              <div className="px-3.5 py-1 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 font-mono font-bold text-base tabular-nums">
                ⏱ {formatCountdown(remainingMs)}
              </div>
            )}
            <div className="text-xl sm:text-2xl font-mono font-bold text-emerald-400 tabular-nums">
              {clockStr}
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col justify-center items-center text-center px-4 overflow-hidden">
          {state.mode === 'BLACKOUT' ? (
            <p className="text-zinc-600 text-xl font-semibold uppercase tracking-widest">Layar Jemaat: Blackout</p>
          ) : state.mode === 'CLEAR' ? (
            <p className="text-zinc-500 text-xl font-semibold uppercase tracking-widest">Layar Jemaat: Clear</p>
          ) : state.content ? (
            <p className="text-2xl sm:text-4xl md:text-5xl font-bold whitespace-pre-line leading-snug text-white max-w-5xl">
              {state.content}
            </p>
          ) : (
            <p className="text-zinc-600 text-lg">Menunggu slide ditayangkan...</p>
          )}
        </div>

        <div className="rounded-2xl bg-zinc-900/90 border border-white/10 p-4 sm:p-5 shrink-0">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
              Slide Berikutnya {state.nextSlideLabel ? `• ${state.nextSlideLabel}` : ''}
            </span>
          </div>
          <p className="text-sm sm:text-lg text-zinc-300 whitespace-pre-line line-clamp-3 leading-relaxed">
            {state.nextSlideContent || '— Akhir dari setlist lagu/materi ini —'}
          </p>
        </div>
      </div>
    );
  }

  // Perhitungan cerdas font size adaptif agar teks lirik tidak pernah overflow atau menabrak badge bawah
  const rawLines = state.content ? state.content.split('\n') : [];
  const lineCount = rawLines.length;
  const maxLineLength = rawLines.reduce((max, l) => Math.max(max, l.length), 0);
  const totalLength = state.content ? state.content.length : 0;

  const baseFontSize = state.fontSize || 48;

  // Skala penyesuaian otomatis berdasarkan kepadatan teks
  let densityScale = 1;
  if (totalLength > 600) {
    densityScale = 0.4;
  } else if (totalLength > 350) {
    densityScale = 0.5;
  } else if (totalLength > 180 || lineCount > 6 || maxLineLength > 52) {
    densityScale = 0.65;
  } else if (totalLength > 120 || lineCount > 4 || maxLineLength > 40) {
    densityScale = 0.78;
  } else if (totalLength > 75 || lineCount > 3 || maxLineLength > 28) {
    densityScale = 0.88;
  }

  // Batas maksimum responsif tinggi (vh) dan lebar (vw)
  const maxVh = totalLength > 600 ? 3.2 : totalLength > 350 ? 4.0 : lineCount > 4 ? 5.2 : lineCount > 2 ? 6.5 : 8.0;
  const maxVw = totalLength > 350 ? 4.2 : maxLineLength > 45 ? 5.0 : maxLineLength > 30 ? 6.0 : 7.5;
  const dynamicFontSize = `min(${Math.round(baseFontSize * densityScale)}px, ${maxVh}vh, ${maxVw}vw)`;

  const isMotionBg = !isTransparent && !state.bgVideoUrl && MOTION_PRESETS.has(state.bgPreset || '');
  const bgStyle: React.CSSProperties | undefined = isTransparent
    ? undefined
    : state.bgVideoUrl
      ? { background: '#000000' }
      : state.bgPreset === 'custom' && state.bgImageUrl
        ? { backgroundImage: `linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.55)), url(${state.bgImageUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' }
        : isMotionBg
          ? {
              background: BG_PRESET_STYLES[state.bgPreset || 'aurora-motion'],
              backgroundSize: '260% 260%',
              animation: 'stageMotionBg 18s ease infinite',
            }
          : { background: BG_PRESET_STYLES[state.bgPreset || 'black'] || '#000000' };

  return (
    <div
      style={bgStyle}
      className={`w-screen h-screen select-none overflow-hidden relative flex flex-col transition-all duration-700 ${
        isTransparent 
          ? 'bg-transparent justify-end p-6 md:p-12' 
          : 'bg-black justify-center items-center'
      }`}
    >
      {/* Video Latar Belakang Looping (Motion Background) */}
      {!isTransparent && state.bgVideoUrl && (
        <>
          <video
            key={state.bgVideoUrl}
            src={state.bgVideoUrl}
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />
          <div className="absolute inset-0 bg-black/45 pointer-events-none" />
        </>
      )}

      {/* Keyframes Animasi Teks Berjalan, Motion Background & Transisi Slide */}
      <style>{`
        @keyframes stageMotionBg {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes stageTickerMarquee {
          0% { transform: translateX(100vw); }
          100% { transform: translateX(-100%); }
        }
        @keyframes stageSlideIn {
          0% {
            opacity: 0;
            transform: translateY(10px) scale(0.985);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .animate-stage-ticker {
          display: inline-block;
          white-space: nowrap;
          will-change: transform;
          animation: stageTickerMarquee ${state.tickerSpeed || 28}s linear infinite;
        }
        .animate-stage-slide {
          animation: stageSlideIn 0.38s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      {/* Konten Utama (Dengan transisi halus untuk LIVE <-> CLEAR) */}
      <div
        style={{ transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
        className={`w-full flex-1 flex flex-col justify-center items-center transition-all duration-500 ${
          state.mode === 'LIVE'
            ? 'opacity-100 scale-100'
            : 'opacity-0 scale-95 pointer-events-none'
        }`}
      >
        {state.imageUrl ? (
          <div
            key={`img-${state.activeSongId}-${state.slideIndex}`}
            className={`w-full h-full flex items-center justify-center bg-black animate-stage-slide transition-all duration-500 ${
              isTickerVisible ? 'pb-14' : ''
            }`}
          >
            <img
              src={state.imageUrl}
              alt={state.title || 'Slide Presentasi'}
              className="max-w-full max-h-full w-full h-full object-contain select-none"
            />
          </div>
        ) : state.content ? (
          isLowerThird ? (
            <div
              key={`lt-${state.activeSongId}-${state.slideIndex}`}
              className="max-w-5xl w-full mx-auto bg-black/85 backdrop-blur-md border border-zinc-800 rounded-3xl p-6 sm:p-8 text-center shadow-2xl animate-stage-slide mb-4"
            >
              <p className="text-2xl sm:text-4xl font-bold whitespace-pre-line leading-relaxed text-white drop-shadow-md">
                {state.content}
              </p>
              {state.title && (
                <div className="mt-3 inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs sm:text-sm text-zinc-200 font-medium tracking-wide">
                  <span>{state.title}</span>
                  {state.subtitle && <span className="text-zinc-400 opacity-80">({state.subtitle})</span>}
                </div>
              )}
            </div>
          ) : isTextOverlay ? (
            <div
              key={`ov-${state.activeSongId}-${state.slideIndex}`}
              className="max-w-6xl w-full mx-auto text-center animate-stage-slide px-6 sm:px-12 mb-2"
            >
              <p
                style={{
                  fontSize: `min(${Math.round((state.fontSize || 48) * 0.7)}px, 6.5vh, 5vw)`,
                  textShadow: '0 2px 4px rgba(0,0,0,0.95), 0 0 18px rgba(0,0,0,0.85), 0 0 36px rgba(0,0,0,0.6)',
                  WebkitTextStroke: '0.6px rgba(0,0,0,0.55)',
                }}
                className="font-bold whitespace-pre-line leading-snug tracking-tight text-white"
              >
                {state.content}
              </p>
              {state.title && (
                <p
                  style={{ textShadow: '0 2px 6px rgba(0,0,0,0.95), 0 0 16px rgba(0,0,0,0.8)' }}
                  className="mt-2 text-xs sm:text-sm font-semibold tracking-wide text-amber-200"
                >
                  {state.title}{state.subtitle ? ` (${state.subtitle})` : ''}
                </p>
              )}
            </div>
          ) : (
            <div
              key={`txt-${state.activeSongId}-${state.slideIndex}`}
              className={`max-w-6xl w-full flex-1 flex flex-col justify-center items-center text-center animate-stage-slide transition-all duration-500 px-6 sm:px-12 pt-4 ${
                isTickerVisible ? 'pb-28' : 'pb-20'
              }`}
            >
              <p
                style={{ fontSize: dynamicFontSize }}
                className={`font-bold whitespace-pre-line leading-snug tracking-tight drop-shadow-md transition-all duration-300 ${
                  isGold ? 'text-amber-300 drop-shadow-[0_4px_24px_rgba(251,191,36,0.35)]' : 'text-white'
                }`}
              >
                {state.content}
              </p>
            </div>
          )
        ) : null}
      </div>

      {/* Countdown Timer Overlay */}
      {isCountdownVisible && (
        <div className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-black/70 backdrop-blur-md text-center px-6 animate-stage-slide">
          {state.countdownLabel && (
            <p className="text-lg sm:text-2xl md:text-3xl font-semibold text-amber-300 tracking-wide uppercase mb-3 drop-shadow">
              {state.countdownLabel}
            </p>
          )}
          <div className="text-7xl sm:text-8xl md:text-9xl font-mono font-black text-white tabular-nums tracking-tight drop-shadow-2xl">
            {formatCountdown(remainingMs)}
          </div>
        </div>
      )}

      {/* Blackout Overlay (Fade In/Out Smooth) */}
      <div
        className={`w-full h-full ${isTransparent ? 'bg-transparent' : 'bg-black'} select-none fixed inset-0 z-50 transition-opacity duration-500 ease-in-out ${
          state.mode === 'BLACKOUT' ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Pill Badge Lagu & Nomor Slide - Transisi Halus */}
      {state.title && !isTransparent && !state.imageUrl && (
        <div
          style={{ fontSize: state.badgeFontSize ? `${state.badgeFontSize}px` : undefined }}
          className={`fixed left-1/2 -translate-x-1/2 text-center text-zinc-100 font-medium tracking-wide bg-black/85 backdrop-blur-2xl px-5 py-2 rounded-full border border-white/15 shadow-2xl flex items-center justify-center gap-2.5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] z-30 max-w-[90vw] whitespace-nowrap overflow-hidden text-ellipsis ${
            !state.badgeFontSize ? 'text-xs sm:text-sm' : ''
          } ${
            isTickerVisible ? 'bottom-16' : 'bottom-5'
          } ${
            state.mode === 'LIVE' ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
          }`}
        >
          <span className="font-semibold tracking-wide drop-shadow-sm">{state.title}</span>
          {state.subtitle && <span className="text-zinc-400 font-normal">({state.subtitle})</span>}
          {state.totalSlides > 1 && (
            <>
              <span className="text-zinc-500">•</span>
              <span className="text-zinc-300 tabular-nums font-mono font-normal drop-shadow-sm">
                {state.slideIndex + 1}/{state.totalSlides}
              </span>
            </>
          )}
        </div>
      )}

      {/* Teks Berjalan (Running Text / Ticker) - Slide Up/Down Smooth */}
      <div
        className={`fixed bottom-0 inset-x-0 z-40 bg-black/85 backdrop-blur-xl border-t border-white/10 px-4 py-2.5 flex items-center overflow-hidden shadow-2xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isTickerVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-full pointer-events-none'
        }`}
      >
        <div className="flex items-center gap-2 bg-amber-500/20 text-amber-300 border border-amber-500/30 px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase shrink-0 mr-4 shadow-sm">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          Pengumuman
        </div>
        <div className="overflow-hidden whitespace-nowrap flex-1 relative flex items-center">
          <div className="animate-stage-ticker text-white text-base sm:text-lg md:text-xl font-medium tracking-wide drop-shadow-sm">
            {state.tickerText}
          </div>
        </div>
      </div>
    </div>
  );
}
