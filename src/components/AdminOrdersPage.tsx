import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  MapPin,
  MessageSquare,
  Package,
  RefreshCw,
  Settings,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { OrderRecord } from '../types';
import { formatPKR } from '../data/pakistan';
import { useStore } from '../context/StoreContext';
import { AdminLoginGate } from './admin/AdminLoginGate';
import { AdminOrdersTab } from './admin/AdminOrdersTab';
import { AdminProductsTab } from './admin/AdminProductsTab';
import { AdminReviewsTab } from './admin/AdminReviewsTab';
import { AdminSettingsTab } from './admin/AdminSettingsTab';
import { AdminUsersTab } from './admin/AdminUsersTab';

type AdminTab = 'overview' | 'orders' | 'products' | 'customers' | 'reviews' | 'settings';

interface OrderSummaryStats {
  totalOrders: number;
  totalRevenue: number;
  deliveredRevenue: number;
  advanceCollected: number;
  pendingVerificationCount: number;
  codRemainingTotal: number;
  citiesCount: number;
  statusCounts?: Record<string, number>;
  topCities?: { city: string; count: number }[];
}

interface AdminOrdersPageProps {
  onBackToStore?: () => void;
}

export const AdminOrdersPage: React.FC<AdminOrdersPageProps> = ({ onBackToStore }) => {
  const { adminToken, setAdminToken, products, notify } = useStore();
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [summary, setSummary] = useState<OrderSummaryStats | null>(null);
  const [loading, setLoading] = useState(false);

  const loadOrders = useCallback(async () => {
    if (!adminToken) return;
    setLoading(true);
    try {
      const res = await fetch('/api/admin/orders', {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        setAdminToken('');
        setAuthenticated(false);
        setLoading(false);
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
        setSummary(data.summary || null);
      }
    } catch {
      notify('Could not fetch admin orders.', 'amber');
    } finally {
      setLoading(false);
    }
  }, [adminToken, notify, setAdminToken]);

  useEffect(() => {
    let cancelled = false;
    const verify = async () => {
      if (!adminToken) {
        setAuthenticated(false);
        setAuthChecked(true);
        return;
      }
      try {
        const res = await fetch('/api/admin/verify', {
          headers: { Authorization: `Bearer ${adminToken}` },
        });
        if (!cancelled) {
          if (res.ok) {
            setAuthenticated(true);
          } else {
            setAdminToken('');
            setAuthenticated(false);
          }
          setAuthChecked(true);
        }
      } catch {
        if (!cancelled) {
          setAuthenticated(false);
          setAuthChecked(true);
        }
      }
    };
    verify();
    return () => {
      cancelled = true;
    };
  }, [adminToken, setAdminToken]);

  useEffect(() => {
    if (authenticated) {
      loadOrders();
    }
  }, [authenticated, loadOrders]);

  if (!authChecked) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-sm text-zinc-400">
        Checking Admin Session...
      </div>
    );
  }

  if (!authenticated) {
    return <AdminLoginGate onBack={onBackToStore || (() => (window.location.hash = '#/'))} />;
  }

  const computedRevenue = summary?.totalRevenue ?? orders.reduce((acc, o) => acc + o.total, 0);
  const computedAdvance =
    summary?.advanceCollected ??
    orders
      .filter((o) => o.paymentStatus === 'Verified' || o.paymentStatus === 'Paid Full')
      .reduce((acc, o) => acc + (o.advanceAmount || 0), 0);
  const computedPendingCod =
    summary?.codRemainingTotal ??
    orders
      .filter((o) => o.status !== 'Delivered' && o.status !== 'Cancelled')
      .reduce((acc, o) => acc + (o.codRemainingAmount || 0), 0);
  const pendingVerifCount =
    summary?.pendingVerificationCount ??
    orders.filter((o) => (o.paymentStatus || 'Pending Verification') === 'Pending Verification')
      .length;

  const pendingOrders = orders.filter(
    (o) => (o.paymentStatus || 'Pending Verification') === 'Pending Verification'
  );
  const inStockCount = products.filter((p) => p.inStock !== false).length;

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: <BarChart3 className="w-4 h-4" /> },
    {
      id: 'orders',
      label: `Orders (${orders.length})`,
      icon: <ClipboardList className="w-4 h-4" />,
      badge: pendingVerifCount || undefined,
    },
    { id: 'products', label: `Products (${products.length})`, icon: <Package className="w-4 h-4" /> },
    { id: 'customers', label: 'Customers', icon: <Users className="w-4 h-4" /> },
    { id: 'reviews', label: 'Reviews', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'settings', label: 'Store Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs text-rose-400 font-semibold uppercase tracking-wider">
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Full Store Administration</span>
          </div>
          <h1 className="font-serif-display text-2xl sm:text-4xl font-bold text-white">
            VelvetBox PK Control Center
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadOrders}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Sync</span>
          </button>

          <button
            onClick={async () => {
              try {
                await fetch('/api/admin/logout', {
                  method: 'POST',
                  headers: { Authorization: `Bearer ${adminToken}` },
                });
              } catch {
                // ignore
              }
              setAdminToken('');
              setAuthenticated(false);
              notify('Signed out of Control Panel', 'rose');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600/15 hover:bg-rose-600/25 border border-rose-500/30 text-xs font-semibold text-rose-200 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 border-b border-white/10">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-t-2xl text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                active
                  ? 'bg-rose-500/15 text-white border-rose-500'
                  : 'text-zinc-400 hover:text-white border-transparent hover:bg-white/5'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {tab.badge && (
                <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-black text-[10px] font-extrabold">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="p-4 rounded-2xl bg-[#13101a] border border-white/10">
              <p className="text-[11px] text-zinc-400">Total Orders</p>
              <p className="text-xl sm:text-2xl font-bold text-white mt-1">{orders.length}</p>
              <p className="text-[11px] text-zinc-500 mt-0.5">
                {summary?.citiesCount ?? 0} Pakistan cities
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#13101a] border border-white/10">
              <p className="text-[11px] text-zinc-400">Gross Sales Value</p>
              <p className="text-xl sm:text-2xl font-bold text-white mt-1">
                {formatPKR(computedRevenue)}
              </p>
              <p className="text-[11px] text-zinc-500 mt-0.5">
                Delivered: {formatPKR(summary?.deliveredRevenue ?? 0)}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#13101a] border border-amber-500/20">
              <p className="text-[11px] text-amber-200/80">Advance Verified</p>
              <p className="text-xl sm:text-2xl font-bold text-amber-300 mt-1">
                {formatPKR(computedAdvance)}
              </p>
              <p className="text-[11px] text-amber-200/70 mt-0.5">
                {pendingVerifCount} awaiting verification
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#13101a] border border-emerald-500/20">
              <p className="text-[11px] text-emerald-200/80">COD Balance with Riders</p>
              <p className="text-xl sm:text-2xl font-bold text-emerald-300 mt-1">
                {formatPKR(computedPendingCod)}
              </p>
              <p className="text-[11px] text-emerald-200/70 mt-0.5">
                {inStockCount}/{products.length} products active
              </p>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            {/* Pending Verification Queue */}
            <div className="lg:col-span-7 rounded-2xl bg-[#13101a] border border-white/10 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-400" />
                  <span>Pending Advance Verifications ({pendingOrders.length})</span>
                </h2>
                <button
                  onClick={() => setActiveTab('orders')}
                  className="text-xs text-rose-300 hover:text-rose-200 font-semibold cursor-pointer"
                >
                  Open Orders Console →
                </button>
              </div>

              {pendingOrders.length === 0 ? (
                <div className="p-6 rounded-xl bg-white/[0.02] border border-white/5 text-center text-xs text-emerald-300 flex flex-col items-center gap-2">
                  <CheckCircle2 className="w-6 h-6" />
                  <span>All uploaded Easypaisa advances have been reviewed!</span>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {pendingOrders.slice(0, 5).map((o) => (
                    <div
                      key={o.trackingId}
                      className="p-3 rounded-xl bg-white/[0.03] border border-amber-500/20 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <span className="font-mono font-bold text-rose-300">{o.trackingId}</span>
                        <span className="text-zinc-300 ml-2">
                          {o.customer.name} ({o.customer.city})
                        </span>
                        <p className="text-amber-300 font-semibold mt-0.5">
                          50% Advance: {formatPKR(o.advanceAmount)}
                        </p>
                      </div>
                      <button
                        onClick={() => setActiveTab('orders')}
                        className="px-3 py-1.5 rounded-lg bg-amber-500/20 text-amber-200 font-semibold cursor-pointer shrink-0"
                      >
                        Review Proof
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Pipeline & Top Cities */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-2xl bg-[#13101a] border border-white/10 p-5 space-y-3">
                <h2 className="text-sm font-bold text-white">Order Pipeline Breakdown</h2>
                <div className="space-y-2 text-xs">
                  {Object.entries(summary?.statusCounts || {}).map(([st, count]) => (
                    <div key={st} className="flex items-center justify-between">
                      <span className="text-zinc-300">{st}</span>
                      <span className="px-2 py-0.5 rounded-full bg-white/10 font-bold text-white">
                        {count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-[#13101a] border border-white/10 p-5 space-y-3">
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-rose-400" />
                  <span>Top Cities</span>
                </h2>
                {summary?.topCities && summary.topCities.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {summary.topCities.map((c) => (
                      <span
                        key={c.city}
                        className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-zinc-200"
                      >
                        {c.city}: <strong className="text-white">{c.count}</strong>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-zinc-500">No city data yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'orders' && <AdminOrdersTab orders={orders} onRefresh={loadOrders} />}
      {activeTab === 'products' && <AdminProductsTab />}
      {activeTab === 'customers' && <AdminUsersTab />}
      {activeTab === 'reviews' && <AdminReviewsTab />}
      {activeTab === 'settings' && <AdminSettingsTab />}
    </div>
  );
};
