import React, { useState } from 'react';
import { Lock, MessageCircle, ShieldCheck, Sparkles, Truck, X } from 'lucide-react';
import { ActivePage } from './Navbar';
import { buildWhatsAppOrderUrl } from '../data/pakistan';
import { useStore } from '../context/StoreContext';

interface FooterProps {
  onNavigate: (page: ActivePage) => void;
  onSelectCategory: (cat: string) => void;
}

type PolicyModalType = 'privacy' | 'delivery' | 'terms' | null;

export const Footer: React.FC<FooterProps> = ({ onNavigate, onSelectCategory }) => {
  const { settings } = useStore();
  const [policyModal, setPolicyModal] = useState<PolicyModalType>(null);
  const [tapCount, setTapCount] = useState(0);

  const handleSecretTap = () => {
    const next = tapCount + 1;
    if (next >= 5) {
      setTapCount(0);
      onNavigate('vault');
    } else {
      setTapCount(next);
    }
  };

  const categories = [
    'Delay Pills',
    'Delay Spray',
    'Royal Honey',
    'Perfumes',
    'Full-Body Dolls',
    'Realistic Silicone & TPE',
  ];

  return (
    <footer className="border-t border-rose-200/10 bg-[#08040e] mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-rose-500 to-rose-800 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-serif-display text-2xl font-bold text-white">
              {settings.storeName}
            </span>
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
                onClick={() => onNavigate('profile')}
                className="hover:text-rose-300 cursor-pointer"
              >
                My Account &amp; Profile
              </button>
            </li>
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
                onClick={() => setPolicyModal('privacy')}
                className="hover:text-rose-300 cursor-pointer"
              >
                Discreet Packaging &amp; Privacy
              </button>
            </li>
            <li>
              <button
                onClick={() => setPolicyModal('delivery')}
                className="hover:text-rose-300 cursor-pointer"
              >
                Free Delivery &amp; Return Policy
              </button>
            </li>
            <li>
              <button
                onClick={() => setPolicyModal('terms')}
                className="hover:text-rose-300 cursor-pointer"
              >
                18+ Terms of Service
              </button>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-white">
            Pakistan Support
          </h4>
          <p className="text-xs text-zinc-400">
            {settings.freeDeliveryLabel} • 100% Plain Private Packaging
          </p>
          <a
            href={buildWhatsAppOrderUrl(
              `Assalam-o-Alaikum ${settings.storeName}, I have a question about a discreet order.`,
              settings.whatsappNumber
            )}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 text-xs font-semibold"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp Concierge</span>
          </a>
        </div>
      </div>

      <div
        onClick={handleSecretTap}
        className="border-t border-white/5 py-4 px-4 text-center text-[11px] text-zinc-500 select-none"
      >
        © {new Date().getFullYear()} {settings.storeName} • Nationwide Discreet Delivery Across
        Pakistan
      </div>

      {/* Policy Modal */}
      {policyModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
          onClick={() => setPolicyModal(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-[#14111b] border border-white/15 p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-rose-300 text-sm font-bold">
                {policyModal === 'privacy' && <Lock className="w-4 h-4" />}
                {policyModal === 'delivery' && <Truck className="w-4 h-4 text-emerald-400" />}
                {policyModal === 'terms' && <ShieldCheck className="w-4 h-4 text-amber-300" />}
                <span>
                  {policyModal === 'privacy'
                    ? 'Discreet Packaging & Privacy Policy'
                    : policyModal === 'delivery'
                    ? 'Free Delivery & Return Policy'
                    : '18+ Terms of Service'}
                </span>
              </div>
              <button
                onClick={() => setPolicyModal(null)}
                className="w-8 h-8 rounded-full bg-white/10 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {policyModal === 'privacy' && (
              <div className="space-y-2.5 text-xs text-zinc-300 leading-relaxed">
                <p>
                  Every parcel leaves our warehouse in a completely plain brown or black matte box
                  with zero logos, brand names, or product descriptions on the outside.
                </p>
                <p>
                  Courier slips list contents strictly as <strong>Personal Care / Home Item</strong>.
                  Your phone number and address are never shared with third parties and are used
                  solely for parcel delivery.
                </p>
              </div>
            )}

            {policyModal === 'delivery' && (
              <div className="space-y-2.5 text-xs text-zinc-300 leading-relaxed">
                <p>
                  We offer <strong>{settings.freeDeliveryLabel}</strong> across 150+ cities in
                  Pakistan ({settings.deliveryEta}).
                </p>
                <p>
                  Orders require a {settings.advancePercent}% advance payment to prevent uncollected
                  returns, with the remaining balance paid in cash to the rider. Damaged or wrong
                  items in sealed condition are replaced free of cost within 48 hours of delivery.
                </p>
              </div>
            )}

            {policyModal === 'terms' && (
              <div className="space-y-2.5 text-xs text-zinc-300 leading-relaxed">
                <p>
                  {settings.storeName} serves adult customers aged <strong>18 years and older</strong>{' '}
                  in Pakistan. By placing an order, you confirm that you meet the minimum age
                  requirement and provide accurate delivery contact details.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </footer>
  );
};
