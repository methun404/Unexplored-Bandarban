import {
  CheckSquare,
  Compass,
  Mountain,
  ShieldAlert,
  Square,
  Sun,
  WifiOff,
} from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const PACKING_ITEMS = [
  'Original NID / Passport + 4–5 photocopies (mandatory at checkpoints)',
  'Good-grip trekking shoes / rubber sandals for slippery jhiri rocks',
  'Raincoat / poncho & dry-bag for electronics (monsoon & boat rides)',
  'Power bank (limited electricity in Remakri, Thuisapara, Passing Para)',
  'Oral saline, first-aid kit, blister tape & leech repellent / salt',
  'Headlamp / flashlight (essential for Ali’s Tunnel & mountain villages)',
  'Sufficient cash in BDT (no ATMs or mobile banking in remote paras)',
  'Offline maps & installed Bandarban Tour PWA for zero-signal trails',
];

const SAMPLE_ITINERARIES = [
  {
    title: '2–3 Days: Cloud Chaser & Family (Sadar)',
    badge: 'Easy • Minimal Permits',
    stops: [
      'Day 1: Golden Temple → Meghla Hanging Bridge → Nilachal Sunset',
      'Day 2: Milonchhari → Shoilo Propat → Chimbuk → Sairu → Nilgiri Clouds',
      'Day 3: Ram Jadi → Debotakhum Bamboo Rafting (Rowangchhari) → Return',
    ],
  },
  {
    title: '3–4 Days: Boga Lake & Keokradong (Ruma)',
    badge: 'Moderate–Challenging',
    stops: [
      'Day 1: Bandarban → Ruma Bazar Permit → Chander Gari to Boga Lake',
      'Day 2: Chingri Waterfall → Darjeeling Para → Keokradong Summit Sunrise',
      'Day 3: Passing Para → Jadipai Waterfall → Return to Boga Lake / Ruma',
    ],
  },
  {
    title: '4–5 Days: Khums & Border Cascades (Thanchi)',
    badge: 'Challenging–Extreme',
    stops: [
      'Day 1: Bandarban → Dim Pahar / Toma Tungi → Thanchi Bazar Permit',
      'Day 2: Sangu Boat → Tindu → Boro Pathor → Remakri Falls',
      'Day 3: Nafakhum → Trek via Padma Jhiri to Thuisapara',
      'Day 4: Amiakhum, Velakhum & Shatbhai Khum → Return via Remakri',
    ],
  },
];

