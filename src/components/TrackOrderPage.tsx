import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, PackageSearch, Search, Truck } from 'lucide-react';
import { OrderRecord, OrderStatus } from '../types';
import { formatPKR } from '../data/pakistan';
import { useStore } from '../context/StoreContext';

const STATUS_STEPS: OrderStatus[] = [
  'Order Placed',
  'Discreet Packing',
  'Handed to Courier',
  'Out for Delivery',
  'Delivered',
];

interface TrackOrderPageProps {
  initialQuery?: string;
}

export const TrackOrderPage: React.FC<TrackOrderPageProps> = ({ initialQuery = '' }) => {
  const { localOrders } = useStore();
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<OrderRecord[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const searchOrder = async (qStr: string) => {
    const clean = qStr.trim();
    if (!clean) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/orders/track/${encodeURIComponent(clean)}`);
      if (res.ok) {
        const data = await res.json();
        setResults(data);
        setLoading(false);
        return;
      }
    } catch {
      // fallback to localOrders below
    }

    const localMatches = localOrders.filter(
      (o) =>
        o.trackingId.toLowerCase() === clean.toLowerCase() ||
        o.customer.phone.replace(/\D/g, '') === clean.replace(/\D/g, '')
    );
    if (localMatches.length > 0) {
      setResults(localMatches);
    } else {
      setResults([]);
      setError('No order found with that Tracking ID or Phone Number.');
    }
    setLoading(false);
  };

  useEffect(() => {
    if (query) searchOrder(query);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 py-8 sm:py-10 space-y-6 sm:space-y-8 animate-fade-up">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-400/25 text-rose-200 text-xs">
          <PackageSearch className="w-3.5 h-3.5" />
          <span>Discreet Parcel Tracking</span>
        </div>
        <h1 className="font-serif-display text-2xl sm:text-4xl font-bold text-white">
          Track Your Pakistan Order
        </h1>
        <p className="text-xs sm:text-sm text-zinc-400">
          Enter your Tracking ID (e.g. <code className="text-rose-300">VBP-2026-XXXX</code>) or
          mobile number.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          searchOrder(query);
        }}
        className="flex gap-2 max-w-xl mx-auto"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="VBP-2026-XXXX or 0300-XXXXXXX"
            className="w-full bg-white/5 border border-white/10 focus:border-rose-400/50 rounded-2xl pl-10 pr-4 py-3 text-base sm:text-sm text-white outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-5 sm:px-6 py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-rose-500 text-white text-xs sm:text-sm font-semibold active:scale-95 transition-transform cursor-pointer shrink-0"
        >
          {loading ? '...' : 'Track'}
        </button>
      </form>

      {localOrders.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="text-zinc-400">Your recent orders:</span>
          {localOrders.slice(0, 4).map((o) => (
            <button
              key={o.trackingId}
              onClick={() => {
                setQuery(o.trackingId);
                searchOrder(o.trackingId);
              }}
              className="px-3 py-1 rounded-full bg-white/5 hover:bg-rose-500/20 border border-white/10 text-rose-200 font-mono cursor-pointer"
            >
              {o.trackingId}
            </button>
          ))}
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-400/30 text-amber-200 text-xs sm:text-sm text-center">
          {error}
        </div>
      )}

      {results.map((order) => {
        const currentIdx = Math.max(0, STATUS_STEPS.indexOf(order.status));
        const advanceAmt = order.advanceAmount ?? Math.ceil(order.total * 0.5);
        const codBal = order.codRemainingAmount ?? Math.max(0, order.total - advanceAmt);

        return (
          <div
            key={order.trackingId}
            className="rounded-3xl bg-[#13101a] border border-white/10 p-5 sm:p-6 space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <p className="text-[11px] text-zinc-400">Tracking Number</p>
                <p className="text-lg sm:text-xl font-mono font-bold text-rose-300">
                  {order.trackingId}
                </p>
              </div>
              <div className="text-right space-y-1">
                <div className="flex flex-wrap justify-end gap-1.5">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                      order.paymentStatus === 'Verified' || order.paymentStatus === 'Paid Full'
                        ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
                        : 'bg-amber-500/15 border-amber-400/30 text-amber-200'
                    }`}
                  >
                    Advance: {order.paymentStatus || 'Pending Verification'}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-semibold ${
                      order.status === 'Cancelled'
                        ? 'bg-rose-500/20 border-rose-400/40 text-rose-200'
                        : 'bg-rose-500/15 border-rose-400/30 text-rose-200'
                    }`}
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>{order.status}</span>
                  </span>
                </div>
                <p className="text-xs text-zinc-400">
                  {order.customer.city}, {order.customer.province}
                </p>
              </div>
            </div>

            {/* Responsive Stepper */}
            <div className="flex flex-col sm:grid sm:grid-cols-5 gap-3 sm:gap-2">
              {STATUS_STEPS.map((step, idx) => {
                const done = idx <= currentIdx;
                return (
                  <div
                    key={step}
                    className="flex sm:flex-col items-center sm:text-center gap-3 sm:gap-2"
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center border shrink-0 ${
                        done
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                          : 'bg-white/5 border-white/10 text-zinc-500'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <p
                      className={`text-xs font-medium ${
                        done ? 'text-white' : 'text-zinc-500'
                      }`}
                    >
                      {step}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Payment Breakdown */}
            <div className="grid sm:grid-cols-3 gap-3 text-xs bg-white/[0.02] rounded-2xl p-4 border border-white/5">
              <div>
                <p className="text-zinc-400">Courier &amp; Packaging</p>
                <p className="text-white font-semibold mt-0.5">{order.delivery.courier}</p>
                <p className="text-zinc-400">{order.delivery.packaging}</p>
              </div>
              <div>
                <p className="text-zinc-400">Advance ({order.advanceChannel || 'Transfer'})</p>
                <p className="text-amber-300 font-bold text-sm mt-0.5">{formatPKR(advanceAmt)}</p>
                {order.paymentReference && (
                  <p className="text-zinc-400 font-mono text-[11px]">TID: {order.paymentReference}</p>
                )}
              </div>
              <div>
                <p className="text-zinc-400">Remaining Cash on Delivery</p>
                <p className="text-emerald-300 font-bold text-sm mt-0.5">{formatPKR(codBal)}</p>
                <p className="text-zinc-400">Total: {formatPKR(order.total)}</p>
              </div>
            </div>

            {/* Timestamped Activity Log */}
            {Array.isArray(order.timeline) && order.timeline.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-white/10">
                <p className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-rose-400" />
                  <span>Shipment &amp; Verification Activity</span>
                </p>
                <div className="space-y-2">
                  {[...order.timeline].reverse().map((ev, idx) => (
                    <div
                      key={idx}
                      className="flex flex-wrap items-baseline justify-between gap-2 text-xs p-2.5 rounded-xl bg-white/[0.02] border border-white/5"
                    >
                      <div>
                        <span className="font-semibold text-white">{ev.status}: </span>
                        <span className="text-zinc-300">{ev.note}</span>
                      </div>
                      <span className="text-[10px] text-zinc-500">
                        {new Date(ev.timestamp).toLocaleString('en-PK')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
