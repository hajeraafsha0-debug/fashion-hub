import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { ProductVisual } from '../components/ProductVisual';
import { useStore } from '../context/StoreContext';
import { CATEGORIES } from '../types';
import { categoryToSlug } from '../utils/format';

const CATEGORY_SHOWCASE: Record<string, { subtitle: string; image: string }> = {
  "Women's Wear": {
    subtitle: 'Draped silks, tailored dresses & silhouettes',
    image: '/src/assets/images/hero_fashion_banner_1796290951712.jpg',
  },
  "Men's Wear": {
    subtitle: 'Raw silk waistcoats & crisp cotton kurtas',
    image: '/src/assets/images/mens_tailored_kurta_1796290954003.jpg',
  },
  "Kids' Wear": {
    subtitle: 'Soft organic-lined festive & playwear',
    image: 'atelier://kids-festive-dress',
  },
  'Ethnic Wear': {
    subtitle: 'Handwoven Chanderi & delicate zari work',
    image: '/src/assets/images/womens_ethnic_anarkali_1796290952894.jpg',
  },
  'Western Wear': {
    subtitle: 'Architectural linen wraps & structured blazers',
    image: '/src/assets/images/womens_western_dress_1796290952927.jpg',
  },
  'Casual Wear': {
    subtitle: 'Breathable stone-washed co-ords & shirts',
    image: 'atelier://casual-linen-coord',
  },
  'Party Wear': {
    subtitle: 'Velvet lehengas & evening occasion pieces',
    image: '/src/assets/images/party_evening_lehenga_1796290954489.jpg',
  },
  Accessories: {
    subtitle: 'Cashmere-silk stoles & antique brass clutches',
    image: '/src/assets/images/accessories_silk_stole_1796290954274.jpg',
  },
};

const TESTIMONIALS = [
  {
    name: 'Zainab Siddiqui',
    context: 'Hyderabad · Noor Chanderi Anarkali Set',
    quote:
      'The powder blue organza dupatta against ivory Chanderi looks even more luminous in person. Sizing guidance on WhatsApp was thoughtful and spot-on.',
  },
  {
    name: 'Meera Deshmukh',
    context: 'Pune · Sienna Linen-Silk Wrap Dress',
    quote:
      'Finally an Indian boutique that treats chocolate brown with true luxury restraint. The pleated sleeves hold their shape effortlessly through an entire workday.',
  },
  {
    name: 'Arjun & Rhea Malhotra',
    context: 'New Delhi · Festive Family Trousseau',
    quote:
      'Ordered the raw silk Nehru set alongside the velvet lehenga for a family reception. Crisp tailoring, clean packaging, and prompt doorstep delivery.',
  },
];

