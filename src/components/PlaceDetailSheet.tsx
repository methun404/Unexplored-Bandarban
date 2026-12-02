import { useEffect, useState } from 'react';
import {
  Bookmark,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  MapPin,
  Navigation,
  Share2,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import type { ImageCredit, Place } from '../types/place';

let cachedCredits: Record<string, ImageCredit> | null = null;

interface PlaceDetailSheetProps {
  place: Place | null;
  isSaved: boolean;
  isVisited: boolean;
  hasPrev?: boolean;
  hasNext?: boolean;
  onPrev?: () => void;
  onNext?: () => void;
  onClose: () => void;
  onToggleSave: (id: number) => void;
  onToggleVisited: (id: number) => void;
  onFilterByArea: (area: Place['area']) => void;
}

export default function PlaceDetailSheet({
  place,
  isSaved,
  isVisited,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  onClose,
  onToggleSave,
  onToggleVisited,
  onFilterByArea,
}: PlaceDetailSheetProps) {
  const [copied, setCopied] = useState(false);
  const [highResLoaded, setHighResLoaded] = useState(false);
  const [creditsMap, setCreditsMap] = useState<Record<string, ImageCredit> | null>(
    cachedCredits
  );

  useEffect(() => {
    setHighResLoaded(false);
  }, [place?.id]);

  useEffect(() => {
    if (!place || cachedCredits) return;
    import('../data/image_credits.json').then((mod) => {
      cachedCredits = mod.default as Record<string, ImageCredit>;
      setCreditsMap(cachedCredits);
    });
  }, [place]);

  useEffect(() => {
    if (!place) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && hasPrev && onPrev) onPrev();
      if (e.key === 'ArrowRight' && hasNext && onNext) onNext();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [place, onClose, hasPrev, hasNext, onPrev, onNext]);

  if (!place) return null;

  const credit = creditsMap?.[String(place.id)];
  const thumbSrc = `/images/thumbs/${place.id}.webp`;

  const handleShare = async () => {
    const shareText = `${place.name} (${place.bnName}) — ${place.category} in ${place.area}, Bandarban.\n${place.tagline}\nRoute: ${place.howToReach}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${place.name} — Unexplored Bandarban`,
          text: shareText,
          url: window.location.href,
        });
        return;
      } catch {
        // User cancelled or share failed; fallback to copy
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const mapsQuery = encodeURIComponent(`${place.name} ${place.area} Bandarban Bangladesh`);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#04140e]/78 sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={place.name}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[93dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[28px] bg-[#fcfefd] shadow-2xl ring-1 ring-white/20 sm:rounded-[28px]"
      >
        {/* Mobile grabber indicator */}
        <div className="pointer-events-none absolute top-2 left-1/2 z-20 h-1 w-10 -translate-x-1/2 rounded-full bg-white/55 sm:hidden" />

        {/* Close & Quick Prev/Next Controls */}
        <div className="absolute top-3.5 right-3.5 left-3.5 z-20 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {hasPrev && onPrev && (
              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous place"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0b2e22]/80 text-white transition hover:bg-[#0b2e22] active:scale-90"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}
            {hasNext && onNext && (
              <button
                type="button"
                onClick={onNext}
                aria-label="Next place"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0b2e22]/80 text-white transition hover:bg-[#0b2e22] active:scale-90"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0b2e22]/80 text-white transition hover:bg-[#0b2e22] active:scale-90"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto overscroll-contain">
          {/* Instant Cached Thumb + Progressive Detail WebP */}
          <div className="relative aspect-[16/10] w-full bg-[#dce6df] sm:aspect-[16/9]">
            <img
              src={thumbSrc}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <img
              src={place.image}
              alt={`${place.name}, ${place.area}`}
              decoding="async"
              onLoad={() => setHighResLoaded(true)}
              className={`relative h-full w-full object-cover transition-opacity duration-200 ${
                highResLoaded ? 'opacity-100' : 'opacity-0'
              }`}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071f17]/92 via-[#071f17]/25 to-transparent" />

            <div className="absolute right-4 bottom-4 left-4 text-white">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-full bg-[#1b6b4b]/90 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-50">
                  {place.category}
                </span>
                <span className="rounded-full bg-[#071f17]/65 px-2.5 py-0.5 text-[11px] font-semibold">
                  {place.difficulty}
                </span>
                {place.isNewAddition && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-300 px-2.5 py-0.5 text-[11px] font-bold text-amber-950">
                    <Sparkles className="h-3 w-3" />
                    Added Gem
                  </span>
                )}
              </div>
              <h2 className="font-display mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
                {place.name}
              </h2>
              <p className="text-sm font-medium text-emerald-100/95">
                {place.bnName} • {place.area} Upazila, Bandarban
              </p>
            </div>
          </div>

          {/* Body */}
          <div className="space-y-4 p-4 sm:space-y-5 sm:p-6">
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onToggleSave(place.id)}
                className={`flex items-center justify-center gap-1.5 rounded-2xl px-3 py-2.5 text-xs font-bold transition active:scale-95 sm:text-sm ${
                  isSaved
                    ? 'bg-amber-400 text-[#0b2e22] shadow-sm'
                    : 'bg-[#edf3ef] text-[#213f32] hover:bg-[#e1ebe4]'
                }`}
              >
                <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
                {isSaved ? 'Saved' : 'Save'}
              </button>

              <button
                type="button"
                onClick={() => onToggleVisited(place.id)}
                className={`flex items-center justify-center gap-1.5 rounded-2xl px-3 py-2.5 text-xs font-bold transition active:scale-95 sm:text-sm ${
                  isVisited
                    ? 'bg-[#1b6b4b] text-white shadow-sm'
                    : 'bg-[#edf3ef] text-[#213f32] hover:bg-[#e1ebe4]'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                {isVisited ? 'Visited' : 'Visited?'}
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="flex items-center justify-center gap-1.5 rounded-2xl bg-[#edf3ef] px-3 py-2.5 text-xs font-bold text-[#213f32] transition hover:bg-[#e1ebe4] active:scale-95 sm:text-sm"
              >
                <Share2 className="h-4 w-4" />
                {copied ? 'Copied!' : 'Share'}
              </button>
            </div>

            <div>
              <p className="text-sm font-bold text-[#144533]">{place.tagline}</p>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#42594e]">
                {place.description}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="rounded-2xl bg-[#eff6f1] p-3.5 ring-1 ring-[#1b6b4b]/15">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#144533]">
                  <Calendar className="h-4 w-4 text-[#1b6b4b]" />
                  Best Window
                </div>
                <p className="mt-1 text-sm font-bold text-[#0b2e22]">
                  {place.bestSeason}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  onFilterByArea(place.area);
                  onClose();
                }}
                className="rounded-2xl bg-[#f3f7f4] p-3.5 text-left ring-1 ring-[#0b2e22]/10 transition hover:bg-[#e6f0ea]"
              >
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#4b675a]">
                  <MapPin className="h-4 w-4 text-[#1b6b4b]" />
                  Upazila Hub (Tap to filter)
                </div>
                <p className="mt-1 text-sm font-bold text-[#0b2e22]">
                  Explore all of {place.area} →
                </p>
              </button>
            </div>

            {place.permitRequired && (
              <div className="flex items-start gap-3 rounded-2xl bg-amber-50/90 p-3.5 text-amber-950 ring-1 ring-amber-300/70">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                <div className="text-xs leading-relaxed sm:text-[13px]">
                  <span className="font-bold">Checkpoint & Guide Advisory:</span> Carry
                  original NID/Passport. Registration at the local Army/BGB camp and an
                  authorized local guide are generally required for {place.area} trails.
                </div>
              </div>
            )}

            <div className="rounded-2xl bg-[#f3f7f4] p-4 ring-1 ring-[#0b2e22]/10">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#144533]">
                <Navigation className="h-4 w-4 text-[#1b6b4b]" />
                Trail & Route
              </div>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#213f32]">
                {place.howToReach}
              </p>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[#144533] shadow-xs ring-1 ring-[#0b2e22]/10 transition hover:bg-emerald-50"
              >
                <Compass className="h-3.5 w-3.5 text-[#1b6b4b]" />
                Open in Google Maps
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#5a7367]">
                Nature Highlights
              </h4>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {place.highlights.map((h) => (
                  <span
                    key={h}
                    className="rounded-full bg-[#e9f3ec] px-3 py-1 text-xs font-semibold text-[#144533] ring-1 ring-[#1b6b4b]/15"
                  >
                    {h}
                  </span>
                ))}
              </div>
            </div>

            {credit && (
              <div className="border-t border-[#e5ede8] pt-3 text-[11px] text-[#6d8579]">
                Photo: Wikimedia Commons ({credit.license}) • {credit.artist}
                {credit.sourceUrl && (
                  <>
                    {' '}
                    ·{' '}
                    <a
                      href={credit.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-[#144533]"
                    >
                      Source
                    </a>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
