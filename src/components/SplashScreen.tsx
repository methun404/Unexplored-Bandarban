import { useEffect, useState } from 'react';
import { Leaf, Mountain, Trees } from 'lucide-react';

interface SplashScreenProps {
  lowEnd?: boolean;
  onDone: () => void;
}

const SPORES = [
  { left: '18%', top: '72%', delay: '0s', size: 'h-1.5 w-1.5' },
  { left: '34%', top: '65%', delay: '0.35s', size: 'h-2 w-2' },
  { left: '54%', top: '76%', delay: '0.15s', size: 'h-1.5 w-1.5' },
  { left: '74%', top: '68%', delay: '0.5s', size: 'h-1.5 w-1.5' },
];

export function SplashScreen({ lowEnd = false, onDone }: SplashScreenProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const showDuration = lowEnd ? 850 : 1550;
    const exitDuration = lowEnd ? 280 : 450;
    const exitTimer = window.setTimeout(() => setExiting(true), showDuration);
    const doneTimer = window.setTimeout(() => onDone(), showDuration + exitDuration);
    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [lowEnd, onDone]);

  const handleSkip = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(() => onDone(), 300);
  };

  return (
    <div
      onClick={handleSkip}
      role="status"
      aria-label="Loading Unexplored Bandarban"
      className={`fixed inset-0 z-50 flex cursor-pointer items-center justify-center overflow-hidden bg-[#061811] transition-opacity duration-400 ease-out ${
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Responsive WebP Mountain Background (67KB mobile / 179KB desktop) */}
      <picture className="pointer-events-none absolute inset-0 h-full w-full">
        <source media="(min-width: 640px)" srcSet="/images/hero-bandarban.webp" />
        <img
          src="/images/hero-bandarban-sm.webp"
          alt=""
          fetchPriority="high"
          decoding="async"
          className={`h-full w-full object-cover object-center ${
            lowEnd ? '' : 'animate-ken-burns'
          }`}
        />
      </picture>

      {/* Forest Canopy Scrim + Lightweight Radial Mist (no heavy GPU blur filter) */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#04130d]/70 via-[#072017]/65 to-[#04130d]/92" />
      <div
        className={`pointer-events-none absolute inset-0 ${
          lowEnd ? 'opacity-40' : 'animate-mist'
        }`}
        style={{
          background:
            'radial-gradient(ellipse at 50% 85%, rgba(52, 211, 153, 0.20) 0%, transparent 65%)',
        }}
      />

      {/* Floating Sunlit Spores (disabled on low-RAM / reduced-motion devices) */}
      {!lowEnd && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {SPORES.map((s, idx) => (
            <span
              key={idx}
              style={{ left: s.left, top: s.top, animationDelay: s.delay }}
              className={`animate-spore absolute rounded-full bg-amber-200/80 ${s.size}`}
            />
          ))}
        </div>
      )}

      {/* Center Emblem & Nature Reveal */}
      <div className="relative z-10 flex max-w-sm flex-col items-center px-6 text-center text-white">
        <div className="animate-splash-rise relative flex items-center justify-center">
          {!lowEnd && (
            <span className="absolute h-26 w-26 animate-ping rounded-full bg-emerald-400/15 [animation-duration:2.4s]" />
          )}
          <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#1b6b4b] to-[#08241a] shadow-xl ring-1 ring-emerald-200/40">
            <Trees className="h-9 w-9 text-emerald-100" />
            <Mountain className="absolute -right-1 -bottom-1 h-5 w-5 rounded-full bg-amber-400 p-0.5 text-[#08241a] shadow" />
          </div>
        </div>

        <div
          className="animate-splash-rise mt-6 space-y-1.5"
          style={{ animationDelay: lowEnd ? '0ms' : '110ms' }}
        >
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#0b2e22]/80 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-200 ring-1 ring-white/20">
            <Leaf className="h-3 w-3 text-emerald-300" />
            Bandarban • Bangladesh
          </div>

          <h1 className="font-display pt-1 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Unexplored <span className="text-emerald-300">Bandarban</span>
          </h1>

          <p className="text-sm font-medium text-emerald-100/90">
            পাহাড়, ঝর্ণা ও মেঘের রাজ্য
          </p>
        </div>

        <div
          className="animate-splash-rise mt-7 w-48 space-y-2"
          style={{ animationDelay: lowEnd ? '0ms' : '200ms' }}
        >
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
            <div className="animate-splash-bar h-full w-full rounded-full bg-gradient-to-r from-emerald-400 via-emerald-200 to-amber-300" />
          </div>
          <p className="text-[11px] font-medium tracking-wide text-emerald-100/75">
            107 nature spots • Tap to enter
          </p>
        </div>
      </div>
    </div>
  );
}
