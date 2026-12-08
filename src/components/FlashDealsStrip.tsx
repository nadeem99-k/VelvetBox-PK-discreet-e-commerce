import React, { useMemo } from 'react';
import { Flame, Lock, ShoppingBag } from 'lucide-react';
import { Product } from '../types';
import { formatPKR } from '../data/pakistan';
import { useStore } from '../context/StoreContext';

interface FlashDealsStripProps {
  products: Product[];
  onOpenProduct: (slug: string) => void;
  onGoCheckout: () => void;
}

export const FlashDealsStrip: React.FC<FlashDealsStripProps> = ({
  products,
  onOpenProduct,
  onGoCheckout,
}) => {
  const { discreetMode, addToCart } = useStore();

  const deals = useMemo(() => {
    const picked: Product[] = [];
    const seenCats = new Set<string>();
    const sorted = [...products]
      .filter((p) => p.inStock !== false)
      .sort((a, b) => b.discountPercent - a.discountPercent);
    for (const p of sorted) {
      if (!seenCats.has(p.category)) {
        seenCats.add(p.category);
        picked.push(p);
      }
      if (picked.length >= 10) break;
    }
    return picked;
  }, [products]);

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 pt-8 pb-2 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-rose-500 to-amber-500 flex items-center justify-center text-white shadow">
            <Flame className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-serif-display text-xl sm:text-2xl font-bold text-white leading-none">
              Trending Flash Deals
            </h2>
            <p className="text-[11px] text-amber-200/80 mt-0.5">
              Best-selling picks across all categories • Free Delivery
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-rose-500/20 border border-rose-400/35 text-[10px] sm:text-xs font-semibold text-rose-200 shrink-0">
          Swipe →
        </span>
      </div>

      <div className="flex items-stretch gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2">
        {deals.map((item) => (
          <div
            key={item.id}
            className="snap-start shrink-0 w-44 sm:w-52 rounded-2xl lush-highlight-ring p-2.5 flex flex-col justify-between gap-2.5"
          >
            <div>
              <div
                onClick={() => onOpenProduct(item.slug)}
                className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#1e122b] cursor-pointer"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  className={`w-full h-full object-cover ${discreetMode ? 'blur-xl scale-105' : ''}`}
                />
                {discreetMode && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/45">
                    <Lock className="w-4 h-4 text-amber-300" />
                  </div>
                )}
                <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-rose-600 text-white text-[9px] font-bold">
                  -{item.discountPercent}%
                </span>
              </div>

              <p className="text-[10px] text-amber-300 font-medium mt-2 truncate">
                {item.category}
              </p>
              <h3
                onClick={() => onOpenProduct(item.slug)}
                className="text-xs font-semibold text-white line-clamp-2 leading-snug cursor-pointer hover:text-rose-300 min-h-[2rem]"
              >
                {discreetMode ? `Private Item #${item.id}` : item.title}
              </h3>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-baseline gap-1.5">
                <span className="text-sm font-bold text-white">{formatPKR(item.price)}</span>
                <span className="text-[10px] text-zinc-500 line-through">
                  {formatPKR(item.oldPrice)}
                </span>
              </div>
              <button
                onClick={() => {
                  addToCart(item);
                  onGoCheckout();
                }}
                className="w-full py-2 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:brightness-110 text-white text-[11px] font-semibold flex items-center justify-center gap-1 active:scale-95 transition-transform cursor-pointer"
              >
                <ShoppingBag className="w-3 h-3" />
                <span>Order Now</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
