import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Lock,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  X,
} from 'lucide-react';
import { Product } from '../types';
import { buildWhatsAppOrderUrl, formatPKR } from '../data/pakistan';
import { useStore } from '../context/StoreContext';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
  onOpenFull: (slug: string) => void;
  onGoCheckout: () => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  product,
  onClose,
  onOpenFull,
  onGoCheckout,
}) => {
  const [qty, setQty] = useState(1);
  const { discreetMode, addToCart, settings } = useStore();

  useEffect(() => {
    setQty(1);
  }, [product?.id]);

  if (!product) return null;

  const outOfStock = product.inStock === false;
  const waUrl = buildWhatsAppOrderUrl(
    `Assalam-o-Alaikum, I want to order: ${product.title} (${formatPKR(product.price)}) Qty: ${qty} with Discreet COD in Pakistan.`,
    settings.whatsappNumber
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#14111b] border border-white/15 shadow-2xl grid md:grid-cols-2 animate-sheet-up pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Sheet Grabber */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 col-span-full bg-[#1b1725]">
          <div className="w-10 h-1 rounded-full bg-white/20" />
        </div>

        <button
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full bg-black/65 hover:bg-rose-600 text-white flex items-center justify-center border border-white/15 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Image */}
        <div className="relative bg-[#1b1725] h-60 sm:h-auto sm:min-h-[280px] flex items-center justify-center overflow-hidden">
          <img
            src={product.image}
            alt={product.title}
            className={`w-full h-full object-cover ${discreetMode ? 'blur-2xl scale-110 opacity-75' : ''}`}
          />
          {discreetMode && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 text-center p-4">
              <Lock className="w-7 h-7 text-amber-300 mb-2" />
              <p className="text-xs text-amber-100">Privacy Blur Active</p>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-5 sm:p-6 flex flex-col justify-between gap-4 sm:gap-5">
          <div className="space-y-2.5 sm:space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-300 border border-rose-400/25 text-[11px] font-medium">
                {product.category}
              </span>
              <div className="flex items-center gap-1 text-xs text-amber-400">
                <Star className="w-3.5 h-3.5 fill-current" />
                <span className="text-white font-semibold">{product.rating.toFixed(1)}</span>
                <span className="text-zinc-500">({product.reviews})</span>
              </div>
            </div>

            <h3 className="font-serif-display text-xl sm:text-2xl font-bold text-white leading-snug">
              {discreetMode ? `Premium Wellness Edition #${product.id}` : product.title}
            </h3>

            <div className="flex items-baseline gap-2.5">
              <span className="text-xl sm:text-2xl font-bold text-white">
                {formatPKR(product.price)}
              </span>
              {product.oldPrice > product.price && (
                <span className="text-xs sm:text-sm text-zinc-500 line-through">
                  {formatPKR(product.oldPrice)}
                </span>
              )}
              {product.discountPercent > 0 && (
                <span className="text-xs font-semibold text-emerald-400">
                  Save {product.discountPercent}%
                </span>
              )}
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed line-clamp-3 sm:line-clamp-none">
              {product.description}
            </p>

            {/* Specs */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              {product.specs.slice(0, 4).map((s) => (
                <div key={s.label} className="p-2 rounded-xl bg-white/[0.04] border border-white/8">
                  <p className="text-[10px] text-zinc-400">{s.label}</p>
                  <p className="text-xs font-semibold text-white truncate">{s.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2.5">
              <div className="flex items-center rounded-xl bg-white/5 border border-white/10">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-3 text-zinc-300 hover:text-white cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-7 text-center text-sm font-semibold text-white">{qty}</span>
                <button
                  onClick={() => setQty((q) => q + 1)}
                  className="p-3 text-zinc-300 hover:text-white cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                disabled={outOfStock}
                onClick={() => {
                  addToCart(product, qty);
                  onClose();
                  onGoCheckout();
                }}
                className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 disabled:opacity-45 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 active:scale-95 transition-transform cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{outOfStock ? 'Out of Stock' : 'Order Now'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className="py-2.5 px-3 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
              <button
                onClick={() => {
                  onClose();
                  onOpenFull(product.slug);
                }}
                className="py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Full Details</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 pt-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Unmarked plain parcel • Cash on Delivery in Pakistan</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
