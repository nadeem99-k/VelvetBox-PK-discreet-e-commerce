import React, { useMemo, useState } from 'react';
import { ArrowDownUp, Filter, RotateCcw, Sparkles, X } from 'lucide-react';
import { Product } from '../types';
import { ProductCard } from './ProductCard';

export type PriceBucket = 'all' | 'under-1500' | '1500-3000' | '3000-6000' | '6000-9000';

interface CatalogSectionProps {
  products: Product[];
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  priceBucket: PriceBucket;
  onPriceBucketChange: (bucket: PriceBucket) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenProduct: (slug: string) => void;
  onQuickView: (product: Product) => void;
  onGoCheckout: () => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'discount';

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  products,
  selectedCategory,
  onSelectCategory,
  priceBucket,
  onPriceBucketChange,
  searchQuery,
  onSearchChange,
  onOpenProduct,
  onQuickView,
  onGoCheckout,
}) => {
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [visibleCount, setVisibleCount] = useState(24);

  const categories = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of products) {
      counts[p.category] = (counts[p.category] || 0) + 1;
    }
    return [
      { name: 'All', count: products.length },
      ...Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .map(([name, count]) => ({ name, count })),
    ];
  }, [products]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = products.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (priceBucket === 'under-1500' && p.price >= 1500) return false;
      if (priceBucket === '1500-3000' && (p.price < 1500 || p.price > 3000)) return false;
      if (priceBucket === '3000-6000' && (p.price < 3000 || p.price > 6000)) return false;
      if (priceBucket === '6000-9000' && p.price <= 6000) return false;
      if (q) {
        const hay = `${p.title} ${p.category} ${p.slug}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      list = [...list].sort((a, b) => b.reviews - a.reviews || b.rating - a.rating);
    } else if (sortBy === 'discount') {
      list = [...list].sort((a, b) => b.discountPercent - a.discountPercent);
    }

    return list;
  }, [products, selectedCategory, priceBucket, searchQuery, sortBy]);

  const displayed = filtered.slice(0, visibleCount);
  const hasActiveFilter = selectedCategory !== 'All' || priceBucket !== 'all' || searchQuery.trim() !== '';

  const resetFilters = () => {
    onSelectCategory('All');
    onPriceBucketChange('all');
    setSortBy('featured');
    onSearchChange('');
    setVisibleCount(24);
  };

  return (
    <section id="catalog-section" className="max-w-7xl mx-auto px-3 sm:px-6 py-8 sm:py-12 space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs uppercase tracking-widest text-rose-400 font-semibold mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Complete Catalog</span>
          </div>
          <h2 className="font-serif-display text-2xl sm:text-4xl font-bold text-white">
            Explore All {products.length} Products
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Showing <span className="text-white font-semibold">{displayed.length}</span> of{' '}
            <span className="text-white font-semibold">{filtered.length}</span> matching items
          </p>
        </div>

        {/* Price & Sort Controls (2-col on mobile) */}
        <div className="grid grid-cols-2 sm:flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5">
            <Filter className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <select
              value={priceBucket}
              onChange={(e) => {
                onPriceBucketChange(e.target.value as PriceBucket);
                setVisibleCount(24);
              }}
              className="w-full bg-transparent text-xs text-zinc-200 outline-none cursor-pointer"
            >
              <option value="all" className="bg-[#14111b]">All Prices (Rs. 999–8,799)</option>
              <option value="under-1500" className="bg-[#14111b]">Under Rs. 1,500</option>
              <option value="1500-3000" className="bg-[#14111b]">Rs. 1,500 – 3,000</option>
              <option value="3000-6000" className="bg-[#14111b]">Rs. 3,000 – 6,000</option>
              <option value="6000-9000" className="bg-[#14111b]">Rs. 6,000 – 9,000</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5">
            <ArrowDownUp className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full bg-transparent text-xs text-zinc-200 outline-none cursor-pointer"
            >
              <option value="featured" className="bg-[#14111b]">Sort: Featured</option>
              <option value="price-asc" className="bg-[#14111b]">Price: Low to High</option>
              <option value="price-desc" className="bg-[#14111b]">Price: High to Low</option>
              <option value="rating" className="bg-[#14111b]">Most Reviewed</option>
              <option value="discount" className="bg-[#14111b]">Biggest Discount</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Pills (Smooth touch snap scroll on mobile) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar snap-x snap-mandatory">
        {categories.map((cat) => {
          const active = selectedCategory === cat.name;
          return (
            <button
              key={cat.name}
              onClick={() => {
                onSelectCategory(cat.name);
                setVisibleCount(24);
              }}
              className={`snap-start shrink-0 px-3.5 sm:px-4 py-2 rounded-full text-xs font-medium border transition-all active:scale-95 cursor-pointer flex items-center gap-2 ${
                active
                  ? 'bg-gradient-to-r from-rose-600 via-pink-600 to-rose-500 text-white border-rose-300/50 shadow-lg shadow-rose-950/50'
                  : 'bg-[#170f23] text-zinc-200 border-rose-200/10 hover:bg-[#231634]'
              }`}
            >
              <span>{cat.name}</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                  active ? 'bg-black/25 text-white' : 'bg-white/10 text-zinc-400'
                }`}
              >
                {cat.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active filter chips */}
      {hasActiveFilter && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {searchQuery.trim() && (
            <button
              onClick={() => onSearchChange('')}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-400/30 text-rose-200 cursor-pointer"
            >
              <span>Search: “{searchQuery.trim()}”</span>
              <X className="w-3 h-3" />
            </button>
          )}
          <button
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Clear Filters</span>
          </button>
        </div>
      )}

      {/* Product Grid */}
      {displayed.length === 0 ? (
        <div className="rounded-3xl bg-white/[0.03] border border-white/10 p-10 sm:p-12 text-center space-y-3">
          <p className="text-base sm:text-lg font-semibold text-white">No matching products found</p>
          <p className="text-xs sm:text-sm text-zinc-400">
            Try clearing your search or switching price range filters.
          </p>
          <button
            onClick={resetFilters}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All Filters</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {displayed.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onOpenProduct={onOpenProduct}
              onQuickView={onQuickView}
              onGoCheckout={onGoCheckout}
            />
          ))}
        </div>
      )}

      {/* Load More / Show All */}
      {visibleCount < filtered.length && (
        <div className="pt-4 sm:pt-6 flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-3">
          <button
            onClick={() => setVisibleCount((c) => c + 24)}
            className="w-full sm:w-auto px-7 py-3 rounded-full bg-white/8 hover:bg-white/15 border border-white/15 text-xs sm:text-sm font-semibold text-white transition-all active:scale-95 cursor-pointer"
          >
            Load 24 More ({filtered.length - visibleCount} remaining)
          </button>
          <button
            onClick={() => setVisibleCount(filtered.length)}
            className="w-full sm:w-auto px-6 py-3 rounded-full bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 text-xs sm:text-sm font-semibold text-rose-200 transition-all active:scale-95 cursor-pointer"
          >
            Show All {filtered.length} Items
          </button>
        </div>
      )}
    </section>
  );
};
