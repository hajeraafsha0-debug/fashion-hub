import { Link, useParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { CATEGORIES } from '../types';
import { categoryToSlug, slugToCategory } from '../utils/format';

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  "Women's Wear": 'Fluid silk-organza drapes, handwoven Chanderi ensembles, and tailored everyday dresses designed with feminine grace.',
  "Men's Wear": 'Structured raw-silk Nehru waistcoats, breathable cotton-silk kurtas, and crisp mandarin-collar shirting.',
  "Kids' Wear": 'Gentle organic cotton-lined festive outfits and soft everyday sets tailored for comfort and movement.',
  'Ethnic Wear': 'Timeless Indian artistry featuring tonal resham embroidery, zari finishes, and heirloom handloom fabrics.',
  'Western Wear': 'Modern architectural silhouettes in European linen, silk-blend wraps, and sharp tailored separates.',
  'Casual Wear': 'Relaxed, breathable silhouettes crafted for effortless daytime elegance and warm-weather ease.',
  'Party Wear': 'Velvet lehengas, shimmering organza separates, and celebration-ready accents in chocolate brown and powder blue.',
  Accessories: 'Cashmere-silk pashmina stoles and structured vegan-leather clutches with brushed antique-brass hardware.',
};

export function CategoriesPage() {
  const { slug } = useParams<{ slug?: string }>();
  const { products, loading } = useStore();

  const activeCategory = slug ? slugToCategory(slug) : null;

  const filteredProducts = activeCategory
    ? products.filter(
        (p) => p.category === activeCategory || p.subcategories.includes(activeCategory)
      )
    : products;

  return (
    <div>
      {/* Category Header */}
      <section className="bg-[#DCEAF3]/60 border-b border-[#5A3828]/15 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs uppercase tracking-[0.2em] text-[#5A3828]">
            Afsha Fashion&apos;s Hub Collections
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-semibold text-[#342219]">
            {activeCategory || 'All Wardrobe Categories'}
          </h1>
          <p className="mt-3 text-[15px] text-[#342219]/80 max-w-2xl leading-relaxed">
            {activeCategory
              ? CATEGORY_DESCRIPTIONS[activeCategory]
              : 'Navigate seamlessly across all eight signature collections crafted for women, men, children, and celebratory occasions.'}
          </p>

          {/* 8-Category Quick Navigation Strip */}
          <div className="mt-8 flex flex-wrap gap-2">
            <Link
              to="/categories"
              className={`px-4 py-2.5 text-xs font-medium tracking-wide border transition-colors whitespace-nowrap ${
                !activeCategory
                  ? 'bg-[#5A3828] text-[#FAF8F4] border-[#5A3828]'
                  : 'bg-[#FAF8F4] text-[#5A3828] border-[#5A3828]/25 hover:bg-[#B7D5E8]/45'
              }`}
            >
              All Categories
            </Link>
            {CATEGORIES.map((cat) => {
              const isSelected = activeCategory === cat;
              return (
                <Link
                  key={cat}
                  to={`/category/${categoryToSlug(cat)}`}
                  className={`px-4 py-2.5 text-xs font-medium tracking-wide border transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#5A3828] text-[#FAF8F4] border-[#5A3828]'
                      : 'bg-[#FAF8F4] text-[#5A3828] border-[#5A3828]/25 hover:bg-[#B7D5E8]/45'
                  }`}
                >
                  {cat}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Category Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {slug && !activeCategory ? (
          <div className="p-12 bg-[#DCEAF3]/35 border border-[#5A3828]/15 text-center">
            <h2 className="font-serif text-2xl font-semibold text-[#342219]">Category Not Found</h2>
            <p className="mt-2 text-sm text-[#342219]/75">
              Please select one of our curated collections above.
            </p>
            <Link
              to="/categories"
              className="mt-5 inline-block px-6 py-3 bg-[#5A3828] text-[#FAF8F4] text-xs font-semibold uppercase tracking-wider"
            >
              View All Categories
            </Link>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-[440px] bg-[#DCEAF3]/40 animate-pulse border border-[#5A3828]/10" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-12 bg-[#DCEAF3]/35 border border-[#5A3828]/15 text-center">
            <h2 className="font-serif text-2xl font-semibold text-[#342219]">
              New pieces arriving soon in {activeCategory}
            </h2>
            <Link
              to="/shop"
              className="mt-5 inline-block px-6 py-3 bg-[#5A3828] text-[#FAF8F4] text-xs font-semibold uppercase tracking-wider"
            >
              Browse All Products
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between text-xs text-[#5A3828]/80 tabular-nums">
              <span>{filteredProducts.length} curated pieces</span>
              <Link to="/shop" className="underline hover:text-[#342219]">
                Open advanced filters in Shop
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
