import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  CreditCard,
  Lock,
  MapPin,
  MessageCircle,
  Package,
  Printer,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  ADVANCE_ACCOUNTS,
  buildWhatsAppOrderUrl,
  COURIER_OPTIONS,
  formatPKR,
  FREE_SHIPPING_THRESHOLD,
  PACKAGING_OPTIONS,
  PAKISTAN_PROVINCES,
  PAYMENT_METHODS,
} from '../data/pakistan';
import { OrderRecord } from '../types';

interface CheckoutPageProps {
  onBack: () => void;
  onTrackOrder: (trackingId: string) => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({ onBack, onTrackOrder }) => {
  const {
    cart,
    subtotal,
    discountAmount,
    promoCode,
    clearCart,
    saveLocalOrder,
    notify,
    discreetMode,
  } = useStore();

  const provinces = Object.keys(PAKISTAN_PROVINCES);
  const [province, setProvince] = useState(provinces[0]);
  const [city, setCity] = useState(PAKISTAN_PROVINCES[provinces[0]][0]);
  const [customCity, setCustomCity] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [courierId, setCourierId] = useState(COURIER_OPTIONS[0].id);
  const [packaging, setPackaging] = useState(PACKAGING_OPTIONS[0]);
  const [slipLabel, setSlipLabel] = useState('Personal Care & Wellness Item');
  const [paymentId, setPaymentId] = useState('cod');
  const [advanceChannel, setAdvanceChannel] = useState(ADVANCE_ACCOUNTS[0].label);
  const [paymentRef, setPaymentRef] = useState('');
  const [acceptedCodPolicy, setAcceptedCodPolicy] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);

  const selectedCourier = COURIER_OPTIONS.find((c) => c.id === courierId) || COURIER_OPTIONS[0];
  const selectedPayment = PAYMENT_METHODS.find((p) => p.id === paymentId) || PAYMENT_METHODS[0];
  const deliveryFee =
    subtotal >= FREE_SHIPPING_THRESHOLD && selectedCourier.id !== 'same-day-rider'
      ? 0
      : selectedCourier.baseFee;
  const grandTotal = Math.max(0, subtotal - discountAmount + deliveryFee);

  const isCod = selectedPayment.isCod;
  const advancePayableNow = isCod ? Math.ceil(grandTotal * 0.5) : grandTotal;
  const codBalanceOnDelivery = isCod ? grandTotal - advancePayableNow : 0;

  const handleProvinceChange = (nextProv: string) => {
    setProvince(nextProv);
    const cities = PAKISTAN_PROVINCES[nextProv] || [];
    setCity(cities[0] || 'Other');
  };

