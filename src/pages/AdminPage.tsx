import React, { useCallback, useEffect, useState } from 'react';
import {
  Edit3,
  Image as ImageIcon,
  Lock,
  LogOut,
  Package,
  Plus,
  ShoppingCart,
  Trash2,
  Upload,
} from 'lucide-react';
import { ProductVisual } from '../components/ProductVisual';
import { useStore } from '../context/StoreContext';
import {
  CATEGORIES,
  ORDER_STATUSES,
  type Banners,
  type ColorOption,
  type ContactMessage,
  type NewsletterSubscriber,
  type Order,
  type Product,
} from '../types';
import { formatCurrency } from '../utils/format';

type AdminTab = 'products' | 'orders' | 'banners' | 'inquiries';

interface ProductFormState {
  id?: string;
  name: string;
  category: string;
  subcategories: string[];
  price: string;
  discountPrice: string;
  description: string;
  fabricAndCare: string;
  deliveryInfo: string;
  sizesInput: string;
  colors: ColorOption[];
  images: string[];
  inStock: boolean;
  stockCount: string;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isTrending: boolean;
}

const EMPTY_PRODUCT_FORM: ProductFormState = {
  name: '',
  category: "Women's Wear",
  subcategories: ["Women's Wear"],
  price: '',
  discountPrice: '',
  description: '',
  fabricAndCare: 'Pure natural fabric. Refer to garment care label.',
  deliveryInfo: 'Dispatched within 48 hours across India.',
  sizesInput: 'XS, S, M, L, XL',
  colors: [
    { name: 'Chocolate Brown', hex: '#5A3828' },
    { name: 'Powder Blue', hex: '#B7D5E8' },
  ],
  images: ['/src/assets/images/womens_western_dress_1796290952927.jpg'],
  inStock: true,
  stockCount: '10',
  isBestSeller: false,
  isNewArrival: true,
  isTrending: false,
};

