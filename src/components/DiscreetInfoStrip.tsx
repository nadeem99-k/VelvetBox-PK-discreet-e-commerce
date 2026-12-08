import React, { useState } from 'react';
import { ChevronDown, MapPin, ShieldCheck, Smartphone, Truck } from 'lucide-react';

const FAQS = [
  {
    q: 'How do I place an order?',
    a: 'Step 1: Pick any product and tap "Order Now". Step 2: Enter your Name, Phone Number, City, and Address. Step 3: On the payment step, send 50% advance via Easypaisa (details appear after your address), upload your payment screenshot, and place your order.',
  },
  {
    q: 'Why is 50% advance payment required first?',
    a: 'It confirms genuine orders and prevents uncollected returns. Every item is hygiene-sealed in a plain private box and cannot be resold if refused at the doorstep. You pay the remaining 50% cash to the rider on delivery.',
  },
  {
    q: 'Are there any delivery charges in Pakistan?',
    a: 'No! Delivery is 100% FREE (Rs. 0) across all cities in Pakistan — including Lahore, Karachi, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar, and 150+ towns.',
  },
  {
    q: 'Will anyone know what is inside my parcel?',
    a: 'Never. Every order ships in a plain brown or black box with no product name or logo outside. The parcel slip only says "Personal Care / Home Item".',
  },
];

export const DiscreetInfoStrip: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 py-8 sm:py-12 border-t border-white/5 space-y-8 sm:space-y-12">
      {/* Easy 3-Step Visual Guide */}
      <div className="rounded-2xl sm:rounded-3xl bg-[#13101a] border border-white/10 p-4 sm:p-10">
        <div className="max-w-2xl mb-5 sm:mb-8">
          <span className="text-[11px] sm:text-xs uppercase tracking-[0.2em] text-emerald-400 font-semibold">
            Simple Checkout • Free Delivery
          </span>
          <h2 className="font-serif-display text-2xl sm:text-4xl font-bold text-white mt-1">
            How to Buy in 3 Easy Steps
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-5">
          <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.03] border border-white/8 flex md:block items-start gap-3.5 md:space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-400/25 flex items-center justify-center text-rose-300 shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-white">
                1. Enter Delivery Details
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed mt-1">
                Pick your product with <strong>Free Delivery on Cash</strong> and fill in your
                Name, Phone, City, and Address.
              </p>
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.03] border border-white/8 flex md:block items-start gap-3.5 md:space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/25 flex items-center justify-center text-amber-300 shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-white">
                2. Pay 50% Half Advance
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed mt-1">
                On the payment step, send 50% via Easypaisa and upload your payment screenshot to
                confirm your order.
              </p>
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.03] border border-white/8 flex md:block items-start gap-3.5 md:space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center text-emerald-300 shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-white">
                3. Pay Remaining 50% Cash
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed mt-1">
                Your plain private box ships with <strong>Rs. 0 delivery fee</strong>. Pay the
                remaining 50% cash to the rider.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* FAQ Accordion */}
      <div className="grid lg:grid-cols-12 gap-5 sm:gap-8 items-start">
        <div className="lg:col-span-4 space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>Quick Help</span>
          </div>
          <h3 className="font-serif-display text-2xl sm:text-3xl font-bold text-white">
            Frequently Asked Questions
          </h3>
          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
            Simple answers about Free Delivery, 50% advance payment, and private plain packaging.
          </p>
        </div>

        <div className="lg:col-span-8 space-y-2.5 sm:space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={faq.q}
                className="rounded-2xl bg-[#13101a] border border-white/10 overflow-hidden"
              >
                <button
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full px-4 sm:px-5 py-3.5 sm:py-4 flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <span className="text-xs sm:text-sm font-semibold text-white leading-snug">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-rose-400' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 sm:px-5 pb-4 text-xs sm:text-sm text-zinc-300 leading-relaxed border-t border-white/5 pt-3">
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
