import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types';
import { formatCurrency } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const navigate = useNavigate();
  const { addToCart } = useStore();

  const activePrice = product.discountPrice !== null && product.discountPrice > 0 ? product.discountPrice : product.price;
  const hasDiscount = product.discountPrice !== null && product.discountPrice > 0 && product.discountPrice < product.price;

  const defaultSize = product.sizes[0] || 'Free Size';
  const defaultColor = product.colors[0] || { name: 'Classic', hex: '#5A3828' };

  const handleAddToCart = () => {
    addToCart(product, defaultSize, defaultColor.name, defaultColor.hex, 1);
  };

  const handleBuyNow = () => {
    if (!product.inStock || product.stockCount <= 0) return;
    addToCart(product, defaultSize, defaultColor.name, defaultColor.hex, 1);
    navigate('/checkout');
  };

  const statusText = !product.inStock || product.stockCount <= 0
    ? 'Out of Stock'
    : hasDiscount
    ? 'Atelier Offer'
    : product.isNewArrival
    ? 'New Arrival'
    : product.isBestSeller
    ? 'Best Seller'
    : '';

  return (
    <article className="group flex flex-col bg-[#FAF8F4] border border-[#5A3828]/12 transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <Link
        to={`/product/${product.slug}`}
        className="relative block aspect-[3/4] w-full overflow-hidden bg-[#DCEAF3]/50"
      >
        <ProductVisual
          src={product.images[0] || ''}
          alt={product.name}
          label={product.name}
          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] tracking-[0.14em] uppercase text-[#5A3828]/75">
            <span className="truncate">{product.category}</span>
            {statusText && (
              <span className="shrink-0 font-medium text-[#5A3828]">{statusText}</span>
            )}
          </div>

          <Link to={`/product/${product.slug}`} className="mt-1.5 block">
            <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#342219] leading-snug line-clamp-2 group-hover:text-[#5A3828] transition-colors">
              {product.name}
            </h3>
          </Link>

          <div className="mt-2 flex items-baseline gap-2.5 tabular-nums">
            <span className="text-[15px] font-semibold text-[#342219]">
              {formatCurrency(activePrice)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-[#342219]/55 line-through">
                {formatCurrency(product.price)}
              </span>
            )}
          </div>

          <div className="mt-2.5 flex items-center gap-1.5 text-xs text-[#342219]/70">
            <span>{product.sizes.length} sizes</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              {product.colors.slice(0, 3).map((c) => (
                <span
                  key={c.name}
                  title={c.name}
                  className="inline-block h-2.5 w-2.5 rounded-full border border-[#342219]/25"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </span>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-[#5A3828]/10 grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={!product.inStock || product.stockCount <= 0}
            onClick={handleAddToCart}
            className="min-h-[40px] px-3 py-2 text-xs font-medium tracking-wide border border-[#5A3828] text-[#5A3828] hover:bg-[#DCEAF3] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
          >
            {product.inStock && product.stockCount > 0 ? 'Add to Bag' : 'Sold Out'}
          </button>
          <button
            type="button"
            disabled={!product.inStock || product.stockCount <= 0}
            onClick={handleBuyNow}
            className="min-h-[40px] px-3 py-2 text-xs font-medium tracking-wide bg-[#5A3828] text-[#FAF8F4] hover:bg-[#342219] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
          >
            Buy Now
          </button>
        </div>
      </div>
    </article>
  );
}
