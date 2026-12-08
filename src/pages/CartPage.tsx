import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { ProductVisual } from '../components/ProductVisual';
import { useStore } from '../context/StoreContext';
import { formatCurrency } from '../utils/format';

export function CartPage() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    deliveryCharges,
    cartTotal,
    updateQuantity,
    removeFromCart,
  } = useStore();

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-24 text-center">
        <div className="w-16 h-16 mx-auto bg-[#DCEAF3] border border-[#5A3828]/15 flex items-center justify-center text-[#5A3828]">
          <ShoppingBag className="w-7 h-7" />
        </div>
        <h1 className="mt-6 font-serif text-3xl sm:text-4xl font-semibold text-[#342219]">
          Your Shopping Bag is Empty
        </h1>
        <p className="mt-3 text-sm text-[#342219]/75 max-w-md mx-auto leading-relaxed">
          Explore our curated Women&apos;s, Men&apos;s, Kids&apos;, Ethnic, and Western silhouettes to begin crafting your order.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/shop"
            className="px-7 py-3.5 bg-[#5A3828] text-[#FAF8F4] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#342219] transition-colors"
          >
            Explore Collection
          </Link>
          <Link
            to="/categories"
            className="px-7 py-3.5 border border-[#5A3828] text-[#5A3828] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#DCEAF3] transition-colors"
          >
            Browse Categories
          </Link>
        </div>
      </div>
    );
  }

  const freeDeliveryRemaining = Math.max(0, 2999 - cartSubtotal);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="border-b border-[#5A3828]/15 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#5A3828]">Review Selection</p>
          <h1 className="mt-1.5 font-serif text-3xl sm:text-4xl font-semibold text-[#342219]">
            Shopping Bag ({cartCount})
          </h1>
        </div>
        <Link
          to="/shop"
          className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5A3828] hover:text-[#342219] underline"
        >
          Continue Shopping
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-8 divide-y divide-[#5A3828]/15 border-y border-[#5A3828]/15">
          {cart.map((item) => (
            <div key={item.key} className="py-6 flex flex-col sm:flex-row gap-5 items-start sm:items-center">
              <Link
                to={`/product/${item.slug}`}
                className="w-24 sm:w-28 aspect-[3/4] shrink-0 bg-[#DCEAF3]/50 border border-[#5A3828]/12 overflow-hidden"
              >
                <ProductVisual
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover object-top"
                />
              </Link>

              <div className="flex-1 min-w-0">
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#5A3828]/80">
                  {item.category}
                </p>
                <Link to={`/product/${item.slug}`}>
                  <h2 className="mt-1 font-serif text-xl font-semibold text-[#342219] hover:text-[#5A3828]">
                    {item.name}
                  </h2>
                </Link>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#342219]/75">
                  <span>Size: {item.size}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-[#342219]/25"
                      style={{ backgroundColor: item.colorHex }}
                    />
                    Color: {item.color}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="inline-flex items-center border border-[#5A3828]/25 bg-[#FAF8F4]">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${item.name}`}
                      onClick={() => updateQuantity(item.key, item.quantity - 1)}
                      className="w-10 h-10 flex items-center justify-center text-[#5A3828] hover:bg-[#DCEAF3]"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-10 text-center text-sm font-medium tabular-nums text-[#342219]">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${item.name}`}
                      onClick={() => updateQuantity(item.key, item.quantity + 1)}
                      className="w-10 h-10 flex items-center justify-center text-[#5A3828] hover:bg-[#DCEAF3]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.key)}
                    className="inline-flex items-center gap-1.5 text-xs text-[#5A3828]/80 hover:text-[#342219] py-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              </div>

              <div className="text-left sm:text-right shrink-0 tabular-nums">
                <p className="text-base font-semibold text-[#342219]">
                  {formatCurrency(item.unitPrice * item.quantity)}
                </p>
                <p className="text-xs text-[#342219]/60 mt-0.5">
                  {formatCurrency(item.unitPrice)} each
                </p>
              </div>
            </div>
          ))}
        </div>

        <aside className="lg:col-span-4 bg-[#DCEAF3]/55 border border-[#5A3828]/15 p-6 sm:p-7">
          <h2 className="font-serif text-2xl font-semibold text-[#342219]">Order Summary</h2>

          {freeDeliveryRemaining > 0 ? (
            <p className="mt-3 text-xs text-[#5A3828] bg-[#FAF8F4] px-3 py-2 border border-[#5A3828]/15">
              Add {formatCurrency(freeDeliveryRemaining)} more for complimentary Pan-India delivery.
            </p>
          ) : (
            <p className="mt-3 text-xs text-[#5A3828] bg-[#FAF8F4] px-3 py-2 border border-[#5A3828]/15">
              Your bag qualifies for complimentary Pan-India delivery.
            </p>
          )}

          <dl className="mt-6 space-y-3 text-sm border-b border-[#5A3828]/15 pb-5 tabular-nums">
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
          </dl>

          <div className="mt-5 flex justify-between items-baseline tabular-nums">
            <span className="text-sm font-semibold uppercase tracking-wider text-[#5A3828]">
              Total Amount
            </span>
            <span className="font-serif text-2xl font-semibold text-[#342219]">
              {formatCurrency(cartTotal)}
            </span>
          </div>

          <div className="mt-6 space-y-3">
            <Link
              to="/checkout"
              className="w-full min-h-[48px] px-6 py-3 bg-[#5A3828] text-[#FAF8F4] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#342219] transition-colors flex items-center justify-center gap-2"
            >
              Proceed to Checkout
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/shop"
              className="w-full min-h-[44px] px-6 py-2.5 border border-[#5A3828] text-[#5A3828] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#FAF8F4] transition-colors flex items-center justify-center"
            >
              Continue Shopping
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
