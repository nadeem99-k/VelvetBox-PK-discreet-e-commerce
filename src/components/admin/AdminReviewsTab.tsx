import React, { useEffect, useState } from 'react';
import { CheckCircle, Plus, RefreshCw, Star, Trash2 } from 'lucide-react';
import { ProductReview } from '../../types';
import { PAKISTAN_PROVINCES } from '../../data/pakistan';
import { useStore } from '../../context/StoreContext';

export const AdminReviewsTab: React.FC = () => {
  const { adminToken, products, notify, setAdminToken } = useStore();
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [loading, setLoading] = useState(true);

  const [productId, setProductId] = useState<number>(products[0]?.id || 1);
  const [author, setAuthor] = useState('');
  const [city, setCity] = useState('Lahore');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const loadReviews = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/reviews', {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        setAdminToken('');
        return;
      }
      if (res.ok) {
        setReviews(await res.json());
      }
    } catch {
      notify('Could not load reviews.', 'amber');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !comment.trim()) return;
    try {
      const res = await fetch('/api/admin/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ productId, author, city, rating, comment }),
      });
      if (res.ok) {
        setAuthor('');
        setComment('');
        notify('Review added!', 'emerald');
        loadReviews();
      }
    } catch {
      notify('Failed to add review.', 'amber');
    }
  };

  const toggleVerified = async (r: ProductReview) => {
    const res = await fetch(`/api/admin/reviews/${r.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ verified: !r.verified }),
    });
    if (res.ok) {
      loadReviews();
      notify('Review updated', 'emerald');
    }
  };

  const deleteReview = async (id: string) => {
    if (!window.confirm('Delete this customer review?')) return;
    const res = await fetch(`/api/admin/reviews/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      setReviews((prev) => prev.filter((r) => r.id !== id));
      notify('Review deleted', 'rose');
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={addReview}
        className="lg:col-span-4 rounded-2xl bg-[#13101a] border border-white/10 p-5 space-y-3 text-xs"
      >
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Plus className="w-4 h-4 text-rose-400" />
          <span>Add Verified Review</span>
        </h3>

        <div>
          <label className="block text-zinc-400 mb-1">Product</label>
          <select
            value={productId}
            onChange={(e) => setProductId(Number(e.target.value))}
            className="w-full bg-[#1b1725] border border-white/10 rounded-xl px-3 py-2 text-white outline-none"
          >
            {products.slice(0, 120).map((p) => (
              <option key={p.id} value={p.id}>
                #{p.id} — {p.title.slice(0, 45)}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <input
            required
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Name (e.g. Ali R.)"
            className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white outline-none"
          />
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="bg-[#1b1725] border border-white/10 rounded-xl px-3 py-2 text-white outline-none"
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

        <div className="flex items-center gap-1.5">
          <span className="text-zinc-400 mr-1">Rating:</span>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" onClick={() => setRating(n)} className="cursor-pointer">
              <Star
                className={`w-4 h-4 ${n <= rating ? 'text-amber-400 fill-current' : 'text-zinc-600'}`}
              />
            </button>
          ))}
        </div>

        <textarea
          required
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Customer feedback..."
          className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white outline-none"
        />

        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold cursor-pointer"
        >
          Post Review
        </button>
      </form>

      <div className="lg:col-span-8 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">
            All Customer Reviews ({reviews.length})
          </h3>
          <button
            onClick={loadReviews}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-zinc-200 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {reviews.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#13101a] border border-white/10 text-center text-xs text-zinc-400">
            No reviews found.
          </div>
        ) : (
          reviews.map((r) => (
            <div
              key={r.id}
              className="p-4 rounded-2xl bg-[#13101a] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold text-white">{r.author}</span>
                  <span className="px-2 py-0.5 rounded-full bg-white/5 text-zinc-400 text-[11px]">
                    {r.city}
                  </span>
                  <span className="text-rose-300 font-medium text-[11px]">
                    {r.productTitle || `Product #${r.productId}`}
                  </span>
                </div>
                <div className="flex text-amber-400">
                  {Array.from({ length: r.rating }).map((_, idx) => (
                    <Star key={idx} className="w-3 h-3 fill-current" />
                  ))}
                </div>
                <p className="text-xs text-zinc-300">{r.comment}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => toggleVerified(r)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border cursor-pointer ${
                    r.verified
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                      : 'bg-white/5 border-white/10 text-zinc-400'
                  }`}
                >
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>{r.verified ? 'Verified' : 'Unverified'}</span>
                </button>
                <button
                  onClick={() => deleteReview(r.id)}
                  className="p-2 rounded-xl bg-white/5 hover:bg-rose-600/20 border border-white/10 text-zinc-400 hover:text-rose-300 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
