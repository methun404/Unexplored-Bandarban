import {
  Suspense,
  lazy,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ArrowUp,
  Bookmark,
  CheckCircle2,
  Compass,
  Download,
  Droplets,
  Leaf,
  Map as MapIcon,
  MapPin,
  Mountain,
  Search,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Trees,
  Waves,
  WifiOff,
  X,
} from 'lucide-react';
import { PLACES } from './data/places';
import { useLocalStorage, usePwaInstall } from './hooks/useLocalStorage';
import { getDeviceProfile } from './utils/perf';
import type { Place, PlaceCategory, Upazila } from './types/place';
import { PlaceCard } from './components/PlaceCard';
import { SplashScreen } from './components/SplashScreen';

const PlaceDetailSheet = lazy(() => import('./components/PlaceDetailSheet'));
const UpazilasView = lazy(() => import('./components/UpazilasView'));
const TourGuideView = lazy(() => import('./components/TourGuideView'));

type Tab = 'explore' | 'upazilas' | 'saved' | 'guide';
type Mood = 'all' | 'cascades' | 'peaks' | 'waters' | 'easy' | 'added';

const UPAZILAS: Array<'All' | Upazila> = [
  'All',
  'Thanchi',
  'Ruma',
  'Bandarban Sadar',
  'Alikadam',
  'Rowangchhari',
  'Lama',
  'Naikhongchhari',
];

const CATEGORIES: Array<'All' | PlaceCategory> = [
  'All',
  'Waterfall',
  'Mountain',
  'Viewpoint',
  'Village',
  'Lake',
  'River',
  'Stream',
  'Khum',
  'Temple',
  'Cave',
  'Tunnel',
  'Forest',
  'Tourist Spot',
];

const SPOTLIGHT_IDS = [4, 5, 24, 59, 80, 68];

// Precompute flat search index once at startup for zero-lag filtering on slow CPUs
const SEARCH_INDEX = new Map<number, string>(
  PLACES.map((p) => [
    p.id,
    `${p.name} ${p.bnName} ${p.area} ${p.category} ${p.tagline} ${p.highlights.join(' ')}`.toLowerCase(),
  ])
);

const AREA_COUNTS: Record<string, number> = PLACES.reduce(
  (acc, p) => {
    acc[p.area] = (acc[p.area] || 0) + 1;
    return acc;
  },
  { All: PLACES.length } as Record<string, number>
);

const SPOTLIGHT_PLACES = SPOTLIGHT_IDS.map((id) =>
  PLACES.find((p) => p.id === id)
).filter(Boolean) as Place[];

