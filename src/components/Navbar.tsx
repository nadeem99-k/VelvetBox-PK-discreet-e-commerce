import React from 'react';
import {
  Eye,
  EyeOff,
  Heart,
  Menu,
  PackageSearch,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export type ActivePage = 'home' | 'product' | 'checkout' | 'track' | 'vault' | 'wishlist' | 'profile';

interface NavbarProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage, slug?: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenMobileMenu: () => void;
}

const TICKER_ITEMS = [
  'Free Delivery on Cash Across Pakistan (Rs. 0 Charges)',
  '100% Plain Private Box — Zero Product Name Outside',
  '494+ Imported Products Starting from Rs. 999',
  'Use Code VELVET10 for Extra 10% OFF',
  'Same-Day Dispatch in Lahore, Karachi & Islamabad',
  'Delay Pills • Delay Sprays • Royal Honey • Perfumes • Dolls',
];

const QUICK_SEARCH_CHIPS = ['Delay Pills', 'Delay Spray', 'Royal Honey', 'Perfumes', 'Life Size'];

export const Navbar: React.FC<NavbarProps> = ({
  activePage,
  onNavigate,
  searchQuery,
  onSearchChange,
  onOpenMobileMenu,
}) => {
  const { cartCount, wishlist, discreetMode, toggleDiscreetMode, setIsCartOpen, settings, currentUser } = useStore();
  const tickerItems = settings.tickerItems?.length ? settings.tickerItems : TICKER_ITEMS;

  return (
    <header className="sticky top-0 z-40">
      {/* Smooth Scrolling Announcement Ticker */}
      <div className="ticker-wrap overflow-hidden bg-gradient-to-r from-[#3a0f2e] via-[#5a1238] to-[#2e0c27] border-b border-rose-300/25 text-[11px] sm:text-xs text-rose-50 py-1.5 select-none">
        <div className="ticker-track">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center shrink-0">
              {tickerItems.map((msg, i) => (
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
                  <span className="text-amber-300/60 ml-3">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Main Navigation */}
      <div className="glass-panel border-b border-rose-200/15">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2.5">
          {/* Left: Mobile Menu Button + Brand */}
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenMobileMenu}
              aria-label="Open menu"
              className="md:hidden w-9 h-9 rounded-xl bg-white/[0.08] border border-rose-200/15 text-white flex items-center justify-center active:scale-90 transition-transform cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2 text-left group shrink-0 cursor-pointer active:scale-95 transition-transform"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-rose-500 via-pink-500 to-amber-400 flex items-center justify-center shadow-lg shadow-rose-950/60 group-hover:scale-105 transition-transform">
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-serif-display text-xl sm:text-2xl font-bold tracking-tight text-white">
                    {settings.storeName.replace(/\s+PK$/i, '')}
                  </span>
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/35">
                    PK
                  </span>
                </div>
                <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.18em] text-amber-200/70 -mt-1">
                  {discreetMode ? 'Wellness & Care' : settings.tagline}
                </p>
              </div>
            </button>
          </div>

          {/* Desktop Search Bar */}
          <div className="hidden md:flex flex-1 max-w-md relative">
            <Search className="w-4 h-4 text-rose-200/60 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (activePage !== 'home') onNavigate('home');
              }}
              placeholder="Search Delay Pills, Sprays, Royal Honey, Perfumes, Dolls..."
              className="w-full bg-white/[0.07] hover:bg-white/[0.1] focus:bg-white/[0.12] border border-rose-200/15 focus:border-rose-400/60 rounded-full pl-10 pr-9 py-2 text-sm text-white placeholder:text-zinc-400 outline-none transition-all"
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
              title="Toggle Privacy Blur Mode"
              className={`hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium border transition-all cursor-pointer active:scale-95 ${
                discreetMode
                  ? 'bg-amber-500/25 text-amber-200 border-amber-400/50'
                  : 'bg-white/[0.06] text-zinc-200 border-rose-200/15 hover:bg-white/10'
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
                  : 'bg-white/[0.06] text-zinc-200 border-rose-200/15 hover:bg-white/10'
              }`}
            >
              <PackageSearch className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Track Order</span>
            </button>

            <button
              onClick={() => onNavigate('profile')}
              title={currentUser ? `Profile (@${currentUser.username})` : 'Sign Up / Log In'}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-full text-xs font-medium border transition-all cursor-pointer active:scale-95 ${
                activePage === 'profile'
                  ? 'bg-emerald-500/25 text-emerald-100 border-emerald-400/50'
                  : 'bg-white/[0.06] text-zinc-200 border-rose-200/15 hover:bg-white/10'
              }`}
            >
              <User className="w-3.5 h-3.5 text-emerald-300" />
              <span className="hidden sm:inline max-w-[90px] truncate">
                {currentUser ? currentUser.name.split(' ')[0] : 'Login'}
              </span>
            </button>

            <button
              onClick={() => onNavigate('wishlist')}
              className={`relative p-2 sm:p-2.5 rounded-full border transition-all cursor-pointer active:scale-95 ${
                activePage === 'wishlist'
                  ? 'bg-rose-500/25 text-rose-100 border-rose-400/50'
                  : 'bg-white/[0.06] text-zinc-200 border-rose-200/15 hover:bg-white/10'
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
              className="flex relative items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-full bg-gradient-to-r from-rose-600 via-pink-600 to-amber-500 hover:brightness-110 text-white text-xs sm:text-sm font-bold shadow-lg shadow-rose-950/60 transition-all cursor-pointer active:scale-95"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Cart</span>
              <span className="px-1.5 py-0.5 rounded-full bg-black/30 text-[11px] font-bold">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Search + 1-Tap Trending Tags */}
        <div className="md:hidden px-3 pb-2.5 space-y-2">
          <div className="relative">
            <Search className="w-4 h-4 text-rose-200/60 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (activePage !== 'home') onNavigate('home');
              }}
              placeholder="Search Pills, Sprays, Honey, Perfumes, Dolls..."
              className="w-full bg-white/[0.08] border border-rose-200/15 focus:border-rose-400/60 rounded-full pl-10 pr-9 py-2 text-base text-white placeholder:text-zinc-400 outline-none"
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

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {QUICK_SEARCH_CHIPS.map((chip) => (
              <button
                key={chip}
                onClick={() => {
                  onSearchChange(chip);
                  if (activePage !== 'home') onNavigate('home');
                  document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-semibold border transition-colors ${
                  searchQuery.toLowerCase() === chip.toLowerCase()
                    ? 'bg-rose-600 text-white border-rose-400'
                    : 'bg-[#1a1026] text-rose-100/80 border-rose-200/15'
                }`}
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
};
