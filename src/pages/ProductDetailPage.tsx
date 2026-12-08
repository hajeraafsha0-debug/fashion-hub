import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Check, ChevronRight, Minus, Plus, ShieldCheck, Truck } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { ProductVisual } from '../components/ProductVisual';
import { useStore } from '../context/StoreContext';
import { categoryToSlug, formatCurrency } from '../utils/format';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { products, loading, addToCart } = useStore();

  const product = useMemo(
    () => products.find((p) => p.slug === slug || p.id === slug),
    [products, slug]
  );

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    setSelectedImageIdx(0);
    setQuantity(1);
    setValidationError('');
    if (product) {
      setSelectedSize(product.sizes.length === 1 ? product.sizes[0] : '');
      setSelectedColor(product.colors.length === 1 ? product.colors[0].name : '');
    }
  }, [product]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter(
        (p) =>
          p.id !== product.id &&
          (p.category === product.category ||
            p.subcategories.some((s) => product.subcategories.includes(s)))
      )
      .slice(0, 3);
  }, [products, product]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-6 h-[560px] bg-[#DCEAF3]/40 animate-pulse" />
        <div className="lg:col-span-6 h-[560px] bg-[#DCEAF3]/30 animate-pulse" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-serif text-3xl font-semibold text-[#342219]">Piece Not Found</h1>
        <p className="mt-3 text-sm text-[#342219]/75">
          This garment may have moved or sold out from our current atelier edit.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-block px-7 py-3.5 bg-[#5A3828] text-[#FAF8F4] text-xs font-semibold uppercase tracking-wider"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  const activePrice =
    product.discountPrice !== null && product.discountPrice > 0 ? product.discountPrice : product.price;
  const hasDiscount =
    product.discountPrice !== null && product.discountPrice > 0 && product.discountPrice < product.price;
  const isAvailable = product.inStock && product.stockCount > 0;

  const validateSelections = (): { size: string; colorName: string; colorHex: string } | null => {
    if (!isAvailable) {
      setValidationError('This item is currently out of stock.');
      return null;
    }
    if (product.sizes.length > 0 && !selectedSize) {
      setValidationError('Please select your preferred size before continuing.');
      return null;
    }
    if (product.colors.length > 0 && !selectedColor) {
      setValidationError('Please select a color option before continuing.');
      return null;
    }
    setValidationError('');
    const colorObj = product.colors.find((c) => c.name === selectedColor) ||
      product.colors[0] || { name: 'Standard', hex: '#5A3828' };
    return {
      size: selectedSize || 'Free Size',
      colorName: colorObj.name,
      colorHex: colorObj.hex,
    };
  };

  const handleAddToCart = () => {
    const valid = validateSelections();
    if (!valid) return;
    addToCart(product, valid.size, valid.colorName, valid.colorHex, quantity);
  };

  const handleBuyNow = () => {
    const valid = validateSelections();
    if (!valid) return;
    addToCart(product, valid.size, valid.colorName, valid.colorHex, quantity);
    navigate('/checkout');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#5A3828]/80 mb-8 flex-wrap">
        <Link to="/" className="hover:text-[#342219]">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to={`/category/${categoryToSlug(product.category)}`} className="hover:text-[#342219]">
          {product.category}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#342219] font-medium truncate">{product.name}</span>
      </nav>

      {/* Main Contiguous Purchase Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Gallery Left */}
        <div className="lg:col-span-7 space-y-4">
          <div className="aspect-[3/4] w-full bg-[#DCEAF3]/45 border border-[#5A3828]/12 overflow-hidden">
            <ProductVisual
              src={product.images[selectedImageIdx] || product.images[0] || ''}
              alt={`${product.name} view ${selectedImageIdx + 1}`}
              label={product.name}
              className="w-full h-full object-cover object-top"
            />
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  aria-label={`View image ${idx + 1}`}
                  className={`aspect-[3/4] overflow-hidden border transition-all ${
                    selectedImageIdx === idx
                      ? 'border-[#5A3828] ring-1 ring-[#5A3828]'
                      : 'border-[#5A3828]/15 opacity-75 hover:opacity-100'
                  }`}
                >
                  <ProductVisual
                    src={img}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    className="w-full h-full object-cover object-top"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Sticky Purchase Module Right */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 bg-[#FAF8F4] border border-[#5A3828]/15 p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3 text-xs uppercase tracking-[0.16em] text-[#5A3828]">
            <span>{product.category}</span>
            <span className={isAvailable ? 'text-[#5A3828] font-semibold' : 'text-[#342219]/60'}>
              {isAvailable ? `In Stock (${product.stockCount} available)` : 'Out of Stock'}
            </span>
          </div>

          <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-[#342219] leading-tight">
            {product.name}
          </h1>

          <div className="mt-4 flex items-baseline gap-3 tabular-nums">
            <span className="text-2xl font-semibold text-[#342219]">
              {formatCurrency(activePrice)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-base text-[#342219]/50 line-through">
                  {formatCurrency(product.price)}
                </span>
                <span className="text-xs font-semibold text-[#5A3828] bg-[#DCEAF3] px-2 py-0.5">
                  Save {formatCurrency(product.price - activePrice)}
                </span>
              </>
            )}
          </div>

          <p className="mt-5 text-[15px] text-[#342219]/85 leading-relaxed">
            {product.description}
          </p>

          {/* Size Selector */}
          <div className="mt-6 pt-5 border-t border-[#5A3828]/12">
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] text-[#5A3828]">
              <span>Select Size</span>
              {selectedSize && <span className="font-semibold text-[#342219]">{selectedSize}</span>}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => {
                    setSelectedSize(size);
                    setValidationError('');
                  }}
                  className={`min-w-[48px] min-h-[42px] px-3.5 py-2 text-xs font-medium border transition-colors ${
                    selectedSize === size
                      ? 'bg-[#5A3828] text-[#FAF8F4] border-[#5A3828]'
                      : 'bg-[#FAF8F4] text-[#342219] border-[#5A3828]/25 hover:border-[#5A3828]'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Color Selector */}
          <div className="mt-6">
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] text-[#5A3828]">
              <span>Select Color</span>
              {selectedColor && <span className="font-semibold text-[#342219]">{selectedColor}</span>}
            </div>
            <div className="mt-3 flex flex-wrap gap-3">
              {product.colors.map((color) => {
                const isSelected = selectedColor === color.name;
                return (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => {
                      setSelectedColor(color.name);
                      setValidationError('');
                    }}
                    className={`inline-flex items-center gap-2 min-h-[40px] px-3 py-1.5 text-xs border transition-colors ${
                      isSelected
                        ? 'border-[#5A3828] bg-[#DCEAF3]/70 font-semibold text-[#342219]'
                        : 'border-[#5A3828]/25 bg-[#FAF8F4] text-[#342219]/85 hover:border-[#5A3828]'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-[#342219]/25 shrink-0 flex items-center justify-center"
                      style={{ backgroundColor: color.hex }}
                    >
                      {isSelected && <Check className="w-2.5 h-2.5 text-white drop-shadow" />}
                    </span>
                    <span>{color.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity Selector */}
          <div className="mt-6">
            <span className="block text-xs uppercase tracking-[0.14em] text-[#5A3828]">Quantity</span>
            <div className="mt-2.5 inline-flex items-center border border-[#5A3828]/30">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-11 h-11 flex items-center justify-center text-[#5A3828] hover:bg-[#DCEAF3]"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-12 text-center text-sm font-semibold tabular-nums text-[#342219]">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() =>
                  setQuantity((q) => Math.min(Math.max(1, product.stockCount || 1), Math.min(20, q + 1)))
                }
                className="w-11 h-11 flex items-center justify-center text-[#5A3828] hover:bg-[#DCEAF3]"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {validationError && (
            <p role="alert" className="mt-4 text-xs font-medium text-[#5A3828] bg-[#DCEAF3] px-3 py-2 border border-[#5A3828]/30">
              {validationError}
            </p>
          )}

          {/* Action Buttons */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              disabled={!isAvailable}
              onClick={handleAddToCart}
              className="min-h-[48px] px-6 py-3 border border-[#5A3828] text-[#5A3828] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#DCEAF3] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
            >
              Add to Cart
            </button>
            <button
              type="button"
              disabled={!isAvailable}
              onClick={handleBuyNow}
              className="min-h-[48px] px-6 py-3 bg-[#5A3828] text-[#FAF8F4] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#342219] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
            >
              Buy Now
            </button>
          </div>

          {/* Product & Delivery Information */}
          <div className="mt-8 pt-6 border-t border-[#5A3828]/15 space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-[#5A3828] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#342219] text-xs uppercase tracking-wider">
                  Fabric &amp; Care
                </p>
                <p className="mt-1 text-[#342219]/80 leading-relaxed">{product.fabricAndCare}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Truck className="w-4 h-4 text-[#5A3828] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#342219] text-xs uppercase tracking-wider">
                  Delivery &amp; WhatsApp Order Confirmation
                </p>
                <p className="mt-1 text-[#342219]/80 leading-relaxed">{product.deliveryInfo}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 pt-12 border-t border-[#5A3828]/15">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#5A3828]">Pair With</p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-[#342219]">
                Related Creations
              </h2>
            </div>
            <Link to="/shop" className="text-xs font-semibold uppercase tracking-wider text-[#5A3828] underline">
              View All
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
