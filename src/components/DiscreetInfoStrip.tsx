import React, { useState } from 'react';
import { Box, ChevronDown, Lock, ShieldCheck, Truck } from 'lucide-react';

const FAQS = [
  {
    q: 'Why is 50% advance payment required for Cash on Delivery (COD)?',
    a: 'Because adult wellness parcels are shipped in costly double-sealed discreet cartons and cannot be resold if refused at the doorstep. Paying 50% advance via JazzCash, Easypaisa, or Bank Transfer confirms genuine orders — and you pay the remaining 50% cash directly to the rider upon delivery.',
  },
  {
    q: 'Does the courier rider or anyone at home know what is inside the parcel?',
    a: 'Never. Every order is packed in a plain, unmarked brown or black matte carton with zero logos or product names. The shipping label only reads "Personal Care / Home Accessories".',
  },
  {
    q: 'Which cities in Pakistan support delivery & how much is shipping?',
    a: 'We deliver nationwide across 150+ cities including Lahore, Karachi, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar, Quetta, Gujranwala, Sialkot, Hyderabad, and AJK. Standard shipping is FREE on orders over Rs. 4,500.',
  },
  {
    q: 'Can I collect my parcel from a TCS/Leopards office instead of home?',
    a: 'Yes! During checkout, simply mention "TCS Office Self-Collection" in the address field with your nearest branch name, and pick it up privately using your CNIC.',
  },
];

export const DiscreetInfoStrip: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 py-10 sm:py-12 border-t border-white/5 space-y-10 sm:space-y-12">
      {/* 3-Step Discreet Delivery Visual */}
      <div className="rounded-3xl bg-gradient-to-br from-[#161220] to-[#0f0c15] border border-white/10 p-5 sm:p-10">
        <div className="max-w-2xl mb-6 sm:mb-8">
          <span className="text-xs uppercase tracking-[0.2em] text-rose-400 font-semibold">
            Privacy &amp; Trust in Pakistan
          </span>
          <h2 className="font-serif-display text-2xl sm:text-4xl font-bold text-white mt-1">
            How Our 100% Discreet 50/50 COD Works
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-4 sm:gap-5">
          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/8 space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-400/25 flex items-center justify-center text-rose-300">
              <Box className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-white">1. Double-Sealed Plain Carton</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Factory-sealed inside bubble wrap and placed inside a heavy-duty unmarked plain carton
              with tamper-proof tape.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/8 space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/25 flex items-center justify-center text-amber-300">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-white">2. Confirm with 50% Advance</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Pay 50% via JazzCash, Easypaisa, or Bank IBFT to confirm genuine dispatch and prevent
              uncollected parcel returns.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/8 space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center text-emerald-300">
              <Truck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-white">3. Pay Remaining 50% on Delivery</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Pay the remaining 50% in cash to the TCS, Leopards, or private city rider when your
              sealed parcel arrives.
            </p>
          </div>
        </div>
      </div>

      {/* FAQ Accordion */}
      <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        <div className="lg:col-span-4 space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>Confidentiality &amp; COD FAQ</span>
          </div>
          <h3 className="font-serif-display text-2xl sm:text-3xl font-bold text-white">
            Frequently Asked Questions
          </h3>
          <p className="text-xs sm:text-sm text-zinc-400">
            Clear answers on 50% advance COD, discreet packaging, and self-collection across Pakistan.
          </p>
        </div>

        <div className="lg:col-span-8 space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={faq.q}
                className="rounded-2xl bg-[#13101a] border border-white/10 overflow-hidden"
              >
                <button
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="text-xs sm:text-sm font-semibold text-white">{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-rose-400' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-xs sm:text-sm text-zinc-300 leading-relaxed border-t border-white/5 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
