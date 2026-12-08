import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, MapPin, ShieldCheck, Smartphone, Upload } from 'lucide-react';
import { EASYPAISA_ACCOUNT } from '../data/pakistan';

const FAQS = [
  {
    q: 'Order karne ka asaan tareeqa kya hai? (How to buy?)',
    a: 'Step 1: Product select karein aur "Order Now" dabain. Step 2: Apna Name, Phone Number, City aur Address likhein. Step 3: 50% Half Payment Easypaisa (03422168420 — Rashed Ali) par bhej kar screenshot upload karein aur order place karein. Delivery bilkul FREE hai!',
  },
  {
    q: 'Half payment (50% advance) pehle kyun zaroori hai?',
    a: 'Taa-ke fake orders na hon aur parcel wapis na aaye. Hum har parcel double-sealed plain private box mein bhejte hain jo open hone ke baad wapis sale nahi ho sakta. Half payment ke baad baqi 50% cash aap rider ko parcel lete waqt dein ge.',
  },
  {
    q: 'Kya delivery charges lagte hain?',
    a: 'Nahi! Poore Pakistan mein "Free Delivery on Cash" bilkul FREE (Rs. 0 delivery charges) hai.',
  },
  {
    q: 'Kya parcel ke bahar product ka naam likha hota hai?',
    a: 'Bilkul nahi! Bahar sirf plain brown ya black box hota hai aur slip par sirf "Personal Care / Home Item" likha hota hai. Rider ko bhi andar ki cheez ka pata nahi hota.',
  },
];

export const DiscreetInfoStrip: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 py-10 sm:py-12 border-t border-white/5 space-y-10 sm:space-y-12">
      {/* Easy 3-Step Visual Guide */}
      <div className="rounded-3xl bg-[#13101a] border border-white/10 p-5 sm:p-10">
        <div className="max-w-2xl mb-6 sm:mb-8">
          <span className="text-xs uppercase tracking-[0.2em] text-emerald-400 font-semibold">
            Easy Pakistani Checkout • Free Delivery
          </span>
          <h2 className="font-serif-display text-2xl sm:text-4xl font-bold text-white mt-1">
            How to Order in 3 Simple Steps
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-4 sm:gap-5">
          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/8 space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-400/25 flex items-center justify-center text-rose-300">
              <MapPin className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-white">1. Fill Delivery Details</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Select your product with <strong>Free Delivery on Cash</strong> and enter your Name,
              Phone Number, City, and Address.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/8 space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/25 flex items-center justify-center text-amber-300">
              <Smartphone className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-white">2. Send 50% on Easypaisa</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Pay 50% advance to Easypaisa{' '}
              <strong className="text-white">{EASYPAISA_ACCOUNT.number}</strong> ({EASYPAISA_ACCOUNT.title})
              and upload your payment screenshot.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/8 space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center text-emerald-300">
              <Upload className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-white">3. Pay Rest 50% Cash</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              We ship your order in a plain private box with <strong>Rs. 0 delivery charges</strong>.
              Pay the remaining 50% cash to the rider!
            </p>
          </div>
        </div>
      </div>

      {/* FAQ Accordion */}
      <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        <div className="lg:col-span-4 space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>Aasaan Sawal o Jawab</span>
          </div>
          <h3 className="font-serif-display text-2xl sm:text-3xl font-bold text-white">
            Frequently Asked Questions
          </h3>
          <p className="text-xs sm:text-sm text-zinc-400">
            Simple answers about Free Delivery, 50% Easypaisa advance, and private packaging.
          </p>
          <div className="inline-flex items-center gap-1.5 text-xs text-emerald-300 pt-1">
            <CheckCircle2 className="w-4 h-4" />
            <span>Easypaisa: {EASYPAISA_ACCOUNT.number} ({EASYPAISA_ACCOUNT.title})</span>
          </div>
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
