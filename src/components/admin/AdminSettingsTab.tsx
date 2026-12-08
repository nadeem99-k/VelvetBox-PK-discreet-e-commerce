import React, { useEffect, useState } from 'react';
import { KeyRound, Plus, Save, ShieldCheck, Smartphone, Tag, Trash2 } from 'lucide-react';
import { PromoCodeConfig, StoreSettings } from '../../types';
import { useStore } from '../../context/StoreContext';

export const AdminSettingsTab: React.FC = () => {
  const { settings, adminToken, refreshSettings, notify, setAdminToken } = useStore();
  const [form, setForm] = useState<StoreSettings>(settings);
  const [tickerText, setTickerText] = useState(settings.tickerItems.join('\n'));
  const [saving, setSaving] = useState(false);

  // Promo code builder
  const [newCode, setNewCode] = useState('');
  const [newType, setNewType] = useState<'percent' | 'flat'>('percent');
  const [newValue, setNewValue] = useState('15');

  // Password change
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPass, setChangingPass] = useState(false);

  useEffect(() => {
    setForm(settings);
    setTickerText(settings.tickerItems.join('\n'));
  }, [settings]);

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: StoreSettings = {
        ...form,
        tickerItems: tickerText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.status === 401) {
        setAdminToken('');
        return;
      }
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        notify(err.error || 'Could not save settings.', 'amber');
        setSaving(false);
        return;
      }
      await refreshSettings();
      notify('Store settings saved & live across site!', 'emerald');
    } catch {
      notify('Network error saving settings.', 'amber');
    } finally {
      setSaving(false);
    }
  };

  const addPromo = () => {
    const code = newCode.trim().toUpperCase();
    const value = Math.max(1, Number(newValue) || 0);
    if (!code || value <= 0) return;
    if (form.promoCodes.some((p) => p.code === code)) {
      notify('Promo code already exists.', 'amber');
      return;
    }
    const item: PromoCodeConfig = {
      code,
      type: newType,
      value,
      active: true,
      label: newType === 'percent' ? `${value}% OFF` : `Rs. ${value} OFF`,
    };
    setForm((prev) => ({ ...prev, promoCodes: [...prev.promoCodes, item] }));
    setNewCode('');
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedCurrent = currentPassword.trim();
    const trimmedNew = newPassword.trim();
    const trimmedConfirm = confirmPassword.trim();
    if (trimmedNew.length < 6) {
      notify('New password must be at least 6 characters.', 'amber');
      return;
    }
    if (trimmedNew !== trimmedConfirm) {
      notify('New passwords do not match.', 'amber');
      return;
    }
    setChangingPass(true);
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ currentPassword: trimmedCurrent, newPassword: trimmedNew }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        notify(data.error || 'Could not update password.', 'amber');
        setChangingPass(false);
        return;
      }
      if (data.token) setAdminToken(data.token);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      notify('Admin password changed successfully!', 'emerald');
    } catch {
      notify('Network error changing password.', 'amber');
    } finally {
      setChangingPass(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      <form onSubmit={saveSettings} className="lg:col-span-8 space-y-5">
        {/* Payment & Store Info */}
        <div className="rounded-2xl bg-[#13101a] border border-white/10 p-5 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-emerald-400" />
            <span>Payment Account, WhatsApp &amp; Branding</span>
          </h3>

          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-zinc-400 mb-1">Store Name</label>
              <input
                value={form.storeName}
                onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-zinc-400 mb-1">Store Tagline</label>
              <input
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white outline-none"
              />
            </div>

            <div>
              <label className="block text-zinc-400 mb-1">WhatsApp Number (e.g. 923272017305)</label>
              <input
                value={form.whatsappNumber}
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-zinc-400 mb-1">Advance Payment % (10–100)</label>
              <input
                type="number"
                min={10}
                max={100}
                value={form.advancePercent}
                onChange={(e) => setForm({ ...form, advancePercent: Number(e.target.value) })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white outline-none"
              />
            </div>

            <div>
              <label className="block text-zinc-400 mb-1">Wallet Service (Easypaisa / JazzCash)</label>
              <input
                value={form.easypaisa.service}
                onChange={(e) =>
                  setForm({
                    ...form,
                    easypaisa: { ...form.easypaisa, service: e.target.value },
                  })
                }
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-zinc-400 mb-1">Easypaisa Account Number</label>
              <input
                value={form.easypaisa.number}
                onChange={(e) =>
                  setForm({
                    ...form,
                    easypaisa: {
                      ...form.easypaisa,
                      number: e.target.value,
                      formattedNumber: e.target.value,
                    },
                  })
                }
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white outline-none"
              />
            </div>

            <div>
              <label className="block text-zinc-400 mb-1">Easypaisa Account Title</label>
              <input
                value={form.easypaisa.title}
                onChange={(e) =>
                  setForm({
                    ...form,
                    easypaisa: { ...form.easypaisa, title: e.target.value },
                  })
                }
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white outline-none"
              />
            </div>

            <div>
              <label className="block text-zinc-400 mb-1">Delivery ETA Text</label>
              <input
                value={form.deliveryEta}
                onChange={(e) => setForm({ ...form, deliveryEta: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white outline-none"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="block text-zinc-400 mb-1">
              Top Announcement Ticker Lines (one per line)
            </label>
            <textarea
              rows={4}
              value={tickerText}
              onChange={(e) => setTickerText(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white outline-none"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-amber-200 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={form.checkoutPaused}
              onChange={(e) => setForm({ ...form, checkoutPaused: e.target.checked })}
            />
            <span>Pause New Checkout Orders Temporarily</span>
          </label>
          {form.checkoutPaused && (
            <input
              value={form.maintenanceMessage}
              onChange={(e) => setForm({ ...form, maintenanceMessage: e.target.value })}
              placeholder="Notice shown to customers when checkout is paused..."
              className="w-full bg-white/5 border border-amber-400/30 rounded-xl px-3 py-2 text-xs text-white outline-none"
            />
          )}
        </div>

        {/* Promo Codes */}
        <div className="rounded-2xl bg-[#13101a] border border-white/10 p-5 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Tag className="w-4 h-4 text-amber-300" />
            <span>Promo Codes</span>
          </h3>

          <div className="space-y-2">
            {form.promoCodes.map((p, idx) => (
              <div
                key={p.code}
                className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-white/[0.03] border border-white/10 text-xs"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-rose-300">{p.code}</span>
                  <span className="px-2 py-0.5 rounded-full bg-white/10 text-zinc-200">
                    {p.type === 'percent' ? `${p.value}% OFF` : `Rs. ${p.value} OFF`}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        promoCodes: prev.promoCodes.map((item, i) =>
                          i === idx ? { ...item, active: !item.active } : item
                        ),
                      }))
                    }
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                      p.active
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-white/10 text-zinc-400'
                    }`}
                  >
                    {p.active ? 'Active' : 'Disabled'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        promoCodes: prev.promoCodes.filter((_, i) => i !== idx),
                      }))
                    }
                    className="p-1.5 rounded-lg bg-white/5 text-zinc-400 hover:text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <input
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              placeholder="Code (e.g. EID20)"
              className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white outline-none uppercase"
            />
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value as 'percent' | 'flat')}
              className="bg-[#1b1725] border border-white/10 rounded-xl px-3 py-2 text-white outline-none"
            >
              <option value="percent">% Discount</option>
              <option value="flat">Flat PKR Off</option>
            </select>
            <input
              type="number"
              min={1}
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
              placeholder="Amount"
              className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white outline-none"
            />
            <button
              type="button"
              onClick={addPromo}
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Code</span>
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:brightness-110 text-white text-sm font-bold inline-flex items-center gap-2 shadow-xl cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving Settings...' : 'Save All Store Settings'}</span>
        </button>
      </form>

      {/* Admin Password Security */}
      <form
        onSubmit={handlePasswordChange}
        className="lg:col-span-4 rounded-2xl bg-[#13101a] border border-white/10 p-5 space-y-4 text-xs"
      >
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-rose-400" />
          <span>Admin Security</span>
        </h3>
        <p className="text-zinc-400 leading-relaxed">
          Change your Admin Panel login password anytime. Signed sessions remain valid for 7 days.
        </p>

        <div>
          <label className="block text-zinc-400 mb-1">Current Password</label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white outline-none"
          />
        </div>
        <div>
          <label className="block text-zinc-400 mb-1">New Password (min 6 chars)</label>
          <input
            type="password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white outline-none"
          />
        </div>
        <div>
          <label className="block text-zinc-400 mb-1">Confirm New Password</label>
          <input
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={changingPass}
          className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>{changingPass ? 'Updating...' : 'Update Admin Password'}</span>
        </button>
      </form>
    </div>
  );
};