export function HomePage() {
  const { products, banners, loading } = useStore();
  const [collectionTab, setCollectionTab] = useState<'bestsellers' | 'new' | 'trending'>('bestsellers');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [newsletterMsg, setNewsletterMsg] = useState('');

  const bestSellers = useMemo(() => products.filter((p) => p.isBestSeller).slice(0, 6), [products]);
  const newArrivals = useMemo(() => products.filter((p) => p.isNewArrival).slice(0, 6), [products]);
  const trendingItems = useMemo(() => products.filter((p) => p.isTrending).slice(0, 6), [products]);

  const activeShowcaseProducts =
    collectionTab === 'bestsellers'
      ? bestSellers
      : collectionTab === 'new'
      ? newArrivals
      : trendingItems;

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterStatus('submitting');
    setNewsletterMsg('');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not subscribe right now.');
      }
      setNewsletterStatus('success');
      setNewsletterMsg('Welcome to the Afsha Fashion’s Hub private lookbook list.');
      setNewsletterEmail('');
    } catch (err) {
      setNewsletterStatus('error');
      setNewsletterMsg(err instanceof Error ? err.message : 'Subscription failed.');
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-[#DCEAF3] border-b border-[#5A3828]/15">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 px-6 sm:px-10 lg:px-12 py-12 sm:py-16 lg:py-24 flex flex-col justify-center bg-[#FAF8F4]">
            <p className="text-xs uppercase tracking-[0.22em] text-[#5A3828] font-medium">
              {banners.heroEyebrow}
            </p>
            <h1 className="mt-4 font-serif text-4xl sm:text-5xl lg:text-[3.4rem] font-semibold text-[#342219] leading-[1.08]">
              {banners.heroHeadline}
            </h1>
            <p className="mt-5 text-[15px] sm:text-base text-[#342219]/80 leading-relaxed max-w-xl">
              {banners.heroSubtitle}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-7 py-3.5 min-h-[44px] bg-[#5A3828] text-[#FAF8F4] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#342219] transition-colors whitespace-nowrap"
              >
                Shop Now
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/categories"
                className="inline-flex items-center gap-2 px-7 py-3.5 min-h-[44px] border border-[#5A3828] text-[#5A3828] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#DCEAF3] transition-colors whitespace-nowrap"
              >
                Explore Collection
              </Link>
            </div>
            <div className="mt-10 pt-6 border-t border-[#5A3828]/15 grid grid-cols-3 gap-4 text-left">
              <div>
                <p className="font-serif text-xl font-semibold text-[#342219] tabular-nums">8</p>
                <p className="text-xs text-[#5A3828]/80 mt-0.5">Curated Categories</p>
              </div>
              <div>
                <p className="font-serif text-xl font-semibold text-[#342219]">Pan-India</p>
                <p className="text-xs text-[#5A3828]/80 mt-0.5">Insured Dispatch</p>
              </div>
              <div>
                <p className="font-serif text-xl font-semibold text-[#342219]">WhatsApp</p>
                <p className="text-xs text-[#5A3828]/80 mt-0.5">Personal Concierge</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 relative min-h-[340px] sm:min-h-[440px] lg:min-h-[600px] overflow-hidden bg-[#B7D5E8]/40">
            <ProductVisual
              src={banners.heroImage}
              alt="Afsha Fashion's Hub signature chocolate brown and powder blue silk ensemble"
              className="w-full h-full object-cover object-center lg:absolute lg:inset-0"
            />
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#5A3828]/15 pb-5">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#5A3828]">Curated Wardrobes</p>
            <h2 className="mt-1.5 font-serif text-3xl sm:text-4xl font-semibold text-[#342219]">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/categories"
            className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5A3828] hover:text-[#342219] inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            View All 8 Categories
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {CATEGORIES.map((category) => {
            const meta = CATEGORY_SHOWCASE[category];
            return (
              <Link
                key={category}
                to={`/category/${categoryToSlug(category)}`}
                className="group bg-[#FAF8F4] border border-[#5A3828]/12 hover:border-[#5A3828]/45 transition-all"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#DCEAF3]/50">
                  <ProductVisual
                    src={meta?.image || ''}
                    alt={category}
                    label={category}
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#342219] group-hover:text-[#5A3828]">
                    {category}
                  </h3>
                  <p className="mt-1 text-xs text-[#342219]/70 line-clamp-1">
                    {meta?.subtitle}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Best Sellers, New Arrivals, Trending Collections */}
      <section className="bg-[#DCEAF3]/45 border-y border-[#5A3828]/12 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#5A3828]">The Edit</p>
              <h2 className="mt-1.5 font-serif text-3xl sm:text-4xl font-semibold text-[#342219]">
                Featured Silhouettes
              </h2>
            </div>

            <div className="inline-flex bg-[#FAF8F4] p-1 border border-[#5A3828]/15 self-start md:self-auto">
              <button
                type="button"
                onClick={() => setCollectionTab('bestsellers')}
                className={`px-4 py-2 text-xs font-medium tracking-wide transition-colors whitespace-nowrap ${
                  collectionTab === 'bestsellers'
                    ? 'bg-[#5A3828] text-[#FAF8F4]'
                    : 'text-[#5A3828] hover:bg-[#DCEAF3]/50'
                }`}
              >
                Best Sellers
              </button>
              <button
                type="button"
                onClick={() => setCollectionTab('new')}
                className={`px-4 py-2 text-xs font-medium tracking-wide transition-colors whitespace-nowrap ${
                  collectionTab === 'new'
                    ? 'bg-[#5A3828] text-[#FAF8F4]'
                    : 'text-[#5A3828] hover:bg-[#DCEAF3]/50'
                }`}
              >
                New Arrivals
              </button>
              <button
                type="button"
                onClick={() => setCollectionTab('trending')}
                className={`px-4 py-2 text-xs font-medium tracking-wide transition-colors whitespace-nowrap ${
                  collectionTab === 'trending'
                    ? 'bg-[#5A3828] text-[#FAF8F4]'
                    : 'text-[#5A3828] hover:bg-[#DCEAF3]/50'
                }`}
              >
                Trending Now
              </button>
            </div>
          </div>

          {loading ? (
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {[1, 2, 3].map((n) => (
                <div key={n} className="bg-[#FAF8F4] h-[440px] animate-pulse border border-[#5A3828]/10" />
              ))}
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {activeShowcaseProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          <div className="mt-10 text-center">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#5A3828] text-[#FAF8F4] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#342219] transition-colors"
            >
              Browse Full Catalog
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Promotional Editorial Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch bg-[#B7D5E8]/45 border border-[#5A3828]/15">
          <div className="lg:col-span-6 relative min-h-[320px] lg:min-h-[460px] overflow-hidden">
            <ProductVisual
              src={banners.promoImage}
              alt={banners.promoTitle}
              className="w-full h-full object-cover object-top lg:absolute lg:inset-0"
            />
          </div>
          <div className="lg:col-span-6 p-8 sm:p-12 lg:p-16 flex flex-col justify-center bg-[#FAF8F4]">
            <p className="text-xs uppercase tracking-[0.2em] text-[#5A3828]">{banners.promoEyebrow}</p>
            <h2 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-[#342219] leading-tight">
              {banners.promoTitle}
            </h2>
            <p className="mt-4 text-[15px] text-[#342219]/80 leading-relaxed">
              {banners.promoSubtitle}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/category/party-wear"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#5A3828] text-[#FAF8F4] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#342219] transition-colors"
              >
                Explore Party Wear
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-7 py-3.5 border border-[#5A3828] text-[#5A3828] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#DCEAF3] transition-colors"
              >
                Our Craft Story
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Testimonials */}
      <section className="bg-[#DCEAF3]/55 border-t border-[#5A3828]/12 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs uppercase tracking-[0.2em] text-[#5A3828]">Client Voices</p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#342219]">
              Worn &amp; Cherished Across India
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {TESTIMONIALS.map((item) => (
              <blockquote
                key={item.name}
                className="bg-[#FAF8F4] border border-[#5A3828]/12 p-7 flex flex-col justify-between"
              >
                <p className="text-[15px] text-[#342219]/85 leading-relaxed font-serif italic text-lg">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <footer className="mt-6 pt-4 border-t border-[#5A3828]/10">
                  <p className="text-sm font-semibold text-[#342219]">{item.name}</p>
                  <p className="text-xs text-[#5A3828]/80 mt-0.5">{item.context}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="bg-[#FAF8F4] border-t border-[#5A3828]/12 py-16">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-[#5A3828]">Private Lookbook</p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-[#342219]">
            Receive Seasonal Drops &amp; Atelier Notes
          </h2>
          <p className="mt-3 text-sm text-[#342219]/75">
            Join our mailing list for early access to small-batch Chanderi weaves, bridal velvet previews, and private trunk show dates.
          </p>

          <form onSubmit={handleNewsletterSubmit} className="mt-6 flex flex-col sm:flex-row gap-3">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 min-h-[44px] px-4 py-2.5 bg-[#FAF8F4] border border-[#5A3828]/30 text-sm text-[#342219] placeholder:text-[#342219]/45"
            />
            <button
              type="submit"
              disabled={newsletterStatus === 'submitting'}
              className="min-h-[44px] px-7 py-2.5 bg-[#5A3828] text-[#FAF8F4] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#342219] disabled:opacity-60 transition-colors whitespace-nowrap"
            >
              {newsletterStatus === 'submitting' ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>

          {newsletterMsg && (
            <p
              className={`mt-3 text-xs flex items-center justify-center gap-1.5 ${
                newsletterStatus === 'error' ? 'text-[#5A3828] font-medium' : 'text-[#342219]'
              }`}
            >
              {newsletterStatus === 'success' && <Check className="w-3.5 h-3.5 text-[#5A3828]" />}
              {newsletterMsg}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
