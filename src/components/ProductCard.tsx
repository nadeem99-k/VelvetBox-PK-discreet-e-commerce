import React from 'react';
import { Eye, Heart, Lock, Plus, ShoppingBag, Star } from 'lucide-react';
import { Product } from '../types';
import { formatPKR } from '../data/pakistan';
import { useStore } from '../context/StoreContext';

interface ProductCardProps {
  product: Product;
  onOpenProduct: (slug: string) => void;
  onQuickView: (product: Product) => void;
  onGoCheckout: () => void;
}

export const ProductCard: React.FC<ProductCardProps> = React.memo(
  ({ product, onOpenProduct, onQuickView, onGoCheckout }) => {
    const { discreetMode, wishlist, toggleWishlist, addToCart } = useStore();
    const isSaved = wishlist.includes(product.id);
    const outOfStock = product.inStock === false;

    return (
      <article className="card-perf group flex flex-col rounded-2xl lush-card overflow-hidden transition-transform duration-200 active:scale-[0.98] shadow-lg shadow-black/30">
        {/* Image Box */}
        <div className="relative aspect-[4/3] bg-[#1e122b] overflow-hidden">
          <img
            src={product.image}
            alt={product.title}
            loading="lazy"
            decoding="async"
            onClick={() => onOpenProduct(product.slug)}
            className={`w-full h-full object-cover cursor-pointer transition-transform duration-300 md:group-hover:scale-105 ${
              discreetMode ? 'blur-xl scale-105 opacity-75' : ''
            }`}
          />

          {discreetMode && (
            <div
              onClick={() => onOpenProduct(product.slug)}
              className="absolute inset-0 flex flex-col items-center justify-center bg-black/45 cursor-pointer"
            >
              <Lock className="w-5 h-5 text-amber-300 mb-1" />
              <span className="text-[10px] sm:text-[11px] font-medium text-amber-100">
                Private Mode
              </span>
            </div>
          )}

          {/* Top Badges */}
          <div className="absolute top-2 left-2 flex flex-wrap gap-1 pointer-events-none">
            {outOfStock ? (
              <span className="px-2 py-0.5 rounded-full bg-zinc-900/95 text-rose-300 border border-rose-400/40 text-[10px] font-bold shadow">
                Out of Stock
              </span>
            ) : (
              <>
                {product.discountPercent > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold shadow">
                    -{product.discountPercent}%
                  </span>
                )}
                <span className="px-2 py-0.5 rounded-full bg-emerald-950/90 text-emerald-300 border border-emerald-500/30 text-[9px] sm:text-[10px] font-semibold">
                  Free Delivery
                </span>
              </>
            )}
          </div>

          {/* Action Buttons (No backdrop-blur for silky mobile scroll) */}
          <div className="absolute top-2 right-2 flex flex-col gap-1.5">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleWishlist(product.id);
              }}
              aria-label="Save to wishlist"
              className={`w-8 h-8 rounded-full flex items-center justify-center border transition-colors active:scale-90 cursor-pointer ${
                isSaved
                  ? 'bg-rose-600 border-rose-400 text-white'
                  : 'bg-black/75 border-white/15 text-zinc-200 hover:bg-rose-600'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onQuickView(product);
              }}
              aria-label="Quick view"
              className="w-8 h-8 rounded-full flex items-center justify-center bg-black/75 border border-white/15 text-zinc-200 hover:bg-white hover:text-black transition-colors active:scale-90 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Category pill */}
          <div className="absolute bottom-2 left-2 max-w-[85%] truncate px-2 py-0.5 rounded-full bg-black/75 border border-white/10 text-[9px] sm:text-[10px] text-zinc-200">
            {product.category}
          </div>
        </div>

        {/* Body */}
        <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between gap-2.5">
          <div>
            <div className="flex items-center gap-1 text-amber-400 text-[10px] sm:text-[11px] mb-1">
              <Star className="w-3 h-3 fill-current shrink-0" />
              <span className="font-semibold text-zinc-200">{product.rating.toFixed(1)}</span>
              <span className="text-zinc-500">({product.reviews})</span>
            </div>

            <h3
              onClick={() => onOpenProduct(product.slug)}
              className="text-xs sm:text-sm font-semibold text-white line-clamp-2 leading-snug cursor-pointer hover:text-rose-300 min-h-[2.2rem] sm:min-h-[2.5rem]"
            >
              {discreetMode ? `Private Wellness Parcel #${product.id}` : product.title}
            </h3>
          </div>

          <div className="space-y-2 pt-1.5 border-t border-white/5">
            <div className="flex items-baseline justify-between gap-1">
              <div className="flex items-baseline gap-1.5">
                <span className="text-sm sm:text-lg font-bold text-white">
                  {formatPKR(product.price)}
                </span>
                {product.oldPrice > product.price && (
                  <span className="text-[10px] sm:text-xs text-zinc-500 line-through">
                    {formatPKR(product.oldPrice)}
                  </span>
                )}
              </div>
              <span className="text-[9px] sm:text-[10px] font-semibold text-emerald-400">
                COD Ready
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                disabled={outOfStock}
                onClick={() => {
                  addToCart(product);
                  onGoCheckout();
                }}
                className="flex-1 py-2.5 px-2.5 rounded-xl bg-gradient-to-r from-rose-600 via-pink-600 to-rose-500 hover:brightness-110 disabled:opacity-45 disabled:grayscale text-white text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md shadow-rose-950/40 active:scale-95 transition-transform cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                <span>{outOfStock ? 'Out of Stock' : 'Order Now'}</span>
              </button>
              {!outOfStock && (
                <button
                  type="button"
                  title="Add to Bag"
                  aria-label="Add to Bag"
                  onClick={() => addToCart(product)}
                  className="p-2.5 rounded-xl bg-white/8 hover:bg-white/15 border border-white/15 text-zinc-200 hover:text-white active:scale-95 transition-transform cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </article>
    );
  }
);
