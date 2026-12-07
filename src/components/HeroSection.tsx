import React from 'react';
import {
  ArrowRight,
  Banknote,
  Lock,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { Product } from '../types';
import { formatPKR } from '../data/pakistan';
import { useStore } from '../context/StoreContext';

interface HeroSectionProps {
  featuredProduct: Product;
  onExploreCatalog: () => void;
  onSelectCategory: (cat: string) => void;
  onOpenProduct: (slug: string) => void;
}

const QUICK_COLLECTIONS = [
  { label: 'Full-Body Dolls', tag: '52 Items' },
  { label: 'Realistic Silicone & TPE', tag: '43 Items' },
  { label: 'Torso & Curves', tag: '38 Items' },
  { label: 'Pocket & Travel', tag: '20 Items' },
  { label: 'Vibrating & Interactive', tag: '12 Items' },
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  featuredProduct,
  onExploreCatalog,
  onSelectCategory,
  onOpenProduct,
}) => {
  const { discreetMode, addToCart } = useStore();

  return (
    <section className="relative overflow-hidden border-b border-white/5">
      {/* Ambient background glow */}
      <div className="pointer-events-none absolute -top-36 -left-32 w-[420px] sm:w-[500px] h-[420px] sm:h-[500px] rounded-full bg-rose-600/15 blur-[130px]" />
      <div className="pointer-events-none absolute -bottom-40 right-0 w-[380px] sm:w-[460px] h-[380px] sm:h-[460px] rounded-full bg-purple-700/10 blur-[140px]" />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-7 sm:py-10 lg:py-14 grid lg:grid-cols-12 gap-7 lg:gap-12 items-center">
        {/* Left Editorial Copy */}
        <div className="lg:col-span-7 space-y-4 sm:space-y-6 animate-fade-up">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-400/25 text-rose-200 text-[11px] sm:text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span>Pakistan’s Discreet Wellness Store • 183 Products</span>
          </div>

          <h1 className="font-serif-display text-[2.15rem] sm:text-5xl lg:text-6xl font-bold leading-[1.06] tracking-tight text-white">
            Modern Luxury,{' '}
            <span className="velvet-gradient-text italic font-semibold">
              Delivered Privately
            </span>{' '}
            Across Pakistan.
          </h1>

          <p className="text-zinc-300/90 text-sm sm:text-lg max-w-2xl leading-relaxed">
            Medical-grade silicone &amp; lifelike TPE companions, vibrating essentials, and travel
            collections starting from <span className="text-rose-300 font-semibold">Rs. 1,299</span>.
            Ships in a <span className="text-white font-semibold">100% plain unmarked box</span>{' '}
            across Pakistan (50% advance confirms COD dispatch).
          </p>

          <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
            <button
              onClick={onExploreCatalog}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white font-semibold text-sm shadow-xl shadow-rose-950/60 transition-all active:scale-[0.98] cursor-pointer"
            >
              <span>Browse All 183 Products</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-2 sm:flex gap-2.5">
              <button
                onClick={() => onSelectCategory('Full-Body Dolls')}
                className="px-4 py-3 sm:py-3.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 font-medium text-xs sm:text-sm transition-all active:scale-[0.98] cursor-pointer text-center"
              >
                Full-Body Dolls
              </button>

              <button
                onClick={() => onSelectCategory('Vibrating & Interactive')}
                className="px-4 py-3 sm:py-3.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 font-medium text-xs sm:text-sm transition-all active:scale-[0.98] cursor-pointer text-center"
              >
                Vibrating &amp; Heating
              </button>
            </div>
          </div>

          {/* 4 Pakistan Trust Pillars */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 pt-2">
            <div className="p-3 sm:p-3.5 rounded-2xl bg-white/[0.03] border border-white/8">
              <Lock className="w-4 h-4 text-rose-400 mb-1" />
              <p className="text-xs font-semibold text-white">Unmarked Box</p>
              <p className="text-[10px] sm:text-[11px] text-zinc-400">Zero labels outside</p>
            </div>
            <div className="p-3 sm:p-3.5 rounded-2xl bg-white/[0.03] border border-white/8">
              <Banknote className="w-4 h-4 text-emerald-400 mb-1" />
              <p className="text-xs font-semibold text-white">50/50 COD Policy</p>
              <p className="text-[10px] sm:text-[11px] text-zinc-400">50% advance, 50% rider</p>
            </div>
            <div className="p-3 sm:p-3.5 rounded-2xl bg-white/[0.03] border border-white/8">
              <Truck className="w-4 h-4 text-sky-400 mb-1" />
              <p className="text-xs font-semibold text-white">24–72 Hr Shipping</p>
              <p className="text-[10px] sm:text-[11px] text-zinc-400">Same-day LHR/KHI/ISB</p>
            </div>
            <div className="p-3 sm:p-3.5 rounded-2xl bg-white/[0.03] border border-white/8">
              <ShieldCheck className="w-4 h-4 text-amber-400 mb-1" />
              <p className="text-xs font-semibold text-white">Body-Safe TPE</p>
              <p className="text-[10px] sm:text-[11px] text-zinc-400">Sealed &amp; sanitized</p>
            </div>
          </div>

          {/* Swipeable Mobile Quick Collections */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar snap-x snap-mandatory pt-1 lg:hidden">
            {QUICK_COLLECTIONS.map((col) => (
              <button
                key={col.label}
                onClick={() => onSelectCategory(col.label)}
                className="snap-start shrink-0 px-3.5 py-2 rounded-2xl bg-[#14111b] border border-white/10 text-left active:scale-95 transition-transform"
              >
                <p className="text-xs font-semibold text-white">{col.label}</p>
                <p className="text-[10px] text-rose-300">{col.tag}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Right Featured Showcase Card */}
        <div className="lg:col-span-5 animate-fade-up">
          <div className="relative rounded-3xl p-3.5 sm:p-5 bg-gradient-to-b from-white/[0.07] to-white/[0.02] border border-white/10 shadow-2xl">
            <div className="flex items-center justify-between mb-2.5 sm:mb-3">
              <span className="px-2.5 py-1 rounded-full bg-rose-500/20 border border-rose-400/30 text-[10px] sm:text-[11px] font-semibold text-rose-200">
                Top Rated in Pakistan
              </span>
              <span className="text-[11px] sm:text-xs text-emerald-400 font-medium">
                In Stock • COD Ready
              </span>
            </div>

            <div
              onClick={() => onOpenProduct(featuredProduct.slug)}
              className="relative aspect-[16/10] sm:aspect-[4/3] rounded-2xl overflow-hidden bg-[#14111b] cursor-pointer group"
            >
              <img
                src={featuredProduct.image}
                alt={featuredProduct.title}
                className={`w-full h-full object-cover group-hover:scale-105 transition-all duration-500 ${
                  discreetMode ? 'blur-2xl scale-110 opacity-70' : ''
                }`}
              />
              {discreetMode && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 text-center px-4">
                  <Lock className="w-6 h-6 text-amber-300 mb-1.5" />
                  <span className="text-xs font-medium text-amber-100">
                    Privacy Blur Active
                  </span>
                </div>
              )}
              <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md text-[10px] sm:text-[11px] text-white border border-white/10">
                {featuredProduct.category}
              </div>
            </div>

            <div className="mt-3.5 space-y-2.5">
              <h2
                onClick={() => onOpenProduct(featuredProduct.slug)}
                className="font-semibold text-sm sm:text-lg text-white line-clamp-1 cursor-pointer hover:text-rose-300 transition-colors"
              >
                {discreetMode ? `Premium Wellness Edition #${featuredProduct.id}` : featuredProduct.title}
              </h2>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-lg sm:text-xl font-bold text-white">
                      {formatPKR(featuredProduct.price)}
                    </span>
                    <span className="text-xs text-zinc-500 line-through">
                      {formatPKR(featuredProduct.oldPrice)}
                    </span>
                  </div>
                  <p className="text-[10px] sm:text-[11px] text-zinc-400">
                    Free discreet shipping eligible
                  </p>
                </div>
                <button
                  onClick={() => addToCart(featuredProduct)}
                  className="px-4 py-2.5 rounded-xl bg-white text-black hover:bg-rose-100 font-semibold text-xs sm:text-sm transition-all active:scale-95 cursor-pointer shrink-0"
                >
                  Add to Bag
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