export function AdminPage() {
  const { refreshStorefront, showToast } = useStore();

  // Bearer token held strictly in React memory (never persisted to localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authStatusLoading, setAuthStatusLoading] = useState(true);
  const [needsBootstrap, setNeedsBootstrap] = useState(false);
  const [usesEnvPasscode, setUsesEnvPasscode] = useState(false);

  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscodeInput, setConfirmPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [dashboardLoading, setDashboardLoading] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [bannersForm, setBannersForm] = useState<Banners | null>(null);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);

  const [editingProduct, setEditingProduct] = useState<ProductFormState | null>(null);
  const [productSaving, setProductSaving] = useState(false);
  const [bannerSaving, setBannerSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#5A3828');
  const [newImageUrl, setNewImageUrl] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/admin/auth-status')
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        setNeedsBootstrap(Boolean(data.needsBootstrap));
        setUsesEnvPasscode(Boolean(data.usesEnvPasscode));
      })
      .catch(() => {
        if (!active) return;
        setAuthError('Unable to reach admin authentication service.');
      })
      .finally(() => {
        if (active) setAuthStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const loadDashboard = useCallback(async (token: string) => {
    setDashboardLoading(true);
    try {
      const res = await fetch('/api/admin/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setAuthToken(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      const data = await res.json();
      setProducts(Array.isArray(data.products) ? data.products : []);
      setOrders(Array.isArray(data.orders) ? data.orders : []);
      setBannersForm(data.banners || null);
      setMessages(Array.isArray(data.messages) ? data.messages : []);
      setSubscribers(Array.isArray(data.subscribers) ? data.subscribers : []);
    } catch {
      showToast('Failed to load dashboard data.', 'error');
    } finally {
      setDashboardLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (authToken) {
      void loadDashboard(authToken);
    }
  }, [authToken, loadDashboard]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (needsBootstrap && passcodeInput !== confirmPasscodeInput) {
      setAuthError('Passcodes do not match.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const endpoint = needsBootstrap ? '/api/admin/bootstrap' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed.');
      }
      setNeedsBootstrap(false);
      setPasscodeInput('');
      setConfirmPasscodeInput('');
      setAuthToken(data.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleImageFileUpload = async (
    file: File,
    onUrlReady: (url: string) => void
  ) => {
    if (!authToken) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('Image file must be under 2 MB.', 'error');
      return;
    }
    setUploadingImage(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Could not read file.'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ filename: file.name, dataUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Image upload failed.');
      }
      onUrlReady(data.url);
      showToast('Image uploaded successfully.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploadingImage(false);
    }
  };

  const openEditProduct = (product: Product) => {
    setEditingProduct({
      id: product.id,
      name: product.name,
      category: product.category,
      subcategories: product.subcategories,
      price: String(product.price),
      discountPrice: product.discountPrice !== null ? String(product.discountPrice) : '',
      description: product.description,
      fabricAndCare: product.fabricAndCare,
      deliveryInfo: product.deliveryInfo,
      sizesInput: product.sizes.join(', '),
      colors: product.colors,
      images: product.images,
      inStock: product.inStock,
      stockCount: String(product.stockCount),
      isBestSeller: product.isBestSeller,
      isNewArrival: product.isNewArrival,
      isTrending: product.isTrending,
    });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken || !editingProduct) return;
    setProductSaving(true);

    try {
      const sizes = editingProduct.sizesInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        name: editingProduct.name,
        category: editingProduct.category,
        subcategories: editingProduct.subcategories,
        price: Number(editingProduct.price),
        discountPrice: editingProduct.discountPrice.trim() ? Number(editingProduct.discountPrice) : null,
        description: editingProduct.description,
        fabricAndCare: editingProduct.fabricAndCare,
        deliveryInfo: editingProduct.deliveryInfo,
        sizes,
        colors: editingProduct.colors,
        images: editingProduct.images,
        inStock: editingProduct.inStock && Number(editingProduct.stockCount) > 0,
        stockCount: Number(editingProduct.stockCount),
        isBestSeller: editingProduct.isBestSeller,
        isNewArrival: editingProduct.isNewArrival,
        isTrending: editingProduct.isTrending,
      };

      const isEdit = Boolean(editingProduct.id);
      const url = isEdit ? `/api/admin/products/${editingProduct.id}` : '/api/admin/products';
      const res = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not save product.');
      }

      setEditingProduct(null);
      await loadDashboard(authToken);
      await refreshStorefront();
      showToast(isEdit ? 'Product updated.' : 'Product added to catalog.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setProductSaving(false);
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (!authToken) return;
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Delete failed.');
      }
      await loadDashboard(authToken);
      await refreshStorefront();
      showToast(`Removed "${name}".`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not delete product.', 'error');
    }
  };

  const handleOrderStatusChange = async (orderId: string, status: string) => {
    if (!authToken) return;
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Status update failed.');
      }
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
      showToast(`Order ${orderId} updated to "${status}".`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update status.', 'error');
    }
  };

  const handleSaveBanners = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken || !bannersForm) return;
    setBannerSaving(true);
    try {
      const res = await fetch('/api/admin/banners', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(bannersForm),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not update banners.');
      }
      setBannersForm(data.banners);
      await refreshStorefront();
      showToast('Homepage banners updated.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Banner update failed.', 'error');
    } finally {
      setBannerSaving(false);
    }
  };

  // Unauthenticated View
  if (!authToken) {
    return (
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <div className="bg-[#FAF8F4] border border-[#5A3828]/20 p-7 sm:p-10">
          <div className="w-12 h-12 bg-[#DCEAF3] border border-[#5A3828]/15 flex items-center justify-center text-[#5A3828]">
            <Lock className="w-5 h-5" />
          </div>

          <p className="mt-5 text-xs uppercase tracking-[0.2em] text-[#5A3828]">
            Restricted Access
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-semibold text-[#342219]">
            {needsBootstrap ? 'Claim Owner Admin Passcode' : 'Owner Dashboard Sign In'}
          </h1>
          <p className="mt-2 text-sm text-[#342219]/75 leading-relaxed">
            {needsBootstrap
              ? 'First-run setup: create a secure owner passcode (minimum 8 characters) to lock and manage your catalog, banners, and customer orders.'
              : 'Enter the Afsha Fashion’s Hub owner passcode to access inventory, pricing, banners, and order management.'}
          </p>

          <div className="mt-4 p-3 bg-[#DCEAF3]/55 border border-[#5A3828]/15 text-xs text-[#342219]/85">
            Mode: Local Server Store (Development Mode)
            {usesEnvPasscode ? ' · Configured via ADMIN_PASSCODE secret' : ''}
          </div>

          {authStatusLoading ? (
            <p className="mt-6 text-sm text-[#5A3828]">Checking authentication status...</p>
          ) : (
            <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-passcode" className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                  {needsBootstrap ? 'Create Owner Passcode' : 'Owner Passcode'}
                </label>
                <input
                  id="admin-passcode"
                  type="password"
                  required
                  minLength={needsBootstrap ? 8 : 1}
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder={needsBootstrap ? 'Minimum 8 characters' : 'Enter passcode'}
                  className="mt-2 w-full min-h-[44px] px-3.5 py-2.5 bg-[#FAF8F4] border border-[#5A3828]/30 text-sm text-[#342219]"
                />
              </div>

              {needsBootstrap && (
                <div>
                  <label htmlFor="admin-passcode-confirm" className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                    Confirm Passcode
                  </label>
                  <input
                    id="admin-passcode-confirm"
                    type="password"
                    required
                    minLength={8}
                    value={confirmPasscodeInput}
                    onChange={(e) => setConfirmPasscodeInput(e.target.value)}
                    placeholder="Re-enter passcode"
                    className="mt-2 w-full min-h-[44px] px-3.5 py-2.5 bg-[#FAF8F4] border border-[#5A3828]/30 text-sm text-[#342219]"
                  />
                </div>
              )}

              {authError && (
                <p role="alert" className="text-xs font-medium text-[#5A3828] bg-[#DCEAF3] px-3 py-2 border border-[#5A3828]/30">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full min-h-[48px] px-6 py-3 bg-[#5A3828] text-[#FAF8F4] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#342219] disabled:opacity-60 transition-colors"
              >
                {authSubmitting
                  ? 'Verifying...'
                  : needsBootstrap
                  ? 'Set Passcode & Enter Dashboard'
                  : 'Sign In to Dashboard'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // Authenticated Owner Dashboard
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="border-b border-[#5A3828]/15 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#5A3828]">
            Owner Management · Local Server Store
          </p>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#342219]">
            Afsha Fashion&apos;s Hub Atelier Admin
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setAuthToken(null)}
          className="inline-flex items-center gap-2 self-start md:self-auto px-4 py-2.5 border border-[#5A3828] text-xs font-semibold uppercase tracking-wider text-[#5A3828] hover:bg-[#DCEAF3]"
        >
          <LogOut className="w-4 h-4" />
          Lock Dashboard
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-[#5A3828]/15 pb-4">
        {[
          { id: 'products', label: `Products (${products.length})`, icon: Package },
          { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingCart },
          { id: 'banners', label: 'Homepage Banners', icon: ImageIcon },
          { id: 'inquiries', label: `Messages & Subscribers (${messages.length + subscribers.length})`, icon: Edit3 },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as AdminTab)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider border transition-colors ${
                active
                  ? 'bg-[#5A3828] text-[#FAF8F4] border-[#5A3828]'
                  : 'bg-[#FAF8F4] text-[#5A3828] border-[#5A3828]/20 hover:bg-[#DCEAF3]'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {dashboardLoading ? (
        <div className="py-16 text-center text-sm text-[#5A3828]">Loading atelier records...</div>
      ) : (
        <div className="mt-8">
          {/* PRODUCTS TAB */}
          {activeTab === 'products' && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <h2 className="font-serif text-2xl font-semibold text-[#342219]">
                  Catalog Inventory
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingProduct({ ...EMPTY_PRODUCT_FORM })}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#5A3828] text-[#FAF8F4] text-xs font-semibold uppercase tracking-wider hover:bg-[#342219]"
                >
                  <Plus className="w-4 h-4" />
                  Add New Product
                </button>
              </div>

              {editingProduct && (
                <form
                  onSubmit={handleSaveProduct}
                  className="mb-10 bg-[#DCEAF3]/45 border border-[#5A3828]/20 p-6 sm:p-8 space-y-6"
                >
                  <div className="flex items-center justify-between border-b border-[#5A3828]/15 pb-4">
                    <h3 className="font-serif text-2xl font-semibold text-[#342219]">
                      {editingProduct.id ? 'Edit Product' : 'Create New Product'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingProduct(null)}
                      className="text-xs font-semibold uppercase tracking-wider text-[#5A3828] underline"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                        Product Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={editingProduct.name}
                        onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                        className="mt-1.5 w-full min-h-[42px] px-3 py-2 bg-[#FAF8F4] border border-[#5A3828]/25 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                        Primary Category *
                      </label>
                      <select
                        value={editingProduct.category}
                        onChange={(e) => {
                          const cat = e.target.value;
                          const subs = editingProduct.subcategories.includes(cat)
                            ? editingProduct.subcategories
                            : [cat, ...editingProduct.subcategories];
                          setEditingProduct({ ...editingProduct, category: cat, subcategories: subs });
                        }}
                        className="mt-1.5 w-full min-h-[42px] px-3 py-2 bg-[#FAF8F4] border border-[#5A3828]/25 text-sm"
                      >
                        {CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                        Original Price (₹) *
                      </label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={editingProduct.price}
                        onChange={(e) => setEditingProduct({ ...editingProduct, price: e.target.value })}
                        className="mt-1.5 w-full min-h-[42px] px-3 py-2 bg-[#FAF8F4] border border-[#5A3828]/25 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                        Discount Price (₹, optional)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={editingProduct.discountPrice}
                        onChange={(e) => setEditingProduct({ ...editingProduct, discountPrice: e.target.value })}
                        placeholder="Leave blank if no discount"
                        className="mt-1.5 w-full min-h-[42px] px-3 py-2 bg-[#FAF8F4] border border-[#5A3828]/25 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                        Available Sizes (comma-separated) *
                      </label>
                      <input
                        type="text"
                        required
                        value={editingProduct.sizesInput}
                        onChange={(e) => setEditingProduct({ ...editingProduct, sizesInput: e.target.value })}
                        placeholder="XS, S, M, L, XL"
                        className="mt-1.5 w-full min-h-[42px] px-3 py-2 bg-[#FAF8F4] border border-[#5A3828]/25 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                        Stock Quantity *
                      </label>
                      <div className="mt-1.5 flex items-center gap-4">
                        <input
                          type="number"
                          min={0}
                          required
                          value={editingProduct.stockCount}
                          onChange={(e) => setEditingProduct({ ...editingProduct, stockCount: e.target.value })}
                          className="w-32 min-h-[42px] px-3 py-2 bg-[#FAF8F4] border border-[#5A3828]/25 text-sm"
                        />
                        <label className="inline-flex items-center gap-2 text-sm text-[#342219] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editingProduct.inStock}
                            onChange={(e) => setEditingProduct({ ...editingProduct, inStock: e.target.checked })}
                            className="accent-[#5A3828]"
                          />
                          In Stock
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Additional Categories & Showcase Flags */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <span className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                        Also Display In Categories
                      </span>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {CATEGORIES.map((cat) => {
                          const checked = editingProduct.subcategories.includes(cat);
                          return (
                            <label
                              key={cat}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs border cursor-pointer ${
                                checked
                                  ? 'bg-[#5A3828] text-[#FAF8F4] border-[#5A3828]'
                                  : 'bg-[#FAF8F4] text-[#342219] border-[#5A3828]/20'
                              }`}
                            >
                              <input
                                type="checkbox"
                                className="sr-only"
                                checked={checked}
                                onChange={() => {
                                  const next = checked
                                    ? editingProduct.subcategories.filter((s) => s !== cat)
                                    : [...editingProduct.subcategories, cat];
                                  setEditingProduct({ ...editingProduct, subcategories: next });
                                }}
                              />
                              {cat}
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                        Homepage Showcase Flags
                      </span>
                      <div className="mt-2 flex flex-wrap gap-4 text-sm text-[#342219]">
                        <label className="inline-flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editingProduct.isBestSeller}
                            onChange={(e) => setEditingProduct({ ...editingProduct, isBestSeller: e.target.checked })}
                            className="accent-[#5A3828]"
                          />
                          Best Seller
                        </label>
                        <label className="inline-flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editingProduct.isNewArrival}
                            onChange={(e) => setEditingProduct({ ...editingProduct, isNewArrival: e.target.checked })}
                            className="accent-[#5A3828]"
                          />
                          New Arrival
                        </label>
                        <label className="inline-flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editingProduct.isTrending}
                            onChange={(e) => setEditingProduct({ ...editingProduct, isTrending: e.target.checked })}
                            className="accent-[#5A3828]"
                          />
                          Trending
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Colors Manager */}
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                      Color Options
                    </span>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {editingProduct.colors.map((c, idx) => (
                        <div
                          key={`${c.name}-${idx}`}
                          className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#FAF8F4] border border-[#5A3828]/20 text-xs"
                        >
                          <span className="w-3 h-3 rounded-full border border-[#342219]/25" style={{ backgroundColor: c.hex }} />
                          <span>{c.name}</span>
                          {editingProduct.colors.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setEditingProduct({
                                  ...editingProduct,
                                  colors: editingProduct.colors.filter((_, i) => i !== idx),
                                })
                              }
                              className="text-[#5A3828] hover:text-[#342219]"
                            >
                              ×
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={newColorName}
                        onChange={(e) => setNewColorName(e.target.value)}
                        placeholder="Color name (e.g. Powder Blue)"
                        className="px-3 py-1.5 bg-[#FAF8F4] border border-[#5A3828]/25 text-xs"
                      />
                      <input
                        type="color"
                        value={newColorHex}
                        onChange={(e) => setNewColorHex(e.target.value)}
                        className="w-9 h-8 border border-[#5A3828]/25 bg-[#FAF8F4]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newColorName.trim()) return;
                          setEditingProduct({
                            ...editingProduct,
                            colors: [...editingProduct.colors, { name: newColorName.trim(), hex: newColorHex }],
                          });
                          setNewColorName('');
                        }}
                        className="px-3 py-1.5 border border-[#5A3828] text-xs font-semibold text-[#5A3828] bg-[#FAF8F4]"
                      >
                        Add Color
                      </button>
                    </div>
                  </div>

                  {/* Images Upload / Gallery */}
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                      Product Images (Upload PNG/JPEG/WEBP or add URL)
                    </span>
                    <div className="mt-2 flex flex-wrap gap-3">
                      {editingProduct.images.map((img, idx) => (
                        <div key={`${img}-${idx}`} className="relative w-20 aspect-[3/4] border border-[#5A3828]/20 bg-[#FAF8F4] overflow-hidden">
                          <ProductVisual src={img} alt="Preview" className="w-full h-full object-cover" />
                          {editingProduct.images.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setEditingProduct({
                                  ...editingProduct,
                                  images: editingProduct.images.filter((_, i) => i !== idx),
                                })
                              }
                              className="absolute top-1 right-1 w-5 h-5 bg-[#342219] text-[#FAF8F4] text-xs flex items-center justify-center"
                            >
                              ×
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <label className="inline-flex items-center gap-2 px-4 py-2 bg-[#FAF8F4] border border-[#5A3828] text-xs font-semibold text-[#5A3828] cursor-pointer hover:bg-[#B7D5E8]/40">
                        <Upload className="w-3.5 h-3.5" />
                        {uploadingImage ? 'Uploading...' : 'Upload Image File'}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="sr-only"
                          disabled={uploadingImage}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              void handleImageFileUpload(file, (url) => {
                                setEditingProduct((prev) =>
                                  prev ? { ...prev, images: [...prev.images, url] } : prev
                                );
                              });
                            }
                          }}
                        />
                      </label>

                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={newImageUrl}
                          onChange={(e) => setNewImageUrl(e.target.value)}
                          placeholder="/src/assets/images/... or https://..."
                          className="px-3 py-2 bg-[#FAF8F4] border border-[#5A3828]/25 text-xs w-60"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!newImageUrl.trim()) return;
                            setEditingProduct({
                              ...editingProduct,
                              images: [...editingProduct.images, newImageUrl.trim()],
                            });
                            setNewImageUrl('');
                          }}
                          className="px-3 py-2 border border-[#5A3828] text-xs font-semibold text-[#5A3828] bg-[#FAF8F4]"
                        >
                          Add URL
                        </button>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                      Description *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={editingProduct.description}
                      onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                      className="mt-1.5 w-full px-3 py-2 bg-[#FAF8F4] border border-[#5A3828]/25 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                        Fabric &amp; Care
                      </label>
                      <input
                        type="text"
                        value={editingProduct.fabricAndCare}
                        onChange={(e) => setEditingProduct({ ...editingProduct, fabricAndCare: e.target.value })}
                        className="mt-1.5 w-full min-h-[42px] px-3 py-2 bg-[#FAF8F4] border border-[#5A3828]/25 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                        Delivery Info
                      </label>
                      <input
                        type="text"
                        value={editingProduct.deliveryInfo}
                        onChange={(e) => setEditingProduct({ ...editingProduct, deliveryInfo: e.target.value })}
                        className="mt-1.5 w-full min-h-[42px] px-3 py-2 bg-[#FAF8F4] border border-[#5A3828]/25 text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setEditingProduct(null)}
                      className="px-6 py-2.5 border border-[#5A3828] text-xs font-semibold uppercase tracking-wider text-[#5A3828]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={productSaving}
                      className="px-7 py-2.5 bg-[#5A3828] text-[#FAF8F4] text-xs font-semibold uppercase tracking-wider hover:bg-[#342219] disabled:opacity-60"
                    >
                      {productSaving ? 'Saving...' : 'Save Product'}
                    </button>
                  </div>
                </form>
              )}

              <div className="overflow-x-auto border border-[#5A3828]/15 bg-[#FAF8F4]">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#DCEAF3]/60 border-b border-[#5A3828]/15 text-xs uppercase tracking-wider text-[#5A3828]">
                      <th className="p-3.5">Piece</th>
                      <th className="p-3.5">Category</th>
                      <th className="p-3.5">Pricing</th>
                      <th className="p-3.5">Stock</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#5A3828]/10">
                    {products.map((product) => (
                      <tr key={product.id} className="hover:bg-[#DCEAF3]/20">
                        <td className="p-3.5">
                          <div className="flex items-center gap-3">
                            <div className="w-12 aspect-[3/4] shrink-0 bg-[#DCEAF3]/50 border border-[#5A3828]/12 overflow-hidden">
                              <ProductVisual src={product.images[0] || ''} alt={product.name} className="w-full h-full object-cover object-top" />
                            </div>
                            <div>
                              <p className="font-semibold text-[#342219]">{product.name}</p>
                              <p className="text-xs text-[#5A3828]/75">
                                {product.sizes.join(', ')}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="p-3.5 text-xs text-[#342219]/80">{product.category}</td>
                        <td className="p-3.5 tabular-nums">
                          {product.discountPrice ? (
                            <div>
                              <span className="font-semibold text-[#342219]">
                                {formatCurrency(product.discountPrice)}
                              </span>
                              <span className="ml-2 text-xs line-through text-[#342219]/50">
                                {formatCurrency(product.price)}
                              </span>
                            </div>
                          ) : (
                            <span className="font-semibold text-[#342219]">{formatCurrency(product.price)}</span>
                          )}
                        </td>
                        <td className="p-3.5 text-xs tabular-nums">
                          {product.inStock && product.stockCount > 0 ? (
                            <span className="text-[#5A3828] font-semibold">
                              In Stock ({product.stockCount})
                            </span>
                          ) : (
                            <span className="text-[#342219]/55">Out of Stock</span>
                          )}
                        </td>
                        <td className="p-3.5 text-right space-x-2 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openEditProduct(product)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#5A3828]/30 text-xs font-medium text-[#5A3828] hover:bg-[#DCEAF3]"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(product.id, product.name)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#5A3828]/30 text-xs font-medium text-[#342219] hover:bg-[#DCEAF3]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ORDERS TAB */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <h2 className="font-serif text-2xl font-semibold text-[#342219]">Customer Orders</h2>
              {orders.length === 0 ? (
                <div className="p-12 bg-[#DCEAF3]/35 border border-[#5A3828]/15 text-center text-sm text-[#342219]/75">
                  No customer orders have been placed yet. Completed checkout submissions appear here automatically.
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div key={order.id} className="bg-[#FAF8F4] border border-[#5A3828]/15 p-6">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#5A3828]/12 pb-4">
                        <div>
                          <p className="text-xs uppercase tracking-[0.16em] text-[#5A3828] font-semibold">
                            Order #{order.id} · {new Date(order.createdAt).toLocaleString()}
                          </p>
                          <h3 className="mt-1 font-serif text-xl font-semibold text-[#342219]">
                            {order.customer.fullName} — <span className="tabular-nums">{formatCurrency(order.grandTotal)}</span>
                          </h3>
                        </div>

                        <div className="flex items-center gap-3">
                          <label htmlFor={`status-${order.id}`} className="text-xs uppercase tracking-wider text-[#5A3828]">
                            Status:
                          </label>
                          <select
                            id={`status-${order.id}`}
                            value={order.status}
                            onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                            className="min-h-[38px] px-3 py-1.5 bg-[#DCEAF3]/50 border border-[#5A3828]/30 text-xs font-semibold text-[#342219]"
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                            Customer &amp; Delivery Details
                          </p>
                          <p className="mt-1.5 text-[#342219]/85 tabular-nums">
                            Mobile: {order.customer.mobile} · WhatsApp: {order.customer.whatsapp}
                          </p>
                          <p className="mt-1 text-[#342219]/85">
                            {order.customer.address}, {order.customer.city}, {order.customer.state} – {order.customer.pinCode}
                            {order.customer.landmark ? ` (${order.customer.landmark})` : ''}
                          </p>
                          <a
                            href={`https://wa.me/91${order.customer.whatsapp}?text=${encodeURIComponent(
                              `Hello ${order.customer.fullName}, regarding your Afsha Fashion's Hub order ${order.id}...`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 inline-block text-xs font-semibold text-[#5A3828] underline"
                          >
                            Message Customer on WhatsApp
                          </a>
                        </div>

                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                            Ordered Pieces ({order.paymentMethod})
                          </p>
                          <ul className="mt-1.5 space-y-1 text-[#342219]/85 tabular-nums">
                            {order.items.map((item, idx) => (
                              <li key={`${item.productId}-${idx}`}>
                                {item.quantity} × {item.name} ({item.size}, {item.color}) — {formatCurrency(item.unitPrice * item.quantity)}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* BANNERS TAB */}
          {activeTab === 'banners' && bannersForm && (
            <form onSubmit={handleSaveBanners} className="max-w-3xl bg-[#FAF8F4] border border-[#5A3828]/15 p-6 sm:p-8 space-y-5">
              <h2 className="font-serif text-2xl font-semibold text-[#342219]">
                Manage Homepage Banners
              </h2>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                  Top Announcement Bar Text
                </label>
                <input
                  type="text"
                  value={bannersForm.announcementText}
                  onChange={(e) => setBannersForm({ ...bannersForm, announcementText: e.target.value })}
                  className="mt-1.5 w-full min-h-[42px] px-3 py-2 bg-[#FAF8F4] border border-[#5A3828]/25 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                    Hero Eyebrow
                  </label>
                  <input
                    type="text"
                    value={bannersForm.heroEyebrow}
                    onChange={(e) => setBannersForm({ ...bannersForm, heroEyebrow: e.target.value })}
                    className="mt-1.5 w-full min-h-[42px] px-3 py-2 bg-[#FAF8F4] border border-[#5A3828]/25 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                    Hero Image Path
                  </label>
                  <input
                    type="text"
                    value={bannersForm.heroImage}
                    onChange={(e) => setBannersForm({ ...bannersForm, heroImage: e.target.value })}
                    className="mt-1.5 w-full min-h-[42px] px-3 py-2 bg-[#FAF8F4] border border-[#5A3828]/25 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                  Hero Headline
                </label>
                <input
                  type="text"
                  value={bannersForm.heroHeadline}
                  onChange={(e) => setBannersForm({ ...bannersForm, heroHeadline: e.target.value })}
                  className="mt-1.5 w-full min-h-[42px] px-3 py-2 bg-[#FAF8F4] border border-[#5A3828]/25 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                  Hero Subtitle
                </label>
                <textarea
                  rows={2}
                  value={bannersForm.heroSubtitle}
                  onChange={(e) => setBannersForm({ ...bannersForm, heroSubtitle: e.target.value })}
                  className="mt-1.5 w-full px-3 py-2 bg-[#FAF8F4] border border-[#5A3828]/25 text-sm"
                />
              </div>

              <div className="pt-4 border-t border-[#5A3828]/15 space-y-4">
                <h3 className="font-serif text-xl font-semibold text-[#342219]">Promotional Banner</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                      Promo Eyebrow
                    </label>
                    <input
                      type="text"
                      value={bannersForm.promoEyebrow}
                      onChange={(e) => setBannersForm({ ...bannersForm, promoEyebrow: e.target.value })}
                      className="mt-1.5 w-full min-h-[42px] px-3 py-2 bg-[#FAF8F4] border border-[#5A3828]/25 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                      Promo Image Path
                    </label>
                    <input
                      type="text"
                      value={bannersForm.promoImage}
                      onChange={(e) => setBannersForm({ ...bannersForm, promoImage: e.target.value })}
                      className="mt-1.5 w-full min-h-[42px] px-3 py-2 bg-[#FAF8F4] border border-[#5A3828]/25 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                    Promo Title
                  </label>
                  <input
                    type="text"
                    value={bannersForm.promoTitle}
                    onChange={(e) => setBannersForm({ ...bannersForm, promoTitle: e.target.value })}
                    className="mt-1.5 w-full min-h-[42px] px-3 py-2 bg-[#FAF8F4] border border-[#5A3828]/25 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                    Promo Subtitle
                  </label>
                  <textarea
                    rows={2}
                    value={bannersForm.promoSubtitle}
                    onChange={(e) => setBannersForm({ ...bannersForm, promoSubtitle: e.target.value })}
                    className="mt-1.5 w-full px-3 py-2 bg-[#FAF8F4] border border-[#5A3828]/25 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={bannerSaving}
                className="px-7 py-3 bg-[#5A3828] text-[#FAF8F4] text-xs font-semibold uppercase tracking-wider hover:bg-[#342219] disabled:opacity-60"
              >
                {bannerSaving ? 'Saving Banners...' : 'Save Homepage Banners'}
              </button>
            </form>
          )}

          {/* INQUIRIES & SUBSCRIBERS TAB */}
          {activeTab === 'inquiries' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-4">
                <h2 className="font-serif text-2xl font-semibold text-[#342219]">
                  Contact Inquiries ({messages.length})
                </h2>
                {messages.length === 0 ? (
                  <p className="text-sm text-[#342219]/70 bg-[#DCEAF3]/35 p-6 border border-[#5A3828]/15">
                    No customer inquiries received yet.
                  </p>
                ) : (
                  messages.map((m) => (
                    <div key={m.id} className="bg-[#FAF8F4] border border-[#5A3828]/15 p-5">
                      <div className="flex justify-between text-xs text-[#5A3828]">
                        <span className="font-semibold">{m.name}</span>
                        <span>{new Date(m.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="text-xs text-[#342219]/70 mt-1">
                        {m.phone || 'No phone'} · {m.email || 'No email'}
                      </p>
                      <p className="mt-3 text-sm text-[#342219]">{m.message}</p>
                    </div>
                  ))
                )}
              </div>

              <div className="lg:col-span-5 space-y-4">
                <h2 className="font-serif text-2xl font-semibold text-[#342219]">
                  Newsletter Subscribers ({subscribers.length})
                </h2>
                {subscribers.length === 0 ? (
                  <p className="text-sm text-[#342219]/70 bg-[#DCEAF3]/35 p-6 border border-[#5A3828]/15">
                    No newsletter signups yet.
                  </p>
                ) : (
                  <ul className="bg-[#FAF8F4] border border-[#5A3828]/15 divide-y divide-[#5A3828]/10">
                    {subscribers.map((sub) => (
                      <li key={sub.email} className="px-4 py-3 flex justify-between text-sm">
                        <span>{sub.email}</span>
                        <span className="text-xs text-[#5A3828]/75">
                          {new Date(sub.createdAt).toLocaleDateString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
