import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Heart,
  KeyRound,
  LogOut,
  MapPin,
  MessageCircle,
  Package,
  RefreshCw,
  Save,
  ShieldCheck,
  ShoppingBag,
  Truck,
  User,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OrderRecord, Product } from '../types';
import {
  buildWhatsAppOrderUrl,
  formatPKR,
  PACKAGING_OPTIONS,
  PAKISTAN_PROVINCES,
} from '../data/pakistan';
import { CustomerAuthCard } from './CustomerAuthCard';
import { ProductCard } from './ProductCard';

type ProfileTab = 'orders' | 'edit' | 'wishlist' | 'security';

interface ProfilePageProps {
  onOpenProduct: (slug: string) => void;
  onQuickView: (product: Product) => void;
  onTrackOrder: (trackingId: string) => void;
  onShopNow: () => void;
  onGoCheckout: () => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  onOpenProduct,
  onQuickView,
  onTrackOrder,
  onShopNow,
  onGoCheckout,
}) => {
  const {
    currentUser,
    userToken,
    setUserSession,
    logoutUser,
    products,
    wishlist,
    settings,
    notify,
  } = useStore();

  const [tab, setTab] = useState<ProfileTab>('orders');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Edit profile state
  const [name, setName] = useState(currentUser?.name || '');
  const [username, setUsername] = useState(currentUser?.username || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [province, setProvince] = useState(currentUser?.province || 'Punjab');
  const [city, setCity] = useState(currentUser?.city || 'Lahore');
  const [address, setAddress] = useState(currentUser?.address || '');
  const [preferredPackaging, setPreferredPackaging] = useState(
    currentUser?.preferredPackaging || PACKAGING_OPTIONS[0]
  );
  const [savingProfile, setSavingProfile] = useState(false);

  // Security state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPass, setChangingPass] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name || '');
      setUsername(currentUser.username || '');
      setPhone(currentUser.phone || '');
      setProvince(currentUser.province || 'Punjab');
      setCity(currentUser.city || '');
      setAddress(currentUser.address || '');
      setPreferredPackaging(currentUser.preferredPackaging || PACKAGING_OPTIONS[0]);
    }
  }, [currentUser]);

  const loadMyOrders = useCallback(async () => {
    if (!userToken) return;
    setLoadingOrders(true);
    try {
      const res = await fetch('/api/auth/orders', {
        headers: { Authorization: `Bearer ${userToken}` },
      });
      if (res.status === 401) {
        logoutUser();
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setOrders(Array.isArray(data) ? data : []);
      }
    } catch {
      notify('Could not load order history.', 'amber');
    } finally {
      setLoadingOrders(false);
    }
  }, [userToken, logoutUser, notify]);

  useEffect(() => {
    if (currentUser && userToken) {
      loadMyOrders();
    }
  }, [currentUser, userToken, loadMyOrders]);

  const wishlistProducts = useMemo(
    () => products.filter((p) => wishlist.includes(p.id)),
    [products, wishlist]
  );

  if (!currentUser || !userToken) {
    return (
      <div className="max-w-lg mx-auto px-4 py-10 sm:py-16 animate-fade-up">
        <CustomerAuthCard subtitle="Create your account or log in to manage your delivery profile, saved wishlist, and live parcel orders." />
      </div>
    );
  }

  const activeCount = orders.filter(
    (o) => o.status !== 'Delivered' && o.status !== 'Cancelled'
  ).length;
  const totalSpent = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((s, o) => s + (Number(o.total) || 0), 0);

  const initials = currentUser.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userToken}`,
        },
        body: JSON.stringify({
          name,
          username,
          phone,
          whatsapp: phone,
          province,
          city,
          address,
          preferredPackaging,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        notify(data.error || 'Could not save profile.', 'amber');
        setSavingProfile(false);
        return;
      }
      setUserSession(userToken, data.user);
      notify('Profile & delivery address updated!', 'emerald');
    } catch {
      notify('Network error saving profile.', 'amber');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 4) {
      notify('New password must be at least 4 characters.', 'amber');
      return;
    }
    if (newPassword !== confirmPassword) {
      notify('New passwords do not match.', 'amber');
      return;
    }
    setChangingPass(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userToken}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        notify(data.error || 'Could not update password.', 'amber');
        setChangingPass(false);
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      notify('Password updated successfully!', 'emerald');
    } catch {
      notify('Network error changing password.', 'amber');
    } finally {
      setChangingPass(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-7 sm:py-10 space-y-6 animate-fade-up">
      {/* Profile Hero Header */}
      <div className="rounded-3xl lush-highlight-ring p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-rose-500 via-pink-500 to-amber-400 flex items-center justify-center text-white font-serif-display text-2xl font-bold shadow-lg shrink-0">
            {initials || <User className="w-7 h-7" />}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-white">
                {currentUser.name}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">
                @{currentUser.username}
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              Member since {new Date(currentUser.createdAt).toLocaleDateString('en-PK')}
              {currentUser.city ? ` • ${currentUser.city}, ${currentUser.province}` : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onShopNow}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-rose-400" />
            <span>Shop Catalog</span>
          </button>
          <button
            onClick={() => {
              logoutUser();
              notify('Logged out of your account.', 'rose');
            }}
            className="px-4 py-2 rounded-xl bg-rose-600/15 hover:bg-rose-600/25 border border-rose-500/30 text-xs font-semibold text-rose-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Log Out</span>
          </button>
        </div>
      </div>

      {/* Profile KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl lush-card">
          <p className="text-[11px] text-zinc-400">My Orders</p>
          <p className="text-2xl font-bold text-white mt-1">{orders.length}</p>
        </div>
        <div className="p-4 rounded-2xl lush-card">
          <p className="text-[11px] text-zinc-400">Active Parcels</p>
          <p className="text-2xl font-bold text-amber-300 mt-1">{activeCount}</p>
        </div>
        <div className="p-4 rounded-2xl lush-card">
          <p className="text-[11px] text-zinc-400">Total Spent</p>
          <p className="text-2xl font-bold text-emerald-300 mt-1">{formatPKR(totalSpent)}</p>
        </div>
        <div className="p-4 rounded-2xl lush-card">
          <p className="text-[11px] text-zinc-400">Saved Wishlist</p>
          <p className="text-2xl font-bold text-rose-300 mt-1">{wishlistProducts.length}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 border-b border-white/10">
        {[
          { id: 'orders' as const, label: `My Orders (${orders.length})`, icon: <Package className="w-4 h-4" /> },
          { id: 'edit' as const, label: 'Profile & Delivery Address', icon: <MapPin className="w-4 h-4" /> },
          { id: 'wishlist' as const, label: `Wishlist (${wishlistProducts.length})`, icon: <Heart className="w-4 h-4" /> },
          { id: 'security' as const, label: 'Password & Security', icon: <KeyRound className="w-4 h-4" /> },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-t-2xl text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              tab === t.id
                ? 'bg-rose-500/15 text-white border-rose-500'
                : 'text-zinc-400 hover:text-white border-transparent hover:bg-white/5'
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* My Orders Tab */}
      {tab === 'orders' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">Order History &amp; Live Status</h2>
            <button
              onClick={loadMyOrders}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-zinc-200 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingOrders ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>

          {orders.length === 0 ? (
            <div className="p-10 rounded-3xl lush-card text-center space-y-3">
              <p className="text-sm font-semibold text-white">You haven’t placed any orders yet</p>
              <p className="text-xs text-zinc-400">
                Browse our discreet catalog and place your first Free Delivery order.
              </p>
              <button
                onClick={onShopNow}
                className="px-6 py-2.5 rounded-full bg-rose-600 text-white text-xs font-semibold cursor-pointer"
              >
                Shop Now
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((o) => {
                const isVerified = o.paymentStatus === 'Verified' || o.paymentStatus === 'Paid Full';
                return (
                  <div
                    key={o.trackingId}
                    className="p-5 rounded-2xl bg-[#13101a] border border-white/10 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                      <div>
                        <span className="font-mono text-base font-bold text-rose-300">
                          {o.trackingId}
                        </span>
                        <p className="text-[11px] text-zinc-400 mt-0.5">
                          Placed {new Date(o.createdAt).toLocaleString('en-PK')} • {o.customer.city},{' '}
                          {o.customer.province}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                            isVerified
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-amber-500/15 text-amber-200'
                          }`}
                        >
                          Advance: {o.paymentStatus}
                        </span>
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-400/30 text-rose-200 text-[11px] font-semibold">
                          <Truck className="w-3.5 h-3.5" />
                          <span>{o.status}</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {o.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-white/5 text-xs text-zinc-200"
                        >
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-8 h-8 rounded-lg object-cover"
                          />
                          <span>
                            {item.quantity}x {item.title}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="grid sm:grid-cols-3 gap-3 text-xs bg-white/[0.02] p-3.5 rounded-xl border border-white/5">
                      <div>
                        <span className="text-zinc-400">Total Bill:</span>{' '}
                        <strong className="text-white">{formatPKR(o.total)}</strong>
                      </div>
                      <div>
                        <span className="text-zinc-400">Advance Paid:</span>{' '}
                        <strong className="text-amber-300">{formatPKR(o.advanceAmount)}</strong>
                      </div>
                      <div>
                        <span className="text-zinc-400">COD Remaining:</span>{' '}
                        <strong className="text-emerald-300">
                          {formatPKR(o.codRemainingAmount)}
                        </strong>
                      </div>
                    </div>

                    {Array.isArray(o.timeline) && o.timeline.length > 0 && (
                      <div className="space-y-1.5 text-xs">
                        <p className="text-zinc-400 font-semibold flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-rose-400" />
                          <span>Latest Update:</span>
                        </p>
                        <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5 flex flex-wrap justify-between gap-2">
                          <span className="text-zinc-200">
                            <strong className="text-white">
                              {o.timeline[o.timeline.length - 1].status}:
                            </strong>{' '}
                            {o.timeline[o.timeline.length - 1].note}
                          </span>
                          <span className="text-[10px] text-zinc-500">
                            {new Date(o.timeline[o.timeline.length - 1].timestamp).toLocaleString(
                              'en-PK'
                            )}
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => onTrackOrder(o.trackingId)}
                        className="px-4 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/30 text-rose-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Full Live Tracker</span>
                      </button>
                      <a
                        href={buildWhatsAppOrderUrl(
                          `Assalam-o-Alaikum ${settings.storeName}, I am @${currentUser.username} checking on order ${o.trackingId}.`,
                          settings.whatsappNumber
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="px-4 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp Support</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Edit Profile & Delivery Address Tab */}
      {tab === 'edit' && (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-2xl rounded-3xl bg-[#13101a] border border-white/10 p-5 sm:p-7 space-y-4 text-xs"
        >
          <div>
            <h2 className="text-base font-bold text-white">Personal &amp; Delivery Profile</h2>
            <p className="text-zinc-400 mt-0.5">
              Saved details automatically fill in during checkout for 1-tap ordering.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-zinc-300 mb-1">Full Name *</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-zinc-300 mb-1">Username *</label>
              <input
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-white outline-none"
              />
            </div>

            <div>
              <label className="block text-zinc-300 mb-1">Mobile / WhatsApp Number</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="03XX-XXXXXXX"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-zinc-300 mb-1">Preferred Private Packaging</label>
              <select
                value={preferredPackaging}
                onChange={(e) => setPreferredPackaging(e.target.value)}
                className="w-full bg-[#1b1725] border border-white/10 rounded-xl px-3.5 py-2.5 text-white outline-none"
              >
                {PACKAGING_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-zinc-300 mb-1">Province</label>
              <select
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                className="w-full bg-[#1b1725] border border-white/10 rounded-xl px-3.5 py-2.5 text-white outline-none"
              >
                {Object.keys(PAKISTAN_PROVINCES).map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-zinc-300 mb-1">City</label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Lahore"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-white outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-zinc-300 mb-1">Default Delivery Address</label>
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House / Flat #, Street, Sector / Town"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-white outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 text-white font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{savingProfile ? 'Saving...' : 'Save Profile Changes'}</span>
          </button>
        </form>
      )}

      {/* Wishlist Tab */}
      {tab === 'wishlist' && (
        <div>
          {wishlistProducts.length === 0 ? (
            <div className="p-10 rounded-3xl lush-card text-center space-y-3">
              <p className="text-sm text-zinc-300">No saved products in your wishlist yet.</p>
              <button
                onClick={onShopNow}
                className="px-5 py-2.5 rounded-full bg-rose-600 text-white text-xs font-semibold cursor-pointer"
              >
                Explore Products
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
              {wishlistProducts.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onOpenProduct={onOpenProduct}
                  onQuickView={onQuickView}
                  onGoCheckout={onGoCheckout}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Security Tab */}
      {tab === 'security' && (
        <form
          onSubmit={handleChangePassword}
          className="max-w-md rounded-3xl bg-[#13101a] border border-white/10 p-5 sm:p-6 space-y-4 text-xs"
        >
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Change Account Password</span>
          </h2>

          <div>
            <label className="block text-zinc-300 mb-1">Current Password</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-zinc-300 mb-1">New Password (min 4 chars)</label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-zinc-300 mb-1">Confirm New Password</label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-white outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={changingPass}
            className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold cursor-pointer"
          >
            {changingPass ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      )}
    </div>
  );
};
