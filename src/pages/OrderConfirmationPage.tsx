import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Check, Clock, Copy, ExternalLink, MessageCircle } from 'lucide-react';
import { ProductVisual } from '../components/ProductVisual';
import type { Order } from '../types';
import { buildOrderWhatsAppMessage, buildOrderWhatsAppUrl, formatCurrency } from '../utils/format';

export function OrderConfirmationPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadReceipt() {
      try {
        const storedRaw = window.sessionStorage.getItem('afh_last_order');
        if (storedRaw) {
          const parsed = JSON.parse(storedRaw) as { order?: Order };
          if (parsed.order && parsed.order.id === orderId) {
            if (active) {
              setOrder(parsed.order);
              setLoading(false);
            }
            return;
          }
        }
      } catch {
        // Fallback to API lookup
      }

      if (!orderId || !token) {
        if (active) setLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}/receipt?token=${encodeURIComponent(token)}`);
        if (res.ok) {
          const data = await res.json();
          if (active && data.order) {
            setOrder(data.order);
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadReceipt();
    return () => {
      active = false;
    };
  }, [orderId, token]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sm text-[#5A3828]">
        Loading order receipt...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-serif text-3xl font-semibold text-[#342219]">Order Receipt Unavailable</h1>
        <p className="mt-3 text-sm text-[#342219]/75">
          For customer privacy, order receipts require a valid session link. Please check your WhatsApp chat with Afsha Fashion&apos;s Hub (+91 7981665091) or continue shopping.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-block px-7 py-3.5 bg-[#5A3828] text-[#FAF8F4] text-xs font-semibold uppercase tracking-wider"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  const whatsappMessage = buildOrderWhatsAppMessage(order);
  const whatsappUrl = buildOrderWhatsAppUrl(order);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Status Banner */}
      <div className="bg-[#DCEAF3] border border-[#5A3828]/25 p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#5A3828] font-semibold">
              Order Reference #{order.id}
            </p>
            <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#342219]">
              Order Prepared for WhatsApp
            </h1>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#FAF8F4] border border-[#5A3828]/25 text-xs font-semibold text-[#5A3828] self-start">
            <Clock className="w-4 h-4" />
            <span>Status: {order.status}</span>
          </div>
        </div>

        {/* Critical Clear Distinction Notice */}
        <div className="mt-6 p-4 bg-[#FAF8F4] border border-[#5A3828]/20 text-sm text-[#342219] leading-relaxed">
          <p className="font-semibold text-[#5A3828]">
            Important: WhatsApp Message Opened — Pending Owner Confirmation
          </p>
          <p className="mt-1 text-[#342219]/85">
            Opening WhatsApp or generating this order reference does <strong>not</strong> mean the store owner has received or confirmed your order yet. Please make sure you tap <strong>Send</strong> inside WhatsApp to +91 7981665091. Your order is officially confirmed only after Afsha Fashion&apos;s Hub replies to confirm stock and delivery timeline.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 min-h-[48px] px-7 py-3 bg-[#5A3828] text-[#FAF8F4] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#342219] transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Open Order in WhatsApp (+91 7981665091)
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 min-h-[48px] px-6 py-3 bg-[#FAF8F4] border border-[#5A3828] text-[#5A3828] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#B7D5E8]/40 transition-colors"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Order Text Copied' : 'Copy WhatsApp Message'}
          </button>
        </div>
      </div>

      {/* Receipt Grid */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-[#FAF8F4] border border-[#5A3828]/15 p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-semibold text-[#342219]">Purchased Items</h2>
          <ul className="mt-5 divide-y divide-[#5A3828]/12">
            {order.items.map((item, idx) => (
              <li key={`${item.productId}-${idx}`} className="py-4 flex gap-4 items-center">
                <div className="w-16 aspect-[3/4] shrink-0 bg-[#DCEAF3]/50 border border-[#5A3828]/12 overflow-hidden">
                  <ProductVisual src={item.image} alt={item.name} className="w-full h-full object-cover object-top" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-serif text-lg font-semibold text-[#342219]">{item.name}</p>
                  <p className="text-xs text-[#5A3828]/80 mt-0.5">
                    Size: {item.size} · Color: {item.color} · Qty: {item.quantity}
                  </p>
                </div>
                <p className="text-sm font-semibold text-[#342219] tabular-nums">
                  {formatCurrency(item.unitPrice * item.quantity)}
                </p>
              </li>
            ))}
          </ul>

          <dl className="mt-5 pt-5 border-t border-[#5A3828]/15 space-y-2 text-sm tabular-nums">
            <div className="flex justify-between">
              <dt className="text-[#342219]/80">Subtotal</dt>
              <dd>{formatCurrency(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#342219]/80">Delivery Charges</dt>
              <dd>{order.deliveryCharges === 0 ? 'FREE' : formatCurrency(order.deliveryCharges)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#342219]/80">Payment Method</dt>
              <dd>{order.paymentMethod}</dd>
            </div>
            <div className="pt-3 border-t border-[#5A3828]/15 flex justify-between items-baseline">
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#5A3828]">Grand Total</dt>
              <dd className="font-serif text-2xl font-semibold text-[#342219]">
                {formatCurrency(order.grandTotal)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#FAF8F4] border border-[#5A3828]/15 p-6">
            <h2 className="font-serif text-2xl font-semibold text-[#342219]">Customer Details</h2>
            <dl className="mt-4 space-y-2 text-sm text-[#342219]/85">
              <div>
                <dt className="text-xs uppercase tracking-wider text-[#5A3828]">Name</dt>
                <dd className="font-medium text-[#342219]">{order.customer.fullName}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-[#5A3828]">Mobile / WhatsApp</dt>
                <dd className="tabular-nums">
                  {order.customer.mobile} / {order.customer.whatsapp}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-[#5A3828]">Delivery Address</dt>
                <dd>
                  {order.customer.address}, {order.customer.city}, {order.customer.state} – {order.customer.pinCode}
                  {order.customer.landmark ? ` (Landmark: ${order.customer.landmark})` : ''}
                </dd>
              </div>
            </dl>
          </div>

          <div className="bg-[#DCEAF3]/45 border border-[#5A3828]/15 p-6">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5A3828]">
              WhatsApp Message Preview
            </h3>
            <pre className="mt-3 text-xs text-[#342219]/85 whitespace-pre-wrap font-sans leading-relaxed bg-[#FAF8F4] p-3.5 border border-[#5A3828]/12 max-h-56 overflow-y-auto">
              {whatsappMessage}
            </pre>
          </div>

          <Link
            to="/shop"
            className="block w-full text-center min-h-[48px] px-6 py-3.5 border border-[#5A3828] text-[#5A3828] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#DCEAF3] transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
