import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  ImagePlus,
  Lock,
  MapPin,
  MessageCircle,
  Minus,
  Package,
  Plus,
  Printer,
  ShieldCheck,
  Smartphone,
  Tag,
  Trash2,
  Truck,
  Upload,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  buildWhatsAppOrderUrl,
  formatPKR,
  PACKAGING_OPTIONS,
  PAKISTAN_PROVINCES,
  SINGLE_DELIVERY_OPTION,
} from '../data/pakistan';
import { OrderRecord } from '../types';
import { CustomerAuthCard } from './CustomerAuthCard';

interface CheckoutPageProps {
  onBack: () => void;
  onTrackOrder: (trackingId: string) => void;
  onOpenProfile?: () => void;
}

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const maxW = 900;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.75));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  onBack,
  onTrackOrder,
  onOpenProfile,
}) => {
  const {
    cart,
    subtotal,
    discountAmount,
    promoCode,
    applyPromoCode,
    clearPromoCode,
    updateQuantity,
    removeFromCart,
    clearCart,
    saveLocalOrder,
    notify,
    discreetMode,
    settings,
    currentUser,
    userToken,
    refreshCurrentUser,
  } = useStore();

  const easypaisa = settings.easypaisa;
  const advancePercent = Math.max(10, Math.min(100, Number(settings.advancePercent) || 50));
  const provinces = Object.keys(PAKISTAN_PROVINCES);
  const [step, setStep] = useState<'details' | 'auth' | 'payment'>('details');
  const [province, setProvince] = useState(() => currentUser?.province || provinces[0]);
  const [city, setCity] = useState(() => {
    const prov = currentUser?.province || provinces[0];
    const list = PAKISTAN_PROVINCES[prov] || [];
    if (currentUser?.city && list.includes(currentUser.city)) return currentUser.city;
    if (currentUser?.city) return 'Other';
    return list[0] || 'Lahore';
  });
  const [customCity, setCustomCity] = useState(() => {
    const prov = currentUser?.province || provinces[0];
    const list = PAKISTAN_PROVINCES[prov] || [];
    return currentUser?.city && !list.includes(currentUser.city) ? currentUser.city : '';
  });
  const [name, setName] = useState(() => currentUser?.name || '');
  const [phone, setPhone] = useState(() => currentUser?.phone || '');
  const [address, setAddress] = useState(() => currentUser?.address || '');
  const [notes, setNotes] = useState('');
  const [packaging, setPackaging] = useState(
    () => currentUser?.preferredPackaging || PACKAGING_OPTIONS[0]
  );
  const [paymentRef, setPaymentRef] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [promoMsg, setPromoMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [screenshotData, setScreenshotData] = useState<string>('');
  const [screenshotName, setScreenshotName] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const grandTotal = Math.max(0, subtotal - discountAmount);
  const halfAdvance = Math.ceil((grandTotal * advancePercent) / 100);
  const remainingCash = grandTotal - halfAdvance;

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyPromoCode(promoInput);
    setPromoMsg({ ok: res.ok, text: res.message });
    if (res.ok) setPromoInput('');
  };

  const handleProvinceChange = (nextProv: string) => {
    setProvince(nextProv);
    const cities = PAKISTAN_PROVINCES[nextProv] || [];
    setCity(cities[0] || 'Other');
  };

  const copyEasypaisa = () => {
    navigator.clipboard?.writeText(easypaisa.number);
    setCopied(true);
    notify(`Copied ${easypaisa.service} number ${easypaisa.number} (${easypaisa.title})`, 'emerald');
    setTimeout(() => setCopied(false), 2500);
  };

  const goToPaymentStep = (e: React.FormEvent) => {
    e.preventDefault();
    const finalCity = city === 'Other' ? customCity.trim() : city;
    if (!name.trim() || !phone.trim() || !finalCity || !address.trim()) {
      notify('Please fill in your Name, Phone Number, City, and Address.', 'amber');
      return;
    }
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      notify('Please enter a valid Pakistani mobile number (e.g. 0300-1234567).', 'amber');
      return;
    }
    if (!userToken || !currentUser) {
      setStep('auth');
    } else {
      setStep('payment');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notify('Please select an image screenshot (JPG / PNG).', 'amber');
      return;
    }
    try {
      const compressed = await compressImageToDataUrl(file);
      setScreenshotData(compressed);
      setScreenshotName(file.name);
      notify('Payment screenshot attached!', 'emerald');
    } catch {
      notify('Could not load image. Please try another screenshot.', 'amber');
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (!userToken) {
      notify('Please sign up or log in first to place your order.', 'amber');
      setStep('auth');
      return;
    }
    if (!screenshotData) {
      notify('Please upload your Easypaisa 50% payment screenshot first.', 'amber');
      return;
    }

    const finalCity = city === 'Other' ? customCity.trim() : city;
    setSubmitting(true);

    const payload = {
      customer: {
        name: name.trim(),
        phone: phone.trim(),
        whatsapp: phone.trim(),
        province,
        city: finalCity,
        address: address.trim(),
      },
      delivery: {
        courier: settings.freeDeliveryLabel || SINGLE_DELIVERY_OPTION.name,
        packaging,
        slipLabel: 'Personal Care / Home Item',
        fee: 0,
      },
      paymentMethod: `Free Delivery on Cash (${advancePercent}% ${easypaisa.service} Advance + ${100 - advancePercent}% Cash on Delivery)`,
      advanceChannel: `${easypaisa.service} (${easypaisa.number} - ${easypaisa.title})`,
      paymentReference: paymentRef.trim(),
      paymentScreenshot: screenshotData,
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
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userToken}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.status === 401) {
        notify('Please log in or sign up to complete your order.', 'amber');
        setStep('auth');
        setSubmitting(false);
        return;
      }
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        notify(errData.error || 'Could not place order. Please try again.', 'amber');
        setSubmitting(false);
        return;
      }
      const order: OrderRecord = await res.json();
      saveLocalOrder(order);
      clearCart();
      refreshCurrentUser();
      setConfirmedOrder(order);
      notify(`Order ${order.trackingId} placed!`, 'emerald');
    } catch {
      notify('Could not reach server to place your order. Please try again.', 'amber');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    const waText = `Assalam-o-Alaikum ${settings.storeName}! My order ${confirmedOrder.trackingId} is placed for ${confirmedOrder.customer.city}. Total: ${formatPKR(confirmedOrder.total)} | ${advancePercent}% ${easypaisa.service} Advance Sent (${formatPKR(confirmedOrder.advanceAmount)}) to ${easypaisa.number} (${easypaisa.title}) | Remaining Cash on Delivery: ${formatPKR(confirmedOrder.codRemainingAmount)}.`;

    return (
      <div className="max-w-3xl mx-auto px-3 sm:px-6 py-8 sm:py-12 animate-fade-up">
        <div className="rounded-3xl bg-[#13101a] border border-emerald-500/30 p-5 sm:p-10 space-y-6 text-center shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-400 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.18em] text-emerald-400 font-semibold">
              Order Placed • Free Delivery on Cash
            </p>
            <h1 className="font-serif-display text-2xl sm:text-4xl font-bold text-white">
              Thank You, {confirmedOrder.customer.name}!
            </h1>
            <p className="text-xs sm:text-sm text-zinc-300 max-w-lg mx-auto">
              Your Easypaisa payment screenshot has been received. After quick verification, your
              order will ship in a <strong>100% plain private box</strong> with Free Delivery!
            </p>
          </div>

          <div className="inline-block px-6 py-3 rounded-2xl bg-white/5 border border-white/15">
            <p className="text-[11px] text-zinc-400 uppercase tracking-wider">Order Tracking ID</p>
            <p className="text-xl sm:text-2xl font-mono font-bold text-rose-300 tracking-wider">
              {confirmedOrder.trackingId}
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-3 text-left text-xs">
            <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10">
              <p className="text-zinc-400">Total Bill (Free Delivery)</p>
              <p className="text-lg font-bold text-white mt-0.5">{formatPKR(confirmedOrder.total)}</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-400/30">
              <p className="text-amber-200">{advancePercent}% {easypaisa.service} Sent</p>
              <p className="text-lg font-bold text-amber-300 mt-0.5">
                {formatPKR(confirmedOrder.advanceAmount)}
              </p>
              <p className="text-[11px] text-amber-200/80">To {easypaisa.title} ({easypaisa.number})</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-400/30">
              <p className="text-emerald-200">Remaining Cash on Delivery</p>
              <p className="text-lg font-bold text-emerald-300 mt-0.5">
                {formatPKR(confirmedOrder.codRemainingAmount)}
              </p>
              <p className="text-[11px] text-emerald-200/80">Pay rider on delivery</p>
            </div>
          </div>

          {/* Ordered Products & Address Summary */}
          <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 text-left space-y-3 text-xs">
            <div className="space-y-2">
              <p className="text-zinc-400 font-semibold uppercase tracking-wider text-[10px]">
                Ordered Product(s)
              </p>
              {confirmedOrder.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-10 h-10 rounded-lg object-cover shrink-0"
                    />
                    <span className="text-white font-medium truncate">
                      {item.quantity}x {item.title}
                    </span>
                  </div>
                  <span className="text-zinc-200 font-semibold shrink-0">
                    {formatPKR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="pt-2.5 border-t border-white/10">
              <p className="text-zinc-400 font-semibold uppercase tracking-wider text-[10px]">
                Delivery Address
              </p>
              <p className="text-white font-medium mt-0.5">
                {confirmedOrder.customer.name} • {confirmedOrder.customer.phone}
              </p>
              <p className="text-zinc-300">
                {confirmedOrder.customer.address}, {confirmedOrder.customer.city},{' '}
                {confirmedOrder.customer.province}
              </p>
            </div>
          </div>

          {confirmedOrder.paymentScreenshot && (
            <div className="flex flex-col items-center gap-2 pt-1">
              <p className="text-[11px] text-zinc-400">Attached Payment Screenshot</p>
              <img
                src={confirmedOrder.paymentScreenshot}
                alt="Payment proof"
                className="max-h-40 rounded-2xl border border-white/15 object-contain"
              />
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={() => onTrackOrder(confirmedOrder.trackingId)}
              className="w-full sm:w-auto px-6 py-3 rounded-full bg-gradient-to-r from-rose-600 to-rose-500 text-white text-sm font-semibold cursor-pointer"
            >
              Track Order Live
            </button>
            {onOpenProfile && (
              <button
                onClick={onOpenProfile}
                className="w-full sm:w-auto px-6 py-3 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-white text-sm font-semibold cursor-pointer"
              >
                View My Profile
              </button>
            )}
            <a
              href={buildWhatsAppOrderUrl(waText, settings.whatsappNumber)}
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto px-6 py-3 rounded-full bg-emerald-600/20 border border-emerald-500/30 text-emerald-300 text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Message on WhatsApp</span>
            </a>
            <button
              onClick={() => window.print()}
              className="w-full sm:w-auto px-5 py-3 rounded-full bg-white/5 border border-white/10 text-zinc-200 text-sm font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Receipt</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-serif-display text-3xl font-bold text-white">Your cart is empty</h1>
        <p className="text-sm text-zinc-400">Select a product first to place your Free Delivery order.</p>
        <button
          onClick={onBack}
          className="px-6 py-3 rounded-full bg-rose-600 text-white text-sm font-semibold cursor-pointer"
        >
          Shop Products
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-5 animate-fade-up">
      <button
        onClick={step !== 'details' ? () => setStep('details') : onBack}
        className="inline-flex items-center gap-2 text-xs sm:text-sm text-zinc-300 hover:text-white bg-white/5 px-4 py-2 rounded-full border border-white/10 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{step !== 'details' ? 'Edit Delivery Details' : 'Back to Store'}</span>
      </button>

      <div>
        <div className="flex flex-wrap items-center gap-2 mb-3 text-[11px] font-semibold">
          <span
            className={`px-3 py-1 rounded-full border ${
              step === 'details'
                ? 'bg-rose-600 text-white border-rose-400'
                : 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
            }`}
          >
            1. Order Form {step !== 'details' && '✓'}
          </span>
          <span className="text-zinc-600">→</span>
          <span
            className={`px-3 py-1 rounded-full border ${
              step === 'auth'
                ? 'bg-rose-600 text-white border-rose-400'
                : step === 'payment' || currentUser
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
                : 'bg-white/5 text-zinc-400 border-white/10'
            }`}
          >
            2. Login / Sign Up {(step === 'payment' || Boolean(currentUser)) && '✓'}
          </span>
          <span className="text-zinc-600">→</span>
          <span
            className={`px-3 py-1 rounded-full border ${
              step === 'payment'
                ? 'bg-rose-600 text-white border-rose-400'
                : 'bg-white/5 text-zinc-400 border-white/10'
            }`}
          >
            3. Order Summary &amp; {advancePercent}% Pay
          </span>
        </div>

        <h1 className="font-serif-display text-2xl sm:text-4xl font-bold text-white">
          {step === 'details'
            ? 'Order Details'
            : step === 'auth'
            ? 'Sign Up or Log In to Continue'
            : `Order Ready — Review & Pay ${advancePercent}% Advance`}
        </h1>
        <p className="text-xs sm:text-sm text-zinc-400 mt-1">
          {step === 'details'
            ? 'Free Delivery on Cash across all Pakistan — 100% plain private box.'
            : step === 'auth'
            ? 'Your delivery details are saved! Create an account or log in to see your order summary & pay 50% advance.'
            : `Review your product, price & delivery address below, then send ${advancePercent}% advance to ${easypaisa.service} (${easypaisa.number}).`}
        </p>
      </div>

      {settings.checkoutPaused && (
        <div className="p-4 rounded-2xl bg-amber-500/15 border border-amber-400/35 text-xs text-amber-100">
          {settings.maintenanceMessage ||
            'Checkout is temporarily paused by Admin. Please contact WhatsApp concierge for assistance.'}
        </div>
      )}

      {/* Mobile Collapsible Summary */}
      <div className="lg:hidden rounded-2xl bg-[#13101a] border border-white/10 overflow-hidden">
        <button
          type="button"
          onClick={() => setMobileSummaryOpen((v) => !v)}
          className="w-full px-4 py-3.5 flex items-center justify-between text-xs font-semibold text-white"
        >
          <span className="flex items-center gap-2">
            <Package className="w-4 h-4 text-rose-400" />
            <span>{mobileSummaryOpen ? 'Hide' : 'View'} Order Items ({cart.length})</span>
            <ChevronDown
              className={`w-4 h-4 text-zinc-400 transition-transform ${
                mobileSummaryOpen ? 'rotate-180' : ''
              }`}
            />
          </span>
          <span className="text-base font-bold text-emerald-300">
            Total {formatPKR(grandTotal)}
          </span>
        </button>
        {mobileSummaryOpen && (
          <div className="px-4 pb-4 pt-2 border-t border-white/10 space-y-2.5 text-xs">
            {cart.map(({ product, quantity }) => (
              <div key={product.id} className="flex items-center justify-between gap-2 text-zinc-300">
                <span className="truncate flex-1">
                  {quantity}x {discreetMode ? `Private Item #${product.id}` : product.title}
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateQuantity(product.id, quantity - 1)}
                    className="w-6 h-6 rounded bg-white/10 flex items-center justify-center"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateQuantity(product.id, quantity + 1)}
                    className="w-6 h-6 rounded bg-white/10 flex items-center justify-center"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                  <span className="font-semibold text-white ml-1">
                    {formatPKR(product.price * quantity)}
                  </span>
                </div>
              </div>
            ))}
            <form onSubmit={handleApplyPromo} className="flex gap-2 pt-1">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Promo code (e.g. VELVET10)"
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-white outline-none"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl bg-white/10 text-white font-semibold"
              >
                Apply
              </button>
            </form>
            {promoCode && (
              <div className="flex justify-between text-emerald-400">
                <span>Promo ({promoCode})</span>
                <span>-{formatPKR(discountAmount)}</span>
              </div>
            )}
            <div className="pt-2 border-t border-white/10 flex justify-between text-emerald-400 font-semibold">
              <span>Delivery Charges:</span>
              <span>FREE (Rs. 0)</span>
            </div>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        {/* Left Main Area */}
        <div className="lg:col-span-7">
          {step === 'details' ? (
            <form onSubmit={goToPaymentStep} className="space-y-5">
              {/* Single Delivery Option Badge */}
              <div className="p-4 sm:p-5 rounded-3xl bg-emerald-500/10 border border-emerald-400/30 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">
                      {settings.freeDeliveryLabel || SINGLE_DELIVERY_OPTION.name}
                    </p>
                    <p className="text-xs text-emerald-200/90 mt-0.5">
                      {settings.deliveryEta || SINGLE_DELIVERY_OPTION.eta}
                    </p>
                    <p className="text-[11px] text-zinc-300 mt-1">{SINGLE_DELIVERY_OPTION.note}</p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-500 text-black text-xs font-extrabold shrink-0">
                  FREE
                </span>
              </div>

              {/* Customer Form */}
              <div className="p-4 sm:p-6 rounded-3xl bg-[#13101a] border border-white/10 space-y-4">
                <div className="flex items-center gap-2 text-sm sm:text-base font-semibold text-white">
                  <MapPin className="w-4 h-4 text-rose-400" />
                  <span>Where should we deliver your parcel?</span>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5 sm:gap-4">
                  <div>
                    <label className="block text-xs text-zinc-300 mb-1.5">Your Name *</label>
                    <input
                      required
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Bilal Ahmed"
                      className="w-full bg-white/5 border border-white/10 focus:border-rose-400/50 rounded-xl px-3.5 py-3 text-base sm:text-sm text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-300 mb-1.5">
                      Mobile / WhatsApp Number *
                    </label>
                    <input
                      required
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="03XX-XXXXXXX"
                      className="w-full bg-white/5 border border-white/10 focus:border-rose-400/50 rounded-xl px-3.5 py-3 text-base sm:text-sm text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-300 mb-1.5">Province *</label>
                    <select
                      value={province}
                      onChange={(e) => handleProvinceChange(e.target.value)}
                      className="w-full bg-[#1a1624] border border-white/10 focus:border-rose-400/50 rounded-xl px-3.5 py-3 text-base sm:text-sm text-white outline-none"
                    >
                      {provinces.map((prov) => (
                        <option key={prov} value={prov}>
                          {prov}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-300 mb-1.5">City *</label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full bg-[#1a1624] border border-white/10 focus:border-rose-400/50 rounded-xl px-3.5 py-3 text-base sm:text-sm text-white outline-none"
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
                    <label className="block text-xs text-zinc-300 mb-1.5">Enter Your City Name *</label>
                    <input
                      required
                      type="text"
                      value={customCity}
                      onChange={(e) => setCustomCity(e.target.value)}
                      placeholder="Enter city name"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-3 text-base sm:text-sm text-white outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs text-zinc-300 mb-1.5">
                    Complete Delivery Address (House #, Street, Sector / Town) *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House / Flat #, Street, Sector / Colony (or write 'Courier Office Pickup')"
                    className="w-full bg-white/5 border border-white/10 focus:border-rose-400/50 rounded-xl px-3.5 py-3 text-base sm:text-sm text-white outline-none"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5 sm:gap-4">
                  <div>
                    <label className="block text-xs text-zinc-300 mb-1.5">Private Box Style</label>
                    <select
                      value={packaging}
                      onChange={(e) => setPackaging(e.target.value)}
                      className="w-full bg-[#1a1624] border border-white/10 rounded-xl px-3.5 py-3 text-sm sm:text-xs text-white outline-none"
                    >
                      {PACKAGING_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-300 mb-1.5">
                      Rider Note (Optional)
                    </label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g. Call before coming"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-3 text-base sm:text-sm text-white outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-xl shadow-rose-950/60 active:scale-[0.98] transition-transform cursor-pointer"
                >
                  <span>Order Now</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          ) : step === 'auth' ? (
            <div className="space-y-4 animate-fade-up">
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="text-zinc-400">Delivering to: </span>
                  <strong className="text-white">
                    {name} ({phone})
                  </strong>
                  <p className="text-zinc-400 mt-0.5">
                    {address}, {city === 'Other' ? customCity : city}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep('details')}
                  className="text-rose-300 hover:text-rose-200 underline font-semibold cursor-pointer"
                >
                  Edit
                </button>
              </div>

              <CustomerAuthCard
                initialName={name}
                initialPhone={phone}
                initialProvince={province}
                initialCity={city === 'Other' ? customCity : city}
                initialAddress={address}
                initialPackaging={packaging}
                subtitle="Enter your Full Name, Username & Password (or Log In) to save your profile and continue to payment."
                onSuccess={(user) => {
                  if (user.name && !name) setName(user.name);
                  setStep('payment');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </div>
          ) : (
            /* STEP PAYMENT: Full Order Summary (Product, Price, Address) + 50% Easypaisa + Screenshot */
            <form onSubmit={handlePlaceOrder} className="space-y-5 animate-fade-up">
              {/* Complete Order & Address Summary Card (Always visible on Mobile & Desktop) */}
              <div className="p-4 sm:p-5 rounded-3xl lush-card space-y-4">
                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div>
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px] font-bold uppercase tracking-wider">
                      Order Summary • Logged in {currentUser ? `@${currentUser.username}` : ''}
                    </span>
                    <h2 className="text-base sm:text-lg font-bold text-white mt-1">
                      Your Product, Price &amp; Delivery Details
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep('details')}
                    className="text-xs text-rose-300 hover:text-rose-200 underline font-semibold cursor-pointer shrink-0"
                  >
                    Edit Details
                  </button>
                </div>

                {/* Products & Price Breakdown */}
                <div className="space-y-2.5">
                  {cart.map(({ product, quantity }) => (
                    <div
                      key={product.id}
                      className="flex items-center gap-3 p-2.5 rounded-2xl bg-white/[0.03] border border-white/8 text-xs"
                    >
                      <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#1a1624] shrink-0 relative">
                        <img
                          src={product.image}
                          alt={product.title}
                          className={`w-full h-full object-cover ${discreetMode ? 'blur-lg' : ''}`}
                        />
                        {discreetMode && (
                          <Lock className="w-3.5 h-3.5 text-amber-300 absolute inset-0 m-auto" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-semibold line-clamp-2">
                          {discreetMode ? `Private Item #${product.id}` : product.title}
                        </p>
                        <p className="text-zinc-400 mt-0.5">
                          Qty: {quantity} × {formatPKR(product.price)}
                        </p>
                      </div>
                      <span className="text-sm font-bold text-white shrink-0">
                        {formatPKR(product.price * quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="grid sm:grid-cols-2 gap-3 text-xs pt-1">
                  <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/8 space-y-1">
                    <p className="text-[10px] uppercase tracking-wider text-zinc-400 font-bold">
                      Delivering To
                    </p>
                    <p className="text-sm font-bold text-white">{name}</p>
                    <p className="text-zinc-200 font-medium">{phone}</p>
                    <p className="text-zinc-300">
                      {address}, {city === 'Other' ? customCity : city}, {province}
                    </p>
                    <p className="text-[11px] text-emerald-300">{packaging}</p>
                    {notes && <p className="text-[11px] text-amber-200">Note: {notes}</p>}
                  </div>

                  <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/8 space-y-1.5">
                    <p className="text-[10px] uppercase tracking-wider text-zinc-400 font-bold">
                      Price &amp; Payment Split
                    </p>
                    <div className="flex justify-between text-zinc-300">
                      <span>Subtotal</span>
                      <span>{formatPKR(subtotal)}</span>
                    </div>
                    {discountAmount > 0 && (
                      <div className="flex justify-between text-emerald-400">
                        <span>Discount ({promoCode})</span>
                        <span>-{formatPKR(discountAmount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-zinc-300">
                      <span>Delivery Charges</span>
                      <span className="text-emerald-400 font-bold">FREE (Rs. 0)</span>
                    </div>
                    <div className="flex justify-between text-sm font-bold text-white pt-1.5 border-t border-white/10">
                      <span>Total Bill</span>
                      <span>{formatPKR(grandTotal)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Half Payment Split Box */}
              <div className="p-5 rounded-3xl bg-[#13101a] border border-amber-400/35 space-y-4">
                <div className="space-y-1.5">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-200 text-[11px] font-semibold">
                    {advancePercent}% Advance Policy
                  </span>
                  <h2 className="text-lg sm:text-xl font-bold text-white">
                    Send {advancePercent}% Advance ({formatPKR(halfAdvance)}) on {easypaisa.service}
                  </h2>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    To confirm your order and prevent fake bookings or uncollected returns,{' '}
                    <strong>{advancePercent}% advance payment</strong> is required before shipping.
                    You will pay the remaining{' '}
                    <strong className="text-emerald-300">{formatPKR(remainingCash)}</strong> in cash
                    to the rider when your plain private parcel arrives.
                  </p>
                </div>

                {/* Price Split Cards */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-400/35">
                    <p className="text-amber-200">Pay Now ({advancePercent}% Advance)</p>
                    <p className="text-xl sm:text-2xl font-extrabold text-amber-300 mt-0.5">
                      {formatPKR(halfAdvance)}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-400/35">
                    <p className="text-emerald-200">Pay Rider on Delivery</p>
                    <p className="text-xl sm:text-2xl font-extrabold text-emerald-300 mt-0.5">
                      {formatPKR(remainingCash)}
                    </p>
                  </div>
                </div>

                {/* Single Easypaisa Account Card */}
                <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950/70 to-[#0e1513] border border-emerald-400/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 shrink-0">
                      <Smartphone className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-emerald-300 font-bold">
                        {easypaisa.service} Account
                      </p>
                      <p className="text-xl sm:text-2xl font-mono font-extrabold text-white tracking-wider mt-0.5">
                        {easypaisa.number}
                      </p>
                      <p className="text-sm font-semibold text-emerald-200">
                        Account Name: <span className="text-white">{easypaisa.title}</span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={copyEasypaisa}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-transform cursor-pointer shrink-0"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? 'Number Copied!' : 'Copy Number'}</span>
                  </button>
                </div>

                {/* Payment Screenshot Upload (Required) */}
                <div className="space-y-2.5 pt-1">
                  <label className="block text-xs font-semibold text-white">
                    Upload Easypaisa Payment Screenshot * (Required to Place Order)
                  </label>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFilePick}
                    className="hidden"
                  />

                  {!screenshotData ? (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full p-6 rounded-2xl border-2 border-dashed border-rose-400/40 hover:border-rose-400 bg-rose-500/5 hover:bg-rose-500/10 flex flex-col items-center justify-center gap-2 text-center transition-colors cursor-pointer"
                    >
                      <div className="w-11 h-11 rounded-full bg-rose-500/15 text-rose-300 flex items-center justify-center">
                        <Upload className="w-5 h-5" />
                      </div>
                      <p className="text-sm font-semibold text-white">
                        Tap to Upload Payment Screenshot
                      </p>
                      <p className="text-[11px] text-zinc-400">
                        Send {formatPKR(halfAdvance)} to {easypaisa.number} ({easypaisa.title}) &amp; attach screenshot
                      </p>
                    </button>
                  ) : (
                    <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-400/30 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={screenshotData}
                          alt="Screenshot preview"
                          className="w-16 h-16 rounded-xl object-cover border border-white/15 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-emerald-300 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>Screenshot Attached</span>
                          </p>
                          <p className="text-[11px] text-zinc-300 truncate mt-0.5">
                            {screenshotName}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                      >
                        <ImagePlus className="w-3.5 h-3.5" />
                        <span>Change</span>
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5">
                    Easypaisa Transaction ID / TID (Optional)
                  </label>
                  <input
                    type="text"
                    value={paymentRef}
                    onChange={(e) => setPaymentRef(e.target.value)}
                    placeholder="e.g. 1294829104"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-white outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting || !screenshotData}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 disabled:opacity-50 text-white font-bold text-sm sm:text-base shadow-xl shadow-emerald-950/60 active:scale-[0.98] transition-transform cursor-pointer"
                >
                  {submitting
                    ? 'Placing Your Order...'
                    : screenshotData
                    ? `Place Order Now • Free Delivery`
                    : 'Upload Screenshot Above to Place Order'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Right Summary (Desktop sticky) */}
        <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-24 rounded-3xl bg-[#13101a] border border-white/10 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-white text-base flex items-center gap-2">
              <Package className="w-4 h-4 text-rose-400" />
              <span>Your Order ({cart.length} items)</span>
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[11px] font-semibold">
              Free Delivery
            </span>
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
                  {discreetMode && (
                    <Lock className="w-3.5 h-3.5 text-amber-300 absolute inset-0 m-auto" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium line-clamp-1">
                    {discreetMode ? `Private Item #${product.id}` : product.title}
                  </p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <button
                      type="button"
                      onClick={() => updateQuantity(product.id, quantity - 1)}
                      className="w-5 h-5 rounded bg-white/10 text-zinc-200 flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-zinc-300 px-1">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(product.id, quantity + 1)}
                      className="w-5 h-5 rounded bg-white/10 text-zinc-200 flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id)}
                      className="ml-1 text-zinc-500 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <span className="font-semibold text-white">
                  {formatPKR(product.price * quantity)}
                </span>
              </div>
            ))}
          </div>

          <form onSubmit={handleApplyPromo} className="space-y-1.5 pt-2 border-t border-white/10">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code (VELVET10 / PAK500)"
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder:text-zinc-500 outline-none focus:border-rose-400/50"
                />
              </div>
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
              >
                Apply
              </button>
            </div>
            {promoCode && (
              <div className="flex items-center justify-between text-[11px] text-emerald-400">
                <span>Active code: {promoCode}</span>
                <button
                  type="button"
                  onClick={clearPromoCode}
                  className="text-zinc-400 hover:text-white underline cursor-pointer"
                >
                  Remove
                </button>
              </div>
            )}
            {promoMsg && !promoCode && (
              <p className={`text-[11px] ${promoMsg.ok ? 'text-emerald-400' : 'text-amber-300'}`}>
                {promoMsg.text}
              </p>
            )}
          </form>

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
              <span>Cash on Delivery Charges</span>
              <span className="text-emerald-400 font-bold">FREE (Rs. 0)</span>
            </div>
            <div className="flex justify-between text-base font-bold text-white pt-3 border-t border-white/10">
              <span>Total Bill</span>
              <span>{formatPKR(grandTotal)}</span>
            </div>
            {step === 'payment' && (
              <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-400/25 space-y-1">
                <div className="flex justify-between text-amber-200 font-semibold">
                  <span>Pay Now ({advancePercent}% {easypaisa.service}):</span>
                  <span>{formatPKR(halfAdvance)}</span>
                </div>
                <div className="flex justify-between text-emerald-300 font-semibold">
                  <span>Cash on Delivery ({100 - advancePercent}%):</span>
                  <span>{formatPKR(remainingCash)}</span>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 text-[11px] text-zinc-400 justify-center">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              {step === 'payment'
                ? `100% Plain Private Box • ${easypaisa.service}: ${easypaisa.number}`
                : '100% Plain Private Box • Free Delivery on Cash'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
