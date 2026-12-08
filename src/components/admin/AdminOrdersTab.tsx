import React, { useMemo, useState } from 'react';
import {
  CheckCircle,
  Download,
  Edit3,
  Eye,
  MessageCircle,
  Package,
  Printer,
  Search,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { OrderRecord, OrderStatus, PaymentVerificationStatus } from '../../types';
import { buildWhatsAppOrderUrl, formatPKR, PACKAGING_OPTIONS, PAKISTAN_PROVINCES } from '../../data/pakistan';
import { useStore } from '../../context/StoreContext';

const STATUSES: OrderStatus[] = [
  'Order Placed',
  'Discreet Packing',
  'Handed to Courier',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

const PAYMENT_STATUSES: PaymentVerificationStatus[] = [
  'Pending Verification',
  'Verified',
  'Paid Full',
  'Rejected',
];

interface AdminOrdersTabProps {
  orders: OrderRecord[];
  onRefresh: () => void;
}

export const AdminOrdersTab: React.FC<AdminOrdersTabProps> = ({ orders, onRefresh }) => {
  const { adminToken, notify, setAdminToken } = useStore();
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [paymentFilter, setPaymentFilter] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [screenshotModal, setScreenshotModal] = useState<OrderRecord | null>(null);
  const [slipModal, setSlipModal] = useState<OrderRecord | null>(null);
  const [editModal, setEditModal] = useState<OrderRecord | null>(null);

  // Edit form state
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editProvince, setEditProvince] = useState('Punjab');
  const [editCity, setEditCity] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editPackaging, setEditPackaging] = useState('');
  const [editRef, setEditRef] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editTimelineNote, setEditTimelineNote] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const openEdit = (order: OrderRecord) => {
    setEditModal(order);
    setEditName(order.customer.name);
    setEditPhone(order.customer.phone);
    setEditProvince(order.customer.province);
    setEditCity(order.customer.city);
    setEditAddress(order.customer.address);
    setEditPackaging(order.delivery.packaging || PACKAGING_OPTIONS[0]);
    setEditRef(order.paymentReference || '');
    setEditNotes(order.notes || '');
    setEditTimelineNote('');
  };

  const filteredOrders = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (paymentFilter !== 'All' && (o.paymentStatus || 'Pending Verification') !== paymentFilter)
        return false;
      if (q) {
        const hay = `${o.trackingId} ${o.customer.name} ${o.customer.phone} ${o.customer.city} ${o.paymentReference || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, statusFilter, paymentFilter, searchTerm]);

  const patchOrder = async (trackingId: string, body: Record<string, unknown>, successMsg: string) => {
    try {
      const res = await fetch(`/api/admin/orders/${trackingId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(body),
      });
      if (res.status === 401) {
        setAdminToken('');
        notify('Admin session expired. Please sign in again.', 'amber');
        return false;
      }
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        notify(err.error || 'Could not update order.', 'amber');
        return false;
      }
      notify(successMsg, 'emerald');
      onRefresh();
      return true;
    } catch {
      notify('Network error while updating order.', 'amber');
      return false;
    }
  };

  const saveEditModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editModal) return;
    setSavingEdit(true);
    const ok = await patchOrder(
      editModal.trackingId,
      {
        customer: {
          name: editName,
          phone: editPhone,
          whatsapp: editPhone,
          province: editProvince,
          city: editCity,
          address: editAddress,
        },
        delivery: { packaging: editPackaging },
        paymentReference: editRef,
        notes: editNotes,
        note: editTimelineNote.trim() || undefined,
      },
      `Order ${editModal.trackingId} updated`
    );
    setSavingEdit(false);
    if (ok) setEditModal(null);
  };

  const deleteOrder = async (trackingId: string) => {
    if (!window.confirm(`Delete order ${trackingId} permanently?`)) return;
    try {
      const res = await fetch(`/api/admin/orders/${trackingId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        setAdminToken('');
        return;
      }
      if (res.ok) {
        notify(`Deleted order ${trackingId}`, 'rose');
        onRefresh();
      }
    } catch {
      notify('Could not delete order.', 'amber');
    }
  };

  const exportCsv = () => {
    const headers = [
      'TrackingID',
      'Date',
      'Status',
      'PaymentStatus',
      'Customer',
      'Phone',
      'City',
      'Province',
      'Address',
      'Items',
      'TotalPKR',
      'AdvancePKR',
      'CODRemainingPKR',
      'TID',
    ];
    const rows = filteredOrders.map((o) => [
      o.trackingId,
      o.createdAt,
      o.status,
      o.paymentStatus,
      o.customer.name,
      o.customer.phone,
      o.customer.city,
      o.customer.province,
      o.customer.address,
      o.items.map((i) => `${i.quantity}x ${i.title}`).join(' | '),
      o.total,
      o.advanceAmount,
      o.codRemainingAmount,
      o.paymentReference || '',
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `velvetbox-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify(`Exported ${filteredOrders.length} orders to CSV`, 'emerald');
  };

  return (
    <div className="space-y-4">
      {/* Search & Export */}
      <div className="flex flex-col md:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search Tracking ID, name, phone, city, TID..."
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-base sm:text-xs text-white outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="bg-[#1b1725] border border-white/10 rounded-xl px-3 py-2 text-xs text-zinc-200 outline-none cursor-pointer"
          >
            <option value="All">All Payments</option>
            {PAYMENT_STATUSES.map((ps) => (
              <option key={ps} value={ps}>
                {ps}
              </option>
            ))}
          </select>

          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-zinc-200 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Status Chips */}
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

      {/* Orders List */}
      <div className="space-y-3">
        {filteredOrders.length === 0 ? (
          <div className="p-10 rounded-3xl bg-[#13101a] border border-white/10 text-center text-sm text-zinc-400">
            No matching orders found.
          </div>
        ) : (
          filteredOrders.map((order) => {
            const pStatus = order.paymentStatus || 'Pending Verification';
            const isVerified = pStatus === 'Verified' || pStatus === 'Paid Full';
            const waMsg = `Assalam-o-Alaikum ${order.customer.name}, your VelvetBox PK order ${order.trackingId} status is now: "${order.status}". Remaining Cash on Delivery: ${formatPKR(order.codRemainingAmount ?? 0)}.`;

            return (
              <div
                key={order.trackingId}
                className="p-4 sm:p-5 rounded-2xl bg-[#13101a] border border-white/10 flex flex-col xl:flex-row xl:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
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
                          : pStatus === 'Rejected'
                          ? 'bg-rose-500/15 text-rose-300'
                          : 'bg-amber-500/15 text-amber-200'
                      }`}
                    >
                      {pStatus}
                    </span>
                    <span className="text-[11px] text-zinc-500">
                      {new Date(order.createdAt).toLocaleString('en-PK')}
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-white">
                    {order.customer.name} • {order.customer.phone}
                  </p>
                  <p className="text-xs text-zinc-400">
                    {order.customer.address} • {order.delivery.packaging}
                  </p>
                  {order.notes && (
                    <p className="text-xs text-amber-200/80">Rider Note: {order.notes}</p>
                  )}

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
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => setScreenshotModal(order)}
                        className="inline-flex items-center gap-2 p-1.5 pr-3 rounded-xl bg-white/5 border border-white/15 hover:border-emerald-400/50 text-[11px] text-emerald-300 cursor-pointer"
                      >
                        <img
                          src={order.paymentScreenshot}
                          alt="Easypaisa proof"
                          className="w-9 h-9 rounded-lg object-cover"
                        />
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Easypaisa Screenshot</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Action Controls */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {pStatus !== 'Verified' && pStatus !== 'Paid Full' && (
                    <button
                      onClick={() =>
                        patchOrder(
                          order.trackingId,
                          { paymentStatus: 'Verified' },
                          `Advance verified for ${order.trackingId}`
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 text-xs font-semibold cursor-pointer"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Verify Advance</span>
                    </button>
                  )}

                  {pStatus === 'Verified' && (
                    <button
                      onClick={() =>
                        patchOrder(
                          order.trackingId,
                          { paymentStatus: 'Paid Full' },
                          `Order ${order.trackingId} marked Paid Full`
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-600/20 hover:bg-sky-600/30 border border-sky-500/30 text-sky-300 text-xs font-semibold cursor-pointer"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Mark Paid Full</span>
                    </button>
                  )}

                  {pStatus === 'Pending Verification' && (
                    <button
                      onClick={() =>
                        patchOrder(
                          order.trackingId,
                          { paymentStatus: 'Rejected' },
                          `Payment marked Rejected for ${order.trackingId}`
                        )
                      }
                      title="Reject payment proof"
                      className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-rose-600/15 hover:bg-rose-600/25 border border-rose-500/30 text-rose-300 text-xs font-semibold cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  )}

                  <select
                    value={order.status}
                    onChange={(e) =>
                      patchOrder(
                        order.trackingId,
                        { status: e.target.value as OrderStatus },
                        `Order ${order.trackingId} updated to ${e.target.value}`
                      )
                    }
                    className="bg-[#1b1725] border border-white/15 rounded-xl px-3 py-2 text-xs text-white outline-none cursor-pointer"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>

                  <a
                    href={buildWhatsAppOrderUrl(waMsg, order.customer.phone)}
                    target="_blank"
                    rel="noreferrer"
                    title="WhatsApp Customer"
                    className="p-2 rounded-xl bg-emerald-600/15 hover:bg-emerald-600/25 border border-emerald-500/30 text-emerald-300"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </a>

                  <button
                    onClick={() => setSlipModal(order)}
                    title="Discreet Packing Slip"
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => openEdit(order)}
                    title="Edit Order Details"
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>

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

      {/* Screenshot Lightbox Modal */}
      {screenshotModal && screenshotModal.paymentScreenshot && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in"
          onClick={() => setScreenshotModal(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-[#14111b] border border-white/15 p-5 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-mono font-bold text-rose-300">
                  {screenshotModal.trackingId}
                </p>
                <p className="text-sm font-semibold text-white">
                  {screenshotModal.customer.name} — Advance: {formatPKR(screenshotModal.advanceAmount)}
                </p>
              </div>
              <button
                onClick={() => setScreenshotModal(null)}
                className="w-9 h-9 rounded-full bg-white/10 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden bg-black border border-white/10 max-h-[65vh] flex items-center justify-center">
              <img
                src={screenshotModal.paymentScreenshot}
                alt="Easypaisa payment screenshot"
                className="max-h-[62vh] w-auto object-contain"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-xs text-zinc-400">
                TID: <strong className="text-white">{screenshotModal.paymentReference || 'Not entered'}</strong>
              </span>
              <div className="flex gap-2">
                <button
                  onClick={async () => {
                    await patchOrder(
                      screenshotModal.trackingId,
                      { paymentStatus: 'Verified' },
                      `Advance verified for ${screenshotModal.trackingId}`
                    );
                    setScreenshotModal(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                >
                  Verify Payment
                </button>
                <button
                  onClick={async () => {
                    await patchOrder(
                      screenshotModal.trackingId,
                      { paymentStatus: 'Rejected' },
                      `Payment rejected for ${screenshotModal.trackingId}`
                    );
                    setScreenshotModal(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/30 text-rose-200 text-xs font-semibold cursor-pointer"
                >
                  Reject
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Discreet Packing Slip Modal */}
      {slipModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
          onClick={() => setSlipModal(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white text-zinc-900 p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-zinc-200 pb-3">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-zinc-500 font-bold">
                  Discreet Courier Label
                </p>
                <h3 className="text-xl font-mono font-extrabold text-zinc-900">
                  {slipModal.trackingId}
                </h3>
              </div>
              <button
                onClick={() => setSlipModal(null)}
                className="w-8 h-8 rounded-full bg-zinc-100 text-zinc-600 flex items-center justify-center cursor-pointer print:hidden"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-xl bg-zinc-100">
                <p className="text-zinc-500">CONSIGNEE (DELIVER TO)</p>
                <p className="text-sm font-bold text-zinc-900 mt-0.5">{slipModal.customer.name}</p>
                <p className="font-semibold text-zinc-800">{slipModal.customer.phone}</p>
                <p className="text-zinc-700 mt-1">
                  {slipModal.customer.address}, {slipModal.customer.city},{' '}
                  {slipModal.customer.province}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 rounded-xl border border-zinc-200">
                  <p className="text-zinc-500">PARCEL CONTENTS</p>
                  <p className="font-bold text-zinc-900 mt-0.5">
                    {slipModal.delivery.slipLabel || 'Personal Care / Home Item'}
                  </p>
                </div>
                <div className="p-3 rounded-xl border border-zinc-200 bg-emerald-50">
                  <p className="text-emerald-700 font-semibold">CASH TO COLLECT (COD)</p>
                  <p className="text-base font-extrabold text-emerald-900 mt-0.5">
                    {formatPKR(slipModal.codRemainingAmount ?? 0)}
                  </p>
                </div>
              </div>

              <p className="text-[11px] text-zinc-500">
                Box Style: {slipModal.delivery.packaging} • Free Delivery (Rs. 0 Shipping)
              </p>
              {slipModal.notes && (
                <p className="text-[11px] text-zinc-700 font-medium">Note: {slipModal.notes}</p>
              )}
            </div>

            <button
              onClick={() => window.print()}
              className="w-full py-2.5 rounded-xl bg-zinc-900 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer print:hidden"
            >
              <Printer className="w-4 h-4" />
              <span>Print Discreet Packing Slip</span>
            </button>
          </div>
        </div>
      )}

      {/* Edit Order Modal */}
      {editModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
          onClick={() => setEditModal(null)}
        >
          <form
            onSubmit={saveEditModal}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-[#14111b] border border-white/15 p-5 sm:p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">
                Edit Order {editModal.trackingId}
              </h3>
              <button
                type="button"
                onClick={() => setEditModal(null)}
                className="w-8 h-8 rounded-full bg-white/10 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-zinc-400 mb-1">Customer Name</label>
                <input
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-zinc-400 mb-1">Phone / WhatsApp</label>
                <input
                  required
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-zinc-400 mb-1">Province</label>
                <select
                  value={editProvince}
                  onChange={(e) => setEditProvince(e.target.value)}
                  className="w-full bg-[#1b1725] border border-white/10 rounded-xl px-3 py-2 text-white outline-none"
                >
                  {Object.keys(PAKISTAN_PROVINCES).map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-zinc-400 mb-1">City</label>
                <input
                  required
                  value={editCity}
                  onChange={(e) => setEditCity(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white outline-none"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="block text-zinc-400 mb-1">Delivery Address</label>
              <textarea
                rows={2}
                required
                value={editAddress}
                onChange={(e) => setEditAddress(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white outline-none"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-zinc-400 mb-1">Packaging Style</label>
                <select
                  value={editPackaging}
                  onChange={(e) => setEditPackaging(e.target.value)}
                  className="w-full bg-[#1b1725] border border-white/10 rounded-xl px-3 py-2 text-white outline-none"
                >
                  {PACKAGING_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-zinc-400 mb-1">Easypaisa TID / Reference</label>
                <input
                  value={editRef}
                  onChange={(e) => setEditRef(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white outline-none"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="block text-zinc-400 mb-1">Rider / Internal Note</label>
              <input
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white outline-none"
              />
            </div>

            <div className="text-xs">
              <label className="block text-zinc-400 mb-1">
                Add Public Tracking Timeline Update (Optional)
              </label>
              <input
                value={editTimelineNote}
                onChange={(e) => setEditTimelineNote(e.target.value)}
                placeholder="e.g. Dispatched via TCS Express CN# 884129"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditModal(null)}
                className="px-4 py-2 rounded-xl bg-white/5 text-zinc-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer"
              >
                {savingEdit ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