  const copyAccount = (id: string, num: string) => {
    navigator.clipboard?.writeText(num);
    setCopiedId(id);
    notify(`Copied ${num} to clipboard`, 'emerald');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const finalCity = city === 'Other' ? customCity.trim() : city;
    if (!name.trim() || !phone.trim() || !finalCity || !address.trim()) {
      notify('Please fill in your Name, Mobile Number, City, and Delivery Address.', 'amber');
      return;
    }

    if (isCod && !acceptedCodPolicy) {
      notify('Please confirm the 50% Advance COD policy to continue.', 'amber');
      return;
    }

    setSubmitting(true);
    const payload = {
      customer: {
        name: name.trim(),
        phone: phone.trim(),
        whatsapp: whatsapp.trim() || phone.trim(),
        province,
        city: finalCity,
        address: address.trim(),
      },
      delivery: {
        courier: selectedCourier.name,
        packaging,
        slipLabel,
        fee: deliveryFee,
      },
      paymentMethod: selectedPayment.name,
      advanceChannel: isCod ? advanceChannel : selectedPayment.name,
      paymentReference: paymentRef.trim(),
      promoCode,
      subtotal,
      discount: discountAmount,
      total: grandTotal,
      notes: notes.trim(),
      items: cart.map((i) => ({
        id: i.product.id,
        slug: i.product.slug,
        title: i.product.title,
        price: i.product.price,
        quantity: i.quantity,
        image: i.product.image,
      })),
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        if (res.status === 400 && errData.error) {
          notify(errData.error, 'amber');
          setSubmitting(false);
          return;
        }
        throw new Error('API fallback');
      }
      const order: OrderRecord = await res.json();
      saveLocalOrder(order);
      clearCart();
      setConfirmedOrder(order);
      notify(`Order ${order.trackingId} placed!`, 'emerald');
    } catch {
      const now = new Date().toISOString();
      const fallbackOrder: OrderRecord = {
        ...payload,
        trackingId: `VBP-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        createdAt: now,
        status: 'Order Placed',
        paymentStatus: 'Pending Verification',
        advanceAmount: advancePayableNow,
        codRemainingAmount: codBalanceOnDelivery,
        timeline: [
          {
            status: 'Order Placed',
            timestamp: now,
            note: 'Order saved locally. Send 50% advance screenshot on WhatsApp to dispatch.',
          },
        ],
      };
      saveLocalOrder(fallbackOrder);
      clearCart();
      setConfirmedOrder(fallbackOrder);
      notify(`Order ${fallbackOrder.trackingId} saved!`, 'emerald');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    const waText = `Assalam-o-Alaikum VelvetBox PK! My order ${confirmedOrder.trackingId} is placed for ${confirmedOrder.customer.city}. Total: ${formatPKR(confirmedOrder.total)} | Advance Payable Now: ${formatPKR(confirmedOrder.advanceAmount)} via ${confirmedOrder.advanceChannel || confirmedOrder.paymentMethod}${confirmedOrder.paymentReference ? ` (TID: ${confirmedOrder.paymentReference})` : ''} | Remaining COD: ${formatPKR(confirmedOrder.codRemainingAmount)}.`;

    return (
      <div className="max-w-3xl mx-auto px-3 sm:px-6 py-8 sm:py-12 animate-fade-up">
        <div className="rounded-3xl bg-[#13101a] border border-emerald-500/30 p-5 sm:p-10 space-y-6 text-center shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-400 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.2em] text-emerald-400 font-semibold">
              Order Received • Pending Advance Verification
            </p>
            <h1 className="font-serif-display text-2xl sm:text-4xl font-bold text-white">
              Shukriya, {confirmedOrder.customer.name}!
            </h1>
            <p className="text-xs sm:text-sm text-zinc-300 max-w-lg mx-auto">
              Save your Tracking ID below. Once your{' '}
              <strong className="text-amber-300">
                {formatPKR(confirmedOrder.advanceAmount)}
              </strong>{' '}
              advance transfer is confirmed, your plain unmarked parcel will be dispatched immediately.
            </p>
          </div>

          <div className="inline-block px-6 py-3 rounded-2xl bg-white/5 border border-white/15">
            <p className="text-[11px] text-zinc-400 uppercase tracking-wider">Tracking ID</p>
            <p className="text-xl sm:text-2xl font-mono font-bold text-rose-300 tracking-wider">
              {confirmedOrder.trackingId}
            </p>
          </div>

          {/* Payment Split Summary */}
          <div className="grid sm:grid-cols-3 gap-3 text-left text-xs">
            <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10">
              <p className="text-zinc-400">Order Total</p>
              <p className="text-lg font-bold text-white mt-0.5">{formatPKR(confirmedOrder.total)}</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-400/30">
              <p className="text-amber-200">Advance Payable Now</p>
              <p className="text-lg font-bold text-amber-300 mt-0.5">
                {formatPKR(confirmedOrder.advanceAmount)}
              </p>
              <p className="text-[11px] text-amber-200/80">Via {confirmedOrder.advanceChannel}</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-400/30">
              <p className="text-emerald-200">Remaining Cash on Delivery</p>
              <p className="text-lg font-bold text-emerald-300 mt-0.5">
                {formatPKR(confirmedOrder.codRemainingAmount)}
              </p>
              <p className="text-[11px] text-emerald-200/80">Pay to courier rider</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 text-left text-xs bg-white/[0.03] border border-white/8 rounded-2xl p-4">
            <div>
              <p className="text-zinc-400">Delivery Destination</p>
              <p className="text-white font-semibold mt-0.5">
                {confirmedOrder.customer.city}, {confirmedOrder.customer.province}
              </p>
              <p className="text-zinc-300 mt-0.5">{confirmedOrder.customer.address}</p>
            </div>
            <div>
              <p className="text-zinc-400">Courier &amp; Discreet Slip</p>
              <p className="text-white font-semibold mt-0.5">{confirmedOrder.delivery.courier}</p>
              <p className="text-emerald-300 mt-0.5">{confirmedOrder.delivery.packaging}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <a
              href={buildWhatsAppOrderUrl(waText)}
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto px-6 py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-lg"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Send Advance Screenshot on WhatsApp</span>
            </a>
            <button
              onClick={() => onTrackOrder(confirmedOrder.trackingId)}
              className="w-full sm:w-auto px-6 py-3 rounded-full bg-gradient-to-r from-rose-600 to-rose-500 text-white text-sm font-semibold cursor-pointer"
            >
              Track Parcel Live
            </button>
            <button
              onClick={() => window.print()}
              className="w-full sm:w-auto px-5 py-3 rounded-full bg-white/5 border border-white/10 text-zinc-200 text-sm font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Slip</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-serif-display text-3xl font-bold text-white">Your bag is empty</h1>
        <p className="text-sm text-zinc-400">Add products before proceeding to Pakistan checkout.</p>
        <button
          onClick={onBack}
          className="px-6 py-3 rounded-full bg-rose-600 text-white text-sm font-semibold cursor-pointer"
        >
          Browse Catalog
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-5 sm:space-y-6 animate-fade-up">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs sm:text-sm text-zinc-300 hover:text-white bg-white/5 px-4 py-2 rounded-full border border-white/10 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Store</span>
      </button>

      <div>
        <h1 className="font-serif-display text-2xl sm:text-4xl font-bold text-white">
          Discreet Pakistan Checkout
        </h1>
        <p className="text-xs sm:text-sm text-zinc-400 mt-1">
          All shipments leave in sealed unmarked cartons. COD orders require 50% advance confirmation.
        </p>
      </div>

      {/* Collapsible Mobile Summary Bar */}
      <div className="lg:hidden rounded-2xl bg-[#13101a] border border-white/10 overflow-hidden">
        <button
          type="button"
          onClick={() => setMobileSummaryOpen((v) => !v)}
          className="w-full px-4 py-3.5 flex items-center justify-between text-xs font-semibold text-white"
        >
          <span className="flex items-center gap-2">
            <Package className="w-4 h-4 text-rose-400" />
            <span>{mobileSummaryOpen ? 'Hide' : 'Show'} Summary ({cart.length} items)</span>
            <ChevronDown
              className={`w-4 h-4 text-zinc-400 transition-transform ${
                mobileSummaryOpen ? 'rotate-180' : ''
              }`}
            />
          </span>
          <span className="text-base font-bold text-rose-300">{formatPKR(grandTotal)}</span>
        </button>
        {mobileSummaryOpen && (
          <div className="px-4 pb-4 pt-2 border-t border-white/10 space-y-2.5 text-xs">
            {cart.map(({ product, quantity }) => (
              <div key={product.id} className="flex justify-between text-zinc-300">
                <span className="truncate pr-3">
                  {quantity}x {discreetMode ? `Wellness Item #${product.id}` : product.title}
                </span>
                <span className="font-semibold text-white shrink-0">
                  {formatPKR(product.price * quantity)}
                </span>
              </div>
            ))}
            <div className="pt-2 border-t border-white/10 flex justify-between text-amber-300 font-semibold">
              <span>Pay Now ({isCod ? '50% Advance' : 'Full'}):</span>
              <span>{formatPKR(advancePayableNow)}</span>
            </div>
            {isCod && (
              <div className="flex justify-between text-emerald-300 font-semibold">
                <span>Pay Rider on Delivery (50% COD):</span>
                <span>{formatPKR(codBalanceOnDelivery)}</span>
              </div>
            )}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="grid lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        {/* Left Form */}
        <div className="lg:col-span-7 space-y-5 sm:space-y-6">
          {/* Contact & Address */}
          <div className="p-4 sm:p-6 rounded-3xl bg-[#13101a] border border-white/10 space-y-4">
            <div className="flex items-center gap-2 text-sm sm:text-base font-semibold text-white">
              <MapPin className="w-4 h-4 text-rose-400" />
              <span>1. Recipient &amp; Pakistan Delivery Address</span>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5 sm:gap-4">
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">
                  Full Name (or Receiver Alias) *
                </label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Bilal Ahmed"
                  className="w-full bg-white/5 border border-white/10 focus:border-rose-400/50 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">
                  Mobile Number (Pakistan) *
                </label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="03XX-XXXXXXX"
                  className="w-full bg-white/5 border border-white/10 focus:border-rose-400/50 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">Province / Region *</label>
                <select
                  value={province}
                  onChange={(e) => handleProvinceChange(e.target.value)}
                  className="w-full bg-[#1a1624] border border-white/10 focus:border-rose-400/50 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-white outline-none"
                >
                  {provinces.map((prov) => (
                    <option key={prov} value={prov}>
                      {prov}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">City *</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-[#1a1624] border border-white/10 focus:border-rose-400/50 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-white outline-none"
                >
                  {(PAKISTAN_PROVINCES[province] || []).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                  <option value="Other">Other City / Town</option>
                </select>
              </div>
            </div>

            {city === 'Other' && (
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">Enter Your City / Tehsil *</label>
                <input
                  required
                  type="text"
                  value={customCity}
                  onChange={(e) => setCustomCity(e.target.value)}
                  placeholder="Enter city name"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-white outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">
                Street Address / Sector / Courier Self-Pickup Branch *
              </label>
              <textarea
                required
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House / Flat #, Street, Sector / Town (or 'TCS Office Self-Collection')"
                className="w-full bg-white/5 border border-white/10 focus:border-rose-400/50 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-white outline-none"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5 sm:gap-4">
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">
                  WhatsApp (for discreet tracking)
                </label>
                <input
                  type="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="Optional if same as mobile"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">
                  Special Delivery Instructions
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Call before arrival"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-white outline-none"
                />
              </div>
            </div>
          </div>

          {/* Courier & Discreet Packaging */}
          <div className="p-4 sm:p-6 rounded-3xl bg-[#13101a] border border-white/10 space-y-4">
            <div className="flex items-center gap-2 text-sm sm:text-base font-semibold text-white">
              <Truck className="w-4 h-4 text-sky-400" />
              <span>2. Courier &amp; Discreet Packaging</span>
            </div>

            <div className="space-y-2.5">
              {COURIER_OPTIONS.map((c) => {
                const active = courierId === c.id;
                const fee =
                  subtotal >= FREE_SHIPPING_THRESHOLD && c.id !== 'same-day-rider' ? 0 : c.baseFee;
                return (
                  <label
                    key={c.id}
                    className={`flex items-start justify-between gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all ${
                      active
                        ? 'bg-rose-500/10 border-rose-400/50'
                        : 'bg-white/[0.02] border-white/10 hover:bg-white/[0.05]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="courier"
                        checked={active}
                        onChange={() => setCourierId(c.id)}
                        className="mt-1 accent-rose-500"
                      />
                      <div>
                        <p className="text-xs sm:text-sm font-semibold text-white">
                          {c.name}{' '}
                          <span className="text-[11px] font-normal text-emerald-400">({c.eta})</span>
                        </p>
                        <p className="text-[11px] sm:text-xs text-zinc-400 mt-0.5">{c.note}</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-white shrink-0">
                      {fee === 0 ? 'FREE' : formatPKR(fee)}
                    </span>
                  </label>
                );
              })}
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5 pt-1">
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">Outer Box Style</label>
                <select
                  value={packaging}
                  onChange={(e) => setPackaging(e.target.value)}
                  className="w-full bg-[#1a1624] border border-white/10 rounded-xl px-3 py-2.5 text-sm sm:text-xs text-white outline-none"
                >
                  {PACKAGING_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">Courier Slip Description</label>
                <select
                  value={slipLabel}
                  onChange={(e) => setSlipLabel(e.target.value)}
                  className="w-full bg-[#1a1624] border border-white/10 rounded-xl px-3 py-2.5 text-sm sm:text-xs text-white outline-none"
                >
                  <option value="Personal Care & Wellness Item">Personal Care &amp; Wellness Item</option>
                  <option value="Home Decor / Silicone Craft">Home Decor / Silicone Craft</option>
                  <option value="Gift Parcel (Confidential)">Gift Parcel (Confidential)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Payment Method + 50% Advance COD Policy */}
          <div className="p-4 sm:p-6 rounded-3xl bg-[#13101a] border border-white/10 space-y-4">
            <div className="flex items-center gap-2 text-sm sm:text-base font-semibold text-white">
              <CreditCard className="w-4 h-4 text-emerald-400" />
              <span>3. Payment Method (50% Advance on COD)</span>
            </div>

            {/* Clear 50% COD Explainer Banner */}
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-400/30 space-y-2">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-100 space-y-1">
                  <p className="font-semibold text-amber-200">
                    Important COD Policy: 50% Advance Payment Required Before Dispatch
                  </p>
                  <p className="leading-relaxed text-amber-100/85">
                    To protect discreet hygiene-sealed parcels from fake bookings or uncollected
                    courier returns, Cash on Delivery orders require <strong>50% advance</strong>{' '}
                    via JazzCash, Easypaisa, or Bank Transfer. You pay the remaining{' '}
                    <strong>50% cash</strong> to the rider upon receiving your parcel.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              {PAYMENT_METHODS.map((pm) => {
                const active = paymentId === pm.id;
                return (
                  <label
                    key={pm.id}
                    className={`block p-3.5 rounded-2xl border cursor-pointer transition-all ${
                      active
                        ? 'bg-emerald-500/10 border-emerald-400/40'
                        : 'bg-white/[0.02] border-white/10 hover:bg-white/[0.05]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <input
                          type="radio"
                          name="payment"
                          checked={active}
                          onChange={() => setPaymentId(pm.id)}
                          className="accent-emerald-500"
                        />
                        <span className="text-xs sm:text-sm font-semibold text-white">{pm.name}</span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] text-zinc-200 shrink-0">
                        {pm.badge}
                      </span>
                    </div>
                    <p className="text-[11px] sm:text-xs text-zinc-400 mt-1 ml-6">{pm.description}</p>
                    {active && !pm.isCod && (
                      <div className="mt-2 ml-6 p-2.5 rounded-xl bg-black/30 border border-white/8 text-[11px] text-emerald-200">
                        {pm.instructions}
                      </div>
                    )}
                  </label>
                );
              })}
            </div>

            {/* Advance Payment Accounts & Split Box */}
            <div className="p-4 rounded-2xl bg-black/35 border border-white/10 space-y-3.5">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/25">
                  <p className="text-amber-200/80">
                    {isCod ? 'Pay Now (50% Advance)' : 'Pay Now (100% Full)'}
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-amber-300 mt-0.5">
                    {formatPKR(advancePayableNow)}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-400/25">
                  <p className="text-emerald-200/80">Pay Rider on Delivery</p>
                  <p className="text-lg sm:text-xl font-bold text-emerald-300 mt-0.5">
                    {formatPKR(codBalanceOnDelivery)}
                  </p>
                </div>
              </div>

              {isCod && (
                <div>
                  <label className="block text-xs text-zinc-300 font-medium mb-2">
                    Select Account for 50% Advance ({formatPKR(advancePayableNow)}):
                  </label>
                  <div className="space-y-2">
                    {ADVANCE_ACCOUNTS.map((acc) => {
                      const selected = advanceChannel === acc.label;
                      return (
                        <div
                          key={acc.id}
                          onClick={() => setAdvanceChannel(acc.label)}
                          className={`p-3 rounded-xl border flex items-center justify-between gap-2 cursor-pointer transition-all ${
                            selected
                              ? 'bg-rose-500/10 border-rose-400/40'
                              : 'bg-white/[0.02] border-white/10'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-white">{acc.label}</p>
                            <p className="text-[11px] text-zinc-400 truncate">
                              {acc.accountTitle} •{' '}
                              <span className="text-zinc-200 font-mono">{acc.accountNumber}</span>
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              copyAccount(acc.id, acc.accountNumber);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] text-white inline-flex items-center gap-1 shrink-0 cursor-pointer"
                          >
                            {copiedId === acc.id ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                            <span>{copiedId === acc.id ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">
                  Transaction ID / TID (Optional — or send screenshot on WhatsApp after placing order)
                </label>
                <input
                  type="text"
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                  placeholder="e.g. JC-849201 or Easypaisa TID"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-white outline-none"
                />
              </div>

              {isCod && (
                <label className="flex items-start gap-2.5 text-xs text-zinc-300 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={acceptedCodPolicy}
                    onChange={(e) => setAcceptedCodPolicy(e.target.checked)}
                    className="mt-0.5 accent-rose-500"
                  />
                  <span>
                    I understand that <strong>50% advance ({formatPKR(advancePayableNow)})</strong>{' '}
                    confirms my COD parcel for dispatch and the remaining{' '}
                    <strong>{formatPKR(codBalanceOnDelivery)}</strong> will be paid in cash to the rider.
                  </span>
                </label>
              )}
            </div>

            {/* Mobile Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="lg:hidden w-full py-4 rounded-2xl bg-gradient-to-r from-rose-600 to-rose-500 text-white font-bold text-sm shadow-xl shadow-rose-950/60 active:scale-[0.98] transition-transform"
            >
              {submitting
                ? 'Placing Order...'
                : `Confirm Order • Pay Now ${formatPKR(advancePayableNow)}`}
            </button>
          </div>
        </div>

        {/* Right Summary (Desktop sticky) */}
        <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-24 rounded-3xl bg-[#13101a] border border-white/10 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-white text-base flex items-center gap-2">
              <Package className="w-4 h-4 text-rose-400" />
              <span>Order Summary ({cart.length} items)</span>
            </h2>
            <span className="text-[11px] text-emerald-400">Sealed &amp; Private</span>
          </div>

          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {cart.map(({ product, quantity }) => (
              <div key={product.id} className="flex items-center gap-3 text-xs">
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#1a1624] shrink-0 relative">
                  <img
                    src={product.image}
                    alt={product.title}
                    className={`w-full h-full object-cover ${discreetMode ? 'blur-lg' : ''}`}
                  />
                  {discreetMode && <Lock className="w-3.5 h-3.5 text-amber-300 absolute inset-0 m-auto" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium line-clamp-1">
                    {discreetMode ? `Wellness Item #${product.id}` : product.title}
                  </p>
                  <p className="text-zinc-400">Qty: {quantity}</p>
                </div>
                <span className="font-semibold text-white">
                  {formatPKR(product.price * quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2 pt-4 border-t border-white/10 text-xs">
            <div className="flex justify-between text-zinc-400">
              <span>Items Subtotal</span>
              <span className="text-zinc-200">{formatPKR(subtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-400">
                <span>Promo ({promoCode})</span>
                <span>-{formatPKR(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-zinc-400">
              <span>{selectedCourier.name}</span>
              <span className={deliveryFee === 0 ? 'text-emerald-400 font-semibold' : 'text-zinc-200'}>
                {deliveryFee === 0 ? 'FREE' : formatPKR(deliveryFee)}
              </span>
            </div>
            <div className="flex justify-between text-base font-bold text-white pt-3 border-t border-white/10">
              <span>Order Total</span>
              <span>{formatPKR(grandTotal)}</span>
            </div>
            <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-400/25 space-y-1">
              <div className="flex justify-between text-amber-200 font-semibold">
                <span>{isCod ? 'Pay Now (50% Advance):' : 'Pay Now (Full):'}</span>
                <span>{formatPKR(advancePayableNow)}</span>
              </div>
              <div className="flex justify-between text-emerald-300 font-semibold">
                <span>Pay Rider on Delivery:</span>
                <span>{formatPKR(codBalanceOnDelivery)}</span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 disabled:opacity-60 text-white font-bold text-sm shadow-xl shadow-rose-950/60 transition-all cursor-pointer"
          >
            {submitting
              ? 'Placing Discreet Order...'
              : `Confirm Order • Advance ${formatPKR(advancePayableNow)}`}
          </button>

          <div className="flex items-center gap-2 text-[11px] text-zinc-400 justify-center">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>100% Confidential Billing &amp; Unmarked Packaging</span>
          </div>
        </div>
      </form>
    </div>
  );
};
