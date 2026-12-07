import React from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const AgeGateModal: React.FC = () => {
  const { ageVerified, verifyAge } = useStore();

  if (ageVerified) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl">
      <div className="w-full max-w-md rounded-3xl bg-[#14111b] border border-rose-500/30 p-7 text-center space-y-5 shadow-2xl">
        <div className="w-14 h-14 rounded-2xl bg-rose-500/15 border border-rose-400/30 text-rose-400 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <span className="text-[11px] uppercase tracking-[0.2em] text-rose-400 font-semibold">
            18+ Adults Only
          </span>
          <h2 className="font-serif-display text-3xl font-bold text-white">
            Welcome to VelvetBox PK
          </h2>
          <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
            This store contains adult wellness &amp; intimate products intended strictly for adults
            aged <strong>18 years or older</strong>. All Pakistan deliveries ship in 100% plain
            unmarked boxes.
          </p>
        </div>

        <div className="space-y-2.5 pt-1">
          <button
            onClick={verifyAge}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>I am 18+ — Enter Discreet Store</span>
          </button>
          <a
            href="https://www.google.com.pk"
            className="block w-full py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 text-zinc-400 text-xs font-medium"
          >
            Exit Website
          </a>
        </div>
      </div>
    </div>
  );
};
