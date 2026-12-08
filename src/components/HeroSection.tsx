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
  totalCount: number;
  onExploreCatalog: () => void;
  onSelectCategory: (cat: string) => void;
  onOpenProduct: (slug: string) => void;
  onGoCheckout: () => void;
}

const QUICK_COLLECTIONS = [
  { label: 'Delay Pills', tag: 'From Rs. 999' },
  { label: 'Delay Spray', tag: 'From Rs. 999' },
  { label: 'Royal Honey', tag: 'From Rs. 1,099' },
  { label: 'Perfumes', tag: 'From Rs. 1,199' },
  { label: 'Full-Body Dolls', tag: 'From Rs. 5,499' },
  { label: 'Vibrating & Interactive', tag: 'Popular' },
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  featuredProduct,
  totalCount,
  onExploreCatalog,
  onSelectCategory,
  onOpenProduct,
  onGoCheckout,
}) => {
  const { discreetMode, addToCart } = useStore();

  return (
    <section className="relative overflow-hidden border-b border-white/5 hero-glow">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-10 lg:py-14 grid lg:grid-cols-12 gap-6 lg:gap-12 items-center">
        {/* Left Editorial Copy */}
        <div className="lg:col-span-7 space-y-4 sm:space-y-5 animate-fade-up">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 text-[11px] sm:text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Free Cash Delivery All Pakistan • Prices Rs. 999 – 8,799</span>
          </div>

          <h1 className="font-serif-display text-[2.1rem] sm:text-5xl lg:text-6xl font-bold leading-[1.06] tracking-tight text-white">
            100% Private Delivery,{' '}
            <span className="velvet-gradient-text italic font-semibold">
              Free Cash on Delivery
            </span>{' '}
            in Pakistan.
          </h1>

          <p className="text-zinc-300 text-sm sm:text-lg max-w-2xl leading-relaxed">
            Shop imported wellness &amp; intimate products with{' '}
            <strong className="text-emerald-300">Free Cash on Delivery</strong> across all of
            Pakistan. Every parcel ships fast in a{' '}
            <strong className="text-white">100% plain private box</strong> with zero product names
            outside.
          </p>

          <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
            <button
              onClick={onExploreCatalog}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white font-semibold text-sm shadow-xl shadow-rose-950/60 transition-transform active:scale-[0.98] cursor-pointer"
            >
              <span>Shop All {totalCount} Products</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-2 sm:flex gap-2.5">
              <button
                onClick={() => onSelectCategory('Delay Pills')}
                className="px-4 py-3 sm:py-3.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 font-medium text-xs sm:text-sm active:scale-[0.98] cursor-pointer text-center"
              >
                Pills &amp; Sprays
              </button>

              <button
                onClick={() => onSelectCategory('Perfumes')}
                className="px-4 py-3 sm:py-3.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 font-medium text-xs sm:text-sm active:scale-[0.98] cursor-pointer text-center"
              >
                Perfumes &amp; Honey
              </button>
            </div>
          </div>

          {/* 4 Simple Pakistani Buyer Pillars */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 pt-1">
            <div className="p-3 rounded-2xl lush-card">
              <Truck className="w-4 h-4 text-emerald-400 mb-1" />
              <p className="text-xs font-semibold text-white">Free Delivery</p>
              <p className="text-[10px] sm:text-[11px] text-zinc-400">Rs. 0 charges all PK</p>
            </div>
            <div className="p-3 rounded-2xl lush-card">
              <Banknote className="w-4 h-4 text-amber-300 mb-1" />
              <p className="text-xs font-semibold text-white">Cash on Delivery</p>
              <p className="text-[10px] sm:text-[11px] text-zinc-400">Easy &amp; fast checkout</p>
            </div>
            <div className="p-3 rounded-2xl lush-card">
              <Lock className="w-4 h-4 text-rose-400 mb-1" />
              <p className="text-xs font-semibold text-white">Plain Private Box</p>
              <p className="text-[10px] sm:text-[11px] text-zinc-400">No product name outside</p>
            </div>
            <div className="p-3 rounded-2xl lush-card">
              <ShieldCheck className="w-4 h-4 text-sky-400 mb-1" />
              <p className="text-xs font-semibold text-white">24–72 Hr Shipping</p>
              <p className="text-[10px] sm:text-[11px] text-zinc-400">All 150+ PK cities</p>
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
          <div className="relative rounded-3xl p-3.5 sm:p-5 lush-highlight-ring shadow-2xl shadow-rose-950/50">
            <div className="flex items-center justify-between mb-2.5 sm:mb-3">
              <span className="px-3 py-1 rounded-full bg-gradient-to-r from-rose-500/25 to-amber-500/20 border border-rose-300/35 text-[10px] sm:text-[11px] font-semibold text-amber-200">
                Top Selling in Pakistan
              </span>
              <span className="text-[11px] sm:text-xs text-emerald-400 font-semibold">
                Free Delivery
              </span>
            </div>

            <div
              onClick={() => onOpenProduct(featuredProduct.slug)}
              className="relative aspect-[16/10] sm:aspect-[4/3] rounded-2xl overflow-hidden bg-[#1e122b] cursor-pointer group"
            >
              <img
                src={featuredProduct.image}
                alt={featuredProduct.title}
                className={`w-full h-full object-cover md:group-hover:scale-105 transition-transform duration-300 ${
                  discreetMode ? 'blur-xl scale-105 opacity-70' : ''
                }`}
              />
              {discreetMode && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/45 text-center px-4">
                  <Lock className="w-6 h-6 text-amber-300 mb-1.5" />
                  <span className="text-xs font-medium text-amber-100">Privacy Blur ON</span>
                </div>
              )}
              <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/75 text-[10px] sm:text-[11px] text-white border border-white/10">
                {featuredProduct.category}
              </div>
            </div>

            <div className="mt-3.5 space-y-2.5">
              <h2
                onClick={() => onOpenProduct(featuredProduct.slug)}
                className="font-semibold text-sm sm:text-lg text-white line-clamp-1 cursor-pointer hover:text-rose-300"
              >
                {discreetMode ? `Private Wellness Parcel #${featuredProduct.id}` : featuredProduct.title}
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
                  <p className="text-[10px] sm:text-[11px] text-emerald-300">
                    Free Delivery on Cash • All Pakistan
                  </p>
                </div>
                <button
                  onClick={() => {
                    addToCart(featuredProduct);
                    onGoCheckout();
                  }}
                  className="px-4 sm:px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 via-pink-500 to-amber-400 hover:brightness-110 text-white font-bold text-xs sm:text-sm shadow-lg shadow-rose-950/50 active:scale-95 transition-transform cursor-pointer shrink-0"
                >
                  Order Now
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
