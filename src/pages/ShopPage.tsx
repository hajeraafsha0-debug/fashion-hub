import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { CATEGORIES } from '../types';

type SortOption = 'newest' | 'price-asc' | 'price-desc' | 'bestselling';
type PriceRangeOption = 'all' | 'under-3000' | '3000-7000' | 'above-7000';

export function ShopPage() {
  const { products, loading, error } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [priceRange, setPriceRange] = useState<PriceRangeOption>('all');
  const [selectedSize, setSelectedSize] = useState<string>('All');
  const [selectedColor, setSelectedColor] = useState<string>('All');
  const [availability, setAvailability] = useState<'all' | 'in-stock'>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const availableSizes = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => p.sizes.forEach((s) => set.add(s)));
    return ['All', ...Array.from(set)];
  }, [products]);

  const availableColors = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => p.colors.forEach((c) => set.add(c.name)));
    return ['All', ...Array.from(set)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matches = products.filter((p) => {
      if (q) {
        const hay = `${p.name} ${p.category} ${p.subcategories.join(' ')} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (selectedCategory !== 'All') {
        if (p.category !== selectedCategory && !p.subcategories.includes(selectedCategory)) {
          return false;
        }
      }

      const effectivePrice = p.discountPrice !== null && p.discountPrice > 0 ? p.discountPrice : p.price;
      if (priceRange === 'under-3000' && effectivePrice >= 3000) return false;
      if (priceRange === '3000-7000' && (effectivePrice < 3000 || effectivePrice > 7000)) return false;
      if (priceRange === 'above-7000' && effectivePrice <= 7000) return false;

      if (selectedSize !== 'All' && !p.sizes.includes(selectedSize)) return false;
      if (selectedColor !== 'All' && !p.colors.some((c) => c.name === selectedColor)) return false;
      if (availability === 'in-stock' && (!p.inStock || p.stockCount <= 0)) return false;

      return true;
    });

    return [...matches].sort((a, b) => {
      const priceA = a.discountPrice !== null && a.discountPrice > 0 ? a.discountPrice : a.price;
      const priceB = b.discountPrice !== null && b.discountPrice > 0 ? b.discountPrice : b.price;
      if (sortBy === 'price-asc') return priceA - priceB;
      if (sortBy === 'price-desc') return priceB - priceA;
      if (sortBy === 'bestselling') {
        return Number(b.isBestSeller) - Number(a.isBestSeller);
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [
    products,
    searchQuery,
    selectedCategory,
    priceRange,
    selectedSize,
    selectedColor,
    availability,
    sortBy,
  ]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setPriceRange('all');
    setSelectedSize('All');
    setSelectedColor('All');
    setAvailability('all');
    setSortBy('newest');
  };

  const hasActiveFilters =
    searchQuery !== '' ||
    selectedCategory !== 'All' ||
    priceRange !== 'all' ||
    selectedSize !== 'All' ||
    selectedColor !== 'All' ||
    availability !== 'all';

  const FilterControls = (
    <div className="space-y-6">
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5A3828]">Category</h3>
        <div className="mt-3 space-y-1.5">
          {['All', ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`block w-full text-left px-3 py-2 text-sm transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#5A3828] text-[#FAF8F4] font-medium'
                  : 'text-[#342219]/85 hover:bg-[#DCEAF3]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="pt-5 border-t border-[#5A3828]/12">
        <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5A3828]">Price Range</h3>
        <div className="mt-3 space-y-1.5">
          {[
            { id: 'all', label: 'All Prices' },
            { id: 'under-3000', label: 'Under ₹3,000' },
            { id: '3000-7000', label: '₹3,000 – ₹7,000' },
            { id: 'above-7000', label: 'Above ₹7,000' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPriceRange(opt.id as PriceRangeOption)}
              className={`block w-full text-left px-3 py-2 text-sm transition-colors ${
                priceRange === opt.id
                  ? 'bg-[#B7D5E8] text-[#342219] font-semibold'
                  : 'text-[#342219]/85 hover:bg-[#DCEAF3]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="pt-5 border-t border-[#5A3828]/12">
        <label htmlFor="filter-size" className="block text-xs font-semibold uppercase tracking-[0.16em] text-[#5A3828]">
          Size
        </label>
        <select
          id="filter-size"
          value={selectedSize}
          onChange={(e) => setSelectedSize(e.target.value)}
          className="mt-2.5 w-full min-h-[42px] px-3 py-2 bg-[#FAF8F4] border border-[#5A3828]/25 text-sm text-[#342219]"
        >
          {availableSizes.map((size) => (
            <option key={size} value={size}>
              {size === 'All' ? 'All Sizes' : size}
            </option>
          ))}
        </select>
      </div>

      <div className="pt-5 border-t border-[#5A3828]/12">
        <label htmlFor="filter-color" className="block text-xs font-semibold uppercase tracking-[0.16em] text-[#5A3828]">
          Color
        </label>
        <select
          id="filter-color"
          value={selectedColor}
          onChange={(e) => setSelectedColor(e.target.value)}
          className="mt-2.5 w-full min-h-[42px] px-3 py-2 bg-[#FAF8F4] border border-[#5A3828]/25 text-sm text-[#342219]"
        >
          {availableColors.map((color) => (
            <option key={color} value={color}>
              {color === 'All' ? 'All Colors' : color}
            </option>
          ))}
        </select>
      </div>

      <div className="pt-5 border-t border-[#5A3828]/12">
        <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5A3828]">Availability</h3>
        <div className="mt-3 flex flex-col gap-2">
          <label className="inline-flex items-center gap-2.5 text-sm text-[#342219] cursor-pointer">
            <input
              type="radio"
              name="availability"
              checked={availability === 'all'}
              onChange={() => setAvailability('all')}
              className="accent-[#5A3828]"
            />
            All Items
          </label>
          <label className="inline-flex items-center gap-2.5 text-sm text-[#342219] cursor-pointer">
            <input
              type="radio"
              name="availability"
              checked={availability === 'in-stock'}
              onChange={() => setAvailability('in-stock')}
              className="accent-[#5A3828]"
            />
            In Stock Only
          </label>
        </div>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={resetFilters}
          className="w-full py-2.5 px-4 border border-[#5A3828] text-xs font-semibold uppercase tracking-[0.14em] text-[#5A3828] hover:bg-[#DCEAF3] transition-colors"
        >
          Reset All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="border-b border-[#5A3828]/15 pb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-[#5A3828]">The Complete Collection</p>
        <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-semibold text-[#342219]">
          Shop All Pieces
        </h1>
        <p className="mt-2 text-sm text-[#342219]/75 max-w-2xl">
          Explore handcrafted ethnic ensembles, tailored western wear, comfortable kids&apos; clothing, and signature accessories.
        </p>

        {/* Search & Sort Toolbar */}
        <div className="mt-6 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1 max-w-xl">
            <Search className="w-4 h-4 text-[#5A3828]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Anarkali, Linen Dress, Nehru Kurta, Stole..."
              aria-label="Search products"
              className="w-full min-h-[44px] pl-10 pr-4 py-2 bg-[#FAF8F4] border border-[#5A3828]/25 text-sm text-[#342219] placeholder:text-[#342219]/45"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
              className="lg:hidden inline-flex items-center gap-2 min-h-[44px] px-4 py-2 border border-[#5A3828] text-xs font-semibold uppercase tracking-wider text-[#5A3828]"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
            </button>

            <div className="flex items-center gap-2 flex-1 md:flex-initial">
              <label htmlFor="sort-products" className="text-xs uppercase tracking-wider text-[#5A3828] whitespace-nowrap">
                Sort:
              </label>
              <select
                id="sort-products"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="min-h-[44px] px-3 py-2 bg-[#FAF8F4] border border-[#5A3828]/25 text-sm text-[#342219] w-full md:w-auto"
              >
                <option value="newest">Newest</option>
                <option value="bestselling">Best Selling</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {mobileFiltersOpen && (
        <div className="lg:hidden mt-6 p-5 bg-[#DCEAF3]/45 border border-[#5A3828]/15">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#5A3828]/15">
            <span className="font-serif text-xl font-semibold text-[#342219]">Filter Collection</span>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              aria-label="Close filters"
              className="p-1.5 text-[#5A3828]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          {FilterControls}
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        <aside className="hidden lg:block lg:col-span-3">
          <div className="bg-[#DCEAF3]/35 border border-[#5A3828]/12 p-6 sticky top-24">
            {FilterControls}
          </div>
        </aside>

        <div className="lg:col-span-9">
          <div className="flex items-center justify-between mb-6 text-xs text-[#5A3828]/80 tabular-nums">
            <span>
              Showing {filteredProducts.length} of {products.length} pieces
            </span>
            {selectedCategory !== 'All' && <span>Category: {selectedCategory}</span>}
          </div>

          {error ? (
            <div className="p-8 bg-[#DCEAF3]/45 border border-[#5A3828]/20 text-center">
              <p className="text-sm text-[#342219]">{error}</p>
            </div>
          ) : loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-[440px] bg-[#DCEAF3]/40 animate-pulse border border-[#5A3828]/10" />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="p-12 bg-[#DCEAF3]/35 border border-[#5A3828]/15 text-center">
              <h2 className="font-serif text-2xl font-semibold text-[#342219]">
                No pieces match your current selection
              </h2>
              <p className="mt-2 text-sm text-[#342219]/75">
                Try clearing a filter or broadening your search phrase.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 px-6 py-3 bg-[#5A3828] text-[#FAF8F4] text-xs font-semibold uppercase tracking-wider hover:bg-[#342219]"
              >
                Show All Products
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
