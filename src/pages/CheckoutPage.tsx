import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Info, Lock, MessageCircle } from 'lucide-react';
import { ProductVisual } from '../components/ProductVisual';
import { useStore } from '../context/StoreContext';
import type { Order } from '../types';
import { buildOrderWhatsAppUrl, formatCurrency } from '../utils/format';

interface CheckoutErrors {
  fullName?: string;
  mobile?: string;
  whatsapp?: string;
  address?: string;
  city?: string;
  state?: string;
  pinCode?: string;
}

function cleanTenDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

export function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, cartSubtotal, deliveryCharges, cartTotal, clearCart, showToast } = useStore();

  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [sameAsMobile, setSameAsMobile] = useState(true);
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [landmark, setLandmark] = useState('');
  const [paymentMethod] = useState<'Cash on Delivery'>('Cash on Delivery');

  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-24 text-center">
        <h1 className="font-serif text-3xl font-semibold text-[#342219]">
          No Items Ready for Checkout
        </h1>
        <p className="mt-3 text-sm text-[#342219]/75">
          Add garments to your shopping bag before proceeding to checkout.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-block px-7 py-3.5 bg-[#5A3828] text-[#FAF8F4] text-xs font-semibold uppercase tracking-wider"
        >
          Shop Collection
        </Link>
      </div>
    );
  }

  const validate = (): boolean => {
    const nextErrors: CheckoutErrors = {};
    const effectiveWhatsapp = sameAsMobile ? mobile : whatsapp;

    if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (!/^[6-9]\d{9}$/.test(cleanTenDigits(mobile))) {
      nextErrors.mobile = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (!/^[6-9]\d{9}$/.test(cleanTenDigits(effectiveWhatsapp))) {
      nextErrors.whatsapp = 'Enter a valid 10-digit WhatsApp number.';
    }
    if (address.trim().length < 8) {
      nextErrors.address = 'Please enter your complete house/street delivery address.';
    }
    if (city.trim().length < 2) {
      nextErrors.city = 'Please enter your city.';
    }
    if (stateName.trim().length < 2) {
      nextErrors.state = 'Please enter your state.';
    }
    if (!/^\d{6}$/.test(pinCode.trim())) {
      nextErrors.pinCode = 'Enter a valid 6-digit PIN code.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (!validate()) {
      showToast('Please check the highlighted delivery fields.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const effectiveWhatsapp = sameAsMobile ? mobile : whatsapp;
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: {
            fullName: fullName.trim(),
            mobile: cleanTenDigits(mobile),
            whatsapp: cleanTenDigits(effectiveWhatsapp),
            address: address.trim(),
            city: city.trim(),
            state: stateName.trim(),
            pinCode: pinCode.trim(),
            landmark: landmark.trim(),
          },
          items: cart.map((item) => ({
            productId: item.productId,
            size: item.size,
            color: item.color,
            quantity: item.quantity,
          })),
          paymentMethod,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not place your order.');
      }

      const createdOrder = data.order as Order;
      const receiptToken = String(data.receiptToken || '');
      const whatsappUrl = buildOrderWhatsAppUrl(createdOrder);

      try {
        window.sessionStorage.setItem(
          'afh_last_order',
          JSON.stringify({ order: createdOrder, receiptToken, whatsappUrl })
        );
      } catch {
        // Ignore session storage errors
      }

      clearCart();

      // Safely trigger a clean new-tab link click without relying on blocked window.alert/open
      const anchor = document.createElement('a');
      anchor.href = whatsappUrl;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);

      navigate(`/order-confirmation/${createdOrder.id}?token=${encodeURIComponent(receiptToken)}`);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to process checkout.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="border-b border-[#5A3828]/15 pb-6">
        <p className="text-xs uppercase tracking-[0.2em] text-[#5A3828]">WhatsApp Concierge Checkout</p>
        <h1 className="mt-1.5 font-serif text-3xl sm:text-4xl font-semibold text-[#342219]">
          Delivery &amp; Order Details
        </h1>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Customer Shipping Details */}
        <div className="lg:col-span-7 space-y-8">
          <section className="bg-[#FAF8F4] border border-[#5A3828]/15 p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-semibold text-[#342219]">Customer &amp; Address Information</h2>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="sm:col-span-2">
                <label htmlFor="fullName" className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                  Full Name *
                </label>
                <input
                  id="fullName"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="mt-2 w-full min-h-[44px] px-3.5 py-2.5 bg-[#FAF8F4] border border-[#5A3828]/30 text-sm text-[#342219]"
                />
                {errors.fullName && <p className="mt-1 text-xs text-[#5A3828] font-medium">{errors.fullName}</p>}
              </div>

              <div>
                <label htmlFor="mobile" className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                  Mobile Number *
                </label>
                <input
                  id="mobile"
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="mt-2 w-full min-h-[44px] px-3.5 py-2.5 bg-[#FAF8F4] border border-[#5A3828]/30 text-sm text-[#342219]"
                />
                {errors.mobile && <p className="mt-1 text-xs text-[#5A3828] font-medium">{errors.mobile}</p>}
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="whatsapp" className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                    WhatsApp Number *
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-xs text-[#342219]/75 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sameAsMobile}
                      onChange={(e) => setSameAsMobile(e.target.checked)}
                      className="accent-[#5A3828]"
                    />
                    Same as mobile
                  </label>
                </div>
                <input
                  id="whatsapp"
                  type="tel"
                  required
                  disabled={sameAsMobile}
                  value={sameAsMobile ? mobile : whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="10-digit WhatsApp number"
                  className="mt-2 w-full min-h-[44px] px-3.5 py-2.5 bg-[#FAF8F4] border border-[#5A3828]/30 text-sm text-[#342219] disabled:bg-[#DCEAF3]/40"
                />
                {errors.whatsapp && <p className="mt-1 text-xs text-[#5A3828] font-medium">{errors.whatsapp}</p>}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="address" className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                  Complete Delivery Address *
                </label>
                <textarea
                  id="address"
                  rows={3}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House / Flat No., Building, Street, Locality"
                  className="mt-2 w-full px-3.5 py-2.5 bg-[#FAF8F4] border border-[#5A3828]/30 text-sm text-[#342219]"
                />
                {errors.address && <p className="mt-1 text-xs text-[#5A3828] font-medium">{errors.address}</p>}
              </div>

              <div>
                <label htmlFor="city" className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                  City *
                </label>
                <input
                  id="city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Hyderabad"
                  className="mt-2 w-full min-h-[44px] px-3.5 py-2.5 bg-[#FAF8F4] border border-[#5A3828]/30 text-sm text-[#342219]"
                />
                {errors.city && <p className="mt-1 text-xs text-[#5A3828] font-medium">{errors.city}</p>}
              </div>

              <div>
                <label htmlFor="stateName" className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                  State *
                </label>
                <input
                  id="stateName"
                  type="text"
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="e.g. Telangana"
                  className="mt-2 w-full min-h-[44px] px-3.5 py-2.5 bg-[#FAF8F4] border border-[#5A3828]/30 text-sm text-[#342219]"
                />
                {errors.state && <p className="mt-1 text-xs text-[#5A3828] font-medium">{errors.state}</p>}
              </div>

              <div>
                <label htmlFor="pinCode" className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                  PIN Code *
                </label>
                <input
                  id="pinCode"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="6-digit PIN code"
                  className="mt-2 w-full min-h-[44px] px-3.5 py-2.5 bg-[#FAF8F4] border border-[#5A3828]/30 text-sm text-[#342219]"
                />
                {errors.pinCode && <p className="mt-1 text-xs text-[#5A3828] font-medium">{errors.pinCode}</p>}
              </div>

              <div>
                <label htmlFor="landmark" className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                  Landmark (Optional)
                </label>
                <input
                  id="landmark"
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="Near park, apartment gate, etc."
                  className="mt-2 w-full min-h-[44px] px-3.5 py-2.5 bg-[#FAF8F4] border border-[#5A3828]/30 text-sm text-[#342219]"
                />
              </div>
            </div>
          </section>

          {/* Payment Method */}
          <section className="bg-[#FAF8F4] border border-[#5A3828]/15 p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-semibold text-[#342219]">Payment Method</h2>
            <div className="mt-5 space-y-3">
              <label className="flex items-start gap-3 p-4 border border-[#5A3828] bg-[#DCEAF3]/45 cursor-pointer">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'Cash on Delivery'}
                  readOnly
                  className="mt-1 accent-[#5A3828]"
                />
                <div>
                  <p className="text-sm font-semibold text-[#342219]">Cash on Delivery (COD)</p>
                  <p className="text-xs text-[#342219]/75 mt-1">
                    Pay in cash or UPI upon doorstep delivery after owner order confirmation on WhatsApp.
                  </p>
                </div>
              </label>

              <div className="flex items-start gap-3 p-4 border border-[#5A3828]/20 bg-[#FAF8F4] opacity-70">
                <Lock className="w-4 h-4 text-[#5A3828] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-[#342219]">
                    UPI / Online Payment Gateway — Not Configured
                  </p>
                  <p className="text-xs text-[#342219]/75 mt-1">
                    Instant online checkout is disabled in this mode because no live payment gateway is connected. If you prefer advance UPI transfer, simply request our verified UPI details directly with the owner on WhatsApp after placing your order.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Order Summary Sidebar */}
        <aside className="lg:col-span-5 bg-[#DCEAF3]/55 border border-[#5A3828]/15 p-6 sm:p-8 lg:sticky lg:top-24">
          <h2 className="font-serif text-2xl font-semibold text-[#342219]">Order Summary</h2>

          <ul className="mt-5 divide-y divide-[#5A3828]/12 max-h-[340px] overflow-y-auto pr-1">
            {cart.map((item) => (
              <li key={item.key} className="py-3.5 flex gap-3.5 items-center">
                <div className="w-14 aspect-[3/4] shrink-0 bg-[#FAF8F4] border border-[#5A3828]/12 overflow-hidden">
                  <ProductVisual src={item.image} alt={item.name} className="w-full h-full object-cover object-top" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#342219] truncate">{item.name}</p>
                  <p className="text-xs text-[#5A3828]/80 mt-0.5">
                    {item.size} · {item.color} · Qty {item.quantity}
                  </p>
                </div>
                <p className="text-sm font-semibold text-[#342219] tabular-nums shrink-0">
                  {formatCurrency(item.unitPrice * item.quantity)}
                </p>
              </li>
            ))}
          </ul>

          <dl className="mt-5 pt-5 border-t border-[#5A3828]/15 space-y-2.5 text-sm tabular-nums">
            <div className="flex justify-between">
              <dt className="text-[#342219]/80">Subtotal</dt>
              <dd className="font-medium text-[#342219]">{formatCurrency(cartSubtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#342219]/80">Delivery Charges</dt>
              <dd className="font-medium text-[#342219]">
                {deliveryCharges === 0 ? 'FREE' : formatCurrency(deliveryCharges)}
              </dd>
            </div>
            <div className="pt-3 border-t border-[#5A3828]/15 flex justify-between items-baseline">
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                Grand Total
              </dt>
              <dd className="font-serif text-2xl font-semibold text-[#342219]">
                {formatCurrency(cartTotal)}
              </dd>
            </div>
          </dl>

          {submitError && (
            <div role="alert" className="mt-5 p-3 bg-[#FAF8F4] border border-[#5A3828] text-xs font-medium text-[#5A3828]">
              {submitError}
            </div>
          )}

          <div className="mt-6 p-3.5 bg-[#FAF8F4] border border-[#5A3828]/15 flex items-start gap-2.5 text-xs text-[#342219]/80">
            <Info className="w-4 h-4 text-[#5A3828] shrink-0 mt-0.5" />
            <p>
              Clicking below saves your order reference and prepares your complete order message for WhatsApp (+91 7981665091). Your order is confirmed only after owner review on WhatsApp.
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-5 w-full min-h-[52px] px-6 py-3.5 bg-[#5A3828] text-[#FAF8F4] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#342219] disabled:opacity-60 transition-colors flex items-center justify-center gap-2.5"
          >
            <MessageCircle className="w-4 h-4" />
            {submitting ? 'Preparing Order...' : 'PLACE ORDER ON WHATSAPP'}
          </button>
        </aside>
      </form>
    </div>
  );
}
