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

export const Navbar: React.FC<NavbarProps> = ({
  activePage,
  onNavigate,
  searchQuery,
  onSearchChange,
}) => {
  const { cartCount, wishlist, discreetMode, toggleDiscreetMode, setIsCartOpen } = useStore();

  return (
    <header className="sticky top-0 z-40">
      {/* Top Discreet Pakistan Shipping Bar */}
      <div className="bg-gradient-to-r from-rose-950/95 via-[#1b0e18] to-rose-950/95 border-b border-rose-500/20 text-[11px] sm:text-xs text-rose-100/90 py-1.5 px-3 sm:px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="truncate">
              <strong>Free Delivery on Cash</strong> • 100% Plain Box • All Pakistan
            </span>
          </div>
          <div className="hidden md:flex items-center gap-4 text-rose-200/80 shrink-0">
            <span>
              Code: <code className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-200 font-semibold">VELVET10</code> (10% OFF)
            </span>
            <span>Prices Rs. 1,299 – Rs. 8,799</span>
          </div>
          <span className="md:hidden text-[10px] font-semibold text-rose-200 bg-rose-500/20 px-2 py-0.5 rounded-full shrink-0">
            VELVET10
          </span>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="glass-panel border-b border-white/10">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2.5">
          {/* Brand */}
          <button
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 text-left group shrink-0 cursor-pointer active:scale-95 transition-transform"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-rose-500 to-rose-800 flex items-center justify-center shadow-lg shadow-rose-950/50 group-hover:scale-105 transition-transform">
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
              <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.18em] text-zinc-400 -mt-1">
                {discreetMode ? 'Wellness & Care' : 'Discreet Luxury'}
              </p>
            </div>
          </button>

          {/* Desktop Search Bar */}
          <div className="hidden md:flex flex-1 max-w-md relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (activePage !== 'home') onNavigate('home');
              }}
              placeholder="Search Delay Pills, Sprays, Royal Honey, Perfumes, Dolls..."
              className="w-full bg-white/5 hover:bg-white/[0.08] focus:bg-white/10 border border-white/10 focus:border-rose-400/50 rounded-full pl-10 pr-9 py-2 text-sm text-white placeholder:text-zinc-500 outline-none transition-all"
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
                  ? 'bg-amber-500/20 text-amber-200 border-amber-400/40 shadow-sm shadow-amber-950/50'
                  : 'bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10'
              }`}
            >
              {discreetMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{discreetMode ? 'Privacy ON' : 'Privacy Blur'}</span>
            </button>

            <button
              onClick={() => onNavigate('track')}
              className={`hidden md:flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                activePage === 'track'
                  ? 'bg-rose-500/20 text-rose-200 border-rose-400/40'
                  : 'bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10'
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
                  ? 'bg-rose-500/20 text-rose-200 border-rose-400/40'
                  : 'bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Orders</span>
            </button>

            <button
              onClick={() => onNavigate('wishlist')}
              className={`relative p-2 sm:p-2.5 rounded-full border transition-all cursor-pointer active:scale-95 ${
                activePage === 'wishlist'
                  ? 'bg-rose-500/20 text-rose-200 border-rose-400/40'
                  : 'bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10'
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
              className="hidden md:flex relative items-center gap-2 px-3.5 py-2 rounded-full bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white text-sm font-semibold shadow-lg shadow-rose-950/60 transition-all cursor-pointer active:scale-95"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Bag</span>
              <span className="px-1.5 py-0.5 rounded-full bg-black/25 text-[11px] font-bold">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Search Row (16px font prevents iOS zoom) */}
        <div className="md:hidden px-3 pb-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (activePage !== 'home') onNavigate('home');
              }}
              placeholder="Search Pills, Sprays, Honey, Perfumes, Dolls..."
              className="w-full bg-white/[0.06] border border-white/10 focus:border-rose-400/50 rounded-full pl-10 pr-9 py-2 text-base sm:text-sm text-white placeholder:text-zinc-500 outline-none"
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
