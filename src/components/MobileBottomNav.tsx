import React from 'react';
import { Eye, EyeOff, Home, Menu, PackageSearch, ShoppingBag } from 'lucide-react';
import { ActivePage } from './Navbar';
import { useStore } from '../context/StoreContext';

interface MobileBottomNavProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
  onOpenMenu: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activePage,
  onNavigate,
  onOpenMenu,
}) => {
  const { cartCount, discreetMode, toggleDiscreetMode, setIsCartOpen } = useStore();

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 glass-panel border-t border-rose-300/20 pb-safe shadow-[0_-10px_35px_rgba(0,0,0,0.75)]"
    >
      <div className="grid grid-cols-5 h-16 items-center px-1.5">
        <button
          onClick={() => onNavigate('home')}
          className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition-colors cursor-pointer ${
            activePage === 'home' ? 'text-rose-400 bg-rose-500/10' : 'text-zinc-300 active:text-white'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-semibold">Home</span>
        </button>

        <button
          onClick={onOpenMenu}
          className="flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-zinc-300 active:text-white transition-colors cursor-pointer"
        >
          <Menu className="w-5 h-5 text-amber-300" />
          <span className="text-[10px] font-semibold">Categories</span>
        </button>

        <button
          onClick={toggleDiscreetMode}
          className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition-colors cursor-pointer ${
            discreetMode ? 'text-amber-300 bg-amber-500/10' : 'text-zinc-300 active:text-white'
          }`}
        >
          {discreetMode ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          <span className="text-[10px] font-semibold">
            {discreetMode ? 'Blur ON' : 'Privacy'}
          </span>
        </button>

        <button
          onClick={() => onNavigate('track')}
          className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition-colors cursor-pointer ${
            activePage === 'track' ? 'text-rose-400 bg-rose-500/10' : 'text-zinc-300 active:text-white'
          }`}
        >
          <PackageSearch className="w-5 h-5" />
          <span className="text-[10px] font-semibold">Track</span>
        </button>

        <button
          onClick={() => setIsCartOpen(true)}
          className="relative flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-white cursor-pointer"
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5 text-rose-400" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-gradient-to-r from-rose-600 to-amber-500 text-[10px] font-bold text-white flex items-center justify-center shadow">
                {cartCount}
              </span>
            )}
          </div>
          <span className="text-[10px] font-semibold text-rose-200">Cart</span>
        </button>
      </div>
    </nav>
  );
};
