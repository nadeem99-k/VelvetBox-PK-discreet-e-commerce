import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle,
  LayoutDashboard,
  Package,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { OrderRecord, OrderStatus, PaymentVerificationStatus } from '../types';
import { formatPKR } from '../data/pakistan';
import { useStore } from '../context/StoreContext';

const STATUSES: OrderStatus[] = [
  'Order Placed',
  'Discreet Packing',
  'Handed to Courier',
  'Out for Delivery',
  'Delivered',
];

interface OrderSummaryStats {
  totalOrders: number;
  totalRevenue: number;
  advanceCollected: number;
  pendingVerificationCount: number;
  codRemainingTotal: number;
  citiesCount: number;
}

export const AdminOrdersPage: React.FC = () => {
  const { localOrders, notify } = useStore();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [summary, setSummary] = useState<OrderSummaryStats | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setOrders(data);
        } else {
          setOrders(data.orders || []);
          setSummary(data.summary || null);
        }
        setLoading(false);
        return;
      }
    } catch {
      // fallback
    }
    setOrders(localOrders);
    setLoading(false);
  };

  useEffect(() => {
    loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredOrders = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (q) {
        const hay = `${o.trackingId} ${o.customer.name} ${o.customer.phone} ${o.customer.city}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, statusFilter, searchTerm]);

  const updateStatus = async (trackingId: string, status: OrderStatus) => {
    try {
      const res = await fetch(`/api/orders/${trackingId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        const updated = await res.json();
        setOrders((prev) => prev.map((o) => (o.trackingId === trackingId ? updated : o)));
        notify(`Order ${trackingId} updated to ${status}`, 'emerald');
        loadOrders();
        return;
      }
    } catch {
      // ignore
    }
    setOrders((prev) => prev.map((o) => (o.trackingId === trackingId ? { ...o, status } : o)));
  };

  const verifyPayment = async (trackingId: string, paymentStatus: PaymentVerificationStatus) => {
    try {
      const res = await fetch(`/api/orders/${trackingId}/payment`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentStatus }),
      });
      if (res.ok) {
        const updated = await res.json();
        setOrders((prev) => prev.map((o) => (o.trackingId === trackingId ? updated : o)));
        notify(`Payment for ${trackingId} marked ${paymentStatus}`, 'emerald');
        loadOrders();
        return;
      }
    } catch {
      // ignore
    }
  };

  const deleteOrder = async (trackingId: string) => {
    try {
      const res = await fetch(`/api/orders/${trackingId}`, { method: 'DELETE' });
      if (res.ok) {
        setOrders((prev) => prev.filter((o) => o.trackingId !== trackingId));
        notify(`Removed order ${trackingId}`, 'rose');
        loadOrders();
      }
    } catch {
      notify('Could not delete order.', 'amber');
    }
  };

  const computedRevenue = summary?.totalRevenue ?? orders.reduce((acc, o) => acc + o.total, 0);
  const computedAdvance =
    summary?.advanceCollected ??
    orders
      .filter((o) => o.paymentStatus !== 'Pending Verification')
      .reduce((acc, o) => acc + (o.advanceAmount || 0), 0);
  const computedPendingCod =
    summary?.codRemainingTotal ??
    orders
      .filter((o) => o.status !== 'Delivered')
      .reduce((acc, o) => acc + (o.codRemainingAmount || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-8 sm:py-10 space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs text-rose-400 font-semibold uppercase tracking-wider">
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Store Operations &amp; Advance Verification</span>
          </div>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-white">
            Orders &amp; Dispatch Console
          </h1>
        </div>

        <button
          onClick={loadOrders}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Financial KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-[#13101a] border border-white/10">
          <p className="text-[11px] text-zinc-400">Total Orders</p>
          <p className="text-xl sm:text-2xl font-bold text-white mt-1">{orders.length}</p>
        </div>
        <div className="p-4 rounded-2xl bg-[#13101a] border border-white/10">
          <p className="text-[11px] text-zinc-400">Gross Sales Value</p>
          <p className="text-xl sm:text-2xl font-bold text-white mt-1">
            {formatPKR(computedRevenue)}
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-[#13101a] border border-amber-500/20">
          <p className="text-[11px] text-amber-200/80">Advance Verified</p>
          <p className="text-xl sm:text-2xl font-bold text-amber-300 mt-1">
            {formatPKR(computedAdvance)}
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-[#13101a] border border-emerald-500/20">
          <p className="text-[11px] text-emerald-200/80">COD Balance with Riders</p>
          <p className="text-xl sm:text-2xl font-bold text-emerald-300 mt-1">
            {formatPKR(computedPendingCod)}
          </p>
        </div>
      </div>

      {/* Search & Status Filters */}
      <div className="flex flex-col md:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search Tracking ID, name, phone, city..."
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-base sm:text-xs text-white outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {['All', ...STATUSES].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer ${
                statusFilter === st
                  ? 'bg-rose-600 text-white border-rose-400/50'
                  : 'bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-3">
        {filteredOrders.length === 0 ? (
          <div className="p-10 rounded-3xl bg-[#13101a] border border-white/10 text-center text-sm text-zinc-400">
            No matching orders found.
          </div>
        ) : (
          filteredOrders.map((order) => {
            const isVerified =
              order.paymentStatus === 'Verified' || order.paymentStatus === 'Paid Full';
            return (
              <div
                key={order.trackingId}
                className="p-4 sm:p-5 rounded-2xl bg-[#13101a] border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-bold text-rose-300">
                      {order.trackingId}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white/10 text-[11px] text-zinc-200">
                      {order.customer.city}, {order.customer.province}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                        isVerified
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-amber-500/15 text-amber-200'
                      }`}
                    >
                      {order.paymentStatus || 'Pending Verification'}
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-white">
                    {order.customer.name} • {order.customer.phone}
                  </p>
                  <p className="text-xs text-zinc-400">
                    {order.customer.address} • {order.delivery.courier}
                  </p>
                  <p className="text-xs text-zinc-300">
                    Total: <strong>{formatPKR(order.total)}</strong> • Advance:{' '}
                    <strong className="text-amber-300">
                      {formatPKR(order.advanceAmount || Math.ceil(order.total * 0.5))}
                    </strong>{' '}
                    ({order.advanceChannel || 'COD'}) • Rider COD:{' '}
                    <strong className="text-emerald-300">
                      {formatPKR(order.codRemainingAmount ?? 0)}
                    </strong>
                    {order.paymentReference && (
                      <span className="ml-2 font-mono text-[11px] text-zinc-400">
                        [TID: {order.paymentReference}]
                      </span>
                    )}
                  </p>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {order.items.map((item) => (
                      <span
                        key={item.id}
                        className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-white/5 text-zinc-300"
                      >
                        <Package className="w-3 h-3 text-rose-400" />
                        {item.quantity}x {item.title}
                      </span>
                    ))}
                  </div>

                  {order.paymentScreenshot && (
                    <div className="pt-2 flex items-center gap-3">
                      <a
                        href={order.paymentScreenshot}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 p-1.5 pr-3 rounded-xl bg-white/5 border border-white/15 hover:border-emerald-400/50 text-[11px] text-emerald-300"
                      >
                        <img
                          src={order.paymentScreenshot}
                          alt="Easypaisa proof"
                          className="w-9 h-9 rounded-lg object-cover"
                        />
                        <span>View Easypaisa Screenshot</span>
                      </a>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {!isVerified && (
                    <button
                      onClick={() => verifyPayment(order.trackingId, 'Verified')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 text-xs font-semibold cursor-pointer"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Verify Advance</span>
                    </button>
                  )}

                  <select
                    value={order.status}
                    onChange={(e) => updateStatus(order.trackingId, e.target.value as OrderStatus)}
                    className="bg-[#1b1725] border border-white/15 rounded-xl px-3 py-2 text-xs text-white outline-none cursor-pointer"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={() => deleteOrder(order.trackingId)}
                    title="Delete order"
                    className="p-2 rounded-xl bg-white/5 hover:bg-rose-600/20 border border-white/10 text-zinc-400 hover:text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
