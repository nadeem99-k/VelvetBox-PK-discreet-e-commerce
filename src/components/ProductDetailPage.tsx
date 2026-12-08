import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Lock,
  MessageCircle,
  Minus,
  Plus,
  Send,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import { Product, ProductReview } from '../types';
import { buildWhatsAppOrderUrl, formatPKR, PAKISTAN_PROVINCES } from '../data/pakistan';
import { useStore } from '../context/StoreContext';
import { ProductCard } from './ProductCard';

interface ProductDetailPageProps {
  product: Product;
  allProducts: Product[];
  onBack: () => void;
  onOpenProduct: (slug: string) => void;
  onGoCheckout: () => void;
  onQuickView: (product: Product) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  allProducts,
  onBack,
  onOpenProduct,
  onGoCheckout,
  onQuickView,
}) => {
  const [qty, setQty] = useState(1);
  const [selectedCity, setSelectedCity] = useState('Lahore');
  const { discreetMode, addToCart, recentlyViewed, recordViewedProduct, notify, settings } = useStore();
  const outOfStock = product.inStock === false;

  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [revAuthor, setRevAuthor] = useState('');
  const [revCity, setRevCity] = useState('Lahore');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [submittingRev, setSubmittingRev] = useState(false);

  useEffect(() => {
    recordViewedProduct(product.id);
    setQty(1);
    fetch(`/api/reviews/${product.id}`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setReviews(Array.isArray(data) ? data : []))
      .catch(() => setReviews([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);

  const related = useMemo(
    () =>
      allProducts
        .filter((p) => p.category === product.category && p.id !== product.id)
        .slice(0, 4),
    [allProducts, product]
  );

  const recentProducts = useMemo(
    () =>
      recentlyViewed
        .filter((id) => id !== product.id)
        .map((id) => allProducts.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p))
        .slice(0, 4),
    [recentlyViewed, allProducts, product.id]
  );

  const etaText = ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi'].includes(selectedCity)
    ? 'Same-day or next-day Free Delivery on Cash'
    : '2–3 Working Days Free Delivery on Cash';

  const waUrl = buildWhatsAppOrderUrl(
    `Assalam-o-Alaikum ${settings.storeName}, I want to order "${product.title}" (${formatPKR(product.price)}) x${qty} to ${selectedCity}.`,
    settings.whatsappNumber
  );

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revAuthor.trim() || !revComment.trim()) return;
    setSubmittingRev(true);
    try {
      const res = await fetch(`/api/reviews/${product.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          author: revAuthor.trim(),
          city: revCity,
          rating: revRating,
          comment: revComment.trim(),
        }),
      });
      if (res.ok) {
        const created: ProductReview = await res.json();
        setReviews((prev) => [created, ...prev]);
        setRevAuthor('');
        setRevComment('');
        notify('Thank you! Your review has been posted.', 'emerald');
      }
    } catch {
      notify('Could not submit review right now.', 'amber');
    } finally {
      setSubmittingRev(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-10 sm:space-y-12 pb-28 md:pb-12 animate-fade-up">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs sm:text-sm text-zinc-300 hover:text-white bg-white/5 hover:bg-white/10 px-4 py-2 rounded-full border border-white/10 transition-all active:scale-95 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Storefront</span>
      </button>

      <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-start">
        {/* Product Image */}
        <div className="lg:col-span-6 rounded-3xl overflow-hidden bg-[#14111b] border border-white/10 relative aspect-[4/3] sm:aspect-square">
          <img
            src={product.image}
            alt={product.title}
            className={`w-full h-full object-cover ${
              discreetMode ? 'blur-2xl scale-110 opacity-75' : ''
            }`}
          />
          {discreetMode && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/45 p-6 text-center">
              <Lock className="w-8 h-8 text-amber-300 mb-2" />
              <p className="text-xs sm:text-sm font-medium text-amber-100">
                Privacy Blur Mode is ON — tap Privacy in the menu to reveal image
              </p>
            </div>
          )}
          {product.discountPercent > 0 && (
            <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-bold shadow-lg">
              {product.discountPercent}% OFF
            </span>
          )}
        </div>

        {/* Product Info */}
        <div className="lg:col-span-6 space-y-5 sm:space-y-6">
          <div className="space-y-2.5 sm:space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 sm:px-3 py-1 rounded-full bg-rose-500/15 border border-rose-400/25 text-rose-300 text-[11px] sm:text-xs font-medium">
                {product.category}
              </span>
              <span
                className={`px-2.5 sm:px-3 py-1 rounded-full border text-[11px] sm:text-xs font-medium ${
                  outOfStock
                    ? 'bg-rose-500/15 border-rose-400/25 text-rose-300'
                    : 'bg-emerald-500/15 border-emerald-400/25 text-emerald-300'
                }`}
              >
                {outOfStock ? 'Out of Stock' : 'In Stock • Pakistan'}
              </span>
              <div className="flex items-center gap-1 text-amber-400 text-xs sm:ml-auto">
                <Star className="w-4 h-4 fill-current" />
                <span className="text-white font-semibold">{product.rating.toFixed(1)}</span>
                <span className="text-zinc-400">({product.reviews + reviews.length})</span>
              </div>
            </div>

            <h1 className="font-serif-display text-2xl sm:text-4xl font-bold text-white leading-tight">
              {discreetMode ? `Discreet Wellness Edition #${product.id}` : product.title}
            </h1>

            <div className="flex items-baseline gap-3">
              <span className="text-2xl sm:text-3xl font-bold text-white">
                {formatPKR(product.price)}
              </span>
              {product.oldPrice > product.price && (
                <span className="text-sm sm:text-base text-zinc-500 line-through">
                  {formatPKR(product.oldPrice)}
                </span>
              )}
            </div>

            <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-2 rounded-2xl bg-emerald-500/10 border border-emerald-400/25 text-xs text-emerald-200">
              <span>
                <strong>Free Delivery on Cash</strong> across all Pakistan • 100% Plain Box
              </span>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">{product.description}</p>

          {/* Specs Table */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
            {product.specs.map((spec) => (
              <div
                key={spec.label}
                className="p-3 rounded-2xl bg-white/[0.03] border border-white/10"
              >
                <p className="text-[10px] sm:text-[11px] text-zinc-400">{spec.label}</p>
                <p className="text-xs sm:text-sm font-semibold text-white mt-0.5">{spec.value}</p>
              </div>
            ))}
          </div>

          {/* City Delivery Estimator */}
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Truck className="w-4 h-4 text-sky-400" />
                <span>Pakistan Delivery Estimator</span>
              </div>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="bg-[#1b1725] border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none"
              >
                {Object.values(PAKISTAN_PROVINCES)
                  .flat()
                  .map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
              </select>
            </div>
            <p className="text-xs text-emerald-300">{etaText}</p>
          </div>

          {/* Quantity & Buy Controls */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <div className="flex items-center rounded-2xl bg-white/5 border border-white/10">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-3 sm:p-3.5 text-zinc-300 hover:text-white cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-9 text-center font-bold text-white">{qty}</span>
                <button
                  onClick={() => setQty((q) => q + 1)}
                  className="p-3 sm:p-3.5 text-zinc-300 hover:text-white cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                disabled={outOfStock}
                onClick={() => addToCart(product, qty)}
                className="flex-1 py-3.5 px-4 rounded-2xl bg-white/10 hover:bg-white/15 disabled:opacity-45 border border-white/15 text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{outOfStock ? 'Out of Stock' : 'Add to Bag'}</span>
              </button>

              <button
                disabled={outOfStock}
                onClick={() => {
                  addToCart(product, qty);
                  onGoCheckout();
                }}
                className="w-full sm:w-auto sm:flex-1 py-3.5 px-5 rounded-2xl bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 disabled:opacity-45 text-white font-semibold text-sm shadow-lg shadow-rose-950/60 active:scale-95 transition-all cursor-pointer"
              >
                {outOfStock ? 'Unavailable' : 'Order Now'}
              </button>
            </div>

            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full py-3 px-5 rounded-2xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Need Help? Chat on WhatsApp</span>
            </a>
          </div>

          {/* Discreet Guarantee */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-950/40 to-transparent border border-rose-500/20 space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Our 100% Privacy &amp; Quality Guarantee</span>
            </div>
            <ul className="text-xs text-zinc-300 space-y-1.5">
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Plain brown or black matte parcel — zero logos or product names outside</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Free Delivery on Cash across Lahore, Karachi, Islamabad &amp; 150+ cities</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Factory-sealed, sanitized, and quality-inspected before dispatch</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <div className="pt-8 border-t border-white/10 grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 rounded-3xl bg-[#13101a] border border-white/10 p-5 sm:p-6 space-y-4">
          <h3 className="font-serif-display text-2xl font-bold text-white">Write a Review</h3>
          <form onSubmit={submitReview} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input
                required
                type="text"
                value={revAuthor}
                onChange={(e) => setRevAuthor(e.target.value)}
                placeholder="Your Name / Initials"
                className="bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-base sm:text-xs text-white outline-none"
              />
              <select
                value={revCity}
                onChange={(e) => setRevCity(e.target.value)}
                className="bg-[#1a1624] border border-white/10 rounded-xl px-3 py-2.5 text-base sm:text-xs text-white outline-none"
              >
                {Object.values(PAKISTAN_PROVINCES)
                  .flat()
                  .map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-400">Rating:</span>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  type="button"
                  key={n}
                  onClick={() => setRevRating(n)}
                  className="cursor-pointer p-0.5"
                >
                  <Star
                    className={`w-4 h-4 ${
                      n <= revRating ? 'text-amber-400 fill-current' : 'text-zinc-600'
                    }`}
                  />
                </button>
              ))}
            </div>
            <textarea
              required
              rows={3}
              value={revComment}
              onChange={(e) => setRevComment(e.target.value)}
              placeholder="Share your delivery & product quality experience..."
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-base sm:text-xs text-white outline-none"
            />
            <button
              type="submit"
              disabled={submittingRev}
              className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submittingRev ? 'Posting...' : 'Submit Discreet Review'}</span>
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h3 className="font-serif-display text-2xl font-bold text-white">
            Verified Customer Feedback ({reviews.length})
          </h3>
          {reviews.length === 0 ? (
            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/8 text-xs text-zinc-400">
              No reviews posted on this item yet. Be the first to leave feedback!
            </div>
          ) : (
            <div className="space-y-3">
              {reviews.map((r) => (
                <div
                  key={r.id}
                  className="p-4 rounded-2xl bg-[#13101a] border border-white/8 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">{r.author}</span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 text-zinc-400">
                        {r.city}
                      </span>
                    </div>
                    <div className="flex text-amber-400">
                      {Array.from({ length: r.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3 h-3 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recently Viewed */}
      {recentProducts.length > 0 && (
        <div className="space-y-4 pt-6 border-t border-white/10">
          <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-white">
            Recently Viewed
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {recentProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                onOpenProduct={onOpenProduct}
                onQuickView={onQuickView}
                onGoCheckout={onGoCheckout}
              />
            ))}
          </div>
        </div>
      )}

      {/* Related Products */}
      {related.length > 0 && (
        <div className="space-y-4 sm:space-y-5 pt-6 border-t border-white/10">
          <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-white">
            Similar in {product.category}
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                onOpenProduct={onOpenProduct}
                onQuickView={onQuickView}
                onGoCheckout={onGoCheckout}
              />
            ))}
          </div>
        </div>
      )}

      {/* Sticky Mobile Purchase Bar */}
      <div className="md:hidden fixed bottom-16 inset-x-0 z-30 glass-panel border-t border-white/15 px-3 py-2.5 flex items-center justify-between gap-2.5">
        <div className="min-w-0">
          <p className="text-[10px] text-emerald-300 font-medium truncate">
            Free Delivery on Cash
          </p>
          <p className="text-base font-bold text-white truncate">
            {formatPKR(product.price * qty)}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            disabled={outOfStock}
            onClick={() => addToCart(product, qty)}
            className="px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 disabled:opacity-45 text-white text-xs font-semibold active:scale-95"
          >
            + Bag
          </button>
          <button
            disabled={outOfStock}
            onClick={() => {
              addToCart(product, qty);
              onGoCheckout();
            }}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-rose-500 disabled:opacity-45 text-white text-xs font-semibold shadow-lg active:scale-95"
          >
            {outOfStock ? 'Unavailable' : 'Order Now'}
          </button>
        </div>
      </div>
    </div>
  );
};
