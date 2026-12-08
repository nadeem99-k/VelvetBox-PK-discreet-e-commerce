import React from 'react';
import { MessageCircle, ShieldCheck, Sparkles } from 'lucide-react';
import { ActivePage } from './Navbar';
import { buildWhatsAppOrderUrl } from '../data/pakistan';

interface FooterProps {
  onNavigate: (page: ActivePage) => void;
  onSelectCategory: (cat: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onSelectCategory }) => {
  const categories = [
    'Full-Body Dolls',
    'Torso & Curves',
    'Realistic Silicone & TPE',
    'Vibrating & Interactive',
    'Pocket & Travel',
    'Specialty Collection',
  ];

  return (
    <footer className="border-t border-white/10 bg-[#07060a] mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-rose-500 to-rose-800 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-serif-display text-2xl font-bold text-white">VelvetBox PK</span>
          </div>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Pakistan’s discreet adult wellness boutique. Imported medical-grade TPE &amp; silicone
            products delivered nationwide in unmarked boxes.
          </p>
          <div className="inline-flex items-center gap-1.5 text-[11px] text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
            <span>18+ Adults Only • 100% Confidential</span>
          </div>
        </div>

        <div className="space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-white">Collections</h4>
          <ul className="space-y-1.5 text-xs text-zinc-400">
            {categories.map((cat) => (
              <li key={cat}>
                <button
                  onClick={() => {
                    onSelectCategory(cat);
                    onNavigate('home');
                    window.scrollTo({ top: 450, behavior: 'smooth' });
                  }}
                  className="hover:text-rose-300 transition-colors cursor-pointer"
                >
                  {cat}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-white">Customer Care</h4>
          <ul className="space-y-1.5 text-xs text-zinc-400">
            <li>
              <button
                onClick={() => onNavigate('track')}
                className="hover:text-rose-300 cursor-pointer"
              >
                Track Your Parcel
              </button>
            </li>
            <li>
              <button
                onClick={() => onNavigate('checkout')}
                className="hover:text-rose-300 cursor-pointer"
              >
                Cash on Delivery Checkout
              </button>
            </li>
            <li>
              <button
                onClick={() => onNavigate('wishlist')}
                className="hover:text-rose-300 cursor-pointer"
              >
                Saved Wishlist
              </button>
            </li>
            <li>
              <button
                onClick={() => onNavigate('admin')}
                className="hover:text-rose-300 cursor-pointer"
              >
                Orders &amp; Dispatch Console
              </button>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-white">
            Pakistan Support
          </h4>
          <p className="text-xs text-zinc-400">
            Free Delivery on Cash • Easypaisa: 0342-2168420 (Rashed Ali)
          </p>
          <a
            href={buildWhatsAppOrderUrl('Assalam-o-Alaikum VelvetBox PK, I have a question about a discreet order.')}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 text-xs font-semibold"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp Concierge</span>
          </a>
        </div>
      </div>

      <div className="border-t border-white/5 py-4 px-4 text-center text-[11px] text-zinc-500">
        © {new Date().getFullYear()} VelvetBox PK • Nationwide Discreet Delivery Across Pakistan
      </div>
    </footer>
  );
};