export default function TourGuideView() {
  const [checked, setChecked] = useLocalStorage<string[]>('bandarban-packing-v1', []);

  const toggleItem = (item: string) => {
    setChecked((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  return (
    <section className="space-y-5 sm:space-y-6">
      {/* Header Banner */}
      <div className="relative h-44 overflow-hidden rounded-[24px] bg-[#0d2d21] text-white shadow-md sm:h-52">
        <img
          src="/images/places/4.webp"
          alt="Nafakhum waterfall in Bandarban"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061811]/92 via-[#061811]/40 to-[#061811]/15" />
        <div className="absolute right-5 bottom-5 left-5 sm:right-7 sm:bottom-6 sm:left-7">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-200">
            <Compass className="h-3.5 w-3.5" />
            Field Handbook
          </div>
          <h2 className="font-display mt-0.5 text-2xl font-extrabold sm:text-3xl">
            Expedition &amp; Permit Guide
          </h2>
          <p className="mt-1 hidden max-w-2xl text-xs text-emerald-50/90 sm:block sm:text-sm">
            Checkpoint rules, best seasons, sample routes &amp; offline packing list.
          </p>
        </div>
      </div>

      {/* Season + Permit Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-[22px] bg-[#fcfefd] p-4 shadow-sm ring-1 ring-[#0b2e22]/8 sm:p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-800">
            <ShieldAlert className="h-4 w-4 text-amber-600" />
            Permits & Checkpoints
          </div>
          <p className="mt-2 text-[13px] leading-relaxed text-[#42594e]">
            Ruma, Thanchi, Rowangchhari, and deep Alikadam routes require NID/Passport
            registration at Police/Army/BGB camps. Hire a registered local guide from
            the upazila guide association and check current open-trail advisories.
          </p>
        </div>

        <div className="rounded-[22px] bg-[#fcfefd] p-4 shadow-sm ring-1 ring-[#0b2e22]/8 sm:p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#144533]">
            <Sun className="h-4 w-4 text-[#d9822b]" />
            Best Seasons
          </div>
          <p className="mt-2 text-[13px] leading-relaxed text-[#42594e]">
            <strong>Monsoon (Jul – Sep):</strong> Peak roaring waterfalls (Baklai,
            Jadipai, Damtua, Tinap Saitar).
            <br />
            <strong>Post-Monsoon & Winter (Oct – Feb):</strong> Best for cloud seas,
            Keokradong, Saka Haphong, Boga Lake, and turquoise khums.
          </p>
        </div>

        <div className="rounded-[22px] bg-[#fcfefd] p-4 shadow-sm ring-1 ring-[#0b2e22]/8 sm:p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#144533]">
            <WifiOff className="h-4 w-4 text-[#1b6b4b]" />
            Zero-Signal Trail Mode
          </div>
          <p className="mt-2 text-[13px] leading-relaxed text-[#42594e]">
            Mobile network drops past Remakri, Boga Lake interior, and deep Alikadam.
            Install this PWA to your home screen before leaving town so all 107 spots,
            photos, routes, and your saved bucket list stay available offline!
          </p>
        </div>
      </div>

      {/* Itineraries */}
      <div className="space-y-3">
        <h3 className="font-display flex items-center gap-2 text-lg font-extrabold text-[#0b2e22]">
          <Mountain className="h-5 w-5 text-[#1b6b4b]" />
          Suggested Trail Plans
        </h3>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {SAMPLE_ITINERARIES.map((plan) => (
            <div
              key={plan.title}
              className="rounded-[22px] bg-[#fcfefd] p-4 shadow-sm ring-1 ring-[#0b2e22]/8 sm:p-5"
            >
              <span className="inline-block rounded-full bg-[#e9f3ec] px-2.5 py-0.5 text-[11px] font-bold text-[#144533]">
                {plan.badge}
              </span>
              <h4 className="font-display mt-2 text-base font-extrabold text-[#0b2e22]">
                {plan.title}
              </h4>
              <ul className="mt-3 space-y-2 text-[12.5px] leading-relaxed text-[#42594e]">
                {plan.stops.map((stop) => (
                  <li key={stop} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1b6b4b]" />
                    <span>{stop}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Packing Checklist */}
      <div className="rounded-[22px] bg-[#fcfefd] p-4 shadow-sm ring-1 ring-[#0b2e22]/8 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-extrabold text-[#0b2e22] sm:text-lg">
              Interactive Packing Checklist
            </h3>
            <p className="text-xs text-[#5a7367]">
              Tap items as you pack — saved offline ({checked.length}/
              {PACKING_ITEMS.length} ready)
            </p>
          </div>
          {checked.length > 0 && (
            <button
              type="button"
              onClick={() => setChecked([])}
              className="rounded-full bg-[#edf3ef] px-3 py-1 text-xs font-bold text-[#144533] hover:bg-[#e1ebe4]"
            >
              Reset
            </button>
          )}
        </div>

        <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {PACKING_ITEMS.map((item) => {
            const done = checked.includes(item);
            return (
              <button
                key={item}
                type="button"
                onClick={() => toggleItem(item)}
                className={`flex items-start gap-2.5 rounded-2xl p-3 text-left text-xs transition active:scale-[0.99] sm:text-[13px] ${
                  done
                    ? 'bg-[#e9f3ec] text-[#144533] ring-1 ring-[#1b6b4b]/25'
                    : 'bg-[#f3f7f4] text-[#213f32] hover:bg-[#e8f0eb]'
                }`}
              >
                {done ? (
                  <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#1b6b4b]" />
                ) : (
                  <Square className="mt-0.5 h-4 w-4 shrink-0 text-[#728c7f]" />
                )}
                <span className={done ? 'line-through opacity-75' : ''}>{item}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
