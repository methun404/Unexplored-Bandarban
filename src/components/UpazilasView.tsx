import { ArrowRight, Leaf, MapPin, ShieldCheck } from 'lucide-react';
import { UPAZILA_GUIDES } from '../data/upazilas';
import type { Place, Upazila } from '../types/place';

interface UpazilasViewProps {
  places: Place[];
  onSelectUpazila: (area: Upazila) => void;
}

export default function UpazilasView({ places, onSelectUpazila }: UpazilasViewProps) {
  return (
    <section className="space-y-5">
      <div className="relative h-44 overflow-hidden rounded-[24px] bg-[#0d2d21] text-white shadow-md sm:h-52">
        <img
          src="/images/places/22.webp"
          alt="Bandarban misty mountain ranges"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061811]/92 via-[#061811]/40 to-[#061811]/15" />
        <div className="absolute right-5 bottom-5 left-5 sm:right-7 sm:bottom-6 sm:left-7">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-200">
            <Leaf className="h-3.5 w-3.5" />
            7 Hill Tracts Regions
          </div>
          <h2 className="font-display mt-0.5 text-2xl font-extrabold sm:text-3xl">
            Explore Bandarban by Upazila
          </h2>
          <p className="mt-1 hidden max-w-2xl text-xs text-emerald-50/90 sm:block sm:text-sm">
            Tap any upazila to filter its waterfalls, peaks, lakes, and remote trails.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {UPAZILA_GUIDES.map((u) => {
          const areaPlaces = places.filter((p) => p.area === u.name);
          const previewImages = areaPlaces.slice(0, 3);

          return (
            <div
              key={u.name}
              onClick={() => onSelectUpazila(u.name)}
              className="card-perf group flex cursor-pointer flex-col overflow-hidden rounded-[22px] bg-[#fcfefd] shadow-[0_4px_20px_-6px_rgba(11,46,34,0.10)] ring-1 ring-[#0b2e22]/8 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:ring-emerald-700/25 active:scale-[0.99]"
            >
              {/* Photo Collage Header using 440px WebP Thumbs */}
              <div className="relative grid h-38 grid-cols-3 gap-0.5 bg-[#dce6df]">
                {previewImages.map((p) => (
                  <img
                    key={p.id}
                    src={`/images/thumbs/${p.id}.webp`}
                    alt={p.name}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover md:transition-transform md:duration-500 md:group-hover:scale-105"
                  />
                ))}
                <div
                  className={`absolute inset-0 bg-gradient-to-t ${u.accentColor} opacity-60 mix-blend-multiply`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071f17]/92 via-[#071f17]/20 to-transparent" />
                <div className="absolute right-3.5 bottom-3 left-3.5 flex items-end justify-between text-white">
                  <div>
                    <span className="text-[10.5px] font-semibold uppercase tracking-wider text-emerald-200">
                      {u.nickname}
                    </span>
                    <h3 className="font-display text-lg font-extrabold leading-tight">
                      {u.name}{' '}
                      <span className="text-sm font-medium text-emerald-100/90">
                        ({u.bnName})
                      </span>
                    </h3>
                  </div>
                  <span className="rounded-full bg-white/20 px-2.5 py-1 text-xs font-bold backdrop-blur-md">
                    {areaPlaces.length} spots
                  </span>
                </div>
              </div>

              {/* Body */}
              <div className="flex flex-1 flex-col justify-between space-y-3 p-4">
                <div className="space-y-2.5">
                  <p className="text-[13px] leading-relaxed text-[#42594e]">
                    {u.summary}
                  </p>
                  <div className="rounded-xl bg-[#f3f7f4] p-2.5 text-xs text-[#314a3e] ring-1 ring-[#0b2e22]/6">
                    <span className="font-bold text-[#0b2e22]">Route:</span> {u.gateway}
                  </div>
                  <div className="flex items-start gap-1.5 text-[11px] text-amber-900">
                    <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                    <span>{u.permitNote}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[#e5ede8] pt-3">
                  <div className="flex flex-wrap gap-1">
                    {u.bestFor.slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-[#e9f3ec] px-2.5 py-0.5 text-[10px] font-semibold text-[#144533]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1b6b4b] transition group-hover:translate-x-0.5">
                    <MapPin className="h-3.5 w-3.5" />
                    Explore
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
