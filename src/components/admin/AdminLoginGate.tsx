import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

interface AdminLoginGateProps {
  onBack: () => void;
}

export const AdminLoginGate: React.FC<AdminLoginGateProps> = ({ onBack }) => {
  const { setAdminToken, notify } = useStore();
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: password.trim() }),
      });
      const contentType = res.headers.get('content-type') || '';
      const isJson = contentType.includes('application/json');
      const data = isJson ? await res.json().catch(() => null) : null;

      if (!res.ok) {
        if (data && typeof data.error === 'string' && data.error) {
          setError(data.error);
        } else if (res.status === 404 || res.status === 405 || res.status >= 500) {
          setError(
            `Admin API server is not reachable (HTTP ${res.status}). Make sure the Node backend ("npm start" or "npm run dev") is running and serving /api routes.`
          );
        } else {
          setError('Incorrect admin password.');
        }
        setLoading(false);
        return;
      }

      if (!data || !data.token) {
        setError(
          'Backend API returned an unexpected response. Make sure the Node server is running (not a static-only deploy).'
        );
        setLoading(false);
        return;
      }

      setAdminToken(data.token);
      notify('Welcome to VelvetBox PK Admin Panel', 'emerald');
    } catch {
      setError('Cannot reach backend server. Make sure the API server is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14 sm:py-20 animate-fade-up">
      <div className="rounded-3xl lush-highlight-ring p-6 sm:p-8 space-y-6 shadow-2xl">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-500/25 to-amber-500/20 border border-rose-400/35 text-rose-300 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-amber-300 font-semibold">
            Restricted Access
          </p>
          <h1 className="font-serif-display text-3xl font-bold text-white">
            Admin Control Panel
          </h1>
          <p className="text-xs text-zinc-400">
            Sign in for full access to orders, Easypaisa verification, 494+ products, reviews, and
            store settings.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs text-zinc-300 mb-1.5">Admin Password</label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full bg-white/5 border border-white/15 focus:border-rose-400/60 rounded-xl pl-4 pr-11 py-3 text-base sm:text-sm text-white outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white p-1 cursor-pointer"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-200 text-xs">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 disabled:opacity-50 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-xl shadow-rose-950/60 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{loading ? 'Verifying...' : 'Unlock Full Admin Access'}</span>
          </button>
        </form>

        <button
          onClick={onBack}
          className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Storefront</span>
        </button>
      </div>
    </div>
  );
};
