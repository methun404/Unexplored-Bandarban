import { memo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Droplets,
  Leaf,
  MapPin,
  Mountain,
  ShieldAlert,
  Sparkles,
  Trees,
} from 'lucide-react';
import type { Difficulty, Place, PlaceCategory } from '../types/place';

interface PlaceCardProps {
  place: Place;
  isSaved: boolean;
  isVisited: boolean;
  priority?: boolean;
  onToggleSave: (id: number) => void;
  onToggleVisited: (id: number) => void;
  onSelect: (place: Place) => void;
}

const DIFFICULTY_STYLES: Record<Difficulty, { pill: string; dot: string }> = {
  Easy: {
    pill: 'bg-[#071f17]/75 text-emerald-100 ring-1 ring-emerald-300/25',
    dot: 'bg-emerald-400',
  },
  Moderate: {
    pill: 'bg-[#071f17]/75 text-amber-100 ring-1 ring-amber-300/25',
    dot: 'bg-amber-400',
  },
  Challenging: {
    pill: 'bg-[#071f17]/75 text-orange-100 ring-1 ring-orange-300/25',
    dot: 'bg-orange-400',
  },
  Extreme: {
    pill: 'bg-[#2a0e14]/80 text-rose-100 ring-1 ring-rose-300/25',
    dot: 'bg-rose-400',
  },
};

function CategoryIcon({ category }: { category: PlaceCategory }) {
  if (
    category === 'Waterfall' ||
    category === 'Stream' ||
    category === 'River' ||
    category === 'Lake' ||
    category === 'Khum'
  ) {
    return <Droplets className="h-3 w-3 text-emerald-200" />;
  }
  if (category === 'Mountain' || category === 'Viewpoint') {
    return <Mountain className="h-3 w-3 text-emerald-200" />;
  }
  if (category === 'Forest') {
    return <Trees className="h-3 w-3 text-emerald-200" />;
  }
  return <Leaf className="h-3 w-3 text-emerald-200" />;
}

export const PlaceCard = memo(function PlaceCard({
  place,
  isSaved,
  isVisited,
  priority = false,
  onToggleSave,
  onToggleVisited,
  onSelect,
}: PlaceCardProps) {
  const [loaded, setLoaded] = useState(false);
  const diff = DIFFICULTY_STYLES[place.difficulty];
  const thumbSrc = `/images/thumbs/${place.id}.webp`;

  return (
    <article
      onClick={() => onSelect(place)}
      className="card-perf group relative flex cursor-pointer flex-col overflow-hidden rounded-[22px] bg-[#fcfefd] shadow-sm ring-1 ring-[#0b2e22]/8 transition-shadow duration-200 active:scale-[0.99] md:hover:-translate-y-0.5 md:hover:shadow-lg md:hover:ring-emerald-700/25"
    >
      {/* Lightweight 440px WebP Thumbnail */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#dce6df]">
        {!loaded && <div className="skeleton-shimmer absolute inset-0" />}
        <img
          src={thumbSrc}
          alt={`${place.name} in ${place.area}, Bandarban`}
          width={440}
          height={275}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'low'}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setLoaded(true)}
          className={`h-full w-full object-cover md:transition-transform md:duration-500 md:group-hover:scale-105 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061811]/88 via-[#061811]/18 to-transparent" />

        {/* Top Bar (No GPU backdrop-blur per card for 60fps on 2GB devices) */}
        <div className="absolute top-2.5 right-2.5 left-2.5 flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${diff.pill}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${diff.dot}`} />
              {place.difficulty}
            </span>

            {place.isNewAddition && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-300/95 px-2 py-0.5 text-[10px] font-bold text-amber-950">
                <Sparkles className="h-2.5 w-2.5" />
                Added
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label={isVisited ? 'Unmark visited' : 'Mark visited'}
              onClick={(e) => {
                e.stopPropagation();
                onToggleVisited(place.id);
              }}
              className={`flex h-8 w-8 items-center justify-center rounded-full transition active:scale-90 ${
                isVisited
                  ? 'bg-emerald-500 text-white shadow-sm ring-1 ring-white/40'
                  : 'bg-[#071f17]/65 text-white/95 hover:bg-[#071f17]/85'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label={isSaved ? 'Remove from bucket list' : 'Save to bucket list'}
              onClick={(e) => {
                e.stopPropagation();
                onToggleSave(place.id);
              }}
              className={`flex h-8 w-8 items-center justify-center rounded-full transition active:scale-90 ${
                isSaved
                  ? 'bg-amber-400 text-[#0b2e22] shadow-sm ring-1 ring-white/40'
                  : 'bg-[#071f17]/65 text-white/95 hover:bg-[#071f17]/85'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        {/* Bottom Overlay Title */}
        <div className="absolute right-3 bottom-2.5 left-3 flex items-end justify-between gap-2 text-white">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#071f17]/60 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-emerald-50">
              <CategoryIcon category={place.category} />
              {place.category}
            </span>
            <h3 className="font-display mt-1 truncate text-[17px] font-bold leading-snug tracking-tight sm:text-lg">
              {place.name}
            </h3>
          </div>
          <span className="shrink-0 rounded-md bg-[#071f17]/55 px-1.5 py-0.5 text-xs font-medium text-emerald-100">
            {place.bnName}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-3.5">
        <p className="line-clamp-2 text-[12.5px] leading-relaxed text-[#42594e]">
          {place.tagline}
        </p>

        <div className="mt-3 flex items-center justify-between border-t border-[#e5ede8] pt-2.5 text-xs">
          <span className="inline-flex items-center gap-1 font-semibold text-[#144533]">
            <MapPin className="h-3.5 w-3.5 text-[#1b6b4b]" />
            {place.area}
          </span>

          <div className="flex items-center gap-1.5">
            {place.permitRequired && (
              <span
                title="Local Army / BGB registration required"
                className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 ring-1 ring-amber-200/80"
              >
                <ShieldAlert className="h-3 w-3 text-amber-600" />
                Permit
              </span>
            )}
            <span className="rounded-full bg-[#eef4f0] px-2 py-0.5 text-[10.5px] font-semibold text-[#5a7367]">
              {place.bestSeason.split(' ')[0]}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
});
