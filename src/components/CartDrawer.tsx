import React, { useState } from 'react';
import {
  ArrowRight,
  Lock,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../data/pakistan';

interface CartDrawerProps {
  onCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ onCheckout }) => {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    subtotal,
    discountAmount,
    total,
    promoCode,
    applyPromoCode,
    clearPromoCode,
    discreetMode,
  } = useStore();

  const [promoInput, setPromoInput] = useState('');
  const [promoMsg, setPromoMsg] = useState<{ ok: boolean; text: string } | null>(null);

  if (!isCartOpen) return null;

  const halfAdvance = Math.ceil(total * 0.5);
  const remainingCod = total - halfAdvance;

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyPromoCode(promoInput);
    setPromoMsg({ ok: res.ok, text: res.message });
    if (res.ok) setPromoInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 animate-fade-in"
      onClick={() => setIsCartOpen(false)}
    >
      <aside
        className="w-full max-w-md h-[100dvh] bg-[#110e18] border-l border-white/10 flex flex-col shadow-2xl animate-drawer-in pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 sm:px-5 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-rose-400" />
            <div>
              <h2 className="font-semibold text-white text-base">Your Cart</h2>
              <p className="text-[11px] text-emerald-400">Free Delivery on Cash • Plain Box</p>
            </div>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 text-zinc-300 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Free Delivery Banner */}
        <div className="px-4 sm:px-5 py-2.5 bg-emerald-500/10 border-b border-emerald-500/20 flex items-center gap-2 text-xs text-emerald-300 font-medium">
          <Truck className="w-4 h-4 shrink-0" />
          <span>Free Delivery on Cash unlocked for all Pakistan orders!</span>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center">
                <ShoppingBag className="w-7 h-7 text-zinc-500" />
              </div>
              <p className="text-base font-semibold text-white">Your cart is empty</p>
              <p className="text-xs text-zinc-400 max-w-xs">
                Pick any product and tap Order Now to get Free Cash on Delivery anywhere in Pakistan.
              </p>
            </div>
          ) : (
            cart.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="flex gap-3 p-3 rounded-2xl bg-white/[0.03] border border-white/8"
              >
                <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-[#1a1624] shrink-0">
                  <img
                    src={product.image}
                    alt={product.title}
                    className={`w-full h-full object-cover ${
                      discreetMode ? 'blur-xl scale-110' : ''
                    }`}
                  />
                  {discreetMode && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                      <Lock className="w-4 h-4 text-amber-300" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-xs font-semibold text-white line-clamp-2">
                      {discreetMode ? `Private Item #${product.id}` : product.title}
                    </h4>
                    <button
                      onClick={() => removeFromCart(product.id)}
                      className="p-1 text-zinc-500 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center rounded-xl bg-white/5 border border-white/10">
                      <button
                        onClick={() => updateQuantity(product.id, quantity - 1)}
                        className="w-8 h-8 flex items-center justify-center text-zinc-300 hover:text-white cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs font-semibold text-white">
                        {quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(product.id, quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center text-zinc-300 hover:text-white cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="text-sm font-bold text-white">
                      {formatPKR(product.price * quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Summary */}
        {cart.length > 0 && (
          <div className="p-4 sm:p-5 border-t border-white/10 bg-[#0d0b12] space-y-3.5">
            <form onSubmit={handleApplyPromo} className="space-y-1.5">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (VELVET10 / PAK500)"
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-3 py-2 text-base sm:text-xs text-white placeholder:text-zinc-500 outline-none focus:border-rose-400/50"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {promoCode && (
                <div className="flex items-center justify-between text-[11px] text-emerald-400">
                  <span>Active code: {promoCode}</span>
                  <button
                    type="button"
                    onClick={clearPromoCode}
                    className="text-zinc-400 hover:text-white underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              )}
              {promoMsg && !promoCode && (
                <p className={`text-[11px] ${promoMsg.ok ? 'text-emerald-400' : 'text-amber-300'}`}>
                  {promoMsg.text}
                </p>
              )}
            </form>

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal</span>
                <span className="text-zinc-200">{formatPKR(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Promo Discount</span>
                  <span>-{formatPKR(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-zinc-400">
                <span>Delivery Charges</span>
                <span className="text-emerald-400 font-bold">FREE (Rs. 0)</span>
              </div>
              <div className="flex justify-between text-base font-bold text-white pt-2 border-t border-white/10">
                <span>Total (PKR)</span>
                <span>{formatPKR(total)}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/25 text-[11px] text-amber-100 flex items-center justify-between gap-2">
                <span>Half Payment (Easypaisa):</span>
                <span className="font-bold text-amber-300">
                  {formatPKR(halfAdvance)} Now + {formatPKR(remainingCod)} Cash on Delivery
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                setIsCartOpen(false);
                onCheckout();
              }}
              className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-xl shadow-rose-950/60 active:scale-[0.98] transition-transform cursor-pointer"
            >
              <span>Order Now (Free Delivery)</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-zinc-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>100% Plain Box • 50% Easypaisa + 50% Cash on Delivery</span>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
