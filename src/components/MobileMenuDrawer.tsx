import React from 'react';
import {
  ChevronRight,
  Eye,
  EyeOff,
  Heart,
  Home,
  MessageCircle,
  PackageSearch,
  ShieldCheck,
  Sparkles,
  Tag,
  User,
  X,
} from 'lucide-react';
import { ActivePage } from './Navbar';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppOrderUrl } from '../data/pakistan';

interface MobileMenuDrawerProps {
  open: boolean;
  onClose: () => void;
  categories: { name: string; count: number }[];
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  onSelectPriceBucket: (bucket: 'all' | 'under-1500' | '1500-3000' | '3000-6000' | '6000-9000') => void;
  onNavigate: (page: ActivePage) => void;
}

const PRICE_SHORTCUTS = [
  { label: 'Under Rs. 1,500', value: 'under-1500' as const },
  { label: 'Rs. 1,500 – 3,000', value: '1500-3000' as const },
  { label: 'Rs. 3,000 – 6,000', value: '3000-6000' as const },
  { label: 'Rs. 6,000 – 9,000', value: '6000-9000' as const },
];

export const MobileMenuDrawer: React.FC<MobileMenuDrawerProps> = ({
  open,
  onClose,
  categories,
  selectedCategory,
  onSelectCategory,
  onSelectPriceBucket,
  onNavigate,
}) => {
  const { wishlist, discreetMode, toggleDiscreetMode, settings, currentUser } = useStore();

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex bg-black/75 animate-fade-in"
      onClick={onClose}
    >
      <aside
        className="w-[86vw] max-w-sm h-[100dvh] bg-[#100918] border-r border-rose-300/15 flex flex-col shadow-2xl animate-menu-in pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="p-4 border-b border-rose-200/10 bg-gradient-to-r from-rose-950/60 to-amber-950/30 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-500 via-pink-500 to-amber-400 flex items-center justify-center shadow">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="font-serif-display text-xl font-bold text-white leading-none">
                {settings.storeName}
              </p>
              <p className="text-[10px] text-emerald-300 font-semibold mt-0.5">
                Free Delivery on Cash • Plain Box
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close mobile menu"
            className="w-9 h-9 rounded-full bg-white/10 text-white flex items-center justify-center active:scale-90 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {/* Quick Navigation */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                onNavigate('home');
                onClose();
              }}
              className="flex items-center gap-2 p-3 rounded-2xl lush-card text-xs font-semibold text-white active:scale-95"
            >
              <Home className="w-4 h-4 text-rose-400" />
              <span>Home Store</span>
            </button>

            <button
              onClick={() => {
                onNavigate('track');
                onClose();
              }}
              className="flex items-center gap-2 p-3 rounded-2xl lush-card text-xs font-semibold text-white active:scale-95"
            >
              <PackageSearch className="w-4 h-4 text-sky-400" />
              <span>Track Order</span>
            </button>

            <button
              onClick={() => {
                onNavigate('wishlist');
                onClose();
              }}
              className="flex items-center justify-between p-3 rounded-2xl lush-card text-xs font-semibold text-white active:scale-95"
            >
              <span className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-pink-400" />
                <span>Saved</span>
              </span>
              {wishlist.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-[10px]">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              onClick={() => {
                onNavigate('profile');
                onClose();
              }}
              className="flex items-center gap-2 p-3 rounded-2xl lush-card text-xs font-semibold text-white active:scale-95"
            >
              <User className="w-4 h-4 text-emerald-400" />
              <span className="truncate">
                {currentUser ? currentUser.name.split(' ')[0] : 'Login / Sign Up'}
              </span>
            </button>
          </div>

          {/* Privacy Mode Toggle Card */}
          <button
            onClick={toggleDiscreetMode}
            className={`w-full p-3.5 rounded-2xl border flex items-center justify-between text-xs font-semibold transition-colors ${
              discreetMode
                ? 'bg-amber-500/20 border-amber-400/40 text-amber-200'
                : 'lush-card text-zinc-200'
            }`}
          >
            <span className="flex items-center gap-2.5">
              {discreetMode ? <EyeOff className="w-4 h-4 text-amber-300" /> : <Eye className="w-4 h-4 text-emerald-400" />}
              <span>{discreetMode ? 'Privacy Blur is ON' : 'Turn On Privacy Blur'}</span>
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10">
              {discreetMode ? 'Tap to Show' : 'Hide Photos'}
            </span>
          </button>

          {/* Price Shortcuts */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300/90 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5" />
              <span>Shop by Budget (PKR)</span>
            </p>
            <div className="grid grid-cols-2 gap-2">
              {PRICE_SHORTCUTS.map((ps) => (
                <button
                  key={ps.value}
                  onClick={() => {
                    onSelectPriceBucket(ps.value);
                    onClose();
                  }}
                  className="px-3 py-2.5 rounded-xl bg-[#1a1026] hover:bg-rose-600/20 border border-rose-200/10 text-xs font-medium text-zinc-200 text-left active:scale-95"
                >
                  {ps.label}
                </button>
              ))}
            </div>
          </div>

          {/* Categories List */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-rose-300">
              All Categories ({categories.length - 1})
            </p>
            <div className="space-y-1.5">
              {categories.map((cat) => {
                const active = selectedCategory === cat.name;
                return (
                  <button
                    key={cat.name}
                    onClick={() => {
                      onSelectCategory(cat.name);
                      onClose();
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-xl flex items-center justify-between text-xs font-medium border transition-colors active:scale-[0.98] ${
                      active
                        ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white border-rose-400/50'
                        : 'bg-[#170f22] text-zinc-200 border-white/8 hover:border-rose-300/30'
                    }`}
                  >
                    <span className="truncate">{cat.name}</span>
                    <span className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                          active ? 'bg-black/25 text-white' : 'bg-white/10 text-zinc-400'
                        }`}
                      >
                        {cat.count}
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="p-4 border-t border-rose-200/10 bg-[#0c0713] space-y-2.5">
          <a
            href={buildWhatsAppOrderUrl(
              `Assalam-o-Alaikum ${settings.storeName}, I need help choosing a product.`,
              settings.whatsappNumber
            )}
            target="_blank"
            rel="noreferrer"
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Chat on WhatsApp</span>
          </a>
          <div className="flex items-center justify-center gap-1.5 text-[10px] text-zinc-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>100% Plain Private Delivery Across Pakistan</span>
          </div>
        </div>
      </aside>
    </div>
  );
};