export default function App() {
  const device = useMemo(() => getDeviceProfile(), []);
  const pageStep = device.pageSize;

  const [activeTab, setActiveTab] = useState<Tab>('explore');
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);

  const [mood, setMood] = useState<Mood>('all');
  const [selectedArea, setSelectedArea] = useState<'All' | Upazila>('All');
  const [selectedCategory, setSelectedCategory] = useState<'All' | PlaceCategory>('All');
  const [showFilters, setShowFilters] = useState(false);
  const [visibleCount, setVisibleCount] = useState(pageStep);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [showSplash, setShowSplash] = useState(true);
  const handleSplashDone = useCallback(() => setShowSplash(false), []);

  const [savedIds, setSavedIds] = useLocalStorage<number[]>('bandarban-saved-v1', []);
  const [visitedIds, setVisitedIds] = useLocalStorage<number[]>('bandarban-visited-v1', []);
  const [savedFilter, setSavedFilter] = useState<'saved' | 'visited'>('saved');

  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);
  const visitedSet = useMemo(() => new Set(visitedIds), [visitedIds]);

  const { canInstall, promptInstall } = usePwaInstall();
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        setShowScrollTop(window.scrollY > 560);
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleSave = useCallback(
    (id: number) => {
      setSavedIds((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );
    },
    [setSavedIds]
  );

  const toggleVisited = useCallback(
    (id: number) => {
      setVisitedIds((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );
    },
    [setVisitedIds]
  );

  const handleSelectPlace = useCallback((place: Place) => {
    setSelectedPlace(place);
  }, []);

  const filteredPlaces = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return PLACES.filter((place) => {
      if (selectedArea !== 'All' && place.area !== selectedArea) return false;
      if (selectedCategory !== 'All' && place.category !== selectedCategory) return false;

      if (mood === 'cascades' && place.category !== 'Waterfall' && place.category !== 'Khum')
        return false;
      if (mood === 'peaks' && place.category !== 'Mountain' && place.category !== 'Viewpoint')
        return false;
      if (
        mood === 'waters' &&
        place.category !== 'Lake' &&
        place.category !== 'River' &&
        place.category !== 'Stream'
      )
        return false;
      if (mood === 'easy' && place.difficulty !== 'Easy') return false;
      if (mood === 'added' && !place.isNewAddition) return false;

      if (!q) return true;
      return (SEARCH_INDEX.get(place.id) || '').includes(q);
    });
  }, [deferredSearch, mood, selectedArea, selectedCategory]);

  useEffect(() => {
    setVisibleCount(pageStep);
  }, [deferredSearch, mood, selectedArea, selectedCategory, pageStep]);

  useEffect(() => {
    if (activeTab !== 'explore') return;
    const node = sentinelRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) =>
            prev < filteredPlaces.length ? prev + pageStep : prev
          );
        }
      },
      { rootMargin: '360px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [activeTab, filteredPlaces.length, pageStep]);

  const visiblePlaces = useMemo(
    () => filteredPlaces.slice(0, visibleCount),
    [filteredPlaces, visibleCount]
  );

  const savedPlaces = useMemo(
    () =>
      PLACES.filter((p) =>
        savedFilter === 'saved' ? savedSet.has(p.id) : visitedSet.has(p.id)
      ),
    [savedSet, visitedSet, savedFilter]
  );

  const isDefaultExplore =
    !search && mood === 'all' && selectedArea === 'All' && selectedCategory === 'All';

  const resetFilters = useCallback(() => {
    setSearch('');
    setMood('all');
    setSelectedArea('All');
    setSelectedCategory('All');
  }, []);

  const openSurprisePlace = useCallback(() => {
    const pool = filteredPlaces.length > 0 ? filteredPlaces : PLACES;
    const random = pool[Math.floor(Math.random() * pool.length)];
    if (random) setSelectedPlace(random);
  }, [filteredPlaces]);

  const handleSelectUpazilaFromGuide = useCallback((area: Upazila) => {
    setSelectedArea(area);
    setSelectedCategory('All');
    setMood('all');
    setActiveTab('explore');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const activeListForModal = activeTab === 'saved' ? savedPlaces : filteredPlaces;
  const currentModalIdx = selectedPlace
    ? activeListForModal.findIndex((p) => p.id === selectedPlace.id)
    : -1;

  const activeFilterCount =
    (selectedArea !== 'All' ? 1 : 0) + (selectedCategory !== 'All' ? 1 : 0);

  return (
    <div className="min-h-dvh pb-24 text-[#11221b] md:pb-12">
      {showSplash && (
        <SplashScreen
          lowEnd={device.isLowEnd || device.isSlowNet}
          onDone={handleSplashDone}
        />
      )}

      {/* Lightweight GPU-Friendly Top Header */}
      <header className="sticky top-0 z-40 border-b border-[#0b2e22]/8 bg-[#f3f7f4]/96 pt-safe">
        <div className="mx-auto flex h-13 max-w-7xl items-center justify-between gap-3 px-4 sm:h-15 sm:px-6">
          <button
            type="button"
            onClick={() => {
              setActiveTab('explore');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2 text-left"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#1b6b4b] to-[#0b2e22] text-emerald-100 shadow-xs">
              <Trees className="h-4 w-4" />
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-[16px] font-extrabold tracking-tight text-[#0b2e22] sm:text-lg">
                Bandarban
              </span>
              <span className="text-[11px] font-semibold text-[#1b6b4b]">
                Unexplored
              </span>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 rounded-full bg-[#e6efe9] p-1 md:flex">
            {(
              [
                { id: 'explore', label: 'Explore', icon: Compass },
                { id: 'upazilas', label: 'Upazilas', icon: MapIcon },
                {
                  id: 'saved',
                  label: `Saved (${savedIds.length})`,
                  icon: Bookmark,
                },
                { id: 'guide', label: 'Guide', icon: MapPin },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  activeTab === id
                    ? 'bg-[#11382a] text-white shadow-xs'
                    : 'text-[#3c594b] hover:bg-white/70 hover:text-[#0b2e22]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </nav>

          {/* Right Quick Actions */}
          <div className="flex shrink-0 items-center gap-2">
            {!isOnline && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-900">
                <WifiOff className="h-3 w-3 text-amber-700" />
                <span>Offline</span>
              </span>
            )}

            {visitedIds.length > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#e6efe9] px-2.5 py-1 text-[11px] font-bold text-[#144533]">
                <CheckCircle2 className="h-3 w-3 text-[#1b6b4b]" />
                {visitedIds.length}/107
              </span>
            )}

            {canInstall && (
              <button
                type="button"
                onClick={promptInstall}
                className="inline-flex items-center gap-1 rounded-full bg-[#11382a] px-3 py-1.5 text-[11px] font-bold text-white shadow-xs transition hover:bg-[#1b6b4b] active:scale-95"
              >
                <Download className="h-3 w-3" />
                <span>Install</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-3.5 pt-3 sm:px-6 sm:pt-5">
        {activeTab === 'explore' && (
          <div className="space-y-4">
            {/* Scenic Mountain Hero with Responsive WebP & Frosted Search */}
            <section className="relative overflow-hidden rounded-[26px] bg-[#0d2d21] p-4 shadow-md sm:p-7">
              <picture className="pointer-events-none absolute inset-0 h-full w-full">
                <source media="(min-width: 640px)" srcSet="/images/hero-bandarban.webp" />
                <img
                  src="/images/hero-bandarban-sm.webp"
                  alt="Bandarban misty green mountain hills"
                  fetchPriority="high"
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover object-[50%_38%]"
                />
              </picture>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061811]/90 via-[#061811]/45 to-[#061811]/25" />

              <div className="relative z-10 flex flex-col justify-between gap-4 sm:gap-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#061811]/55 px-2.5 py-1 text-[11px] font-semibold text-emerald-100 ring-1 ring-white/20">
                    <MapPin className="h-3 w-3 text-emerald-300" />
                    Bandarban • 7 Upazilas
                  </span>

                  <button
                    type="button"
                    onClick={openSurprisePlace}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#061811]/55 px-3 py-1 text-[11px] font-semibold text-white ring-1 ring-white/25 transition hover:bg-[#061811]/75 active:scale-95 sm:text-xs"
                  >
                    <Shuffle className="h-3 w-3" />
                    Surprise Me
                  </button>
                </div>

                <div className="max-w-xl">
                  <h2 className="font-display text-[23px] font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
                    Wild Hills &amp; Hidden Khums
                  </h2>
                  <p className="mt-1 text-xs text-emerald-50/90 sm:text-sm">
                    107 waterfalls, peaks, lakes, caves &amp; villages across Bandarban.
                  </p>
                </div>

                {/* Translucent Search Bar inside Hero (no costly GPU backdrop-blur on 2GB RAM) */}
                <div className="flex items-center gap-2 rounded-2xl bg-[#071f17]/65 p-1.5 ring-1 ring-white/30 transition focus-within:bg-[#071f17]/80 focus-within:ring-white/50 sm:max-w-2xl">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-white/85" />
                    <input
                      type="search"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search waterfalls, peaks, Thanchi..."
                      className="w-full rounded-xl bg-transparent py-2 pr-8 pl-9 text-[13.5px] font-medium text-white placeholder:text-white/75 focus:outline-none sm:text-sm"
                    />
                    {search && (
                      <button
                        type="button"
                        onClick={() => setSearch('')}
                        aria-label="Clear search"
                        className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-full p-1 text-white/80 hover:bg-white/20 hover:text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowFilters((v) => !v)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition active:scale-95 ${
                      showFilters || activeFilterCount > 0
                        ? 'bg-emerald-300 text-[#071f17] shadow-xs'
                        : 'bg-white/20 text-white ring-1 ring-white/25 hover:bg-white/30'
                    }`}
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Filter</span>
                    {activeFilterCount > 0 && (
                      <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#071f17] px-1 text-[10px] font-extrabold text-white">
                        {activeFilterCount}
                      </span>
                    )}
                  </button>
                </div>
              </div>
            </section>

            {/* Single-Row Mood Filter Pills */}
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pt-0.5">
              {(
                [
                  { id: 'all', label: 'All (107)', icon: Compass },
                  { id: 'cascades', label: 'Waterfalls', icon: Droplets },
                  { id: 'peaks', label: 'Peaks', icon: Mountain },
                  { id: 'waters', label: 'Lakes & Rivers', icon: Waves },
                  { id: 'easy', label: 'Easy Spots', icon: Leaf },
                  { id: 'added', label: 'Added (28)', icon: Sparkles },
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const active = mood === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setMood(id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition active:scale-95 ${
                      active
                        ? 'bg-[#11382a] text-white shadow-xs'
                        : 'bg-white text-[#355245] ring-1 ring-[#0b2e22]/10 hover:bg-[#eaf2ed]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Collapsible Upazila & Category Filter Panel */}
            {(showFilters || activeFilterCount > 0) && (
              <div className="space-y-2.5 rounded-2xl bg-white p-3.5 shadow-xs ring-1 ring-[#0b2e22]/8">
                <div>
                  <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5a7367]">
                    Upazila
                  </div>
                  <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
                    {UPAZILAS.map((area) => {
                      const active = selectedArea === area;
                      return (
                        <button
                          key={area}
                          type="button"
                          onClick={() => setSelectedArea(area)}
                          className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
                            active
                              ? 'bg-[#1b6b4b] text-white'
                              : 'bg-[#f3f7f4] text-[#355245] hover:bg-[#e5efe8]'
                          }`}
                        >
                          {area} ({AREA_COUNTS[area] ?? 0})
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5a7367]">
                    Category
                  </div>
                  <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
                    {CATEGORIES.map((cat) => {
                      const active = selectedCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setSelectedCategory(cat)}
                          className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
                            active
                              ? 'bg-[#1b6b4b] text-white'
                              : 'bg-[#f3f7f4] text-[#355245] hover:bg-[#e5efe8]'
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Iconic Expeditions Spotlight (Aligned with page margins; 6-col grid on desktop) */}
            {isDefaultExplore && (
              <section className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-[#0b2e22] sm:text-base">
                    Iconic Expeditions
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('upazilas')}
                    className="text-xs font-semibold text-[#1b6b4b] hover:underline"
                  >
                    7 Upazilas →
                  </button>
                </div>
                <div className="no-scrollbar flex snap-x snap-mandatory gap-2.5 overflow-x-auto pb-1 sm:gap-3 lg:grid lg:grid-cols-6 lg:overflow-visible lg:pb-0">
                  {SPOTLIGHT_PLACES.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedPlace(p)}
                      className="group relative h-28 w-44 shrink-0 snap-start overflow-hidden rounded-2xl bg-[#dce6df] text-left shadow-xs ring-1 ring-[#0b2e22]/10 transition active:scale-[0.98] sm:h-34 sm:w-56 lg:h-36 lg:w-full"
                    >
                      <img
                        src={`/images/thumbs/${p.id}.webp`}
                        alt={p.name}
                        width={440}
                        height={275}
                        loading="eager"
                        decoding="async"
                        className="h-full w-full object-cover md:transition-transform md:duration-500 md:group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#061811]/88 via-[#061811]/20 to-transparent" />
                      <div className="absolute right-2.5 bottom-2 left-2.5 text-white">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-200">
                          {p.area}
                        </span>
                        <div className="font-display truncate text-sm font-bold">
                          {p.name}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Results Counter */}
            <div className="flex items-center justify-between text-xs text-[#4b675a]">
              <p>
                Showing{' '}
                <strong className="text-[#0b2e22]">{visiblePlaces.length}</strong> of{' '}
                <strong className="text-[#0b2e22]">{filteredPlaces.length}</strong> places
                {selectedArea !== 'All' ? ` in ${selectedArea}` : ''}
                {selectedCategory !== 'All' ? ` • ${selectedCategory}` : ''}
              </p>

              {!isDefaultExplore && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="font-bold text-[#1b6b4b] hover:underline"
                >
                  Reset
                </button>
              )}
            </div>

            {/* Responsive Cards Grid */}
            {visiblePlaces.length > 0 ? (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {visiblePlaces.map((place, idx) => (
                    <PlaceCard
                      key={place.id}
                      place={place}
                      priority={idx < 4}
                      isSaved={savedSet.has(place.id)}
                      isVisited={visitedSet.has(place.id)}
                      onToggleSave={toggleSave}
                      onToggleVisited={toggleVisited}
                      onSelect={handleSelectPlace}
                    />
                  ))}
                </div>

                {visibleCount < filteredPlaces.length && (
                  <div ref={sentinelRef} className="flex justify-center pt-2 pb-4">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((prev) => prev + pageStep)}
                      className="rounded-full bg-[#11382a] px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#1b6b4b] active:scale-95"
                    >
                      Load More ({filteredPlaces.length - visibleCount} remaining)
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-[22px] bg-white p-10 text-center shadow-xs ring-1 ring-[#0b2e22]/8">
                <p className="font-display text-base font-bold text-[#0b2e22]">
                  No spots matched your filter
                </p>
                <p className="mt-1 text-xs text-[#5a7367]">
                  Try clearing your search or switching back to &ldquo;All (107)&rdquo;.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-4 rounded-full bg-[#11382a] px-5 py-2 text-xs font-bold text-white hover:bg-[#1b6b4b]"
                >
                  Show All 107 Places
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'upazilas' && (
          <Suspense
            fallback={
              <div className="h-44 animate-pulse rounded-[24px] bg-[#e2ece6]" />
            }
          >
            <UpazilasView
              places={PLACES}
              onSelectUpazila={handleSelectUpazilaFromGuide}
            />
          </Suspense>
        )}

        {activeTab === 'saved' && (
          <section className="space-y-4">
            <div className="flex flex-col justify-between gap-3 rounded-[22px] bg-white p-4 shadow-xs ring-1 ring-[#0b2e22]/8 sm:flex-row sm:items-center sm:p-5">
              <div>
                <h2 className="font-display text-lg font-extrabold text-[#0b2e22] sm:text-xl">
                  Your Bandarban Bucket List
                </h2>
                <p className="text-xs text-[#5a7367]">
                  Saved spots &amp; visited check-ins stay available offline.
                </p>
              </div>

              <div className="inline-flex rounded-full bg-[#edf3ef] p-1">
                <button
                  type="button"
                  onClick={() => setSavedFilter('saved')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    savedFilter === 'saved'
                      ? 'bg-[#11382a] text-white shadow-xs'
                      : 'text-[#42594e]'
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5 text-amber-400" />
                  Saved ({savedIds.length})
                </button>
                <button
                  type="button"
                  onClick={() => setSavedFilter('visited')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    savedFilter === 'visited'
                      ? 'bg-[#11382a] text-white shadow-xs'
                      : 'text-[#42594e]'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  Visited ({visitedIds.length})
                </button>
              </div>
            </div>

            {savedPlaces.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {savedPlaces.map((place, idx) => (
                  <PlaceCard
                    key={place.id}
                    place={place}
                    priority={idx < 4}
                    isSaved={savedSet.has(place.id)}
                    isVisited={visitedSet.has(place.id)}
                    onToggleSave={toggleSave}
                    onToggleVisited={toggleVisited}
                    onSelect={handleSelectPlace}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-[22px] bg-white p-10 text-center shadow-xs ring-1 ring-[#0b2e22]/8">
                <p className="font-display text-base font-bold text-[#0b2e22]">
                  {savedFilter === 'saved'
                    ? 'Your bucket list is empty'
                    : 'No visited places marked yet'}
                </p>
                <p className="mt-1 text-xs text-[#5a7367]">
                  Tap the bookmark or checkmark icon on any spot to track your journey.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('explore')}
                  className="mt-4 rounded-full bg-[#11382a] px-5 py-2 text-xs font-bold text-white hover:bg-[#1b6b4b]"
                >
                  Browse All 107 Spots
                </button>
              </div>
            )}
          </section>
        )}

        {activeTab === 'guide' && (
          <Suspense
            fallback={
              <div className="h-44 animate-pulse rounded-[24px] bg-[#e2ece6]" />
            }
          >
            <TourGuideView />
          </Suspense>
        )}
      </main>

      {/* Floating Back-to-Top Pill */}
      {showScrollTop && (
        <button
          type="button"
          aria-label="Scroll to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed right-4 bottom-20 z-30 flex h-10 w-10 items-center justify-center rounded-full bg-[#11382a]/95 text-white shadow-lg transition hover:bg-[#11382a] active:scale-90 md:bottom-6"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}

      {/* Lightweight GPU-Friendly Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#0b2e22]/10 bg-[#f3f7f4]/96 pb-safe md:hidden"
      >
        <div className="grid grid-cols-4">
          {(
            [
              { id: 'explore', label: 'Explore', icon: Compass },
              { id: 'upazilas', label: 'Upazilas', icon: MapIcon },
              {
                id: 'saved',
                label: 'Saved',
                icon: Bookmark,
                badge: savedIds.length,
              },
              { id: 'guide', label: 'Guide', icon: MapPin },
            ] as Array<{
              id: Tab;
              label: string;
              icon: typeof Compass;
              badge?: number;
            }>
          ).map(({ id, label, icon: Icon, badge }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setActiveTab(id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`relative flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-bold transition ${
                  active ? 'text-[#0b2e22]' : 'text-[#5e786c]'
                }`}
              >
                <div
                  className={`relative flex h-7 w-12 items-center justify-center rounded-full transition ${
                    active ? 'bg-[#dcebe1] text-[#0b2e22]' : ''
                  }`}
                >
                  <Icon className={`h-4.5 w-4.5 ${active ? 'stroke-[2.4]' : ''}`} />
                  {badge !== undefined && badge > 0 && (
                    <span className="absolute -top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-400 px-1 text-[9px] font-extrabold text-[#0b2e22] ring-2 ring-[#f3f7f4]">
                      {badge}
                    </span>
                  )}
                </div>
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Lazy-Loaded Place Detail Sheet */}
      {selectedPlace && (
        <Suspense fallback={null}>
          <PlaceDetailSheet
            place={selectedPlace}
            isSaved={savedSet.has(selectedPlace.id)}
            isVisited={visitedSet.has(selectedPlace.id)}
            hasPrev={currentModalIdx > 0}
            hasNext={currentModalIdx >= 0 && currentModalIdx < activeListForModal.length - 1}
            onPrev={() => {
              if (currentModalIdx > 0) setSelectedPlace(activeListForModal[currentModalIdx - 1]);
            }}
            onNext={() => {
              if (currentModalIdx >= 0 && currentModalIdx < activeListForModal.length - 1) {
                setSelectedPlace(activeListForModal[currentModalIdx + 1]);
              }
            }}
            onClose={() => setSelectedPlace(null)}
            onToggleSave={toggleSave}
            onToggleVisited={toggleVisited}
            onFilterByArea={(area) => {
              setSelectedArea(area);
              setMood('all');
              setActiveTab('explore');
            }}
          />
        </Suspense>
      )}
    </div>
  );
}
