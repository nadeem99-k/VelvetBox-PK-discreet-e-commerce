import React from 'react';
import {
  Eye,
  EyeOff,
  Heart,
  LayoutDashboard,
  PackageSearch,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export type ActivePage = 'home' | 'product' | 'checkout' | 'track' | 'admin' | 'wishlist';

interface NavbarProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage, slug?: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

const TICKER_ITEMS = [
  'Free Delivery on Cash Across Pakistan (Rs. 0 Charges)',
  '100% Plain Private Box — Zero Product Name Outside',
  '494+ Imported Products Starting from Rs. 999',
  'Use Code VELVET10 for Extra 10% OFF',
  'Same-Day Dispatch in Lahore, Karachi & Islamabad',
  'Delay Pills • Delay Sprays • Royal Honey • Perfumes • Dolls',
];

export const Navbar: React.FC<NavbarProps> = ({
  activePage,
  onNavigate,
  searchQuery,
  onSearchChange,
}) => {
  const { cartCount, wishlist, discreetMode, toggleDiscreetMode, setIsCartOpen } = useStore();

  return (
    <header className="sticky top-0 z-40">
      {/* Smooth Scrolling Announcement Ticker ("Pati") */}
      <div className="ticker-wrap overflow-hidden bg-gradient-to-r from-[#310f28] via-[#4a1233] to-[#290d24] border-b border-rose-300/20 text-[11px] sm:text-xs text-rose-100 py-1.5 select-none">
        <div className="ticker-track">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center shrink-0">
              {TICKER_ITEMS.map((msg, i) => (
                <span
                  key={`${dup}-${i}`}
                  className="inline-flex items-center gap-2 px-5 sm:px-7 font-medium whitespace-nowrap"
                >
                  {i % 2 === 0 ? (
                    <Truck className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                  ) : (
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  )}
                  <span>{msg}</span>
                  <span className="text-rose-300/50 ml-3">•</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Main Navigation */}
      <div className="glass-panel border-b border-rose-200/10">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2.5">
          {/* Brand */}
          <button
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 text-left group shrink-0 cursor-pointer active:scale-95 transition-transform"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-rose-500 via-pink-600 to-amber-500 flex items-center justify-center shadow-lg shadow-rose-950/60 group-hover:scale-105 transition-transform">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-serif-display text-xl sm:text-2xl font-bold tracking-tight text-white">
                  VelvetBox
                </span>
                <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  PK
                </span>
              </div>
              <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.18em] text-rose-200/60 -mt-1">
                {discreetMode ? 'Wellness & Care' : 'Lush Private Store'}
              </p>
            </div>
          </button>

          {/* Desktop Search Bar */}
          <div className="hidden md:flex flex-1 max-w-md relative">
            <Search className="w-4 h-4 text-rose-200/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (activePage !== 'home') onNavigate('home');
              }}
              placeholder="Search Delay Pills, Sprays, Royal Honey, Perfumes, Dolls..."
              className="w-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/10 border border-rose-200/15 focus:border-rose-400/60 rounded-full pl-10 pr-9 py-2 text-sm text-white placeholder:text-zinc-400 outline-none transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Nav Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={toggleDiscreetMode}
              title="Toggle Privacy Blur Mode (Blurs product photos in public)"
              className={`hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium border transition-all cursor-pointer active:scale-95 ${
                discreetMode
                  ? 'bg-amber-500/20 text-amber-200 border-amber-400/40'
                  : 'bg-white/[0.06] text-zinc-200 border-rose-200/10 hover:bg-white/10'
              }`}
            >
              {discreetMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{discreetMode ? 'Privacy ON' : 'Privacy Blur'}</span>
            </button>

            <button
              onClick={() => onNavigate('track')}
              className={`hidden md:flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                activePage === 'track'
                  ? 'bg-rose-500/25 text-rose-100 border-rose-400/50'
                  : 'bg-white/[0.06] text-zinc-200 border-rose-200/10 hover:bg-white/10'
              }`}
            >
              <PackageSearch className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Track Order</span>
            </button>

            <button
              onClick={() => onNavigate('admin')}
              title="Store Orders Dashboard"
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-full text-xs font-medium border transition-all cursor-pointer active:scale-95 ${
                activePage === 'admin'
                  ? 'bg-rose-500/25 text-rose-100 border-rose-400/50'
                  : 'bg-white/[0.06] text-zinc-200 border-rose-200/10 hover:bg-white/10'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Orders</span>
            </button>

            <button
              onClick={() => onNavigate('wishlist')}
              className={`relative p-2 sm:p-2.5 rounded-full border transition-all cursor-pointer active:scale-95 ${
                activePage === 'wishlist'
                  ? 'bg-rose-500/25 text-rose-100 border-rose-400/50'
                  : 'bg-white/[0.06] text-zinc-200 border-rose-200/10 hover:bg-white/10'
              }`}
              title="Saved Wishlist"
            >
              <Heart className="w-4 h-4" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-[10px] font-bold text-white flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setIsCartOpen(true)}
              className="hidden md:flex relative items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-rose-600 via-pink-600 to-rose-500 hover:from-rose-500 hover:to-pink-500 text-white text-sm font-semibold shadow-lg shadow-rose-950/60 transition-all cursor-pointer active:scale-95"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Cart</span>
              <span className="px-1.5 py-0.5 rounded-full bg-black/25 text-[11px] font-bold">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Search Row */}
        <div className="md:hidden px-3 pb-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-rose-200/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (activePage !== 'home') onNavigate('home');
              }}
              placeholder="Search Pills, Sprays, Honey, Perfumes, Dolls..."
              className="w-full bg-white/[0.07] border border-rose-200/15 focus:border-rose-400/60 rounded-full pl-10 pr-9 py-2 text-base sm:text-sm text-white placeholder:text-zinc-400 outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
