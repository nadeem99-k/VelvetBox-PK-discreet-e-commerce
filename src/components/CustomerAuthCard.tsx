import React, { useEffect, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, Lock, LogIn, ShieldCheck, User, UserPlus } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { UserProfile } from '../types';

interface CustomerAuthCardProps {
  initialName?: string;
  initialPhone?: string;
  initialProvince?: string;
  initialCity?: string;
  initialAddress?: string;
  initialPackaging?: string;
  subtitle?: string;
  onSuccess?: (user: UserProfile, token: string) => void;
}

export const CustomerAuthCard: React.FC<CustomerAuthCardProps> = ({
  initialName = '',
  initialPhone = '',
  initialProvince = 'Punjab',
  initialCity = '',
  initialAddress = '',
  initialPackaging = '',
  subtitle,
  onSuccess,
}) => {
  const { setUserSession, notify } = useStore();
  const [mode, setMode] = useState<'signup' | 'login'>('signup');
  const [name, setName] = useState(initialName);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialName && !name) setName(initialName);
  }, [initialName, name]);

  const cleanUsername = username.trim().toLowerCase();
  const isNameValid = name.trim().length >= 2;
  const isUsernameValid = /^[a-z0-9_.-]{2,30}$/.test(cleanUsername);
  const isPasswordValid = password.length >= 4;

  const canSubmit =
    mode === 'signup'
      ? isNameValid && isUsernameValid && isPasswordValid
      : cleanUsername.length >= 2 && isPasswordValid;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'signup' ? '/api/auth/signup' : '/api/auth/login';
      const payload =
        mode === 'signup'
          ? {
              name: name.trim(),
              username: cleanUsername,
              password,
              phone: initialPhone.trim(),
              whatsapp: initialPhone.trim(),
              province: initialProvince,
              city: initialCity.trim(),
              address: initialAddress.trim(),
              preferredPackaging: initialPackaging,
            }
          : {
              username: cleanUsername,
              password,
            };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(
          data?.error ||
            (res.status === 404 || res.status >= 500
              ? 'Backend server is not updated or unavailable. Please restart the server (npm run dev).'
              : 'Could not sign in. Please check your details.')
        );
        setLoading(false);
        return;
      }

      if (!data?.token || !data?.user) {
        setError('Unexpected response from server. Please restart npm run dev and try again.');
        setLoading(false);
        return;
      }

      setUserSession(data.token, data.user);
      notify(
        mode === 'signup'
          ? `Account created! Welcome, ${data.user.name}`
          : `Welcome back, ${data.user.name}!`,
        'emerald'
      );
      onSuccess?.(data.user, data.token);
    } catch {
      setError('Cannot connect to server. Please make sure npm run dev is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-3xl lush-highlight-ring p-5 sm:p-7 space-y-5 shadow-2xl">
      <div className="space-y-1.5">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-200 text-[11px] font-semibold">
          <Lock className="w-3 h-3" />
          <span>Private Customer Account</span>
        </span>
        <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-white">
          {mode === 'signup' ? 'Create Your Account' : 'Sign In to Your Account'}
        </h2>
        <p className="text-xs sm:text-sm text-zinc-300">
          {subtitle ||
            'Sign up or log in with your Name, Username & a simple Password to complete your order and manage your full profile & parcel tracking.'}
        </p>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-white/5 border border-white/10">
        <button
          type="button"
          onClick={() => {
            setMode('signup');
            setError('');
          }}
          className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
            mode === 'signup'
              ? 'bg-gradient-to-r from-rose-600 to-rose-500 text-white shadow'
              : 'text-zinc-300 hover:text-white'
          }`}
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Sign Up</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setError('');
          }}
          className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
            mode === 'login'
              ? 'bg-gradient-to-r from-rose-600 to-rose-500 text-white shadow'
              : 'text-zinc-300 hover:text-white'
          }`}
        >
          <LogIn className="w-3.5 h-3.5" />
          <span>Log In</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {mode === 'signup' && (
          <div>
            <label className="block text-xs text-zinc-300 mb-1.5">Full Name *</label>
            <div className="relative">
              <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Bilal Ahmed"
                className="w-full bg-white/5 border border-white/15 focus:border-rose-400/60 rounded-xl pl-10 pr-4 py-3 text-base sm:text-sm text-white outline-none"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs text-zinc-300 mb-1.5">Username *</label>
          <input
            required
            type="text"
            autoCapitalize="none"
            autoCorrect="off"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="e.g. bilal123"
            className="w-full bg-white/5 border border-white/15 focus:border-rose-400/60 rounded-xl px-3.5 py-3 text-base sm:text-sm text-white outline-none"
          />
          {mode === 'signup' && username.length > 0 && !isUsernameValid && (
            <p className="text-[11px] text-amber-300 mt-1">
              Use 2–30 simple letters or numbers without spaces (e.g. bilal_pk).
            </p>
          )}
        </div>

        <div>
          <label className="block text-xs text-zinc-300 mb-1.5">Simple Password *</label>
          <div className="relative">
            <input
              required
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Any simple password (e.g. 1234 or ali123)"
              className="w-full bg-white/5 border border-white/15 focus:border-rose-400/60 rounded-xl pl-3.5 pr-11 py-3 text-base sm:text-sm text-white outline-none"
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

          <div className="mt-1.5 flex items-center gap-1.5 text-[11px]">
            {isPasswordValid ? (
              <span className="text-emerald-400 font-medium inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Password ready!</span>
              </span>
            ) : (
              <span className="text-amber-300/90">
                Enter any simple password (at least 4 characters, e.g. 1234).
              </span>
            )}
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-200 text-xs">
            {error}
          </div>
        )}

        {canSubmit ? (
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:brightness-110 disabled:opacity-50 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-xl shadow-emerald-950/60 active:scale-[0.98] transition-transform cursor-pointer animate-fade-up"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>
              {loading
                ? 'Please wait...'
                : mode === 'signup'
                ? 'Create Account & Continue'
                : 'Log In & Continue'}
            </span>
          </button>
        ) : (
          <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 text-center text-xs text-zinc-400">
            {mode === 'signup'
              ? 'Fill Name, Username, and a simple 4+ character Password above to show Create Account & Continue.'
              : 'Enter your Username and 4+ character Password to continue.'}
          </div>
        )}
      </form>
    </div>
  );
};
