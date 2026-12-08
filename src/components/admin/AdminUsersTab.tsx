import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw, Search, Trash2, User } from 'lucide-react';
import { UserProfile } from '../../types';
import { formatPKR } from '../../data/pakistan';
import { useStore } from '../../context/StoreContext';

export const AdminUsersTab: React.FC = () => {
  const { adminToken, notify, setAdminToken } = useStore();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/users', {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        setAdminToken('');
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setUsers(Array.isArray(data) ? data : []);
      }
    } catch {
      notify('Could not load customers.', 'amber');
    } finally {
      setLoading(false);
    }
  }, [adminToken, notify, setAdminToken]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      `${u.name} ${u.username} ${u.phone} ${u.city}`.toLowerCase().includes(q)
    );
  }, [users, search]);

  const deleteUser = async (u: UserProfile) => {
    if (!window.confirm(`Remove customer account @${u.username}?`)) return;
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      setUsers((prev) => prev.filter((x) => x.id !== u.id));
      notify(`Removed @${u.username}`, 'rose');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers by name, @username, phone, city..."
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-base sm:text-xs text-white outline-none"
          />
        </div>
        <button
          onClick={loadUsers}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-zinc-200 cursor-pointer self-start"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh ({users.length})</span>
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="p-10 rounded-3xl bg-[#13101a] border border-white/10 text-center text-sm text-zinc-400">
          No registered customers yet. Customers appear here when they sign up or place an order.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((u) => (
            <div
              key={u.id}
              className="p-4 rounded-2xl bg-[#13101a] border border-white/10 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-rose-500/20 text-rose-300 flex items-center justify-center shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white truncate">{u.name}</p>
                      <p className="text-xs text-emerald-300 font-mono truncate">@{u.username}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteUser(u)}
                    title="Delete user"
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-600/20 text-zinc-400 hover:text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <p className="text-xs text-zinc-300">
                  {u.phone || 'No phone saved'} • {u.city ? `${u.city}, ${u.province}` : 'No city'}
                </p>
                {u.address && <p className="text-[11px] text-zinc-400 line-clamp-2">{u.address}</p>}
              </div>

              <div className="pt-2 border-t border-white/5 flex items-center justify-between text-xs">
                <span className="text-zinc-400">
                  Orders: <strong className="text-white">{u.orderCount ?? 0}</strong>
                </span>
                <span className="text-zinc-400">
                  Spent:{' '}
                  <strong className="text-emerald-300">{formatPKR(u.totalSpent ?? 0)}</strong>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
