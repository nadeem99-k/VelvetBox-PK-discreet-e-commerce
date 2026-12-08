import React, { useMemo, useRef, useState } from 'react';
import {
  Edit3,
  ImagePlus,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { Product, ProductSpec } from '../../types';
import { formatPKR } from '../../data/pakistan';
import { useStore } from '../../context/StoreContext';

const PAGE_SIZE = 24;

export const AdminProductsTab: React.FC = () => {
  const { products, adminToken, refreshProducts, notify, setAdminToken } = useStore();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [stockFilter, setStockFilter] = useState<'all' | 'in' | 'out' | 'featured'>('all');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [price, setPrice] = useState('');
  const [oldPrice, setOldPrice] = useState('');
  const [image, setImage] = useState('');
  const [description, setDescription] = useState('');
  const [inStock, setInStock] = useState(true);
  const [featured, setFeatured] = useState(false);
  const [bestseller, setBestseller] = useState(false);
  const [specs, setSpecs] = useState<ProductSpec[]>([
    { label: 'Origin', value: 'Imported Quality' },
    { label: 'Packaging', value: 'Plain Private Box' },
  ]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.category).filter(Boolean));
    return ['All', ...Array.from(set).sort()];
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (stockFilter === 'in' && p.inStock === false) return false;
      if (stockFilter === 'out' && p.inStock !== false) return false;
      if (stockFilter === 'featured' && !p.featured) return false;
      if (q) {
        const hay = `${p.id} ${p.title} ${p.category} ${p.slug}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, search, categoryFilter, stockFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openCreateModal = () => {
    setEditingProduct(null);
    setTitle('');
    setCategory(categories[1] || 'Delay Pills');
    setCustomCategory('');
    setPrice('1499');
    setOldPrice('1999');
    setImage('');
    setDescription('');
    setInStock(true);
    setFeatured(false);
    setBestseller(false);
    setSpecs([
      { label: 'Origin', value: 'Imported Quality' },
      { label: 'Packaging', value: 'Plain Private Box' },
    ]);
    setModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setTitle(p.title);
    setCategory(p.category);
    setCustomCategory('');
    setPrice(String(p.price));
    setOldPrice(String(p.oldPrice));
    setImage(p.image);
    setDescription(p.description);
    setInStock(p.inStock !== false);
    setFeatured(Boolean(p.featured));
    setBestseller(Boolean(p.bestseller));
    setSpecs(p.specs?.length ? p.specs : [{ label: 'Packaging', value: 'Plain Private Box' }]);
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Read error'));
        reader.onload = () => resolve(String(reader.result));
        reader.readAsDataURL(file);
      });
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ filename: file.name, dataUrl }),
      });
      if (res.status === 401) {
        setAdminToken('');
        return;
      }
      const data = await res.json();
      if (res.ok && data.url) {
        setImage(data.url);
        notify('Product image uploaded', 'emerald');
      } else {
        notify(data.error || 'Upload failed', 'amber');
      }
    } catch {
      notify('Could not upload image.', 'amber');
    } finally {
      setUploading(false);
    }
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalCat = category === '__custom__' ? customCategory.trim() : category;
    if (!title.trim() || !finalCat || !image.trim()) {
      notify('Title, category, and image are required.', 'amber');
      return;
    }
    setSaving(true);
    const payload = {
      title: title.trim(),
      category: finalCat,
      price: Number(price),
      oldPrice: Number(oldPrice) || Number(price),
      image: image.trim(),
      description: description.trim(),
      inStock,
      featured,
      bestseller,
      specs: specs.filter((s) => s.label.trim() && s.value.trim()),
    };

    try {
      const url = editingProduct
        ? `/api/admin/products/${editingProduct.id}`
        : '/api/admin/products';
      const method = editingProduct ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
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
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        notify(data.error || 'Could not save product.', 'amber');
        setSaving(false);
        return;
      }
      await refreshProducts();
      notify(editingProduct ? 'Product updated!' : 'New product added!', 'emerald');
      setModalOpen(false);
    } catch {
      notify('Network error saving product.', 'amber');
    } finally {
      setSaving(false);
    }
  };

  const quickToggle = async (p: Product, field: 'inStock' | 'featured') => {
    try {
      const res = await fetch(`/api/admin/products/${p.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ [field]: field === 'inStock' ? p.inStock === false : !p.featured }),
      });
      if (res.ok) {
        await refreshProducts();
        notify(`Updated "${p.title}"`, 'emerald');
      }
    } catch {
      notify('Failed to update product.', 'amber');
    }
  };

  const deleteProduct = async (p: Product) => {
    if (!window.confirm(`Delete "${p.title}" permanently from catalog?`)) return;
    try {
      const res = await fetch(`/api/admin/products/${p.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.ok) {
        await refreshProducts();
        notify(`Removed "${p.title}"`, 'rose');
      }
    } catch {
      notify('Could not delete product.', 'amber');
    }
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row gap-3 justify-between">
        <div className="flex flex-col sm:flex-row gap-2.5 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search products by title, ID, or category..."
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-base sm:text-xs text-white outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="bg-[#1b1725] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-zinc-200 outline-none"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? `All Categories (${categories.length - 1})` : c}
              </option>
            ))}
          </select>

          <select
            value={stockFilter}
            onChange={(e) => {
              setStockFilter(e.target.value as 'all' | 'in' | 'out' | 'featured');
              setPage(1);
            }}
            className="bg-[#1b1725] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-zinc-200 outline-none"
          >
            <option value="all">All Status ({products.length})</option>
            <option value="in">In Stock Only</option>
            <option value="out">Out of Stock</option>
            <option value="featured">Featured Items</option>
          </select>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-rose-500 hover:brightness-110 text-white text-xs font-bold shadow-lg cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </button>
      </div>

      <p className="text-xs text-zinc-400">
        Showing <strong className="text-white">{pageItems.length}</strong> of{' '}
        <strong className="text-white">{filtered.length}</strong> products (Page {safePage} of{' '}
        {totalPages})
      </p>

      {/* Product Rows */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {pageItems.map((p) => (
          <div
            key={p.id}
            className="p-3.5 rounded-2xl bg-[#13101a] border border-white/10 flex flex-col justify-between gap-3"
          >
            <div className="flex gap-3">
              <img
                src={p.image}
                alt={p.title}
                loading="lazy"
                className="w-16 h-16 rounded-xl object-cover bg-[#1b1725] shrink-0"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-1 text-[10px]">
                  <span className="text-amber-300 font-semibold truncate">{p.category}</span>
                  <span className="font-mono text-zinc-500">#{p.id}</span>
                </div>
                <h4 className="text-xs font-semibold text-white line-clamp-2 leading-snug">
                  {p.title}
                </h4>
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-bold text-white">{formatPKR(p.price)}</span>
                  {p.oldPrice > p.price && (
                    <span className="text-[11px] text-zinc-500 line-through">
                      {formatPKR(p.oldPrice)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/5">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => quickToggle(p, 'inStock')}
                  className={`px-2 py-1 rounded-lg text-[10px] font-semibold border cursor-pointer ${
                    p.inStock !== false
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                      : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                  }`}
                >
                  {p.inStock !== false ? 'In Stock' : 'Out of Stock'}
                </button>
                <button
                  onClick={() => quickToggle(p, 'featured')}
                  className={`px-2 py-1 rounded-lg text-[10px] font-semibold border cursor-pointer inline-flex items-center gap-1 ${
                    p.featured
                      ? 'bg-amber-500/20 border-amber-400/35 text-amber-200'
                      : 'bg-white/5 border-white/10 text-zinc-400'
                  }`}
                >
                  <Sparkles className="w-2.5 h-2.5" />
                  <span>Featured</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => openEditModal(p)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 cursor-pointer"
                  title="Edit product"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => deleteProduct(p)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-600/20 border border-white/10 text-zinc-400 hover:text-rose-300 cursor-pointer"
                  title="Delete product"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white disabled:opacity-40 cursor-pointer"
          >
            Previous
          </button>
          <span className="text-xs text-zinc-300 px-2">
            {safePage} / {totalPages}
          </span>
          <button
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white disabled:opacity-40 cursor-pointer"
          >
            Next
          </button>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={saveProduct}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#14111b] border border-white/15 p-5 sm:p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">
                {editingProduct ? `Edit Product #${editingProduct.id}` : 'Add New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="block text-zinc-400 mb-1">Product Title *</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Premium Delay Spray 20ml"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-[#1b1725] border border-white/10 rounded-xl px-3 py-2.5 text-white outline-none"
                >
                  {categories
                    .filter((c) => c !== 'All')
                    .map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  <option value="__custom__">+ New Category...</option>
                </select>
              </div>

              {category === '__custom__' && (
                <div>
                  <label className="block text-zinc-400 mb-1">New Category Name *</label>
                  <input
                    required
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    placeholder="Enter category name"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-zinc-400 mb-1">Sale Price (PKR) *</label>
                <input
                  required
                  type="number"
                  min={1}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">Old / MRP Price (PKR)</label>
                <input
                  type="number"
                  min={1}
                  value={oldPrice}
                  onChange={(e) => setOldPrice(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white outline-none"
                />
              </div>
            </div>

            {/* Image URL or Upload */}
            <div className="space-y-2 text-xs">
              <label className="block text-zinc-400">Product Image URL or Upload *</label>
              <div className="flex gap-2 items-center">
                <input
                  required
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="/images/products/... or https://..."
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white outline-none"
                />
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                  className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <ImagePlus className="w-4 h-4" />
                  <span>{uploading ? '...' : 'Upload'}</span>
                </button>
              </div>
              {image && (
                <img
                  src={image}
                  alt="Preview"
                  className="w-20 h-20 rounded-xl object-cover border border-white/10"
                />
              )}
            </div>

            <div className="text-xs">
              <label className="block text-zinc-400 mb-1">Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Product description..."
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white outline-none"
              />
            </div>

            {/* Flags */}
            <div className="flex flex-wrap gap-4 text-xs">
              <label className="flex items-center gap-2 cursor-pointer text-zinc-200">
                <input
                  type="checkbox"
                  checked={inStock}
                  onChange={(e) => setInStock(e.target.checked)}
                />
                <span>In Stock</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-zinc-200">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                />
                <span>Featured</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-zinc-200">
                <input
                  type="checkbox"
                  checked={bestseller}
                  onChange={(e) => setBestseller(e.target.checked)}
                />
                <span>Bestseller</span>
              </label>
            </div>

            {/* Specs */}
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <label className="text-zinc-400">Specifications</label>
                <button
                  type="button"
                  onClick={() => setSpecs((s) => [...s, { label: '', value: '' }])}
                  className="text-rose-300 hover:text-rose-200 font-semibold cursor-pointer"
                >
                  + Add Spec
                </button>
              </div>
              {specs.map((sp, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    value={sp.label}
                    onChange={(e) =>
                      setSpecs((prev) =>
                        prev.map((x, idx) => (idx === i ? { ...x, label: e.target.value } : x))
                      )
                    }
                    placeholder="Label (e.g. Size)"
                    className="w-1/3 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white outline-none"
                  />
                  <input
                    value={sp.value}
                    onChange={(e) =>
                      setSpecs((prev) =>
                        prev.map((x, idx) => (idx === i ? { ...x, value: e.target.value } : x))
                      )
                    }
                    placeholder="Value"
                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setSpecs((prev) => prev.filter((_, idx) => idx !== i))}
                    className="p-2 rounded-xl bg-white/5 text-zinc-400 hover:text-rose-300 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-white/5 text-zinc-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer"
              >
                {saving ? 'Saving...' : editingProduct ? 'Update Product' : 'Create Product'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
